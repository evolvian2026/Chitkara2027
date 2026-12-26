// Builds the capstone project catalogue PDF: 25 projects for each of the seven technical courses.
// Every project is checked against its course's concept groups; the build fails if one covers too few.
// Usage: node src/build-capstone-catalogue.js [output.pdf]
const path = require('path');
const { chromium } = require('playwright');
const { courses } = require('./capstone-data');

const out = process.argv[2] || path.join(__dirname, '..', 'Chitkara capstone project catalogue 2027.pdf');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pid = (c, i) => `${c.code}-${String(i + 1).padStart(2, '0')}`;
const LV = { I: 'Intermediate', A: 'Advanced' };

// Validate: 25 projects, known concept codes, minimum coverage, at least four features.
for (const c of courses) {
  const codes = new Set(c.groups.map(g => g[0]));
  if (c.projects.length !== 25) throw new Error(`${c.id} has ${c.projects.length} projects`);
  c.projects.forEach((p, i) => {
    const cs = p.c.split(' ');
    cs.forEach(x => { if (!codes.has(x)) throw new Error(`${pid(c, i)} unknown concept ${x}`); });
    if (new Set(cs).size !== cs.length) throw new Error(`${pid(c, i)} repeats a concept`);
    if (cs.length < c.min) throw new Error(`${pid(c, i)} covers ${cs.length} < ${c.min}`);
    if (p.f.length < 4) throw new Error(`${pid(c, i)} has fewer than 4 features`);
    if (!LV[p.lv]) throw new Error(`${pid(c, i)} level`);
  });
  c.groups.forEach(([g]) => {
    if (!c.projects.some(p => p.c.split(' ').includes(g))) throw new Error(`${c.id}: no project covers ${g}`);
  });
}

const A = '#3d4fb0';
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
th { text-align: left; font-weight: 600; font-size: 7.8pt; color: #3a4554; background: #eef1f8; padding: 4px 5px; border-bottom: 1px solid #c3ccd7; }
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
.chip { display: inline-block; font-size: 7pt; font-weight: 600; padding: 1px 6px; border-radius: 9px; background: #eef1f8; color: #3a4554; margin-left: 3px; }
.chip.A { background: #fdeee6; color: #a3461b; }
.chip.I { background: #e8f4ec; color: #1f6b3a; }
.card .row { margin-bottom: 2px; font-size: 7.8pt; }
.card .row b { font-weight: 600; }
.card ul { margin: 1px 0 3px; padding-left: 12px; font-size: 7.7pt; }
.card li { margin-bottom: 0; }
.card .val { background: #f3f5fb; border-left: 3px solid ${A}; padding: 2px 6px; font-size: 7.7pt; margin: 2px 0 3px; }
.card .cov { font-size: 7pt; color: #4a5565; white-space: nowrap; }
.card .cov span { display: inline-block; border: 1px solid #c9d1e3; border-radius: 3px; padding: 0 2px; margin: 1px 1px 0 0; }
.card .cov span.off { border-color: #eceff4; color: #b8bfca; }
.note { border-left: 3px solid ${A}; background: #f3f5fb; padding: 7px 10px; margin: 8px 0; font-size: 8.5pt; }
`;

const tbl = (head, rows, cls = '') => `<table class="${cls}"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="k"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const section = (kicker, h, body) => `<section class="page"><div class="kicker">${esc(kicker)}</div><h2>${esc(h)}</h2>${body}</section>`;

const total = courses.reduce((s, c) => s + c.projects.length, 0);
const nAdv = courses.reduce((s, c) => s + c.projects.filter(p => p.lv === 'A').length, 0);
const domains = new Set(courses.flatMap(c => c.projects.map(p => p.d.split(' / ')[0])));
const avgCov = Math.round(100 * courses.reduce((s, c) => s + c.projects.reduce((t, p) => t + p.c.split(' ').length / c.groups.length, 0), 0) / total);

function coverPage() {
  return `<section class="page cover"><div class="band">
    <div class="kicker">Hitbullseye × Chitkara University · January–May 2027</div>
    <h1>Capstone project catalogue</h1>
    <div class="sub">25 industry capstone projects for each technical course: CSE 4th, CSE AIML 4th and CSE 6th semesters</div>
    <p class="lead" style="margin-top:18px; max-width:150mm">Every project starts from a real business problem, states the result a business would measure, and is built to exercise most of what its course teaches. ${total} projects in all, at intermediate and advanced level.</p>
  </div>
  <div>
    <div class="grid4">
      <div class="box"><div class="big">${total}</div>projects across 7 courses</div>
      <div class="box"><div class="big">${nAdv}</div>advanced, ${total - nAdv} intermediate</div>
      <div class="box"><div class="big">${avgCov}%</div>average share of course concept groups per project</div>
      <div class="box"><div class="big">${domains.size}+</div>industry domains</div>
    </div>
    <p class="small muted">Courses: ${courses.map(c => esc(c.name)).join(' · ')}. The AI Literacy module (20 hours) is not included: it has no capstone.</p>
  </div></section>`;
}

function howPage() {
  const rows = courses.map(c => [esc(c.code), esc(c.name), esc(c.program), esc(c.team), `${c.min} of ${c.groups.length}`, `${c.projects.filter(p => p.lv === 'A').length} / ${c.projects.filter(p => p.lv === 'I').length}`]);
  return section('Using this catalogue', 'How the catalogue works', `
    <p class="lead">Each course has its own set of 25 projects. A team picks one project from the course it is being assessed in. DSA, Linux and Backend Engineering use the same catalogue in CSE 4th and CSE AIML 4th, as the courses are identical.</p>
    ${tbl(['Code', 'Course', 'Program', 'Team size', 'Min. concept groups', 'Advanced / Intermediate'], rows)}
    <h3>What every project entry contains</h3>
    <div class="grid2">
      <div class="box"><div class="lbl">Business problem</div>A real situation in a named industry, the way a client or manager would describe it.</div>
      <div class="box"><div class="lbl">What students build</div>The deliverable, plus four key features, each tied to concepts from the course.</div>
      <div class="box"><div class="lbl">Business value</div>The result a business would measure. Teams must report it with numbers from their own tests: a benchmark, a load test, a model metric or a cost report.</div>
      <div class="box"><div class="lbl">Concept coverage</div>The course concept groups the project uses. Every project covers at least the minimum shown above, which is most of the course.</div>
    </div>
    <h3>Difficulty levels</h3>
    <div class="grid2">
      <div class="box"><div class="lbl"><span class="chip I" style="margin:0">Intermediate</span></div>A single product or service with a clear scope. It covers most concept groups with standard volumes and one main user flow.</div>
      <div class="box"><div class="lbl"><span class="chip A" style="margin:0">Advanced</span></div>Harder constraints: concurrency, real-time, high volume, multiple services or Regions, strict security, or optimisation. Suited to stronger teams and to students aiming at product companies.</div>
    </div>
    <h3>Rules for allocation</h3>
    <ul>
      <li>One project per team, and a project is not given to two teams in the same section. Trainers track this in the Excel tracker.</li>
      <li>Teams may adapt the domain (for example, a clinic system for a veterinary chain) if the concept coverage and difficulty stay the same. The trainer approves changes at the proposal stage.</li>
      <li>Advanced projects suit teams with a strong mid-semester score. Every team should have at least one stretch feature beyond the four listed.</li>
      <li>Code is in a Git repository with a README, setup steps and the measured business result.</li>
    </ul>
  `);
}

function milestonePage() {
  const ms = [
    ['Week 4', 'Team and project selection', 'Teams pick from the catalogue; trainer approves the project and any domain change.', 'Project choice, team roles'],
    ['Week 6', 'Proposal and design review', 'Problem statement, target metric, design (data structures, API, architecture or data plan) and test plan.', 'Two-page proposal, design diagram'],
    ['Week 9', 'First working version', 'Core flow running end to end on sample data.', 'Demo, repository, first measurements'],
    ['Week 12', 'Feature complete', 'All four key features and tests in place; stretch feature started.', 'Demo, test report'],
    ['Week 14', 'Measurement and hardening', 'Benchmarks, load tests, model evaluation or cost reports; fixes from the review.', 'Results against the business metric'],
    ['Week 16', 'Final demo and viva', 'Ten-minute demo to a panel; each member answers questions on the code and concepts.', 'Final repository, report, slides'],
  ];
  const rubric = [
    ['Business problem and value', '15', 'Clear problem, realistic users, a measured result against the target metric'],
    ['Concept coverage and correctness', '30', 'Course concepts used correctly and where they fit; edge cases handled'],
    ['Engineering quality', '20', 'Structure, readable code, tests, Git history, error handling'],
    ['Measurement and performance', '15', 'Benchmarks, load tests, model metrics or cost figures, compared with a baseline'],
    ['Demo and documentation', '10', 'Working demo, README, design notes, runbook where relevant'],
    ['Individual viva', '10', 'Each member explains their part and the concepts behind it'],
  ];
  const evidence = [
    ['DSA and Advanced DSA', 'Complexity analysis for each feature; benchmark against a naive version on large inputs; unit tests with edge cases.'],
    ['Backend Engineering', 'Swagger docs, Jest and Supertest suite, deployment on the Linux VM and on AWS (EC2 with RDS), load-test numbers with and without the Redis cache.'],
    ['Linux', 'Scripts and configs in Git, a runbook, and a live break-and-fix demo on a fresh VM with SELinux enforcing.'],
    ['Machine Learning', 'Baseline vs final model, cross-validated metrics, SHAP or similar explanation, model card, working API.'],
    ['Advanced Full Stack', 'Unit, integration and Playwright tests, Lighthouse report, security checklist, deployed on AWS.'],
    ['Advanced System Design', 'Design document (estimates, API, data model, trade-offs), load-test report against SLOs, Grafana dashboards, and a game-day report with an injected failure.'],
  ];
  return section('Running the capstone', 'Milestones and evaluation', `
    <p class="lead">The capstone runs alongside the course across the 16-week semester. Milestones line up with the weekly execution plan so that each one comes after the concepts it needs.</p>
    ${tbl(['When', 'Milestone', 'What the team shows', 'Evidence'], ms.map(r => r.map(esc)))}
    <h3>Evaluation rubric (100 marks)</h3>
    ${tbl(['Criterion', 'Marks', 'What earns full marks'], rubric.map(r => r.map(esc)))}
    <h3>Course-specific evidence</h3>
    ${tbl(['Course', 'Evidence expected in the final review'], evidence.map(r => r.map(esc)))}
  `);
}

function pairingPage() {
  const fs = courses.find(c => c.id === 'mern6'), cc = courses.find(c => c.id === 'asd6');
  const pairs = [[11, 3], [2, 23], [12, 18], [4, 22], [7, 6], [13, 15], [21, 5]];
  const rows = pairs.map(([a, b]) => [`${pid(fs, a - 1)} / ${pid(cc, b - 1)}`, esc(fs.projects[a - 1].t), esc(cc.projects[b - 1].t)]);
  const be = courses.find(c => c.id === 'backend4'), lx = courses.find(c => c.id === 'linux4'), ml = courses.find(c => c.id === 'ml4');
  const p4 = [
    [`${pid(be, 0)} / ${pid(ml, 9)}`, 'Clinic appointments API served with the readmission risk model'],
    [`${pid(be, 2)} / ${pid(ml, 6)}`, 'Placement portal API calling the resume–job matcher'],
    [`${pid(be, 12)} / ${pid(ml, 3)}`, 'Support ticketing API with automatic triage'],
    [`${pid(be, 1)} / ${pid(lx, 7)}`, 'Order management API shipped through the container deployment pipeline'],
    [`${pid(be, 23)} / ${pid(lx, 1)}`, 'Document vault API protected by the automated backup system'],
  ];
  return section('Linked projects', 'Projects that combine across courses', `
    <p class="lead">Teams can take linked projects in two courses of the same semester, so one product grows across both. Each course still assesses its own project against its own rubric.</p>
    <h3>CSE 6th: Full Stack product, scaled in Advanced System Design</h3>
    <p>Full Stack and Advanced System Design teams are the same 3–4 students. In each pair, the System Design project scales one part of the Full Stack product: the Full Stack course assesses the application, and System Design assesses the distributed design, load tests and failure drill.</p>
    ${tbl(['Projects', 'Full Stack project', 'System Design project'], rows)}
    <h3>CSE 4th and CSE AIML 4th</h3>
    <p>Backend projects run on the class Linux VM, then on AWS; Linux projects can host them. In CSE AIML 4th, the Machine Learning model is served behind the Express API.</p>
    ${tbl(['Projects', 'Combined product'], p4.map(([a, b]) => [a, esc(b)]))}
    <div class="note">DSA and Advanced DSA projects stand alone: they are judged on algorithms, correctness and measured performance. A team may expose its engine through its Backend or Full Stack project as a stretch goal.</div>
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
  return `<section class="page"><div class="kicker">${esc(c.program)} · ${esc(c.code)}</div><h2>${esc(c.name)}: 25 capstone projects</h2>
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
    <div class="val"><b>Business value:</b> ${esc(p.v)}</div>
    <div class="cov">${c.groups.map(([k, n]) => `<span class="${cs.has(k) ? '' : 'off'}" title="${esc(n)}">${k}</span>`).join('')} <b>${cs.size}/${c.groups.length}</b></div>
  </div>`;
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Capstone project catalogue</title><style>${css}</style></head><body>
${coverPage()}${howPage()}${milestonePage()}${pairingPage()}${courses.map(c => courseIntro(c)).join('')}
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: out, format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<div></div>',
    footerTemplate: `<div style="width:100%; font-family:Inter, sans-serif; font-size:7pt; color:#7a8492; padding:0 13mm; display:flex; justify-content:space-between;"><span>Capstone project catalogue · Hitbullseye × Chitkara University · 2027</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  });
  await browser.close();
  console.log('Wrote', out, `(${total} projects)`);
})();
