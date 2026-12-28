// Builds the data bundles for the Training Hub web app (published from docs/ by GitHub Pages).
// It reads the same data modules as the PDFs and workbooks, so the site always matches them.
// Two tiers: Tier 1 (src/*-data.js -> docs/data/plan.js) and the easier Tier 2 (src/tier2/*-data.js -> docs/data/plan-tier2.js).
// Usage: node src/build-site.js
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');
fs.mkdirSync(path.join(DOCS, 'data'), { recursive: true });
fs.mkdirSync(path.join(DOCS, 'files'), { recursive: true });

function buildPlan({ weekly, daily, capCourses, docs, tier }) {
  const short = { dsa4: 'DSA', backend4: 'Backend', linux4: 'Linux', ml4: 'ML', advdsa6: 'Adv DSA', mern6: 'Full Stack', asd6: 'System Design', ailit: 'AI Literacy' };
  const capByCourse = Object.fromEntries(capCourses.map(c => [c.id, c]));
  const allCourses = [...weekly.courses4, ...weekly.courses6];

  const courses = allCourses.map(c => {
    const weeks = daily.lectures[c.id];
    const stretch = daily.stretch[c.id];
    let n = 0;
    const lectures = weeks.flatMap((wk, wi) => wk.map((l, j) => ({
      n: ++n, w: wi + 1, d: j + 1, t: l[0], cov: l[1], prac: l[2], ...(stretch ? { str: stretch[wi][j] } : {}),
    })));
    const cap = capByCourse[c.id];
    return {
      id: c.id, short: short[c.id], name: c.name, programs: c.programs, outcome: c.outcome, rhythm: c.rhythm,
      weeks: c.weeks, perWeek: (() => { const z = weeks.map(w => w.length); const lo = Math.min(...z), hi = Math.max(...z); return lo === hi ? lo : `${lo}–${hi}`; })(), lectures,
      capstone: cap && {
        code: cap.code, team: cap.team, stack: cap.stack, min: cap.min, groups: cap.groups,
        projects: cap.projects.map((p, i) => ({ id: `${cap.code}-${String(i + 1).padStart(2, '0')}`, ...p })),
      },
    };
  });

  const ai = weekly.aiLit;
  courses.push({
    id: 'ailit', short: short.ailit, name: ai.name, programs: ai.programs, outcome: ai.outcome, rhythm: ai.rhythm,
    weeks: ai.weeks, perWeek: 1,
    lectures: daily.aiLitSessions.map((s, i) => ({ n: i + 1, w: s.w, d: 1, t: s.topic, cov: s.cov, prac: s.prac, s2h: s.s2h })),
  });

  const programs = weekly.programs.map(p => ({
    id: p.id, name: p.name, lecture: p.lecture, perWeek: p.perWeek, total: p.total, phases: p.phases,
    checks: p.checks, courses: [...p.courses.map(c => c.id), 'ailit'],
  }));

  const files = docs.map(([src, dst, title, desc, group, key]) => {
    const from = path.join(ROOT, src);
    fs.copyFileSync(from, path.join(DOCS, 'files', dst));
    // ?v=<content hash> makes browsers fetch a file again as soon as it changes.
    return { href: `files/${dst}?v=${hashOf(from)}`, title, desc, group, size: fs.statSync(from).size, type: dst.split('.').pop().toUpperCase(), ...(key ? { key } : {}) };
  });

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
const hashOf = file => require('crypto').createHash('sha1').update(fs.readFileSync(file)).digest('hex').slice(0, 10);

const header = '// Generated by src/build-site.js from the plan data modules. Do not edit by hand.\n';
const PLAN = buildPlan({ weekly: require('./weekly-plan-data'), daily: require('./daily-plan-data'), capCourses: require('./capstone-data').courses, docs: docs1 });
fs.writeFileSync(path.join(DOCS, 'data', 'plan.js'), header + 'window.PLAN = ' + JSON.stringify(PLAN) + ';\n');
const PLAN2 = buildPlan({ weekly: require('./tier2/weekly-plan-data'), daily: require('./tier2/daily-plan-data'), capCourses: require('./tier2/capstone-data').courses, docs: docs2, tier: 2 });
fs.writeFileSync(path.join(DOCS, 'data', 'plan-tier2.js'), header + 'window.PLAN = ' + JSON.stringify(PLAN2) + ';\n');
fs.writeFileSync(path.join(DOCS, '.nojekyll'), '');

// Version the page's own assets too, so a returning visitor never mixes old and new files.
const indexPath = path.join(DOCS, 'index.html');
let index = fs.readFileSync(indexPath, 'utf8');
for (const asset of ['assets/styles.css', 'data/plan.js', 'data/plan-tier2.js', 'assets/app.js']) {
  const re = new RegExp(`(["'])${asset.replace('.', '\\.')}(\\?v=[0-9a-f]+)?\\1`, 'g');
  index = index.replace(re, `$1${asset}?v=${hashOf(path.join(DOCS, asset))}$1`);
}
fs.writeFileSync(indexPath, index);
for (const [f, pl] of [['plan.js', PLAN], ['plan-tier2.js', PLAN2]]) {
  const lect = pl.courses.reduce((s, c) => s + c.lectures.length, 0);
  console.log(`Wrote docs/data/${f}: ${pl.programs.length} programs, ${pl.courses.length} courses, ${lect} lectures/sessions, ${pl.files.length} files`);
}
