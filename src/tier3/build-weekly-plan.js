// Builds the Tier 3 "Weekly execution plan" PDF from src/tier3/plan-data.js (the university course handouts).
// Usage: node src/tier3/build-weekly-plan.js [output.pdf]
const path = require('path');
const { esc, css, render, weekRange } = require('./pdf-common');
const { ALL, programs } = require('./plan-data');

const out = process.argv[2] || path.join(__dirname, '..', '..', 'Chitkara weekly execution plan Jan-May 2027 (Tier 3).pdf');
const PHASE_AT = { 1: 0, 3: 1, 13: 2 };
const phaseWeeks = ['Weeks 1–2', 'Weeks 3–12', 'Weeks 13–16'];

const cover = `<section class="page cover">
  <div class="band">
    <div class="kicker">Hitbullseye × Chitkara University · Technical training · Tier 3</div>
    <h1>Weekly execution plan (Tier 3)<br>Even semester, January–May 2027</h1>
    <div class="sub">Built from the university’s own course handouts · CSE 4th, CSE AIML 4th and CSE 6th semesters</div>
    <p class="lead" style="margin-top:12px; max-width:225mm">Tier 3 delivers exactly what Chitkara’s course handouts set out: the same courses, topics, labs, hours and sessional-test windows. Topics are reordered only where one was taught before something it depends on, and only inside the same sessional-test window, so the university’s test syllabi stay valid. Thin topics are expanded with subtopics. Every change is listed in the Tier 3 handout alignment report.</p>
  </div>
  <div class="grid3">${programs.map(p => `<div class="card"><div class="lbl">${esc(p.name)}</div><div class="big">${p.hours} h</div><div class="muted">${p.courses.map(c => esc(c.name)).join(' · ')} · ${esc(p.perWeek)}</div></div>`).join('')}</div>
</section>`;

const overview = `<section class="page">
  <div class="kicker">How the plan is built</div>
  <h2>From handout hours to 2-hour sessions</h2>
  <p class="lead">Every Tier 3 session is 2 hours. Each course keeps the contact hours its handout sets; theory lectures and lab hours are combined into sessions in the handout’s order, so a lab always follows the theory it practises.</p>
  <table><thead><tr><th>Course</th><th>Handout</th><th>L-T-P</th><th>Theory</th><th>Lab</th><th>Hours</th><th>Sessions</th><th>Per week</th><th>Assessment (set by the university)</th></tr></thead><tbody>
  ${ALL.flatMap(c => c.handouts.map((h, i) => `<tr><td class="k">${i === 0 ? esc(c.name) : ''}</td><td>${esc(h.title)}</td><td>${esc(h.ltp)}</td><td>${esc(h.theory)}</td><td>${esc(h.lab)}</td><td>${h.hours} h</td><td>${i === 0 ? c.sessions.length : ''}</td><td>${i === 0 ? esc(c.perWeekText) : ''}</td><td class="small">${esc(h.assess)}</td></tr>`)).join('')}
  </tbody></table>
  <h3>Programs</h3>
  <table><thead><tr><th>Program</th><th>Courses</th><th>Sessions a week</th><th>Total</th></tr></thead><tbody>
  ${programs.map(p => `<tr><td class="k">${esc(p.name)}</td><td>${p.courses.map(c => esc(c.name)).join(', ')}</td><td>${esc(p.perWeek)}</td><td>${p.hours} h</td></tr>`).join('')}
  </tbody></table>
  <div class="note"><b>What is not in Tier 3.</b> Backend Engineering and the AI Literacy module belong to the Tier 1 and Tier 2 training plans, not to these handouts, so Tier 3 does not timetable them. Machine Learning runs for CSE AIML 4th only.</div>
</section>`;

function programGrid(p) {
  let rows = '';
  for (let w = 1; w <= 16; w++) {
    if (PHASE_AT[w] !== undefined) rows += `<tr class="phase"><td colspan="${p.courses.length + 3}">${phaseWeeks[PHASE_AT[w]]} · ${esc(p.phases[PHASE_AT[w]])}</td></tr>`;
    rows += `<tr><td class="wk">${w}</td><td class="small muted">${weekRange(w)}</td>${p.courses.map(c => `<td>${esc(c.weeks[w - 1].t)} <span class="muted small">(${c.perWeek[w - 1]})</span></td>`).join('')}<td class="small">${esc(p.checks[w - 1])}</td></tr>`;
  }
  return `<section class="page"><div class="kicker">Program view</div><h2>${esc(p.name)}: ${esc(p.perWeek)}, ${p.hours} h</h2>
    <table class="pg"><thead><tr><th>Wk</th><th>Dates</th>${p.cols.map(h => `<th>${esc(h)}</th>`).join('')}<th>Checkpoints</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="small muted">Numbers in brackets are 2-hour sessions that week. Sessional-test and CAT dates are set by the university; the checkpoints mark when each test’s syllabus has been covered.</p></section>`;
}

function coursePlan(c) {
  const rows = c.weeks.map((wk, i) => `<tr><td class="wk">${i + 1}<br><span class="small muted" style="font-weight:400">${weekRange(i + 1)}</span></td><td class="k" style="width:13%">${esc(wk.t)}</td><td style="width:30%">${esc(wk.topics)}</td><td style="width:31%" class="small">${esc(wk.practice)}</td><td class="ref" style="white-space:normal; width:10%">${esc(wk.refs)}</td><td class="small" style="width:11%"><b>${esc(wk.check)}</b></td></tr>`).join('');
  return `<section class="page"><div class="kicker">Course plan · ${esc(c.programs)}</div><h2>${esc(c.name)}</h2>
    <div class="grid2"><div><p><span class="pill">Outcome</span>${esc(c.outcome)}</p>${c.handouts.map(h => `<p class="small"><b>Handout:</b> ${esc(h.title)} · ${esc(h.ltp)} · ${h.hours} h · ${esc(h.lang)}<br><b>Assessment:</b> ${esc(h.assess)}</p>`).join('')}</div>
    <div><ul class="small">${c.rhythm.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div></div>
    <table><thead><tr><th>Wk</th><th>Focus</th><th>Sessions</th><th>Practice and labs</th><th>Handout ref</th><th>Check</th></tr></thead><tbody>${rows}</tbody></table></section>`;
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Weekly execution plan (Tier 3), Jan–May 2027</title><style>${css(true)} table.pg td { padding: 1.8px 5px; font-size: 7.4pt; line-height: 1.22; } table.pg tr.phase td { padding: 2px 5px; }</style></head><body>
${cover}${overview}${programs.map(programGrid).join('')}${ALL.map(coursePlan).join('')}
</body></html>`;

render(html, out, 'Weekly execution plan (Tier 3)');
