// Tier 1 · Backend Engineering (Node.js and Express), week 2: Node.js runtime. Lectures 4–6.
module.exports = {
  weekTitle: 'The Node.js runtime',
  outcomes: [
    { icon: 'LuServer', t: 'Explain what Node.js is and why one thread can serve many users with non-blocking I/O.' },
    { icon: 'LuRefreshCw', t: 'Describe the event loop at an overview level and predict the order of simple async output.' },
    { icon: 'LuFolderOpen', t: 'Use fs, path, os and events to build a small command-line tool that reads and writes files.' },
    { icon: 'LuPackage', t: 'Set up a project with package.json, dependencies, scripts and nodemon.' },
    { icon: 'LuLightbulb', t: 'Choose and submit the semester project idea.' },
  ],
  roadmap: [
    { icon: 'LuBraces', k: 'Week 1', t: 'Modern JavaScript', s: 'ES6+, modules, callbacks, promises, async/await.' },
    { icon: 'LuMapPin', k: 'This week', t: 'The Node.js runtime', s: 'Event loop, core modules, npm, project idea.' },
    { icon: 'LuGlobe', k: 'Week 3', t: 'HTTP and REST', s: 'A raw HTTP server, then REST design.' },
    { icon: 'LuRocket', k: 'Weeks 4–16', t: 'Express to deployment', s: 'Express, databases, auth, tests, Docker, the project.' },
  ],
  body: [
    // ---------------- Lecture 4 ----------------
    { type: 'divider', n: 4, icon: 'LuServer', topics: ['What Node.js is', 'One thread, non-blocking I/O', 'The event loop: an overview', 'Blocking vs non-blocking code'] },
    {
      type: 'concept', title: 'What Node.js is',
      lead: 'Node runs JavaScript outside the browser, with access to files, the network and the operating system.',
      bullets: [
        '**V8** compiles your JavaScript to fast machine code.',
        '**libuv** handles files, sockets and timers in the background.',
        '**Core modules** (fs, http, path, events) give you the operating system.',
        'No DOM and no window: instead there is process, require and import.',
      ],
      visual: { kind: 'layers', items: [
        { t: 'Your code', s: 'app.js, routes, services', tone: 'acc' },
        { t: 'Node core modules', s: 'fs, http, path, events, crypto' },
        { t: 'V8 engine', s: 'runs the JavaScript' },
        { t: 'libuv', s: 'event loop, thread pool, async I/O', tone: 'dark' },
        { t: 'Operating system', s: 'files, network, processes' },
      ] },
    },
    {
      type: 'compare', title: 'Thread per request, or one thread and an event loop?', vs: true,
      cols: [
        { head: 'Thread per request', icon: 'LuLayers', tone: 'warn', items: ['Each user gets a thread', 'Threads sit idle while waiting for the database', 'Memory grows with every user', 'Classic Java and PHP servers'] },
        { head: 'Node.js event loop', icon: 'LuRefreshCw', tone: 'good', items: ['One JavaScript thread for all users', 'Waiting is handed to the OS or a thread pool', 'Thousands of open connections cheaply', 'Weak at heavy CPU work in the main thread'] },
      ],
      verdict: 'Node shines when the work is mostly waiting: APIs, databases, files and other services.',
    },
    {
      type: 'diagram', title: 'The event loop, in one picture',
      visual: { kind: 'cycle', items: [
        { t: 'Run your code', s: 'call stack empties' },
        { t: 'Microtasks', s: 'resolved promises' },
        { t: 'Timers', s: 'setTimeout callbacks' },
        { t: 'I/O callbacks', s: 'file and network done' },
        { t: 'setImmediate', s: 'check phase' },
      ], center: 'event loop' },
      side: { head: 'The rule of thumb', items: ['Synchronous code always finishes first.', 'Then all resolved promises (microtasks).', 'Then timers, I/O and immediates in turn.', 'This is an overview; the details come later.'] },
    },
    {
      type: 'code', title: 'Predict the output', lang: 'js', file: 'order.js',
      code: `console.log("1 start");

setTimeout(() => console.log("4 timeout"), 0);

Promise.resolve().then(() => console.log("3 promise"));

console.log("2 end");

// Output:
// 1 start
// 2 end
// 3 promise
// 4 timeout`,
      points: ['Synchronous lines run first: 1, then 2.', 'The resolved promise is a microtask: it runs next.', 'setTimeout 0 waits for the timers phase.', 'Zero means “as soon as possible”, not “now”.'],
    },
    {
      type: 'code', title: 'Blocking vs non-blocking', lang: 'js', file: 'blocking.js',
      code: `import fs from "fs";

// blocking: nothing else runs until the file is read
const a = fs.readFileSync("big.log", "utf8");
console.log("sync read", a.length);

// non-blocking: start the read, handle it later
fs.promises.readFile("big.log", "utf8")
  .then(b => console.log("async read", b.length));
console.log("this prints before the async read");

// CPU-heavy work blocks too, even with no I/O
function slowSum(n) {
  let s = 0;
  for (let i = 0; i < n; i++) s += i;
  return s;
}`,
      points: ['Sync file calls are fine in start-up scripts, not in request handlers.', 'Async calls hand the wait to libuv.', 'A long loop blocks every user: the thread is busy.', 'Move heavy CPU work to worker threads or another service.'],
    },
    {
      type: 'diagram', title: 'What blocking costs a server',
      visual: { kind: 'gantt', unit: 'ms', bars: [
        { t: 'User A: sync read', start: 0, dur: 200, tone: 'bad' },
        { t: 'User B waits', start: 200, dur: 20, tone: 'warn' },
        { t: 'User C waits', start: 220, dur: 20, tone: 'warn' },
        { t: 'User A: async read', start: 0, dur: 200, tone: 'good' },
        { t: 'User B served', start: 5, dur: 20, tone: 'good' },
        { t: 'User C served', start: 10, dur: 20, tone: 'good' },
      ] },
      side: { head: 'Read the bars', items: ['Top: B and C wait 200 ms for A’s file.', 'Bottom: B and C are served while A’s file loads.', 'Timings are illustrative.'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Log a, a setTimeout logging b, and a resolved promise logging c. What prints last?', options: ['a', 'b', 'c', 'It varies'], answer: 1, why: 'Sync a first, then the microtask c, then the timer b.' },
        { q: 'Node is a poor fit for which job in the main thread?', options: ['Serving a JSON API', 'Streaming files', 'Resizing thousands of images', 'Chat over WebSockets'], answer: 2, why: 'Image resizing is CPU-heavy and blocks the single JavaScript thread.' },
      ],
    },
    // ---------------- Lecture 5 ----------------
    { type: 'divider', n: 5, icon: 'LuFolderOpen', topics: ['Reading and writing files with fs', 'Safe file paths with path', 'System facts with os and process', 'Publishing events with EventEmitter'] },
    {
      type: 'table', title: 'Core modules you will use most',
      head: ['Module', 'What it does', 'Typical use'],
      widths: [0.16, 0.42, 0.42],
      firstBold: true,
      rows: [
        ['fs', 'Read, write, list and watch files', 'Config, uploads, logs, CSV import'],
        ['path', 'Join and resolve paths on any OS', 'Building file paths safely'],
        ['os', 'CPU, memory, platform, home directory', 'Health checks, tool output'],
        ['events', 'EventEmitter: publish and listen', 'Streams, servers, your own modules'],
        ['process', 'argv, env, exit codes, cwd', 'CLI arguments, environment variables'],
      ],
      note: 'All built in: no npm install needed. Import with the node: prefix, e.g. "node:fs".',
    },
    {
      type: 'code', title: 'fs/promises: read, transform, write', lang: 'js', file: 'notes.js',
      code: `import { readFile, writeFile, mkdir }
  from "node:fs/promises";
import path from "node:path";

const dir = path.join(process.cwd(), "data");
const file = path.join(dir, "notes.json");

async function addNote(text) {
  await mkdir(dir, { recursive: true }); // ok if exists
  let notes = [];
  try {
    notes = JSON.parse(await readFile(file, "utf8"));
  } catch (err) {
    if (err.code !== "ENOENT") throw err; // no file: ok
  }
  notes.push({ id: notes.length + 1, text,
               at: Date.now() });
  await writeFile(file, JSON.stringify(notes, null, 2));
  return notes.length;
}`,
      points: ['mkdir with recursive: true never fails on an existing folder.', 'ENOENT means “no such file”: start with an empty list.', 'Re-throw other errors: permissions, bad JSON.', 'JSON.stringify(x, null, 2) writes readable files.'],
    },
    {
      type: 'code', title: 'path and os: work on every machine', lang: 'js', file: 'paths.js',
      code: `import path from "node:path";
import os from "node:os";

path.join("data", "2027", "jan.csv") // data/2027/jan.csv
path.resolve("data")                 // absolute path
path.extname("report.final.pdf")     // .pdf
path.basename("/var/log/app.log")    // app.log

os.platform()                        // linux, win32 ...
os.cpus().length                     // CPU cores
(os.freemem() / 1e9).toFixed(1) + " GB free"
os.homedir()`,
      points: ['Never glue paths with "/" by hand: Windows uses \\.', 'path.resolve gives an absolute path you can log.', 'os helps with health checks and tool output.', 'import.meta.dirname gives the file’s own folder (Node 20.11+).'],
    },
    {
      type: 'code', title: 'events: your own EventEmitter', lang: 'js', file: 'orders.js',
      code: `import { EventEmitter } from "node:events";

class Orders extends EventEmitter {
  place(order) {
    // ...save the order...
    this.emit("placed", order);   // tell listeners
  }
}

const orders = new Orders();
orders.on("placed", o => console.log("email", o.email));
orders.on("placed", o => console.log("stock", o.items));
orders.once("placed", () => console.log("first order!"));

orders.place({ email: "neel@example.com", items: 3 });`,
      points: ['emit sends an event; on adds a listener.', 'Many listeners can react to one event.', 'once listens a single time, then removes itself.', 'Streams and HTTP servers are EventEmitters too.'],
    },
    {
      type: 'diagram', title: 'One event, many listeners',
      visual: { kind: 'boxes', nodes: [
        { id: 'o', x: 0, y: 34, w: 28, h: 32, t: 'orders.place()', s: 'emit("placed")', tone: 'acc' },
        { id: 'e', x: 66, y: 0, w: 34, h: 26, t: 'Email receipt' },
        { id: 's', x: 66, y: 37, w: 34, h: 26, t: 'Update stock' },
        { id: 'f', x: 66, y: 74, w: 34, h: 26, t: 'First-order banner', s: 'once', tone: 'soft' },
      ], edges: [{ a: 'o', b: 'e' }, { a: 'o', b: 's' }, { a: 'o', b: 'f' }] },
      side: { head: 'Why it helps', items: ['The order code does not know about email or stock.', 'Add a new reaction without touching place().', 'Listeners run in the order they were added.'] },
    },
    {
      type: 'code', title: 'A small CLI tool with process.argv', lang: 'js', file: 'notes-cli.js',
      code: `#!/usr/bin/env node
import { addNote, listNotes } from "./notes.js";

const [cmd, ...rest] = process.argv.slice(2);

if (cmd === "add") {
  const n = await addNote(rest.join(" "));
  console.log(\`Saved. You have \${n} notes.\`);
} else if (cmd === "list") {
  for (const note of await listNotes())
    console.log(note.id, note.text);
} else {
  console.error("Usage: notes add <text> | notes list");
  process.exit(1);           // non-zero = failure
}`,
      points: ['argv[0] is node, argv[1] the script; your words start at 2.', 'Exit code 0 means success; anything else is failure.', 'Write errors to stderr with console.error.', 'This is today’s practice task.'],
    },
    {
      type: 'mistakes', title: 'Core-module mistakes',
      items: [
        { bad: 'Building paths as "data/" + name.', fix: 'Use path.join so it works on Windows and Linux.' },
        { bad: 'Catching every error and ignoring it.', fix: 'Handle the ones you expect (ENOENT); re-throw the rest.' },
        { bad: 'Reading a 2 GB log with readFile.', fix: 'Use a stream (fs.createReadStream) to read in chunks.' },
        { bad: 'Emitting "error" with no listener.', fix: 'Always add an error listener: an unhandled "error" crashes the process.' },
      ],
    },
    // ---------------- Lecture 6 ----------------
    { type: 'divider', n: 6, icon: 'LuPackage', topics: ['The package.json file', 'Dependencies and versions', 'Scripts and nodemon', 'Choosing your semester project'] },
    {
      type: 'code', title: 'package.json: your project’s ID card', lang: 'js', file: 'package.json',
      code: `{
  "name": "notes-api",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "start": "node src/index.js",
    "dev": "nodemon src/index.js",
    "lint": "eslint src"
  },
  "dependencies": { "express": "^5.1.0" },
  "devDependencies": {
    "nodemon": "^3.1.0", "eslint": "^9.0.0"
  },
  "engines": { "node": ">=22" }
}`,
      points: ['"type": "module" turns on import/export.', 'dependencies ship with the app; devDependencies are for building and testing.', 'scripts run with npm run dev, npm run lint.', 'Version numbers are examples; use the current releases.'],
    },
    {
      type: 'table', title: 'npm commands you will use every week',
      head: ['Command', 'What it does'],
      widths: [0.38, 0.62],
      rows: [
        ['`npm init -y`', 'Create package.json with defaults'],
        ['`npm install express`', 'Add a dependency and update the lock file'],
        ['`npm install -D nodemon`', 'Add a development-only dependency'],
        ['`npm ci`', 'Clean install exactly from package-lock.json (CI, servers)'],
        ['`npm run dev`', 'Run the dev script from package.json'],
        ['`npm outdated` / `npm audit`', 'Find old packages and known security issues'],
      ],
    },
    {
      type: 'diagram', title: 'Reading a version number',
      visual: { kind: 'boxes', nodes: [
        { id: 'v', x: 0, y: 0, w: 100, h: 24, t: '^5.1.3', tone: 'acc' },
        { id: 'a', x: 0, y: 50, w: 30, h: 34, t: '5 = major', s: 'breaking changes' },
        { id: 'b', x: 35, y: 50, w: 30, h: 34, t: '1 = minor', s: 'new features, compatible', tone: 'soft' },
        { id: 'c', x: 70, y: 50, w: 30, h: 34, t: '3 = patch', s: 'bug fixes' },
      ], edges: [{ a: 'v', b: 'a' }, { a: 'v', b: 'b' }, { a: 'v', b: 'c' }] },
      side: { head: 'Ranges', items: ['^5.1.3 allows 5.x.y from 5.1.3 up.', '~5.1.3 allows only 5.1.y.', 'The lock file pins the exact versions installed.', 'Commit package-lock.json; never node_modules.'] },
    },
    {
      type: 'steps', title: 'Choosing your semester project',
      steps: [
        { icon: 'LuUsers', head: 'Real users', text: 'Someone who would use it: students, a club, a small shop.' },
        { icon: 'LuDatabase', head: 'Real data', text: 'At least three related things to store, such as users, items, orders.' },
        { icon: 'LuLock', head: 'Accounts', text: 'Sign-up and login, with something only some users may do.' },
        { icon: 'LuRuler', head: 'Right size', text: 'A first version you can build in six weeks.' },
      ],
    },
    {
      type: 'cards', title: 'Project ideas that fit the course',
      cards: [
        { icon: 'LuLibrary', head: 'Book exchange', text: 'Students list books, request swaps and rate each other.' },
        { icon: 'LuCalendarCheck', head: 'Lab slot booking', text: 'Book lab machines by the hour; admins manage slots.', tone: 'sky' },
        { icon: 'LuUtensils', head: 'Canteen pre-order', text: 'Order ahead, pay at the counter, track ready status.', tone: 'good' },
        { icon: 'LuTicket', head: 'Event tickets', text: 'Clubs create events; students register and check in.', tone: 'warn' },
      ],
    },
    {
      type: 'lab', title: 'Practice: CLI tool and project idea', ref: 'L4–L6 practice', time: '3 lectures',
      goal: 'Use the runtime and core modules, then set up a proper npm project.',
      steps: [
        'Run the blocking vs non-blocking demo and record both timings.',
        'Build the notes CLI: add, list and delete, saving to a JSON file.',
        'Add package.json scripts for start, dev (nodemon) and lint.',
        'Submit your project idea: users, three data entities, and the main flows.',
      ],
      deliver: 'week2/ folder with the CLI and a one-page project idea in your repository.',
      visual: { kind: 'terminal', title: 'notes', lines: ['$ npm run dev', '$ node notes-cli.js add buy chai', 'Saved. You have 3 notes.', '$ node notes-cli.js list', '1 revise promises', '2 read fs docs', '3 buy chai'] },
    },
    {
      type: 'mistakes', title: 'npm and project mistakes',
      items: [
        { bad: 'Committing node_modules.', fix: 'Add it to .gitignore; commit package-lock.json instead.' },
        { bad: 'Installing nodemon as a normal dependency.', fix: 'Use -D: it is only for development.' },
        { bad: 'Installing a package for a one-line task.', fix: 'Check the core modules first; every package is code you trust.' },
        { bad: 'A project idea with no data relations.', fix: 'Pick one with at least three linked entities.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Which belongs in devDependencies?', options: ['express', 'nodemon', 'mongoose', 'bcrypt'], answer: 1, why: 'nodemon restarts the server while you develop; production does not need it.' },
        { q: '^4.2.1 allows which upgrade?', options: ['5.0.0', '4.9.0', '3.9.9', 'None'], answer: 1, why: 'Caret allows minor and patch updates within major version 4.' },
      ],
    },
  ],
  recap: [
    'Node = V8 + libuv + core modules: JavaScript with access to files, network and the OS.',
    'One JavaScript thread serves many users because waiting is handed off; never block it.',
    'Event loop order: synchronous code, then microtasks (promises), then timers and I/O.',
    'fs/promises, path, os, events and process cover most small tools and server needs.',
    'package.json holds scripts and dependencies; commit the lock file, never node_modules.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Blocking vs non-blocking demo.', 'Predict the output of 5 snippets.'] },
    { level: 'Core', items: ['Notes CLI that reads and writes files.', 'Project idea submitted.'] },
    { level: 'Stretch', items: ['Add a word-count command to the CLI.', 'Add npm scripts for lint and start.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGlobe', k: 'Next week', t: 'HTTP and REST: a raw http server, methods, status codes and designing resources.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Project idea approved.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Open your browser’s Network tab on any site and note three status codes you see.' },
    ],
  },
};
