// Full Stack Engineering, week 8: API hardening and file uploads. Sessions 21–22.
module.exports = {
  weekTitle: 'API hardening and file uploads',
  outcomes: [
    { icon: 'LuGauge', t: 'Add rate limiting to an Express API, with a stricter limit on login.' },
    { icon: 'LuGlobe', t: 'Configure CORS for a known front-end origin, with cookies, and explain what CORS does not protect.' },
    { icon: 'LuShieldCheck', t: 'Set secure headers with Helmet and validate every request body with a schema.' },
    { icon: 'LuSyringe', t: 'Show how NoSQL and SQL injection work, and block both.' },
    { icon: 'LuUpload', t: 'Accept file uploads with Multer: limits, type checks and cloud storage in outline.' },
  ],
  roadmap: [
    { icon: 'LuKeyRound', k: 'Week 7', t: 'JWT, refresh tokens and RBAC', s: 'Tokens, rotation, middleware, roles.' },
    { icon: 'LuMapPin', k: 'This week', t: 'API hardening and uploads', s: 'Rate limits, CORS, Helmet, validation, Multer.' },
    { icon: 'LuLayers', k: 'Week 9', t: 'Full-stack integration', s: 'End-to-end auth, protected routes, role-based UI.' },
    { icon: 'LuFlaskConical', k: 'Labs 7–8', t: 'Swagger docs and auth', s: 'Documented API; bcrypt and JWT login.' },
  ],
  body: [
    // ---------------- Session 21 ----------------
    { type: 'divider', n: 21, icon: 'LuShieldCheck', topics: ['Rate limiting', 'CORS, properly configured', 'Helmet headers', 'Validation and injection', 'Lab 7: Swagger docs'] },
    {
      type: 'keyidea', icon: 'LuShieldCheck',
      statement: 'Every request that reaches your API could come from a script, not your React app. Treat each one as hostile: limit how often it can arrive, check where it came from, and validate everything it carries.',
      sub: 'Security is layers. No single middleware is enough; together they make an attack slow, noisy and mostly useless.',
    },
    {
      type: 'diagram', title: 'The middleware order that protects a route',
      visual: { kind: 'flow', steps: [
        { t: 'helmet()', s: 'secure headers' },
        { t: 'cors()', s: 'allowed origins' },
        { t: 'rateLimit', s: 'requests per window' },
        { t: 'express.json', s: 'size limit 10 kb' },
        { t: 'validate', s: 'schema check' },
        { t: 'route', s: 'business logic' },
      ] },
      side: { head: 'Why this order', items: ['Cheap checks run first and reject early.', 'The body is parsed only after the rate limit.', 'A size limit stops huge JSON bodies.', 'The route only ever sees clean data.'] },
    },
    {
      type: 'code', title: 'Rate limiting with express-rate-limit', lang: 'js', file: 'server/middleware/limits.js',
      code: `import rateLimit from "express-rate-limit";

// every API route: 100 requests per 15 minutes per IP
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",     // RateLimit-* headers
  legacyHeaders: false,
});

// login: 5 failed attempts per 15 minutes
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  message: { error: "Too many attempts, try later" },
});

app.use("/api", apiLimiter);
app.post("/api/auth/login", loginLimiter, login);`,
      points: ['Over the limit, the client gets 429 Too Many Requests.', 'A strict login limit slows password guessing.', 'With several servers, store counts in Redis.'],
    },
    {
      type: 'compare', title: 'What CORS is, and what it is not', vs: true,
      cols: [
        { head: 'CORS does', icon: 'LuCircleCheck', tone: 'good', items: ['Tell browsers which origins may read responses', 'Control whether cookies are sent cross-origin', 'Answer preflight OPTIONS requests', 'Stop other websites’ JavaScript reading your API'] },
        { head: 'CORS does not', icon: 'LuCircleX', tone: 'bad', items: ['Stop curl, Postman or scripts: they ignore it', 'Replace authentication', 'Protect against injection', 'Hide your API from anyone'] },
      ],
      verdict: 'CORS is a browser rule. It protects your users from other sites, not your server from attackers.',
    },
    {
      type: 'code', title: 'CORS for one front end, with cookies', lang: 'js', file: 'server/app.js',
      code: `import cors from "cors";
import helmet from "helmet";

const allowed = [process.env.CLIENT_URL];   // e.g. app URL

app.use(helmet());
app.use(cors({
  origin(origin, cb) {
    if (!origin || allowed.includes(origin))
      return cb(null, true);
    cb(new Error("Not allowed by CORS"));
  },
  credentials: true,                        // refresh cookie
  methods: ["GET", "POST", "PATCH", "DELETE"],
}));
app.use(express.json({ limit: "10kb" }));

// never: cors({ origin: "*", credentials: true })
// browsers reject it, and it would trust every site`,
      points: ['credentials: true is needed for the refresh cookie.', 'List origins exactly; no wildcards with cookies.', '!origin allows server-to-server calls and curl.'],
    },
    {
      type: 'table', title: 'What helmet() turns on',
      head: ['Header', 'Protects against', 'Effect'],
      widths: [0.32, 0.3, 0.38],
      rows: [
        ['Content-Security-Policy', 'Injected scripts (XSS)', 'Only listed sources may load scripts'],
        ['Strict-Transport-Security', 'Downgrade to HTTP', 'Browser uses HTTPS for a year'],
        ['X-Content-Type-Options', 'MIME sniffing', 'Files are treated as their declared type'],
        ['X-Frame-Options / frame-ancestors', 'Clickjacking', 'Your pages cannot be framed'],
        ['X-Powered-By (removed)', 'Fingerprinting', 'Stops advertising “Express”'],
      ],
      note: 'One line, app.use(helmet()), sets sensible defaults. Tune the CSP when you serve the React build from Express.',
    },
    {
      type: 'diagram', title: 'NoSQL injection: an object where a string belongs',
      visual: { kind: 'boxes', nodes: [
        { id: 'r', x: 0, y: 0, w: 46, h: 30, t: 'POST /login', s: '{ "email": "admin@shop.test", "password": { "$ne": "" } }', tone: 'bad' },
        { id: 'q', x: 54, y: 0, w: 46, h: 30, t: 'User.findOne(req.body)', s: 'password “not equal to empty”', tone: 'bad' },
        { id: 'x', x: 54, y: 46, w: 46, h: 22, t: 'Matches the admin', s: 'logged in, no password', tone: 'bad' },
        { id: 'f', x: 0, y: 46, w: 46, h: 22, t: 'Fix: validate types', s: 'password must be a string', tone: 'good' },
        { id: 's', x: 0, y: 80, w: 100, h: 18, t: 'Also: express-mongo-sanitize strips $ and . keys; never pass req.body straight to a query', tone: 'acc' },
      ], edges: [{ a: 'r', b: 'q' }, { a: 'q', b: 'x' }] },
      side: { head: 'The same idea in SQL', items: ['String-built SQL: "... WHERE email = \'" + email + "\'".', 'Input: \' OR 1=1 --', 'Fix: parameterised queries, always.', 'ORMs parameterise for you.'] },
    },
    {
      type: 'code', title: 'Validate every body with zod', lang: 'js', file: 'server/middleware/validate.js',
      code: `import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().email().toLowerCase(),
  password: z.string().min(8).max(72),
}).strict();                       // reject unknown fields

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success)
    return res.status(400).json({
      error: "Invalid input",
      fields: result.error.flatten().fieldErrors,
    });
  req.body = result.data;          // cleaned and typed
  next();
};

router.post("/register", validate(registerSchema), register);`,
      points: ['{ "$ne": "" } fails z.string(): injection blocked.', '.strict() stops a sneaky "role": "admin".', 'max(72): bcrypt ignores bytes after 72.'],
    },
    {
      type: 'table', title: 'Attack, symptom and fix',
      head: ['Attack', 'Example', 'Fix'],
      widths: [0.22, 0.4, 0.38],
      rows: [
        ['Brute-force login', '10,000 password guesses', 'Login rate limit; lock after failures'],
        ['NoSQL injection', '{ "$gt": "" } as a password', 'Schema validation; mongo-sanitize'],
        ['SQL injection', '\' OR 1=1 -- in a form', 'Parameterised queries or an ORM'],
        ['Mass assignment', '"role": "admin" in a sign-up body', 'Strict schemas; pick allowed fields'],
        ['Huge payloads', 'A 50 MB JSON body', 'express.json({ limit: "10kb" })'],
        ['Leaky errors', 'Stack traces in responses', 'Generic 500 message; log details'],
      ],
    },
    {
      type: 'steps', title: 'Lab 7: document the API with Swagger',
      steps: [
        { icon: 'LuFileCode', head: 'Describe', text: 'Write an OpenAPI 3 spec for auth, products and orders (from week 6).' },
        { icon: 'LuShield', head: 'Secure it', text: 'Add a bearerAuth scheme and mark which routes need it.' },
        { icon: 'LuTriangleAlert', head: 'Errors', text: 'Document 400, 401, 403 and 429 responses with examples.' },
        { icon: 'LuPlay', head: 'Try it', text: 'Serve /api/docs with swagger-ui-express and call each route.' },
      ],
    },
    {
      type: 'mistakes', title: 'Hardening mistakes',
      items: [
        { bad: 'cors({ origin: "*" }) to “fix” a CORS error.', fix: 'Name the front-end origin. A wildcard trusts every site and blocks cookies.' },
        { bad: 'Trusting the front end to validate.', fix: 'Anyone can call the API with curl. Validate on the server, every time.' },
        { bad: 'Sending err.stack to the client.', fix: 'It reveals files and libraries. Log it; return a generic message.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A script calls your API with curl. Does CORS stop it?', options: ['Yes, always', 'No: CORS is enforced by browsers only', 'Only for POST', 'Only with Helmet'], answer: 1, why: 'curl and scripts ignore CORS; use auth and rate limits on the server.' },
      { q: 'Which stops { "$ne": "" } as a password?', options: ['Helmet', 'CORS', 'A schema that requires a string', 'HTTPS'], answer: 2, why: 'An object fails z.string(), so the query never sees it.' },
    ] },

    // ---------------- Session 22 ----------------
    { type: 'divider', n: 22, icon: 'LuUpload', topics: ['multipart/form-data', 'Multer storage and limits', 'Checking type and size', 'Cloud storage in outline', 'Lab 8: bcrypt and JWT auth'] },
    {
      type: 'keyidea', icon: 'LuUpload',
      statement: 'JSON cannot carry a photo efficiently. File uploads use multipart/form-data: the body is split into parts, one per field or file. Multer parses those parts so your route gets req.file.',
      sub: 'An upload is untrusted input you store and later serve to others. Limit it, check it, rename it.',
    },
    {
      type: 'diagram', title: 'An upload, end to end',
      visual: { kind: 'seq', actors: ['React', 'Express + Multer', 'Storage', 'MongoDB'], msgs: [
        { a: 0, b: 1, t: 'POST …/42/image (FormData)' },
        { a: 1, b: 1, t: 'check size, type, count' },
        { a: 1, b: 2, t: 'save as 8f3a…c1.webp' },
        { a: 2, b: 1, t: 'URL', dash: true },
        { a: 1, b: 3, t: 'product.imageUrl = URL' },
        { a: 1, b: 0, t: '201 { imageUrl }', dash: true },
      ] },
      side: { head: 'Store a URL, not the file', items: ['Files go to disk or cloud storage.', 'MongoDB keeps only the URL and metadata.', 'Never use the client’s file name on disk.', 'Only the owner (or admin) may upload.'] },
    },
    {
      type: 'code', title: 'Sending a file from React', lang: 'js', file: 'client/src/ImageUpload.jsx',
      code: `export function ImageUpload({ productId, onDone }) {
  const [error, setError] = useState("");

  async function handleChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024)
      return setError("Max 2 MB");          // quick UX check

    const form = new FormData();
    form.append("image", file);              // field name
    const { data } = await api.post(
      \`/products/\${productId}/image\`, form); // no JSON header
    onDone(data.imageUrl);
  }

  return (<>
    <input type="file" accept="image/png,image/jpeg,image/webp"
           onChange={handleChange} />
    {error && <p role="alert">{error}</p>}
  </>);
}`,
      points: ['Axios sets the multipart boundary itself.', 'accept and the size check are for UX only.', 'The server repeats every check.'],
    },
    {
      type: 'code', title: 'Multer with limits and a type filter', lang: 'js', file: 'server/middleware/upload.js',
      code: `import multer from "multer";
import crypto from "node:crypto";
import path from "node:path";

const TYPES = { "image/png": ".png", "image/jpeg": ".jpg",
                "image/webp": ".webp" };

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) =>
    cb(null, crypto.randomUUID() + TYPES[file.mimetype]),
});

export const uploadImage = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) =>
    TYPES[file.mimetype] ? cb(null, true)
      : cb(new Error("Only PNG, JPEG or WebP")),
}).single("image");`,
      points: ['A random name blocks ../ tricks and overwrites.', 'fileSize stops a 2 GB upload mid-stream.', 'mimetype comes from the client: check magic bytes too.'],
    },
    {
      type: 'code', title: 'The upload route and its errors', lang: 'js', file: 'server/routes/products.js',
      code: `router.post("/:id/image",
  requireAuth, requirePermission("product:update"),
  (req, res, next) => uploadImage(req, res, (err) => {
    if (!err) return next();
    const code = err instanceof multer.MulterError ? 413 : 400;
    res.status(code).json({ error: err.message });
  }),
  async (req, res) => {
    if (!req.file)
      return res.status(400).json({ error: "No file" });
    const type = await fileTypeFromFile(req.file.path);
    if (!type || !TYPES[type.mime]) {           // magic bytes
      await fs.unlink(req.file.path);
      return res.status(400).json({ error: "Not an image" });
    }
    const imageUrl = "/uploads/" + req.file.filename;
    await Product.findByIdAndUpdate(req.params.id,
                                    { imageUrl });
    res.status(201).json({ imageUrl });
  });`,
      points: ['413 Payload Too Large for size and count limits.', 'file-type reads the real format from the bytes.', 'Delete rejected files at once.'],
    },
    {
      type: 'table', title: 'Where should uploaded files live?',
      head: ['Option', 'Good for', 'Watch out'],
      widths: [0.24, 0.38, 0.38],
      rows: [
        ['Local disk (uploads/)', 'Learning, single-server apps', 'Lost on redeploy; does not scale to two servers'],
        ['Amazon S3', 'Any size, cheap, durable', 'Bucket must be private; use pre-signed URLs'],
        ['Cloudinary', 'Images: resize, crop, WebP on the fly', 'Free tier limits; vendor lock-in'],
        ['MongoDB GridFS', 'Keeping files with the data', 'Slower to serve; bloats backups'],
      ],
      note: 'For the mini project, local disk is fine. In production, prefer S3 or Cloudinary.',
    },
    {
      type: 'diagram', title: 'Direct-to-S3 with a pre-signed URL (outline)',
      visual: { kind: 'seq', actors: ['React', 'Express', 'S3'], msgs: [
        { a: 0, b: 1, t: 'I want to upload photo.webp, 1.2 MB' },
        { a: 1, b: 1, t: 'auth, type and size checks' },
        { a: 1, b: 0, t: 'pre-signed PUT URL, valid 5 min', dash: true },
        { a: 0, b: 2, t: 'PUT file to that URL' },
        { a: 0, b: 1, t: 'done: save the key' },
      ] },
      side: { head: 'Why it scales', items: ['The file never passes through Express.', 'The server only signs permission.', 'The URL works once, for one key, briefly.', 'Same idea: Cloudinary signed uploads.'] },
    },
    {
      type: 'mistakes', title: 'Upload mistakes',
      items: [
        { bad: 'Saving the file under file.originalname.', fix: 'A name like ../../app.js can overwrite code. Generate a random name.' },
        { bad: 'No fileSize limit.', fix: 'One request can fill the disk. Always set limits.' },
        { bad: 'Trusting file.mimetype alone.', fix: 'The client sets it. Check the magic bytes with file-type.' },
      ],
    },
    {
      type: 'diagram', title: 'Lab 8: the auth module you will submit',
      visual: { kind: 'filetree', nameW: 3.4, items: [
        { t: 'server/', d: 0, s: 'Express API' },
        { t: 'routes/auth.js', d: 1, s: 'register, login, refresh, logout', hot: true },
        { t: 'middleware/auth.js', d: 1, s: 'requireAuth: verify the access token', hot: true },
        { t: 'middleware/validate.js', d: 1, s: 'zod schemas for both forms' },
        { t: 'middleware/limits.js', d: 1, s: 'login rate limit' },
        { t: 'models/User.js', d: 1, s: 'passwordHash, role, tokenVersion' },
        { t: 'client/src/', d: 0, s: 'React' },
        { t: 'pages/Login.jsx', d: 1, s: 'login and register forms, field errors', hot: true },
        { t: 'api.js', d: 1, s: 'Axios with the refresh interceptor' },
      ] },
      side: { head: 'Built from weeks 6–8', items: ['bcrypt hashing: week 6.', 'JWT and refresh rotation: week 7.', 'Validation and limits: this week.', 'Tests: register, login, wrong password, 429.'] },
    },
    { type: 'quiz', questions: [
      { q: 'Why rename uploaded files to a random UUID?', options: ['Shorter URLs', 'To block path tricks and overwrites', 'Multer requires it', 'For SEO'], answer: 1, why: 'Client file names can contain ../ or clash with existing files.' },
      { q: 'Which status fits a 5 MB upload over a 2 MB limit?', options: ['400', '401', '413', '500'], answer: 2, why: '413 Payload Too Large says exactly what went wrong.' },
    ] },
    {
      type: 'lab', title: 'Lab 8: registration and login', ref: 'T22 · Lab 8', time: '2 hours',
      goal: 'Ship a secure register and login flow: bcrypt passwords, JWT access and refresh tokens, validation and a login rate limit.',
      steps: [
        'Register: zod schema, unique email, bcrypt hash (cost 12), 201.',
        'Login: compare the hash, issue tokens, set the refresh cookie.',
        'Protect GET /api/me with requireAuth; show the user in React.',
        'Prove it: wrong password 401, sixth attempt 429, bad body 400.',
      ],
      deliver: 'Code on GitHub, Swagger docs updated, and a screen recording of the four checks; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Checks', lines: ['$ npm test', 'PASS auth.test.js', ' ✓ registers (201)', ' ✓ rejects bad email (400)', ' ✓ wrong password (401)', ' ✓ 6th login try (429)', 'Tests: 4 passed'] },
    },
  ],
  recap: [
    'Layer the defences: Helmet, CORS, rate limits, body size limits, then validation.',
    'CORS is a browser rule; it never replaces authentication or validation.',
    'Validate every body with a strict schema to stop injection and mass assignment.',
    'Uploads use multipart/form-data; Multer gives you req.file with limits and filters.',
    'Rename files, check magic bytes, store a URL, and prefer S3 or Cloudinary in production.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Add helmet() and check the response headers in DevTools.', 'Return 429 with a Retry-After header from your login limiter.'] },
    { level: 'Core', items: ['Add zod schemas to every POST and PATCH route.', 'Let users upload a profile photo, max 1 MB, PNG or JPEG.'] },
    { level: 'Stretch', items: ['Resize uploads to 400 px WebP with sharp before saving.', 'Sketch the pre-signed S3 flow as an endpoint spec in Swagger.'] },
  ],
  next: {
    cards: [
      { icon: 'LuLayers', k: 'Next week', t: 'Full-stack integration: end-to-end auth, protected routes and role-based UI.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 7 docs and lab 8 auth signed off.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'In your app, which buttons should an ordinary user never see? Which should they see but not use?' },
    ],
  },
};
