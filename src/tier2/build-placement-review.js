// Builds the Tier 2 placement alignment review PDF: how the easier Tier 2 plan maps to mass-recruiter and
// service-company hiring. Course facts are read from the Tier 2 data, so the review matches the plans.
// Tier 1's review is exported from a separate document and is not built here.
// Usage: node src/tier2/build-placement-review.js [output.pdf]
const path = require('path');
const { chromium } = require('playwright');
const weekly = require('./weekly-plan-data');
const { lectures } = require('./daily-plan-data');
const { courses: caps } = require('./capstone-data');

const out = process.argv[2] || path.join(__dirname, '..', '..', 'Chitkara technical training placement alignment review (Tier 2).pdf');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const all = [...weekly.courses4, ...weekly.courses6];
const byId = Object.fromEntries(all.map(c => [c.id, c]));
const nLect = id => lectures[id].flat().length;
const nContest = id => lectures[id].flat().filter(l => /^Contest/.test(l[0])).length;
const nMock = id => lectures[id].flat().filter(l => /^(Mock OA|Full mock OA|Services mock OA|Practice test|Mock interviews|Mock design interviews)/.test(l[0])).length;
const nF = id => caps.find(c => c.id === id).projects.filter(p => p.lv === 'F').length;

const A = '#8a4b0f';
const css = `
@page { size: A4; margin: 14mm 15mm 16mm 15mm; }
* { box-sizing: border-box; }
body { font-family: 'Inter', sans-serif; color: #1c2430; font-size: 9.2pt; line-height: 1.42; margin: 0; }
h1 { font-size: 23pt; font-weight: 700; letter-spacing: -0.02em; margin: 0 0 6px; line-height: 1.12; }
h2 { font-size: 14.5pt; font-weight: 650; margin: 0 0 6px; letter-spacing: -0.01em; }
h3 { font-size: 10.3pt; font-weight: 650; margin: 12px 0 5px; }
p { margin: 0 0 7px; }
ul, ol { margin: 0 0 8px; padding-left: 17px; }
li { margin-bottom: 3px; }
.page { page-break-after: always; }
.page:last-child { page-break-after: auto; }
.kicker { font-size: 8.3pt; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: ${A}; margin-bottom: 6px; }
.lead { font-size: 10.2pt; color: #3a4554; margin-bottom: 9px; }
.muted { color: #5b6675; }
.small { font-size: 8.2pt; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-bottom: 9px; }
.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; margin-bottom: 9px; }
.card { border: 1px solid #d5dbe3; border-radius: 6px; padding: 8px 10px; break-inside: avoid; }
.card .lbl { font-weight: 600; margin-bottom: 2px; }
.card .big { font-size: 14pt; font-weight: 700; color: ${A}; line-height: 1.15; }
.card.accent { border-color: #e6c9a8; background: #fdf6ee; }
table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
th { text-align: left; font-weight: 600; font-size: 7.9pt; color: #3a4554; background: #f3eee8; padding: 4px 5px; border-bottom: 1px solid #d4c8ba; }
td { vertical-align: top; padding: 3.5px 5px; border-bottom: 1px solid #e8e3dc; font-size: 8.3pt; }
tr { break-inside: avoid; }
thead { display: table-header-group; }
td.k { font-weight: 600; }
.c { font-weight: 600; }
.c.y { color: #1f7a3f; } .c.p { color: #a86b00; } .c.n { color: #b23b3b; }
.note { border-left: 3px solid ${A}; background: #fdf6ee; padding: 7px 10px; margin: 8px 0; font-size: 8.5pt; }
`;
const section = (kicker, h, body) => `<section class="page"><div class="kicker">${esc(kicker)}</div><h2>${esc(h)}</h2>${body}</section>`;
const tbl = (head, rows, cls = '') => `<table class="${cls}"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="k"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const plain = rows => rows.map(r => r.map(esc));
const mark = s => `<span class="c ${s === 'Covered' ? 'y' : s === 'Partial' ? 'p' : 'n'}">${esc(s)}</span>`;

function summaryPage() {
  const verdict = [
    ['CSE 6th', 'Well aligned with service-company tests and interviews', 'Advanced DSA in company formats; mock tests and interviews in weeks 13–16', 'Aptitude, verbal and communication still need slots of their own'],
    ['CSE 4th', 'Sound foundation for the 2028 season', 'DSA from basics, SQL interview queries, guided Backend project', 'OOP in the chosen language; aptitude'],
    ['CSE AIML 4th', 'Good fit for services and analytics roles', 'Python, pandas, SQL and standard scikit-learn models', 'Excel or BI tools for analytics roles'],
  ];
  return `<section class="page">
    <div class="kicker">Hitbullseye × Chitkara University · Tier 2 · prepared 28 December 2026</div>
    <h1>Chitkara technical training: placement alignment review (Tier 2)</h1>
    <p class="lead">Chitkara’s Training and Placement Officer found that the Tier 1 plan suits students who can crack companies offering ₹10 lakh CTC or more. Tier 2 is an easier plan for the larger group of students who will be placed through mass recruiters and service companies, at roughly ₹3.5–8 lakh CTC. Both plans run side by side, with the same courses, hours and calendar.</p>
    <h3>Executive summary</h3>
    <p>Mass recruiters test easy-to-medium coding, pseudo-code and output questions, SQL and CS fundamentals, aptitude and communication. Tier 2 rebuilds every course around those tests: DSA starts from loops and arrays, Advanced DSA revises the 4th-semester topics before new ones and ends with company-format mocks, and System Design starts from how the web works. Projects are guided, with simpler scope and starter templates.</p>
    ${tbl(['Program', 'Verdict', 'Strongest fit', 'Remaining gap'], plain(verdict))}
    <h3>Top recommendations</h3>
    <ol>
      <li>Place each student in Tier 1 or Tier 2 from the week 1 diagnostic and the 3rd and 5th-semester results, and review placements after the week 8 re-test.</li>
      <li>Keep one cohort language (C, C++, Java or Python) for coding, so practice builds up across semesters.</li>
      <li>Add an aptitude, reasoning and verbal track for every Tier 2 student. It is the first elimination round at nearly every mass recruiter.</li>
      <li>Run the CS fundamentals revision (OOP, DBMS and SQL, OS, networks) in CSE 6th weeks 13–16, as Tier 2 Advanced DSA already plans.</li>
      <li>Offer the Linux Essentials exam (LPI 010-200) as an optional, low-cost credential, with RHCSA kept for students who move up to Tier 1.</li>
    </ol>
  </section>`;
}

function marketPage() {
  const seg = [
    ['IT services, mass tracks', 'TCS (Ninja), Infosys (Systems Engineer), Wipro, Cognizant (GenC), Capgemini, HCLTech, Tech Mahindra, LTIMindtree', 'about 3.5–7 LPA', 'Aptitude, reasoning and verbal; 1–2 easy coding problems or pseudo-code questions; CS fundamentals MCQs; technical and HR interview'],
    ['Consulting, analyst tracks', 'Accenture, Deloitte (analyst roles)', 'about 4.5–8 LPA', 'Cognitive and technical assessment, 2 coding problems, communication assessment, interview'],
    ['Premium services tracks (stretch)', 'TCS Digital and Prime, Infosys SP and DSE, Cognizant GenC Next', 'about 7–12 LPA', 'Medium DSA, SQL, OOP and a project discussion: the top Tier 2 students can reach these'],
    ['Analytics and support roles', 'Analytics and cloud-support teams in services firms', 'about 4–8 LPA', 'SQL, Excel, Python basics, Linux basics, communication'],
  ];
  const tests = [
    ['Coding', 'Easy array, string and number problems; occasionally one medium problem', 'DSA weeks 2–14, Advanced DSA weeks 1–12, weekly contests'],
    ['Pseudo-code and output', 'Tracing loops, recursion and operators in C, Java or Python', '10 questions a week in DSA; Advanced DSA weeks 13–14'],
    ['CS fundamentals', 'OOP, DBMS and SQL, OS, networks as MCQs and interview questions', 'SQL in Backend and System Design; OS in Linux week 12; revision in Advanced DSA week 15'],
    ['Projects', 'Explaining one project clearly in the interview', 'Guided Backend, ML and Full Stack projects, with a README and demo'],
    ['Aptitude and communication', 'Quantitative, logical and verbal sections; written and spoken English', 'Not in the technical courses: needs the add-on track'],
  ];
  return section('Who Tier 2 is for', 'The recruiters Tier 2 prepares students for', `
    <p class="lead">Most Chitkara CSE offers come from volume recruiters. Tier 2 aims at their standard tracks first and gives the strongest Tier 2 students a route to the premium services tracks.</p>
    ${tbl(['Segment', 'Examples', 'Typical fresher CTC (approx.)', 'What the selection process tests'], plain(seg))}
    <h3>What their tests ask, and where Tier 2 teaches it</h3>
    ${tbl(['Test area', 'Typical questions', 'Where Tier 2 covers it'], plain(tests))}
    <div class="note">CTC bands and test formats come from the Tier 1 review and from prep-provider pages; recruiters change formats every year. Please treat the bands as approximate and confirm them against Chitkara’s 2025-26 drive-wise data.</div>
  `);
}

function matrixPage() {
  const rows = [
    ['Easy-to-medium coding', 'All mass recruiters', 'Covered', 'Covered', 'Covered'],
    ['Pseudo-code and output questions', 'Capgemini, Accenture, TCS, Cognizant', 'Covered', 'Covered', 'Covered'],
    ['SQL and DBMS', 'All, plus analytics roles', 'Covered', 'Covered', 'Covered'],
    ['OOP', 'Technical interviews', 'Covered', 'Partial', 'Partial'],
    ['OS and networks basics', 'Technical MCQs and interviews', 'Covered', 'Covered', 'Covered'],
    ['A project you can explain', 'Technical interviews', 'Covered', 'Covered', 'Covered'],
    ['Aptitude, reasoning and verbal', 'All mass recruiters, first round', 'Not covered', 'Not covered', 'Not covered'],
    ['Communication', 'Accenture, Wipro, all HR rounds', 'Partial', 'Not covered', 'Not covered'],
    ['AI awareness', 'TCS, Infosys, HCLTech, Tech Mahindra', 'Covered', 'Covered', 'Covered'],
    ['Python and data basics', 'Analytics roles', 'Not covered', 'Not covered', 'Covered'],
  ];
  return section('Alignment matrix', 'Recruiter demand against the Tier 2 plan', `
    <p class="lead">Tier 2 covers the technical rounds of mass recruiters in all three programs. The gaps that remain are aptitude and communication, which need their own slots, and OOP in the 4th semester, where it is practised through the cohort language but not taught as a topic.</p>
    ${tbl(['Skill recruiters test', 'Weighted most by', 'CSE 6th', 'CSE 4th', 'CSE AIML 4th'], rows.map(([a, b, ...c]) => [esc(a), esc(b), ...c.map(mark)]))}
    <p class="small muted">Covered: taught and assessed in the Tier 2 plan. Partial: practised but not taught as a topic of its own. Not covered: outside the technical courses.</p>
  `);
}

function changesPage() {
  const rows = [
    ['dsa4', 'Patterns at OA level from week 2; Product and Mass-recruiter tracks', 'Programming basics first; easy problems on every structure; easy-medium only after the easy set; 10 output questions a week'],
    ['backend4', 'REST API with MongoDB, PostgreSQL, testing and AWS (RDS, S3)', 'JavaScript refresher first; guided project from a starter template; SQL interview queries; AWS kept to IAM, EC2 and S3'],
    ['linux4', 'RHEL 10, RHCSA objectives, LVM, SELinux, Podman', 'Ubuntu LTS from the first command; Linux Essentials topics; OS interview concepts; Docker intro'],
    ['ml4', 'Ensembles, imbalance, SHAP, neural networks, embeddings', 'Python and pandas first; standard scikit-learn models; metrics for interviews; a simple Streamlit app'],
    ['advdsa6', 'Hard patterns: segment trees, tries, advanced graphs and DP; product-company OAs', 'Revision of 4th-semester topics, then trees, heaps, graphs and DP basics; services mock OAs and interviews'],
    ['mern6', 'TypeScript, Next.js, RAG features, AWS services and CDK', 'React and Express from the basics; JWT login, S3 uploads, CI tests; deploy on EC2 and S3 or Amplify'],
    ['asd6', 'Distributed systems: replication, consensus, Kafka, SLOs, failure drills', 'Web, APIs and databases first; scaling, caching and queues; OOP and low-level design; entry-level case studies'],
  ];
  return section('What changed from Tier 1', 'Course by course: what Tier 2 keeps and what it simplifies', `
    <p class="lead">Every course keeps its Tier 1 name, weekly load and calendar, so timetables and trainer allocation stay the same. The content level changes.</p>
    ${tbl(['Course', 'Tier 1 focus', 'Tier 2 focus'], rows.map(([id, a, b]) => [esc(byId[id].name) + `<div class="small muted">${nLect(id)} lectures</div>`, esc(a), esc(b)]))}
    <h3>What stays the same</h3>
    <ul>
      <li>Hours: CSE 4th 380 h, CSE AIML 4th 476 h, CSE 6th 340 h, including the 20-hour AI Literacy module.</li>
      <li>The calendar: week 1 diagnostic, mid-semester re-test in week 8, end-term in week 16.</li>
      <li>AWS stays inside Backend (weeks 13–15) and Advanced Full Stack, at a simpler level.</li>
      <li>25 capstone projects per course: simpler projects with three key features each, at foundation and intermediate level.</li>
    </ul>
  `);
}

function program4Page() {
  const d = byId.dsa4, b = byId.backend4, l = byId.linux4, m = byId.ml4;
  const rows = [
    [d.name, d.outcome, `${nContest('dsa4')} contests and 2 mock OAs in service-company format`, `${nF('dsa4')} foundation projects of 25`],
    [b.name, b.outcome, 'Milestones in weeks 8 and 12; demo and viva', `${nF('backend4')} foundation projects of 25`],
    [l.name, l.outcome, 'Mid-semester practical; 2 Linux Essentials practice tests', `${nF('linux4')} foundation projects of 25`],
    [m.name + ' (AIML only)', m.outcome, 'Mini-project, model comparison report, demo', `${nF('ml4')} foundation projects of 25`],
  ];
  return section('Program evaluation', 'CSE 4th and CSE AIML 4th semester', `
    <p class="lead">The 4th semester builds the base the 2028 placement season needs: one coding language used well, SQL, a backend project and Linux. The ML course gives the AIML program a route into analytics and data roles at services firms.</p>
    ${tbl(['Course', 'Outcome', 'Assessment', 'Capstones'], plain(rows))}
    <h3>Remaining gaps and how to close them</h3>
    <div class="grid2">
      <div class="card"><div class="lbl">OOP</div>OOP is practised in the chosen language but not taught as a topic. A 6-hour OOP module (classes, inheritance, polymorphism, interfaces) in the cohort language, in weeks 9–11, would close it.</div>
      <div class="card"><div class="lbl">Aptitude</div>Not part of the technical courses. A weekly aptitude and reasoning slot from the 4th semester builds speed well before the placement tests.</div>
      <div class="card"><div class="lbl">Analytics tools (AIML)</div>Analytics roles also ask for Excel and a BI tool. A short Excel and Power BI workshop after the semester would complete the profile.</div>
      <div class="card accent"><div class="lbl">Moving up to Tier 1</div>Students who score well in the week 8 re-test can join the Tier 1 practice sets and contests while staying in Tier 2 lectures.</div>
    </div>
  `);
}

function program6Page() {
  const a = byId.advdsa6, f = byId.mern6, s = byId.asd6;
  const rows = [
    [a.name, a.outcome, `${nContest('advdsa6')} contests; ${nMock('advdsa6')} mock OAs and interview rounds in weeks 13–16`],
    [f.name, f.outcome, 'Capstone milestones in weeks 8 and 12; demo day; portfolio'],
    [s.name, s.outcome, 'Design test; design document v1 and v2; presentations and mock design interviews'],
  ];
  return section('Program evaluation', 'CSE 6th semester: ready for the July 2027 season', `
    <p class="lead">The 2024 batch faces placements from July 2027. Tier 2 CSE 6th rebuilds the coding base in weeks 1–8, covers trees, graphs and DP basics in weeks 9–12, and spends weeks 13–16 on company-format tests, CS fundamentals and mock interviews.</p>
    ${tbl(['Course', 'Outcome', 'Assessment'], plain(rows))}
    <h3>Placement sprint, weeks 13–16</h3>
    <div class="grid3">
      <div class="card"><div class="lbl">Company tests</div>TCS NQT and Infosys formats in week 13; Accenture, Cognizant, Capgemini and Wipro formats in week 14.</div>
      <div class="card"><div class="lbl">Interviews</div>CS fundamentals revision and two rounds of mock technical interviews in week 15; two full mocks in week 16.</div>
      <div class="card"><div class="lbl">Projects</div>Full Stack demo day and design presentations, so every student can explain one deployed project.</div>
    </div>
    <div class="note">Aptitude, verbal and HR preparation are still needed for the July season. They are not in the technical timetable and should run as a parallel placement track from week 3.</div>
  `);
}

function addonsPage() {
  const add = [
    ['Aptitude, reasoning and verbal', 'All three', '30–40 h', 'Quantitative aptitude, logical reasoning, verbal ability in recruiter formats; weekly timed sections'],
    ['Communication and HR interview', 'All three', '10–12 h', 'Self-introduction, explaining a project, group discussion, email writing, HR questions'],
    ['CS fundamentals module', 'CSE 6th (CSE 4th lighter)', '12–16 h', 'OOP, DBMS and SQL, OS, networks as MCQs and interview answers'],
    ['OOP in the cohort language', 'CSE 4th and CSE AIML 4th', '6 h', 'Classes, inheritance, polymorphism, interfaces, with small programs'],
  ];
  return section('Add-ons and AI Literacy', 'What Tier 2 still needs outside the technical courses', `
    <p class="lead">These add-ons are not timetabled in the course plans, because they need slots beyond the subject timetable. They matter even more for Tier 2 students, because aptitude is the first elimination round at mass recruiters.</p>
    ${tbl(['Module', 'Programs', 'Indicative hours', 'Content'], plain(add))}
    <h3>AI Literacy in Tier 2</h3>
    <p>The 20-hour module runs in weeks 3–12 in all three programs, as in Tier 1, at a gentler pace: every session is guided and hands-on on the student’s own project. Students learn to use AI assistants to learn concepts, understand and debug code and write tests, and to check AI output before using it. AI tools stay out of contests, mock tests and the diagnostic.</p>
    <h3>How students are placed in a tier</h3>
    <ul>
      <li>Week 1: the diagnostic and earlier semester results suggest a tier; the trainer and the student agree on it.</li>
      <li>Week 8: the mid-semester re-test can move a student between tiers. Students can also try Tier 1 contests while staying in Tier 2.</li>
      <li>Both tiers share the calendar, the AI Literacy module and the end-term weeks, so moving between them is simple.</li>
    </ul>
  `);
}

function questionsPage() {
  return section('Open questions and sources', 'Open questions for Chitkara', `
    <ol>
      <li>Which students take Tier 2: whole sections, or students chosen within each section from the diagnostic?</li>
      <li>Can the placement cell share the 2025-26 drive-wise data (recruiter, role, CTC, number of offers), so the CTC bands can be checked?</li>
      <li>Can slots be found for the aptitude and communication track from week 3?</li>
      <li>Should Tier 2 students sit the same end-term test as Tier 1 students, or a Tier 2 paper?</li>
      <li>Will Chitkara fund the optional Linux Essentials exam, or should students pay for it?</li>
    </ol>
    <h3>Sources and caveats</h3>
    <ul class="small">
      <li>Recruiter names, CTC bands and test formats come from the Tier 1 placement alignment review, which drew on aggregator and prep-provider pages. They are approximate.</li>
      <li>Course facts in this review (lectures, contests, mocks, capstones) are read from the Tier 2 plan data when the PDF is built, so they match the Tier 2 weekly and daily plans.</li>
      <li>Linux Essentials details are in the Tier 2 Linux Essentials guide, with its own sources.</li>
    </ul>
    <h3>Companion documents (Tier 2)</h3>
    <ul class="small">
      <li>Weekly execution plan · Daily lecture plan · Detailed daily lecture plan (Excel)</li>
      <li>Capstone project catalogue · Capstone project tracker (Excel) · Linux Essentials certification guide</li>
    </ul>
  `);
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Placement alignment review (Tier 2)</title><style>${css}</style></head><body>
${summaryPage()}${marketPage()}${matrixPage()}${changesPage()}${program4Page()}${program6Page()}${addonsPage()}${questionsPage()}
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: out, format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<div></div>',
    footerTemplate: `<div style="width:100%; font-family:Inter, sans-serif; font-size:7pt; color:#7a8492; padding:0 15mm; display:flex; justify-content:space-between;"><span>Placement alignment review (Tier 2) · Hitbullseye × Chitkara University · 2027</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  });
  await browser.close();
  console.log('Wrote', out);
})();
