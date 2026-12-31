// Tier 3 plan: the university's own course handouts (CHOs) for January–May 2027, made deliverable as a 16-week plan of
// 2-hour sessions. Content follows each handout; the only changes are reordering within a sessional-test window where a
// topic was out of order, and expanded subtopics. Every change is listed in each course file's `changes`.
// Source course files: ./courses/*.js. This module checks them and derives the weekly and daily views.

const dsa4 = require('./courses/dsa4');
const linux4 = require('./courses/linux4');
const ml4 = require('./courses/ml4');
const advdsa6 = require('./courses/advdsa6');
const mern6 = require('./courses/mern6');
const asd6 = require('./courses/asd6');

const ALL = [dsa4, linux4, ml4, advdsa6, mern6, asd6];
const sum = a => a.reduce((x, y) => x + y, 0);

for (const c of ALL) {
  if (c.perWeek.length !== 16 || c.weekTitles.length !== 16) throw new Error(`${c.id}: needs 16 weeks`);
  if (sum(c.perWeek) !== c.sessions.length) throw new Error(`${c.id}: perWeek adds to ${sum(c.perWeek)}, sessions ${c.sessions.length}`);
  if (c.perWeek.some(n => n < 1)) throw new Error(`${c.id}: every week needs a session`);
  c.sessions.forEach((s, i) => { if (s.length !== 4 || s.some(x => !x)) throw new Error(`${c.id}: session ${i + 1} is incomplete`); });
}

// Split each course's sessions into weeks.
for (const c of ALL) {
  let k = 0;
  c.byWeek = c.perWeek.map(n => c.sessions.slice(k, (k += n)));
  c.hours = c.sessions.length * 2;
  const lo = Math.min(...c.perWeek), hi = Math.max(...c.perWeek);
  c.perWeekText = lo === hi ? String(lo) : `${lo}–${hi}`;
  c.weeks = c.byWeek.map((list, i) => ({
    t: c.weekTitles[i],
    topics: list.map(s => s[0]).join('; ') + '.',
    practice: list.map(s => s[2]).join(' '),
    check: c.checks[i + 1] || 'Lab work signed off',
    refs: list.map(s => s[3]).join(', '),
  }));
}

function program(id, name, courses, phases) {
  const perWeek = Array.from({ length: 16 }, (_, w) => sum(courses.map(c => c.perWeek[w])));
  const lo = Math.min(...perWeek), hi = Math.max(...perWeek);
  const hours = sum(courses.map(c => c.hours));
  return {
    id, name, lecture: '2-hour sessions',
    perWeek: `${lo === hi ? lo : `${lo}–${hi}`} sessions a week, ${lo * 2}${lo === hi ? '' : `–${hi * 2}`} h`,
    total: `${hours} h, as the university handouts set`,
    hours, weekly: perWeek,
    courses, cols: courses.map(c => `${c.short} (${c.perWeekText})`),
    phases,
    checks: Array.from({ length: 16 }, (_, w) => {
      const items = courses.filter(c => c.checks[w + 1]).map(c => `${c.short}: ${c.checks[w + 1]}`);
      return items.length ? items.join('; ') : 'Lab work signed off';
    }),
  };
}

const PHASES = ['Start-up', 'Core syllabus', 'Completion and evaluation'];
const programs = [
  program('cse4', 'CSE 4th semester', [dsa4, linux4], PHASES),
  program('aiml4', 'CSE AIML 4th semester', [dsa4, linux4, ml4], PHASES),
  program('cse6', 'CSE 6th semester', [advdsa6, mern6, asd6], PHASES),
];

// Views in the shape the site builder reads (see src/build-site.js).
const weekly = { programs, aiLit: null, courses4: [dsa4, linux4, ml4], courses6: [advdsa6, mern6, asd6] };
const daily = {
  lectures: Object.fromEntries(ALL.map(c => [c.id, c.byWeek.map(list => list.map(s => [s[0], s[1], s[2]]))])),
  refs: Object.fromEntries(ALL.map(c => [c.id, c.byWeek.map(list => list.map(s => s[3]))])),
  aiLitSessions: [],
  stretch: {},
};

module.exports = { ALL, programs, weekly, daily, courses4: weekly.courses4, courses6: weekly.courses6 };
