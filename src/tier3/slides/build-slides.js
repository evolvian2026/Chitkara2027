// Builds the Tier 3 weekly slide decks: one deck per course per week, from src/tier3/slides/content/<course>-w<N>.js.
// Usage: node src/tier3/slides/build-slides.js [course-wN ...]   (default: every content file)
// Needs pptxgenjs, react, react-dom, react-icons and sharp on NODE_PATH, and PPTX_SKILL pointing at the pptx skill
// folder (for scripts/apply_theme.js). Writes "Tier 3 slides/*.pptx" and docs/files/slides/*.pptx, plus
// src/tier3/slides/manifest.json, which build-site.js reads to list the decks in the Training Hub.
const fs = require('fs');
const path = require('path');
const { Deck } = require('./engine');
const PLAN = require('../plan-data');

const ROOT = path.join(__dirname, '..', '..', '..');
const OUT = path.join(ROOT, 'Tier 3 slides');
const HUB = path.join(ROOT, 'docs', 'files', 'slides');
const CONTENT = path.join(__dirname, 'content');
const HUB_URL = 'evolvian2026.github.io/Chitkara2027/?tier=3';

const ACCENT = { dsa4: '4F46E5', linux4: 'C2410C', ml4: 'BE185D', advdsa6: '7C3AED', mern6: '047857', asd6: '0369A1' };
const NAMES = { dsa4: 'Data Structures', linux4: 'Linux Administration', ml4: 'Machine Learning', advdsa6: 'Advanced Data Structures', mern6: 'Full Stack Engineering', asd6: 'Advanced System Design' };
const PROG = { dsa4: 'CSE and CSE AI · 4th semester', linux4: 'CSE and CSE AI · 4th semester', ml4: 'CSE AI · 4th semester', advdsa6: 'CSE · 6th semester', mern6: 'CSE · 6th semester', asd6: 'CSE · 6th semester' };

// Monday 18 Jan 2027 is the first day of week 1.
function weekDates(w) {
  const mon = new Date(Date.UTC(2027, 0, 18 + (w - 1) * 7)), sat = new Date(mon.getTime() + 5 * 864e5);
  const f = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  return mon.getUTCMonth() === sat.getUTCMonth() ? `${mon.getUTCDate()}–${f(sat)}` : `${f(mon)} – ${f(sat)}`;
}

function sessionsFor(course, week) {
  let n = 0;
  const out = [];
  course.byWeek.forEach((list, wi) => list.forEach(s => { n++; if (wi === week - 1) out.push({ n, t: s[0], cov: s[1], prac: s[2], ref: s[3] }); }));
  return out;
}

async function buildOne(key) {
  const [id, wk] = key.split('-w');
  const week = Number(wk);
  const course = PLAN.ALL.find(c => c.id === id);
  if (!course) throw new Error('Unknown course ' + id);
  const spec = require(path.join(CONTENT, `${key}.js`));
  const sessions = sessionsFor(course, week);
  const weekTitle = spec.weekTitle || course.weekTitles[week - 1].replace(/^M\d:\s*/, '');
  const deck = new Deck({
    course: { id, name: NAMES[id], short: course.short, accent: ACCENT[id], programs: PROG[id] },
    week, weekTitle, dates: weekDates(week), sessions, check: course.checks[week], hub: HUB_URL,
  });
  await deck.titleSlide();
  await deck.agenda();
  await deck.outcomes(spec.outcomes);
  await deck.roadmap(spec.roadmap);
  for (const part of spec.body) {
    if (part.type === 'divider') { await deck.divider(sessions.find(s => s.n === part.n) || (() => { throw new Error(`No session ${part.n} in ${key}`); })(), part); continue; }
    if (part.type === 'quiz') { await deck.quizSlide(part); continue; }
    if (!deck[part.type]) throw new Error('Unknown slide type ' + part.type);
    await deck[part.type](part);
  }
  await deck.recap(spec.recap);
  await deck.practice(spec.practice);
  await deck.answers();
  await deck.next(spec.next);
  await deck.closing();
  const nice = `Week ${String(week).padStart(2, '0')} - ${NAMES[id]} - ${weekTitle.replace(/[\\/:*?"<>|]/g, '')} (Tier 3).pptx`;
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(HUB, { recursive: true });
  const file = path.join(OUT, nice);
  const n = await deck.save(file);
  if (n < 30) throw new Error(`${key} has only ${n} slides; at least 30 are needed`);
  const hubName = `t3-${id}-w${String(week).padStart(2, '0')}.pptx`;
  fs.copyFileSync(file, path.join(HUB, hubName));
  return { key, course: id, week, title: weekTitle, slides: n, file: path.relative(ROOT, file), href: `files/slides/${hubName}`, sessions: sessions.map(s => s.n) };
}

(async () => {
  const keys = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(CONTENT).filter(f => /-w\d+\.js$/.test(f)).map(f => f.replace(/\.js$/, ''));
  const manPath = path.join(__dirname, 'manifest.json');
  const man = fs.existsSync(manPath) ? JSON.parse(fs.readFileSync(manPath, 'utf8')) : { decks: [] };
  for (const k of keys) {
    const r = await buildOne(k);
    man.decks = man.decks.filter(d => d.key !== k).concat(r);
    console.log(`${k}: ${r.slides} slides -> ${r.file}`);
  }
  man.decks.sort((a, b) => a.week - b.week || Object.keys(ACCENT).indexOf(a.course) - Object.keys(ACCENT).indexOf(b.course));
  fs.writeFileSync(manPath, JSON.stringify(man, null, 1) + '\n');
})().catch(e => { console.error(e.message); process.exit(1); });
