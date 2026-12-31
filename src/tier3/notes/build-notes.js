// Builds the Tier 3 course notes: one designed A4 PDF per course, covering every week's content.
// Source: the same week content files the slide decks use (src/tier3/slides/content/<course>-w<N>.js) and the
// session plan in src/tier3/plan-data.js. Figures are drawn as SVG (visuals.js) and the page is printed by
// Chromium through Playwright. Two passes: the first finds the page of every week and session for the contents.
// Usage: node src/tier3/notes/build-notes.js [course ...]   Writes "Tier 3 notes/<Course> - Course notes (Tier 3).pdf".
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const PLAN = require('../plan-data');
const ART = require('../slides/illustrations');
const { render, icon, esc, md } = require('./visuals');

const ROOT = path.join(__dirname, '..', '..', '..');
const OUT = path.join(ROOT, 'Tier 3 notes');
const CONTENT = path.join(__dirname, '..', 'slides', 'content');
const TMP = process.env.NOTES_TMP || path.join(require('os').tmpdir(), 'tier3-notes');
const HUB_URL = 'evolvian2026.github.io/Chitkara2027/?tier=3';

const ACCENT = { dsa4: '4F46E5', linux4: 'C2410C', ml4: 'BE185D', advdsa6: '7C3AED', mern6: '047857', asd6: '0369A1' };
const NAMES = { dsa4: 'Data Structures', linux4: 'Linux Administration', ml4: 'Machine Learning', advdsa6: 'Advanced Data Structures', mern6: 'Full Stack Engineering', asd6: 'Advanced System Design' };
const PROG = { dsa4: 'CSE and CSE AI · 4th semester', linux4: 'CSE and CSE AI · 4th semester', ml4: 'CSE AI · 4th semester', advdsa6: 'CSE · 6th semester', mern6: 'CSE · 6th semester', asd6: 'CSE · 6th semester' };
const LANG = { java: 'Java', cpp: 'C++', js: 'JavaScript / TypeScript', py: 'Python', python: 'Python', bash: 'Shell', yaml: 'YAML', docker: 'Dockerfile' };

const FIG_W = 650;

function weekDates(w) {
  const mon = new Date(Date.UTC(2027, 0, 18 + (w - 1) * 7)), sat = new Date(mon.getTime() + 5 * 864e5);
  const f = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  return `${f(mon)} – ${f(sat)} 2027`;
}
function sessionsFor(course, week) {
  let n = 0; const out = [];
  course.byWeek.forEach((list, wi) => list.forEach(s => { n++; if (wi === week - 1) out.push({ n, t: s[0], cov: s[1], prac: s[2], ref: s[3] }); }));
  return out;
}
const pad2 = n => String(n).padStart(2, '0');

// ---------------- block renderers ----------------
function fig(v, T, W, H, cls = '') {
  return `<div class="figure ${cls}">${render(v, T, W, H)}</div>`;
}
function head(title, kind, T) {
  const ic = { code: 'LuCode', table: 'LuTable', diagram: 'LuShapes', compare: 'LuColumns2', steps: 'LuListOrdered', cards: 'LuLayoutGrid', mistakes: 'LuTriangleAlert', lab: 'LuFlaskConical', stat: 'LuChartColumn', concept: 'LuBookOpen' }[kind] || 'LuDot';
  return `<div class="h3"><span class="h3i">${icon(ic, 13, T.acc)}</span><span>${md(title)}</span></div>`;
}
const lead = s => s ? `<p class="lead">${md(s)}</p>` : '';
const list = (items, cls = '') => `<ul class="${cls}">${items.map(t => `<li>${md(t)}</li>`).join('')}</ul>`;

const B = {};
B.keyidea = (sp, T) => `<div class="callout key avoid"><div class="ci">${icon(sp.icon || 'LuLightbulb', 18, '#FFF')}</div><div><div class="ck">${esc(sp.title || 'Key idea')}</div><p class="cs">${md(sp.statement)}</p>${sp.sub ? `<p class="csub">${md(sp.sub)}</p>` : ''}</div></div>`;

B.concept = (sp, T) => `<div class="blk avoid">${head(sp.title, 'concept', T)}${sp.lead ? `<p class="lead strong">${md(sp.lead)}</p>` : ''}${sp.bullets ? list(sp.bullets) : ''}${sp.visual ? fig(sp.visual, T, FIG_W, 320) : ''}</div>`;

B.table = (sp, T) => {
  const ws = sp.widths || sp.head.map(() => 1 / sp.head.length);
  return `<div class="blk tbl">${head(sp.title, 'table', T)}${lead(sp.lead)}<table><colgroup>${ws.map(w => `<col style="width:${(w * 100).toFixed(1)}%">`).join('')}</colgroup><thead><tr>${sp.head.map(h => `<th>${md(h)}</th>`).join('')}</tr></thead><tbody>${sp.rows.map(r => `<tr>${r.map((c, i) => `<td${i === 0 && sp.firstBold !== false ? ' class="fb"' : ''}>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>${sp.note ? `<p class="note">${icon('LuInfo', 11, '#64748B')}<span>${md(sp.note)}</span></p>` : ''}</div>`;
};

B.code = (sp, T) => {
  const { highlight } = require('./highlight');
  const lines = sp.code.replace(/\n$/, '').split('\n');
  const body = lines.map((l, i) => `<span class="ln">${i + 1}</span>${highlight(l, sp.lang)}`).join('\n');
  const out = sp.output ? `<div class="out"><div class="outh">Output</div><pre>${sp.output.map(esc).join('\n')}</pre></div>` : '';
  return `<div class="blk ${lines.length <= 34 ? 'avoid' : ''}">${head(sp.title, 'code', T)}<div class="code"><div class="codeh"><i></i><i></i><i></i><span>${esc(sp.file || '')}</span><em>${esc(LANG[sp.lang] || sp.lang)}</em></div><pre>${body}</pre></div>${out}<div class="notice"><div class="nh">${esc(sp.pointsTitle || 'What to notice')}</div><ol>${sp.points.map(p => `<li>${md(p)}</li>`).join('')}</ol></div></div>`;
};

B.diagram = (sp, T) => {
  const v = sp.visual, side = sp.side;
  const H = v.kind === 'chart' ? 260 : side ? 330 : 300;
  const figure = fig(v, T, FIG_W, H);
  const sideHtml = side ? `<div class="side"><div class="sh">${md(side.head)}</div>${list(side.items, side.items.length > 3 ? 'cols2' : '')}</div>` : '';
  return `<div class="blk avoid">${head(sp.title, 'diagram', T)}${lead(sp.lead)}${figure}${sp.caption ? `<p class="figcap">${md(sp.caption)}</p>` : ''}${sideHtml}</div>`;
};

B.compare = (sp, T) => {
  const col = c => {
    const t = c.tone === 'bad' ? '#DC2626' : c.tone === 'good' ? '#059669' : c.tone === 'warn' ? '#D97706' : T.acc;
    return `<div class="cmp"><div class="cmph"><span class="dot" style="background:${t}">${icon(c.icon || (c.tone === 'bad' ? 'LuX' : c.tone === 'good' ? 'LuCheck' : 'LuCircleDot'), 13, '#FFF')}</span><b>${md(c.head)}</b></div>${list(c.items)}</div>`;
  };
  const cols = sp.cols.map(col);
  const inner = sp.vs && cols.length === 2 ? `${cols[0]}<div class="vs">vs</div>${cols[1]}` : cols.join('');
  return `<div class="blk avoid">${head(sp.title, 'compare', T)}${lead(sp.lead)}<div class="cmps n${sp.cols.length}">${inner}</div>${sp.verdict ? `<div class="verdict">${icon('LuLightbulb', 14, T.acc)}<span>${md(sp.verdict)}</span></div>` : ''}</div>`;
};

B.steps = (sp, T) => `<div class="blk avoid">${head(sp.title, 'steps', T)}${lead(sp.lead)}<div class="steps n${sp.steps.length}">${sp.steps.map((s, i) => `<div class="step"><div class="sn">${i + 1}</div><div class="st"><b>${md(s.head)}</b><p>${md(s.text)}</p></div></div>`).join('')}</div></div>`;

B.cards = (sp, T) => `<div class="blk avoid">${head(sp.title, 'cards', T)}${lead(sp.lead)}<div class="cards n${sp.cards.length}">${sp.cards.map(c => `<div class="card"><div class="cardi">${icon(c.icon || 'LuSparkles', 15, '#FFF')}</div><b>${md(c.head)}</b>${Array.isArray(c.text) ? list(c.text) : `<p>${md(c.text)}</p>`}</div>`).join('')}</div></div>`;

B.mistakes = (sp, T) => `<div class="blk avoid">${head(sp.title || 'Common mistakes and the fix', 'mistakes', T)}<div class="mis">${sp.items.map(it => `<div class="mrow"><div class="bad">${icon('LuX', 12, '#DC2626')}<span>${md(it.bad)}</span></div><div class="arr">→</div><div class="fix">${icon('LuCheck', 12, '#059669')}<span>${md(it.fix)}</span></div></div>`).join('')}</div></div>`;

B.stat = (sp, T) => `<div class="blk avoid">${head(sp.title, 'stat', T)}${lead(sp.lead)}<div class="stats">${sp.stats.map((s, i) => `<div class="stt${i === 0 ? ' first' : ''}"><div class="sv">${md(s.value)}</div><div class="sl">${md(s.label)}</div></div>`).join('')}</div>${sp.note ? `<p class="note">${md(sp.note)}</p>` : ''}</div>`;

B.lab = (sp, T) => {
  const term = sp.visual && sp.visual.kind === 'terminal';
  const vis = sp.visual ? (term ? fig(sp.visual, T, 240, 0, 'labfig') : fig(sp.visual, T, FIG_W, 300)) : '';
  const main = `<div class="labmain"><p class="goal">${md(sp.goal)}</p><ol class="labsteps">${sp.steps.map(s => `<li>${md(s)}</li>`).join('')}</ol><div class="deliver">${icon('LuPackageCheck', 14, '#059669')}<span><b>Deliverable:</b> ${md(sp.deliver)}</span></div></div>`;
  return `<div class="blk lab avoid"><div class="labh"><span class="labi">${icon('LuFlaskConical', 15, '#FFF')}</span><b>${md(sp.title)}</b><span class="chip">${icon('LuClock', 10, T.acc)}${esc(sp.time || '2 hours')}</span><span class="chip">${esc(sp.ref || 'Lab')}</span></div>${term ? `<div class="labgrid">${main}${vis}</div>` : main + vis}</div>`;
};

function quizBlock(sp, T, quiz) {
  const qs = sp.questions.map(q => { quiz.push(q); const n = quiz.length; return `<div class="q"><div class="qn">Q${n}</div><div><p class="qq">${md(q.q)}</p><ol class="opts">${q.options.map(o => `<li>${md(o)}</li>`).join('')}</ol></div></div>`; });
  return `<div class="blk quiz avoid"><div class="quizh">${icon('LuCircleHelp', 15, T.acc)}<b>Check yourself</b><span>Answers at the end of the week</span></div><div class="qs">${qs.join('')}</div></div>`;
}

// ---------------- week ----------------
function week(course, wk, T, counters) {
  const spec = require(path.join(CONTENT, `${course.id}-w${wk}.js`));
  const sessions = sessionsFor(course, wk);
  const title = spec.weekTitle || course.weekTitles[wk - 1].replace(/^M\d:\s*/, '');
  const quiz = [];
  const parts = [];
  parts.push(`<section class="week"><span class="mk">@@W${pad2(wk)}@@</span>
  <div class="whero"><div class="wnum">${pad2(wk)}</div><div class="wmeta"><div class="wk">Week ${wk} · ${weekDates(wk)}</div><h1 id="w${wk}">${esc(title)}</h1>
  <div class="wsess">${sessions.map(s => `<span>Session ${s.n} · ${esc(s.t)}</span>`).join('')}</div></div></div>
  <div class="outcomes avoid"><div class="oh">By the end of this week you can</div><div class="ogrid">${spec.outcomes.map(o => `<div class="o"><span class="oi">${icon(o.icon || 'LuCheck', 13, T.acc)}</span><span>${md(o.t)}</span></div>`).join('')}</div></div>`);
  for (const sp of spec.body) {
    if (sp.type === 'divider') {
      const se = sessions.find(s => s.n === sp.n);
      if (!se) throw new Error(`No session ${sp.n} in ${course.id} week ${wk}`);
      counters.sessions++;
      parts.push(`<div class="session avoid"><span class="mk">@@S${pad2(se.n)}@@</span><div class="sbadge">${icon(sp.icon || 'LuBookOpen', 18, '#FFF')}<span>Session ${se.n}</span></div><div class="sbody"><h2 id="s${se.n}">${esc(se.t)}</h2><p class="scov">${md(se.cov)}</p>${sp.topics ? `<div class="topics">${sp.topics.map(t => `<span>${md(t)}</span>`).join('')}</div>` : ''}<p class="sprac"><b>Lab practice:</b> ${md(se.prac)} <span class="sref">${esc(se.ref)}</span></p></div></div>`);
      continue;
    }
    if (sp.type === 'quiz') { parts.push(quizBlock(sp, T, quiz)); counters.quiz += sp.questions.length; continue; }
    if (!B[sp.type]) throw new Error('No notes block for ' + sp.type);
    if (sp.type === 'code') counters.code++;
    if (sp.type === 'diagram' || sp.type === 'concept') counters.fig++;
    if (sp.type === 'lab') counters.lab++;
    parts.push(B[sp.type](sp, T));
    if (sp.notes && !/\b(ask (the )?(class|students)|do not insist|keep the answer)\b/i.test(sp.notes)) parts.push(`<p class="tnote">${icon('LuMessageSquare', 11, '#64748B')}<span>${md(sp.notes)}</span></p>`);
  }
  // wrap-up
  parts.push(`<div class="wrap avoid"><div class="wraph">${icon('LuListChecks', 16, '#FFF')}<span>Week ${wk} summary</span></div><ol class="recap">${spec.recap.map(r => `<li>${md(r)}</li>`).join('')}</ol></div>`);
  parts.push(`<div class="blk avoid"><div class="h3"><span class="h3i">${icon('LuDumbbell', 13, T.acc)}</span><span>Practice</span></div><div class="prac">${spec.practice.map((g, i) => `<div class="pgp p${i}"><b>${esc(g.level)}</b>${list(g.items)}</div>`).join('')}</div></div>`);
  if (quiz.length) parts.push(`<div class="blk avoid"><div class="h3"><span class="h3i">${icon('LuCircleCheck', 13, T.acc)}</span><span>Answers to Check yourself</span></div><table class="ans"><colgroup><col style="width:7%"><col style="width:33%"><col style="width:60%"></colgroup><thead><tr><th>Q</th><th>Answer</th><th>Why</th></tr></thead><tbody>${quiz.map((q, i) => `<tr><td class="fb">${i + 1}</td><td>${'ABCD'[q.answer]}. ${md(q.options[q.answer])}</td><td>${md(q.why)}</td></tr>`).join('')}</tbody></table></div>`);
  if (spec.next) parts.push(`<div class="next avoid">${spec.next.cards.map(c => `<div class="nc"><span class="nci">${icon(c.icon || 'LuArrowRight', 13, T.acc)}</span><div><div class="nk">${esc(c.k)}</div><p>${md(c.t)}</p></div></div>`).join('')}</div>`);
  parts.push('</section>');
  return { html: parts.join('\n'), title, sessions, recap: spec.recap, wk };
}

// ---------------- document ----------------
function css(T, course) {
  return fs.readFileSync(path.join(__dirname, 'notes.css'), 'utf8')
    .replace(/--acc:[^;]+;/, `--acc:${T.acc};`).replace(/--accSoft:[^;]+;/, `--accSoft:${T.accSoft};`).replace(/--accMid:[^;]+;/, `--accMid:${T.accMid};`).replace(/--accDeep:[^;]+;/, `--accDeep:${T.accDeep};`)
    .replace('__FOOTER__', `${NAMES[course.id]} · Tier 3 course notes`.replace(/"/g, ''));
}

function documentHtml(course, pages) {
  const acc = '#' + ACCENT[course.id];
  const T = { acc, accSoft: ART.mix(acc, '#FFFFFF', 0.9), accMid: ART.mix(acc, '#FFFFFF', 0.55), accDeep: ART.mix(acc, '#000000', 0.3) };
  const counters = { sessions: 0, code: 0, fig: 0, lab: 0, quiz: 0 };
  const weeks = [];
  for (let wk = 1; wk <= 16; wk++) weeks.push(week(course, wk, T, counters));
  const hero = ART.heroSvg(course.id, acc).replace(/width="\d+" height="\d+"/, 'width="100%" height="100%" preserveAspectRatio="xMidYMid slice"');
  const pg = k => pages && pages[k] ? pages[k] : '';
  const cover = `<section class="cover"><div class="cart">${hero}</div><div class="cshade"></div><div class="ctext">
    <div class="ctag">HITBULLSEYE × CHITKARA UNIVERSITY · TIER 3</div>
    <div class="ctitle">${esc(NAMES[course.id])}</div><div class="csub">Complete course notes · all 16 weeks</div>
    <div class="cprog">${esc(PROG[course.id])} · 18 Jan – 8 May 2027</div>
    <div class="cstats"><div><b>16</b><span>weeks</span></div><div><b>${counters.sessions}</b><span>sessions</span></div><div><b>${counters.code}</b><span>code examples</span></div><div><b>${counters.fig}</b><span>diagrams and charts</span></div><div><b>${counters.lab}</b><span>labs</span></div><div><b>${counters.quiz}</b><span>self-check questions</span></div></div>
  </div></section>`;
  const intro = `<section class="intro"><h1 class="ih" id="about">About these notes</h1>
    <p>These notes cover every topic in the Tier 3 plan for <b>${esc(NAMES[course.id])}</b>, week by week and session by session, in the same order as the weekly slide decks and the daily session plan in the Training Hub (${HUB_URL}). Read them before class to preview, or after class to revise.</p>
    <div class="legend">
      <div>${B.keyidea({ statement: 'Key ideas are the one or two things to remember from a section.', icon: 'LuLightbulb' }, T)}</div>
      <div class="lg"><span class="h3i">${icon('LuCode', 13, T.acc)}</span><span><b>Code</b> with line numbers and a “What to notice” list.</span></div>
      <div class="lg"><span class="h3i">${icon('LuShapes', 13, T.acc)}</span><span><b>Diagrams and charts</b> with notes on how to read them.</span></div>
      <div class="lg"><span class="h3i">${icon('LuTriangleAlert', 13, T.acc)}</span><span><b>Common mistakes</b> paired with the fix.</span></div>
      <div class="lg"><span class="h3i">${icon('LuFlaskConical', 13, T.acc)}</span><span><b>Labs</b> with steps and the deliverable.</span></div>
      <div class="lg"><span class="h3i">${icon('LuCircleHelp', 13, T.acc)}</span><span><b>Check yourself</b> questions, answered at the end of each week.</span></div>
    </div>
    <div class="h3"><span class="h3i">${icon('LuCalendarDays', 13, T.acc)}</span><span>The semester at a glance</span></div>
    <table class="map"><colgroup><col style="width:9%"><col style="width:41%"><col style="width:16%"><col style="width:34%"></colgroup><thead><tr><th>Week</th><th>Topic</th><th>Sessions</th><th>Checkpoint</th></tr></thead><tbody>
    ${weeks.map(w => `<tr><td class="fb">${w.wk}</td><td>${esc(w.title)}</td><td>${w.sessions.map(s => s.n).join(', ')}</td><td>${esc(course.checks[w.wk] || course.checks[String(w.wk)] || '—')}</td></tr>`).join('')}
    </tbody></table></section>`;
  const toc = `<section class="toc"><h1 class="ih" id="contents">Contents</h1>
    ${weeks.map(w => `<div class="tw"><a href="#w${w.wk}"><span class="twn">${pad2(w.wk)}</span><span class="twt">${esc(w.title)}</span><span class="dots"></span><span class="pg">${pg('W' + pad2(w.wk))}</span></a>
      ${w.sessions.map(s => `<a class="ts" href="#s${s.n}"><span>Session ${s.n} · ${esc(s.t)}</span><span class="dots"></span><span class="pg">${pg('S' + pad2(s.n))}</span></a>`).join('')}</div>`).join('')}
    <div class="tw"><a href="#revision"><span class="twn">★</span><span class="twt">Quick revision: every week’s key points</span><span class="dots"></span><span class="pg">${pg('REV')}</span></a></div></section>`;
  const rev = `<section class="rev"><span class="mk">@@REV@@</span><h1 class="ih" id="revision">Quick revision</h1><p class="lead">Every week’s summary in one place, for the night before a test.</p>
    <div class="revgrid">${weeks.map(w => `<div class="rw avoid"><div class="rwh"><span>${pad2(w.wk)}</span><b>${esc(w.title)}</b></div><ol>${w.recap.map(r => `<li>${md(r)}</li>`).join('')}</ol></div>`).join('')}</div></section>`;
  const fitScript = fs.readFileSync(path.join(__dirname, 'fit.js'), 'utf8');
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(NAMES[course.id])} · Tier 3 course notes</title><style>${css(T, course)}</style></head>
  <body>${cover}${intro}${toc}${weeks.map(w => w.html).join('\n')}${rev}<script>${fitScript}</script></body></html>`;
}

async function findPages(pdf) {
  const pages = {};
  const txt = execFileSync('pdftotext', ['-layout', pdf, '-'], { maxBuffer: 1 << 28 }).toString();
  txt.split('\f').forEach((p, i) => { for (const m of p.matchAll(/@@([A-Z]+\d*)@@/g)) if (!pages[m[1]]) pages[m[1]] = i + 1; });
  return pages;
}

async function buildCourse(browser, id) {
  const course = PLAN.ALL.find(c => c.id === id);
  fs.mkdirSync(TMP, { recursive: true });
  fs.mkdirSync(OUT, { recursive: true });
  const page = await browser.newPage();
  const printOnce = async (pages, file, markers = true) => {
    let html = documentHtml(course, pages);
    if (!markers) html = html.replace(/<span class="mk">@@[A-Z0-9]+@@<\/span>/g, '');
    const htmlFile = path.join(TMP, `${id}.html`);
    fs.writeFileSync(htmlFile, html);
    await page.goto('file://' + htmlFile, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const report = await page.evaluate(() => window.__fit && window.__fit());
    await page.pdf({ path: file, format: 'A4', printBackground: true, preferCSSPageSize: true, outline: true, tagged: true });
    return report;
  };
  const draft = path.join(TMP, `${id}-draft.pdf`);
  await printOnce(null, draft);
  let pages = await findPages(draft);
  for (let i = 0; i < 3; i++) { // the contents itself can change length once it has numbers: repeat until stable
    await printOnce(pages, draft);
    const p2 = await findPages(draft);
    const same = Object.keys(p2).every(k => p2[k] === pages[k]);
    pages = p2;
    if (same) break;
  }
  const name = `${NAMES[id]} - Course notes (Tier 3).pdf`;
  const file = path.join(OUT, name);
  const check = path.join(TMP, `${id}-check.pdf`);
  const report = await printOnce(pages, check);
  const again = await findPages(check);
  await printOnce(pages, file, false);
  const drift = Object.keys(pages).filter(k => pages[k] !== again[k]);
  await page.close();
  const n = execFileSync('pdfinfo', [file]).toString().match(/Pages:\s+(\d+)/)[1];
  console.log(`${id}: ${n} pages -> Tier 3 notes/${name}` + (report && report.over ? ` | ${report.over} labels still tight: ${report.samples.join(' | ')}` : '') + (drift.length ? ` | page drift: ${drift.join(',')}` : ''));
  return file;
}

(async () => {
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(NAMES);
  const browser = await chromium.launch();
  try { for (const id of ids) await buildCourse(browser, id); } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
