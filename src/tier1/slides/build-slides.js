// Builds the Tier 1 weekly slide decks: one deck per course per week, from src/tier1/slides/content/<course>-w<N>.js.
// The decks use the same slide engine as Tier 3 (src/tier3/slides/engine.js) and follow the Tier 1 plan
// (src/weekly-plan-data.js and src/daily-plan-data.js): lectures L1, L2, ... and, for AI Literacy, sessions S1 to S10.
// Usage: node src/tier1/slides/build-slides.js [course-wN ...]   (default: every content file)
// Needs pptxgenjs, react, react-dom, react-icons and sharp on NODE_PATH, and PPTX_SKILL pointing at the pptx skill
// folder (for scripts/apply_theme.js). Writes "Tier 1 slides/*.pptx" and docs/files/slides/t1-*.pptx, plus
// src/tier1/slides/manifest.json, which build-site.js reads to list the decks in the Training Hub.
const fs = require('fs');
const path = require('path');
const { Deck } = require('../../tier3/slides/engine');
const WEEKLY = require('../../weekly-plan-data');
const DAILY = require('../../daily-plan-data');

const ROOT = path.join(__dirname, '..', '..', '..');
const OUT = path.join(ROOT, 'Tier 1 slides');
const HUB = path.join(ROOT, 'docs', 'files', 'slides');
const CONTENT = path.join(__dirname, 'content');
const HUB_URL = 'evolvian2026.github.io/Chitkara2027/?tier=1';

const ORDER = ['dsa4', 'backend4', 'linux4', 'ml4', 'advdsa6', 'mern6', 'asd6', 'ailit'];
const ACCENT = { dsa4: '4F46E5', backend4: '4D7C0F', linux4: 'C2410C', ml4: 'BE185D', advdsa6: '7C3AED', mern6: '047857', asd6: '0369A1', ailit: 'A21CAF' };
const NAMES = { dsa4: 'Data Structures and Algorithms', backend4: 'Backend Engineering', linux4: 'Linux', ml4: 'Machine Learning', advdsa6: 'Advanced DSA', mern6: 'Advanced Full Stack', asd6: 'Advanced System Design', ailit: 'AI Literacy' };
const SHORT = { dsa4: 'DSA', backend4: 'Backend', linux4: 'Linux', ml4: 'ML', advdsa6: 'Adv DSA', mern6: 'Full Stack', asd6: 'System Design', ailit: 'AI Literacy' };
const PROG = { dsa4: 'CSE and CSE AIML · 4th semester', backend4: 'CSE and CSE AIML · 4th semester', linux4: 'CSE and CSE AIML · 4th semester', ml4: 'CSE AIML · 4th semester', advdsa6: 'CSE · 6th semester', mern6: 'CSE · 6th semester', asd6: 'CSE · 6th semester', ailit: 'All three programs' };

// Monday 18 Jan 2027 is the first day of week 1.
function weekDates(w) {
  const mon = new Date(Date.UTC(2027, 0, 18 + (w - 1) * 7)), sat = new Date(mon.getTime() + 5 * 864e5);
  const f = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  return mon.getUTCMonth() === sat.getUTCMonth() ? `${mon.getUTCDate()}–${f(sat)}` : `${f(mon)} – ${f(sat)}`;
}

// The week's lectures, numbered across the semester as in the Training Hub (L1, L2, ...).
function lecturesFor(id, week) {
  if (id === 'ailit') {
    // numbered in plan order, as the hub lists them; weeks 3 and 4 have two parts each
    // one 2-hour session a week (S1 to S10, as the hub lists them); weeks 3 and 4 teach theirs in two 1-hour parts
    const wk = DAILY.aiLitSessions.filter(s => s.w === week);
    if (wk.length > 1) return wk.map((s, i) => ({ n: i + 1, w: s.w, t: s.topic, cov: s.cov, prac: s.prac, ref: `Session ${s.s2h}` }));
    return wk.map(s => ({ n: Number(s.s2h.slice(1)), w: s.w, t: s.topic, cov: s.cov, prac: s.prac, ref: '' }));
  }
  let n = 0;
  const out = [];
  DAILY.lectures[id].forEach((wk, wi) => wk.forEach((l, j) => { n++; if (wi === week - 1) out.push({ n, t: l[0], cov: l[1], prac: l[2] === '-' ? (week === 1 ? 'Take the diagnostic; course briefing' : 'Timed assessment; no separate practice') : l[2], ref: '' }); }));
  return out;
}

function weekInfo(id, week) {
  if (id === 'ailit') {
    const wk = WEEKLY.aiLit.weeks.find(x => x.w === week);
    if (!wk) throw new Error(`AI Literacy has no session in week ${week}`);
    return wk;
  }
  return [...WEEKLY.courses4, ...WEEKLY.courses6].find(c => c.id === id).weeks[week - 1];
}

async function buildOne(key) {
  const [id, wk] = key.split('-w');
  const week = Number(wk);
  if (!ACCENT[id]) throw new Error('Unknown course ' + id);
  const spec = require(path.join(CONTENT, `${key}.js`));
  const info = weekInfo(id, week);
  const ail = id === 'ailit';
  const sessions = lecturesFor(id, week);
  const weekTitle = spec.weekTitle || info.t;
  const deck = new Deck({
    course: { id, name: NAMES[id], short: SHORT[id], accent: ACCENT[id], programs: PROG[id], hero: id === 'linux4' ? 'linuxRhel' : id },
    week, weekTitle, dates: weekDates(week), sessions, check: info.check, hub: HUB_URL,
    tier: 1, unit: ail ? (sessions.length > 1 ? 'Part' : 'Session') : 'Lecture', abbr: ail ? (sessions.length > 1 ? 'P' : 'S') : 'L',
    hoursEach: ail && sessions.length > 1 ? 1 : 2,
    agendaNote: ail ? (sessions.length > 1 ? `One 2-hour session this week (${sessions[0].ref}), taught in two 1-hour parts.` : 'One 2-hour session this week, hands-on with your own project.') : `Every lecture is 2 hours: about 40 minutes of teaching, then guided practice.`,
    closingText: `These slides follow the Tier 1 plan in the Training Hub: ${NAMES[id]}, week ${week}. The daily ${ail ? 'session' : 'lecture'} plan there has every topic, practice task and stretch task.`,
  });
  await deck.titleSlide();
  await deck.agenda();
  await deck.outcomes(spec.outcomes);
  await deck.roadmap(spec.roadmap);
  for (const part of spec.body) {
    if (part.type === 'divider') { await deck.divider(sessions.find(s => s.n === part.n) || (() => { throw new Error(`No lecture ${part.n} in ${key}`); })(), part); continue; }
    if (part.type === 'quiz') { await deck.quizSlide(part); continue; }
    if (!deck[part.type]) throw new Error('Unknown slide type ' + part.type);
    await deck[part.type](part);
  }
  await deck.recap(spec.recap);
  await deck.practice(spec.practice);
  await deck.answers();
  await deck.next(spec.next);
  await deck.closing();
  const nice = `Week ${String(week).padStart(2, '0')} - ${NAMES[id]} - ${weekTitle.replace(/[\\/:*?"<>|]/g, '')} (Tier 1).pptx`;
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(HUB, { recursive: true });
  const file = path.join(OUT, nice);
  const n = await deck.save(file);
  if (n < 30) throw new Error(`${key} has only ${n} slides; at least 30 are needed`);
  const hubName = `t1-${id}-w${String(week).padStart(2, '0')}.pptx`;
  fs.copyFileSync(file, path.join(HUB, hubName));
  return { key, course: id, week, title: weekTitle, slides: n, file: path.relative(ROOT, file), href: `files/slides/${hubName}`, sessions: sessions.map(s => s.n), ...(ail ? { cover: `session ${sessions[0].ref ? sessions[0].ref.replace('Session ', '') : 'S' + sessions[0].n}` } : {}) };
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
  man.decks.sort((a, b) => a.week - b.week || ORDER.indexOf(a.course) - ORDER.indexOf(b.course));
  fs.writeFileSync(manPath, JSON.stringify(man, null, 1) + '\n');
})().catch(e => { console.error(e.message); process.exit(1); });
