// Builds the Tier 3 "Handout alignment report" PDF: how each university course handout became the Tier 3 plan —
// hours and session mapping, assessment windows by week, and every reorder and expansion with its reason.
// Usage: node src/tier3/build-alignment-report.js [output.pdf]
const path = require('path');
const { esc, css, render, weekRange } = require('./pdf-common');
const { ALL, programs } = require('./plan-data');

const out = process.argv[2] || path.join(__dirname, '..', '..', 'Chitkara handout alignment report 2027 (Tier 3).pdf');
const count = k => ALL.reduce((s, c) => s + c.changes.filter(x => x.kind === k).length, 0);

const cover = `<section class="page cover">
  <div class="band">
    <div class="kicker">Hitbullseye × Chitkara University · Technical training · Tier 3</div>
    <h1>Handout alignment report</h1>
    <div class="sub">How the university’s course handouts became the Tier 3 plan, and what changed</div>
    <p class="lead" style="margin-top:12px; max-width:175mm">Tier 3 follows Chitkara’s course handouts for January–May 2027. The brief allowed two kinds of change only: rearranging topics that were out of order, and expanding topics and subtopics where needed. This report shows, course by course, how the handout hours became 2-hour sessions, when each sessional test’s syllabus is covered, and every change with its reason, so faculty can check the plan against the handouts line by line.</p>
  </div>
  <div class="grid3">
    <div class="card"><div class="lbl">Courses</div><div class="big">${ALL.length}</div><div class="muted">${ALL.map(c => esc(c.short)).join(' · ')}</div></div>
    <div class="card"><div class="lbl">Reorders</div><div class="big">${count('Reorder')}</div><div class="muted">all inside one sessional-test window, so test syllabi are unchanged</div></div>
    <div class="card"><div class="lbl">Expansions</div><div class="big">${count('Expansion')}</div><div class="muted">subtopics added where a handout line was thin; nothing removed</div></div>
  </div>
</section>`;

const rules = `<section class="page">
  <div class="kicker">Method</div>
  <h2>Rules followed and decisions made</h2>
  <div class="grid2">
    <div class="card"><div class="lbl">What was kept exactly</div><ul class="small">
      <li>Every course, unit, topic and lab in each handout, in the handout’s order unless listed as a reorder.</li>
      <li>Each handout’s contact hours, its lab list and its assessment scheme (sessional tests, CATs, project and end-term weights).</li>
      <li>Each handout’s language and tools (Java for Data Structures, C++ for Advanced Data Structures, Bash on Ubuntu, Python for Machine Learning, MERN for Full Stack).</li>
    </ul></div>
    <div class="card"><div class="lbl">What could change</div><ul class="small">
      <li><b>Reorder:</b> only when a topic was taught before something it depends on, and only inside the same sessional-test window. A reorder that would cross a window is recorded as a note instead, because it would change a test syllabus.</li>
      <li><b>Expansion:</b> subtopics, worked examples and lab steps added to thin handout lines. No topic was removed or replaced.</li>
    </ul></div>
  </div>
  <h3>Decisions</h3>
  <table><thead><tr><th style="width:22%">Decision</th><th>Detail</th></tr></thead><tbody>
    <tr><td class="k">2-hour sessions</td><td>Every Tier 3 session is 2 hours, as in Tiers 1 and 2. Handout theory lectures (1 hour) and lab hours are paired into sessions in the handout’s order, so a lab follows the theory it practises.</td></tr>
    <tr><td class="k">Hours follow the handouts</td><td>Each course gets the contact hours its handout states: ${ALL.map(c => `${esc(c.short)} ${c.hours} h`).join(', ')}. Machine Learning’s handout counts 60 hours for its lectures and lists 19 labs on top, so Tier 3 adds the labs at 2 hours each (98 h).</td></tr>
    <tr><td class="k">Data Structures Modules 1 and 2</td><td>Run in sequence as one course: Module 1 in weeks 1–8, Module 2 in weeks 9–16. Module 2 builds on Module 1’s linked lists and complexity analysis, so running them in parallel would break the order.</td></tr>
    <tr><td class="k">Courses in scope</td><td>Only the courses named for Tier 3: CSE and CSE AI 4th semester (2025 batch): Linux Administration, Data Structures Modules 1 and 2, and Machine Learning (CSE AIML only). CSE 6th semester (2024 batch): Advanced Data Structures, Full Stack Engineering and Advanced System Design. Backend Engineering and the AI Literacy module are not in these handouts, so Tier 3 does not timetable them.</td></tr>
    <tr><td class="k">Dates</td><td>The 16-week calendar of Tiers 1 and 2 (Monday 18 January to Saturday 8 May 2027). Sessional-test and CAT dates are set by the university; the plan marks the week each test’s syllabus is complete.</td></tr>
  </tbody></table>
  <h3>Program totals</h3>
  <table><thead><tr><th>Program</th><th>Courses</th><th>Sessions a week</th><th>Hours</th></tr></thead><tbody>
  ${programs.map(p => `<tr><td class="k">${esc(p.name)}</td><td>${p.courses.map(c => `${esc(c.name)} (${c.hours} h)`).join(', ')}</td><td>${esc(p.perWeek)}</td><td>${p.hours} h</td></tr>`).join('')}
  </tbody></table>
</section>`;

function coursePage(c) {
  const checks = Object.entries(c.checks).map(([w, t]) => `<tr><td class="wk">${w}</td><td class="small muted">${weekRange(+w)}</td><td>${esc(t)}</td></tr>`).join('');
  const changes = c.changes.map(x => `<tr><td class="kind">${esc(x.kind)}</td><td>${esc(x.text)}</td></tr>`).join('');
  return `<section class="page"><div class="kicker">${esc(c.programs)}</div><h2>${esc(c.name)}</h2>
    <table><thead><tr><th>Handout</th><th>L-T-P</th><th>Credits</th><th>Theory</th><th>Lab</th><th>Hours</th><th>Language</th><th>Assessment</th></tr></thead><tbody>
    ${c.handouts.map(h => `<tr><td class="k">${esc(h.title)}</td><td>${esc(h.ltp)}</td><td>${esc(h.credits)}</td><td>${esc(h.theory)}</td><td>${esc(h.lab)}</td><td>${h.hours} h</td><td>${esc(h.lang)}</td><td class="small">${esc(h.assess)}</td></tr>`).join('')}
    </tbody></table>
    <div class="grid2">
      <div><h3>Session mapping: ${c.sessions.length} sessions, ${c.hours} h</h3><ul class="small">${c.rhythm.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
        <p class="small muted">Sessions per week: ${c.perWeek.join(' · ')}</p></div>
      <div><h3>Checkpoints by week</h3><table><thead><tr><th>Wk</th><th>Dates</th><th>Checkpoint</th></tr></thead><tbody>${checks}</tbody></table></div>
    </div>
    <h3>Changes to the handout</h3>
    <table class="chg"><thead><tr><th style="width:11%">Kind</th><th>What changed and why</th></tr></thead><tbody>${changes}</tbody></table>
  </section>`;
}

const notes = ALL.flatMap(c => c.changes.filter(x => x.kind === 'Note').map(x => [c.short, x.text]));
const closing = `<section class="page">
  <div class="kicker">For the university’s review</div>
  <h2>Points to confirm with Chitkara</h2>
  <p class="lead">These do not change the plan’s content, but faculty may want to confirm them before the semester starts.</p>
  <table><thead><tr><th style="width:14%">Course</th><th>Point</th></tr></thead><tbody>
  ${notes.map(([a, b]) => `<tr><td class="k">${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}
  <tr><td class="k">All courses</td><td>Sessional-test and CAT dates: the plan marks when each syllabus is complete; the university sets the actual dates. If a test is scheduled earlier, the sessions before it can be compressed by moving the last lab of that window after the test.</td></tr>
  </tbody></table>
</section>`;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Handout alignment report (Tier 3)</title><style>${css(false)}
.cover { height: 262mm; } .grid3 { grid-template-columns: repeat(3, 1fr); }</style></head><body>
${cover}${rules}${ALL.map(coursePage).join('')}${closing}
</body></html>`;

render(html, out, 'Handout alignment report (Tier 3)', false);
