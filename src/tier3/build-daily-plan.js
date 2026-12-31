// Builds the Tier 3 "Daily session plan" PDF: every 2-hour session of every course, with its handout reference.
// Usage: node src/tier3/build-daily-plan.js [output.pdf]
const path = require('path');
const { esc, css, render, weekRange } = require('./pdf-common');
const { ALL } = require('./plan-data');

const out = process.argv[2] || path.join(__dirname, '..', '..', 'Chitkara daily lecture plan Jan-May 2027 (Tier 3).pdf');
const ASSESS = /ST1|ST2|CAT\d|syllabus|evaluation|viva|defen[cs]e|Lab assessment|Mini Project|mini project|end-term/i;

const cover = `<section class="page cover">
  <div class="band">
    <div class="kicker">Hitbullseye × Chitkara University · Technical training · Tier 3</div>
    <h1>Daily session plan (Tier 3)<br>January–May 2027</h1>
    <div class="sub">Every 2-hour session of every course, mapped to the university’s course handouts</div>
    <p class="lead" style="margin-top:12px; max-width:225mm">Each row is one 2-hour session: what is taught, what students practise in the lab, and the handout lecture and lab it comes from (for example “T12 · Lab 11–12” means theory lecture 12 and part of lab block 11–12). Sessions marked “moved” were reordered within their sessional-test window; the alignment report explains why.</p>
  </div>
  <div class="grid3">${ALL.map(c => `<div class="card"><div class="lbl">${esc(c.name)}</div><div class="big">${c.sessions.length} sessions</div><div class="muted">${c.hours} h · ${esc(c.programs.split(' · ')[0])}</div></div>`).join('')}</div>
</section>`;

function course(c) {
  let n = 0, rows = '';
  c.byWeek.forEach((list, wi) => {
    rows += `<tr class="phase"><td colspan="5">Week ${wi + 1} · ${weekRange(wi + 1)} · ${esc(c.weekTitles[wi])}${c.checks[wi + 1] ? ` · Check: ${esc(c.checks[wi + 1])}` : ''}</td></tr>`;
    list.forEach((s, j) => {
      n++;
      rows += `<tr class="${ASSESS.test(s[0] + ' ' + s[1]) ? 'assess' : ''}"><td class="wk">S${n}<br><span class="small muted" style="font-weight:400">W${wi + 1}·${j + 1}</span></td><td class="k tp" style="width:16%">${esc(s[0])}</td><td style="width:39%">${esc(s[1])}</td><td style="width:27%" class="small">${esc(s[2])}</td><td class="ref">${esc(s[3])}</td></tr>`;
    });
  });
  return `<section class="page"><div class="kicker">${esc(c.programs)}</div><h2>${esc(c.name)}</h2>
    <p class="small muted">${c.handouts.map(h => `${esc(h.title)}: ${esc(h.ltp)}, ${h.hours} h, ${esc(h.theory)} and ${esc(h.lab)}.`).join(' ')}</p>
    <table><thead><tr><th>Session</th><th>Topic</th><th>Coverage</th><th>Lab practice</th><th>Handout ref</th></tr></thead><tbody>${rows}</tbody></table></section>`;
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Daily session plan (Tier 3), Jan–May 2027</title><style>${css(true)}</style></head><body>
${cover}${ALL.map(course).join('')}
</body></html>`;

render(html, out, 'Daily session plan (Tier 3)');
