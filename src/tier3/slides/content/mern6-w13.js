// Full Stack Engineering, week 13: caching with Redis, background jobs with BullMQ, structured logging. Sessions 35–37.
module.exports = {
  weekTitle: 'Caching, background jobs and logging',
  outcomes: [
    { icon: 'LuZap', t: 'Speed up slow reads with cache-aside in Redis, good keys and TTLs.' },
    { icon: 'LuRefreshCw', t: 'Keep cached data correct with delete-on-write and versioned keys.' },
    { icon: 'LuListTodo', t: 'Move e-mail and report work off the request with BullMQ queues, workers and retries.' },
    { icon: 'LuScrollText', t: 'Write structured JSON logs with Winston and Morgan, levels and request IDs.' },
    { icon: 'LuTestTube', t: 'Unit-test the cache helper and API-test the job routes with Jest and Supertest.' },
  ],
  roadmap: [
    { icon: 'LuMessagesSquare', k: 'Week 12', t: 'Real-time and testing', s: 'Rooms, socket auth, Jest, Supertest.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Caching, jobs and logs', s: 'Redis, BullMQ, Winston, Morgan.' },
    { icon: 'LuContainer', k: 'Week 14', t: 'Docker and services', s: 'Dockerfile, Compose, microservices.' },
    { icon: 'LuFlaskConical', k: 'Labs 12–13', t: 'Tests and caching', s: 'Jest, Supertest, Redis invalidation.' },
  ],
  body: [
    // ---------------- Session 35 ----------------
    { type: 'divider', n: 35, icon: 'LuZap', topics: ['Why cache', 'Cache-aside with Redis', 'Keys and TTLs', 'Invalidation on writes', 'Lab 12: testing the cache helper'] },
    {
      type: 'keyidea', icon: 'LuZap',
      statement: 'A cache keeps the answer to an expensive question somewhere fast, so the next person who asks gets it without the work. In cache-aside, the API checks Redis first; on a miss it asks MongoDB, stores the result in Redis with a time limit, and returns it.',
      sub: 'Answer to last week’s question: the dashboard does not need to run the same aggregate 500 times a minute. Run it once, cache it for 60 seconds.',
    },
    {
      type: 'diagram', title: 'Cache-aside: a miss, then a hit',
      visual: { kind: 'seq', actors: ['Browser', 'API', 'Redis', 'MongoDB'], msgs: [
        { a: 0, b: 1, t: 'GET /api/groups/7/stats' },
        { a: 1, b: 2, t: 'GET stats:group:7' },
        { a: 2, b: 1, t: 'nil (miss)', dash: true },
        { a: 1, b: 3, t: 'aggregate(...) 420 ms' },
        { a: 1, b: 2, t: 'SET stats:group:7 EX 60' },
        { a: 1, b: 0, t: '200 { done: 31, open: 12 }', dash: true },
        { a: 1, b: 2, t: 'next request: hit, 2 ms' },
      ] },
      side: { head: 'What to notice', items: ['Redis is checked first.', 'Only a miss touches MongoDB.', 'EX 60: the entry expires in 60 s.', 'The app works if Redis is empty.'] },
    },
    {
      type: 'code', title: 'Connecting to Redis', lang: 'js', file: 'server/src/lib/redis.js',
      code: `import { createClient } from 'redis';
import { logger } from './logger.js';

export const redis = createClient({
  url: process.env.REDIS_URL ?? 'redis://localhost:6379',
});

redis.on('error', (err) =>
  logger.warn('redis error', { err: err.message }));

export async function connectRedis() {
  await redis.connect();
  logger.info('redis connected');
}

// server.js:  await connectRedis();  before httpServer.listen()
// local Redis:  docker run -p 6379:6379 redis:7`,
      codeW: 8.4,
      points: ['One shared client per process.', 'Log errors; do not crash on them.', 'Docker gives you Redis in one line.'],
    },
    {
      type: 'code', title: 'A cache-aside helper', lang: 'js', file: 'server/src/lib/cache.js',
      code: `import { redis } from './redis.js';

// cached value for key, or compute, store and return it
export async function cached(key, ttlSeconds, compute) {
  try {
    const hit = await redis.get(key);
    if (hit !== null) return JSON.parse(hit);
  } catch {
    // Redis down: fall through to the database
  }
  const value = await compute();
  if (value !== undefined) {
    redis.set(key, JSON.stringify(value), { EX: ttlSeconds })
      .catch(() => {});             // never fail the request
  }
  return value;
}

export const del = (...keys) => redis.del(keys).catch(() => 0);`,
      codeW: 8.4,
      points: ['Redis failure = slower, not broken.', 'Values are stored as JSON strings.', 'Always set a TTL.'],
    },
    {
      type: 'code', title: 'Caching the group stats route', lang: 'js', file: 'server/src/routes/groups.js',
      code: `import { cached } from '../lib/cache.js';
import { requireMember } from '../middleware/groups.js';

router.get('/:id/stats', auth, requireMember, async (req, res) => {
  const groupId = req.params.id;
  const stats = await cached(\`stats:group:\${groupId}\`, 60, () =>
    Task.aggregate([
      { $match: { group: new Types.ObjectId(groupId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  );
  res.set('X-Cache-Key', \`stats:group:\${groupId}\`);
  res.json(stats);
});

// membership is checked BEFORE the cache: never serve
// a cached group to someone who is not in the group`,
      codeW: 8.4,
      points: ['The key names the group.', 'Auth runs before the cache.', 'Same response, hundreds of times faster.'],
    },
    {
      type: 'table', title: 'Designing cache keys',
      head: ['Data', 'Key', 'Why'],
      widths: [0.28, 0.36, 0.36],
      rows: [
        ['Group dashboard stats', 'stats:group:7', 'Same for every member'],
        ['A user’s task list page', 'tasks:user:42:q=urgent:p=2', 'Different per user and per query'],
        ['Public category list', 'categories:v1', 'Same for everyone; bump v on schema change'],
        ['Group task list', 'tasks:group:7:v15:p=1', 'v15 = group version, bumped on every write'],
      ],
      note: 'Rule: everything that changes the answer must be in the key. Leave out user ID only when the data is truly shared.',
    },
    {
      type: 'table', title: 'Keeping the cache correct: invalidation',
      head: ['Strategy', 'How', 'Good', 'Watch out'],
      widths: [0.2, 0.3, 0.25, 0.25],
      rows: [
        ['TTL only', 'Entries expire after N seconds', 'Simplest; self-healing', 'Stale for up to N s'],
        ['Delete on write', 'DEL the key when data changes', 'Fresh immediately', 'Must know every affected key'],
        ['Versioned keys', 'INCR a version; old keys just expire', 'One INCR covers many keys', 'Old entries use memory until TTL'],
        ['Write-through', 'Update cache and DB together', 'Cache always warm', 'More code on every write'],
      ],
      note: 'Combine them: delete or version on write for correctness, plus a TTL as a safety net.',
    },
    {
      type: 'code', title: 'Invalidating on writes', lang: 'js', file: 'server/src/services/task.service.js',
      code: `import { redis } from '../lib/redis.js';
import { del } from '../lib/cache.js';

const versionKey = (groupId) => \`ver:group:\${groupId}\`;

export const groupVersion = async (groupId) =>
  (await redis.get(versionKey(groupId))) ?? '0';
async function invalidateGroup(groupId) {
  await Promise.all([
    del(\`stats:group:\${groupId}\`),       // one known key
    redis.incr(versionKey(groupId)),       // every list page
  ]).catch(() => {});
}

export async function createTask(data, user) {
  const task = await Task.create({ ...data, createdBy: user.id });
  await invalidateGroup(task.group);
  return task;
}
// same call in updateTask and deleteTask`,
      codeW: 8.4,
      points: ['Write to MongoDB first, then invalidate.', 'INCR retires every list page key.', 'Every write path must call it.'],
    },
    {
      type: 'stat', title: 'What caching bought the dashboard',
      lead: 'Group stats endpoint under a load test of 500 requests a minute (illustrative numbers).',
      stats: [
        { value: '420 → 9 ms', label: 'p95 response time' },
        { value: '97%', label: 'cache hit rate with a 60 s TTL' },
        { value: '500 → 15', label: 'MongoDB aggregates per minute' },
      ],
      note: 'Measure before and after: a cache that is rarely hit only adds a network hop.',
    },
    {
      type: 'code', title: 'Lab 12: unit-testing the cache helper', lang: 'js', file: 'server/src/lib/cache.test.js',
      code: `import { jest } from '@jest/globals';

const store = new Map();
jest.unstable_mockModule('./redis.js', () => ({
  redis: {
    get: jest.fn(async (k) => store.get(k) ?? null),
    set: jest.fn(async (k, v) => { store.set(k, v); }),
  },
}));
const { cached } = await import('./cache.js');

beforeEach(() => store.clear());

test('computes once, then serves from the cache', async () => {
  const compute = jest.fn(async () => ({ done: 3 }));
  expect(await cached('k', 60, compute)).toEqual({ done: 3 });
  expect(await cached('k', 60, compute)).toEqual({ done: 3 });
  expect(compute).toHaveBeenCalledTimes(1);
});`,
      codeW: 8.4,
      points: ['A Map stands in for Redis.', 'ESM mocks load before the import.', 'Count calls to prove the hit.'],
    },
    {
      type: 'mistakes', title: 'Caching mistakes',
      items: [
        { bad: 'Key tasks:list for every user’s personal list.', fix: 'User B sees user A’s tasks. Put the user ID and query in the key.' },
        { bad: 'Cached forever with no TTL.', fix: 'One missed invalidation and the data is wrong for good. Always set EX.' },
        { bad: 'Request fails when Redis is down.', fix: 'Catch Redis errors and fall back to the database. A cache is optional.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In cache-aside, what happens on a cache miss?', options: ['Return 404', 'Query the DB, store the result with a TTL, return it', 'Wait for the cache to fill', 'Retry Redis'], answer: 1, why: 'The app fills the cache as it reads.' },
      { q: 'A task is updated. Which is the safest order?', options: ['Delete cache, then write DB', 'Write DB, then delete or version the cache', 'Only wait for the TTL', 'Update cache only'], answer: 1, why: 'Deleting first lets a reader re-cache the old value before the write lands.' },
    ] },

    // ---------------- Session 36 ----------------
    { type: 'divider', n: 36, icon: 'LuListTodo', topics: ['Why move work off the request', 'Queues and workers with BullMQ', 'Retries and back-off', 'E-mail and report jobs', 'Lab 12: API tests for job routes'] },
    {
      type: 'keyidea', icon: 'LuListTodo',
      statement: 'Some work is slow or unreliable: sending e-mail, building a PDF report, resizing images. Do not make the user wait for it. The API puts a job on a queue and answers at once; a separate worker process takes jobs off the queue, does the work, and retries if it fails.',
      sub: 'BullMQ stores the queue in Redis, the same Redis you just used for caching.',
    },
    {
      type: 'compare', title: 'Inline or queued?', vs: true,
      cols: [
        { head: 'Inline in the route', icon: 'LuHourglass', tone: 'warn', items: ['User waits 3 s for the SMTP server', 'Mail server down = request fails', 'A crash mid-send loses the work', 'Load spikes hit everything at once'] },
        { head: 'Queued job', icon: 'LuListTodo', tone: 'good', items: ['202 Accepted in 15 ms', 'Failed sends retry with back-off', 'Jobs survive restarts in Redis', 'Workers scale on their own'] },
      ],
      verdict: 'Queue anything slow, external or retryable that the user does not need in the response.',
    },
    {
      type: 'diagram', title: 'Producer, queue and worker',
      visual: { kind: 'boxes', nodes: [
        { id: 'api', x: 0, y: 0, w: 22, h: 22, t: 'API (producer)', s: 'queue.add()', tone: 'acc' },
        { id: 'q', x: 39, y: 0, w: 22, h: 22, t: 'Redis queue', s: 'waiting · delayed' },
        { id: 'w', x: 78, y: 0, w: 22, h: 22, t: 'Worker', s: 'separate process', tone: 'acc' },
        { id: 'mail', x: 78, y: 72, w: 22, h: 22, t: 'Mail service', s: 'SMTP or API' },
        { id: 'fail', x: 39, y: 72, w: 22, h: 22, t: 'Failed set', s: 'after 5 attempts', tone: 'warn' },
      ], edges: [
        { a: 'api', b: 'q', t: 'add job' },
        { a: 'q', b: 'w', t: 'take job' },
        { a: 'w', b: 'mail', t: 'send' },
        { a: 'w', b: 'q', t: 'retry later', dash: true },
        { a: 'w', b: 'fail', t: 'give up', dash: true },
      ] },
      side: { head: 'Roles', items: ['The API only adds jobs.', 'Redis holds them safely.', 'Workers can be stopped and scaled.', 'Failed jobs wait for a human.'] },
    },
    {
      type: 'code', title: 'Adding jobs to a queue', lang: 'js', file: 'server/src/queues/email.js',
      code: `import { Queue } from 'bullmq';

export const connection = { url: process.env.REDIS_URL };
export const emailQueue = new Queue('email', { connection });

export function queueEmail(name, data, opts = {}) {
  return emailQueue.add(name, data, {
    attempts: 5,
    backoff: { type: 'exponential', delay: 2000 }, // 2, 4, 8 s…
    removeOnComplete: 1000,          // keep the last 1,000
    removeOnFail: false,             // keep failures for review
    ...opts,
  });
}

// in a route: send only IDs, never whole documents
await queueEmail('task-assigned', {
  taskId: task.id, assigneeId: task.assignee,
}, { jobId: \`assigned:\${task.id}:\${task.assignee}\` }); // dedupe`,
      codeW: 8.4,
      points: ['Retries with growing gaps.', 'Small job data: IDs only.', 'jobId stops duplicate jobs.'],
    },
    {
      type: 'code', title: 'The worker process', lang: 'js', file: 'server/src/workers/email.worker.js',
      code: `import { Worker } from 'bullmq';
import { connection } from '../queues/email.js';
import { sendMail } from '../lib/mailer.js';
import { logger } from '../lib/logger.js';
const handlers = {
  'task-assigned': async ({ taskId, assigneeId }) => {
    const [task, user] = await Promise.all([
      Task.findById(taskId), User.findById(assigneeId)]);
    if (!task || !user) return 'skipped';    // deleted since
    await sendMail(user.email, \`New task: \${task.title}\`);
  },
};

const worker = new Worker('email',
  (job) => handlers[job.name](job.data),
  { connection, concurrency: 5 });

worker.on('failed', (job, err) => logger.warn('job failed',
  { id: job.id, attempt: job.attemptsMade, err: err.message }));

// run separately:  node src/workers/email.worker.js`,
      codeW: 8.4,
      points: ['Load fresh data inside the job.', 'Five jobs in parallel.', 'A thrown error triggers a retry.'],
    },
    {
      type: 'table', title: 'Job options you will use',
      head: ['Option', 'Example', 'Effect'],
      widths: [0.22, 0.34, 0.44],
      rows: [
        ['attempts + backoff', '5, exponential 2000 ms', 'Retry transient failures with growing gaps'],
        ['delay', '24 * 3600 * 1000', 'Run later: a reminder one day before a due date'],
        ['jobId', 'assigned:t81:u42', 'A second add with the same ID is ignored'],
        ['priority', '1 (high) … 10 (low)', 'Password-reset mail jumps the queue'],
        ['repeat', "{ pattern: '0 8 * * 1' }", 'Every Monday at 08:00: weekly summary'],
      ],
      note: 'Jobs can run more than once (a crash after sending, before acking). Make handlers idempotent.',
    },
    {
      type: 'code', title: 'A report job the client can track', lang: 'js', file: 'server/src/routes/reports.js',
      code: `import { reportQueue } from '../queues/report.js';

// 1. start: answer 202 with a job ID straight away
router.post('/', auth, async (req, res) => {
  const job = await reportQueue.add('group-report', {
    groupId: req.body.groupId, userId: req.user.id,
  });
  res.status(202).json({ jobId: job.id });
});

// 2. poll: the client asks every few seconds
router.get('/:jobId', auth, async (req, res) => {
  const job = await reportQueue.getJob(req.params.jobId);
  if (job?.data.userId !== req.user.id)
    return res.status(404).json({ error: 'Not found' });
  const state = await job.getState();   // waiting, active, …
  res.json({ state, progress: job.progress,
    url: job.returnvalue?.url });
});

// worker: await job.updateProgress(50); … return { url };`,
      codeW: 8.4,
      points: ['202 means “accepted, not done”.', 'Check the job belongs to the user.', 'Or push “done” over Socket.io.'],
    },
    {
      type: 'steps', title: 'The life of a job',
      steps: [
        { icon: 'LuInbox', head: 'Waiting', text: 'queue.add() stores it in Redis; it waits for a free worker.' },
        { icon: 'LuPlay', head: 'Active', text: 'A worker locks it and runs the handler.' },
        { icon: 'LuCircleCheck', head: 'Completed', text: 'The return value is saved; old completed jobs are trimmed.' },
        { icon: 'LuRotateCcw', head: 'Failed or delayed', text: 'A throw schedules a retry; after the last attempt it moves to failed.' },
      ],
    },
    {
      type: 'code', title: 'Lab 12: API test for the report route', lang: 'js', file: 'server/test/reports.test.js',
      code: `import { jest } from '@jest/globals';
import request from 'supertest';

const add = jest.fn(async () => ({ id: '17' }));
jest.unstable_mockModule('../src/queues/report.js', () => ({
  reportQueue: { add, getJob: jest.fn() },
}));
const { app } = await import('../src/app.js');
const { tokenFor } = await import('./helpers.js');

test('POST /api/reports queues a job, returns 202', async () => {
  const res = await request(app)
    .post('/api/reports')
    .set('Authorization', \`Bearer \${tokenFor('u1')}\`)
    .send({ groupId: 'g7' });

  expect(res.status).toBe(202);
  expect(res.body).toEqual({ jobId: '17' });
  expect(add).toHaveBeenCalledWith('group-report',
    { groupId: 'g7', userId: 'u1' });
});`,
      codeW: 8.4,
      points: ['The queue is mocked: no Redis needed.', 'Assert the status, body and job data.', 'Test the worker handler separately.'],
    },
    {
      type: 'mistakes', title: 'Background job mistakes',
      items: [
        { bad: 'Putting a whole Mongoose document in job data.', fix: 'It is stale by run time and bloats Redis. Send IDs; load fresh data in the worker.' },
        { bad: 'A handler that e-mails twice on a retry.', fix: 'Record “sent” per job, or use a jobId and check before sending.' },
        { bad: 'Running the worker inside the API process.', fix: 'A slow job then slows requests. Run workers as their own process.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What should POST /api/reports return when it only queues the work?', options: ['200 with the PDF', '201 Created', '202 Accepted with a job ID', '204 No Content'], answer: 2, why: 'Accepted for processing, not finished.' },
      { q: 'Why exponential back-off on retries?', options: ['It is faster', 'Gives a failing service time to recover', 'BullMQ requires it', 'It saves memory'], answer: 1, why: 'Hammering a down service makes things worse.' },
    ] },

    // ---------------- Session 37 ----------------
    { type: 'divider', n: 37, icon: 'LuScrollText', topics: ['Why console.log is not enough', 'Winston: levels and JSON', 'Morgan request logs', 'Correlation IDs', 'What not to log; Lab 13'] },
    {
      type: 'keyidea', icon: 'LuScrollText',
      statement: 'In production you cannot attach a debugger. Logs are how you find out what happened. Structured logs are JSON lines with a timestamp, a level, a message and fields, so a tool can search “all errors for request 3f2a…” instead of you scrolling text.',
      sub: 'One request ID on every line from one request lets you follow it through routes, services, cache and jobs.',
    },
    {
      type: 'code', title: 'A Winston logger', lang: 'js', file: 'server/src/lib/logger.js',
      code: `import winston from 'winston';

const { combine, timestamp, errors, json, colorize, simple } =
  winston.format;
const isProd = process.env.NODE_ENV === 'production';

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL ?? (isProd ? 'info' : 'debug'),
  defaultMeta: { service: 'taskflow-api' },
  format: combine(timestamp(), errors({ stack: true }), json()),
  transports: [
    new winston.transports.Console({
      format: isProd ? json() : combine(colorize(), simple()),
    }),
  ],
});

// usage
logger.info('task created', { taskId: t.id, groupId: t.group });
logger.error('report failed', { jobId, err });`,
      points: ['JSON in production, readable locally.', 'Level from an environment variable.', 'Message plus fields, not one long string.'],
    },
    {
      type: 'table', title: 'Log levels: which one?',
      head: ['Level', 'Use for', 'Example'],
      widths: [0.14, 0.44, 0.42],
      rows: [
        ['error', 'Something failed and needs attention', 'Unhandled exception; job moved to failed'],
        ['warn', 'Unusual but handled', 'Redis down, served from MongoDB'],
        ['info', 'Normal business events', 'User signed up; report generated'],
        ['http', 'One line per request', 'GET /api/tasks 200 34 ms'],
        ['debug', 'Detail for developers', 'Cache key and hit or miss'],
      ],
      note: 'Production usually runs at info: debug lines are skipped without changing code.',
    },
    {
      type: 'code', title: 'Request IDs and Morgan into Winston', lang: 'js', file: 'server/src/middleware/requestLog.js',
      code: `import { randomUUID } from 'node:crypto';
import morgan from 'morgan';
import { logger } from '../lib/logger.js';

export function requestId(req, res, next) {
  req.id = req.get('X-Request-Id') ?? randomUUID();
  res.set('X-Request-Id', req.id);          // client can quote it
  req.log = logger.child({ requestId: req.id }); // tag every line
  next();
}

morgan.token('id', (req) => req.id);
export const httpLog = morgan(
  ':id :method :url :status :response-time ms',
  { stream: { write: (line) => logger.http(line.trim()) } },
);

// app.js
app.use(requestId);
app.use(httpLog);
// in a route:  req.log.info('task created', { taskId });`,
      codeW: 8.4,
      points: ['Reuse an incoming ID if there is one.', 'child() adds requestId to each line.', 'Morgan writes through Winston.'],
    },
    {
      type: 'code', title: 'What a request looks like in the logs', lang: 'js', file: 'logs (one JSON object per line)',
      code: `{"level":"http","message":"3f2a GET /api/groups/7/stats 200 9 ms",
 "service":"taskflow-api","timestamp":"2027-04-14T10:02:11Z"}

{"level":"debug","message":"cache hit","key":"stats:group:7",
 "requestId":"3f2a","service":"taskflow-api"}

{"level":"warn","message":"redis error","err":"ECONNREFUSED",
 "service":"taskflow-api","timestamp":"2027-04-14T10:05:40Z"}

{"level":"error","message":"report failed","jobId":"17",
 "err":{"message":"PDF timeout","stack":"Error: PDF timeout\\n…"},
 "requestId":"9b1c","service":"taskflow-api"}

// search examples (any log tool):
//   level = "error" AND service = "taskflow-api"
//   requestId = "9b1c"     -> every line of that request`,
      codeW: 8.4,
      points: ['Each line is one JSON object.', 'Fields are searchable.', 'Stacks stay in logs, not responses.'],
    },
    {
      type: 'table', title: 'What never goes in a log',
      head: ['Data', 'Why', 'Instead'],
      widths: [0.28, 0.36, 0.36],
      rows: [
        ['Passwords and password hashes', 'Logs are copied widely and kept long', 'Never log request bodies of auth routes'],
        ['JWTs, refresh tokens, API keys', 'Anyone with the log can log in as the user', 'Log the user ID, not the token'],
        ['OTPs and reset links', 'Direct account takeover', 'Log “reset requested” only'],
        ['Full card or Aadhaar numbers', 'Legal and contractual limits', 'Mask: last 4 digits at most'],
        ['Personal data beyond need', 'DPDP Act 2023: collect and keep only what you need', 'User IDs, not names and e-mails'],
      ],
      note: 'Add a redaction format as a safety net, but the real fix is not passing secrets to the logger.',
    },
    {
      type: 'code', title: 'A redaction safety net', lang: 'js', file: 'server/src/lib/logger.js',
      code: `const SECRET_KEYS = ['password', 'token', 'refreshToken',
                     'authorization', 'otp', 'apiKey'];

const redact = winston.format((info) => {
  for (const key of SECRET_KEYS) {
    if (key in info) info[key] = '[REDACTED]';
  }
  if (info.headers?.authorization) {
    info.headers = { ...info.headers, authorization: '[…]' };
  }
  return info;
});

// first in the chain: combine(redact(), timestamp(), …, json())
// error handler: log the detail, return a safe message
export function errorHandler(err, req, res, next) {
  req.log.error('unhandled', { err, path: req.path });
  res.status(err.status ?? 500)
    .json({ error: 'Something went wrong', requestId: req.id });
}`,
      codeW: 8.4,
      points: ['Redact before formatting.', 'The client gets an ID, not a stack.', 'Support can search that ID.'],
    },
    {
      type: 'lab', title: 'Lab 13: cache API responses in Redis', ref: 'T37 · Lab 13', time: '2 hours',
      goal: 'Cache two slow read routes of Mini Project 4 in Redis with sensible keys and TTLs, invalidate them on every write, and show the effect in logs and timings.',
      steps: [
        'Run Redis in Docker; add the cached() helper.',
        'Cache group stats and the group task list.',
        'Invalidate on create, update and delete; test it.',
        'Log hit or miss at debug; measure before and after.',
      ],
      deliver: 'Branch with the cache, tests for the helper and for invalidation, and a short before/after timing table; trainer sign-off.',
      visual: { kind: 'terminal', title: 'npm run dev', lines: ['debug cache miss stats:group:7', 'http  GET /stats 200 418 ms', 'debug cache hit  stats:group:7', 'http  GET /stats 200 6 ms', 'info  task created t81', 'debug cache miss stats:group:7'] },
    },
    {
      type: 'mistakes', title: 'Logging mistakes',
      items: [
        { bad: 'Logging the whole user object as one string.', fix: 'Dumps personal data into one unsearchable string. Log { userId } as a field.' },
        { bad: 'Debug level left on in production.', fix: 'Huge, costly logs that may hold sensitive detail. Set LOG_LEVEL=info.' },
        { bad: 'Sending err.stack in the JSON response.', fix: 'Leaks internals to attackers. Log the stack; return a request ID.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Redis was down but the request was served from MongoDB. Which level?', options: ['error', 'warn', 'info', 'debug'], answer: 1, why: 'Unusual and worth seeing, but handled.' },
      { q: 'Why tag each log line with a request ID?', options: ['It is required by Winston', 'To follow one request across many lines', 'To make logs smaller', 'To hide user IDs'], answer: 1, why: 'Search one ID to see the whole story.' },
    ] },
  ],
  recap: [
    'Cache-aside: check Redis, on a miss query MongoDB and store with a TTL; Redis failure must not break requests.',
    'Put everything that changes the answer in the key; invalidate with delete-on-write or versioned keys.',
    'BullMQ queues slow, retryable work; workers run separately with attempts, back-off and idempotent handlers.',
    'Winston writes JSON logs with levels; Morgan logs each request; a request ID ties the lines together.',
    'Never log passwords, tokens, OTPs or excess personal data; return a request ID instead of a stack.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Cache the category list for 10 minutes and log hit or miss.', 'Add X-Request-Id to every response and show it in the React error toast.'] },
    { level: 'Core', items: ['Queue the “task assigned” e-mail with BullMQ and five retries.', 'Write a test proving a task update invalidates the stats key.'] },
    { level: 'Stretch', items: ['A weekly summary e-mail as a repeatable job every Monday at 08:00.', 'Prevent a cache stampede with a short Redis lock (SET NX EX).'] },
  ],
  next: {
    cards: [
      { icon: 'LuContainer', k: 'Next week', t: 'Docker images and Dockerfiles, Docker Compose for app, MongoDB and Redis, then microservices basics.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 12 tests passing; Lab 13 caching with invalidation merged.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Your app now needs Node, MongoDB, Redis and a worker. How would a new teammate get all four running in five minutes?' },
    ],
  },
};
