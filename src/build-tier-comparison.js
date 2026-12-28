// Builds the Tier 1 vs Tier 2 comparison report PDF.
// Reads both tiers' data (src/*-data.js and src/tier2/*-data.js), so the course-by-course tables always match the plans.
// Usage: node src/build-tier-comparison.js [output.pdf]
const path = require('path');
const { chromium } = require('playwright');

const T = {
  1: { weekly: require('./weekly-plan-data'), daily: require('./daily-plan-data'), caps: require('./capstone-data').courses },
  2: { weekly: require('./tier2/weekly-plan-data'), daily: require('./tier2/daily-plan-data'), caps: require('./tier2/capstone-data').courses },
};
const out = process.argv[2] || path.join(__dirname, '..', 'Chitkara Tier 1 vs Tier 2 comparison 2027.pdf');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const course = (t, id) => [...T[t].weekly.courses4, ...T[t].weekly.courses6].find(c => c.id === id);
const cap = (t, id) => T[t].caps.find(c => c.id === id);
const flat = (t, id) => T[t].daily.lectures[id].flat();
const ORDER = ['dsa4', 'backend4', 'linux4', 'ml4', 'advdsa6', 'mern6', 'asd6'];

// Sanity checks: both tiers must keep the same courses, weeks and lecture counts, so timetables stay identical.
for (const id of ORDER) {
  const a = T[1].daily.lectures[id].map(w => w.length).join(), b = T[2].daily.lectures[id].map(w => w.length).join();
  if (a !== b) throw new Error(`${id}: lecture counts differ between tiers`);
  if (course(1, id).weeks.length !== 16 || course(2, id).weeks.length !== 16) throw new Error(`${id}: expected 16 weeks`);
}
['programs'].forEach(() => T[1].weekly.programs.forEach((p, i) => { if (p.total !== T[2].weekly.programs[i].total) throw new Error(p.id + ': hours differ'); }));

const count = (t, id, re) => flat(t, id).filter(l => re.test(l[0])).length;
const RE_CONTEST = /^Contest/;
const RE_MOCK = /^(?!.*review)(.*(mock|practice test)|machine coding round)/i; // mock tests, practicals and interviews, not review lectures

const A = '#4338ca', B = '#0f766e'; // Tier 1, Tier 2 accents
const css = `
@page { size: A4 landscape; margin: 11mm 12mm 13mm 12mm; }
* { box-sizing: border-box; }
body { font-family: 'Inter', sans-serif; color: #1c2430; font-size: 9pt; line-height: 1.38; margin: 0; }
h1 { font-size: 26pt; font-weight: 700; letter-spacing: -0.02em; margin: 0 0 6px; line-height: 1.12; }
h2 { font-size: 15pt; font-weight: 650; margin: 0 0 5px; letter-spacing: -0.01em; }
h3 { font-size: 10.3pt; font-weight: 650; margin: 11px 0 5px; }
p { margin: 0 0 6px; }
ul { margin: 0 0 7px; padding-left: 16px; }
li { margin-bottom: 2px; }
.page { page-break-after: always; }
.page:last-child { page-break-after: auto; }
.kicker { font-size: 8.3pt; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #5b6675; margin-bottom: 5px; }
.lead { font-size: 10.2pt; color: #3a4554; margin-bottom: 9px; max-width: 245mm; }
.muted { color: #5b6675; }
.small { font-size: 8pt; }
.cover { height: 182mm; display: flex; flex-direction: column; justify-content: space-between; }
.cover .band { border-left: 4px solid ${A}; padding-left: 14px; margin-top: 16mm; }
.cover .sub { font-size: 12.5pt; color: #3a4554; margin-top: 4px; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 9px; }
.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 9px; }
.card { border: 1px solid #d5dbe3; border-radius: 6px; padding: 9px 11px; break-inside: avoid; }
.card .lbl { font-weight: 600; margin-bottom: 3px; }
.card .big { font-size: 15pt; font-weight: 700; line-height: 1.15; }
.card.t1 { border-top: 3px solid ${A}; } .card.t1 .big { color: ${A}; }
.card.t2 { border-top: 3px solid ${B}; } .card.t2 .big { color: ${B}; }
.card.same { border-top: 3px solid #94a3b8; }
table { width: 100%; border-collapse: collapse; margin-bottom: 7px; }
th { text-align: left; font-weight: 600; font-size: 7.9pt; color: #3a4554; background: #eef1f6; padding: 4px 6px; border-bottom: 1px solid #c3ccd7; }
th.t1 { color: ${A}; } th.t2 { color: ${B}; }
td { vertical-align: top; padding: 3.5px 6px; border-bottom: 1px solid #e3e8ee; font-size: 8.3pt; }
tr { break-inside: avoid; }
thead { display: table-header-group; }
td.k { font-weight: 600; white-space: nowrap; }
td.wk { font-weight: 700; text-align: center; width: 24px; color: #5b6675; }
.weeks td { font-size: 7.25pt; line-height: 1.24; padding: 2.1px 5px; }
.weeks td b { font-size: 7.6pt; }
.weeks td.t1 b { color: ${A}; } .weeks td.t2 b { color: ${B}; }
.weeks td.t2 { background: #f6fbfa; }
.meta { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 3px 0 6px; }
.meta div { font-size: 8pt; border-left: 3px solid; padding: 2px 8px; }
.meta .m1 { border-color: ${A}; } .meta .m2 { border-color: ${B}; background: #f6fbfa; }
.tag { display: inline-block; font-size: 7.4pt; font-weight: 700; border-radius: 9px; padding: 0 7px; margin-right: 4px; color: #fff; }
.tag.t1 { background: ${A}; } .tag.t2 { background: ${B}; }
.compact td { font-size: 7.7pt; padding: 2.6px 6px; line-height: 1.28; }
.compact .card { padding: 7px 10px; font-size: 8.3pt; }
.compact h3 { margin: 7px 0 4px; }
.note { border-left: 3px solid #94a3b8; background: #f5f7fa; padding: 6px 10px; margin: 7px 0; font-size: 8.4pt; }
`;
const section = (kicker, h, body, cls = 'page') => `<section class="${cls}"><div class="kicker">${esc(kicker)}</div><h2>${esc(h)}</h2>${body}</section>`;
const tbl = (head, rows, cls = '', hcls = []) => `<table class="${cls}"><thead><tr>${head.map((h, i) => `<th class="${hcls[i] || ''}">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="k"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const plain = rows => rows.map(r => r.map(esc));

function coverPage() {
  return `<section class="page cover">
    <div class="band">
      <div class="kicker">Hitbullseye × Chitkara University · Technical training · January–May 2027</div>
      <h1>Tier 1 and Tier 2 plans compared</h1>
      <div class="sub">CSE 4th, CSE AIML 4th and CSE 6th semester · 7 courses and AI Literacy · prepared 28 December 2026</div>
      <p class="lead" style="margin-top:14px">Chitkara’s Training and Placement Officer found that the Tier 1 plan suits students who can crack companies offering ₹10 lakh CTC or more. Tier 2 is an easier plan for students preparing for mass recruiters and service companies. This report shows what stays the same, what changes and why, course by course.</p>
    </div>
    <div class="grid3">
      <div class="card t1"><div class="lbl"><span class="tag t1">Tier 1</span>Product-company level</div><div class="big">₹10 lakh+ CTC</div><div class="muted">Product and fintech firms, startups and premium services tracks. Medium-to-hard DSA, advanced projects, RHCSA.</div></div>
      <div class="card t2"><div class="lbl"><span class="tag t2">Tier 2</span>Mass-recruiter level</div><div class="big">≈ ₹3.5–8 lakh CTC</div><div class="muted">TCS, Infosys, Wipro, Accenture, Cognizant, Capgemini and similar. Easy-to-medium coding, SQL, CS fundamentals, guided projects.</div></div>
      <div class="card same"><div class="lbl">The same in both</div><div class="big" style="color:#475569">380 · 476 · 340 h</div><div class="muted">Courses, hours, lectures per week, the 16-week calendar, assessment weeks and the 20-hour AI Literacy module.</div></div>
    </div>
  </section>`;
}

function glancePage() {
  const rows = [
    ['Who it is for', 'Students aiming at product companies, startups and premium services tracks (₹10 lakh+)', 'Students preparing for mass recruiters and service companies (≈ ₹3.5–8 lakh)'],
    ['Starting point', 'Assumes the 3rd-semester basics are secure; new patterns from week 2', 'Rebuilds the basics first: programming, arrays, strings, then each structure'],
    ['Coding level', 'Medium to hard online-assessment problems; Product and Mass-recruiter tracks in Advanced DSA', 'Easy problems first, easy-medium once the easy set is solved; a challenge set for faster students'],
    ['Test formats', 'Product-company and recruiter OAs, machine-coding rounds, design interviews', 'Service-company formats: TCS NQT, Infosys, Accenture, Cognizant, Capgemini, Wipro; pseudo-code and output questions every week'],
    ['Coding language', 'One OA language per cohort: C++ or Java', 'One language per cohort: C, C++, Java or Python'],
    ['Projects', 'Open-ended, industry-scale; four key features; intermediate and advanced', 'Guided, from starter templates; three key features; foundation and intermediate'],
    ['Cloud (AWS)', 'Backend: IAM, EC2, RDS, S3, CloudWatch. Full Stack: Cognito, Lambda, DynamoDB, SQS, CDK', 'Backend: IAM, EC2, S3. Full Stack: EC2, S3 or Amplify, S3 uploads'],
    ['Linux certification', 'RHCSA (Red Hat, EX200): hands-on, on RHEL 10', 'LPI Linux Essentials 2.0 (010-200): multiple choice, on Ubuntu; RHCSA as the next step'],
    ['System Design', 'Distributed systems: replication, consensus, event streaming, SLOs, failure drills', 'From the foundations: web, APIs, databases, scaling, caching, queues, OOP and low-level design'],
    ['Weeks 13–16, CSE 6th', 'Interview sprint for product and recruiter OAs, design interviews', 'Company-format mock tests, CS fundamentals revision, mock interviews'],
  ];
  const same = ['Seven courses with the same names and course codes, plus the 20-hour AI Literacy module', 'Hours: CSE 4th 380 h, CSE AIML 4th 476 h, CSE 6th 340 h', 'Lectures per week in every course, so timetables and trainer allocation do not change', 'Week 1 diagnostic, weekly DSA contests, mid-semester re-test in week 8, end-term in week 16', 'Paired projects: Backend with Linux, ML with Backend, Full Stack with System Design', '25 capstone projects per course (175 in each tier)'];
  return section('At a glance', 'What changes between the tiers, and what does not', `
    ${tbl(['', 'Tier 1', 'Tier 2'], plain(rows), '', ['', 't1', 't2'])}
    <h3>The same in both tiers</h3>
    <div class="grid3">${[0, 2, 4].map(i => `<div class="card same small"><ul style="margin:0">${same.slice(i, i + 2).map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>`).join('')}</div>
  `);
}

function numbersPage() {
  const rows = ORDER.map(id => {
    const c1 = cap(1, id), c2 = cap(2, id);
    return [esc(course(1, id).name), String(flat(1, id).length),
      `${count(1, id, RE_CONTEST)} / ${count(2, id, RE_CONTEST)}`, `${count(1, id, RE_MOCK)} / ${count(2, id, RE_MOCK)}`,
      `${c1.projects.filter(p => p.lv === 'A').length} adv · ${c1.projects.filter(p => p.lv === 'I').length} int`,
      `${c2.projects.filter(p => p.lv === 'I').length} int · ${c2.projects.filter(p => p.lv === 'F').length} fdn`,
      `${c1.min} of ${c1.groups.length} / ${c2.min} of ${c2.groups.length}`];
  });
  const samePhases = T[1].weekly.programs.every((p, i) => p.phases.join() === T[2].weekly.programs[i].phases.join());
  const prog = T[1].weekly.programs.map((p, i) => [esc(p.name), esc(p.perWeek), esc(p.total), esc(p.phases.join(' → ')), ...(samePhases ? [] : [esc(T[2].weekly.programs[i].phases.join(' → '))])]);
  const progHead = ['Program', 'Lectures per week (both tiers)', 'Hours (both tiers)', ...(samePhases ? ['Phases (both tiers)'] : ['Phases, Tier 1', 'Phases, Tier 2'])];
  return section('In numbers', 'Lectures, assessments and capstones by course', `
    <p class="lead">Lecture counts are identical in both tiers, so every course fits the same timetable. Assessment rhythm stays the same; what changes is the difficulty and format of each test and project.</p>
    ${tbl(['Course', 'Lectures (both tiers)', 'Contests T1 / T2', 'Mocks and practice tests T1 / T2', 'Capstones, Tier 1', 'Capstones, Tier 2', 'Min. concept groups T1 / T2'], rows, '', ['', '', '', '', 't1', 't2', ''])}
    <p class="small muted">Counts are read from the daily lecture plans. Mocks count lectures that are a mock OA, practice test, mock practical or mock interview session; review lectures are not counted. Tier 2 Advanced DSA gives two week-15 lectures to interview basics and CS fundamentals revision, so it has one fewer mock interview session; Tier 2 System Design replaces the machine-coding round with worked design cases that end in mock design interviews.</p>
    <h3>Programs</h3>
    ${tbl(progHead, prog, '', ['', '', '', samePhases ? '' : 't1', 't2'])}
  `);
}

function coursePage(id) {
  const c1 = course(1, id), c2 = course(2, id);
  const rows = c1.weeks.map((w1, i) => {
    const w2 = c2.weeks[i];
    return `<tr><td class="wk">${i + 1}</td><td class="t1"><b>${esc(w1.t)}.</b> ${esc(w1.topics)}</td><td class="t2"><b>${esc(w2.t)}.</b> ${esc(w2.topics)}</td></tr>`;
  }).join('');
  return `<section class="page">
    <div class="kicker">Course by course · ${esc(c1.programs.split('(')[0].trim())} · ${flat(1, id).length} lectures in both tiers</div>
    <h2>${esc(c1.name)}</h2>
    <div class="meta"><div class="m1"><span class="tag t1">Tier 1</span><b>Outcome:</b> ${esc(c1.outcome)}</div><div class="m2"><span class="tag t2">Tier 2</span><b>Outcome:</b> ${esc(c2.outcome)}</div></div>
    <table class="weeks"><thead><tr><th>Wk</th><th class="t1" style="width:49%">Tier 1: focus and topics</th><th class="t2">Tier 2: focus and topics</th></tr></thead><tbody>${rows}</tbody></table>
  </section>`;
}

function aiPage() {
  const a1 = T[1].weekly.aiLit, a2 = T[2].weekly.aiLit;
  const rows = a1.weeks.map((w1, i) => { const w2 = a2.weeks[i]; return `<tr><td class="wk">${w1.w}</td><td class="t1"><b>${esc(w1.t)}.</b> ${esc(w1.topics)}</td><td class="t2"><b>${esc(w2.t)}.</b> ${esc(w2.topics)}</td></tr>`; }).join('');
  return `<section class="page">
    <div class="kicker">Course by course · all three programs · 10 sessions of 2 h in both tiers</div>
    <h2>${esc(a1.name)}</h2>
    <div class="meta"><div class="m1"><span class="tag t1">Tier 1</span><b>Outcome:</b> ${esc(a1.outcome)}</div><div class="m2"><span class="tag t2">Tier 2</span><b>Outcome:</b> ${esc(a2.outcome)}</div></div>
    <table class="weeks"><thead><tr><th>Wk</th><th class="t1" style="width:49%">Tier 1: focus and topics</th><th class="t2">Tier 2: focus and topics</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="note">Both tiers run AI Literacy in weeks 3–12 and keep AI tools out of contests, mock tests and the diagnostic. Tier 2 spends more time on guided practice and less on how language models work inside.</div>
  </section>`;
}

function capstonePage() {
  const rows = ORDER.map(id => {
    const c1 = cap(1, id), c2 = cap(2, id);
    return [esc(c1.code), esc(c1.stack), esc(c2.stack)];
  });
  const ex = ORDER.map(id => [esc(cap(1, id).code), esc(cap(1, id).projects.slice(0, 2).map(p => p.t).join(' · ')), esc(cap(2, id).projects.slice(0, 2).map(p => p.t).join(' · '))]);
  return section('Capstones', 'Capstone projects: scope, stack and examples', `
    <div class="grid2">
      <div class="card t1"><div class="lbl"><span class="tag t1">Tier 1</span>Industry-scale projects</div>Intermediate and advanced levels. Four key features each, covering most of the course’s concept groups. Teams report measured results: benchmarks, load tests, model metrics or cost reports.</div>
      <div class="card t2"><div class="lbl"><span class="tag t2">Tier 2</span>Guided projects</div>Foundation and intermediate levels. Three key features each, on familiar problems, with a starter template where useful. Teams report test results, response times or a model metric.</div>
    </div>
    ${tbl(['Course', 'Tier 1 stack and deliverables', 'Tier 2 stack and deliverables'], rows, '', ['', 't1', 't2'])}
    <h3>Example projects (first two in each catalogue)</h3>
    ${tbl(['Course', 'Tier 1', 'Tier 2'], ex, '', ['', 't1', 't2'])}
  `, 'page compact');
}

function certPage() {
  const rows = [
    ['Certification', 'Red Hat Certified System Administrator (RHCSA)', 'LPI Linux Essentials, version 2.0'],
    ['Exam code', 'EX200', '010-200 (010-160 retires in April 2027)'],
    ['Format', 'Hands-on tasks on a live RHEL system; graded on the end state after a reboot', '40 questions in 60 minutes: multiple choice and fill-in-the-blank'],
    ['Pass mark', '210 out of 300 (70%)', '500 on a scaled score of 200–800'],
    ['Validity', '3 years', 'Lifetime'],
    ['Fee', 'About ₹20,000 plus GST list price; 50% off through Red Hat Academy (to confirm)', 'Commonly USD 120, lower in some regions (India price to confirm on lpi.org)'],
    ['Lab platform', 'RHEL 10 (or Rocky Linux / AlmaLinux)', 'Ubuntu LTS lab VMs'],
    ['In the plan', 'All objective areas by week 11; RHCSA mock practicals in weeks 14 and 16', 'Core topics by week 12; practice tests in weeks 15 and 16'],
    ['Readiness gate', 'Mock 2: 80%+ book, 60–79% practise and re-sit, below 60% not this cycle', 'Practice test 2: 75%+ book, 60–74% two more tests, below 60% book later'],
    ['Exam window', 'June–July 2027, optional', 'June–July 2027, optional'],
    ['Next step', 'RHCE', 'RHCSA (Tier 1 path) or LPIC-1'],
  ];
  return section('Certification', 'Linux certification track: RHCSA in Tier 1, Linux Essentials in Tier 2', `
    <p class="lead">Both tiers offer one optional industry certification through the 4th-semester Linux course. Tier 2 swaps the hands-on RHCSA for the entry-level Linux Essentials exam, which matches its content and costs far less.</p>
    ${tbl(['', 'Tier 1', 'Tier 2'], plain(rows), '', ['', 't1', 't2'])}
    <p class="small muted">Exam facts change; each tier’s certification guide lists its sources. Check the official Red Hat and LPI pages before booking.</p>
  `);
}

function choosingPage() {
  const docs = [
    ['Weekly execution plan', 'Chitkara weekly execution plan Jan-May 2027.pdf', '… (Tier 2).pdf'],
    ['Daily lecture plan', 'Chitkara daily lecture plan Jan-May 2027.pdf', '… (Tier 2).pdf'],
    ['Detailed daily lecture plan (Excel)', 'Chitkara detailed daily lecture plan Jan-May 2027.xlsx', '… (Tier 2).xlsx'],
    ['Capstone project catalogue', 'Chitkara capstone project catalogue 2027.pdf', '… (Tier 2).pdf'],
    ['Capstone project tracker (Excel)', 'Chitkara capstone project tracker 2027.xlsx', '… (Tier 2).xlsx'],
    ['Linux certification guide', 'RHCSA Linux certification guide and strategy.pdf', 'Linux Essentials certification guide and strategy (Tier 2).pdf'],
    ['Placement alignment review', 'Chitkara technical training placement alignment review.pdf', '… (Tier 2).pdf'],
  ];
  return section('Using the two tiers', 'Choosing a tier, moving between tiers, and the documents', `
    <div class="grid3">
      <div class="card"><div class="lbl">Week 1: placing students</div>The diagnostic test and the 3rd and 5th-semester results suggest a tier for each student. The trainer and the student agree on it; Chitkara decides whether tiers run as whole sections or as groups inside a section.</div>
      <div class="card"><div class="lbl">Week 8: reviewing placements</div>The mid-semester re-test can move a student between tiers. Because both tiers share the calendar and lecture counts, a student who moves joins the same week in the other tier.</div>
      <div class="card"><div class="lbl">Stretching Tier 2 students</div>Tier 2 students who do well can take the Tier 1 contests and practice sets while staying in Tier 2 lectures, and can move to RHCSA after Linux Essentials.</div>
    </div>
    <h3>Documents in each tier</h3>
    ${tbl(['Document', 'Tier 1 file', 'Tier 2 file'], plain(docs), '', ['', 't1', 't2'])}
    <h3>Training Hub</h3>
    <p>The web app has a Tier 1 | Tier 2 switch in the top bar. The choice is remembered, and links ending in <b>?tier=1</b> or <b>?tier=2</b> open a tier directly. Course pages, schedules, capstones, certifications, documents and announcements follow the chosen tier, and the delivery tracker keeps separate ticks for each tier.</p>
    <div class="note">Open question for Chitkara: should Tier 2 students sit the same end-term test as Tier 1 students, or a Tier 2 paper? Recruiter CTC bands in this report are approximate and can be checked against the placement cell’s 2025-26 drive-wise data.</div>
  `);
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Tier 1 and Tier 2 plans compared</title><style>${css}</style></head><body>
${coverPage()}${glancePage()}${numbersPage()}${ORDER.map(coursePage).join('')}${aiPage()}${capstonePage()}${certPage()}${choosingPage()}
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: out, format: 'A4', landscape: true, printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<div></div>',
    footerTemplate: `<div style="width:100%; font-family:Inter, sans-serif; font-size:7pt; color:#7a8492; padding:0 12mm; display:flex; justify-content:space-between;"><span>Tier 1 and Tier 2 plans compared · Hitbullseye × Chitkara University · Jan–May 2027</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  });
  await browser.close();
  console.log('Wrote', out);
})();
