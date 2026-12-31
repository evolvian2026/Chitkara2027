// Tier 1 · Backend Engineering (Node.js and Express), week 4: Express basics. Lectures 10–12.
module.exports = {
  weekTitle: 'Express basics',
  outcomes: [
    { icon: 'LuRoute', t: 'Set up an Express app and define routes with route parameters and query strings.' },
    { icon: 'LuLayers', t: 'Explain middleware and its execution order; use built-in, third-party and custom middleware.' },
    { icon: 'LuClock', t: 'Write a custom request-logging middleware.' },
    { icon: 'LuShieldAlert', t: 'Handle 404s and errors in one place with error-handling middleware.' },
    { icon: 'LuDatabase', t: 'Build a complete CRUD API with in-memory data: the week 4 mini-task.' },
  ],
  roadmap: [
    { icon: 'LuGlobe', k: 'Week 3', t: 'HTTP and REST', s: 'A raw HTTP server; REST design; your API list.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Express basics', s: 'Routing, middleware, errors, CRUD mini-task.' },
    { icon: 'LuFolderTree', k: 'Week 5', t: 'REST API design', s: 'MVC structure, validation, Postman tests.' },
    { icon: 'LuRocket', k: 'Weeks 6–16', t: 'Data to deployment', s: 'Databases, auth, tests, Docker, the project.' },
  ],
  body: [
    // ---------------- Lecture 10 ----------------
    { type: 'divider', n: 10, icon: 'LuRoute', topics: ['Why Express', 'App set-up', 'Routes and route parameters', 'Query strings'] },
    {
      type: 'compare', title: 'Raw http module vs Express', vs: true,
      cols: [
        { head: 'Raw http (last week)', icon: 'LuWrench', tone: 'warn', items: ['if / else chain for every route', 'Parse the URL and body by hand', 'Set headers and JSON.stringify yourself', 'Logging and errors copied into each route'] },
        { head: 'Express', icon: 'LuZap', tone: 'good', items: ['app.get("/notes/:id", handler)', 'req.params, req.query, req.body ready', 'res.json(data) sets headers for you', 'Middleware for shared work, one error handler'] },
      ],
      verdict: 'Express is a thin layer over the same http module: requests and responses work exactly as before.',
    },
    {
      type: 'keyidea', icon: 'LuZap', title: 'The whole of Express in one idea',
      statement: 'An Express app is a list of functions. Each request walks down the list until one of them sends a reply.',
      sub: 'Routes, parsers, loggers and error handlers are all functions on that list. Learn the order and you understand the framework.',
    },
    {
      type: 'code', title: 'Set up an Express app', lang: 'bash', file: 'terminal',
      code: `mkdir notes-api && cd notes-api
npm init -y
npm install express
npm install --save-dev nodemon

# package.json
#   "type": "module",
#   "scripts": { "dev": "nodemon src/app.js" }

npm run dev`,
      points: ['express is a dependency; nodemon only for development.', '"type": "module" lets you use import.', 'nodemon restarts the server when you save.', 'Keep code in src/ from day one.'],
    },
    {
      type: 'code', title: 'Your first Express server', lang: 'js', file: 'src/app.js',
      code: `import express from "express";

const app = express();
app.use(express.json());        // parse JSON bodies

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(\`API on http://localhost:\${PORT}\`);
});`,
      points: ['app.get(path, handler): one line per route.', 'res.json() sets Content-Type and status 200.', 'express.json() fills req.body for POST and PUT.', 'Read the port from the environment for deployment later.'],
    },
    {
      type: 'code', title: 'Route parameters and query strings', lang: 'js', file: 'src/app.js',
      code: `const notes = [
  { id: 1, title: "Revise REST", tag: "exam" },
  { id: 2, title: "Buy chai", tag: "home" },
];

// GET /notes?tag=exam
app.get("/notes", (req, res) => {
  const { tag } = req.query;
  const list = tag ? notes.filter(n => n.tag === tag) : notes;
  res.json(list);
});

// GET /notes/2
app.get("/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  const note = notes.find(n => n.id === id);
  if (!note) return res.status(404).json({ error: "Not found" });
  res.json(note);
});`,
      codeW: 8.2,
      points: [':id in the path becomes req.params.id.', 'Everything after ? is in req.query.', 'Params and query values are always strings: convert them.', 'res.status(404).json(...) chains status and body.'],
    },
    {
      type: 'table', title: 'Where request data lives',
      head: ['Source', 'Example', 'In Express', 'Use it for'],
      widths: [0.14, 0.26, 0.32, 0.28],
      rows: [
        ['Path', '`/notes/7`', '`req.params.id`', 'Which resource'],
        ['Query', '`/notes?tag=exam`', '`req.query.tag`', 'Filters, sorting, pages'],
        ['Body', '`{"title":"..."}`', '`req.body.title`', 'Data to create or update'],
        ['Header', '`Authorization`', '`req.get("authorization")`', 'Auth, content type'],
      ],
      note: 'req.body is undefined unless express.json() runs first.',
    },
    {
      type: 'quiz', questions: [
        { q: 'For GET /notes/5?sort=asc, req.params.id is:', options: ['5 (a number)', '"5" (a string)', '"5?sort=asc"', 'undefined'], answer: 1, why: 'Route parameters are strings; the query is separate.' },
        { q: 'req.body is undefined in a POST handler. Most likely:', options: ['Wrong port', 'express.json() was not added', 'GET was used', 'nodemon is off'], answer: 1, why: 'Without express.json(), Express does not parse JSON bodies.' },
      ],
    },
    // ---------------- Lecture 11 ----------------
    { type: 'divider', n: 11, icon: 'LuLayers', topics: ['What middleware is', 'Execution order and next()', 'Built-in and third-party', 'A custom request logger'] },
    {
      type: 'diagram', title: 'Middleware: a pipeline every request passes through',
      visual: { kind: 'flow', steps: [
        { t: 'Request', s: 'GET /notes' },
        { t: 'express.json()', s: 'parse body' },
        { t: 'logger', s: 'print method, url' },
        { t: 'auth', s: 'check token' },
        { t: 'Route handler', s: 'res.json(...)' },
      ] },
      side: { head: 'The rules', items: ['Middleware runs in the order you call app.use.', 'Each one either ends the response or calls next().', 'Forget both and the request hangs.', 'Routes are just middleware for one path.'] },
    },
    {
      type: 'code', title: 'A custom logging middleware', lang: 'js', file: 'src/middleware/logger.js',
      code: `export function logger(req, res, next) {
  const start = Date.now();
  res.on("finish", () => {
    const ms = Date.now() - start;
    const line = [req.method, req.originalUrl, res.statusCode];
    console.log(\`\${line.join(" ")} \${ms}ms\`);
  });
  next();   // pass control on
}

// src/app.js
import { logger } from "./middleware/logger.js";
app.use(express.json());
app.use(logger);`,
      points: ['A middleware is a function of (req, res, next).', 'res.on("finish") runs after the reply is sent, so the status is known.', 'next() hands over to the next middleware.', 'Output: GET /notes 200 3ms.'],
    },
    {
      type: 'code', title: 'Order matters', lang: 'js', file: 'order.js',
      code: `app.use((req, res, next) => { console.log("A"); next(); });

app.get("/hi", (req, res) => {
  console.log("B");
  res.send("hi");
});

app.use((req, res, next) => { console.log("C"); next(); });

// GET /hi   -> prints A, B      (C never runs)
// GET /bye  -> prints A, C, then Express sends 404`,
      points: ['Middleware added after a matching route never sees that request.', 'Put parsers and loggers at the top.', 'Put the 404 and error handlers at the very bottom.', 'Predict, then run it: a good exam-style question.'],
    },
    {
      type: 'table', title: 'Middleware you will use',
      head: ['Middleware', 'Kind', 'What it does'],
      widths: [0.28, 0.2, 0.52],
      rows: [
        ['`express.json()`', 'Built-in', 'Parses JSON bodies into req.body'],
        ['`express.static("public")`', 'Built-in', 'Serves files such as images and HTML'],
        ['`cors()`', 'Third-party', 'Lets a frontend on another origin call the API'],
        ['`morgan("dev")`', 'Third-party', 'Ready-made request logging'],
        ['`helmet()`', 'Third-party', 'Sets safer HTTP headers'],
        ['Your own', 'Custom', 'Logging, timing, auth checks, request ids'],
      ],
      note: 'Install third-party middleware with npm install cors morgan helmet.',
    },
    {
      type: 'code', title: 'Middleware for one route only', lang: 'js', file: 'src/app.js',
      code: `function requireApiKey(req, res, next) {
  if (req.get("x-api-key") !== process.env.API_KEY) {
    return res.status(401).json({ error: "Bad key" });
  }
  next();
}

// only this route is protected
app.delete("/notes/:id", requireApiKey, (req, res) => {
  /* ... delete the note ... */
  res.status(204).end();
});`,
      points: ['Pass middleware between the path and the handler.', 'Ending the response early stops the chain.', 'Real auth with JWT comes later in the semester.', 'Secrets come from environment variables, never the code.'],
    },
    {
      type: 'mistakes', title: 'Middleware mistakes',
      items: [
        { bad: 'Neither calling next() nor sending a response.', fix: 'Every middleware must do exactly one of the two.' },
        { bad: 'Calling next() after res.json().', fix: 'Return after responding: return res.json(...).' },
        { bad: 'app.use(logger) placed after the routes.', fix: 'Register shared middleware before the routes.' },
        { bad: 'Writing app.use(logger()) when logger is the middleware itself.', fix: 'Pass the function; call it only if it is a factory like cors().' },
      ],
    },
    // ---------------- Lecture 12 ----------------
    { type: 'divider', n: 12, icon: 'LuShieldAlert', topics: ['404 handlers', 'Error-handling middleware', 'Async errors', 'Mini-task: CRUD API'] },
    {
      type: 'code', title: '404 and error handlers at the bottom', lang: 'js', file: 'src/app.js',
      code: `// ... all routes above ...

// 404: no route matched
app.use((req, res) => {
  const msg = \`No route \${req.method} \${req.path}\`;
  res.status(404).json({ error: msg });
});

// error handler: four arguments
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    error: status === 500 ? "Server error" : err.message,
  });
});`,
      points: ['Express knows an error handler by its four parameters.', 'Any next(err) or thrown error lands here.', 'Hide internal details from users on 500s.', 'Log the full error on the server.'],
    },
    {
      type: 'code', title: 'Throwing errors with a status', lang: 'js', file: 'src/errors.js',
      code: `export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// in a route
app.get("/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  const note = notes.find(n => n.id === id);
  if (!note) throw new HttpError(404, "Note not found");
  res.json(note);
});`,
      points: ['One small class gives every error a status.', 'Routes stay short: throw and move on.', 'The error handler turns it into JSON.', 'Express 5 also catches errors thrown in async handlers.'],
    },
    {
      type: 'compare', title: 'Async errors: Express 4 vs Express 5', vs: true,
      cols: [
        { head: 'Express 4', icon: 'LuTriangleAlert', tone: 'warn', items: ['A rejected promise in a handler is not caught', 'The request hangs or the process warns', 'Wrap in try/catch and call next(err)', 'Or use a small asyncHandler wrapper'] },
        { head: 'Express 5', icon: 'LuCircleCheck', tone: 'good', items: ['Rejected promises go to the error handler', 'Plain async handlers just work', 'Current major version on npm', 'Use it for the semester project'] },
      ],
      verdict: 'Check your version with npm ls express. On version 4, wrap every async handler.',
    },
    {
      type: 'steps', title: 'Mini-task: CRUD API with in-memory data',
      steps: [
        { icon: 'LuList', head: 'Read', text: 'GET /items and GET /items/:id, with a 404 for unknown ids.' },
        { icon: 'LuPlus', head: 'Create', text: 'POST /items: validate the body, return 201 and the new item.' },
        { icon: 'LuPencil', head: 'Update', text: 'PUT or PATCH /items/:id: change fields, return 200.' },
        { icon: 'LuTrash2', head: 'Delete', text: 'DELETE /items/:id: return 204 with no body.' },
      ],
    },
    {
      type: 'cards', title: 'The right status for each CRUD outcome',
      cards: [
        { icon: 'LuCircleCheck', head: '200 OK', text: 'Read or update succeeded; body holds the item.', tone: 'good' },
        { icon: 'LuPlus', head: '201 Created', text: 'POST made a new item; return it with its id.', tone: 'sky' },
        { icon: 'LuTrash2', head: '204 No Content', text: 'Delete succeeded; send no body.' },
        { icon: 'LuCircleAlert', head: '400 / 404', text: 'Bad input, or no item with that id.', tone: 'warn' },
      ],
    },
    {
      type: 'code', title: 'Create and delete in the mini-task', lang: 'js', file: 'src/app.js',
      code: `let nextId = 3;

app.post("/notes", (req, res) => {
  const { title, tag = "general" } = req.body;
  if (!title || typeof title !== "string") {
    throw new HttpError(400, "title is required");
  }
  const note = { id: nextId++, title, tag };
  notes.push(note);
  res.status(201).json(note);
});

app.delete("/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  const i = notes.findIndex(n => n.id === id);
  if (i === -1) throw new HttpError(404, "Note not found");
  notes.splice(i, 1);
  res.status(204).end();
});`,
      codeW: 8.2,
      points: ['Validate before you store anything.', 'A counter gives unique ids (a database will later).', '201 for create, 204 for delete.', 'Data resets on restart: fine for this week.'],
    },
    {
      type: 'lab', title: 'Lab: test the mini-task with curl', ref: 'L12 mini-task', time: '60 min',
      goal: 'Prove every route works, including the error cases.',
      steps: [
        'Build the five CRUD routes for your own resource (not notes).',
        'Add the logger, the 404 handler and the error handler.',
        'Test each route with curl -i: one success and one failure each.',
        'Save the curl commands and outputs in docs/api-tests.md.',
      ],
      deliver: 'Mini-task: CRUD API (in-memory), pushed to your repository with the test log.',
      visual: { kind: 'terminal', title: 'terminal', lines: ['$ curl -i -X POST localhost:3000/items', 'HTTP/1.1 400 Bad Request', '$ curl -i localhost:3000/items/99', 'HTTP/1.1 404 Not Found', 'POST /items 201 4ms'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'How does Express recognise an error handler?', options: ['Its name', 'It has four parameters', 'It is last in the file', 'It calls next()'], answer: 1, why: 'A function of (err, req, res, next) is treated as an error handler.' },
        { q: 'Where should the 404 handler go?', options: ['First', 'Before express.json()', 'After all routes', 'Inside each route'], answer: 2, why: 'It runs only when no route above it matched.' },
      ],
    },
  ],
  recap: [
    'Express sits on top of Node’s http module and gives you routes, req.params, req.query and res.json.',
    'Middleware runs in order; each one ends the response or calls next().',
    'Put parsers and loggers first, routes in the middle, 404 and error handlers last.',
    'An error handler has four parameters and turns thrown errors into JSON replies.',
    'A CRUD API maps GET, POST, PUT/PATCH and DELETE to read, create, update and delete.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Five routes with params and query strings.', 'Predict the order of three middleware.'] },
    { level: 'Core', items: ['Custom logger middleware.', 'Mini-task: CRUD API (in-memory).'] },
    { level: 'Stretch', items: ['Add two filtered routes and a request-timing middleware.', 'Add update and delete to the mini-task with full error cases.'] },
  ],
  next: {
    cards: [
      { icon: 'LuFolderTree', k: 'Next week', t: 'REST API design: routes, controllers and services; validation with Zod; Postman tests.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Mini-task: CRUD API (in-memory) pushed with its curl test log.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Count how many routes live in your app.js: next week we split them.' },
    ],
  },
};
