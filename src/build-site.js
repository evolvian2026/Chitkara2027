// Builds the data bundles for the Training Hub web app (published from docs/ by GitHub Pages).
// It reads the same data modules as the PDFs and workbooks, so the site always matches them.
// Three tiers: Tier 1 (src/*-data.js -> docs/data/plan.js), the easier Tier 2 (src/tier2/*-data.js -> docs/data/plan-tier2.js)
// and Tier 3, built from the university's course handouts (src/tier3/plan-data.js -> docs/data/plan-tier3.js).
// Usage: node src/build-site.js
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');
fs.mkdirSync(path.join(DOCS, 'data'), { recursive: true });
fs.mkdirSync(path.join(DOCS, 'files'), { recursive: true });

function buildPlan({ weekly, daily, capCourses, docs, tier, slides, notes }) {
  const short = { dsa4: 'DSA', backend4: 'Backend', linux4: 'Linux', ml4: 'ML', advdsa6: 'Adv DSA', mern6: 'Full Stack', asd6: 'System Design', ailit: 'AI Literacy' };
  const capByCourse = Object.fromEntries(capCourses.map(c => [c.id, c]));
  const allCourses = [...weekly.courses4, ...weekly.courses6];

  const courses = allCourses.map(c => {
    const weeks = daily.lectures[c.id];
    const stretch = daily.stretch[c.id];
    const refs = daily.refs && daily.refs[c.id]; // Tier 3: the handout lecture and lab each session comes from
    let n = 0;
    const lectures = weeks.flatMap((wk, wi) => wk.map((l, j) => ({
      n: ++n, w: wi + 1, d: j + 1, t: l[0], cov: l[1], prac: l[2], ...(stretch ? { str: stretch[wi][j] } : {}), ...(refs ? { ref: refs[wi][j] } : {}),
    })));
    const cap = capByCourse[c.id];
    return {
      id: c.id, short: short[c.id], name: c.name, programs: c.programs, outcome: c.outcome, rhythm: c.rhythm,
      weeks: c.weeks, perWeek: (() => { const z = weeks.map(w => w.length); const lo = Math.min(...z), hi = Math.max(...z); return lo === hi ? lo : `${lo}–${hi}`; })(), lectures,
      capstone: cap && {
        code: cap.code, team: cap.team, stack: cap.stack, min: cap.min, groups: cap.groups,
        projects: cap.projects.map((p, i) => ({ id: `${cap.code}-${String(i + 1).padStart(2, '0')}`, ...p })),
      },
      ...(c.handouts ? { handouts: c.handouts, changes: c.changes, hours: c.hours } : {}),
    };
  });

  const ai = weekly.aiLit; // Tier 3 has no AI Literacy module
  if (ai) courses.push({
    id: 'ailit', short: short.ailit, name: ai.name, programs: ai.programs, outcome: ai.outcome, rhythm: ai.rhythm,
    weeks: ai.weeks, perWeek: 1,
    lectures: daily.aiLitSessions.map((s, i) => ({ n: i + 1, w: s.w, d: 1, t: s.topic, cov: s.cov, prac: s.prac, s2h: s.s2h })),
  });

  const programs = weekly.programs.map(p => ({
    id: p.id, name: p.name, lecture: p.lecture, perWeek: p.perWeek, total: p.total, phases: p.phases,
    checks: p.checks, courses: [...p.courses.map(c => c.id), ...(ai ? ['ailit'] : [])], ...(p.hours && !ai ? { hours: p.hours } : {}),
  }));

  const files = docs.map(([src, dst, title, desc, group, key]) => {
    const from = path.join(ROOT, src);
    fs.copyFileSync(from, path.join(DOCS, 'files', dst));
    // ?v=<content hash> makes browsers fetch a file again as soon as it changes.
    return { href: `files/${dst}?v=${hashOf(from)}`, title, desc, group, size: fs.statSync(from).size, type: dst.split('.').pop().toUpperCase(), ...(key ? { key } : {}) };
  });

  // Weekly slide decks (src/tier1/slides/, src/tier3/slides/): a "Slides" button on each week and a Documents group.
  if (slides) {
    const order = courses.map(c => c.id);
    const decks = slides.decks.slice().sort((x, y) => order.indexOf(x.course) - order.indexOf(y.course) || x.week - y.week);
    for (const d of decks) {
      const from = path.join(DOCS, d.href);
      if (!fs.existsSync(from)) throw new Error(`Missing slide deck ${d.href}; run src/tier${tier || 1}/slides/build-slides.js`);
      const href = `${d.href}?v=${hashOf(from)}`, size = fs.statSync(from).size;
      const c = courses.find(x => x.id === d.course);
      (c.slides = c.slides || []).push({ w: d.week, t: d.title, n: d.slides, href, size });
      files.push({ href, title: `${c.short} · Week ${d.week}: ${d.title}`, desc: `${d.slides} slides for ${d.cover || `${tier === 3 ? 'sessions' : 'lectures'} ${d.sessions.join(', ')}`}.`, group: 'Weekly slides', size, type: 'PPTX' });
    }
  }

  // Tier 3 course notes (src/tier3/notes/): one PDF per course, on the course page and in the Documents group.
  if (notes) {
    fs.mkdirSync(path.join(DOCS, 'files', 'notes'), { recursive: true });
    for (const c of courses) {
      if (!notes[c.id]) continue;
      const from = path.join(ROOT, 'Tier 3 notes', `${notes[c.id]} - Course notes (Tier 3).pdf`);
      if (!fs.existsSync(from)) throw new Error(`Missing course notes for ${c.id}; run src/tier3/notes/build-notes.js`);
      const dst = `notes/${c.id}-course-notes.pdf`;
      fs.copyFileSync(from, path.join(DOCS, 'files', dst));
      const pages = (fs.readFileSync(from, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
      const href = `files/${dst}?v=${hashOf(from)}`, size = fs.statSync(from).size;
      c.notes = { href, size, pages };
      files.push({ href, title: `${c.short} · Course notes`, desc: `All 16 weeks in ${pages} pages: concepts, diagrams, code, labs, self-check questions and a revision sheet.`, group: 'Course notes', size, type: 'PDF' });
    }
  }

  return { built: new Date().toISOString().slice(0, 10), ...(tier ? { tier } : {}), programs, courses, files };
}

// Downloadable documents: copied next to the site so links keep working whatever the branch is called.
const docs1 = [
  ['Chitkara weekly execution plan Jan-May 2027.pdf', 'weekly-execution-plan.pdf', 'Weekly execution plan', 'One page per course: 16 weeks of topics, practice and checks.', 'Plans'],
  ['Chitkara daily lecture plan Jan-May 2027.pdf', 'daily-lecture-plan.pdf', 'Daily lecture plan', 'Every 2-hour lecture of every course, with optional stretch tasks.', 'Plans'],
  ['Chitkara detailed daily lecture plan Jan-May 2027.xlsx', 'detailed-daily-lecture-plan.xlsx', 'Detailed daily lecture plan (Excel)', 'Lecture flow minute by minute, status tracking and progress dashboard.', 'Plans'],
  ['Chitkara capstone project catalogue 2027.pdf', 'capstone-catalogue.pdf', 'Capstone project catalogue', '25 projects per course with business value and concept coverage.', 'Capstones'],
  ['Chitkara capstone project tracker 2027.xlsx', 'capstone-tracker.xlsx', 'Capstone allocation tracker (Excel)', 'Allocate projects to teams; track milestones and scores.', 'Capstones'],
  ['RHCSA Linux certification guide and strategy.pdf', 'rhcsa-guide.pdf', 'RHCSA (EX200) guide', 'Objective map, opt-in track, mocks and readiness gate.', 'Certifications'],
  ['Chitkara technical training placement alignment review.pdf', 'placement-alignment-review.pdf', 'Placement alignment review', 'How each course maps to placement outcomes and recommended add-ons.', 'Strategy'],
];
// Tier 2 documents: the last field is the Tier 1 file name the web app looks the document up by.
const docs2 = [
  ['Chitkara weekly execution plan Jan-May 2027 (Tier 2).pdf', 'weekly-execution-plan-tier2.pdf', 'Weekly execution plan (Tier 2)', 'One page per course: 16 weeks of topics, practice and checks.', 'Plans', 'weekly-execution-plan.pdf'],
  ['Chitkara daily lecture plan Jan-May 2027 (Tier 2).pdf', 'daily-lecture-plan-tier2.pdf', 'Daily lecture plan (Tier 2)', 'Every 2-hour lecture of every course, with optional stretch tasks.', 'Plans', 'daily-lecture-plan.pdf'],
  ['Chitkara detailed daily lecture plan Jan-May 2027 (Tier 2).xlsx', 'detailed-daily-lecture-plan-tier2.xlsx', 'Detailed daily lecture plan (Tier 2, Excel)', 'Lecture flow minute by minute, status tracking and progress dashboard.', 'Plans', 'detailed-daily-lecture-plan.xlsx'],
  ['Chitkara capstone project catalogue 2027 (Tier 2).pdf', 'capstone-catalogue-tier2.pdf', 'Capstone project catalogue (Tier 2)', '25 guided projects per course at foundation and intermediate level.', 'Capstones', 'capstone-catalogue.pdf'],
  ['Chitkara capstone project tracker 2027 (Tier 2).xlsx', 'capstone-tracker-tier2.xlsx', 'Capstone allocation tracker (Tier 2, Excel)', 'Allocate projects to teams; track milestones and scores.', 'Capstones', 'capstone-tracker.xlsx'],
  ['Linux Essentials certification guide and strategy (Tier 2).pdf', 'linux-essentials-guide-tier2.pdf', 'Linux Essentials (010-200) guide (Tier 2)', 'Topic map, practice tests, readiness gate and the upgrade path to RHCSA.', 'Certifications', 'linux-essentials-guide.pdf'],
  ['Chitkara technical training placement alignment review (Tier 2).pdf', 'placement-alignment-review-tier2.pdf', 'Placement alignment review (Tier 2)', 'How the Tier 2 plan maps to mass-recruiter and service-company hiring.', 'Strategy', 'placement-alignment-review.pdf'],
];
// Shown in both tiers: compares the two plans.
const cmp = ['Chitkara Tier 1 vs Tier 2 comparison 2027.pdf', 'tier-comparison.pdf', 'Tier 1 vs Tier 2 comparison', 'What changes between the two plans and what stays the same, course by course.', 'Strategy'];
docs1.push(cmp); docs2.push([...cmp, 'tier-comparison.pdf']);
// Tier 3 documents, built from the university's course handouts (src/tier3/).
const docs3 = [
  ['Chitkara weekly execution plan Jan-May 2027 (Tier 3).pdf', 'weekly-execution-plan-tier3.pdf', 'Weekly execution plan (Tier 3)', 'Program grids and one plan per course, with the handout lecture and lab for every week.', 'Plans', 'weekly-execution-plan.pdf'],
  ['Chitkara daily lecture plan Jan-May 2027 (Tier 3).pdf', 'daily-lecture-plan-tier3.pdf', 'Daily session plan (Tier 3)', 'Every 2-hour session of every course, mapped to the handout lecture and lab.', 'Plans', 'daily-lecture-plan.pdf'],
  ['Chitkara detailed daily lecture plan Jan-May 2027 (Tier 3).xlsx', 'detailed-daily-lecture-plan-tier3.xlsx', 'Detailed session plan (Tier 3, Excel)', 'Every session with handout refs, status tracking, a dashboard and the list of changes.', 'Plans', 'detailed-daily-lecture-plan.xlsx'],
  ['Chitkara handout alignment report 2027 (Tier 3).pdf', 'handout-alignment-report-tier3.pdf', 'Handout alignment report (Tier 3)', 'How each university handout became the plan: hours, test windows, reorders and expansions.', 'Plans'],
  ['Chitkara capstone project catalogue 2027 (Tier 3).pdf', 'capstone-catalogue-tier3.pdf', 'Capstone project catalogue (Tier 3)', '20 projects per course, built around each handout’s project component.', 'Capstones', 'capstone-catalogue.pdf'],
  ['Chitkara capstone project tracker 2027 (Tier 3).xlsx', 'capstone-tracker-tier3.xlsx', 'Capstone allocation tracker (Tier 3, Excel)', 'Allocate projects to teams; track milestones and scores.', 'Capstones', 'capstone-tracker.xlsx'],
];
const hashOf = file => require('crypto').createHash('sha1').update(fs.readFileSync(file)).digest('hex').slice(0, 10);

const header = '// Generated by src/build-site.js from the plan data modules. Do not edit by hand.\n';
const PLAN = buildPlan({ weekly: require('./weekly-plan-data'), daily: require('./daily-plan-data'), capCourses: require('./capstone-data').courses, docs: docs1, slides: require('./tier1/slides/manifest.json') });
fs.writeFileSync(path.join(DOCS, 'data', 'plan.js'), header + 'window.PLAN = ' + JSON.stringify(PLAN) + ';\n');
const PLAN2 = buildPlan({ weekly: require('./tier2/weekly-plan-data'), daily: require('./tier2/daily-plan-data'), capCourses: require('./tier2/capstone-data').courses, docs: docs2, tier: 2 });
fs.writeFileSync(path.join(DOCS, 'data', 'plan-tier2.js'), header + 'window.PLAN = ' + JSON.stringify(PLAN2) + ';\n');
const T3 = require('./tier3/plan-data');
const PLAN3 = buildPlan({ weekly: T3.weekly, daily: T3.daily, capCourses: require('./tier3/capstone-data').courses, docs: docs3, tier: 3, slides: require('./tier3/slides/manifest.json'),
  notes: { dsa4: 'Data Structures', linux4: 'Linux Administration', ml4: 'Machine Learning', advdsa6: 'Advanced Data Structures', mern6: 'Full Stack Engineering', asd6: 'Advanced System Design' } });
fs.writeFileSync(path.join(DOCS, 'data', 'plan-tier3.js'), header + 'window.PLAN = ' + JSON.stringify(PLAN3) + ';\n');
fs.writeFileSync(path.join(DOCS, '.nojekyll'), '');

// Version the page's own assets too, so a returning visitor never mixes old and new files.
const indexPath = path.join(DOCS, 'index.html');
let index = fs.readFileSync(indexPath, 'utf8');
for (const asset of ['assets/styles.css', 'data/plan.js', 'data/plan-tier2.js', 'data/plan-tier3.js', 'assets/app.js']) {
  const re = new RegExp(`(["'])${asset.replace('.', '\\.')}(\\?v=[0-9a-f]+)?\\1`, 'g');
  index = index.replace(re, `$1${asset}?v=${hashOf(path.join(DOCS, asset))}$1`);
}
fs.writeFileSync(indexPath, index);
for (const [f, pl] of [['plan.js', PLAN], ['plan-tier2.js', PLAN2], ['plan-tier3.js', PLAN3]]) {
  const lect = pl.courses.reduce((s, c) => s + c.lectures.length, 0);
  console.log(`Wrote docs/data/${f}: ${pl.programs.length} programs, ${pl.courses.length} courses, ${lect} lectures/sessions, ${pl.files.length} files`);
}
