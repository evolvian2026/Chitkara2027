// Builds the Tier 2 lecture-by-lecture (daily) plan PDF from tier2/daily-plan-data.js and tier2/weekly-plan-data.js.
// Tier 1 is built by src/build-daily-plan.js.
// Usage: node src/tier2/build-daily-plan.js [output.pdf]
const path = require('path');
const { chromium } = require('playwright');
const weekly = require('./weekly-plan-data');
const { lectures, aiLitSessions, stretch } = require('./daily-plan-data');

const out = process.argv[2] || path.join(__dirname, '..', '..', 'Chitkara daily lecture plan Jan-May 2027 (Tier 2).pdf');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const byId = {};
[...weekly.courses4, ...weekly.courses6].forEach(c => { byId[c.id] = c; });

const courses = [
  { id: 'dsa4', shared: true, sem: '4th semester', who: 'CSE 4th and CSE AIML 4th', perWeek: 5, len: '2 h' },
  { id: 'backend4', shared: true, sem: '4th semester', who: 'CSE 4th and CSE AIML 4th', perWeek: 3, extra: [13, 14, 15, 16], extraNote: '4 in weeks 13–16', len: '2 h' },
  { id: 'linux4', shared: true, sem: '4th semester', who: 'CSE 4th and CSE AIML 4th', perWeek: 3, len: '2 h' },
  { id: 'ml4', sem: '4th semester', who: 'CSE AIML 4th', perWeek: 3, len: '2 h' },
  { id: 'advdsa6', sem: '6th semester', who: 'CSE 6th', perWeek: 4, len: '2 h' },
  { id: 'mern6', sem: '6th semester', who: 'CSE 6th', perWeek: 3, len: '2 h' },
  { id: 'asd6', sem: '6th semester', who: 'CSE 6th', perWeek: 3, len: '2 h' },
];

// Sanity checks: 16 weeks, the right number of lectures each week.
courses.forEach(c => {
  const weeks = lectures[c.id];
  if (weeks.length !== 16) throw new Error(c.id + ': expected 16 weeks, got ' + weeks.length);
  weeks.forEach((w, i) => { const want = c.perWeek + ((c.extra || []).includes(i + 1) ? 1 : 0); if (w.length !== want) throw new Error(`${c.id} week ${i + 1}: expected ${want} lectures, got ${w.length}`); });
});

const css = `
@page { size: A4 landscape; margin: 10mm 12mm 13mm 12mm; }
* { box-sizing: border-box; }
body { font-family: 'Inter', sans-serif; color: #1c2430; font-size: 9pt; line-height: 1.35; margin: 0; }
h1 { font-size: 26pt; font-weight: 700; letter-spacing: -0.02em; margin: 0 0 6px; line-height: 1.12; }
h2 { font-size: 15pt; font-weight: 650; margin: 0 0 3px; letter-spacing: -0.01em; }
h3 { font-size: 10.5pt; font-weight: 650; margin: 12px 0 6px; }
p { margin: 0 0 5px; }
.page { page-break-after: always; }
.kicker { font-size: 8.5pt; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #0f5e8a; margin-bottom: 4px; }
.lead { font-size: 10.5pt; color: #3a4554; max-width: 235mm; margin-bottom: 10px; }
.muted { color: #5b6675; }
.cover { height: 180mm; display: flex; flex-direction: column; justify-content: space-between; }
.cover .band { border-left: 4px solid #0f5e8a; padding-left: 14px; margin-top: 16mm; }
.cover .sub { font-size: 13pt; color: #3a4554; margin-top: 4px; }
table { width: 100%; border-collapse: collapse; }
th { text-align: left; font-weight: 600; font-size: 8pt; color: #3a4554; background: #eef2f6; padding: 4px 5px; border-bottom: 1px solid #c3ccd7; }
td { vertical-align: top; padding: 2.5px 5px; border-bottom: 1px solid #e6eaef; font-size: 8.3pt; line-height: 1.3; }
thead { display: table-header-group; }
tbody.week { break-inside: avoid; }
tr.wkhead td { background: #f1f5f9; border-top: 1px solid #c9d3de; border-bottom: 1px solid #d5dbe3; padding: 3px 5px; font-size: 8.2pt; }
tr.wkhead .wn { font-weight: 700; color: #0f5e8a; }
tr.wkhead .wf { font-weight: 650; }
tr.wkhead .wc { color: #5b6675; }
td.ln { font-weight: 700; color: #0f5e8a; text-align: center; width: 34px; }
td.dy { color: #5b6675; width: 44px; white-space: nowrap; }
td.tp { font-weight: 600; width: 21%; }
td.cv { width: 50%; }
td.pr { width: 20%; color: #3a4554; }
.shared td.tp { width: 17%; }
.shared td.cv { width: 36%; }
.shared td.pr { width: 17%; }
td.ex { width: 21%; color: #6b3fa0; }
tr.special td.tp { color: #8a4b00; }
.course { page-break-before: always; }
.meta { display: flex; gap: 8px; flex-wrap: wrap; margin: 2px 0 7px; }
.pill { display: inline-block; font-size: 7.8pt; font-weight: 600; border-radius: 10px; padding: 1px 8px; background: #e6f0f7; color: #0f5e8a; }
.pill.ai { background: #f0e8f8; color: #6b3fa0; }
.card { border: 1px solid #d5dbe3; border-radius: 6px; padding: 9px 11px; }
.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 8px; }
.lbl { font-weight: 600; margin-bottom: 2px; }
.small { font-size: 8.4pt; }
ul.small { margin: 0 0 6px; padding-left: 16px; }
`;

const isSpecial = t => /^(Contest|Diagnostic|Mid-semester|End-term|Mock OA|Full mock|Milestone|Project demos|Demo day|Services mock|Product mock|Mock interviews|Full practice|Practice test|Mock practical|RHCSA mock|Capstone milestone|Design defense|Machine coding round|Mock design interviews|Interview rubric; mock interviews|Product-company OAs|Feature freeze, bug bash)/.test(t);

const total = c => lectures[c.id].flat().length;
const perWeekLabel = c => c.perWeek + (c.extraNote ? ` (${c.extraNote})` : '');

function cover() {
    return `<section class="page cover">
    <div class="band">
      <div class="kicker">Hitbullseye × Chitkara University · Technical training mandate · Tier 2</div>
      <h1>Daily lecture plan (Tier 2)<br>Even semester, January–May 2027</h1>
      <div class="sub">Every lecture of every course, in order · 16 teaching weeks · prepared 28 December 2026</div>
      <p class="lead" style="margin-top:12px; max-width:215mm">Tier 2 is the foundation-level plan for mass-recruiter and service-company hiring. It has the same courses, lecture counts and calendar as Tier 1, with easier content in every lecture.</p>
    </div>
    <div>
      <h3>Courses in this plan</h3>
      <table>
        <thead><tr><th>Course</th><th>Programs</th><th>Lectures per week</th><th>Lectures in the semester</th></tr></thead>
        <tbody>
          ${courses.map(c => `<tr><td class="tp">${esc(byId[c.id].name)}</td><td>${esc(c.who)}</td><td>${esc(perWeekLabel(c))}</td><td>${total(c)}</td></tr>`).join('')}
          <tr><td class="tp">AI Literacy</td><td>All three programs</td><td>1 (weeks 3–12)</td><td>10 × 2 h</td></tr>
        </tbody>
      </table>
    </div>
  </section>`;
}

function howToRead() {
  return `<section class="page">
    <div class="kicker">How to read this plan</div>
    <h2>One row per lecture, grouped by week, numbered in teaching order</h2>
    <p class="lead">Lecture numbers run through the semester (L1 to L80 for DSA, L1 to L64 for Advanced DSA, L1 to L52 for Backend and L1 to L48 for the other courses). The Day column gives the week and the lecture slot inside it (W3·2 is the second lecture of week 3). Map slots to calendar days once Chitkara’s timetable is fixed.</p>
    <div class="grid3">
      <div class="card"><div class="lbl">Shared 4th semester courses</div>DSA, Backend Engineering and Linux are identical in CSE 4th and CSE AIML 4th: same 2-hour lectures, same daily topics, same tests. The last column is an optional stretch task for students who finish early, also the same in both programs.</div>
      <div class="card"><div class="lbl">Contests and tests</div>Rows in amber are assessments: contests, the diagnostic, mid-semester and end-term tests, milestones, mocks and demos. Contests and mock tests follow service-company formats and are AI-free.</div>
      <div class="card"><div class="lbl">Joint lectures</div>Lectures marked “with Linux” or “with Backend” build the same project in two courses during the same week. Trainers should plan these together.</div>
    </div>
    <h3>Each week’s shape</h3>
    <ul class="small">
      <li><b>DSA (5 a week) and Advanced DSA (4 a week):</b> the earlier lectures teach one pattern each with worked problems; the last lecture of the week is the contest and editorial. Both 4th semester programs run the same contest in class.</li>
      <li><b>Three-lecture courses:</b> lecture 1 introduces the concept, lecture 2 goes deeper, lecture 3 applies it to the semester project or a lab.</li>
      <li><b>Practice column:</b> what each student produces after the lecture: problems to solve, a lab to finish, or a project deliverable.</li>
      <li><b>Stretch task:</b> in the shared 4th semester courses, an optional extension for students who finish the core practice early. It is the same in CSE 4th and CSE AIML 4th; anyone who doesn’t reach it in class may take it as homework.</li>
      <li><b>Advanced DSA challenge set:</b> students who clear the diagnostic comfortably get a weekly medium-level problem set on top of the class practice.</li>
    </ul>
    <p class="small muted">This plan expands the Tier 2 weekly execution plan lecture by lecture; week focus and checkpoints match it exactly.</p>
  </section>`;
}

function courseSection(c) {
  const wk = byId[c.id];
  let n = 0;
  const bodies = lectures[c.id].map((lecs, i) => {
    const w = i + 1;
    const cols = c.shared ? 6 : 5;
    const head = `<tr class="wkhead"><td colspan="${cols}"><span class="wn">Week ${w}</span> · <span class="wf">${esc(wk.weeks[i].t)}</span> · <span class="wc">Checkpoint: ${esc(wk.weeks[i].check)}</span></td></tr>`;
    const rows = lecs.map((l, j) => {
      n += 1;
      return `<tr class="${isSpecial(l[0]) ? 'special' : ''}"><td class="ln">L${n}</td><td class="dy">W${w}·${j + 1}</td><td class="tp">${esc(l[0])}</td><td class="cv">${esc(l[1])}</td><td class="pr">${esc(l[2])}</td>${c.shared ? `<td class="ex">${esc(stretch[c.id][i][j])}</td>` : ''}</tr>`;
    }).join('');
    return `<tbody class="week">${head}${rows}</tbody>`;
  }).join('');
  return `<section class="course">
    <div class="kicker">Daily lecture plan · ${esc(c.sem)}</div>
    <h2>${esc(wk.name)}</h2>
    <div class="meta"><span class="pill">${esc(c.who)}</span><span class="pill">${esc(perWeekLabel(c))} lectures a week · ${total(c)} in total</span><span class="pill">${esc(c.len)}</span></div>
    ${c.id === 'linux4' ? `<p class="small muted" style="margin:0 0 3px">Taught on Ubuntu LTS lab VMs and mapped to the five LPI Linux Essentials 2.0 (exam 010-200) topics: Linux and open source, command line basics, data processing, system administration basics, and security and file permissions. Core topics by week 12, firewall and logs in weeks 13–14, practice tests in weeks 15 and 16. See the separate Linux Essentials guide.</p>` : ''}
    ${c.id === 'asd6' ? `<p class="small muted" style="margin:0 0 5px">Built from the foundations: how the web works, APIs and databases first, then scaling, caching and queues, then entry-level design questions. Lectures marked “Lab:” work on the team’s capstone design document.</p>` : ''}
    ${c.shared ? `<p class="small muted" style="margin:0 0 5px">Identical 2-hour lectures in CSE 4th and CSE AIML 4th. The last column is an optional stretch task for fast finishers, the same in both programs.</p>` : ''}
    <table class="${c.shared ? 'shared' : ''}"><thead><tr><th>Lecture</th><th>Day</th><th>Topic</th><th>What is covered</th><th>Practice or output${c.shared ? ' (both programs)' : ''}</th>${c.shared ? `<th>Stretch task (optional, both programs)</th>` : ''}</tr></thead>${bodies}</table>
  </section>`;
}

function aiSection() {
  let rows = '';
  let prevW = 0;
  aiLitSessions.forEach((s, i) => {
    if (s.w !== prevW) {
      const span = aiLitSessions.filter(x => x.w === s.w).length;
      rows += `<tr class="wkhead"><td colspan="4"><span class="wn">Week ${s.w}</span></td></tr>`;
      prevW = s.w;
      s._span = span;
    }
    const first = i === 0 || aiLitSessions[i - 1].w !== s.w;
    const s2 = first ? `<td class="ln" rowspan="${s._span || 1}">${esc(s.s2h)}</td>` : '';
    rows += `<tr class="${s.topic === 'Assessed task' ? 'special' : ''}">${s2}<td class="tp">${esc(s.topic)}</td><td class="cv">${esc(s.cov)}</td><td class="pr">${esc(s.prac)}</td></tr>`;
  });
  return `<section class="course">
    <div class="kicker">Daily lecture plan · all three programs</div>
    <h2>AI Literacy: AI-assisted coding and prompt engineering</h2>
    <div class="meta"><span class="pill ai">20 h per program</span><span class="pill ai">10 sessions of 2 h in every program</span><span class="pill ai">Weeks 3–12</span></div>
    <p class="small muted">In weeks 3 and 4, one 2-hour session covers both rows. AI tools stay out of DSA contests, mock tests and the diagnostic.</p>
    <table><thead><tr><th>Session (2 h)</th><th>Topic</th><th>What is covered</th><th>Practice or output</th></tr></thead><tbody>${rows}</tbody></table>
  </section>`;
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Daily lecture plan (Tier 2), Jan–May 2027</title><style>${css}</style></head><body>
${cover()}
${howToRead()}
${courses.map(courseSection).join('\n')}
${aiSection()}
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: out, format: 'A4', landscape: true, printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<div></div>',
    footerTemplate: `<div style="width:100%; font-family:Inter, sans-serif; font-size:7pt; color:#7a8492; padding:0 12mm; display:flex; justify-content:space-between;"><span>Daily lecture plan (Tier 2) · Hitbullseye × Chitkara University · Jan–May 2027</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  });
  await browser.close();
  console.log('Wrote', out);
})();
