// Full Stack Engineering, week 6: Interceptors, Swagger and auth. Sessions 15–17.
module.exports = {
  weekTitle: 'Interceptors, Swagger and auth',
  outcomes: [
    { icon: 'LuSettings2', t: 'Create an Axios instance with a base URL, timeout and shared headers.' },
    { icon: 'LuShieldCheck', t: 'Attach tokens with a request interceptor, and handle 401s and retries with a response interceptor.' },
    { icon: 'LuFileJson', t: 'Describe an Express API in OpenAPI 3: paths, parameters, schemas and responses, served with Swagger UI.' },
    { icon: 'LuKeyRound', t: 'Explain authentication versus authorisation and why passwords are hashed, never encrypted.' },
    { icon: 'LuLock', t: 'Hash and verify passwords with bcrypt, choosing a sensible cost factor.' },
  ],
  roadmap: [
    { icon: 'LuRoute', k: 'Week 5', t: 'Router and API calls', s: 'Routes, params, nested layouts, fetch and Axios.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Interceptors, Swagger and auth', s: 'Axios instances, OpenAPI docs, bcrypt hashing.' },
    { icon: 'LuKeySquare', k: 'Week 7', t: 'JWT, RBAC and security', s: 'Tokens, roles, OWASP basics; ST1.' },
    { icon: 'LuClipboardCheck', k: 'ST1', t: 'Syllabus complete', s: 'Lectures 1–16 are covered by session 16.' },
  ],
  body: [
    // ---------------- Session 15 ----------------
    { type: 'divider', n: 15, icon: 'LuSettings2', topics: ['Axios instances and base URLs', 'Request interceptors for tokens', 'Response interceptors for errors', 'Retries and refresh'] },
    {
      type: 'keyidea', icon: 'LuSettings2',
      statement: 'An interceptor is a function every request or response passes through. Write the token header, the error handling and the retry logic once, and every API call in the app gets them.',
      sub: 'Without them, each of fifty components repeats the same headers and the same “if 401, go to login” check, and one of them always forgets.',
    },
    {
      type: 'diagram', title: 'Where interceptors sit',
      visual: { kind: 'boxes', nodes: [
        { id: 'c', x: 0, y: 34, w: 18, h: 32, t: 'Component', s: 'api.get("/orders")', tone: 'acc' },
        { id: 'rq', x: 26, y: 6, w: 22, h: 30, t: 'Request interceptor', s: 'add token, log', tone: 'sky' },
        { id: 's', x: 82, y: 34, w: 18, h: 32, t: 'Express API', s: '/api/orders' },
        { id: 'rs', x: 54, y: 64, w: 22, h: 30, t: 'Response interceptor', s: 'unwrap, 401, retry', tone: 'good' },
      ], edges: [{ a: 'c', b: 'rq' }, { a: 'rq', b: 's', t: 'HTTP' }, { a: 's', b: 'rs' }, { a: 'rs', b: 'c' }] },
      side: { head: 'Order matters', items: ['Request interceptors run before the request leaves.', 'Response interceptors run before your await returns.', 'Each can change the config or the response, or reject.', 'Several can be chained; each returns its result.'] },
    },
    {
      type: 'code', title: 'One configured instance for the whole app', lang: 'js', file: 'src/api/client.js',
      code: `import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,  // .../api
  timeout: 8000,                           // fail after 8 s
  headers: { "Content-Type": "application/json" },
});

// src/api/orders.js: components call these, never axios
export const getOrders = (page = 1) =>
  api.get("/orders", { params: { page } }).then(r => r.data);

export const createOrder = (body) =>
  api.post("/orders", body).then(r => r.data);`,
      points: ['The base URL lives in one .env value per environment.', 'params builds the query string: /orders?page=2.', 'Components import getOrders, not Axios.'],
    },
    {
      type: 'code', title: 'Request interceptor: attach the token', lang: 'js', file: 'src/api/client.js',
      code: `api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = \`Bearer \${token}\`;
  }
  config.headers["X-Request-Id"] = crypto.randomUUID();
  return config;                     // must return the config
});

// every call now sends the header automatically
await getOrders();
// GET /api/orders
// Authorization: Bearer eyJhbGciOi...
// X-Request-Id: 1f0c6a52-...`,
      points: ['Read the token at request time, not once at start-up.', 'A request id lets you match browser and server logs.', 'Forgetting return config sends no request at all.'],
    },
    {
      type: 'code', title: 'Response interceptor: errors in one place', lang: 'js', file: 'src/api/client.js',
      code: `api.interceptors.response.use(
  (res) => res,                          // 2xx: pass through
  async (err) => {
    const { config, response } = err;
    const status = response?.status;

    if (status === 401) {                        // session over
      localStorage.removeItem("token");
      window.location.assign("/login?expired=1");
    }

    // retry once: network error or a 502+ gateway error
    const retryable = !response || status >= 502;
    if (retryable && !config._retried) {
      config._retried = true;
      await new Promise(r => setTimeout(r, 800));
      return api(config);                // send it again
    }

    const message = response?.data?.message ?? "Network error";
    return Promise.reject(new Error(message)); // one shape
  });`,
      codeW: 8.4,
      points: ['Retries gateway errors and network failures; never retry a POST that may have succeeded.', 'The _retried flag stops an endless loop.', 'Components get one clean Error with a readable message.'],
    },
    {
      type: 'table', title: 'What belongs in which interceptor',
      head: ['Job', 'Request', 'Response', 'Note'],
      widths: [0.3, 0.14, 0.14, 0.42],
      rows: [
        ['Attach the auth token', '✓', '', 'Read it fresh on every request'],
        ['Add a request id or locale', '✓', '', 'Helps log tracing and i18n'],
        ['Redirect on 401', '', '✓', 'Clear the stored token first'],
        ['Retry 502–504 once', '', '✓', 'GET and idempotent calls only'],
        ['Normalise error messages', '', '✓', 'One shape for every component'],
        ['Show a global spinner', '✓', '✓', 'Count requests in flight'],
      ],
      note: 'Keep interceptors small. Business logic still belongs in the api module or the component.',
    },
    { type: 'quiz', questions: [
      { q: 'A request interceptor forgets to return config. What happens?', options: ['The request is sent without headers', 'The request is never sent', 'Axios adds the config itself', 'Nothing changes'], answer: 1, why: 'The promise chain resolves to undefined, so Axios has no config to send.' },
      { q: 'Why mark config._retried before retrying?', options: ['For logging only', 'To stop the retry from retrying forever', 'Axios requires it', 'To change the URL'], answer: 1, why: 'The retried request passes through the same interceptor again.' },
    ] },

    // ---------------- Session 16 ----------------
    { type: 'divider', n: 16, icon: 'LuFileJson', topics: ['Why document an API', 'OpenAPI 3: paths, schemas, responses', 'Swagger UI with Express', 'Contract-first development'] },
    {
      type: 'cards', title: 'What good API documentation gives you',
      cards: [
        { icon: 'LuUsers', head: 'One source of truth', text: 'Front-end and back-end agree on the same paths, fields and status codes.' },
        { icon: 'LuPlay', head: 'Try it in the browser', text: 'Swagger UI sends real requests from the docs page.', tone: 'sky' },
        { icon: 'LuSparkles', head: 'Generated code', text: 'Create typed clients, mock servers and tests from the spec.', tone: 'good' },
        { icon: 'LuShieldCheck', head: 'Validation', text: 'Reject requests that do not match the schema before your code runs.', tone: 'warn' },
      ],
    },
    {
      type: 'code', title: 'An OpenAPI 3 description of one endpoint', lang: 'bash', file: 'openapi.yaml',
      code: `openapi: 3.0.3
info: { title: Shop API, version: 1.0.0 }
paths:
  /products/{id}:
    get:
      summary: Get one product
      parameters:
        - in: path
          name: id
          required: true
          schema: { type: integer, minimum: 1 }
      responses:
        "200":
          description: The product
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Product" }
        "404":
          description: No product with this id`,
      points: ['paths → method → parameters and responses.', 'Every status code the endpoint can return is listed.', '$ref reuses a schema defined once.'],
    },
    {
      type: 'code', title: 'Schemas: define a shape once, reuse it', lang: 'bash', file: 'openapi.yaml',
      code: `components:
  schemas:
    Product:
      type: object
      required: [id, name, price]
      properties:
        id:    { type: integer, example: 42 }
        name:  { type: string, example: "Gel pen" }
        price: { type: number, minimum: 0, example: 20 }
        tags:  { type: array, items: { type: string } }
    NewProduct:
      type: object
      required: [name, price]
      properties:
        name:  { type: string, minLength: 2 }
        price: { type: number, minimum: 0 }
  securitySchemes:
    bearerAuth: { type: http, scheme: bearer }`,
      points: ['NewProduct has no id: the server creates it.', 'example values show up in Swagger UI.', 'securitySchemes prepares for JWT next week.'],
    },
    {
      type: 'code', title: 'Serve Swagger UI from Express', lang: 'js', file: 'server/app.js',
      code: `import express from "express";
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";
import fs from "node:fs";

const app = express();
const spec = YAML.parse(
  fs.readFileSync("./openapi.yaml", "utf8"));

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(spec));
app.get("/api/openapi.json", (req, res) => res.json(spec));

app.get("/api/products/:id", async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ message: "Not found" });
  res.json(p);
});

app.listen(5000);   // docs at http://localhost:5000/api/docs`,
      codeW: 8.4,
      points: ['The spec is a file in the repo, reviewed like code.', 'Serving the JSON lets tools generate clients.', 'swagger-jsdoc can build the spec from JSDoc comments instead.'],
    },
    {
      type: 'compare', title: 'Code-first or contract-first?', vs: true,
      cols: [
        { head: 'Code-first', icon: 'LuCode', tone: 'sky', items: ['Write the routes, then annotate them', 'Fast for a small team or a prototype', 'Docs drift when someone skips the comment', 'Front-end waits for the back-end'] },
        { head: 'Contract-first', icon: 'LuFileCheck', tone: 'good', items: ['Agree the OpenAPI spec first', 'Front-end builds against a mock server', 'Validate requests against the spec', 'Changes are reviewed as spec diffs'] },
      ],
      verdict: 'For the capstone, write the spec first: both halves of the team can start on day one.',
    },
    {
      type: 'mistakes', title: 'Interceptor and documentation mistakes',
      items: [
        { bad: 'Reading the token once when the module loads.', fix: 'Read it inside the interceptor, so login and logout take effect at once.' },
        { bad: 'Docs list only the 200 response.', fix: 'Document 400, 401, 404 and 500 too: clients must handle them.' },
        { bad: 'The spec says price is a number; the API returns a string.', fix: 'Validate responses in tests against the spec, or generate types from it.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In OpenAPI, where do you define a Product shape used by five endpoints?', options: ['In each path', 'components/schemas, then $ref it', 'In info', 'In a comment'], answer: 1, why: 'Define once under components and reference it everywhere.' },
      { q: 'What is the main gain of contract-first?', options: ['No code needed', 'Front-end and back-end work in parallel against an agreed spec', 'Faster servers', 'No testing needed'], answer: 1, why: 'A mock server from the spec unblocks the front-end immediately.' },
    ] },

    // ---------------- Session 17 ----------------
    { type: 'divider', n: 17, icon: 'LuKeyRound', topics: ['Authentication versus authorisation', 'Storing passwords safely', 'Hashing and salting', 'bcrypt and the cost factor'] },
    {
      type: 'compare', title: 'Authentication or authorisation?', vs: true,
      cols: [
        { head: 'Authentication: who are you?', icon: 'LuUserCheck', tone: 'sky', items: ['Login with email and password', 'Proves identity', 'Fails with 401 Unauthorized', 'This session'] },
        { head: 'Authorisation: what may you do?', icon: 'LuShieldCheck', tone: 'good', items: ['Can this user delete this order?', 'Checks roles and ownership', 'Fails with 403 Forbidden', 'Next week: JWT and RBAC'] },
      ],
      verdict: 'Authenticate first, then authorise every request on the server.',
    },
    {
      type: 'table', title: 'Ways to store a password',
      head: ['Method', 'If the database leaks', 'Verdict'],
      widths: [0.24, 0.52, 0.24],
      rows: [
        ['Plain text', 'Every password is readable at once', 'Never'],
        ['Encrypted', 'The key is usually on the same server; decrypt all', 'Never'],
        ['SHA-256 hash', 'Billions of guesses per second on a GPU; rainbow tables', 'Too fast'],
        ['SHA-256 + salt', 'No rainbow tables, but still fast to brute-force', 'Not enough'],
        ['bcrypt or Argon2', 'Salted and deliberately slow: guesses cost real time', 'Use this'],
      ],
      note: 'Hashing is one-way: the server never needs the password back, only to check a guess against the hash.',
    },
    {
      type: 'diagram', title: 'Anatomy of a bcrypt hash',
      visual: { kind: 'boxes', nodes: [
        { id: 'v', x: 0, y: 30, w: 14, h: 40, t: '$2b$', s: 'algorithm', tone: 'acc' },
        { id: 'c', x: 17, y: 30, w: 12, h: 40, t: '12$', s: 'cost: 2¹² rounds', tone: 'warn' },
        { id: 's', x: 32, y: 30, w: 30, h: 40, t: 'R9h/cIPz0gi.URNNX3kh2O', s: 'salt: 22 characters', tone: 'sky' },
        { id: 'h', x: 65, y: 30, w: 35, h: 40, t: 'PST9/PgBkqquzi.Ss7KIUg…', s: 'hash: 31 characters', tone: 'good' },
      ], edges: [] },
      side: { head: 'One string holds everything', items: ['The salt is random for every user.', 'Same password, different users: different hashes.', 'compare() reads the salt and cost from the string.', 'Store it in one column, 60 characters.'] },
    },
    {
      type: 'code', title: 'Register and log in with bcrypt', lang: 'js', file: 'server/routes/auth.js',
      code: `import bcrypt from "bcrypt";
const COST = 12;               // about 250 ms per hash

router.post("/register", async (req, res) => {
  const { email, password } = req.body;
  if (!password || password.length < 8)
    return res.status(400).json({ message: "Too short" });
  const passwordHash = await bcrypt.hash(password, COST);
  await User.create({ email, passwordHash });
  res.status(201).json({ email });   // never the hash
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  const ok = user &&
    await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401)
    .json({ message: "Invalid email or password" });
  res.json({ message: "Logged in" });  // week 7: a JWT
});`,
      codeW: 8.4,
      points: ['Use the async hash and compare so the event loop is not blocked.', 'One vague message for a wrong email or a wrong password.', 'Never log or return the password or its hash.'],
    },
    {
      type: 'diagram', title: 'Cost factor: each step doubles the time',
      visual: { kind: 'chart', type: 'bar', title: 'bcrypt hash time on one core (ms)', legend: false, data: [
        { name: 'Time', labels: ['10', '11', '12', '13', '14'], values: [65, 130, 260, 520, 1040] },
      ] },
      side: { head: 'Choosing the cost', items: ['Aim for about 250 ms per hash on your server.', 'Slow for an attacker’s billions of guesses.', 'Fast enough for one real login.', 'Raise it as hardware gets faster; rehash at the next login.'] },
    },
    {
      type: 'mistakes', title: 'Password mistakes',
      items: [
        { bad: '“Wrong password” for a real email, “No such user” otherwise.', fix: 'Use one message for both, so attackers cannot discover accounts.' },
        { bad: 'Using bcrypt.hashSync inside a request handler.', fix: 'Use the async version: hashing at cost 12 takes about 250 ms of CPU.' },
        { bad: 'Returning the user document with passwordHash in the JSON.', fix: 'Exclude it in the schema (select: false) or pick fields explicitly.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Two users choose the same password. With bcrypt, their stored hashes are…', options: ['Identical', 'Different, because each has its own salt', 'Empty', 'Encrypted with the same key'], answer: 1, why: 'A fresh random salt per user changes the hash.' },
      { q: 'A logged-in user tries to delete someone else’s order. Which status fits?', options: ['401 Unauthorized', '403 Forbidden', '404 Not Found always', '500'], answer: 1, why: 'They are authenticated but not authorised for this action.' },
    ] },
    {
      type: 'lab', title: 'Labs 5 and 6: hooks, routes and auth', ref: 'Labs 5–6 · T14–T17', time: '2 hours per lab',
      goal: 'Finish the custom hooks lab, then build a multi-page app with nested routes on a documented, hashed-password API.',
      steps: [
        'Lab 5: move data fetching into useFetch and useLocalStorage hooks, backed by the shared Axios instance.',
        'Lab 6: a multi-page app with route params, a nested dashboard layout and a not-found page.',
        'Document /products and /auth in openapi.yaml and serve Swagger UI at /api/docs.',
        'Add /register and /login with bcrypt; test both through Swagger UI.',
      ],
      deliver: 'Repository with the hooks, routes, openapi.yaml and auth routes; screenshot of Swagger UI; trainer sign-off.',
      visual: { kind: 'filetree', nameW: 3.4, items: [
        { t: 'client/src/', d: 0 },
        { t: 'api/client.js', d: 1, hot: true },
        { t: 'hooks/useFetch.js', d: 1 },
        { t: 'layouts/Dashboard.jsx', d: 1 },
        { t: 'server/', d: 0 },
        { t: 'openapi.yaml', d: 1, hot: true },
        { t: 'routes/auth.js', d: 1, hot: true },
      ] },
    },
  ],
  recap: [
    'One Axios instance holds the base URL, timeout and headers; components call small api functions.',
    'Request interceptors attach tokens; response interceptors handle 401s, retries and error shapes.',
    'OpenAPI 3 describes paths, parameters, schemas and every response; Swagger UI makes it runnable.',
    'Authentication proves who you are (401); authorisation decides what you may do (403).',
    'Store passwords as bcrypt hashes with a per-user salt and a cost of about 250 ms.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Add a timeout and a base URL to your Axios instance from a .env file.', 'Hash the same password twice with bcrypt and compare the strings.'] },
    { level: 'Core', items: ['Add a global loading bar driven by interceptors.', 'Document every route of your capstone in openapi.yaml.'] },
    { level: 'Stretch', items: ['Generate a typed client from your spec with openapi-typescript.', 'Rehash passwords at login when the cost factor has been raised.'] },
  ],
  next: {
    cards: [
      { icon: 'LuKeySquare', k: 'Next week', t: 'JSON Web Tokens, protected Express routes, role-based access control and core web security.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 5 and 6 signed off. The ST1 syllabus (lectures 1–16) is complete.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'After login, how does the server know it is you on the next request?' },
    ],
  },
};
