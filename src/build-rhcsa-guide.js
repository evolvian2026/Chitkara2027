// Builds the RHCSA (EX200) certification guide and strategy PDF for the 4th semester Linux course.
// The objective-to-lecture map is generated from the Linux lecture tags, so it always matches the plan.
// Usage: node src/build-rhcsa-guide.js [output.pdf]
const path = require('path');
const { chromium } = require('playwright');
const { lectures } = require('./daily-plan-data');

const out = process.argv[2] || path.join(__dirname, '..', 'RHCSA Linux certification guide and strategy.pdf');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Objective areas as summarised from Red Hat's EX200 exam page (numbers are this plan's tags, not Red Hat's).
const areas = [
  [1, 'Essential tools', 'Command line, files, links, archives, redirection, grep, permissions, man pages and documentation'],
  [2, 'Software', 'Repositories, DNF and RPM; Flatpak'],
  [3, 'Shell scripting', 'Variables, tests, loops, arguments, processing command output'],
  [4, 'Running systems', 'Boot targets, root password recovery, processes, services, logs, tuned profiles'],
  [5, 'Storage', 'Partitions, LVM, XFS and ext4, persistent mounts, swap, NFS and autofs'],
  [6, 'Scheduling and time', 'cron, at, systemd timers; time synchronisation'],
  [7, 'Networking and firewall', 'nmcli, IPv4 and IPv6, hostname and name resolution, firewalld'],
  [8, 'Users and privileged access', 'Users, groups, password ageing, sudo'],
  [9, 'Security and SELinux', 'SSH keys, SELinux modes, file contexts, port labels and booleans'],
];

const flat = lectures.linux4.flat();
const title = n => flat[n - 1][0];
const weekOf = n => Math.ceil(n / 3);
const cover = {};
flat.forEach((l, i) => {
  const m = l[1].match(/\(RHCSA ([\d, ]+)\)\s*$/);
  if (!m) return;
  m[1].split(/,\s*/).forEach(k => { (cover[k] = cover[k] || []).push(i + 1); });
});
areas.forEach(([k]) => { if (!cover[k]) throw new Error('No lecture covers objective area ' + k); });
const mocks = flat.map((l, i) => [l[0], i + 1]).filter(([t]) => /^(Mid-semester practical|RHCSA mock practical)/.test(t)).map(([, n]) => n);

const A = '#0e6b6b'; // accent
const css = `
@page { size: A4; margin: 14mm 15mm 16mm 15mm; }
* { box-sizing: border-box; }
body { font-family: 'Inter', sans-serif; color: #1c2430; font-size: 9.2pt; line-height: 1.42; margin: 0; }
h1 { font-size: 25pt; font-weight: 700; letter-spacing: -0.02em; margin: 0 0 8px; line-height: 1.12; }
h2 { font-size: 15pt; font-weight: 650; margin: 0 0 6px; letter-spacing: -0.01em; }
h3 { font-size: 10.5pt; font-weight: 650; margin: 14px 0 6px; }
p { margin: 0 0 7px; }
ul { margin: 0 0 8px; padding-left: 16px; }
li { margin-bottom: 3px; }
.page { page-break-after: always; }
.page:last-child { page-break-after: auto; }
.kicker { font-size: 8.3pt; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: ${A}; margin-bottom: 6px; }
.lead { font-size: 10.3pt; color: #3a4554; margin-bottom: 10px; }
.muted { color: #5b6675; }
.small { font-size: 8.3pt; }
.cover { height: 262mm; display: flex; flex-direction: column; justify-content: space-between; }
.cover .band { border-left: 4px solid ${A}; padding-left: 14px; margin-top: 30mm; }
.cover .sub { font-size: 12pt; color: #3a4554; margin-top: 6px; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }
.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 10px; }
.grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px; }
.card { border: 1px solid #d5dbe3; border-radius: 6px; padding: 9px 11px; break-inside: avoid; }
.card .big { font-size: 15pt; font-weight: 700; color: ${A}; line-height: 1.15; }
.card .lbl { font-weight: 600; margin-bottom: 2px; }
.card.accent { border-color: #a9d6d3; background: #f1faf9; }
.toc div { padding: 3px 0; border-bottom: 1px dotted #c9d0d9; }
table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
th { text-align: left; font-weight: 600; font-size: 8pt; color: #3a4554; background: #eef2f6; padding: 5px 6px; border-bottom: 1px solid #c3ccd7; }
td { vertical-align: top; padding: 4px 6px; border-bottom: 1px solid #e3e8ee; font-size: 8.5pt; }
tr { break-inside: avoid; }
thead { display: table-header-group; }
td.k { font-weight: 600; }
.map td { font-size: 8pt; padding: 3px 5px; line-height: 1.32; }
.tier { font-weight: 700; }
.tier.g { color: #1f7a3f; } .tier.a { color: #a86b00; } .tier.r { color: #b23b3b; }
.note { border-left: 3px solid ${A}; background: #f1faf9; padding: 7px 10px; margin: 8px 0; font-size: 8.6pt; }
`;

const section = (kicker, h, body) => `<section class="page"><div class="kicker">${esc(kicker)}</div><h2>${esc(h)}</h2>${body}</section>`;
const tbl = (head, rows, cls = '') => `<table class="${cls}"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="k"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const plain = rows => rows.map(r => r.map(esc));

function coverPage() {
  const toc = ['Summary, strategy and targets', 'The exam at a glance', 'Objective areas mapped to the Linux lectures', 'What changed in the Linux plan',
    'Preparation timeline, January to July 2027', 'Study system and high-yield tasks', 'Readiness gate, booking and retakes', 'Lab environment',
    'Red Hat Academy and budget', 'Study resources', 'Exam day, roles and risks', 'Sources and how to keep this guide current'];
  return `<section class="page cover">
    <div class="band">
      <div class="kicker">Hitbullseye × Chitkara University · CSE 4th and CSE AIML 4th semester · Linux</div>
      <h1>Red Hat Certified System Administrator (RHCSA)<br>Certification guide and strategy</h1>
      <div class="sub">Exam EX200 · January–July 2027 · prepared 16 December 2026</div>
    </div>
    <div class="grid4">
      <div class="card"><div class="lbl">Exam</div><div class="big">EX200</div><div class="muted small">hands-on tasks on a live RHEL 10 system</div></div>
      <div class="card"><div class="lbl">Pass mark</div><div class="big">210 / 300</div><div class="muted small">70%, graded on the system’s end state</div></div>
      <div class="card"><div class="lbl">Fee</div><div class="big">50% off</div><div class="muted small">for students through Red Hat Academy</div></div>
      <div class="card accent"><div class="lbl">Goal</div><div class="big">June–July</div><div class="muted small">optional exam after the semester; still valid at the 2028 placements</div></div>
    </div>
    <div><h3>Contents</h3><div class="toc">${toc.map((t, i) => `<div><b>${i + 1}.</b> ${esc(t)}</div>`).join('')}</div></div>
  </section>`;
}

function summaryPage() {
  const targets = [
    ['Students who complete both in-class mock practicals', '100% (both programs)'],
    ['Students who opt in to the RHCSA track', '30–40% of the cohort'],
    ['Opt-in students certified by 31 July 2027', '70% or more'],
    ['First-attempt pass rate among students who book', '75% or more'],
    ['Project API hosted on RHEL with SELinux enforcing', 'Every student'],
  ];
  return section('1 · Summary', 'Teach every student on RHEL; certify the students who opt in', `
    <p class="lead">The Linux course (48 lectures of 2 hours, identical in CSE 4th and CSE AIML 4th) now runs on Red Hat Enterprise Linux and covers every RHCSA objective area by week 11. Every student gets exam-standard skills and two timed mock practicals. The exam itself is an opt-in track for students aiming at cloud, DevOps or infrastructure roles, taken in June–July 2027 after a readiness check.</p>
    <h3>The strategy in five points</h3>
    <div class="grid2">
      <div class="card"><div class="lbl">1. One course, exam-standard for all</div>Same lectures in both programs, now on RHEL 10 (or Rocky Linux / AlmaLinux). Each lecture is tagged with the objective area it covers.</div>
      <div class="card"><div class="lbl">2. Practise like the exam</div>RHCSA is fully hands-on. Labs are done without notes, on fresh VMs, and checked after a reboot, which is how the exam is graded.</div>
      <div class="card"><div class="lbl">3. Opt-in, with a gate</div>Mock practicals in weeks 14 and 16 sort students into tiers. Only students who are ready book in June–July; others continue in 5th semester.</div>
      <div class="card"><div class="lbl">4. Fund it through Red Hat Academy</div>Membership is free for qualifying institutions. It gives the official RH124 and RH134 course content, 50% exam discounts for students and 75% for instructors.</div>
      <div class="card"><div class="lbl">5. Keep the placement priorities</div>DSA stays the main lever for software roles. RHCSA is a differentiator, so the exam sprint sits in the summer, not in term time.</div>
      <div class="card accent"><div class="lbl">Why RHCSA</div>The best-known Linux administration credential among Indian employers, valued for cloud, DevOps and infrastructure roles. It is hands-on, so it proves real skill, and it stays current for 3 years, which covers the July 2028 placement season.</div>
    </div>
    <h3>Proposed targets for the 2027 cohort</h3>
    ${tbl(['Measure', 'Target'], targets.map(([a, b]) => [esc(a), `<b>${esc(b)}</b>`]))}
    <p class="small muted">Targets are proposals to agree with Chitkara’s training and placement team, and to recalibrate after the first cohort.</p>
  `);
}

function examPage() {
  const facts = [
    ['Exam', 'EX200, Red Hat Certified System Administrator. Based on Red Hat Enterprise Linux 10; check the version on Red Hat’s exam page before booking.'],
    ['Format', 'Performance-based: real tasks on a live system, no multiple-choice questions. Work must still be in place after a reboot, because the system is graded on its final state.'],
    ['Duration', 'Listed on Red Hat’s exam page. Third-party sources mostly say 3 hours (some 2.5 hours), so confirm before planning the full-length mock.'],
    ['Pass mark', '210 out of 300 (70%).'],
    ['Fee', 'Set by Red Hat per country. Third-party sources put the India list price at about ₹20,000 plus 18% GST. Red Hat Academy students get 50% off. Confirm the current price with Red Hat or the Academy before quoting it.'],
    ['Delivery', 'Remote exam or at a testing location. Remote exams have specific computer, room and connection requirements; check them on Red Hat’s site well before the exam date.'],
    ['Validity', 'Current for 3 years. Keep it current by passing the exam again or earning a higher Red Hat certification, such as RHCE; check Red Hat’s recertification policy.'],
    ['Retakes', 'Depend on the purchase terms; some offers include one retake. Check at purchase and keep a retake reserve in the budget.'],
    ['Official preparation', 'Red Hat System Administration I (RH124) and II (RH134), available through Red Hat Academy.'],
  ];
  return section('2 · The exam', 'EX200 at a glance', `
    ${tbl(['Item', 'Detail'], plain(facts))}
    <h3>Objective areas</h3>
    ${tbl(['#', 'Area', 'What students must be able to do'], areas.map(([k, a, d]) => [String(k), esc(a), esc(d)]))}
    <p class="small muted">The nine areas summarise the official EX200 objectives. The numbers are this plan’s tags, not Red Hat’s. Red Hat does not publish weights, and its exam page holds the full, current list.</p>
  `);
}

function mapPage() {
  const L = n => `<b>L${n}</b> ${esc(title(n))} <span class="muted">(wk ${weekOf(n)})</span>`;
  const rows = areas.map(([k, a]) => [String(k), esc(a), cover[k].map(L).join(' · ')]);
  return section('3 · Coverage', 'Every objective area is taught by week 11, then practised under exam conditions', `
    <p class="lead">Lecture numbers refer to the Linux daily lecture plan (L1–L48). The map is generated from the lecture tags, so it always matches the plan.</p>
    ${tbl(['#', 'Objective area', 'Taught in'], rows, 'map')}
    <h3>Practised under exam conditions</h3>
    <p>${mocks.map(L).join(' · ')}. Every lab from week 7 is checked after a reboot. Week 15 includes an objective sprint (L45) on each student’s weakest areas from mock 1.</p>
    <h3>Kept outside the exam scope, for placements and the project</h3>
    <p>Text processing with sed and awk (L12), Git (L33), OS concepts for interviews (L34–L36), Nginx and hosting the API with Backend (L37–L39), and containers with Podman (L43–L44).</p>
  `);
}

function changesPage() {
  const rows = [
    ['Distribution', 'Any distribution, VM or WSL; apt and ufw', 'RHEL 10, or Rocky Linux / AlmaLinux, on two VMs (server and client); DNF and firewalld'],
    ['Users and access', 'Users, permissions, sudo', 'Adds password ageing, setgid team directories and /etc/sudoers.d'],
    ['Running systems', 'Processes and services', 'Adds boot targets, root password recovery, tuned profiles, persistent journal and time sync'],
    ['Software', 'apt', 'DNF, RPM, repository files and Flatpak'],
    ['Storage', 'Not covered', 'A full week: partitions, XFS and ext4, mounts by UUID, LVM, swap; then NFS and autofs'],
    ['Scheduling', 'cron', 'cron, at and systemd timers'],
    ['Networking', 'ip, curl, SSH', 'Adds nmcli static addressing, hostname, name resolution and firewalld'],
    ['SELinux', 'Not covered', 'Two lectures, then applied when hosting the API with Nginx in week 13'],
    ['Condensed', '', 'sed and awk from a week to one lecture; Git from a week to one lecture; logs moved into week 6'],
    ['Containers', 'Docker', 'Podman, which uses Docker-compatible commands and Dockerfile syntax'],
    ['Kept', '', 'OS concepts (week 12), hosting the API with Backend (week 13), troubleshooting (week 14), identical lectures in both programs, stretch tasks'],
    ['Assessment', 'Practical tests', 'Mid-semester practical in RHCSA style with a reboot check; timed mock practicals in weeks 14 and 16; readiness tiers'],
  ];
  return section('4 · Plan changes', 'What changed in the Linux lecture plan', `
    <p class="lead">The course keeps 48 lectures, its joint week with Backend and its interview content. The lab system moves to the RHEL family, and the time freed by condensing text processing and Git goes to storage, boot recovery, networking and SELinux, which are the heaviest RHCSA topics.</p>
    ${tbl(['Area', 'Before', 'Now'], plain(rows))}
    <div class="note">The weekly execution plan, the daily lecture plan PDF and the Excel workbook (CSE4 - Linux and AIML4 - Linux sheets) all carry the new Linux plan. Both programs remain identical. The Excel workbook adds a session flow for the timed RHCSA mock practicals.</div>
  `);
}

function timelinePage() {
  const phases = [
    ['Before term', 'Dec 2026 – mid-Jan 2027', 'Confirm Chitkara’s Red Hat Academy membership and set up RH124 and RH134 classes. The Linux trainer holds RHCSA (75% instructor discount). Check that student laptops or lab PCs can run two VMs. Prepare the course VM image.'],
    ['Foundations', 'Weeks 1–7', 'Lab set-up, files, users and sudo, text processing, processes and boot recovery, software and logs, local storage.'],
    ['Mid-semester', 'Week 8', 'RHCSA-style timed practical on weeks 1–7, checked after a reboot.'],
    ['Administration', 'Weeks 9–12', 'Scripting, scheduling, NFS and autofs, networking and firewalld, SELinux, Git; OS concepts for interviews.'],
    ['Apply and test', 'Weeks 13–16', 'Host the API with SELinux enforcing; troubleshooting; mock practical 1 (week 14); objective sprint; mock practical 2 (week 16); readiness tiers and opt-in.'],
    ['Summer sprint', 'Mid-May – June 2027', 'Opt-in students: three weeks, two online sessions a week, RH134 labs, then a full-length mock practical.'],
    ['Exam window', 'June – July 2027', 'Green and amber-ready students sit the exam, around summer internships. Retakes follow the purchase terms.'],
    ['After', 'August 2027 onwards', 'Students not ready this summer can certify during 5th semester. Credential added to resumes and LinkedIn ahead of the 2028 placements.'],
  ];
  const cadence = [
    ['1', 'Environment check', 'Two VMs working for every student'],
    ['4', 'Command-line lab test', 'Essential tools'],
    ['7', 'Storage lab', 'Partitions, LVM and swap, surviving a reboot'],
    ['8', 'Mid-semester practical', 'Weeks 1–7 under exam conditions'],
    ['11', 'SELinux lab', 'Contexts, booleans and port labels'],
    ['14', 'RHCSA mock practical 1 (100 min)', 'First full-scope measurement; error log by objective'],
    ['16', 'RHCSA mock practical 2 (100 min)', 'Readiness tiers; opt-in decision'],
    ['June', 'Full-length mock practical (exam length)', 'Final gate before booking'],
  ];
  return section('5 · Timeline', 'Preparation timeline, January to July 2027', `
    ${tbl(['Phase', 'When', 'What happens'], phases.map(([a, b, c]) => [esc(a), `<span style="white-space:nowrap">${esc(b)}</span>`, esc(c)]))}
    <h3>Assessment cadence</h3>
    ${tbl(['Week', 'Assessment', 'Purpose'], plain(cadence))}
    <p class="small muted">In-class mocks have 100 minutes of tasks to fit a 2-hour lecture. The full-length mock runs in June, for opt-in students only.</p>
  `);
}

function studyPage() {
  const tasks = [
    ['Reset the root password', 'Interrupt the boot, change the password, trigger an SELinux relabel', 'Skipping the relabel, so nobody can log in after reboot'],
    ['Persistent mounts', 'Partition, make a file system, mount by UUID in /etc/fstab, test before rebooting', 'A typo in /etc/fstab that stops the system booting'],
    ['Extend LVM storage', 'Grow the volume group and logical volume, then the file system', 'Forgetting to grow the file system'],
    ['Swap', 'Create and enable swap, make it persistent', 'Swap that disappears after reboot'],
    ['NFS with autofs', 'Master map, map file and mount options', 'Map syntax errors; autofs not enabled'],
    ['Static networking', 'nmcli connection settings for address, gateway and DNS; hostname', 'Editing the wrong connection; changes not activated'],
    ['Firewall', 'Add services and ports permanently, then reload', 'Forgetting the permanent option'],
    ['SELinux', 'semanage fcontext with restorecon; booleans set persistently; port labels', 'Using temporary changes, or switching SELinux off'],
    ['Scheduled jobs', 'cron entries and systemd timers', 'Enabling the service instead of the timer'],
    ['Users and sudo', 'Users with set IDs and groups, password ageing, sudoers.d rules', 'A sudoers syntax error'],
    ['Repositories and packages', 'Repository files, installing and querying packages', 'Wrong repository address'],
    ['Services, targets, time', 'Enable services, set the default target, configure time synchronisation', 'Starting a service but not enabling it'],
  ];
  return section('6 · Study system', 'Study system and high-yield tasks', `
    <div class="grid3">
      <div class="card"><div class="lbl">In class: 96 hours</div>Each lecture: recap, concept and live demo, then a hands-on lab on the student’s own VMs, with an optional stretch task. From week 7, labs end with a reboot check.</div>
      <div class="card"><div class="lbl">Self-study in term</div>About 2 hours a week: redo the week’s labs from memory on a fresh snapshot, without notes, then check the result after a reboot.</div>
      <div class="card"><div class="lbl">Summer sprint (opt-in)</div>About 40 hours over three weeks: RH134 labs, timed task sets on weak areas, one full-length mock.</div>
    </div>
    <h3>Habits the exam rewards</h3>
    <ul>
      <li>Work from the system’s own documentation (man pages and /usr/share/doc), as in the exam. Practise finding answers there, not online.</li>
      <li>Make every change persistent, and prove it by rebooting before the end of each lab.</li>
      <li>Keep a task log after each mock: the task, what went wrong, and the command or file that fixes it.</li>
    </ul>
    <h3>High-yield tasks and common mistakes</h3>
    ${tbl(['Task', 'What to master', 'Common mistake'], plain(tasks))}
  `);
}

function gatePage() {
  return section('7 · Readiness and booking', 'Readiness gate, booking and retakes', `
    <p class="lead">A hands-on exam gives no credit for guessing, and one task that breaks the boot can cost a whole section. The gate is therefore set above the 70% pass mark.</p>
    <table><thead><tr><th>Tier</th><th>Criteria (after mock practical 2, week 16)</th><th>What happens next</th></tr></thead><tbody>
      <tr><td class="tier g">Green</td><td>80% or more on mock practical 2, every task still in place after reboot, finished in time</td><td>Light summer sprint (one week), full-length mock, book for June.</td></tr>
      <tr><td class="tier a">Amber</td><td>60–79% on mock practical 2</td><td>Three-week summer sprint, two online sessions a week on weak areas. Book for July once a full-length mock reaches 80%.</td></tr>
      <tr><td class="tier r">Red</td><td>Below 60%, or not opting in</td><td>No exam this summer. Continue labs and revisit in 5th semester. The Linux course content already counts for the project and interviews.</td></tr>
    </tbody></table>
    <h3>Booking checklist</h3>
    <ul>
      <li>Create the Red Hat account with the name exactly as it appears on the government ID used at the exam.</li>
      <li>Get the Red Hat Academy student discount through Chitkara’s Academy coordinator before buying.</li>
      <li>Choose a remote exam or a testing location. For a remote exam, check Red Hat’s computer, room and connection requirements at least two weeks ahead.</li>
      <li>Book dates that avoid university exams and summer internship start dates.</li>
    </ul>
    <h3>If a student does not pass</h3>
    <ul>
      <li>Use the results breakdown with the mock task logs to plan two weeks of targeted labs.</li>
      <li>Retake terms depend on the purchase. Budget a reserve so one failed attempt does not stop a student, and retake within 3–4 weeks while the skills are fresh.</li>
    </ul>
  `);
}

function labsPage() {
  const envs = [
    ['Rocky Linux or AlmaLinux 10', 'Free and built to be compatible with RHEL; no registration. Good default for every student’s two VMs.'],
    ['RHEL 10 with a Red Hat Developer Subscription for Individuals', 'Real RHEL at no cost for individual developers. Useful for practising registration and repositories exactly as on RHEL.'],
    ['Red Hat Academy course labs', 'RH124 and RH134 labs, where the institution’s membership includes them.'],
  ];
  return section('8 · Lab environment', 'Lab environment', `
    ${tbl(['Option', 'Notes'], plain(envs))}
    <h3>Set-up rules</h3>
    <ul>
      <li><b>Two VMs per student:</b> a server and a client, needed for SSH, NFS and autofs labs. Add extra virtual disks to the server for the storage labs.</li>
      <li><b>Virtual machines, not WSL or containers:</b> the exam needs a boot loader, partitions and SELinux, which WSL and containers don’t provide.</li>
      <li><b>Hypervisor:</b> VirtualBox or Hyper-V on Windows, KVM on Linux, UTM on Apple-silicon Macs (with the ARM edition of the distribution).</li>
      <li><b>Hardware:</b> about 8 GB of RAM and 40 GB of free disk, with CPU virtualisation enabled in the BIOS. Students whose laptops can’t do this use lab PCs set up with KVM.</li>
      <li><b>Snapshots:</b> take one before every lab and mock, so a broken system can be restored in seconds.</li>
    </ul>
    <div class="note">The project API in week 13 runs on the same RHEL-family VM with SELinux in enforcing mode. Node.js, PostgreSQL and Nginx all install from the standard repositories. Before week 1, the trainer runs every lab once on the chosen distribution and hypervisor.</div>
  `);
}

function budgetPage() {
  const rows = [
    ['List price (illustrative)', '₹20,000 + 18% GST', 'about ₹23,600'],
    ['Student price with the 50% Academy discount', 'half of the list price', 'about ₹11,800'],
    ['First attempts, 35 opt-in students', '35 × ₹11,800', 'about ₹4,13,000'],
    ['Retake reserve: 25% of attempts', '9 × ₹11,800', 'about ₹1,06,000'],
    ['Total for 35 opt-in students', '', '<b>about ₹5,19,000</b>'],
  ];
  return section('9 · Funding', 'Red Hat Academy and budget', `
    <div class="grid3">
      <div class="card"><div class="lbl">Membership</div>No cost for qualifying institutions: degree-granting and non-profit, using the curriculum for degree-seeking students without charging per Red Hat class.</div>
      <div class="card"><div class="lbl">Curriculum</div>Official course content, including RH124 and RH134, through the Red Hat Academy portal, and course completion certificates.</div>
      <div class="card"><div class="lbl">Exam discounts</div>50% for students and 75% for instructors on Red Hat certification exams, including EX200.</div>
    </div>
    <h3>Illustrative budget per 35 opt-in students</h3>
    ${tbl(['Item', 'Calculation', 'Amount'], rows.map(([a, b, c]) => [esc(a), esc(b), c]))}
    <p class="small muted">Illustrative only: the India list price comes from third-party sources, and how the discount and GST combine should be confirmed with Red Hat. Who pays (the university, students or a mix) is Chitkara’s decision.</p>
    <h3>Steps for Chitkara</h3>
    <ul>
      <li>Confirm Chitkara is a Red Hat Academy member, or apply, and name an Academy coordinator.</li>
      <li>Set up RH124 and RH134 classes for the 4th semester cohort before week 1.</li>
      <li>Confirm the current EX200 price, the discount process and retake terms for students.</li>
      <li>Decide the funding split and announce the opt-in track in week 1, with the decision point in week 16.</li>
    </ul>
  `);
}

function resourcesPage() {
  const res = [
    ['Official', 'EX200 exam page and objectives (the source of truth for scope)', 'Before week 1, and again in week 14'],
    ['Red Hat Academy', 'RH124 Red Hat System Administration I', 'Weeks 1–8, as guided self-study'],
    ['Red Hat Academy', 'RH134 Red Hat System Administration II', 'Weeks 7–16 and the summer sprint'],
    ['Official, free', 'RHEL 10 product documentation', 'Reference throughout'],
    ['On the system', 'man pages and /usr/share/doc', 'Every lab, because this is what students have in the exam'],
    ['Trainer-built', 'Three mock practicals with grading scripts that check the system after a reboot', 'Weeks 14 and 16, and the June full-length mock'],
    ['Third party', 'A well-known RHCSA cert guide, for example Sander van Vugt’s, in the edition matching the exam’s RHEL version', 'Optional, for self-study'],
  ];
  return section('10 · Resources', 'Study resources', `
    <p class="lead">The exam objectives set the scope, the course lectures and Red Hat Academy courses are the main path, and trainer-built mock practicals measure readiness. Keep the list short.</p>
    ${tbl(['Type', 'Resource', 'When to use it'], plain(res))}
    <p class="small muted">Avoid “exam dumps”: they break Red Hat’s exam agreement and don’t help with a hands-on exam. Third-party products are examples, not endorsements.</p>
  `);
}

function examDayPage() {
  const roles = [
    ['Hitbullseye Linux trainer', 'Delivers the 48 lectures and labs; builds and grades the mock practicals; assigns tiers; runs the summer sprint'],
    ['Chitkara Red Hat Academy coordinator', 'Membership, classes and exam discounts'],
    ['Chitkara training and placement office', 'Opt-in policy, funding and the exam window; tracks certifications for placement profiles'],
    ['Students', 'Two working VMs, self-study labs, task logs, booking on time'],
  ];
  const risks = [
    ['Laptops can’t run two VMs', 'Lab PCs with KVM; lighter VM settings; check hardware in week 1'],
    ['Switching from apt and ufw to DNF and firewalld', 'All project tools install from standard repositories; the trainer dry-runs every lab before term'],
    ['India price or discount differs from this guide', 'Confirm with Red Hat and the Academy before announcing the opt-in track'],
    ['Exam moves to a new RHEL version', 'Check the exam page in weeks 1 and 14; core skills carry over between versions'],
    ['Clash with summer internships', 'Exam window across June and July, with remote exams as an option'],
    ['Time taken from DSA preparation', 'Opt-in only; the exam sprint is in the summer, not in term'],
  ];
  return section('11 · Exam day, roles and risks', 'Exam-day technique, roles and risks', `
    <h3>Technique</h3>
    <ul>
      <li><b>Read every task first.</b> Do the tasks others depend on first, such as network settings, repositories or a root password reset.</li>
      <li><b>Verify as you go:</b> after each task, check that it works and that it will persist.</li>
      <li><b>Protect the boot:</b> test /etc/fstab changes before rebooting, and reboot at least once mid-exam and again before the end.</li>
      <li><b>Use the documentation:</b> man pages and /usr/share/doc are on the system; know where to look for config file examples.</li>
      <li><b>Keep moving:</b> if a task blocks you for more than 10 minutes, move on and come back.</li>
    </ul>
    <h3>Roles</h3>
    ${tbl(['Who', 'Responsible for'], plain(roles))}
    <h3>Risks and mitigations</h3>
    ${tbl(['Risk', 'Mitigation'], plain(risks))}
  `);
}

function sourcesPage() {
  const src = [
    ['Red Hat EX200 exam page and objectives', 'https://www.redhat.com/en/services/training/ex200-red-hat-certified-system-administrator-rhcsa-exam'],
    ['Red Hat Academy', 'https://www.redhat.com/en/services/training/red-hat-academy'],
    ['Red Hat Academy FAQ', 'https://www.redhat.com/en/services/red-hat-academy-faq'],
    ['Red Hat Academy brochure (discounts)', 'https://redhat.com/en/resources/academy-brochure'],
    ['Example: Red Hat Academy at an Indian college', 'https://ajce.in/mca/redhatacademy.html'],
    ['Third-party India price estimates', 'https://training.webasha.com/ex200-exam/rhcsa-ex200-certification-exam'],
  ];
  return section('12 · Sources', 'Sources and how to keep this guide current', `
    <p>Exam facts were checked against Red Hat’s exam and Red Hat Academy pages, through search, on 16 December 2026. Duration, India pricing and retake terms were not confirmed from Red Hat’s own pages and are marked in this guide for confirmation.</p>
    <ul>
      <li>Re-check the EX200 page in week 1 and week 14 for the RHEL version and objectives.</li>
      <li>Confirm price, discount and retake terms with Red Hat or the Academy before announcing the opt-in track.</li>
      <li>After the exam window, compare mock scores with exam results and recalibrate the readiness gate.</li>
    </ul>
    ${tbl(['Source', 'Link'], src.map(([a, b]) => [esc(a), `<span class="small">${esc(b)}</span>`]))}
    <p class="small muted">Related documents: Weekly execution plan (Linux course plan), Daily lecture plan (Linux, L1–L48), Detailed daily lecture plan workbook (CSE4 - Linux and AIML4 - Linux sheets), and the AWS Solutions Architect – Associate guide for CSE 6th.</p>
  `);
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>RHCSA: certification guide and strategy</title><style>${css}</style></head><body>
${coverPage()}${summaryPage()}${examPage()}${mapPage()}${changesPage()}${timelinePage()}${studyPage()}${gatePage()}${labsPage()}${budgetPage()}${resourcesPage()}${examDayPage()}${sourcesPage()}
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: out, format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<div></div>',
    footerTemplate: `<div style="width:100%; font-family:Inter, sans-serif; font-size:7pt; color:#7a8492; padding:0 15mm; display:flex; justify-content:space-between;"><span>RHCSA: certification guide and strategy · Hitbullseye × Chitkara University · 2027</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  });
  await browser.close();
  console.log('Wrote', out);
})();
