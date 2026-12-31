// Builds the Tier 3 capstone project catalogue PDF: 20 projects for each course in the university handouts.
// Every project is checked against its course's concept groups; the build fails if one covers too few.
// Usage: node src/tier3/build-capstone-catalogue.js [output.pdf]
const path = require('path');
const { chromium } = require('playwright');
const { courses } = require('./capstone-data');

const out = process.argv[2] || path.join(__dirname, '..', '..', 'Chitkara capstone project catalogue 2027 (Tier 3).pdf');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pid = (c, i) => `${c.code}-${String(i + 1).padStart(2, '0')}`;
const LV = { F: 'Foundation', I: 'Intermediate', A: 'Advanced' };

// Validate: 25 projects, known concept codes, minimum coverage, at least three features.
for (const c of courses) {
  const codes = new Set(c.groups.map(g => g[0]));
  if (c.projects.length !== 20) throw new Error(`${c.id} has ${c.projects.length} projects`);
  c.projects.forEach((p, i) => {
    const cs = p.c.split(' ');
    cs.forEach(x => { if (!codes.has(x)) throw new Error(`${pid(c, i)} unknown concept ${x}`); });
    if (new Set(cs).size !== cs.length) throw new Error(`${pid(c, i)} repeats a concept`);
    if (cs.length < c.min) throw new Error(`${pid(c, i)} covers ${cs.length} < ${c.min}`);
    if (p.f.length < 3) throw new Error(`${pid(c, i)} has fewer than 3 features`);
    if (!LV[p.lv]) throw new Error(`${pid(c, i)} level`);
  });
  c.groups.forEach(([g]) => {
    if (!c.projects.some(p => p.c.split(' ').includes(g))) throw new Error(`${c.id}: no project covers ${g}`);
  });
}

const A = '#b45309';
const css = `
@page { size: A4; margin: 13mm 13mm 15mm 13mm; }
* { box-sizing: border-box; }
body { font-family: 'Inter', sans-serif; color: #1c2430; font-size: 8.8pt; line-height: 1.4; margin: 0; }
h1 { font-size: 25pt; font-weight: 700; letter-spacing: -0.02em; margin: 0 0 8px; line-height: 1.12; }
h2 { font-size: 15pt; font-weight: 650; margin: 0 0 6px; letter-spacing: -0.01em; }
h3 { font-size: 10.5pt; font-weight: 650; margin: 12px 0 6px; }
p { margin: 0 0 7px; }
ul { margin: 0 0 8px; padding-left: 15px; }
li { margin-bottom: 2px; }
.page { page-break-after: always; }
.page:last-child { page-break-after: auto; }
.kicker { font-size: 8.2pt; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: ${A}; margin-bottom: 6px; }
.lead { font-size: 10pt; color: #3a4554; margin-bottom: 10px; }
.muted { color: #5b6675; }
.small { font-size: 8pt; }
.cover { height: 266mm; display: flex; flex-direction: column; justify-content: space-between; }
.cover .band { border-left: 4px solid ${A}; padding-left: 14px; margin-top: 30mm; }
.cover .sub { font-size: 12pt; color: #3a4554; margin-top: 6px; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-bottom: 9px; }
.grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px; }
.box { border: 1px solid #d5dbe3; border-radius: 6px; padding: 8px 10px; break-inside: avoid; }
.box .big { font-size: 15pt; font-weight: 700; color: ${A}; line-height: 1.15; }
.box .lbl { font-weight: 600; margin-bottom: 2px; }
table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
th { text-align: left; font-weight: 600; font-size: 7.8pt; color: #3a4554; background: #f6efe4; padding: 4px 5px; border-bottom: 1px solid #c3ccd7; }
td { vertical-align: top; padding: 3.5px 5px; border-bottom: 1px solid #e3e8ee; font-size: 8.2pt; }
tr { break-inside: avoid; }
thead { display: table-header-group; }
td.k { font-weight: 600; white-space: nowrap; }
.matrix th { vertical-align: bottom; }
.matrix th.v { writing-mode: vertical-rl; transform: rotate(180deg); text-align: left; height: 30px; padding: 3px 2px; font-size: 7.2pt; width: 22px; }
.matrix td { font-size: 7.6pt; padding: 1.2px 4px; line-height: 1.25; }
.matrix td.dot { text-align: center; color: ${A}; font-size: 8pt; padding: 0; line-height: 1; }
.matrix td.n { text-align: center; font-weight: 600; }
.legend { columns: 2; column-gap: 16px; margin-bottom: 8px; }
.legend div { break-inside: avoid; padding: 1.5px 0; }
.code { display: inline-block; min-width: 24px; font-weight: 700; color: ${A}; }
.cards { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.card { border: 1px solid #d3d9e4; border-radius: 6px; padding: 6px 8px 5px; line-height: 1.32; break-inside: avoid; page-break-inside: avoid; }
.card .head { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; margin-bottom: 2px; }
.card .id { font-weight: 700; color: ${A}; font-size: 8pt; }
.card .t { font-weight: 650; font-size: 9.2pt; line-height: 1.22; margin-bottom: 3px; }
.chip { display: inline-block; font-size: 7pt; font-weight: 600; padding: 1px 6px; border-radius: 9px; background: #f6efe4; color: #3a4554; margin-left: 3px; }
.chip.F { background: #e7f0fb; color: #1d4f8f; }
.chip.I { background: #e8f4ec; color: #1f6b3a; }
.chip.A { background: #fbeedd; color: #8a4b00; }
.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; margin-bottom: 9px; }
.card .row { margin-bottom: 2px; font-size: 7.8pt; }
.card .row b { font-weight: 600; }
.card ul { margin: 1px 0 3px; padding-left: 12px; font-size: 7.7pt; }
.card li { margin-bottom: 0; }
.card .val { background: #fbf7f0; border-left: 3px solid ${A}; padding: 2px 6px; font-size: 7.7pt; margin: 2px 0 3px; }
.card .cov { font-size: 7pt; color: #4a5565; white-space: nowrap; }
.card .cov span { display: inline-block; border: 1px solid #c9d1e3; border-radius: 3px; padding: 0 2px; margin: 1px 1px 0 0; }
.card .cov span.off { border-color: #eceff4; color: #b8bfca; }
.note { border-left: 3px solid ${A}; background: #fbf7f0; padding: 7px 10px; margin: 8px 0; font-size: 8.5pt; }
`;

const tbl = (head, rows, cls = '') => `<table class="${cls}"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="k"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const section = (kicker, h, body) => `<section class="page"><div class="kicker">${esc(kicker)}</div><h2>${esc(h)}</h2>${body}</section>`;

const total = courses.reduce((s, c) => s + c.projects.length, 0);
const nLv = l => courses.reduce((s, c) => s + c.projects.filter(p => p.lv === l).length, 0);
const domains = new Set(courses.flatMap(c => c.projects.map(p => p.d.split(' / ')[0])));
const avgCov = Math.round(100 * courses.reduce((s, c) => s + c.projects.reduce((t, p) => t + p.c.split(' ').length / c.groups.length, 0), 0) / total);

function coverPage() {
  return `<section class="page cover"><div class="band">
    <div class="kicker">Hitbullseye × Chitkara University · January–May 2027 · Tier 3</div>
    <h1>Capstone project catalogue (Tier 3)</h1>
    <div class="sub">20 projects for each course in the university handouts: CSE 4th, CSE AIML 4th and CSE 6th semesters</div>
    <p class="lead" style="margin-top:18px; max-width:150mm">Each handout already asks for a project: the Data Structures mini-projects, the Linux administration toolkit, the Machine Learning end-to-end mini project, the Advanced Data Structures mini project, the Full Stack end-term project and the System Design capstone. This catalogue gives teams ${total} ready-made choices that meet those requirements, each built on a real business problem and covering most of its course’s topics.</p>
  </div>
  <div>
    <div class="grid4">
      <div class="box"><div class="big">${total}</div>projects across ${courses.length} courses</div>
      <div class="box"><div class="big">${nLv('F')} · ${nLv('I')} · ${nLv('A')}</div>foundation · intermediate · advanced</div>
      <div class="box"><div class="big">${avgCov}%</div>average share of course concept groups per project</div>
      <div class="box"><div class="big">${domains.size}+</div>industry domains</div>
    </div>
    <p class="small muted">Courses: ${courses.map(c => esc(c.name)).join(' · ')}.</p>
  </div></section>`;
}

function howPage() {
  const rows = courses.map(c => [esc(c.code), esc(c.name), esc(c.program), esc(c.team), `${c.min} of ${c.groups.length}`, ['F', 'I', 'A'].map(l => c.projects.filter(p => p.lv === l).length).join(' / ')]);
  return section('Using this catalogue', 'How the catalogue works', `
    <p class="lead">Each course has its own set of 20 projects. A team picks one project from the course it is being assessed in. Data Structures and Linux Administration use the same catalogue in CSE 4th and CSE AIML 4th, as the handouts are the same.</p>
    ${tbl(['Code', 'Course', 'Program', 'Team size', 'Min. concept groups', 'Foundation / Intermediate / Advanced'], rows)}
    <h3>What every project entry contains</h3>
    <div class="grid2">
      <div class="box"><div class="lbl">Problem</div>A real situation in a named industry, the way a client or manager would describe it.</div>
      <div class="box"><div class="lbl">What students build</div>The deliverable, plus three key features, each tied to topics from the handout.</div>
      <div class="box"><div class="lbl">Value</div>The result a business would measure. Teams report it with numbers from their own tests: test results, response times, load-test figures or a model metric.</div>
      <div class="box"><div class="lbl">Concept coverage</div>The handout topic groups the project uses. Every project covers at least the minimum shown above.</div>
    </div>
    <h3>Difficulty levels</h3>
    <div class="grid3">
      <div class="box"><div class="lbl"><span class="chip F" style="margin:0">Foundation</span></div>One main user flow and small data; every step uses a topic taught in class.</div>
      <div class="box"><div class="lbl"><span class="chip I" style="margin:0">Intermediate</span></div>Several roles or data stores, or a comparison of two approaches.</div>
      <div class="box"><div class="lbl"><span class="chip A" style="margin:0">Advanced</span></div>Scale, concurrency or production concerns: load tests, drift, fault tolerance or several services.</div>
    </div>
    <h3>Rules for allocation</h3>
    <ul>
      <li>One project per team, and a project is not given to two teams in the same section. Trainers track this in the Excel tracker.</li>
      <li>Teams may adapt the domain if the concept coverage and difficulty stay the same. The faculty or trainer approves changes at the proposal stage.</li>
      <li>Where a handout sets its own project (for example the Linux toolkit or the System Design capstone options), that requirement comes first; the catalogue entries are written to meet it.</li>
      <li>Code is in a Git repository with a README, setup steps and the measured result.</li>
    </ul>
  `);
}

function milestonePage() {
  const ms = [
    ['Data Structures M1 and M2', 'Weeks 3–8 (M1), 10–16 (M2)', 'Module 1 mini-project in week 8 (the handout’s student record system or a catalogue project); Module 2 capstone evaluated in week 16.', 'Code with custom and java.util versions, JUnit tests, complexity report'],
    ['Linux Administration', 'Weeks 6–16', 'Toolkit grows lab by lab; lab assessment 15 is the mini project, report and viva.', 'Scripts in Git, test log, report, live demo on a fresh VM'],
    ['Machine Learning', 'Weeks 9–16', 'Dataset and EDA by week 10; models compared by week 13; served and monitored in lab 18 (week 15–16).', 'Notebook, MLflow runs, FastAPI endpoint, drift check, model card'],
    ['Advanced Data Structures', 'Weeks 9–15', 'Proposal after ST1; lab 15 is the mini project with dataset and complexity report.', 'C++ code, test cases, complexity analysis and structure justification'],
    ['Full Stack Engineering', 'Weeks 5–16', 'Mini projects 1–4 feed the end-term project; deployed with CI/CD in week 15; demo and viva in week 16 (50% of the course).', 'Repository, tests in GitHub Actions, deployed URL, demo video'],
    ['Advanced System Design', 'Weeks 8–16', 'Design proposal after ST1; capstone build and load test in weeks 13–15; defence in week 16.', 'Design document, diagrams, k6 results, Grafana dashboard'],
  ];
  const rubric = [
    ['Problem and value', '15', 'Clear problem, realistic users, a measured result'],
    ['Concept coverage and correctness', '30', 'Handout topics used correctly and where they fit; edge cases handled'],
    ['Engineering quality', '20', 'Structure, readable code, tests, Git history, error handling'],
    ['Testing and results', '15', 'Test cases, timings, load tests or model metrics, compared with a simple first version'],
    ['Demo and documentation', '10', 'Working demo, README, design notes'],
    ['Individual viva', '10', 'Each member explains their part and the concepts behind it'],
  ];
  return section('Running the capstone', 'Milestones, aligned with each handout', `
    <p class="lead">Milestones follow each handout’s own project component and its sessional-test windows, so each one comes after the topics it needs. Where a handout sets weights (for example the Full Stack end-term project at 50%, or the Machine Learning project at 10%), the university’s weight applies; the rubric below divides those marks.</p>
    ${tbl(['Course', 'When', 'What the team shows', 'Evidence'], ms.map(r => r.map(esc)))}
    <h3>Suggested rubric (100 points, scaled to the handout’s weight)</h3>
    ${tbl(['Criterion', 'Points', 'What earns full points'], rubric.map(r => r.map(esc)))}
  `);
}

function pairingPage() {
  const fs = courses.find(c => c.id === 'mern6'), sd = courses.find(c => c.id === 'asd6');
  const pairs = [[3, 1], [7, 6], [10, 7], [14, 8], [16, 3], [17, 11], [18, 10], [20, 9], [9, 16]];
  const rows = pairs.map(([a, b]) => [`${pid(fs, a - 1)} / ${pid(sd, b - 1)}`, esc(fs.projects[a - 1].t), esc(sd.projects[b - 1].t)]);
  const lx = courses.find(c => c.id === 'linux4'), ml = courses.find(c => c.id === 'ml4');
  const p4 = [
    [`${pid(ml, 0)} / ${pid(lx, 7)}`, 'House price API served from the Linux VM, with the service health checker watching it'],
    [`${pid(ml, 19)} / ${pid(lx, 14)}`, 'Drift monitor scheduled by cron, with the cron validator checking it ran'],
    [`${pid(ml, 8)} / ${pid(lx, 3)}`, 'Machine fault detector fed by the log analyser’s parsed output'],
  ];
  return section('Linked projects', 'Projects that combine across courses', `
    <p class="lead">Teams can take linked projects in two courses of the same semester, so one product grows across both. Each course still assesses its own project against its own handout.</p>
    <h3>CSE 6th: Full Stack application, designed for scale in Advanced System Design</h3>
    <p>The Full Stack course assesses the working application; System Design assesses the design document, load test and defence for the same kind of product.</p>
    ${tbl(['Projects', 'Full Stack project', 'System Design project'], rows)}
    <h3>CSE AIML 4th: Machine Learning on Linux</h3>
    ${tbl(['Projects', 'Combined product'], p4.map(([a, b]) => [a, esc(b)]))}
    <div class="note">Data Structures and Advanced Data Structures projects stand alone: they are judged on the right choice of structures, correct results on test cases and the complexity report the handouts ask for.</div>
  `);
}

function courseIntro(c) {
  const codes = c.groups.map(g => g[0]);
  const head = `<tr><th>ID</th><th>Project</th><th>Level</th>${c.groups.map(g => `<th class="v">${esc(g[0])}</th>`).join('')}<th>Groups</th></tr>`;
  const body = c.projects.map((p, i) => {
    const cs = new Set(p.c.split(' '));
    return `<tr><td class="k">${pid(c, i)}</td><td>${esc(p.t)}</td><td>${LV[p.lv].slice(0, 3)}.</td>${codes.map(k => `<td class="dot">${cs.has(k) ? '●' : ''}</td>`).join('')}<td class="n">${cs.size}/${codes.length}</td></tr>`;
  }).join('');
  const counts = codes.map(k => c.projects.filter(p => p.c.split(' ').includes(k)).length);
  const foot = `<tr><td class="k">Total</td><td>Projects using each group</td><td></td>${counts.map(n => `<td class="n">${n}</td>`).join('')}<td></td></tr>`;
  const cov = c.projects.map(p => p.c.split(' ').length);
  return `<section class="page"><div class="kicker">${esc(c.program)} · ${esc(c.code)}</div><h2>${esc(c.name)}: ${c.projects.length} capstone projects</h2>
    <p class="small"><b>Team size:</b> ${esc(c.team)}. <b>Stack and deliverables:</b> ${esc(c.stack)}.</p>
    <div class="legend small">${c.groups.map(([k, n]) => `<div><span class="code">${k}</span>${esc(n)}</div>`).join('')}</div>
    <p class="small muted">Every project covers at least ${c.min} of the ${codes.length} concept groups (range ${Math.min(...cov)}–${Math.max(...cov)}, average ${(cov.reduce((a, b) => a + b, 0) / cov.length).toFixed(1)}).</p>
    <table class="matrix"><thead>${head}</thead><tbody>${body}${foot}</tbody></table>
    <div class="cards">${c.projects.map((p, i) => card(c, p, i)).join('')}</div>
  </section>`;
}

function card(c, p, i) {
  const cs = new Set(p.c.split(' '));
  return `<div class="card">
    <div class="head"><span class="id">${pid(c, i)}</span><span><span class="chip">${esc(p.d)}</span><span class="chip ${p.lv}">${LV[p.lv]}</span></span></div>
    <div class="t">${esc(p.t)}</div>
    <div class="row"><b>Problem.</b> ${esc(p.p)}</div>
    <div class="row"><b>Build.</b> ${esc(p.s)}</div>
    <ul>${p.f.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
    <div class="val"><b>Value:</b> ${esc(p.v)}</div>
    <div class="cov">${c.groups.map(([k, n]) => `<span class="${cs.has(k) ? '' : 'off'}" title="${esc(n)}">${k}</span>`).join('')} <b>${cs.size}/${c.groups.length}</b></div>
  </div>`;
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Capstone project catalogue (Tier 3)</title><style>${css}</style></head><body>
${coverPage()}${howPage()}${milestonePage()}${pairingPage()}${courses.map(c => courseIntro(c)).join('')}
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: out, format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<div></div>',
    footerTemplate: `<div style="width:100%; font-family:Inter, sans-serif; font-size:7pt; color:#7a8492; padding:0 13mm; display:flex; justify-content:space-between;"><span>Capstone project catalogue (Tier 3) · Hitbullseye × Chitkara University · 2027</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  });
  await browser.close();
  console.log('Wrote', out, `(${total} projects)`);
})();
