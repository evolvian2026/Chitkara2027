// Full Stack Engineering, week 10: full-stack CRUD, errors and upload progress. Sessions 26–28.
module.exports = {
  weekTitle: 'Full-stack CRUD, errors and uploads',
  outcomes: [
    { icon: 'LuDatabase', t: 'Wire create, read, update and delete from a React screen to Express and MongoDB.' },
    { icon: 'LuZap', t: 'Choose between optimistic and pessimistic updates, and roll back when a request fails.' },
    { icon: 'LuTriangleAlert', t: 'Return one error shape from the API and show it with error boundaries and toasts.' },
    { icon: 'LuUpload', t: 'Upload files with a progress bar, a preview, a cancel button and server-side limits.' },
    { icon: 'LuFlaskConical', t: 'Finish lab 9 (cloud uploads and hardening) and lab 10 (React connected through env vars and a proxy).' },
  ],
  roadmap: [
    { icon: 'LuKeyRound', k: 'Week 9', t: 'Integration and auth', s: 'Proxy, auth context, protected routes.' },
    { icon: 'LuMapPin', k: 'This week', t: 'CRUD, errors, uploads', s: 'Optimistic UI, toasts, progress bars.' },
    { icon: 'LuSearch', k: 'Week 11', t: 'Search and real-time', s: 'Filters, pagination, Socket.io.' },
    { icon: 'LuFlaskConical', k: 'Labs 9–10', t: 'Uploads and wiring', s: 'Cloud storage, hardening, env vars.' },
  ],
  body: [
    // ---------------- Session 26 ----------------
    { type: 'divider', n: 26, icon: 'LuDatabase', topics: ['CRUD across the stack', 'Loading, empty and error states', 'Pessimistic updates', 'Optimistic updates and rollback', 'Lab 9: uploads to cloud storage'] },
    {
      type: 'keyidea', icon: 'LuDatabase',
      statement: 'A CRUD screen is four small round trips: list, create, edit and delete. Each one has the same life cycle on the client: idle, loading, success or error. Model those states on purpose and the screen never feels broken.',
      sub: 'Our running example is a task board for a student club: tasks with a title, owner and status.',
    },
    {
      type: 'table', title: 'One resource, four operations',
      head: ['Action in the UI', 'Request', 'Server does', 'Response'],
      widths: [0.24, 0.24, 0.3, 0.22],
      rows: [
        ['Open the board', 'GET /api/tasks?page=1', 'find() with limit and skip', '200 + list'],
        ['Add a task', 'POST /api/tasks', 'validate, create', '201 + new task'],
        ['Edit or tick a task', 'PATCH /api/tasks/:id', 'validate, findByIdAndUpdate', '200 + updated task'],
        ['Delete a task', 'DELETE /api/tasks/:id', 'check owner, delete', '204, no body'],
      ],
      note: 'Return the saved document from POST and PATCH so the client can use the server’s _id and timestamps.',
    },
    {
      type: 'code', title: 'The Express routes', lang: 'js', file: 'routes/tasks.js',
      code: `router.get("/", requireAuth, async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const tasks = await Task.find({ club: req.user.club })
    .sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20);
  res.json(tasks);
});

router.post("/", requireAuth, validate(taskSchema),
  async (req, res) => {
    const owner = req.user.id;
    const task = await Task.create({ ...req.body, owner });
    res.status(201).json(task);
  });

router.patch("/:id", requireAuth, async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, owner: req.user.id },  // owner check
    req.body, { new: true, runValidators: true });
  if (!task) throw new AppError(404, "NOT_FOUND", "No such task");
  res.json(task);
});`,
      codeW: 8.4,
      points: ['Filter by owner in the query itself.', 'runValidators applies schema rules to updates.', 'Express 5 forwards async errors.'],
    },
    {
      type: 'diagram', title: 'Four states every list needs',
      visual: { kind: 'boxes', nodes: [
        { id: 'l', x: 0, y: 0, w: 46, h: 40, t: 'Loading', s: 'skeleton rows, not a blank page', tone: 'sky' },
        { id: 'e', x: 54, y: 0, w: 46, h: 40, t: 'Empty', s: '“No tasks yet” + Add button', tone: 'warn' },
        { id: 'x', x: 0, y: 56, w: 46, h: 40, t: 'Error', s: 'message + Retry button', tone: 'bad' },
        { id: 's', x: 54, y: 56, w: 46, h: 40, t: 'Success', s: 'the list itself', tone: 'good' },
      ], edges: [] },
      side: { head: 'Rules of thumb', items: ['Never show “0 tasks” while still loading.', 'Keep old data visible during a refetch.', 'Disable buttons while saving.', 'Every error offers a next step.'] },
    },
    {
      type: 'code', title: 'A list with loading, empty and error', lang: 'js', file: 'TaskList.jsx',
      code: `export default function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState("loading");

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const { data } = await api.get("/tasks");
      setTasks(data);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (status === "loading") return <Skeleton rows={5} />;
  if (status === "error") return <ErrorBox onRetry={load} />;
  if (tasks.length === 0) return <EmptyState />;
  const rows = tasks.map(t => <TaskRow key={t._id} task={t} />);
  return <ul>{rows}</ul>;
}`,
      codeW: 8.4,
      points: ['One status variable, not three booleans.', 'Retry reuses the same load function.', 'TanStack Query does this for you later.'],
    },
    {
      type: 'compare', title: 'Pessimistic or optimistic?', vs: true,
      cols: [
        { head: 'Pessimistic', icon: 'LuHourglass', tone: 'sky', items: ['Wait for the server, then update the UI', 'Simple and always correct', 'Feels slow on a 300 ms network', 'Best for payments, deletes of big things'] },
        { head: 'Optimistic', icon: 'LuZap', tone: 'good', items: ['Update the UI first, send the request', 'Feels instant', 'Must roll back if the server says no', 'Best for likes, ticks, reorders'] },
      ],
      verdict: 'Be optimistic when failure is rare and easy to undo; be pessimistic when a wrong screen would mislead or cost money.',
    },
    {
      type: 'diagram', title: 'An optimistic tick, then a failure',
      visual: { kind: 'seq', actors: ['User', 'React state', 'API'], msgs: [
        { a: 0, b: 1, t: 'tick task' },
        { a: 1, b: 1, t: 'done = true now' },
        { a: 1, b: 2, t: 'PATCH /tasks/7' },
        { a: 2, b: 1, t: '500 error', dash: true },
        { a: 1, b: 1, t: 'restore old value' },
        { a: 1, b: 0, t: 'toast: not saved', dash: true },
      ] },
      side: { head: 'The three steps', items: ['Save a copy of the old state.', 'Apply the change immediately.', 'On error: put the copy back and tell the user.'] },
    },
    {
      type: 'code', title: 'Optimistic update with rollback', lang: 'js', file: 'useTasks.js',
      code: `async function toggleDone(id) {
  const before = tasks;                          // 1. snapshot
  setTasks(ts => ts.map(t =>
    t._id === id ? { ...t, done: !t.done } : t   // 2. apply now
  ));
  try {
    const task = before.find(t => t._id === id);
    await api.patch(\`/tasks/\${id}\`, { done: !task.done });
  } catch (err) {
    setTasks(before);                            // 3. roll back
    toast.error(errorMessage(err));
  }
}

async function addTask(input) {                  // pessimistic
  setSaving(true);
  try {
    const { data } = await api.post("/tasks", input);
    setTasks(ts => [data, ...ts]);               // server's _id
  } finally { setSaving(false); }
}`,
      codeW: 8.4,
      points: ['Snapshot before changing anything.', 'Create waits: it needs the server’s _id.', 'finally re-enables the button either way.'],
    },
    {
      type: 'table', title: 'Lab 9: from local disk to cloud storage',
      head: ['', 'Week 8: Multer to disk', 'Lab 9: cloud storage'],
      widths: [0.22, 0.38, 0.4],
      rows: [
        ['Where files live', 'uploads/ folder on the API server', 'An S3-compatible bucket (S3, R2, Cloudinary)'],
        ['Scaling', 'Lost when the container restarts', 'Survives restarts; shared by all servers'],
        ['Upload path', 'Browser → API → disk', 'Browser → API → bucket, or straight to the bucket'],
        ['What MongoDB stores', 'File path', 'Object key, URL, size and MIME type'],
      ],
      note: 'Keep bucket credentials in server environment variables only. The browser never sees them.',
    },
    {
      type: 'code', title: 'Lab 9: Multer in memory, then the bucket', lang: 'js', file: 'routes/upload.js',
      code: `const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },        // 5 MB
  fileFilter: (req, file, cb) =>
    cb(null, ["image/png", "image/jpeg"].includes(file.mimetype)),
});

router.post("/avatar", requireAuth, upload.single("file"),
  async (req, res) => {
    if (!req.file)
      throw new AppError(415, "BAD_TYPE", "PNG or JPEG only");
    const key = \`avatars/\${randomUUID()}\`;   // not the filename
    await s3.send(new PutObjectCommand({
      Bucket: process.env.BUCKET,
      Key: key,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
    }));
    await User.updateOne({ _id: req.user.id }, { avatarKey: key });
    res.status(201).json({ key });
  });`,
      codeW: 8.4,
      points: ['Random keys: never trust the original filename.', 'Size limit enforced before upload completes.', 'Store the key, build URLs when needed.'],
    },
    { type: 'quiz', questions: [
      { q: 'Which action suits an optimistic update best?', options: ['Paying a fee', 'Ticking a task as done', 'Deleting an account', 'Creating a record that needs a server ID'], answer: 1, why: 'It rarely fails and is easy to undo.' },
      { q: 'What must an optimistic update do when the request fails?', options: ['Reload the page', 'Ignore it', 'Restore the snapshot and tell the user', 'Retry forever'], answer: 2, why: 'Roll back to the saved copy and show a message.' },
    ] },

    // ---------------- Session 27 ----------------
    { type: 'divider', n: 27, icon: 'LuTriangleAlert', topics: ['One error shape for the whole API', 'A central error handler', 'Error boundaries in React', 'Toast notifications', 'Lab 9: hardening checklist'] },
    {
      type: 'keyidea', icon: 'LuTriangleAlert',
      statement: 'If every route invents its own error format, every screen needs its own error code. Agree on one JSON shape for errors, produce it in one place on the server, and read it in one place on the client.',
      sub: 'Users need a clear message and a next step. Developers need a code and a request ID to find the log line.',
    },
    {
      type: 'table', title: 'One error shape',
      head: ['Status', 'code', 'message (shown to the user)', 'details'],
      widths: [0.12, 0.24, 0.38, 0.26],
      rows: [
        ['400', 'VALIDATION_FAILED', 'Please fix the highlighted fields.', '[{ field: "title", msg: "Required" }]'],
        ['401', 'NOT_SIGNED_IN', 'Your session ended. Please sign in again.', '–'],
        ['403', 'FORBIDDEN', 'You can only edit your own tasks.', '–'],
        ['404', 'NOT_FOUND', 'That task no longer exists.', '–'],
        ['429', 'RATE_LIMITED', 'Too many requests. Try again in a minute.', 'retryAfter: 60'],
        ['500', 'INTERNAL', 'Something went wrong on our side.', 'requestId only'],
      ],
      note: 'Every body: { error: { code, message, details?, requestId } }. Never send stack traces in production.',
    },
    {
      type: 'code', title: 'A central error handler', lang: 'js', file: 'middleware/errors.js',
      code: `export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message); Object.assign(this, { status, code, details });
  }
}
export function errorHandler(err, req, res, next) {
  if (err.name === "ZodError") {
    const details = err.issues.map(i =>
      ({ field: i.path.join("."), msg: i.message }));
    err = new AppError(400, "VALIDATION_FAILED",
      "Please fix the highlighted fields.", details);
  }
  const status = err.status || 500;
  const server = status >= 500;
  if (server) req.log.error({ err, id: req.id }); // full detail
  res.status(status).json({ error: {
    code: err.code || "INTERNAL",
    message: server ? "Something went wrong." : err.message,
    details: err.details, requestId: req.id,
  } });
}`,
      codeW: 8.4,
      points: ['Routes just throw new AppError(…).', 'Registered last: app.use(errorHandler).', '500s hide detail but log everything.'],
    },
    {
      type: 'code', title: 'Reading errors in one place', lang: 'js', file: 'lib/errors.js',
      code: `export function errorMessage(err) {
  if (err.code === "ERR_CANCELED") return null;   // user cancelled
  if (!err.response) return "You appear to be offline.";
  return err.response.data?.error?.message
      ?? "Something went wrong. Please try again.";
}

export function fieldErrors(err) {
  const details = err.response?.data?.error?.details ?? [];
  return Object.fromEntries(details.map(d => [d.field, d.msg]));
}

// in a form
try {
  await api.post("/tasks", values);
  toast.success("Task added");
} catch (err) {
  setErrors(fieldErrors(err));          // red text under fields
  const msg = errorMessage(err);
  if (msg) toast.error(msg);
}`,
      codeW: 8.4,
      points: ['No network vs server error: different messages.', 'Field errors go next to the field.', 'Cancelled requests show nothing.'],
    },
    {
      type: 'compare', title: 'Error boundaries catch what, exactly?', vs: true,
      cols: [
        { head: 'Caught by a boundary', icon: 'LuShield', tone: 'good', items: ['Errors thrown while rendering', 'Errors in lifecycle methods', 'A crash in a child component tree', 'Shows a fallback instead of a white screen'] },
        { head: 'Not caught', icon: 'LuShieldOff', tone: 'bad', items: ['Event handlers (use try/catch)', 'async code and promises', 'Errors in the boundary itself', 'Server-side errors'] },
      ],
      verdict: 'Boundaries are the safety net for rendering bugs. API errors still need try/catch and a toast.',
    },
    {
      type: 'code', title: 'An error boundary around each page', lang: 'js', file: 'App.jsx',
      code: `import { ErrorBoundary } from "react-error-boundary";

function PageCrashed({ error, resetErrorBoundary }) {
  return (
    <div role="alert" className="crash">
      <h2>This page hit a problem</h2>
      <p>Your other pages still work. Try again, or go home.</p>
      <button onClick={resetErrorBoundary}>Try again</button>
      <Link to="/">Home</Link>
    </div>
  );
}

<Route path="/tasks" element={
  <ErrorBoundary FallbackComponent={PageCrashed}
                 onError={(e) => reportError(e)}
                 resetKeys={[location.pathname]}>
    <TaskBoard />
  </ErrorBoundary>
} />`,
      points: ['One boundary per page keeps the shell alive.', 'resetKeys clears it when the route changes.', 'onError sends the crash to your logs.'],
    },
    {
      type: 'table', title: 'Toasts: when to use them',
      head: ['Situation', 'Feedback', 'Why'],
      widths: [0.32, 0.3, 0.38],
      rows: [
        ['Saved, deleted, copied', 'Success toast, 3 s', 'Confirms an action that has no other visible result'],
        ['Network or server error', 'Error toast, stays until closed', 'User must notice; offer Retry'],
        ['Form field invalid', 'Inline text, no toast', 'The fix belongs next to the field'],
        ['Deleted a task', 'Toast with Undo, 5 s', 'Cheaper than a confirm dialog'],
      ],
      note: 'Libraries such as react-hot-toast or sonner handle stacking and timers. Add role="status" for screen readers.',
    },
    {
      type: 'steps', title: 'Lab 9: hardening checklist',
      steps: [
        { icon: 'LuGauge', head: 'Rate limits', text: 'express-rate-limit: strict on /auth, looser on reads; return 429 in the error shape.' },
        { icon: 'LuGlobe', head: 'CORS', text: 'Allow only the client origin from an env var; credentials: true for cookies.' },
        { icon: 'LuHardHat', head: 'Helmet', text: 'app.use(helmet()) for security headers; check them in DevTools.' },
        { icon: 'LuListChecks', head: 'Validation', text: 'Zod schemas on every body and query; reject unknown fields.' },
      ],
    },
    {
      type: 'mistakes', title: 'Error-handling mistakes',
      items: [
        { bad: 'Sending err.stack to the browser.', fix: 'Log it on the server; send a friendly message and a requestId.' },
        { bad: 'A toast for every field error.', fix: 'Show field errors inline; keep toasts for whole-action results.' },
        { bad: 'Expecting an error boundary to catch a failed fetch.', fix: 'Boundaries catch render errors only. Use try/catch for requests.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Where should a 500 error’s stack trace go?', options: ['In the JSON response', 'In an alert box', 'In the server log, linked by requestId', 'Nowhere'], answer: 2, why: 'Users get a safe message; developers find the log by ID.' },
      { q: 'Which error does a React error boundary catch?', options: ['A rejected axios promise', 'A throw inside an onClick handler', 'A throw while rendering a child', 'A 404 from the API'], answer: 2, why: 'Boundaries catch render and lifecycle errors only.' },
    ] },

    // ---------------- Session 28 ----------------
    { type: 'divider', n: 28, icon: 'LuUpload', topics: ['Upload progress with Axios', 'Image previews', 'Cancelling an upload', 'Server-side limits', 'Lab 10: env vars and the proxy'] },
    {
      type: 'diagram', title: 'An upload, from picker to bucket',
      visual: { kind: 'flow', steps: [
        { t: 'Pick file', s: 'input type="file"' },
        { t: 'Check & preview', s: 'type, size, object URL' },
        { t: 'Upload', s: 'FormData + progress events' },
        { t: 'Server checks', s: 'Multer limits, MIME, auth' },
        { t: 'Store', s: 'bucket key saved in MongoDB' },
      ] },
      side: { head: 'Users expect', items: ['To see the image before sending.', 'A real progress bar on big files.', 'A way to cancel.', 'A clear reason if it is rejected.'] },
    },
    {
      type: 'code', title: 'Preview before upload', lang: 'js', file: 'AvatarPicker.jsx',
      code: `const MAX = 5 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg"];
function AvatarPicker({ onPick }) {
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  function handleChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!TYPES.includes(file.type)) return setError("PNG/JPEG");
    if (file.size > MAX) return setError("Max 5 MB");
    setError(""); onPick(file);
    setPreview(URL.createObjectURL(file));   // local, instant
  }
  return (<>
    <input type="file" accept={TYPES} onChange={handleChange} />
    {error && <p className="err">{error}</p>}
    {preview && <img src={preview} alt="Preview" width={96} />}
  </>);
}`,
      codeW: 8.4,
      points: ['Client checks are for speed, not security.', 'Object URLs need revoking.', 'accept= filters the file dialog.'],
    },
    {
      type: 'code', title: 'Progress and cancel with Axios', lang: 'js', file: 'useUpload.js',
      code: `export function useUpload() {
  const [percent, setPercent] = useState(0);
  const [state, setState] = useState("idle");
  const ctrl = useRef(null);
  async function start(file) {
    const form = new FormData(); form.append("file", file);
    ctrl.current = new AbortController();
    setState("uploading"); setPercent(0);
    try {
      await api.post("/upload/avatar", form, {
        signal: ctrl.current.signal,
        onUploadProgress: (e) =>
          setPercent(Math.round(100 * e.loaded / e.total)),
      });
      setState("done");
    } catch (err) {
      setState(err.code === "ERR_CANCELED" ? "idle" : "error");
    }
  }
  const cancel = () => ctrl.current?.abort();
  return { percent, state, start, cancel };
}`,
      codeW: 8.4,
      points: ['Do not set Content-Type: Axios adds the boundary.', 'abort() rejects with ERR_CANCELED.', 'Progress measures bytes sent, not saved.'],
    },
    {
      type: 'diagram', title: 'What the user sees',
      visual: { kind: 'array', rows: [
        { label: '0.4 s', values: ['██', '', '', '', '', '', '', '', '', ''], hot: [0] },
        { label: '1.2 s', values: ['██', '██', '██', '██', '', '', '', '', '', ''], hot: [0, 1, 2, 3] },
        { label: '2.1 s', values: ['██', '██', '██', '██', '██', '██', '██', '██', '', ''], hot: [0, 1, 2, 3, 4, 5, 6, 7] },
        { label: '2.6 s', values: ['██', '██', '██', '██', '██', '██', '██', '██', '██', '██'], hot: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
      ], caption: 'A 4 MB photo: 10%, 40%, 80%, 100%. At 100% show “Processing…” until the server replies.' },
      side: { head: 'Accessible progress', items: ['<progress value={percent} max="100">', 'Text label: “40% uploaded”.', 'Cancel button next to the bar.', 'Announce done or failed.'] },
    },
    {
      type: 'table', title: 'Server-side limits: the real defence',
      head: ['Check', 'Where', 'Response when it fails'],
      widths: [0.3, 0.4, 0.3],
      rows: [
        ['File size', 'multer limits.fileSize', '413, FILE_TOO_LARGE'],
        ['Number of files', 'limits.files, upload.array(…, 5)', '400, TOO_MANY_FILES'],
        ['MIME type', 'fileFilter, plus magic bytes (file-type)', '415, UNSUPPORTED_TYPE'],
        ['Who may upload', 'requireAuth before Multer', '401 before any bytes are stored'],
        ['Request rate', 'rate limiter on /upload', '429, RATE_LIMITED'],
      ],
      note: 'The browser’s file.type comes from the extension and can be faked. Check the bytes on the server.',
    },
    {
      type: 'code', title: 'Turning Multer errors into the error shape', lang: 'js', file: 'middleware/errors.js',
      code: `const MULTER_ERRORS = {
  LIMIT_FILE_SIZE: [413, "FILE_TOO_LARGE", "Max size is 5 MB."],
  LIMIT_FILE_COUNT: [400, "TOO_MANY_FILES", "Up to 5 files."],
  LIMIT_UNEXPECTED_FILE: [400, "BAD_FIELD", "Use field “file”."],
};

export function uploadErrors(err, req, res, next) {
  if (!(err instanceof multer.MulterError)) return next(err);
  const [status, code, message] = MULTER_ERRORS[err.code]
    ?? [400, "UPLOAD_FAILED", "Upload failed."];
  next(new AppError(status, code, message));
}

// app.js: order matters
app.use("/api/upload", uploadRouter);
app.use(uploadErrors);
app.use(errorHandler);`,
      codeW: 8.4,
      points: ['Multer throws MulterError with a code.', 'Map each code to a friendly message.', 'Then hand over to the central handler.'],
    },
    {
      type: 'diagram', title: 'Lab 10: React wired to the API',
      visual: { kind: 'filetree', nameW: 2.5, items: [
        { t: 'client/', d: 0 },
        { t: '.env.development', d: 1, s: 'VITE_API_URL=/api', hot: true },
        { t: '.env.production', d: 1, s: 'VITE_API_URL=https://api…', hot: true },
        { t: 'vite.config.js', d: 1, s: 'proxy /api → :4000', hot: true },
        { t: 'src/lib/api.js', d: 1, s: 'baseURL from import.meta.env' },
        { t: 'server/', d: 0 },
        { t: '.env', d: 1, s: 'secrets; never committed' },
        { t: '.env.example', d: 1, s: 'keys only; committed' },
      ] },
      side: { head: 'Lab 10 checks', items: ['No URL is hard-coded in components.', 'Dev uses the proxy: no CORS errors.', 'Only VITE_ variables reach the browser.', 'Secrets live only in server/.env.'] },
    },
    {
      type: 'mistakes', title: 'Upload and wiring mistakes',
      items: [
        { bad: 'Setting Content-Type: multipart/form-data by hand.', fix: 'Let Axios set it; it adds the boundary the server needs.' },
        { bad: 'Trusting the client’s 5 MB check.', fix: 'Anyone can call the API directly. Enforce limits in Multer.' },
        { bad: 'Putting the bucket secret in VITE_ variables.', fix: 'Everything with VITE_ ships to the browser. Keep secrets on the server.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which Axios option reports upload progress?', options: ['onProgress', 'onUploadProgress', 'progress: true', 'onDownloadProgress'], answer: 1, why: 'It receives loaded and total bytes as the body is sent.' },
      { q: 'Why check file type on the server if the client already does?', options: ['It is faster', 'The client check can be bypassed or faked', 'Browsers cannot read file types', 'Multer needs it to start'], answer: 1, why: 'Anyone can send any bytes straight to the API.' },
    ] },
    {
      type: 'lab', title: 'Labs 9–10: uploads, hardening and wiring', ref: 'T26–28 · Labs 9–10', time: '3 sessions',
      goal: 'Add cloud uploads with progress to the task board, harden the API, and connect React to it through environment variables and the Vite proxy.',
      steps: [
        'Avatar upload: Multer memory storage to a bucket, key in MongoDB.',
        'Client: preview, progress bar, cancel, and friendly errors.',
        'Harden: rate limits, CORS from env, Helmet, Zod, one error shape.',
        'Wire: .env files, proxy, api.js baseURL; no hard-coded URLs.',
      ],
      deliver: 'Repository with client/ and server/, a working upload demo video, .env.example files and a hardening checklist in the README.',
      visual: { kind: 'terminal', title: 'server log', lines: ['POST /api/upload/avatar 201', 'POST /api/upload/avatar 413', 'PATCH /api/tasks/7 200', 'POST /api/auth/login 429', 'GET /api/tasks?page=2 200'] },
    },
  ],
  recap: [
    'Model every request as loading, error, empty or success, with one status variable.',
    'Optimistic updates snapshot, apply, and roll back on error; creates usually wait.',
    'One error shape from one handler on the server, read by one helper on the client.',
    'Error boundaries catch render crashes; requests need try/catch and toasts.',
    'Uploads need preview, progress, cancel and server-side limits that the client cannot skip.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Add an empty state and a Retry button to your list page.', 'Make the delete button optimistic with an Undo toast.'] },
    { level: 'Core', items: ['Map Zod errors to inline field messages in your create form.', 'Add a progress bar and Cancel to your avatar upload.'] },
    { level: 'Stretch', items: ['Upload straight to the bucket with a presigned URL.', 'Rewrite the list with TanStack Query and its onMutate rollback.'] },
  ],
  next: {
    cards: [
      { icon: 'LuSearch', k: 'Next week', t: 'Search, filters and pagination; form UX polish; then WebSockets with Socket.io.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 9 and 10 signed off: uploads, hardening and env-based wiring.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Your task list has 10,000 rows. What breaks first, and how would you notice?' },
    ],
  },
};
