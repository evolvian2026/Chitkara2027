// Tier 1 · Backend Engineering, week 5: REST API design. Lectures 13–15.
module.exports = {
  weekTitle: 'REST API design',
  outcomes: [
    { icon: 'LuRoute', t: 'Design CRUD routes with the right methods, paths and status codes.' },
    { icon: 'LuFolderTree', t: 'Split an Express app into routes, controllers and services (MVC).' },
    { icon: 'LuShieldCheck', t: 'Validate every input with Zod schemas and a reusable middleware.' },
    { icon: 'LuTriangleAlert', t: 'Return one consistent error format from a central error handler.' },
    { icon: 'LuFlaskConical', t: 'Test an API with Postman collections, environments and test scripts.' },
  ],
  roadmap: [
    { icon: 'LuZap', k: 'Week 4', t: 'Express basics', s: 'Routing, middleware, error handling, notes API.' },
    { icon: 'LuMapPin', k: 'This week', t: 'REST API design', s: 'CRUD, MVC, Zod validation, Postman.' },
    { icon: 'LuDatabase', k: 'Week 6', t: 'MongoDB and Mongoose', s: 'Documents, schemas, CRUD, references.' },
    { icon: 'LuRocket', k: 'Weeks 7–16', t: 'Data to deployment', s: 'SQL, auth, tests, Docker, the project.' },
  ],
  body: [
    // ---------------- Lecture 13 ----------------
    { type: 'divider', n: 13, icon: 'LuFolderTree', topics: ['CRUD conventions', 'Resource-based URLs', 'Status codes that mean something', 'Routes, controllers, services'] },
    {
      type: 'table', title: 'CRUD conventions for one resource',
      head: ['Action', 'Method and path', 'Success', 'Common errors'],
      widths: [0.2, 0.32, 0.2, 0.28],
      firstBold: true,
      rows: [
        ['List', 'GET /api/notes', '200 OK', '—'],
        ['Read one', 'GET /api/notes/:id', '200 OK', '404 Not Found'],
        ['Create', 'POST /api/notes', '201 Created', '400, 422'],
        ['Replace / update', 'PUT or PATCH /api/notes/:id', '200 OK', '400, 404'],
        ['Delete', 'DELETE /api/notes/:id', '204 No Content', '404 Not Found'],
      ],
      note: 'PUT replaces the whole resource; PATCH changes only the fields sent.',
    },
    {
      type: 'compare', title: 'URLs name things; methods say what to do',
      cols: [
        { head: 'Avoid', icon: 'LuX', tone: 'bad', items: ['POST /createNote', 'GET /getAllNotes', 'POST /deleteNote?id=4', 'GET /notes/delete/4'] },
        { head: 'Prefer', icon: 'LuCheck', tone: 'good', items: ['POST /api/notes', 'GET /api/notes', 'DELETE /api/notes/4', 'GET /api/users/7/notes (nested)'] },
      ],
      verdict: 'Plural nouns for collections, ids for single items, and HTTP methods for the verbs.',
    },
    {
      type: 'cards', title: 'Query strings for lists: GET /api/notes…',
      cards: [
        { icon: 'LuFilter', head: 'Filter', text: '?tag=exam' },
        { icon: 'LuArrowDownUp', head: 'Sort', text: '?sort=-createdAt', tone: 'sky' },
        { icon: 'LuFileStack', head: 'Paginate', text: '?page=2&limit=20', tone: 'good' },
        { icon: 'LuSearch', head: 'Search', text: '?q=recursion', tone: 'warn' },
      ],
    },
    {
      type: 'diagram', title: 'One request through an MVC app',
      visual: { kind: 'flow', steps: [{ t: 'Route', s: 'path + method' }, { t: 'Middleware', s: 'auth, validate' }, { t: 'Controller', s: 'req → res' }, { t: 'Service', s: 'business rules' }, { t: 'Model', s: 'data access' }] },
      side: { head: 'Each layer has one job', items: ['Routes map URLs to controllers.', 'Controllers read req and send res, nothing else.', 'Services hold the rules and know nothing about HTTP.', 'Models talk to the database (week 6).'] },
    },
    {
      type: 'diagram', title: 'The folder structure',
      visual: { kind: 'filetree', nameW: 4.4, items: [
        { t: 'notes-api/', d: 0 },
        { t: 'src/', d: 1 },
        { t: 'app.js', d: 2, s: 'express(), middleware, routers' },
        { t: 'routes/notes.routes.js', d: 2, s: 'URL → controller' },
        { t: 'controllers/notes.controller.js', d: 2, s: 'req, res' },
        { t: 'services/notes.service.js', d: 2, s: 'rules' },
        { t: 'middleware/validate.js', d: 2, s: 'Zod check' },
        { t: 'server.js', d: 1, s: 'app.listen()' },
      ] },
      side: { head: 'Why split app and server', items: ['app.js builds the app; server.js starts it.', 'Tests import app without opening a port.', 'One router per resource.', 'Add users.routes.js the same way.'] },
    },
    {
      type: 'code', title: 'Route and controller', lang: 'js', file: 'notes.routes.js',
      code: `// routes/notes.routes.js
const router = require("express").Router();
const c = require("../controllers/notes.controller");
router.get("/", c.list);
router.get("/:id", c.getOne);
router.post("/", c.create);
router.patch("/:id", c.update);
router.delete("/:id", c.remove);
module.exports = router;

// controllers/notes.controller.js
const svc = require("../services/notes.service");
exports.getOne = async (req, res) => {
  const note = await svc.findById(req.params.id);
  if (!note) return res.status(404).json({ error: "Note not found" });
  res.json(note);
};`,
      codeW: 8.4,
      points: ['The router lists the API in one place.', 'Controllers stay short: read, call, respond.', 'app.use("/api/notes", router) mounts it.', 'Express 5 sends async errors to the error handler.'],
    },
    {
      type: 'code', title: 'The service: rules without HTTP', lang: 'js', file: 'notes.service.js',
      code: `// services/notes.service.js (in memory this week)
let notes = [], nextId = 1;

exports.findById = async (id) =>
  notes.find(n => n.id === Number(id));

exports.create = async ({ title, body, tag }) => {
  if (notes.some(n => n.title === title)) {
    const err = new Error("Title already used");
    err.status = 409;
    throw err;
  }
  const note = { id: nextId++, title, body, tag,
                 createdAt: new Date() };
  notes.push(note);
  return note;
};`,
      codeW: 8.4,
      points: ['No req or res here: easy to test and reuse.', 'Throw errors with a status; the handler formats them.', 'Week 6 swaps the array for Mongoose.', 'Controllers will not change.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'A successful DELETE that returns no body should use:', options: ['200 OK', '201 Created', '204 No Content', '404 Not Found'], answer: 2, why: '204 means success with nothing to send back.' },
        { q: 'Where should “a title must be unique” live?', options: ['In the route', 'In the service', 'In app.js', 'In the client only'], answer: 1, why: 'It is a business rule, so it belongs in the service.' },
      ],
    },
    // ---------------- Lecture 14 ----------------
    { type: 'divider', n: 14, icon: 'LuShieldCheck', topics: ['Never trust the client', 'Zod schemas', 'A validation middleware', 'One error format'] },
    {
      type: 'keyidea', icon: 'LuShieldCheck', title: 'Every input is untrusted',
      statement: 'Body, params, query and headers can hold anything: missing fields, wrong types, huge strings or attacks.',
      sub: 'Front-end checks help users; only server checks protect your data.',
    },
    {
      type: 'code', title: 'A Zod schema for notes', lang: 'js', file: 'notes.schema.js',
      code: `const { z } = require("zod");

const createNote = z.object({
  title: z.string().trim().min(3).max(100),
  body: z.string().max(5000).default(""),
  tag: z.enum(["exam", "lab", "project", "other"]).default("other"),
});

const updateNote = createNote.partial();      // every field optional

const idParam = z.object({ id: z.coerce.number().int().positive() });

module.exports = { createNote, updateNote, idParam };`,
      codeW: 8.4,
      points: ['One schema describes the shape and the limits.', 'trim() and default() also clean the data.', 'partial() reuses it for PATCH.', 'coerce turns "7" from the URL into 7.'],
    },
    {
      type: 'code', title: 'A reusable validation middleware', lang: 'js', file: 'validate.js',
      code: `// middleware/validate.js
const validate = (schema, where = "body") => (req, res, next) => {
  const result = schema.safeParse(req[where]);
  if (!result.success) {
    return res.status(400).json({
      error: "Validation failed",
      details: result.error.issues.map(i => ({
        field: i.path.join("."), message: i.message })),
    });
  }
  req[where] = result.data;          // cleaned values
  next();
};
// router.post("/", validate(createNote), c.create);`,
      codeW: 8.4,
      points: ['safeParse never throws; check success.', 'Send every problem at once, field by field.', 'Controllers get clean, typed data.', 'Express 5: req.query is read-only, so store it on req.validQuery.'],
    },
    {
      type: 'diagram', title: 'A rejected request, end to end',
      visual: { kind: 'seq', actors: ['Client', 'validate()', 'Controller'], msgs: [
        { a: 0, b: 1, t: 'POST { title: "Hi" }' },
        { a: 1, b: 1, t: 'title: min 3 chars' },
        { a: 1, b: 0, t: '400 + details', tone: 'bad' },
        { a: 0, b: 1, t: 'POST { title: "Heaps" }' },
        { a: 1, b: 2, t: 'next(), clean data' },
        { a: 2, b: 0, t: '201 Created', tone: 'good' },
      ] },
      side: { head: 'What the client sees', items: ['The bad request never reaches the controller.', 'details says which field and why.', 'The front end can show the message next to the field.', 'No half-saved data.'] },
    },
    {
      type: 'code', title: 'One error handler, one error format', lang: 'js', file: 'app.js',
      code: `// after all routers
app.use((req, res) =>
  res.status(404).json({ error: "Route not found" }));

app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);    // log the cause
  res.status(status).json({
    error: status === 500 ? "Something went wrong" : err.message,
  });
});`,
      codeW: 8.4,
      points: ['Every error leaves as { error, details? }.', 'Never send stack traces to clients.', 'Log 500s on the server for debugging.', 'Four arguments mark an error handler.'],
    },
    {
      type: 'table', title: '400, 401, 403, 404, 409 or 422?',
      head: ['Code', 'Meaning', 'Example'],
      widths: [0.12, 0.34, 0.54],
      firstBold: true,
      rows: [
        ['400', 'Bad request', 'Malformed JSON, missing or wrong fields'],
        ['401', 'Not logged in', 'No token or an expired token'],
        ['403', 'Logged in, not allowed', 'A student editing another student’s note'],
        ['404', 'Not found', 'No note with id 99'],
        ['409', 'Conflict', 'Title or email already used'],
      ],
      note: 'Some teams use 422 for well-formed but invalid data. Pick one and use it everywhere.',
    },
    {
      type: 'mistakes', title: 'Validation mistakes we see most',
      items: [
        { bad: 'Checking only in the front end.', fix: 'Validate on the server, always.' },
        { bad: 'Saving req.body directly.', fix: 'Save the parsed, cleaned data only.' },
        { bad: 'One vague “invalid input” message.', fix: 'Return each field and its problem.' },
        { bad: 'Different error shapes per route.', fix: 'One central handler, one format.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Why does the middleware replace req.body with result.data?', options: ['To save memory', 'So controllers use trimmed values and defaults, and no unknown fields', 'Zod requires it', 'For logging'], answer: 1, why: 'The parsed data is cleaned and only holds the fields in the schema.' },
        { q: 'A logged-in user tries to delete someone else’s note. Status?', options: ['400', '401', '403', '404'], answer: 2, why: 'They are authenticated but not allowed: 403 Forbidden.' },
      ],
    },
    // ---------------- Lecture 15 ----------------
    { type: 'divider', n: 15, icon: 'LuFlaskConical', topics: ['Postman collections', 'Environments and variables', 'Test scripts', 'Running the whole collection'] },
    {
      type: 'diagram', title: 'A Postman collection for the notes API',
      visual: { kind: 'filetree', nameW: 3.6, items: [
        { t: 'Notes API/', d: 0, s: 'collection' },
        { t: 'Notes/', d: 1, s: 'folder' },
        { t: 'POST create note', d: 2, s: 'saves noteId' },
        { t: 'GET list notes', d: 2 },
        { t: 'GET one note', d: 2, s: '{{noteId}}' },
        { t: 'PATCH update note', d: 2 },
        { t: 'DELETE note', d: 2, s: 'expects 204' },
        { t: 'Errors/', d: 1, s: '400, 404, 409 cases' },
      ] },
      side: { head: 'Organise like the API', items: ['One folder per resource.', 'Requests in the order a user would make them.', 'A separate folder for error cases.', 'Export it to the repo as JSON.'] },
    },
    {
      type: 'cards', title: 'Environments: one collection, many servers',
      cards: [
        { icon: 'LuLaptop', head: 'Local', text: 'baseUrl = http://localhost:3000/api' },
        { icon: 'LuServer', head: 'Staging', text: 'baseUrl = the class server URL', tone: 'sky' },
        { icon: 'LuVariable', head: 'Variables', text: '{{baseUrl}}/notes/{{noteId}}', tone: 'good' },
        { icon: 'LuKeyRound', head: 'Secrets', text: 'Tokens stay in the environment, never in the export', tone: 'warn' },
      ],
    },
    {
      type: 'code', title: 'Test scripts in Postman', lang: 'js', file: 'tests: POST create note',
      code: `pm.test("201 Created", () => {
  pm.response.to.have.status(201);
});

pm.test("returns the new note", () => {
  const note = pm.response.json();
  pm.expect(note).to.have.property("id");
  pm.expect(note.title).to.eql("Heaps and greedy");
  pm.environment.set("noteId", note.id);     // for later requests
});

pm.test("fast enough", () => {
  pm.expect(pm.response.responseTime).to.be.below(500);
});`,
      codeW: 8.2,
      points: ['Each pm.test is one named check.', 'Save ids for the requests that follow.', 'Test the status, the body and the time.', 'Write error-case tests too: 400, 404.'],
    },
    {
      type: 'steps', title: 'Run it all with the Collection Runner',
      steps: [
        { icon: 'LuPlay', head: 'Start the server', text: 'npm run dev, fresh in-memory data.' },
        { icon: 'LuListOrdered', head: 'Run in order', text: 'Create, read, update, delete, then error cases.' },
        { icon: 'LuCircleCheck', head: 'Read the results', text: 'Every test passes or names what failed.' },
        { icon: 'LuTerminal', head: 'Automate', text: 'npx newman run notes.postman_collection.json' },
      ],
    },
    {
      type: 'lab', title: 'Validated CRUD with a Postman collection', ref: 'L15 practice', time: '75 min',
      goal: 'Your project API is MVC-structured, validated and proven by a collection that passes end to end.',
      steps: [
        'Move your routes into routes, controllers and services folders.',
        'Add Zod schemas and the validate middleware to every POST and PATCH.',
        'Build a Postman collection: CRUD plus at least four error cases.',
        'Export the collection to the repo and run it with newman.',
      ],
      deliver: 'Postman collection submitted (JSON in the repo) with a passing newman run.',
      visual: { kind: 'terminal', title: 'newman', lines: ['$ npx newman run notes.json', '→ POST create note', '  ✓ 201 Created', '  ✓ returns the new note', '→ POST create note (empty)', '  ✓ 400 with details', '14 tests, 0 failed'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'How does “GET one note” know the id of the note just created?', options: ['It is typed by hand', 'The create test saves it with pm.environment.set', 'Postman guesses it', 'It is always 1'], answer: 1, why: 'Chained requests share values through variables.' },
        { q: 'Why keep tokens in a Postman environment, not in the collection?', options: ['They load faster', 'The collection is committed to the repo; secrets must not be', 'Collections cannot hold strings', 'No reason'], answer: 1, why: 'Anything in the exported collection ends up in Git.' },
      ],
    },
  ],
  recap: [
    'Nouns in URLs, verbs as HTTP methods, and status codes that say what happened.',
    'Routes map, controllers translate, services decide, models store.',
    'Validate every input on the server with a Zod schema and save only the parsed data.',
    'One central error handler gives every error the same shape.',
    'A Postman collection with tests, variables and environments proves the API works.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Write the CRUD table for /api/tasks.', 'Pick a status code for 5 cases.'] },
    { level: 'Core', items: ['Restructure the project as MVC.', 'Validate all inputs; submit the collection.'] },
    { level: 'Stretch', items: ['Pagination with page and limit.', 'Run newman in a GitHub Action.'] },
  ],
  next: {
    cards: [
      { icon: 'LuDatabase', k: 'Next week', t: 'MongoDB and Mongoose: documents, schemas and models, CRUD, references and populate.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Postman collection submitted, passing end to end.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Create a free MongoDB Atlas cluster, or install MongoDB locally.' },
    ],
  },
};
