// Builds the Tier 2 "Weekly execution plan" PDF from tier2/weekly-plan-data.js.
// Tier 2 is the easier plan for mass-recruiter and service-company hiring; Tier 1 is built by src/build-weekly-plan.js.
// Usage: node src/tier2/build-weekly-plan.js [output.pdf]
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { programs, aiLit, courses4, courses6 } = require('./weekly-plan-data');

const out = process.argv[2] || path.join(__dirname, '..', '..', 'Chitkara weekly execution plan Jan-May 2027 (Tier 2).pdf');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const phaseOf = w => (w <= 2 ? 0 : w <= 12 ? 1 : 2);
const phaseWeeks = ['Weeks 1–2', 'Weeks 3–12', 'Weeks 13–16'];
const aiByWeek = w => aiLit.weeks.find(x => x.w === w);

const css = `
@page { size: A4 landscape; margin: 10mm 12mm 13mm 12mm; }
* { box-sizing: border-box; }
body { font-family: 'Inter', sans-serif; color: #1c2430; font-size: 9pt; line-height: 1.38; margin: 0; }
h1 { font-size: 26pt; font-weight: 700; letter-spacing: -0.02em; margin: 0 0 6px; line-height: 1.12; }
h2 { font-size: 16pt; font-weight: 650; margin: 0 0 4px; letter-spacing: -0.01em; }
h3 { font-size: 10.5pt; font-weight: 650; margin: 14px 0 6px; }
p { margin: 0 0 6px; }
.page { page-break-after: always; }
.page:last-child { page-break-after: auto; }
.kicker { font-size: 8.5pt; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #0f5e8a; margin-bottom: 6px; }
.lead { font-size: 10.5pt; color: #3a4554; max-width: 230mm; margin-bottom: 10px; }
.muted { color: #5b6675; }
.cover { height: 175mm; display: flex; flex-direction: column; justify-content: space-between; }
.cover .band { border-left: 4px solid #0f5e8a; padding-left: 14px; margin-top: 18mm; }
.cover .sub { font-size: 13pt; color: #3a4554; margin-top: 4px; }
.facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.card { border: 1px solid #d5dbe3; border-radius: 6px; padding: 10px 12px; }
.card .big { font-size: 15pt; font-weight: 700; color: #0f5e8a; }
.card .lbl { font-weight: 600; margin-bottom: 2px; }
.toc { columns: 2; column-gap: 24px; font-size: 9.5pt; }
.toc div { break-inside: avoid; padding: 2px 0; border-bottom: 1px dotted #c9d0d9; }
table { width: 100%; border-collapse: collapse; }
th { text-align: left; font-weight: 600; font-size: 8pt; color: #3a4554; background: #eef2f6; padding: 5px 6px; border-bottom: 1px solid #c3ccd7; }
td { vertical-align: top; padding: 4px 6px; border-bottom: 1px solid #e3e8ee; }
tr { break-inside: avoid; }
thead { display: table-header-group; }
td.wk { font-weight: 700; color: #0f5e8a; width: 30px; text-align: center; }
td.focus { font-weight: 600; }
tr.phase td { background: #f3f6f9; font-weight: 600; font-size: 8pt; color: #0f5e8a; letter-spacing: 0.02em; padding: 3px 6px; border-bottom: 1px solid #d5dbe3; }
.glance td { font-size: 8.3pt; }
.glance td.chk { font-weight: 600; }
.glance td.ai { color: #6b3fa0; }
.glance td.none { color: #9aa4b1; }
.meta { display: grid; grid-template-columns: 1.1fr 1fr; gap: 14px; margin: 6px 0 10px; }
.meta ul { margin: 0; padding-left: 16px; }
.meta li { margin-bottom: 2px; }
.pill { display: inline-block; font-size: 7.5pt; font-weight: 600; border-radius: 10px; padding: 1px 7px; background: #e6f0f7; color: #0f5e8a; margin-right: 4px; }
.pill.ai { background: #f0e8f8; color: #6b3fa0; }
.course { page-break-before: always; }
.course h2 { font-size: 14pt; margin-bottom: 2px; }
.course .kicker { margin-bottom: 2px; }
.course .meta { margin: 4px 0 6px; gap: 16px; grid-template-columns: 1fr 1.5fr; }
.course .meta p { margin: 0 0 3px; font-size: 8.4pt; }
.course .meta li { font-size: 7.8pt; margin-bottom: 1px; line-height: 1.26; }
.course td { font-size: 7.9pt; padding: 2.2px 5px; line-height: 1.24; }
.course th { padding: 3px 5px; }
.course tr.phase td { padding: 2px 5px; font-size: 7.6pt; }
.small { font-size: 8.3pt; }
.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 10px; }
`;

function cover() {
  const toc = [
    ['How the plan works', 'Phases, weekly rhythm, assessment calendar, hours'],
    ['CSE 4th semester at a glance', 'DSA, Backend, Linux, AI Literacy'],
    ['CSE AIML 4th semester at a glance', 'DSA, Backend, Linux, Machine Learning, AI Literacy'],
    ['CSE 6th semester at a glance', 'Advanced DSA, Full Stack, System Design, AI Literacy'],
    ['Course plans, 4th semester', 'DSA, Backend Engineering, Linux, Machine Learning'],
    ['Course plans, 6th semester', 'Advanced DSA, Advanced Full Stack, Advanced System Design'],
    ['AI Literacy course plan', 'All three programs, weeks 3–12'],
  ];
  return `<section class="page cover">
    <div class="band">
      <div class="kicker">Hitbullseye × Chitkara University · Technical training mandate · Tier 2</div>
      <h1>Weekly execution plan (Tier 2)<br>Even semester, January–May 2027</h1>
      <div class="sub">CSE 4th, CSE AIML 4th and CSE 6th semester · 16 teaching weeks · prepared 28 December 2026</div>
      <p class="lead" style="margin-top:12px; max-width:215mm">Tier 2 is the foundation-level version of the plan, for students preparing for mass-recruiter and service-company roles (TCS, Infosys, Wipro, Accenture, Cognizant, Capgemini, HCLTech, Tech Mahindra and LTIMindtree). It keeps the same courses, hours and calendar as Tier 1, with easier content: easy-to-medium coding, pseudo-code and output questions, SQL and CS fundamentals, and guided projects.</p>
    </div>
    <div class="facts">
      <div class="card"><div class="lbl">CSE 4th semester</div><div class="big">380 h</div><div class="muted">DSA, Backend Engineering, Linux, AI Literacy · 2-hour lectures</div></div>
      <div class="card"><div class="lbl">CSE AIML 4th semester</div><div class="big">476 h</div><div class="muted">DSA, Backend Engineering, Linux, Machine Learning, AI Literacy · 2-hour lectures</div></div>
      <div class="card"><div class="lbl">CSE 6th semester</div><div class="big">340 h</div><div class="muted">Advanced DSA, Advanced Full Stack, Advanced System Design, AI Literacy · 2-hour lectures</div></div>
    </div>
    <div>
      <h3>Contents</h3>
      <div class="toc">${toc.map(([a, b]) => `<div><b>${esc(a)}</b> <span class="muted">— ${esc(b)}</span></div>`).join('')}</div>
    </div>
  </section>`;
}

function howItWorks() {
  const hours = [
    ['CSE 4th', '2 h', 'DSA 5 · Backend 3 (4 in weeks 13–16) · Linux 3', '11–12', '22–24', '360', '20 (10 × 2 h)', '380'],
    ['CSE AIML 4th', '2 h', 'DSA 5 · Backend 3 (4 in weeks 13–16) · Linux 3 · ML 3', '14–15', '28–30', '456', '20 (10 × 2 h)', '476'],
    ['CSE 6th', '2 h', 'Adv. DSA 4 · Full Stack 3 · System Design 3', '10', '20', '320', '20 (10 × 2 h)', '340'],
  ];
  return `<section class="page">
    <div class="kicker">How the plan works</div>
    <h2>Every program runs the same three phases across 16 weeks</h2>
    <p class="lead">Week 1 diagnoses each student, weeks 3–12 carry the core content and AI Literacy, and weeks 13–16 consolidate. In CSE 6th, those last weeks become an interview sprint ahead of the July 2027 placement season.</p>
    <div class="grid3">
      <div class="card"><div class="lbl">Weeks 1–2 · Diagnose and set up</div>Diagnostic test in every subject in week 1 (aptitude, coding, CS fundamentals). Practice groups formed from the diagnostic score. Tools, accounts and project teams set up.</div>
      <div class="card"><div class="lbl">Weeks 3–12 · Core build</div>New content in every subject. AI Literacy runs once a week. Project milestones in weeks 8 and 12. Mid-semester re-test in week 8, after which practice groups are reviewed.</div>
      <div class="card"><div class="lbl">Weeks 13–16 · Consolidate or interview sprint</div>4th semester: deploy, harden and demo the project; internship readiness. 6th semester: service-company mock tests, mock interviews, demo day, portfolio.</div>
    </div>
    <h3>Rules that apply to every course</h3>
    <ul class="small" style="margin:0 0 8px; padding-left:16px">
      <li>One language per cohort (C, C++, Java or Python) for all DSA work, so practice builds up across semesters.</li>
      <li>Every topic starts with easy problems and a worked example; students move to easy-medium problems only once the easy set is solved.</li>
      <li>Each program pairs its subjects into one project: Backend with Linux (CSE 4th), ML with Backend (CSE AIML 4th), Full Stack with Advanced System Design (CSE 6th).</li>
      <li>Every project ends as a public GitHub repository with a README and a resume bullet.</li>
      <li>DSA contests, mock OAs and the diagnostic are AI-free. AI tools are used and taught inside project work and the AI Literacy module.</li>
      <li>Assessment calendar: diagnostic in week 1, weekly DSA contests, mid-semester re-test in week 8, end-term in week 16.</li>
    </ul>
    <h3>Teaching hours per 16-week semester</h3>
    <table>
      <thead><tr><th>Program</th><th>Lecture length</th><th>Lectures per week</th><th>Total lectures per week</th><th>Hours per week</th><th>Subject hours</th><th>AI Literacy hours</th><th>Total hours</th></tr></thead>
      <tbody>${hours.map(r => `<tr>${r.map((c, i) => `<td${i === 0 || i === 7 ? ' class="focus"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
    <p class="small muted" style="margin-top:8px">Placement add-ons recommended in the Tier 2 placement alignment review (aptitude, CS fundamentals, interview readiness) are not timetabled here, because they need slots beyond the subject timetable. They can be added once slots are confirmed.</p>
  </section>`;
}

function glance(p) {
  const head = ['Week', ...p.cols, 'AI Literacy', 'Key checkpoint'];
  let rows = '';
  for (let w = 1; w <= 16; w++) {
    if (w === 1 || w === 3 || w === 13) {
      const ph = phaseOf(w);
      rows += `<tr class="phase"><td colspan="${head.length}">${phaseWeeks[ph]} · ${esc(p.phases[ph])}</td></tr>`;
    }
    const ai = aiByWeek(w);
    const aiCell = ai ? esc(ai.t) : '—';
    rows += `<tr><td class="wk">${w}</td>${p.courses.map(c => `<td>${esc(c.weeks[w - 1].t)}</td>`).join('')}<td class="${ai ? 'ai' : 'none'}">${aiCell}</td><td class="chk">${esc(p.checks[w - 1])}</td></tr>`;
  }
  return `<section class="page">
    <div class="kicker">${esc(p.name)} at a glance</div>
    <h2>${esc(p.name)}: ${esc(p.perWeek)}, ${esc(p.total)}</h2>
    <p class="small muted" style="margin-bottom:8px">${esc(p.lecture)}. Numbers in brackets are lectures per week. Each course’s full weekly plan follows in the course plans section.</p>
    <table class="glance"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>
  </section>`;
}

function coursePlan(c, phases) {
  let rows = '';
  c.weeks.forEach((wk, i) => {
    const w = i + 1;
    if (w === 1 || w === 3 || w === 13) rows += `<tr class="phase"><td colspan="5">${phaseWeeks[phaseOf(w)]} · ${esc(phases[phaseOf(w)])}</td></tr>`;
    rows += `<tr><td class="wk">${w}</td><td class="focus" style="width:15%">${esc(wk.t)}</td><td style="width:44%">${esc(wk.topics)}</td><td style="width:20%">${esc(wk.practice)}</td><td style="width:17%">${esc(wk.check)}</td></tr>`;
  });
  return `<section class="course">
    <div class="kicker">Course plan</div>
    <h2>${esc(c.name)}</h2>
    <div class="meta">
      <div><p><span class="pill">Programs</span>${esc(c.programs)}</p><p><span class="pill">Outcome</span>${esc(c.outcome)}</p></div>
      <div><ul class="small">${c.rhythm.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
    </div>
    <table><thead><tr><th>Week</th><th>Focus</th><th>Topics</th><th>Hands-on and practice</th><th>Checkpoint</th></tr></thead><tbody>${rows}</tbody></table>
  </section>`;
}

function aiPlan() {
  const rows = aiLit.weeks.map(wk => `<tr><td class="wk">${wk.w}</td><td class="focus" style="width:15%">${esc(wk.t)}</td><td style="width:11%" class="muted">${esc(wk.block)}</td><td style="width:36%">${esc(wk.topics)}</td><td style="width:20%">${esc(wk.practice)}</td><td style="width:13%">${esc(wk.check)}</td></tr>`).join('');
  return `<section class="course">
    <div class="kicker">Course plan</div>
    <h2>${esc(aiLit.name)}</h2>
    <div class="meta">
      <div><p><span class="pill ai">Programs</span>${esc(aiLit.programs)}</p><p><span class="pill ai">Outcome</span>${esc(aiLit.outcome)}</p></div>
      <div><ul class="small">${aiLit.rhythm.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
    </div>
    <table><thead><tr><th>Week</th><th>Focus</th><th>Scope block</th><th>Topics</th><th>Hands-on and practice</th><th>Checkpoint</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="small muted" style="margin-top:8px">Weeks 1–2 and 13–16 have no AI Literacy sessions. Block hours: 2 + 4 + 6 + 4 + 2 + 2 = 20 hours, the same 20 hours as Tier 1 at a gentler pace.</p>
  </section>`;
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Weekly execution plan (Tier 2), Jan–May 2027</title><style>${css}</style></head><body>
${cover()}
${howItWorks()}
${programs.map(glance).join('\n')}
${courses4.map(c => coursePlan(c, ['Diagnose and set up', 'Core build', 'Consolidate'])).join('\n')}
${courses6.map(c => coursePlan(c, ['Diagnose and set up', 'Core build', 'Interview sprint'])).join('\n')}
${aiPlan()}
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: out, format: 'A4', landscape: true, printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<div></div>',
    footerTemplate: `<div style="width:100%; font-family:Inter, sans-serif; font-size:7pt; color:#7a8492; padding:0 12mm; display:flex; justify-content:space-between;"><span>Weekly execution plan (Tier 2) · Hitbullseye × Chitkara University · Jan–May 2027</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  });
  await browser.close();
  console.log('Wrote', out);
})();
