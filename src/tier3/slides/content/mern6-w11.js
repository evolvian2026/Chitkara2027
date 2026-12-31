// Full Stack Engineering, week 11: search, filters, pagination, form UX and Socket.io basics. Sessions 29–31.
module.exports = {
  weekTitle: 'Search, form UX and real-time basics',
  outcomes: [
    { icon: 'LuSearch', t: 'Design a list API with search, filters, sorting and pagination driven by query parameters.' },
    { icon: 'LuListOrdered', t: 'Choose between offset and cursor pagination, and debounce search on the client.' },
    { icon: 'LuShieldCheck', t: 'Validate forms on the client and the server with one shared schema, accessibly.' },
    { icon: 'LuBug', t: 'Debug with the Network tab, the console and React DevTools, step by step.' },
    { icon: 'LuRadio', t: 'Push live updates with Socket.io: events, broadcasts and acknowledgements.' },
  ],
  roadmap: [
    { icon: 'LuUpload', k: 'Week 10', t: 'CRUD, errors, uploads', s: 'Optimistic UI, toasts, progress bars.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Search, forms, sockets', s: 'Pagination, validation, Socket.io I.' },
    { icon: 'LuMessagesSquare', k: 'Week 12', t: 'Real-time and testing', s: 'Rooms, Jest and Supertest.' },
    { icon: 'LuFlaskConical', k: 'Labs 10–11', t: 'Auth UI and project 4', s: 'Protected routes; plan and CRUD.' },
  ],
  body: [
    // ---------------- Session 29 ----------------
    { type: 'divider', n: 29, icon: 'LuSearch', topics: ['The URL as the source of truth', 'Server-side filtering and sorting', 'Offset vs cursor pagination', 'Debounced search', 'Lab 10: login, logout and auth context'] },
    {
      type: 'keyidea', icon: 'LuSearch',
      statement: 'Never send 10,000 rows to the browser and filter them there. The client describes what it wants in the query string; the server filters, sorts and returns one page. The URL then holds the whole view, so it can be bookmarked, shared and restored with Back.',
      sub: '/tasks?q=report&status=open&sort=-dueDate&page=2&limit=20',
    },
    {
      type: 'table', title: 'A query-parameter contract for list endpoints',
      head: ['Parameter', 'Example', 'Server rule'],
      widths: [0.18, 0.32, 0.5],
      rows: [
        ['q', 'q=report', 'Case-insensitive text search on title; trim; max 50 chars'],
        ['status', 'status=open,doing', 'Only values from an allow-list; comma = any of'],
        ['sort', 'sort=-dueDate', 'Allow-listed fields only; leading - means descending'],
        ['page, limit', 'page=2&limit=20', 'page ≥ 1; limit clamped to 1–100, default 20'],
        ['cursor', 'cursor=66f1c…', 'Opaque token from the last response (cursor mode)'],
      ],
      note: 'Write this down once and use it for every list in the app. Unknown parameters are ignored, never passed to MongoDB.',
    },
    {
      type: 'code', title: 'Filtering, sorting and paging in Express', lang: 'js', file: 'routes/tasks.js',
      code: `const SORTABLE = ['createdAt', 'dueDate', 'title'];
const STATUSES = ['open', 'doing', 'done'];
const clamp = (n, lo, hi, d) => Math.min(hi, Math.max(lo, +n || d));
router.get('/', requireAuth, async (req, res) => {
  const { q = '', status, sort = '-createdAt' } = req.query;
  const page = clamp(req.query.page, 1, 1e6, 1);
  const limit = clamp(req.query.limit, 1, 100, 20);
  const filter = { owner: req.user.id };
  if (q.trim())
    filter.title = { $regex: escapeRegex(q.trim()), $options: 'i' };
  if (status) filter.status =
    { $in: status.split(',').filter(s => STATUSES.includes(s)) };
  const field = sort.replace(/^-/, '');
  const dir = sort.startsWith('-') ? -1 : 1;
  const order = SORTABLE.includes(field) ? { [field]: dir }
                                         : { createdAt: -1 };
  const [items, total] = await Promise.all([
    Task.find(filter).sort(order)
      .skip((page - 1) * limit).limit(limit),
    Task.countDocuments(filter)]);
  res.json({ items, page, total, pages: Math.ceil(total / limit) });
});`,
      codeW: 8.4,
      points: ['Allow-lists stop injected operators.', 'escapeRegex stops ReDoS and odd matches.', 'Return totals for the pager.'],
    },
    {
      type: 'compare', title: 'Offset or cursor pagination?', vs: true,
      cols: [
        { head: 'Offset: page & limit', icon: 'LuHash', tone: 'sky', items: ['Jump to page 7 directly', 'skip(n) gets slower as n grows', 'Rows shift if items are added meanwhile', 'Good for admin tables with page numbers'] },
        { head: 'Cursor: after = last id', icon: 'LuArrowRightToLine', tone: 'good', items: ['Only next and previous, no jumping', 'Uses an index: fast at any depth', 'Stable when new items arrive', 'Good for feeds and infinite scroll'] },
      ],
      verdict: 'Page numbers for small, stable lists; cursors for long or fast-changing ones.',
    },
    {
      type: 'code', title: 'Cursor pagination', lang: 'js', file: 'routes/feed.js',
      code: `// GET /api/feed?limit=20&cursor=<last _id of the previous page>
router.get('/feed', requireAuth, async (req, res) => {
  const limit = Math.min(50, parseInt(req.query.limit) || 20);
  const { cursor } = req.query;
  const filter = {};
  if (cursor) {
    if (!mongoose.isValidObjectId(cursor))
      return res.status(400).json({ error: { code: 'BAD_CURSOR' } });
    filter._id = { $lt: cursor };  // older than the last seen
  }
  const items = await Post.find(filter)
    .sort({ _id: -1 })             // newest first, _id index
    .limit(limit + 1);             // one extra to detect "more"

  const hasMore = items.length > limit;
  if (hasMore) items.pop();
  res.json({
    items,
    nextCursor: hasMore ? items[items.length - 1]._id : null,
  });
});`,
      codeW: 8.4,
      points: ['Fetch limit + 1 to know if more exist.', 'ObjectIds sort by creation time.', 'nextCursor null means the end.'],
    },
    {
      type: 'diagram', title: 'Debounced search: wait until typing pauses',
      visual: { kind: 'seq', actors: ['User', 'Search box', 'API'], msgs: [
        { a: 0, b: 1, t: 'types r, e, p, o' },
        { a: 1, b: 1, t: 'restart 300 ms timer each key' },
        { a: 0, b: 1, t: 'pauses' },
        { a: 1, b: 2, t: 'GET ?q=repo (one call)' },
        { a: 0, b: 1, t: 'types r, t' },
        { a: 1, b: 2, t: 'abort old; GET ?q=report' },
        { a: 2, b: 1, t: 'latest results only', dash: true },
      ] },
      side: { head: 'Why both tricks', items: ['Debounce: 1 call, not 6.', 'Abort: a slow old reply cannot overwrite a newer one.', 'Server load drops sharply.', '250–400 ms feels instant.'] },
    },
    {
      type: 'code', title: 'Search state in the URL, debounced', lang: 'js', file: 'TaskList.jsx',
      code: `function useDebounce(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);  // restart on each change
  }, [value, ms]);
  return v;
}
export default function TaskList() {
  const [params, setParams] = useSearchParams();
  const [text, setText] = useState(params.get('q') ?? '');
  const q = useDebounce(text);
  const filters = Object.fromEntries(params);
  const { data, status } = useTasks({ ...filters, q });

  useEffect(() => {                // keep the URL in sync
    setParams(p => {
      if (q) p.set('q', q); else p.delete('q');
      p.set('page', '1');          // new search: first page
      return p;
    }, { replace: true });
  }, [q]);`,
      codeW: 8.4,
      points: ['Typed text vs debounced query.', 'New search resets to page 1.', 'useTasks aborts stale requests.'],
    },
    {
      type: 'table', title: 'Make the list query fast',
      head: ['Query pattern', 'Index', 'Why'],
      widths: [0.36, 0.34, 0.3],
      rows: [
        ['owner + status, sorted by dueDate', '{ owner: 1, status: 1, dueDate: 1 }', 'Equality fields first, then sort'],
        ['Feed newest first', '{ _id: -1 } (built in)', 'Cursor uses it directly'],
        ['Word search in title and notes', 'text index on title, notes', '$text is faster than $regex'],
        ['Prefix search on title', '{ title: 1 } with ^report', 'Anchored regex can use the index'],
      ],
      note: 'Check with Task.find(filter).sort(order).explain("executionStats"): look for IXSCAN, not COLLSCAN.',
    },
    {
      type: 'mistakes', title: 'Search and pagination mistakes',
      items: [
        { bad: 'Task.find(req.query) straight from the URL.', fix: '?status[$ne]=x becomes a MongoDB operator. Build the filter from allow-listed fields.' },
        { bad: 'Filtering the full list in React after fetching it all.', fix: 'Slow and leaks data. Filter and page on the server.' },
        { bad: 'Search fires on every keystroke with no abort.', fix: 'Debounce, and abort the previous request with AbortController.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which pagination stays fast on page 5,000?', options: ['skip and limit', 'Cursor on an indexed field', 'Fetching all and slicing', 'Random sampling'], answer: 1, why: 'The index jumps straight to the cursor; skip walks every row.' },
      { q: 'Why keep filters in the URL?', options: ['It is faster', 'Views can be shared, bookmarked and restored with Back', 'React requires it', 'It hides them from the server'], answer: 1, why: 'The URL becomes the state of the view.' },
    ] },

    // ---------------- Session 30 ----------------
    { type: 'divider', n: 30, icon: 'LuShieldCheck', topics: ['Validate twice, define once', 'Accessible forms', 'Debugging with DevTools', 'Lab 10: protected routes and role-based UI', 'ST2 syllabus complete'] },
    {
      type: 'keyidea', icon: 'LuShieldCheck',
      statement: 'Client validation is for the user: instant, friendly feedback. Server validation is for the truth: anyone can skip your form with curl. Do both, from one schema, so the rules never drift apart.',
      sub: 'Put the Zod schema in a shared package or folder that both the React app and the Express API import.',
    },
    {
      type: 'code', title: 'One schema, used on both sides', lang: 'js', file: 'shared/taskSchema.js',
      code: `import { z } from 'zod';
const yesterday = () => new Date(Date.now() - 864e5);

export const taskSchema = z.object({
  title: z.string().trim().min(3, 'At least 3 characters').max(80),
  dueDate: z.coerce.date().min(yesterday(), 'Date is in the past'),
  priority: z.enum(['low', 'medium', 'high']),
  notes: z.string().max(500).optional(),
});

// server: routes/tasks.js
router.post('/', requireAuth, (req, res, next) => {
  const parsed = taskSchema.safeParse(req.body);
  if (!parsed.success) {
    const fields = parsed.error.flatten().fieldErrors;
    return res.status(422)
      .json({ error: { code: 'VALIDATION', fields } });
  }
  req.body = parsed.data;  // trimmed, coerced
  next();
}, createTask);`,
      codeW: 8.4,
      points: ['Messages written once.', '422 with per-field errors.', 'The client imports the same file.'],
    },
    {
      type: 'code', title: 'The form: React Hook Form with Zod', lang: 'js', file: 'TaskForm.jsx',
      code: `export default function TaskForm({ onSaved }) {
  const { register, handleSubmit, setError, setFocus, formState } =
    useForm({ resolver: zodResolver(taskSchema), mode: 'onBlur' });
  const { errors, isSubmitting } = formState;

  const onSubmit = async values => {
    try {
      onSaved(await api.post('/tasks', values));
    } catch (err) {
      const fields = err.response?.data?.error?.fields ?? {};
      for (const [name, msgs] of Object.entries(fields))
        setError(name, { message: msgs[0] });
      setFocus(Object.keys(fields)[0] ?? 'title');
    }
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Field label="Title" error={errors.title}
             {...register('title')} />
      <button disabled={isSubmitting}>Save</button>
    </form>);
}`,
      codeW: 8.4,
      points: ['Validates on blur, not every key.', 'Server errors land on the same fields.', 'Button disabled while saving.'],
    },
    {
      type: 'table', title: 'Accessible form checklist',
      head: ['Rule', 'How', 'Who it helps'],
      widths: [0.3, 0.42, 0.28],
      rows: [
        ['Every input has a label', '<label htmlFor> or wrapping label', 'Screen readers; bigger click target'],
        ['Errors are announced', 'role="alert" on the message', 'Screen-reader users'],
        ['Errors are linked', 'aria-invalid and aria-describedby', 'Reader says the error with the field'],
        ['Focus the first error', 'setFocus after a failed submit', 'Keyboard users'],
        ['Not colour alone', 'Icon or text beside the red border', 'Colour-blind users'],
      ],
      note: 'Test with the keyboard only: Tab through the form, submit with Enter, read every error.',
    },
    {
      type: 'code', title: 'An accessible Field component', lang: 'js', file: 'Field.jsx',
      code: `const Field = forwardRef(function Field(props, ref) {
  const { label, error, ...input } = props;
  const id = useId();
  const errId = \`\${id}-error\`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        ref={ref}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? errId : undefined}
        {...input}
      />
      {error && (
        <p id={errId} role="alert" className="field-error">
          <AlertIcon aria-hidden="true" /> {error.message}
        </p>
      )}
    </div>
  );
});`,
      codeW: 8.4,
      points: ['useId gives unique, stable ids.', 'forwardRef lets RHF register it.', 'Icon is decorative: aria-hidden.'],
    },
    {
      type: 'steps', title: 'A debugging method that always works',
      steps: [
        { icon: 'LuRepeat', head: 'Reproduce', text: 'Find exact steps that fail every time. Write them down.' },
        { icon: 'LuNetwork', head: 'Split', text: 'Network tab: was the request right? Was the response right? Server or client?' },
        { icon: 'LuSearch', head: 'Inspect', text: 'Breakpoint, console or React DevTools on the side that is wrong.' },
        { icon: 'LuTestTube', head: 'Fix and guard', text: 'Fix the cause, re-run the steps, and add a test so it stays fixed.' },
      ],
    },
    {
      type: 'table', title: 'Which tool answers which question',
      head: ['Question', 'Tool', 'Look at'],
      widths: [0.38, 0.28, 0.34],
      rows: [
        ['Did the request go out? What came back?', 'Network tab', 'Status, payload, response, timing'],
        ['Why is this value wrong in the UI?', 'React DevTools: Components', 'Props, state, hooks of the component'],
        ['Why does the page feel slow?', 'React DevTools: Profiler', 'Which components re-render, and why'],
        ['Is my token or cookie there?', 'Application tab', 'Cookies, localStorage'],
        ['Where exactly does it throw?', 'Sources tab', 'Breakpoints, call stack, scope'],
      ],
    },
    {
      type: 'code', title: 'Lab 10: protected routes and role-based UI', lang: 'js', file: 'RequireAuth.jsx',
      code: `export function RequireAuth({ roles, children }) {
  const { user, loading } = useAuth();
  const from = useLocation();

  if (loading) return <Spinner label="Checking your session" />;
  if (!user)                            // not logged in
    return <Navigate to="/login" replace state={{ from }} />;
  if (roles && !roles.includes(user.role))   // wrong role
    return <Navigate to="/forbidden" replace />;
  return children;
}

// App.jsx
<Route path="/admin" element={
  <RequireAuth roles={['admin']}><AdminPage /></RequireAuth>} />

// role-based UI inside a page
{user.role === 'admin' && (
  <button onClick={deleteAll}>Delete all</button>
)}`,
      points: ['Wait for loading, or users flash to /login.', 'state.from returns them after login.', 'Hiding a button is not security.'],
    },
    {
      type: 'cards', title: 'ST2 syllabus is complete: lectures 17–30',
      cards: [
        { icon: 'LuServer', head: 'Express and MongoDB', text: 'Routing, middleware, Mongoose models, validation, error handling.' },
        { icon: 'LuKeyRound', head: 'Auth and security', text: 'Hashing, JWT and cookies, protected routes, rate limits, CORS, Helmet.' },
        { icon: 'LuUpload', head: 'Full-stack features', text: 'CRUD wiring, optimistic UI, uploads with progress, errors and toasts.' },
        { icon: 'LuSearch', head: 'This week', text: 'Search, filters, pagination, shared validation, accessible forms, debugging.' },
      ],
    },
    {
      type: 'mistakes', title: 'Form and access mistakes',
      items: [
        { bad: 'Trusting the client: no validation on the server.', fix: 'Validate every request body on the server, even if the form already did.' },
        { bad: 'Hiding the admin button and calling it access control.', fix: 'The API must check the role too: requireRole("admin") on the route.' },
        { bad: 'Placeholder text used instead of a label.', fix: 'Placeholders vanish on typing and are often not read. Use a real label.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why validate on the server if the form already validates?', options: ['For speed', 'Requests can be sent without the form', 'React needs it', 'To show nicer messages'], answer: 1, why: 'curl or Postman skips your form entirely.' },
      { q: 'Which attribute links an input to its error text?', options: ['aria-label', 'aria-describedby', 'aria-hidden', 'role="form"'], answer: 1, why: 'The reader announces the referenced text with the field.' },
    ] },

    // ---------------- Session 31 ----------------
    { type: 'divider', n: 31, icon: 'LuRadio', topics: ['Polling vs WebSockets', 'Socket.io server and client', 'Events and broadcasts', 'Acknowledgements', 'Lab 11: Mini Project 4 plan and CRUD'] },
    {
      type: 'compare', title: 'Three ways to get fresh data', vs: false,
      cols: [
        { head: 'Polling', icon: 'LuTimer', tone: 'warn', items: ['Ask every N seconds', 'Simple; wastes requests', 'Up to N s late'] },
        { head: 'Long polling', icon: 'LuHourglass', tone: 'sky', items: ['Server holds the request open', 'Fewer wasted calls', 'One reply per request'] },
        { head: 'WebSocket', icon: 'LuRadio', tone: 'good', items: ['One open, two-way connection', 'Server pushes instantly', 'Chat, presence, live boards'] },
      ],
      verdict: 'Socket.io uses WebSockets and falls back to long polling when a network blocks them.',
    },
    {
      type: 'diagram', title: 'What happens on the wire',
      visual: { kind: 'seq', actors: ['Browser', 'Socket.io server', 'Other clients'], msgs: [
        { a: 0, b: 1, t: 'HTTP upgrade request' },
        { a: 1, b: 0, t: '101 Switching Protocols', dash: true },
        { a: 0, b: 1, t: 'emit task:create {…}' },
        { a: 1, b: 0, t: 'ack { ok, id: 42 }', dash: true },
        { a: 1, b: 2, t: 'emit task:created {id: 42}' },
        { a: 1, b: 0, t: 'ping / pong heartbeat', dash: true },
      ] },
      side: { head: 'Key words', items: ['Event: a name plus data.', 'emit: send an event.', 'on: handle an event.', 'Ack: a reply callback.'] },
    },
    {
      type: 'code', title: 'A Socket.io server next to Express', lang: 'js', file: 'server/index.js',
      code: `import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';

const app = express();
const httpServer = createServer(app);  // one server for both
const io = new Server(httpServer, {
  cors: { origin: process.env.CLIENT_ORIGIN, credentials: true },
});

io.on('connection', socket => {
  console.log('connected', socket.id);

  socket.on('typing', ({ taskId }) => {
    // to everyone except the sender
    socket.broadcast.emit('typing', { taskId, by: socket.id });
  });
  socket.on('disconnect', why => console.log('left', why));
});

httpServer.listen(process.env.PORT ?? 4000);  // not app.listen!`,
      codeW: 8.4,
      points: ['Share one HTTP server.', 'broadcast skips the sender.', 'Same CORS origin as the API.'],
    },
    {
      type: 'code', title: 'Emit from REST routes too', lang: 'js', file: 'routes/tasks.js',
      code: `// make io reachable from routes
app.set('io', io);

router.post('/', requireAuth, validate(taskSchema),
  async (req, res) => {
    const owner = req.user.id;
    const task = await Task.create({ ...req.body, owner });
    req.app.get('io').emit('task:created', task);  // all update
    res.status(201).json(task);
  });

router.delete('/:id', requireAuth, async (req, res) => {
  const task = await Task.findOneAndDelete(
    { _id: req.params.id, owner: req.user.id });
  if (!task)
    return res.status(404).json({ error: { code: 'NOT_FOUND' } });
  req.app.get('io').emit('task:deleted', { id: task.id });
  res.status(204).end();
});`,
      codeW: 8.4,
      points: ['REST stays the source of truth.', 'Sockets only announce changes.', 'Next week: send only to a room.'],
    },
    {
      type: 'code', title: 'The React side', lang: 'js', file: 'client/src/socket.js',
      code: `// socket.js: one shared connection for the app
import { io } from 'socket.io-client';
export const socket = io(import.meta.env.VITE_API_URL, {
  withCredentials: true,
  autoConnect: false,                   // connect after login
});

// useLiveTasks.js
export function useLiveTasks(setTasks) {
  useEffect(() => {
    const onCreated = task => setTasks(ts => [task, ...ts]);
    const onDeleted = ({ id }) =>
      setTasks(ts => ts.filter(t => t._id !== id));
    socket.on('task:created', onCreated);
    socket.on('task:deleted', onDeleted);
    return () => {                      // remove on unmount
      socket.off('task:created', onCreated);
      socket.off('task:deleted', onDeleted);
    };
  }, [setTasks]);
}`,
      points: ['One socket, not one per component.', 'Always off() in the cleanup.', 'Functional setState avoids stale lists.'],
    },
    {
      type: 'code', title: 'Acknowledgements: did the server get it?', lang: 'js', file: 'ack.js',
      code: `// client: emit with a timeout and wait for the reply
async function createViaSocket(values) {
  try {
    const res = await socket.timeout(5000)
      .emitWithAck('task:create', values);
    if (!res.ok) throw new Error(res.error);
    return res.task;
  } catch (err) {  // timeout or server error
    toast.error('Not saved: ' + err.message);
  }
}

// server: the last argument is the callback
socket.on('task:create', async (values, ack) => {
  const parsed = taskSchema.safeParse(values);
  if (!parsed.success)
    return ack({ ok: false, error: 'Invalid task' });
  const owner = socket.data.userId;
  const task = await Task.create({ ...parsed.data, owner });
  socket.broadcast.emit('task:created', task);
  ack({ ok: true, task });
});`,
      codeW: 8.4,
      points: ['Like a response for one event.', 'Always set a timeout.', 'Validate socket data like a body.'],
    },
    {
      type: 'table', title: 'Who receives an emit?',
      head: ['Call', 'Goes to', 'Use for'],
      widths: [0.38, 0.32, 0.3],
      rows: [
        ['socket.emit(e, data)', 'This one client', 'Replies, private notices'],
        ['io.emit(e, data)', 'Every connected client', 'Global announcements'],
        ['socket.broadcast.emit(e, data)', 'Everyone except the sender', '“Asha is typing…”'],
        ['io.to(room).emit(e, data)', 'Clients in a room', 'One board or chat (week 12)'],
      ],
    },
    {
      type: 'mistakes', title: 'Socket.io mistakes',
      items: [
        { bad: 'socket.on inside a component with no cleanup.', fix: 'Each render adds another listener: duplicate messages. Call off() in useEffect cleanup.' },
        { bad: 'app.listen(4000) and new Server(4001).', fix: 'Attach Socket.io to the same http server as Express and listen once.' },
        { bad: 'io.emit with every user’s private data.', fix: 'io.emit reaches everyone. Send private data to one socket or a room.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'socket.broadcast.emit sends to…', options: ['Only the sender', 'Everyone including the sender', 'Everyone except the sender', 'One room'], answer: 2, why: 'broadcast excludes the socket that calls it.' },
      { q: 'What does an acknowledgement give you?', options: ['Encryption', 'A reply confirming the server handled the event', 'Automatic retries', 'A new room'], answer: 1, why: 'It is a callback the server calls with a result.' },
    ] },
    {
      type: 'cards', title: 'Lab 11: Mini Project 4 plan',
      cards: [
        { icon: 'LuLightbulb', head: 'Pick an app', text: 'Study-group board, club events, lost-and-found or your own idea with two roles.' },
        { icon: 'LuDatabase', head: 'Model it', text: 'Two or three Mongoose models, their fields and relations, on one page.' },
        { icon: 'LuRoute', head: 'API contract', text: 'Every route: method, path, body, response, auth and role.' },
        { icon: 'LuSquareCheck', head: 'First CRUD', text: 'One resource end to end: list with search and pages, create, edit, delete.' },
      ],
    },
    {
      type: 'lab', title: 'Lab 11: Mini Project 4 plan and CRUD', ref: 'T31 · Lab 11', time: '2 hours',
      goal: 'Plan a MERN app with two user roles, then build the first resource end to end with search, pagination and validation.',
      steps: [
        'Write the idea, roles, models and API contract in the README.',
        'Set up client/ and server/ with env files and the proxy.',
        'Build one resource: list, create, edit, delete.',
        'Add search, a status filter and pagination to its list.',
      ],
      deliver: 'Repository with the plan in README.md, one working resource and a short demo video; trainer sign-off on the plan.',
      visual: { kind: 'terminal', title: 'server log', lines: ['GET /api/events?q=hack 200', 'GET /api/events?page=2 200', 'POST /api/events 422', 'POST /api/events 201', 'DELETE /api/events/9 204'] },
    },
  ],
  recap: [
    'Lists are filtered, sorted and paged on the server, described by allow-listed query parameters.',
    'Offset pagination allows page jumps; cursor pagination stays fast and stable on long lists.',
    'Debounce search and abort stale requests; keep the view state in the URL.',
    'One Zod schema validates on both sides; forms need labels, linked errors and focus.',
    'Socket.io pushes events over one connection; clean up listeners and use acks with timeouts.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Add a status filter and sort dropdown that update the URL.', 'Tab through your login form and fix every accessibility gap.'] },
    { level: 'Core', items: ['Switch the activity feed to cursor pagination with Load more.', 'Show “someone else added a task” live with Socket.io.'] },
    { level: 'Stretch', items: ['Add a MongoDB text index and rank results by score.', 'Show online-user count with connection and disconnect events.'] },
  ],
  next: {
    cards: [
      { icon: 'LuMessagesSquare', k: 'Next week', t: 'Socket.io rooms, namespaces and auth; unit tests with Jest; API tests with Supertest.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 10 signed off; Mini Project 4 plan approved; ST2 syllabus complete.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Two study groups use the same app. How do you stop group A seeing group B’s live messages?' },
    ],
  },
};
