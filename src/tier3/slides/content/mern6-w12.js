// Full Stack Engineering, week 12: Socket.io rooms and auth, unit tests with Jest, API tests with Supertest. Sessions 32–34.
module.exports = {
  weekTitle: 'Real-time rooms and automated testing',
  outcomes: [
    { icon: 'LuMessagesSquare', t: 'Scope live events with rooms and namespaces for chat and notifications.' },
    { icon: 'LuLock', t: 'Authenticate socket connections with the same JWT as the REST API.' },
    { icon: 'LuLoader', t: 'Handle loading, empty and error states with error boundaries and toasts.' },
    { icon: 'LuTestTube', t: 'Write Jest unit tests with clear structure, matchers, mocks and fake timers.' },
    { icon: 'LuServerCog', t: 'Test Express routes with Supertest, an in-memory database and coverage reports.' },
  ],
  roadmap: [
    { icon: 'LuRadio', k: 'Week 11', t: 'Search, forms, sockets', s: 'Pagination, validation, Socket.io I.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Real-time and testing', s: 'Rooms, socket auth, Jest, Supertest.' },
    { icon: 'LuGauge', k: 'Week 13', t: 'Performance and jobs', s: 'Redis caching, BullMQ, structured logs.' },
    { icon: 'LuFlaskConical', k: 'Labs 11–12', t: 'Project 4 and live features', s: 'States, demo, chat or notifications.' },
  ],
  body: [
    // ---------------- Session 32 ----------------
    { type: 'divider', n: 32, icon: 'LuMessagesSquare', topics: ['Rooms and namespaces', 'Authenticating sockets', 'Live chat for a group', 'Personal notifications', 'Lab 11: loading, errors and toasts'] },
    {
      type: 'keyidea', icon: 'LuMessagesSquare',
      statement: 'A room is a named group of sockets on the server. A socket can join many rooms, and io.to(room).emit reaches only the sockets in it. Group A’s chat goes to room "group:A", so group B never receives it.',
      sub: 'Answer to last week’s question. Rooms live only on the server: a client cannot list or join a room unless your code puts it there.',
    },
    {
      type: 'code', title: 'Authenticating the socket connection', lang: 'js', file: 'server/socket/auth.js',
      code: `import jwt from 'jsonwebtoken';

// runs once per connection, before 'connection' fires
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('LOGIN_REQUIRED'));
  try {
    const p = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    });
    socket.data.userId = p.sub;  // trusted from here on
    socket.data.role = p.role;
    next();
  } catch {
    next(new Error('BAD_TOKEN'));  // client sees connect_error
  }
});

io.on('connection', socket => {
  socket.join(\`user:\${socket.data.userId}\`);  // personal room
});`,
      points: ['Same secret and algorithm as REST.', 'Never trust a userId sent in an event.', 'Every user joins their own room.'],
    },
    {
      type: 'code', title: 'Connecting from React with the token', lang: 'js', file: 'client/src/socket.js',
      code: `import { io } from 'socket.io-client';
import { getAccessToken, refreshAccessToken } from './auth';

export const socket = io(import.meta.env.VITE_API_URL, {
  autoConnect: false,  // connect after login
  withCredentials: true,
  auth: cb => cb({ token: getAccessToken() }),  // fresh
});

socket.on('connect_error', async err => {
  if (err.message !== 'BAD_TOKEN') return;
  await refreshAccessToken();  // week 9 refresh flow
  socket.connect();  // retry with a new token
});

// in AuthProvider:
//   on login  -> socket.connect()
//   on logout -> socket.disconnect()`,
      points: ['auth as a function: fresh token on reconnect.', 'Refresh once, then retry.', 'Disconnect on logout.'],
    },
    {
      type: 'code', title: 'Group chat with rooms', lang: 'js', file: 'server/socket/chat.js',
      code: `io.on('connection', socket => {
  const userId = socket.data.userId;
  socket.on('group:join', async (groupId, ack) => {
    if (!await Group.exists({ _id: groupId, members: userId }))
      return ack({ ok: false, error: 'NOT_MEMBER' });
    socket.join(\`group:\${groupId}\`);
    const recent = await Message.find({ group: groupId })
      .sort({ _id: -1 }).limit(30).lean();
    ack({ ok: true, messages: recent.reverse() });
  });
  socket.on('group:leave', id => socket.leave(\`group:\${id}\`));
  socket.on('chat:send', async ({ groupId, text }, ack) => {
    const room = \`group:\${groupId}\`;
    if (!socket.rooms.has(room)) return ack({ ok: false });
    const clean = String(text ?? '').trim().slice(0, 1000);
    if (!clean) return ack({ ok: false, error: 'EMPTY' });
    const msg = await Message.create(
      { group: groupId, author: userId, text: clean });
    io.to(room).emit('chat:new', msg);  // everyone in the group
    ack({ ok: true });
  });
});`,
      codeW: 8.4,
      points: ['Check membership before join.', 'Only room members may send.', 'Save first, then emit.'],
    },
    {
      type: 'diagram', title: 'One chat message, step by step',
      visual: { kind: 'seq', actors: ['Asha (client)', 'Server', 'MongoDB', 'Room group:7'], msgs: [
        { a: 0, b: 1, t: "emit('chat:send', text)" },
        { a: 1, b: 1, t: 'is Asha in group:7?' },
        { a: 1, b: 2, t: 'Message.create()' },
        { a: 2, b: 1, t: 'saved message', dash: true },
        { a: 1, b: 3, t: "io.to('group:7').emit('chat:new')" },
        { a: 1, b: 0, t: 'ack({ ok: true })', dash: true },
      ] },
      side: { head: 'Why this order', items: ['The check stops outsiders posting.', 'Saving first means a reload shows it.', 'Asha is in the room: she gets chat:new too.', 'The ack clears her “sending…” state.'] },
    },
    {
      type: 'table', title: 'Rooms or namespaces?',
      head: ['', 'Room', 'Namespace'],
      widths: [0.22, 0.39, 0.39],
      rows: [
        ['What it is', 'A server-side group of sockets', 'A separate channel on one connection: /chat, /admin'],
        ['Who decides', 'Server: socket.join(name)', 'Client: io(URL + "/admin")'],
        ['Typical use', 'One chat group, one board, one user', 'Separate features with their own auth'],
        ['Middleware', 'Shared with the namespace', 'Each has its own io.of("/admin").use()'],
        ['How many', 'Thousands, created on demand', 'A handful, defined in code'],
      ],
      note: 'Start with the default namespace and rooms. Add a namespace only when a feature needs different auth, like an admin dashboard.',
    },
    {
      type: 'code', title: 'Personal notifications from REST routes', lang: 'js', file: 'server/routes/comments.js',
      code: `router.post('/:taskId/comments', requireAuth, async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task)
    return res.status(404).json({ error: { code: 'NOT_FOUND' } });

  const comment = await Comment.create({ task: task.id,
    author: req.user.id, text: req.body.text });

  if (String(task.owner) !== req.user.id) {
    const note = await Notification.create({ user: task.owner,
      kind: 'comment', task: task.id, read: false });
    req.app.get('io')
      .to(\`user:\${task.owner}\`)  // only the owner
      .emit('notify', note);
  }
  res.status(201).json(comment);
});`,
      codeW: 8.4,
      points: ['Store it: offline users see it later.', 'Emit to the personal room.', 'All the owner’s tabs get it.'],
    },
    {
      type: 'code', title: 'A React hook for one chat room', lang: 'js', file: 'client/src/hooks/useGroupChat.js',
      code: `export function useGroupChat(groupId) {
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    socket.emit('group:join', groupId, res => {
      if (res.ok) setMessages(res.messages);
      else setError(res.error);
    });
    const onNew = msg => setMessages(m => [...m, msg]);
    socket.on('chat:new', onNew);
    return () => {
      socket.off('chat:new', onNew);
      socket.emit('group:leave', groupId);
    };
  }, [groupId]);

  const send = text => socket.timeout(5000)
    .emitWithAck('chat:send', { groupId, text });
  return { messages, error, send };
}`,
      points: ['Join on mount, leave on unmount.', 'Changing groupId re-runs the effect.', 'send returns a promise.'],
    },
    {
      type: 'mistakes', title: 'Room and socket auth mistakes',
      items: [
        { bad: 'socket.on("join", room => socket.join(room)) with no checks.', fix: 'Anyone can read any room. Check membership on the server first.' },
        { bad: 'Trusting { userId } sent inside an event.', fix: 'Use socket.data.userId, set from the verified token in io.use.' },
        { bad: 'Emitting before saving the message.', fix: 'A failed save leaves ghost messages. Save, then emit the saved document.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which call reaches only members of group 7?', options: ["io.emit('chat:new')", "socket.emit('chat:new')", "io.to('group:7').emit('chat:new')", "socket.broadcast.emit('chat:new')"], answer: 2, why: 'to(room) scopes the emit to that room.' },
      { q: 'Where should a socket’s user id come from?', options: ['The event payload', 'A query string', 'The verified token in io.use', 'localStorage'], answer: 2, why: 'Only the verified token is trustworthy.' },
    ] },
    {
      type: 'code', title: 'Lab 11: an error boundary and list states', lang: 'js', file: 'client/src/components/ErrorBoundary.jsx',
      code: `export class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { logError(error, info); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="panel">
        <p>Something went wrong on this page.</p>
        <button onClick={() => this.setState({ error: null })}>
          Try again
        </button>
      </div>
    );
  }
}
function TaskList({ q }) {               // q = useQuery result
  if (q.isLoading) return <SkeletonRows count={5} />;
  if (q.error) return <ErrorPanel onRetry={q.refetch} />;
  if (!q.data.items.length) return <EmptyState />;
  return q.data.items.map(t => <TaskRow key={t.id} task={t} />);
}`,
      codeW: 8.4,
      points: ['Boundaries catch render errors only.', 'Fetch errors: show a panel with Retry.', 'Four states: loading, error, empty, data.'],
    },

    // ---------------- Session 33 ----------------
    { type: 'divider', n: 33, icon: 'LuTestTube', topics: ['Why automated tests', 'Jest setup and test structure', 'Matchers and test.each', 'Mocking modules and functions', 'Lab 11: project demo'] },
    {
      type: 'keyidea', icon: 'LuTestTube',
      statement: 'A test is code that runs your code and checks the result. Unit tests check one function in isolation: fast, many and precise. They let you change code without fear, because a broken behaviour shows up in seconds instead of in front of a user.',
      sub: 'Arrange the inputs, Act by calling the code, Assert on the result. One behaviour per test.',
    },
    {
      type: 'table', title: 'The testing pyramid',
      head: ['Level', 'Checks', 'Speed', 'Tool this week'],
      widths: [0.2, 0.4, 0.16, 0.24],
      rows: [
        ['Unit', 'One function or module, dependencies mocked', 'ms', 'Jest'],
        ['Integration', 'Routes, middleware and a real (test) database', '10–100 ms', 'Jest + Supertest'],
        ['End-to-end', 'The whole app in a browser, as a user', 'seconds', 'Playwright (later)'],
      ],
      note: 'Many unit tests, fewer integration tests, a handful of end-to-end tests.',
    },
    {
      type: 'code', title: 'Setting up Jest', lang: 'js', file: 'server/package.json + babel.config.cjs',
      code: `// npm i -D jest babel-jest @babel/preset-env supertest
//        mongodb-memory-server

// package.json
"scripts": {
  "test": "jest",
  "test:watch": "jest --watch",
  "coverage": "jest --coverage"
},
"jest": { "testEnvironment": "node" }

// babel.config.cjs: lets Jest read import/export
module.exports = {
  presets: [['@babel/preset-env',
             { targets: { node: 'current' } }]],
};

// files: src/utils/query.js -> src/utils/query.test.js`,
      codeW: 8.4,
      points: ['babel-jest makes jest.mock work with imports.', 'Tests sit next to the code.', '--watch reruns on save.'],
    },
    {
      type: 'code', title: 'Testing a pure function', lang: 'js', file: 'src/utils/query.test.js',
      code: `import { parseListQuery } from './query.js';   // week 11

describe('parseListQuery', () => {
  it('uses defaults when nothing is given', () => {
    expect(parseListQuery({})).toEqual(
      { page: 1, limit: 20, sort: '-createdAt', q: '' });
  });

  it('clamps limit to 1..100', () => {
    expect(parseListQuery({ limit: '500' }).limit).toBe(100);
    expect(parseListQuery({ limit: '0' }).limit).toBe(1);
  });

  test.each([
    ['title', 'title'],
    ['-dueDate', '-dueDate'],
    ['password', '-createdAt'],             // not allow-listed
  ])('sort=%s becomes %s', (input, expected) => {
    expect(parseListQuery({ sort: input }).sort).toBe(expected);
  });
});`,
      points: ['describe groups; it names a behaviour.', 'toEqual compares objects deeply.', 'test.each: one test per row.'],
    },
    {
      type: 'table', title: 'Matchers you will use most',
      head: ['Matcher', 'Passes when', 'Example'],
      widths: [0.3, 0.36, 0.34],
      rows: [
        ['toBe(v)', 'Same value (===)', 'expect(n).toBe(3)'],
        ['toEqual(obj)', 'Same shape and values, deeply', 'expect(user).toEqual({ id: 1 })'],
        ['toMatchObject(obj)', 'Contains at least these fields', 'expect(res.body).toMatchObject({ ok: true })'],
        ['toThrow(msg)', 'The function throws', 'expect(() => f()).toThrow("Invalid")'],
        ['resolves / rejects', 'A promise settles that way', 'await expect(p).rejects.toThrow()'],
        ['toHaveBeenCalledWith', 'A mock got these arguments', 'expect(send).toHaveBeenCalledWith("a@b.in")'],
      ],
      note: 'Prefix .not to invert any matcher: expect(list).not.toContain(id).',
    },
    {
      type: 'code', title: 'Mocking a module in a service test', lang: 'js', file: 'src/services/task.service.test.js',
      code: `import { createTask } from './task.service.js';
import Task from '../models/Task.js';
import { sendMail } from '../lib/mailer.js';
jest.mock('../models/Task.js');  // auto-mock every export
jest.mock('../lib/mailer.js');
beforeEach(() => jest.clearAllMocks());
it('saves the task and e-mails the assignee', async () => {
  Task.create.mockResolvedValue({ id: 't1', title: 'Report' });
  const task = await createTask(
    { title: 'Report', assignee: 'meera@example.com' }, 'u1');
  expect(Task.create).toHaveBeenCalledWith(
    expect.objectContaining({ title: 'Report', owner: 'u1' }));
  expect(sendMail).toHaveBeenCalledTimes(1);
  expect(task.id).toBe('t1');
});

it('does not e-mail when saving fails', async () => {
  Task.create.mockRejectedValue(new Error('db down'));
  const p = createTask({ title: 'X' }, 'u1');
  await expect(p).rejects.toThrow('db down');
  expect(sendMail).not.toHaveBeenCalled();
});`,
      codeW: 8.4,
      points: ['No database, no real e-mail.', 'mockResolvedValue fakes a result.', 'Test the failure path too.'],
    },
    {
      type: 'code', title: 'jest.fn, spies and fake timers', lang: 'js', file: 'src/utils/debounce.test.js',
      code: `import { debounce } from './debounce.js';
describe('debounce', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  it('calls once, after the last call, with its args', () => {
    const fn = jest.fn();
    const d = debounce(fn, 300);
    d('a'); d('ab'); d('abc');
    expect(fn).not.toHaveBeenCalled();
    jest.advanceTimersByTime(300);         // no real waiting
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('abc');
  });
});

it('warns about a slow request', () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation();
  logTiming('/api/tasks', 2500);
  expect(warn.mock.calls[0][0]).toMatch(/slow/);
  warn.mockRestore();
});`,
      points: ['jest.fn records every call.', 'Fake timers skip the wait.', 'spyOn wraps a real method; restore it.'],
    },
    {
      type: 'mistakes', title: 'Unit testing mistakes',
      items: [
        { bad: 'One giant test that checks ten things.', fix: 'One behaviour per test, so a failure names exactly what broke.' },
        { bad: 'Mocks leaking between tests.', fix: 'jest.clearAllMocks() in beforeEach, and restore spies.' },
        { bad: 'Testing implementation details, like private variables.', fix: 'Test inputs and outputs; refactors should not break tests.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'expect({ a: 1 }).toBe({ a: 1 }) …', options: ['Passes', 'Fails: different objects', 'Throws a syntax error', 'Is skipped'], answer: 1, why: 'toBe uses ===; use toEqual for objects.' },
      { q: 'jest.useFakeTimers() lets you…', options: ['Speed up the CPU', 'Advance setTimeout without waiting', 'Mock the database', 'Run tests in parallel'], answer: 1, why: 'advanceTimersByTime runs due timers instantly.' },
    ] },
    {
      type: 'cards', title: 'Lab 11: Mini Project 4 demo checklist',
      cards: [
        { icon: 'LuUpload', head: 'Uploads', text: 'Type and size checked on the server; progress bar; preview after upload.' },
        { icon: 'LuSearch', head: 'Search and filters', text: 'Debounced search and filters kept in the URL; back button works.' },
        { icon: 'LuListOrdered', head: 'Pagination', text: 'Pages or Load more; empty and last-page states handled.' },
        { icon: 'LuPresentation', head: 'Demo', text: 'Three minutes: one role, then the other; show one error being handled.' },
      ],
    },

    // ---------------- Session 34 ----------------
    { type: 'divider', n: 34, icon: 'LuServerCog', topics: ['Splitting app and server', 'A test database', 'Testing routes with Supertest', 'Auth-protected routes', 'Coverage; Lab 12 live features'] },
    {
      type: 'keyidea', icon: 'LuServerCog',
      statement: 'Integration tests send real HTTP requests through your Express app: routing, middleware, validation and the database together. Supertest calls the app directly, without opening a port, so the tests are fast and never clash.',
      sub: 'To make that possible, app.js builds and exports the app; server.js is the only file that calls listen().',
    },
    {
      type: 'code', title: 'Split app.js from server.js', lang: 'js', file: 'server/src/app.js, server/src/server.js',
      code: `// app.js: build the app, no listen, no DB connect
import express from 'express';
import taskRoutes from './routes/tasks.js';
import { errorHandler } from './middleware/errors.js';

export const app = express();
app.use(express.json());
app.use('/api/tasks', taskRoutes);
app.use(errorHandler);

// server.js: the only file with side effects
import mongoose from 'mongoose';
import { createServer } from 'node:http';
import { app } from './app.js';
import { attachSockets } from './socket/index.js';

await mongoose.connect(process.env.MONGO_URL);
const httpServer = createServer(app);
attachSockets(httpServer, app);
httpServer.listen(process.env.PORT ?? 4000);`,
      points: ['Tests import app.js only.', 'No port, no real database.', 'Sockets attach in server.js.'],
    },
    {
      type: 'code', title: 'An in-memory test database', lang: 'js', file: 'server/test/db.js',
      code: `import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod;
export async function connectTestDb() {
  mongod = await MongoMemoryServer.create();   // fresh, private
  await mongoose.connect(mongod.getUri());
}

export async function clearTestDb() {
  const all = Object.values(mongoose.connection.collections);
  await Promise.all(all.map(c => c.deleteMany({})));
}

export async function closeTestDb() {
  await mongoose.disconnect();
  await mongod.stop();
}
// in each test file:
// beforeAll(connectTestDb); afterEach(clearTestDb);
// afterAll(closeTestDb);`,
      points: ['A real MongoDB, in memory.', 'Empty between tests: no order effects.', 'Never point tests at Atlas.'],
    },
    {
      type: 'code', title: 'Testing routes with Supertest', lang: 'js', file: 'server/test/tasks.test.js',
      code: `import request from 'supertest';
import { app } from '../src/app.js';
import * as db from './db.js';
import { tokenFor } from './helpers.js';

beforeAll(db.connectTestDb);
afterEach(db.clearTestDb);
afterAll(db.closeTestDb);
const auth = { Authorization: \`Bearer \${tokenFor('u1')}\` };

it('creates a task and returns 201', async () => {
  const res = await request(app).post('/api/tasks')
    .set(auth).send({ title: 'Write report' });
  expect(res.status).toBe(201);
  expect(res.body).toMatchObject({ title: 'Write report' });
});
it('rejects an empty title with 422', async () => {
  const res = await request(app).post('/api/tasks')
    .set(auth).send({ title: '' });
  expect(res.status).toBe(422);
  expect(res.body.error.fields.title).toBeDefined();
});`,
      codeW: 8.4,
      points: ['request(app): no port needed.', 'Check status and body.', 'JWT_SECRET comes from a test .env file.'],
    },
    {
      type: 'code', title: 'Testing auth-protected routes', lang: 'js', file: 'server/test/auth-routes.test.js',
      code: `// helpers.js
export const tokenFor = (id, role = 'member', exp = '5m') =>
  jwt.sign({ sub: id, role }, process.env.JWT_SECRET,
           { algorithm: 'HS256', expiresIn: exp });
const bearer = t => ({ Authorization: \`Bearer \${t}\` });

it('401 without a token', async () => {
  const res = await request(app).get('/api/tasks');
  expect(res.status).toBe(401);
});
it('401 with an expired token', async () => {
  const res = await request(app).get('/api/tasks')
    .set(bearer(tokenFor('u1', 'member', -10)));
  expect(res.status).toBe(401);
});
it('404 when deleting someone else’s task', async () => {
  const t = await Task.create({ title: 'Mine', owner: 'u1' });
  const res = await request(app).delete(\`/api/tasks/\${t.id}\`)
    .set(bearer(tokenFor('u2')));
  expect(res.status).toBe(404);
  expect(await Task.exists({ _id: t.id })).toBeTruthy();
});`,
      codeW: 8.4,
      points: ['Sign test tokens with the test secret.', 'Cover missing, expired, wrong owner.', 'Check the data did not change.'],
    },
    {
      type: 'table', title: 'What to test for each route',
      head: ['Case', 'Example request', 'Expect'],
      widths: [0.26, 0.44, 0.3],
      rows: [
        ['Happy path', 'POST /api/tasks with a valid body', '201 and the saved task'],
        ['Invalid input', 'Empty title, unknown field', '422 with field errors'],
        ['No or bad token', 'No Authorization header', '401'],
        ['Wrong role', 'Member calls an admin route', '403'],
        ['Not found / not yours', 'Delete another user’s task', '404, data unchanged'],
        ['List behaviour', '?q=report&page=2&limit=5', 'Right items, total and page'],
      ],
      note: 'Seed only what each test needs, inside the test, so it reads top to bottom.',
    },
    {
      type: 'diagram', title: 'Reading a coverage report',
      visual: { kind: 'terminal', title: 'npm run coverage', lines: ['File          %Stmts %Branch', 'routes/tasks   94.1   87.5', 'services/task  100    100', 'middleware     91.7   83.3', 'utils/query    100    92.9', 'All files      93.8   86.4', 'Tests: 41 passed, 41 total'] },
      side: { head: 'Use it well', items: ['Lines run is not behaviour checked.', 'Low branch %: an if/else path untested.', 'Set a floor: coverageThreshold 80%.', 'Open coverage/lcov-report to see red lines.'] },
    },
    {
      type: 'mistakes', title: 'Integration testing mistakes',
      items: [
        { bad: 'Tests share one database and depend on order.', fix: 'Clear collections after each test and seed inside the test.' },
        { bad: 'app.listen() inside app.js.', fix: 'Jest hangs or ports clash. Export the app; listen only in server.js.' },
        { bad: 'Chasing 100% coverage with assertion-free tests.', fix: 'A test that asserts nothing proves nothing. Aim for meaningful cases.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why does Supertest not need app.listen()?', options: ['It mocks Express', 'It calls the app on an internal ephemeral server', 'It uses the browser', 'It reads the routes file'], answer: 1, why: 'request(app) binds a temporary server for each request.' },
      { q: 'A user deletes someone else’s task. Our API should return…', options: ['200', '204', '404', '500'], answer: 2, why: 'The owner filter finds nothing: 404, and nothing is deleted.' },
    ] },
    {
      type: 'lab', title: 'Lab 12: live chat or notifications', ref: 'T34 · Lab 12', time: '2 hours',
      goal: 'Add one real-time feature to Mini Project 4 with authenticated sockets and rooms, and cover its REST side with Supertest.',
      steps: [
        'Authenticate sockets in io.use with the access token.',
        'Build group chat rooms or personal notifications.',
        'Persist messages or notifications; load recent on join.',
        'Write Supertest tests for the related routes.',
      ],
      deliver: 'Feature working in two browser windows, tests passing with a coverage report, and a short demo video; trainer sign-off.',
      visual: { kind: 'terminal', title: 'npm test', lines: ['PASS test/tasks.test.js', 'PASS test/auth-routes.test.js', 'PASS test/comments.test.js', 'PASS src/utils/query.test.js', 'Tests: 41 passed, 41 total', 'Time:  3.2 s'] },
    },
  ],
  recap: [
    'Rooms scope events: one per group, one per user. Check membership before join.',
    'Authenticate sockets once in io.use with the same JWT; trust socket.data, not payloads.',
    'Every list has four states, loading, error, empty and data; error boundaries catch render crashes.',
    'Jest unit tests: arrange, act, assert; mock modules, spy on functions, fake the clock.',
    'Supertest drives the exported app against an in-memory database; test 401, 403, 404 and 422 too.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Write five test.each cases for a slugify() helper.', 'Add an unread notification badge that updates live.'] },
    { level: 'Core', items: ['Supertest the list route: search, page and limit.', 'Show “Asha is typing…” to the room only, with a 2 s timeout.'] },
    { level: 'Stretch', items: ['Test a Socket.io handler with socket.io-client against a test server.', 'Add a coverageThreshold of 80% and make CI fail below it.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGauge', k: 'Next week', t: 'Caching with Redis, background jobs with BullMQ and structured logging.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 11 demo done; Lab 12 live feature with passing tests.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Your dashboard runs the same slow aggregate query 500 times a minute. What could you avoid doing?' },
    ],
  },
};
