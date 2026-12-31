// Full Stack Engineering, week 16: capstone design and progress review, interview preparation, Lab 15 deployment, report, demo and viva. Sessions 44–45.
const B = (id, x, y, w, h, t, tone) => ({ id, x, y, w, h, t, tone: tone || 'soft' });

module.exports = {
  weekTitle: 'Capstone review and interview preparation',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Review a full stack capstone against the rubric: architecture, tests, security and deployment.' },
    { icon: 'LuGauge', t: 'Back performance claims with measurements and record known issues honestly.' },
    { icon: 'LuFileText', t: 'Write the Lab 15 project report and a README a reviewer can follow in five minutes.' },
    { icon: 'LuMessageSquare', t: 'Answer common React, Node, Express, MongoDB and system design interview questions clearly.' },
    { icon: 'LuMic', t: 'Explain your own project in two minutes and defend its design in the viva.' },
  ],
  roadmap: [
    { icon: 'LuCloud', k: 'Week 15', t: 'CI/CD and the cloud', s: 'Actions, deployment I and II.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Review and interviews', s: 'Rubric check, report, viva.' },
    { icon: 'LuPresentation', k: 'Lab 15', t: 'Deploy, report, demo', s: 'Live app, report, viva.' },
    { icon: 'LuGraduationCap', k: 'After the course', t: 'End-term and placements', s: 'Your project in interviews.' },
  ],
  body: [
    // ---------------- Session 44 ----------------
    { type: 'divider', n: 44, icon: 'LuClipboardCheck', topics: ['What production-ready means', 'Architecture review', 'Tests and security check', 'Deployment and performance check', 'Lab 15 report'] },
    {
      type: 'keyidea', icon: 'LuTrophy',
      statement: 'A capstone is production-ready when four things are true: it works for real users on a public HTTPS address, its tests run on every push, it fails safely and visibly, and someone new can understand and run it from the README. This session checks each one against the rubric before the final demo.',
      sub: 'Answer to last week’s question: in two minutes, say the problem and who it is for, how it works (one-sentence architecture), then one hard problem you solved and what you measured.',
    },
    {
      type: 'cards', title: 'Four tests of a production-ready app',
      cards: [
        { icon: 'LuGlobe', head: 'It is live', text: 'Public HTTPS address, real data, works on a phone and a laptop.' },
        { icon: 'LuTestTube', head: 'It is tested', text: 'Unit and API tests run in GitHub Actions on every push and pull request.' },
        { icon: 'LuLifeBuoy', head: 'It fails safely', text: 'Validation, error handler, health checks, logs; a rollback you have tried.' },
        { icon: 'LuBookOpen', head: 'It is explained', text: 'README with setup, architecture diagram, API docs and known issues.' },
      ],
    },
    {
      type: 'table', title: 'The capstone rubric',
      head: ['Area', 'What is checked', 'Evidence'],
      widths: [0.2, 0.46, 0.34],
      rows: [
        ['Features', 'Core user flows complete for every role', 'Live demo, issue tracker'],
        ['Architecture', 'Clear layers, sensible data model, real-time or queue where useful', 'Diagram, code walk-through'],
        ['Security', 'JWT with refresh rotation, RBAC, validation, rate limits', 'Code, a failed-access demo'],
        ['Testing', 'Jest and Supertest suites, run in CI', 'Green pipeline, coverage report'],
        ['Deployment', 'Docker images, cloud host, HTTPS, health checks', 'Public URL, /healthz'],
        ['Report and viva', 'Report complete; every member explains any part', 'Report, viva answers'],
      ],
      note: 'This is the shape of the rubric; your trainer shares the exact weightings.',
    },
    {
      type: 'diagram', title: 'A reference capstone architecture',
      visual: { kind: 'boxes', nodes: [
        B('ui', 0, 0, 24, 18, 'React client (Vite) on a static host', 'acc'),
        B('api', 38, 0, 24, 18, 'Express API with JWT and RBAC', 'dark'),
        B('db', 76, 0, 24, 18, 'MongoDB Atlas', 'good'),
        B('ws', 0, 41, 24, 18, 'Socket.io: live updates', 'soft'),
        B('rd', 38, 41, 24, 18, 'Redis: cache and BullMQ', 'warn'),
        B('wk', 76, 41, 24, 18, 'Worker: e-mails, reports', 'soft'),
        B('ci', 0, 82, 24, 18, 'GitHub Actions: lint, test', 'soft'),
        B('reg', 38, 82, 24, 18, 'GHCR images', 'soft'),
        B('host', 76, 82, 24, 18, 'Cloud host: HTTPS, health', 'soft'),
      ], edges: [
        { a: 'ui', b: 'api', t: 'HTTPS' }, { a: 'api', b: 'db' }, { a: 'ui', b: 'ws', noHead: true, dash: true },
        { a: 'api', b: 'rd' }, { a: 'rd', b: 'wk' }, { a: 'ci', b: 'reg' }, { a: 'reg', b: 'host' },
      ] },
      side: { head: 'Use it in the review', items: ['Point to each box in your code.', 'Say why each box exists.', 'Boxes you skipped: say why.', 'Bottom row: how code reaches users.'] },
    },
    {
      type: 'steps', title: 'How the progress review runs',
      steps: [
        { icon: 'LuMonitorPlay', head: 'Demo', text: 'Main flow for each role on the live URL, not localhost.' },
        { icon: 'LuNetwork', head: 'Architecture', text: 'Walk the diagram; open the code behind two boxes.' },
        { icon: 'LuTestTube', head: 'Tests and CI', text: 'Show the last pipeline run and one test you are proud of.' },
        { icon: 'LuListChecks', head: 'Gaps', text: 'Agree the fixes to finish before the final demo.' },
      ],
    },
    {
      type: 'table', title: 'Architecture review questions',
      head: ['Question', 'A good answer shows', 'Red flag'],
      widths: [0.32, 0.38, 0.3],
      rows: [
        ['Why this data model?', 'Embed vs reference chosen per query', '“MongoDB has no schema”'],
        ['Where is business logic?', 'Service layer; routes stay thin', 'Logic inside React components'],
        ['What runs in the background?', 'Queue jobs with retries', 'E-mails sent inside requests'],
        ['How do you scale the API?', 'Stateless; sessions in tokens or Redis', 'State held in server memory'],
        ['What breaks first under load?', 'A measured answer: a slow query', 'No idea, never tested'],
      ],
      note: 'Examiners ask “why” more than “what”: prepare one reason per design choice.',
    },
    {
      type: 'code', title: 'Security review: app.js in production', lang: 'js', file: 'app.js',
      code: `const app = express();
app.set('trust proxy', 1);             // behind host proxy
app.use(helmet());                     // secure headers
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(mongoSanitize());              // strip $ and . keys
app.use('/api/auth', rateLimit({ windowMs: 15 * 60e3,
                                 max: 20 }));
app.use('/api/auth', authRoutes);
app.use('/api/jobs', requireAuth, jobRoutes);
app.use('/api/admin', requireAuth, requireRole('admin'),
        adminRoutes);
app.get('/healthz', (req, res) => res.send('ok'));
app.use(notFound);
app.use(errorHandler);                 // no stack traces out
module.exports = app;`,
      points: ['CORS names your client only.', 'Auth routes are rate-limited.', 'Errors never leak stack traces.'],
    },
    {
      type: 'table', title: 'Security checklist for the review',
      head: ['Check', 'How to show it'],
      widths: [0.44, 0.56],
      rows: [
        ['Passwords hashed with bcrypt', 'User document in Atlas shows only a hash'],
        ['Refresh token in an httpOnly cookie, rotated', 'Reuse an old refresh token: it is rejected'],
        ['Role checks on the server, not just the UI', 'Call an admin route as a student: 403'],
        ['Inputs validated on every write route', 'Send a bad body: 400 with a clear message'],
        ['No secrets in the repository', 'git log search finds no keys; .env in .gitignore'],
      ],
      note: 'Show a failed attempt live: a 401 or 403 in the demo is a strength, not a bug.',
    },
    {
      type: 'table', title: 'Test review: what each layer should cover',
      head: ['Layer', 'Tool', 'Minimum for the capstone'],
      widths: [0.2, 0.26, 0.54],
      rows: [
        ['Unit', 'Jest', 'Services and helpers: pricing, validation, permissions'],
        ['API', 'Jest + Supertest', 'Each route: success, invalid input, no token, wrong role'],
        ['Component', 'React Testing Library', 'Forms and one main page render and respond'],
        ['Pipeline', 'GitHub Actions', 'All of the above on every push; merge blocked if red'],
      ],
      note: 'Coverage is a guide, not a goal: 70% of the code that matters beats 95% of getters.',
    },
    {
      type: 'code', title: 'An API test the examiners like to see', lang: 'js', file: 'jobs.test.js',
      code: `describe('POST /api/jobs', () => {
  it('lets a recruiter create a job', async () => {
    const token = await loginAs('recruiter');
    const res = await request(app).post('/api/jobs')
      .set('Authorization', \`Bearer \${token}\`)
      .send({ title: 'SDE Intern', stipend: 30000 });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('SDE Intern');
  });

  it('refuses a student with 403', async () => {
    const token = await loginAs('student');
    const res = await request(app).post('/api/jobs')
      .set('Authorization', \`Bearer \${token}\`)
      .send({ title: 'Fake job' });
    expect(res.status).toBe(403);
    expect(await Job.countDocuments()).toBe(0);
  });
});`,
      points: ['Tests the happy path.', 'Tests the role rule.', 'Checks nothing was written.'],
    },
    {
      type: 'diagram', title: 'Coverage report from CI',
      visual: { kind: 'terminal', title: 'npm test -- --coverage', lines: ['PASS tests/auth.test.js', 'PASS tests/jobs.test.js', 'Tests: 46 passed, 46 total', 'Stmts 78% | Branch 71%', 'services/  91%', 'routes/    84%', 'Time: 9.8 s'] },
      side: { head: 'Talk about it', items: ['Point to the risky code covered.', 'Name what is not tested and why.', 'Numbers here are illustrative.', 'Same run shown in Actions.'] },
    },
    {
      type: 'table', title: 'Deployment check',
      head: ['Item', 'How the examiner verifies it'],
      widths: [0.38, 0.62],
      rows: [
        ['HTTPS on client and API', 'Padlock in the browser; http redirects to https'],
        ['Configuration from environment', 'Host dashboard lists variables; none in code'],
        ['Health and readiness', '/healthz returns ok; /readyz checks MongoDB and Redis'],
        ['Logs in production', 'Host log view shows structured request logs'],
        ['Rollback', 'Team redeploys the previous image in under five minutes'],
        ['CI badge', 'README badge is green and links to the last run'],
      ],
      note: 'Practise the rollback once before the demo; it is easy to forget which image tag was last good.',
    },
    {
      type: 'keyidea', icon: 'LuGauge',
      statement: 'Every performance claim in your report needs a number behind it. Measure one important endpoint, find what makes it slow (often a missing index or repeated queries), fix it and measure again. A before-and-after chart says more than “the app is fast”.',
      sub: 'Load-test your own deployment only, during quiet hours, and keep the numbers in the report.',
    },
    {
      type: 'code', title: 'Measuring an endpoint with autocannon', lang: 'bash', file: 'measure.sh',
      code: `# 50 connections for 20 seconds against the live API
npx autocannon -c 50 -d 20 \\
  https://api.placement-demo.app/api/jobs?page=1

# find the slow query in MongoDB
mongosh "$ATLAS_URI" --eval '
  db.jobs.find({ status: "open" })
    .sort({ createdAt: -1 })
    .explain("executionStats")
    .executionStats'

# add the index the query needs, then measure again
mongosh "$ATLAS_URI" --eval '
  db.jobs.createIndex({ status: 1, createdAt: -1 })'`,
      points: ['Measure, then change one thing.', 'explain() shows COLLSCAN or IXSCAN.', 'Re-run the same test after.'],
    },
    {
      type: 'diagram', title: 'Before and after: one endpoint',
      visual: { kind: 'chart', type: 'bar', title: 'GET /api/jobs p95 latency (ms, illustrative)', xTitle: 'Change', data: [
        { name: 'p95', labels: ['Start', '+ index', '+ Redis cache'], values: [480, 120, 25] },
      ] },
      side: { head: 'What to write', items: ['Test command and settings.', 'What explain() showed.', 'The fix and the new number.', 'Cache expiry and its trade-off.'] },
    },
    {
      type: 'mistakes', title: 'Capstone review mistakes',
      items: [
        { bad: 'Demoing on localhost “because the cloud is slow”.', fix: 'Not production-ready. Demo the live URL; keep a video as backup.' },
        { bad: 'Hiding a bug the team knows about.', fix: 'Examiners find it. List it under known issues with a plan.' },
        { bad: 'One member did all the deployment.', fix: 'Viva fails for the rest. Pair on it so everyone can explain.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A student calls POST /api/admin/users with a valid token. The right response is…', options: ['200', '401', '403', '500'], answer: 2, why: 'The user is authenticated (so not 401) but lacks the role: 403 Forbidden.' },
      { q: 'explain() shows COLLSCAN on your main list query. The first fix is…', options: ['A bigger server', 'An index matching the filter and sort', 'More API instances', 'Remove pagination'], answer: 1, why: 'A compound index on the filter field and sort field turns the scan into an index scan.' },
    ] },
    {
      type: 'table', title: 'Lab 15 report: sections',
      head: ['Section', 'What goes in it'],
      widths: [0.28, 0.72],
      rows: [
        ['1. Problem and users', 'Who it is for, what they do today, what your app changes'],
        ['2. Architecture', 'Diagram, data model, key API routes, real-time and queue use'],
        ['3. Security', 'Auth flow, roles, validation, rate limits, secrets handling'],
        ['4. Testing and CI', 'Test layers, coverage, pipeline screenshot'],
        ['5. Deployment and performance', 'Hosting, HTTPS, health checks, before-and-after numbers'],
        ['6. Team and known issues', 'Who built what, open bugs, what you would build next'],
      ],
      note: 'Eight to twelve pages; diagrams and screenshots count. Write for an engineer joining the team next month.',
    },
    {
      type: 'table', title: 'A README a reviewer can use in five minutes',
      head: ['Part', 'Content'],
      widths: [0.26, 0.74],
      rows: [
        ['Top', 'One-line pitch, live URL, CI badge, screenshot'],
        ['Run locally', 'docker compose up, or three npm commands; sample .env.example'],
        ['Architecture', 'The diagram and one paragraph per service'],
        ['API', 'Link to Swagger docs; test accounts for each role'],
        ['Known issues', 'Honest list with planned fixes'],
      ],
      note: 'Ask someone outside the team to follow it on a clean machine; fix every step where they get stuck.',
    },
    {
      type: 'lab', title: 'Lab 15: deployment and report', ref: 'T44 · Lab 15', time: '2 hours',
      goal: 'Close the gaps found in the review, verify the live deployment against the checklist and complete the project report.',
      steps: [
        'Fix the review gaps; keep CI green.',
        'Verify HTTPS, health, logs and rollback.',
        'Measure one endpoint before and after a fix.',
        'Write the report and update the README.',
      ],
      deliver: 'Live URL, green pipeline, report PDF and README in the repository; trainer signs off the deployment checklist.',
      visual: { kind: 'terminal', title: 'curl', lines: ['$ curl -s https://api.../healthz', 'ok', '$ curl -s .../readyz', '{"mongo":"up","redis":"up"}', '$ curl -sI http://app...', 'HTTP/1.1 301 → https'] },
    },
    // ---------------- Session 45 ----------------
    { type: 'divider', n: 45, icon: 'LuMic', topics: ['Explaining your project', 'React and Node questions', 'Express and MongoDB questions', 'System design for full stack', 'Lab 15 demo and viva'] },
    {
      type: 'keyidea', icon: 'LuMessageSquare',
      statement: 'Interviewers rarely want a definition. They want to see that you understand why something exists and what it costs. The strongest answers follow the same shape: say what it is in one line, give an example from your own project, and name the trade-off.',
      sub: 'Your capstone is your best interview asset: every question below is easier to answer with “in our project we…”.',
    },
    {
      type: 'steps', title: 'The two-minute project pitch',
      steps: [
        { icon: 'LuTarget', head: 'Problem', text: 'Who has the problem and how they cope today. 20 seconds.' },
        { icon: 'LuNetwork', head: 'How it works', text: 'One-sentence architecture and the main user flow. 40 seconds.' },
        { icon: 'LuWrench', head: 'Hard part', text: 'One real difficulty and how you solved it. 40 seconds.' },
        { icon: 'LuGauge', head: 'Result', text: 'A number, a user, or what you would do next. 20 seconds.' },
      ],
    },
    {
      type: 'table', title: 'React questions you should expect',
      head: ['Question', 'Strong short answer'],
      widths: [0.36, 0.64],
      rows: [
        ['Why do lists need keys?', 'So React can match items between renders; index keys break on reorder'],
        ['useEffect cleanup: when and why?', 'Runs before the next effect and on unmount; stops timers and sockets'],
        ['useMemo vs useCallback?', 'Memoise a computed value vs a function; only for real costs'],
        ['Context or a state library?', 'Context for rarely changing data; a store for frequent shared updates'],
        ['Controlled vs uncontrolled input?', 'State drives the value vs the DOM keeps it; controlled for validation'],
      ],
      note: 'Back each answer with a line from your own code: “our socket hook closes the connection in cleanup”.',
    },
    {
      type: 'code', title: 'A favourite interview task: useDebounce', lang: 'js', file: 'useDebounce.js',
      code: `import { useEffect, useState } from 'react';

export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);   // new keystroke: cancel
  }, [value, delay]);
  return debounced;
}

// usage in a search box
function JobSearch() {
  const [q, setQ] = useState('');
  const term = useDebounce(q);
  const { data } = useJobs(term);    // fetches only on pause
  return <input value={q}
                onChange={e => setQ(e.target.value)} />;
}`,
      points: ['Cleanup cancels the old timer.', 'One request per pause, not per key.', 'Explain the dependency array.'],
    },
    {
      type: 'table', title: 'Node and Express questions',
      head: ['Question', 'Strong short answer'],
      widths: [0.36, 0.64],
      rows: [
        ['Is Node single-threaded?', 'JavaScript runs on one thread; I/O is handed to the system and libuv'],
        ['What blocks the event loop?', 'Long CPU work: big JSON, bcrypt with high cost, sync file calls'],
        ['What is middleware?', 'A function (req, res, next) in a chain; order matters'],
        ['How do you handle async errors?', 'An async wrapper or Express 5, then one error handler'],
        ['How do you scale Node?', 'Stateless instances behind a load balancer; workers for heavy jobs'],
      ],
      note: 'If asked about CPU-heavy work, mention moving it to a BullMQ worker, as in your capstone.',
    },
    {
      type: 'code', title: 'Event loop: predict the output', lang: 'js', file: 'order.js',
      code: `console.log('A');

setTimeout(() => console.log('B'), 0);

Promise.resolve().then(() => console.log('C'));

process.nextTick(() => console.log('D'));

(async () => {
  console.log('E');
  await null;
  console.log('F');
})();

console.log('G');

// Output: A E G D C F B`,
      points: ['Sync code first: A, E, G.', 'nextTick, then promise jobs: D, C, F.', 'Timers last: B.'],
    },
    {
      type: 'table', title: 'MongoDB and database questions',
      head: ['Question', 'Strong short answer'],
      widths: [0.36, 0.64],
      rows: [
        ['Embed or reference?', 'Embed what is read together and bounded; reference what grows or is shared'],
        ['How does an index help?', 'Avoids scanning every document; costs space and slower writes'],
        ['Order of a compound index?', 'Equality fields first, then sort, then range (the ESR rule)'],
        ['Do you need transactions?', 'Only when several documents must change together, like a booking'],
        ['SQL or MongoDB for this app?', 'Pick by data shape and queries; say what you would lose'],
      ],
      note: 'Have one aggregation pipeline from your project ready to write on a whiteboard.',
    },
    {
      type: 'code', title: 'An aggregation to explain in the viva', lang: 'js', file: 'stats.js',
      code: `// top 5 companies by applications this month
const since = new Date(Date.now() - 30 * 864e5);

const top = await Application.aggregate([
  { $match: { createdAt: { $gte: since } } },
  { $group: { _id: '$company', apps: { $sum: 1 },
              offers: { $sum: { $cond:
                [{ $eq: ['$status', 'offer'] }, 1, 0] } } } },
  { $sort: { apps: -1 } },
  { $limit: 5 },
  { $lookup: { from: 'companies', localField: '_id',
               foreignField: '_id', as: 'company' } },
  { $unwind: '$company' },
  { $project: { _id: 0, name: '$company.name',
                apps: 1, offers: 1 } },
]);`,
      points: ['$match first: uses the index.', '$limit before $lookup: fewer joins.', 'Say what each stage outputs.'],
    },
    {
      type: 'compare', title: 'Where to keep the access token?', vs: true,
      cols: [
        { head: 'localStorage', icon: 'LuHardDrive', tone: 'warn', items: ['Easy to read and send', 'Any XSS script can steal it', 'Survives tab close', 'No CSRF risk'] },
        { head: 'Memory + httpOnly refresh cookie', icon: 'LuShieldCheck', tone: 'good', items: ['Access token lost on reload', 'Refresh cookie restores it', 'Script cannot read the cookie', 'Needs SameSite and CSRF care'] },
      ],
      verdict: 'The usual interview answer: short-lived access token in memory, rotated refresh token in an httpOnly, Secure, SameSite cookie.',
    },
    {
      type: 'steps', title: 'Answering a system design question',
      steps: [
        { icon: 'LuMessageCircle', head: 'Requirements', text: 'Users, main features, what must never fail. Ask, do not assume.' },
        { icon: 'LuCalculator', head: 'Estimate', text: 'Users, requests per second, data size. Round numbers.' },
        { icon: 'LuNetwork', head: 'High level', text: 'Client, API, database, cache, queue. Draw it.' },
        { icon: 'LuSearch', head: 'Deep dive', text: 'The hardest part: a hot endpoint, real-time, or uploads.' },
      ],
    },
    {
      type: 'diagram', title: 'Design: placement portal on result day',
      visual: { kind: 'boxes', nodes: [
        B('u', 0, 38, 16, 24, '50,000 students', 'dark'),
        B('cdn', 24, 0, 22, 20, 'CDN: React build', 'soft'),
        B('lb', 24, 40, 22, 20, 'Load balancer', 'acc'),
        B('api', 54, 40, 20, 20, 'API × 4 (stateless)', 'acc'),
        B('rd', 82, 20, 18, 20, 'Redis: results cache', 'warn'),
        B('db', 82, 60, 18, 20, 'MongoDB replica set', 'good'),
        B('q', 54, 80, 20, 20, 'Mail queue (BullMQ)', 'soft'),
      ], edges: [
        { a: 'u', b: 'cdn' }, { a: 'u', b: 'lb' }, { a: 'lb', b: 'api' }, { a: 'api', b: 'rd' }, { a: 'api', b: 'db' }, { a: 'api', b: 'q' },
      ] },
      side: { head: 'Talking points', items: ['Results are read-heavy: cache them.', 'Static files from the CDN.', 'E-mails queued, not inline.', 'Reads can go to secondaries.'] },
    },
    {
      type: 'table', title: 'More full stack design questions',
      head: ['Question', 'Key idea to mention'],
      widths: [0.4, 0.6],
      rows: [
        ['How would you add file uploads at scale?', 'Signed URLs straight to cloud storage; API stores only the key'],
        ['How do you stop a user spamming an API?', 'Rate limit per user or IP in Redis; 429 with Retry-After'],
        ['How does chat work across 3 API servers?', 'Socket.io Redis adapter so rooms span all servers'],
        ['How do you make a page load faster?', 'Code splitting, caching headers, smaller images, fewer requests'],
        ['How do you deploy without downtime?', 'Health-checked rolling deploys; backward-compatible changes'],
      ],
      note: 'Name the trade-off each time: a cache adds staleness, a queue adds delay, a replica adds lag.',
    },
    {
      type: 'cards', title: 'Behavioural questions: answer with STAR',
      cards: [
        { icon: 'LuMapPin', head: 'Situation', text: 'Two days before review, our deploy failed on the cloud host.' },
        { icon: 'LuTarget', head: 'Task', text: 'I owned the pipeline, so I had to get a working release out.' },
        { icon: 'LuWrench', head: 'Action', text: 'Read the logs, found a missing variable, added a startup check.' },
        { icon: 'LuTrophy', head: 'Result', text: 'Live in an hour; the check has caught two mistakes since.' },
      ],
    },
    {
      type: 'table', title: 'Viva: questions about your own project',
      head: ['They may ask', 'Be ready to'],
      widths: [0.44, 0.56],
      rows: [
        ['Walk me through a request from click to database.', 'Name each file it passes through'],
        ['Why did you use a queue here?', 'Say what would break without it'],
        ['Show me where roles are checked.', 'Open the middleware and a test for it'],
        ['What would you change with two more weeks?', 'Give one honest, specific improvement'],
        ['Which part did you build? Explain another member’s part.', 'Explain both, briefly and correctly'],
      ],
      note: 'Every member is asked; marks are individual even though the project is shared.',
    },
    {
      type: 'mistakes', title: 'Interview mistakes',
      items: [
        { bad: 'Reciting definitions from memory.', fix: 'Sounds rehearsed. Define in a line, then give your own example.' },
        { bad: 'Jumping straight into drawing a design.', fix: 'Solves the wrong problem. Ask requirements first.' },
        { bad: '“I don’t know” and silence.', fix: 'Say what you do know and how you would find out.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Three API servers run Socket.io. A message sent to a room reaches only some users. Fix?', options: ['Bigger server', 'Socket.io Redis adapter', 'Sticky sessions alone', 'Polling'], answer: 1, why: 'The Redis adapter publishes room events to every server, so all members receive them.' },
      { q: 'Which index best serves find({ status: "open" }).sort({ createdAt: -1 })?', options: ['{ createdAt: -1 }', '{ status: 1, createdAt: -1 }', '{ createdAt: -1, status: 1 }', 'No index'], answer: 1, why: 'Equality field first, then the sort field, so MongoDB reads matching documents already in order.' },
    ] },
    {
      type: 'table', title: 'Demo and viva: how it is marked',
      head: ['Part', 'Marks', 'What examiners look for'],
      widths: [0.26, 0.12, 0.62],
      rows: [
        ['Live demo', '6', 'Main flows for each role work on the public URL'],
        ['Engineering quality', '5', 'Tests in CI, security checks, clean structure'],
        ['Deployment', '4', 'HTTPS, health checks, logs, rollback shown or explained'],
        ['Report', '2', 'Complete, honest, with measurements'],
        ['Individual viva', '3', 'Each member explains design choices and code'],
      ],
      note: 'Total 20, illustrative split. Your trainer confirms the final scheme.',
    },
    {
      type: 'stat', title: 'The semester in numbers',
      lead: 'From your first component to a deployed product:',
      stats: [
        { value: '45', label: 'sessions from React basics to the cloud' },
        { value: '15', label: 'labs, ending with your capstone' },
        { value: '1', label: 'live, tested app you can show any interviewer' },
      ],
    },
    {
      type: 'lab', title: 'Lab 15: project demonstration and viva', ref: 'T45 · Lab 15', time: '2 hours',
      goal: 'Present the capstone live, defend its design and answer individual viva questions.',
      steps: [
        'Two-minute pitch by one team member.',
        'Live demo of each role on the public URL.',
        'Architecture and code walk-through.',
        'Individual viva for every member.',
      ],
      deliver: 'Demo, report and viva marks recorded by the trainer; repository tagged v1.0 with the final README.',
      visual: { kind: 'terminal', title: 'release', lines: ['$ git tag -a v1.0 -m "Capstone"', '$ git push origin v1.0', 'CI: test ✓  build ✓', 'deploy: live ✓', 'https://placement-demo.app'] },
    },
  ],
  recap: [
    'Production-ready means live on HTTPS, tested in CI, safe when it fails, and explained in a README.',
    'The review checks architecture, security, tests and deployment against the rubric; prepare a reason for every choice.',
    'Back performance claims with before-and-after measurements, and list known issues honestly.',
    'Interview answers work best as one-line definition, your own example, then the trade-off.',
    'Pitch your project in two minutes: problem, how it works, the hard part, the result.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Record your two-minute pitch, watch it once and cut anything that is not problem, architecture, hard part or result.', 'Answer the five React questions aloud, each with a line from your own code.'] },
    { level: 'Core', items: ['Run explain() on your three most used queries and add any missing index.', 'Ask a classmate to follow your README on a clean machine; fix every step that fails.'] },
    { level: 'Stretch', items: ['Design a chat feature for 100,000 users on a whiteboard in 20 minutes, then compare with a classmate.', 'Add a Playwright end-to-end test for the main flow and run it in CI.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGraduationCap', k: 'After this week', t: 'The course is complete. Revise React, Node, Express and MongoDB for the end-term using your capstone as the example.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 15 deployment, report, demo and viva completed and marked.' },
      { icon: 'LuBookOpen', k: 'Keep going', t: 'Keep the app live, add it to your CV with the URL, and practise one system design question a week.' },
    ],
  },
};
