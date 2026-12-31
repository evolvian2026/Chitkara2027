// Tier 1 · Advanced Full Stack (6th semester), week 1: Diagnostic; capstone kick-off. Lectures 1–3.
module.exports = {
  weekTitle: 'Diagnostic and capstone kick-off',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Take the diagnostic and know how the course, milestones and capstone are assessed.' },
    { icon: 'LuUsers', t: 'Form a capstone team of 3 to 4 and agree roles and ways of working.' },
    { icon: 'LuLightbulb', t: 'Choose a capstone problem that is real, small enough and shows full-stack skill.' },
    { icon: 'LuListChecks', t: 'Write user stories with acceptance criteria and pick a first release.' },
    { icon: 'LuBlocks', t: 'Explain how React, Next.js, Express and the databases fit together, and draft the proposal.' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'This week', t: 'Capstone kick-off', s: 'Teams, problem, user stories, architecture.' },
    { icon: 'LuFileCode', k: 'Week 2', t: 'TypeScript', s: 'Types, generics, and a typed repository.' },
    { icon: 'LuAtom', k: 'Week 3', t: 'React, advanced', s: 'Hooks, patterns, state management.' },
    { icon: 'LuRocket', k: 'Weeks 4–16', t: 'Build to demo day', s: 'Next.js, auth, testing, performance, AWS, demo.' },
  ],
  body: [
    // ---------------- Lecture 1 ----------------
    { type: 'divider', n: 1, icon: 'LuClipboardCheck', topics: ['The diagnostic', 'How the course runs', 'Capstone rules', 'Milestones and grading'] },
    {
      type: 'table', title: 'The diagnostic and how it is used',
      head: ['Part', 'What it checks', 'Why it matters'],
      widths: [0.22, 0.44, 0.34],
      rows: [
        ['JavaScript', 'Closures, promises, array methods, modules', 'The base for TypeScript next week'],
        ['React', 'Components, props, state, effects', 'Week 3 builds straight on it'],
        ['Backend', 'REST routes, status codes, a database query', 'Where your API work starts'],
        ['Tooling', 'Git branches, npm scripts, the terminal', 'Teams of four need clean Git'],
      ],
      note: 'Not graded for marks. Results help balance skills across capstone teams.',
    },
    {
      type: 'concept', title: 'One capstone, the whole semester',
      lead: 'Every topic you learn goes straight into a product your team builds and deploys.',
      bullets: [
        '**Teams of 3 to 4**, the same team all semester.',
        '**One repository**, reviewed pull requests, a deployed app.',
        '**Two milestones** (weeks 8 and 12), then demo day in week 15.',
        'A portfolio write-up in week 16 that you can show recruiters.',
      ],
      visual: { kind: 'flow', vertical: true, steps: [
        { t: 'Weeks 1–3', s: 'idea, stories, typed repo', tone: 'soft' },
        { t: 'Weeks 4–8', s: 'core features → milestone 1' },
        { t: 'Weeks 9–12', s: 'tests, speed, integrations → milestone 2' },
        { t: 'Weeks 13–16', s: 'hardening, demo day, portfolio', tone: 'acc' },
      ] },
    },
    {
      type: 'cards', title: 'Capstone rules',
      cards: [
        { icon: 'LuGitPullRequest', head: 'Pull requests only', text: 'No pushing to main. Every change is reviewed by a teammate.' },
        { icon: 'LuUserCheck', head: 'Everyone codes', text: 'Each member owns features on both the front end and the back end.', tone: 'sky' },
        { icon: 'LuShieldCheck', head: 'No secrets in Git', text: 'Keys go in environment variables. A leaked key fails the review.', tone: 'bad' },
        { icon: 'LuCloud', head: 'Always deployable', text: 'main must build and deploy at every milestone.', tone: 'good' },
      ],
    },
    {
      type: 'table', title: 'What each checkpoint looks for',
      head: ['Checkpoint', 'Week', 'Evidence'],
      widths: [0.3, 0.14, 0.56],
      firstBold: true,
      rows: [
        ['Capstone idea approved', '1', 'Problem statement, users, user stories, rough architecture'],
        ['Repository reviewed', '2', 'TypeScript, linting, formatting, CI running on pull requests'],
        ['Milestone 1', '8', 'Core flows working end to end with real data'],
        ['Milestone 2', '12', 'Tests, performance work and one integration'],
        ['Demo day', '15', 'Live demo, architecture talk, questions from the panel'],
      ],
    },
    // ---------------- Lecture 2 ----------------
    { type: 'divider', n: 2, icon: 'LuUsers', topics: ['Forming a team', 'Choosing a problem', 'User stories', 'Planning the first release'] },
    {
      type: 'steps', title: 'Form a team that works',
      steps: [
        { icon: 'LuUsers', head: 'Mix skills', text: 'Balance front-end, back-end and design strengths across the team.' },
        { icon: 'LuCalendarClock', head: 'Agree a rhythm', text: 'A short stand-up twice a week; one shared task board.' },
        { icon: 'LuMessagesSquare', head: 'One channel', text: 'Decisions written down where everyone can see them.' },
        { icon: 'LuHandshake', head: 'Team agreement', text: 'Review within 24 hours; raise blockers early; share the demo.' },
      ],
    },
    {
      type: 'compare', title: 'A good capstone problem, and a weak one', vs: true,
      cols: [
        { head: 'Strong', icon: 'LuThumbsUp', tone: 'good', items: ['A real user you can describe and talk to', 'Needs accounts, data and some real-time or integration', 'A first release fits in 6 weeks', 'Example: hostel maintenance requests with status updates'] },
        { head: 'Weak', icon: 'LuThumbsDown', tone: 'bad', items: ['“A social network for everyone”', 'Only static pages, or only a clone of a tutorial', 'Depends on data you cannot get', 'So big that nothing works at milestone 1'] },
      ],
      verdict: 'Small, real and finished beats big, vague and half-built.',
    },
    {
      type: 'keyidea', icon: 'LuListChecks', title: 'Key idea',
      statement: 'A user story describes what a person wants to do and why, in their words. It is a promise to talk, not a full specification.',
      sub: 'As a <role>, I want <goal>, so that <benefit>. Then add acceptance criteria you can test.',
    },
    {
      type: 'table', title: 'User stories for a hostel maintenance app',
      head: ['As a…', 'I want to…', 'So that…', 'Done when…'],
      widths: [0.16, 0.3, 0.26, 0.28],
      rows: [
        ['Resident', 'report a problem with a photo', 'it gets fixed without a visit to the office', 'Request saved with room, photo and category'],
        ['Warden', 'see open requests by block', 'I can assign staff quickly', 'List filters by block and status'],
        ['Technician', 'mark a job as done', 'the resident knows it is fixed', 'Status changes and the resident is notified'],
        ['Resident', 'track my request', 'I stop asking for updates', 'Status history shown with times'],
      ],
      note: 'An example problem for illustration; your team chooses its own.',
    },
    {
      type: 'diagram', title: 'From stories to a first release',
      visual: { kind: 'boxes', nodes: [
        { id: 'm', x: 0, y: 0, w: 46, h: 28, t: 'Must have', s: 'report, list, update status', tone: 'acc' },
        { id: 's', x: 54, y: 0, w: 46, h: 28, t: 'Should have', s: 'photos, notifications', tone: 'soft' },
        { id: 'c', x: 0, y: 52, w: 46, h: 28, t: 'Could have', s: 'analytics, ratings' },
        { id: 'w', x: 54, y: 52, w: 46, h: 28, t: 'Won’t have now', s: 'payments, mobile app', tone: 'bad' },
      ], caption: 'MoSCoW: only the must-haves go into milestone 1.' },
      side: { head: 'How to slice', items: ['Pick the one flow that proves the idea.', 'Make it work end to end, ugly is fine.', 'Add should-haves only after that works.', 'Write won’t-haves down so scope stays fixed.'] },
    },
    {
      type: 'mistakes', title: 'Kick-off mistakes',
      items: [
        { bad: 'Choosing an idea in five minutes because the deadline is close.', fix: 'Write three ideas, test each against the strong-problem list.' },
        { bad: 'Splitting the team into “front-end people” and “back-end people”.', fix: 'Each person owns whole features, top to bottom.' },
        { bad: 'Stories like “build the database”.', fix: 'Write what a user does: “As a warden, I want to…”.' },
        { bad: 'Planning twenty features for milestone 1.', fix: 'Must-haves only; the rest waits.' },
      ],
    },
    {
      type: 'diagram', title: 'How a team of four shares one repository',
      visual: { kind: 'flow', steps: [
        { t: 'Issue', s: 'one story on the board', tone: 'soft' },
        { t: 'Branch', s: 'git switch -c feat/report' },
        { t: 'Pull request', s: 'git push; CI runs; review' },
        { t: 'Merge to main', s: 'after approval; deploys', tone: 'acc' },
      ] },
      side: { head: 'Team rules', items: ['main is protected: no direct pushes.', 'Small pull requests: under 300 lines.', 'Link each pull request to its story.', 'Review within 24 hours.'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Which is a well-formed user story?', options: ['Create the users table', 'As a resident, I want to track my request, so that I stop chasing the office', 'Add a React component for requests', 'Use MongoDB'], answer: 1, why: 'It names a role, a goal and a benefit, in the user’s terms.' },
        { q: 'What belongs in milestone 1?', options: ['All features, roughly', 'Only must-have flows, working end to end', 'Only the UI design', 'Only the database schema'], answer: 1, why: 'One complete, working slice beats many half-built parts.' },
      ],
    },
    // ---------------- Lecture 3 ----------------
    { type: 'divider', n: 3, icon: 'LuBlocks', topics: ['The parts of a full-stack app', 'Where Next.js fits', 'SQL or document database', 'JavaScript refresher and the proposal'] },
    {
      type: 'diagram', title: 'The architecture you will build',
      visual: { kind: 'boxes', nodes: [
        { id: 'b', x: 0, y: 32, w: 20, h: 36, t: 'Browser', s: 'React UI', icon: 'LuMonitor' },
        { id: 'n', x: 27, y: 32, w: 22, h: 36, t: 'Next.js', s: 'pages, server rendering', tone: 'acc' },
        { id: 'a', x: 56, y: 32, w: 20, h: 36, t: 'Express API', s: 'REST, auth, rules', icon: 'LuServer' },
        { id: 'p', x: 82, y: 6, w: 18, h: 32, t: 'PostgreSQL', s: 'relations', shape: 'cyl' },
        { id: 'm', x: 82, y: 62, w: 18, h: 32, t: 'MongoDB', s: 'documents', shape: 'cyl' },
      ], edges: [
        { a: 'b', b: 'n', t: 'HTTP' }, { a: 'n', b: 'a', t: 'fetch' }, { a: 'a', b: 'p' }, { a: 'a', b: 'm' },
      ], caption: 'Most teams use one database; the course shows when each fits.' },
      side: { head: 'Who does what', items: ['React draws the screens and handles clicks.', 'Next.js adds routing and server rendering.', 'Express owns the API and the business rules.', 'The database keeps the data safe.'] },
    },
    {
      type: 'cards', title: 'Four layers, four jobs',
      cards: [
        { icon: 'LuAtom', head: 'React', text: 'Components, state and events in the browser. Week 3 goes deep.' },
        { icon: 'LuLayoutTemplate', head: 'Next.js', text: 'File-based routes, server components, fast first load. Week 5.', tone: 'sky' },
        { icon: 'LuServer', head: 'Express', text: 'Routes, validation, auth and errors in one Node service. Week 6.', tone: 'good' },
        { icon: 'LuDatabase', head: 'Database', text: 'PostgreSQL with an ORM, or MongoDB. Chosen by your data shape.', tone: 'warn' },
      ],
    },
    {
      type: 'compare', title: 'PostgreSQL or MongoDB for your capstone?', vs: true,
      cols: [
        { head: 'PostgreSQL', icon: 'LuTable', tone: 'acc', items: ['Clear relations: users, rooms, requests', 'Joins and constraints keep data consistent', 'Transactions for money or stock', 'Schema changes need migrations'] },
        { head: 'MongoDB', icon: 'LuFileJson', tone: 'good', items: ['Data that varies per record', 'Nested documents read in one go', 'Quick to change early on', 'You enforce consistency in code'] },
      ],
      verdict: 'If you can draw your data as tables with links, start with PostgreSQL.',
    },
    {
      type: 'diagram', title: 'One request, end to end',
      visual: { kind: 'seq', actors: ['Browser', 'Next.js', 'Express API', 'Database'], msgs: [
        { a: 0, b: 1, t: 'GET /requests' },
        { a: 1, b: 2, t: 'fetch /api/requests (cookie)' },
        { a: 2, b: 3, t: 'SELECT open requests' },
        { a: 3, b: 2, t: 'rows', dash: true },
        { a: 2, b: 1, t: '200 JSON', dash: true },
        { a: 1, b: 0, t: 'rendered HTML', dash: true },
      ] },
      side: { head: 'Trace it', items: ['Each arrow is a place a bug can hide.', 'The API checks who is asking.', 'Week 10 adds caching on this path.'] },
    },
    {
      type: 'code', title: 'JavaScript refresher: the parts you will lean on', lang: 'js', file: 'refresher.js',
      code: `// closures: a function remembers where it was made
const counter = () => { let n = 0; return () => ++n; };
const next = counter(); next(); next();      // 2

// array methods instead of loops
const open = requests.filter(r => r.status === "open");
const byBlock = Object.groupBy(open, r => r.block);

// destructuring and spread for immutable updates
const done = { ...req, status: "done", closedAt: Date.now() };

// async/await with error handling
async function load() {
  const res = await fetch("/api/requests");
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}`,
      points: ['Closures power React hooks and event handlers.', 'filter, map and reduce read better than loops.', 'Spread makes a new object: React needs that.', 'fetch does not throw on 404: check res.ok.'],
    },
    {
      type: 'mistakes', title: 'Architecture mistakes in student projects',
      items: [
        { bad: 'Checking permissions only in the React code.', fix: 'Enforce every rule in the API; the UI only hides buttons.' },
        { bad: 'Database credentials in the front-end bundle.', fix: 'Only the API talks to the database, with keys from environment variables.' },
        { bad: 'Picking MongoDB because it “has no schema”, then fighting joins.', fix: 'Choose by data shape: related tables point to PostgreSQL.' },
        { bad: 'Adding microservices, queues and Kubernetes in week 1.', fix: 'One API and one database until a real need appears.' },
      ],
    },
    {
      type: 'table', title: 'The capstone proposal',
      head: ['Section', 'What to write'],
      widths: [0.28, 0.72],
      firstBold: true,
      rows: [
        ['Problem and users', 'Who has the problem, how they cope today, why it matters'],
        ['User stories', '8 to 12 stories with acceptance criteria, marked by MoSCoW'],
        ['Architecture', 'A diagram: front end, API, database, any third-party services'],
        ['Data model', 'Main entities and how they relate'],
        ['Team and risks', 'Who owns what; the three biggest risks and your plan for each'],
      ],
      note: 'Two pages plus a diagram. Approval is this week’s checkpoint.',
    },
    {
      type: 'lab', title: 'Practice: user stories and proposal', ref: 'L2–L3 practice', time: '2 lectures',
      goal: 'Leave the week with an approved idea and a clear first release.',
      steps: [
        'Form your team and write a one-paragraph team agreement.',
        'Shortlist three problems; score each against the strong-problem list.',
        'Write 8 to 12 user stories with acceptance criteria and sort them by MoSCoW.',
        'Draw the architecture and data model; submit the proposal for approval.',
      ],
      deliver: 'Proposal document and architecture diagram in your team repository.',
      visual: { kind: 'terminal', title: 'team repo', lines: ['$ tree docs', 'docs', '├── proposal.md', '├── user-stories.md', '└── architecture.png', '$ git push -u origin docs'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Where should the rule “only wardens can assign staff” live?', options: ['In a React component', 'In the Express API', 'In CSS', 'In the README'], answer: 1, why: 'Anything in the browser can be bypassed; the API must enforce rules.' },
        { q: 'fetch returns a 404. What happens by default?', options: ['It throws', 'res.ok is false; no error is thrown', 'The page reloads', 'It retries'], answer: 1, why: 'fetch only rejects on network failure; check res.ok yourself.' },
      ],
    },
  ],
  recap: [
    'The capstone runs all semester: teams of 3 to 4, pull requests, two milestones and demo day.',
    'Pick a small, real problem with real users; finish one slice before adding more.',
    'User stories name a role, a goal and a benefit, with acceptance criteria you can test.',
    'React draws, Next.js routes and renders, Express owns the rules, the database keeps the data.',
    'The proposal covers problem, stories, architecture, data model, team and risks.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Team agreement written.', 'Three candidate problems scored.'] },
    { level: 'Core', items: ['8 to 12 user stories with acceptance criteria.', 'Proposal and architecture diagram submitted.'] },
    { level: 'Stretch', items: ['Interview two potential users and update your stories.', 'Sketch the three main screens.'] },
  ],
  next: {
    cards: [
      { icon: 'LuFileCode', k: 'Next week', t: 'TypeScript: types, interfaces, generics, narrowing, and a typed capstone repository.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Capstone idea approved: proposal, stories and architecture signed off.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Install Node LTS and VS Code with ESLint and Prettier; create the team repository.' },
    ],
  },
};
