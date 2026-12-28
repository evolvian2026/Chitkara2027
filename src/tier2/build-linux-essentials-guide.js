// Builds the Tier 2 Linux certification guide: LPI Linux Essentials 2.0 (exam 010-200), with RHCSA as the later upgrade.
// Tier 1 uses the RHCSA guide (src/build-rhcsa-guide.js). The topic-to-lecture map below is checked against
// the Tier 2 Linux lecture data, so the build fails if a mapped lecture is missing or renamed.
// Usage: node src/tier2/build-linux-essentials-guide.js [output.pdf]
const path = require('path');
const { chromium } = require('playwright');
const { lectures } = require('./daily-plan-data');

const out = process.argv[2] || path.join(__dirname, '..', '..', 'Linux Essentials certification guide and strategy (Tier 2).pdf');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const flat = lectures.linux4.flat();
const L = n => { if (!flat[n - 1]) throw new Error('No Linux lecture L' + n); return flat[n - 1][0]; };
const weekOf = n => Math.ceil(n / 3);

// The five Linux Essentials 2.0 topics, the approximate share of the 40 questions (from exam-prep sources,
// not LPI), what students must know, and the Tier 2 Linux lectures that teach it.
const topics = [
  ['011', 'The Linux operating system and open source', 'about 7', 'Distributions, open-source software and licences, where Linux is used, Linux careers; operating-system basics', [1, 2, 34, 35, 36]],
  ['012', 'Command line basics', 'about 9', 'Shell and command syntax, paths and navigation, file and folder commands, getting help, environment variables', [3, 4, 5, 6, 7, 8, 9, 21]],
  ['013', 'Data processing', 'about 9', 'Redirection and pipes, grep and text filters, find, archives and compression, simple shell scripts', [13, 14, 15, 22, 25, 26, 27, 28, 29]],
  ['014', 'System administration basics', 'about 8', 'Processes, systemd services and journald logs, packages, disk usage, networking with ip, SSH and remote work', [16, 17, 18, 19, 20, 23, 31, 32, 33, 40]],
  ['015', 'Security and file permissions', 'about 7', 'Users and groups, file permissions and ownership, sudo, SSH keys, basic firewall rules', [10, 11, 12, 33, 37]],
];
const practice = flat.map((l, i) => [l[0], i + 1]).filter(([t]) => /^(Mid-semester practical|Practice test)/.test(t)).map(([, n]) => n);
if (practice.length !== 3) throw new Error('Expected the mid-semester practical and two practice tests, found ' + practice.length);

const A = '#0e6b6b';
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
  const toc = ['Summary, strategy and targets', 'The exam at a glance', 'Exam topics mapped to the Linux lectures', 'Preparation timeline, January to July 2027',
    'Study system and high-yield commands', 'Readiness gate, booking and budget', 'Resources and the upgrade path to RHCSA', 'Sources and how to keep this guide current'];
  return `<section class="page cover">
    <div class="band">
      <div class="kicker">Hitbullseye × Chitkara University · CSE 4th and CSE AIML 4th semester · Linux · Tier 2</div>
      <h1>LPI Linux Essentials<br>Certification guide and strategy (Tier 2)</h1>
      <div class="sub">Linux Essentials 2.0, exam 010-200 · January–July 2027 · prepared 28 December 2026</div>
    </div>
    <div class="grid4">
      <div class="card"><div class="lbl">Exam</div><div class="big">010-200</div><div class="muted small">40 questions in 60 minutes, multiple choice and fill-in-the-blank</div></div>
      <div class="card"><div class="lbl">Pass mark</div><div class="big">500 / 800</div><div class="muted small">scaled score from 200 to 800</div></div>
      <div class="card"><div class="lbl">Validity</div><div class="big">Lifetime</div><div class="muted small">no renewal needed</div></div>
      <div class="card accent"><div class="lbl">Goal</div><div class="big">June–July</div><div class="muted small">optional exam after the semester, before the 2028 placements</div></div>
    </div>
    <div><h3>Contents</h3><div class="toc">${toc.map((t, i) => `<div><b>${i + 1}.</b> ${esc(t)}</div>`).join('')}</div></div>
  </section>`;
}

function summaryPage() {
  const targets = [
    ['Students who complete both in-class practice tests', '100% (both programs)'],
    ['Students who opt in to the exam', '40–50% of the cohort'],
    ['Opt-in students certified by 31 July 2027', '80% or more'],
    ['Backend project API hosted on the Linux VM', 'Every student'],
    ['Students who later move on to RHCSA (5th or 6th semester)', 'Tracked, no target'],
  ];
  return section('1 · Summary', 'Teach Linux from the ground up; certify the students who opt in', `
    <p class="lead">In Tier 2, the Linux course (48 lectures of 2 hours, identical in CSE 4th and CSE AIML 4th) starts from the first command and runs on Ubuntu LTS lab VMs. It teaches the core Linux Essentials topics by week 12, adds firewall rules and logs in weeks 13–14, and runs two practice tests in weeks 15 and 16. The exam is optional and taken in June–July 2027. RHCSA, the Tier 1 target, becomes the next step for students who want an infrastructure career.</p>
    <h3>The strategy in five points</h3>
    <div class="grid2">
      <div class="card"><div class="lbl">1. Foundations for everyone</div>Files, permissions, pipes, processes, packages, networking and simple scripts, practised in every lecture with a weekly command sheet.</div>
      <div class="card"><div class="lbl">2. Practise like the exam</div>Linux Essentials is a 40-question, 60-minute test. Weekly quizzes use the same question styles, and the two practice tests in weeks 15 and 16 are timed.</div>
      <div class="card"><div class="lbl">3. Opt-in, with a gate</div>Practice test 2 sorts students into ready, nearly ready and not yet. Only ready students book in June–July; others revise and book later.</div>
      <div class="card"><div class="lbl">4. Low cost, no expiry</div>The fee is far lower than RHCSA, and the certificate never expires, so it still counts at the 2028 placements and on the resume afterwards.</div>
      <div class="card"><div class="lbl">5. Keep the placement priorities</div>Coding tests, aptitude and CS fundamentals decide most service-company offers. Linux Essentials adds a credential without taking time from them.</div>
      <div class="card accent"><div class="lbl">Why Linux Essentials for Tier 2</div>It is an entry-level, vendor-neutral exam that matches what Tier 2 teaches. It supports applications for support, cloud-operations and infrastructure roles at service companies, and it is a first step towards RHCSA or LPIC-1.</div>
    </div>
    <h3>Proposed targets for the 2027 cohort</h3>
    ${tbl(['Measure', 'Target'], targets.map(([a, b]) => [esc(a), `<b>${esc(b)}</b>`]))}
    <p class="small muted">Targets are proposals to agree with Chitkara’s training and placement team, and to recalibrate after the first cohort.</p>
  `);
}

function examPage() {
  const facts = [
    ['Exam', 'Linux Essentials, version 2.0, exam code 010-200, from the Linux Professional Institute (LPI). Version 2.0 was released in October 2026; version 1.6 (010-160) is available only until April 2027, so students should prepare for 010-200.'],
    ['Format', '40 questions in 60 minutes: multiple choice and fill-in-the-blank. No prerequisites.'],
    ['Pass mark', '500 on a scaled score from 200 to 800.'],
    ['Validity', 'Lifetime. There is no recertification.'],
    ['Fee', 'Set by LPI per country. The standard fee is commonly given as USD 120, with lower fees in some regions. Check the fee for India on LPI’s exam pricing page before quoting it.'],
    ['Delivery', 'Through Pearson VUE, at a test centre or online with a remote proctor. Check the room and computer rules for online exams well before the exam date.'],
    ['Retakes', 'Allowed, with waiting periods set by LPI’s retake policy. Check the policy at booking and keep a retake reserve in the budget.'],
    ['What changed in 2.0', 'Version 2.0 adds current tools such as systemd and journald, the ip command and remote work over SSH. The Tier 2 Linux lectures already teach these.'],
  ];
  return section('2 · The exam', 'Linux Essentials 2.0 at a glance', `
    ${tbl(['Item', 'Detail'], plain(facts))}
    <h3>Exam topics</h3>
    ${tbl(['Topic', 'Area', 'Questions (approx.)', 'What students must know'], topics.map(([k, a, q, d]) => [k, esc(a), esc(q), esc(d)]))}
    <p class="small muted">Topic numbers and areas follow LPI’s 2.0 objectives. The question split comes from exam-prep sources, not LPI, and adds up to 40. LPI’s published objectives, with their weights, are the authority; check them before the practice tests are finalised.</p>
  `);
}

function mapPage() {
  const rows = topics.map(([k, a, , , ls]) => [k, esc(a), ls.map(n => `L${n} (W${weekOf(n)}) ${esc(L(n))}`).join('<br>')]);
  return section('3 · Coverage', 'Every exam topic is taught by week 14, then practised under exam conditions', `
    <p class="lead">Each topic is taught in the lectures below (L = lecture number, W = week, from the Tier 2 daily lecture plan). The core topics are all taught by week 12. Week 13 adds firewall rules while hosting the Backend API, and week 14 adds journald logs.</p>
    ${tbl(['Topic', 'Area', 'Lectures that teach it'], rows, 'map')}
    <h3>Timed practice in class</h3>
    ${tbl(['Lecture', 'Week', 'Session'], practice.map(n => [`L${n}`, `W${weekOf(n)}`, esc(L(n))]))}
    <div class="note">Lectures on Git, Docker and the Nginx reverse proxy go beyond the exam. They stay in the course because the Backend project and service-company interviews need them.</div>
  `);
}

function timelinePage() {
  const rows = [
    ['Weeks 1–4 (Jan–Feb)', 'Command line, files, editing, users and permissions', 'Weekly command quiz in exam question style'],
    ['Weeks 5–8 (Feb–Mar)', 'Pipes and text tools, processes and services, packages, archives', 'Mid-semester practical (week 8)'],
    ['Weeks 9–12 (Mar–Apr)', 'Shell scripting, cron, networking and SSH, OS concepts', 'Every exam topic taught; topic quizzes'],
    ['Weeks 13–14 (Apr)', 'Server set-up, firewall, logs and troubleshooting', 'Students say whether they want to take the exam'],
    ['Weeks 15–16 (May)', 'Practice test 1 and 2, revision by topic', 'Readiness level from practice test 2'],
    ['June', 'Self-study with the free LPI learning materials; two more timed practice tests', 'Ready students book the exam'],
    ['July', 'Exam window', 'Results recorded by 31 July 2027'],
  ];
  return section('4 · Timeline', 'Preparation timeline, January to July 2027', `
    <p class="lead">The semester teaches everything. June and July are for revision and the exam, so the exam does not compete with end-term tests or other courses.</p>
    ${tbl(['When', 'What students do', 'Milestone'], plain(rows))}
    <div class="note">Students who are not ready in July keep their study plan and book in the 5th semester. The certificate does not expire, so there is no rush to take it before they are ready.</div>
  `);
}

function studyPage() {
  const cmds = [
    ['Files and navigation', 'pwd, ls -la, cd, mkdir -p, cp -r, mv, rm -r, touch, file, ln -s'],
    ['Help', 'man, --help, whatis, apropos, info'],
    ['Viewing and searching', 'cat, less, head, tail -f, grep -i -r -v, find -name -size, wc, sort, uniq, cut'],
    ['Redirection and pipes', '>, >>, <, 2>, 2>&1, |, tee'],
    ['Archives', 'tar -czf and -xzf, gzip, gunzip, zip, unzip'],
    ['Users and permissions', 'id, useradd, passwd, groupadd, chmod (numbers and letters), chown, sudo; reading ls -l'],
    ['Processes and services', 'ps aux, top, kill, jobs, bg, fg, systemctl start, stop, enable and status, journalctl -u'],
    ['Packages and disks', 'apt update, install and remove; dpkg -l; df -h, du -sh'],
    ['Networking', 'ip a, ip route, ping, ss -tuln, curl, dig, ssh, scp, ssh-keygen'],
    ['Scripting', '#!/bin/bash, variables, read, $1 and $#, if and test, for and while loops, exit codes'],
  ];
  return section('5 · Study system', 'Study system and high-yield commands', `
    <div class="grid2">
      <div class="card"><div class="lbl">Every week</div>A one-page command sheet per week, a 10-question quiz in exam style, and the lab tasks from the lecture plan, done on the lab VM without notes.</div>
      <div class="card"><div class="lbl">Mistake log</div>Each student keeps a log of wrong quiz answers with the correct command and a one-line reason. Revision in weeks 15–16 starts from this log.</div>
      <div class="card"><div class="lbl">Question styles</div>Practise both styles: choosing the right option, and typing an exact command or path in a fill-in-the-blank question. Exact spelling and options matter.</div>
      <div class="card"><div class="lbl">Theory questions</div>Topic 011 asks about distributions, open-source licences and Linux careers. These are memory questions: one summary sheet and a 20-question drill cover them.</div>
    </div>
    <h3>High-yield commands</h3>
    ${tbl(['Area', 'Commands and options students should know without notes'], plain(cmds))}
  `);
}

function gatePage() {
  const tiers = [
    ['<span class="tier g">Ready</span>', 'Practice test 2 score of 75% or more, and the mistake log reviewed', 'Book in June–July'],
    ['<span class="tier a">Nearly ready</span>', '60–74%', 'Two more timed practice tests in June; book once above 75%'],
    ['<span class="tier r">Not yet</span>', 'Below 60%', 'Revise by topic over the summer; book in the 5th semester'],
  ];
  const budget = [
    ['Exam fee', 'Commonly given as USD 120 per attempt, with lower fees in some regions. Check the price for India on LPI’s site.'],
    ['Discounts', 'Ask LPI about education pricing and its academic partner programme before booking for the whole cohort.'],
    ['Retake reserve', 'Budget for retakes for about 15% of the students who book.'],
    ['Who pays', 'To agree with Chitkara: the university, the student, or shared. A refund for students who pass first time is one option.'],
  ];
  return section('6 · Readiness and booking', 'Readiness gate, booking and budget', `
    <p class="lead">Practice test 2 in week 16 decides who books in June–July. The gate protects students from failing an exam they are not ready for.</p>
    ${tbl(['Tier', 'Rule', 'Next step'], tiers.map(([a, b, c]) => [a, esc(b), esc(c)]))}
    <h3>Booking</h3>
    <ul>
      <li>Students book through LPI and Pearson VUE with their own LPI account; the trainer keeps a list of booked dates.</li>
      <li>Book in groups at a nearby test centre where possible; otherwise check the online-exam rules early.</li>
      <li>Students bring an accepted photo ID that matches the name on their LPI account.</li>
    </ul>
    <h3>Budget</h3>
    ${tbl(['Item', 'Detail'], plain(budget))}
  `);
}

function resourcesPage() {
  const res = [
    ['LPI Learning Materials', 'Free official learning materials for Linux Essentials, published by LPI on its learning site.'],
    ['Linux Foundation: Introduction to Linux', 'A free self-paced course that covers the same ground in more depth.'],
    ['Course material', 'The weekly command sheets, the Tier 2 daily lecture plan and the two practice tests.'],
    ['man pages and --help', 'Practise answering a question from the man page alone, as the exam rewards exact options.'],
    ['Practice tests', 'Use reputable practice tests for timing only. Do not use “braindump” sites: they break LPI’s exam rules and can lead to a ban.'],
  ];
  const upgrade = [
    ['RHCSA (EX200), Red Hat', 'Hands-on administration exam on RHEL; the Tier 1 target. Suited to students heading for Linux, cloud or DevOps roles.', 'After Linux Essentials, with RHEL practice in the 5th or 6th semester'],
    ['LPIC-1 (101 and 102), LPI', 'Two vendor-neutral exams on system administration; the next LPI level.', 'For students who prefer multiple-choice exams'],
    ['AWS Certified Cloud Practitioner', 'Entry-level cloud exam; links to the AWS work in Backend.', 'Optional, for cloud-support roles'],
  ];
  return section('7 · Resources', 'Resources and the upgrade path to RHCSA', `
    ${tbl(['Resource', 'Use'], plain(res))}
    <h3>Next certifications</h3>
    ${tbl(['Certification', 'What it is', 'When'], plain(upgrade))}
    <div class="note">Tier 2 students who do well can switch to the Tier 1 path: the Tier 1 RHCSA guide sets out the RHEL-based preparation.</div>
  `);
}

function sourcesPage() {
  const src = [
    ['LPI, Linux Essentials certification page', 'lpi.org/our-certifications/linux-essentials', 'Exam versions, 1.6 retirement date, pricing by country'],
    ['LPI wiki, Linux Essentials Objectives V2.0', 'wiki.lpi.org/wiki/Linux_Essentials_Objectives_V2.0', 'Official topics, objectives and weights'],
    ['LPI wiki, summary of changes from 1.6 to 2.0', 'wiki.lpi.org/wiki/LinuxEssentials_Summary_Version_1.6_To_2.0', 'What changed in version 2.0'],
    ['Pearson VUE, LPI exams', 'pearsonvue.com/lpi', 'Exam length, number of questions, booking'],
    ['LPI Learning Materials', 'learning.lpi.org', 'Free study material'],
  ];
  return section('8 · Sources', 'Sources and how to keep this guide current', `
    ${tbl(['Source', 'Address', 'Used for'], plain(src))}
    <h3>Keeping this guide current</h3>
    <ul>
      <li>Check LPI’s pages before the semester starts and again before students book: fees, exam versions and retake rules change.</li>
      <li>The approximate question split in section 2 comes from exam-prep sources; replace it with LPI’s published weights when the practice tests are written.</li>
      <li>If LPI publishes a new version, update the topic map in section 3 and the two practice tests.</li>
    </ul>
    <p class="small muted">Prepared on 28 December 2026 from LPI and Pearson VUE information as published at the time, with exam-prep sources used only where marked.</p>
  `);
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Linux Essentials: certification guide and strategy (Tier 2)</title><style>${css}</style></head><body>
${coverPage()}${summaryPage()}${examPage()}${mapPage()}${timelinePage()}${studyPage()}${gatePage()}${resourcesPage()}${sourcesPage()}
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: out, format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<div></div>',
    footerTemplate: `<div style="width:100%; font-family:Inter, sans-serif; font-size:7pt; color:#7a8492; padding:0 15mm; display:flex; justify-content:space-between;"><span>Linux Essentials: certification guide and strategy (Tier 2) · Hitbullseye × Chitkara University · 2027</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  });
  await browser.close();
  console.log('Wrote', out);
})();
