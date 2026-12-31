// Tier 1 · Backend Engineering (Node.js and Express), week 1: Diagnostic; modern JavaScript. Lectures 1–3.
module.exports = {
  weekTitle: 'Diagnostic and modern JavaScript',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Take the diagnostic and set up Node.js, VS Code and Git on your machine.' },
    { icon: 'LuGitBranch', t: 'Create the project repository and make clean commits from day one.' },
    { icon: 'LuBraces', t: 'Write modern JavaScript: let and const, arrow functions, destructuring, spread and modules.' },
    { icon: 'LuTimer', t: 'Explain callbacks, promises and async/await, and handle errors in each.' },
    { icon: 'LuWorkflow', t: 'Run independent tasks in parallel with Promise.all and know when not to.' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'This week', t: 'Modern JavaScript', s: 'Tooling, ES6+ syntax, modules and async code.' },
    { icon: 'LuServer', k: 'Week 2', t: 'The Node.js runtime', s: 'Event loop, core modules, npm and the project idea.' },
    { icon: 'LuGlobe', k: 'Week 3', t: 'HTTP and REST', s: 'A raw HTTP server, then REST resource design.' },
    { icon: 'LuRocket', k: 'Weeks 4–16', t: 'Express to deployment', s: 'Express, databases, auth, testing, Docker and the semester project.' },
  ],
  body: [
    // ---------------- Lecture 1 ----------------
    { type: 'divider', n: 1, icon: 'LuClipboardCheck', topics: ['The diagnostic test', 'What a backend does', 'Installing Node.js and VS Code', 'Git: repository, commit, push'] },
    {
      type: 'concept', title: 'What a backend engineer builds',
      lead: 'The backend is the part of an app you never see: it stores data, applies the rules and answers requests.',
      bullets: [
        '**Receives requests** from web pages, mobile apps and other services.',
        '**Applies business rules**: is this user allowed? Is there stock? What is the price?',
        '**Reads and writes data** in a database, safely and quickly.',
        '**Sends a response**, usually JSON, with a status code that says what happened.',
      ],
      visual: { kind: 'boxes', nodes: [
        { id: 'c', x: 0, y: 34, w: 22, h: 32, t: 'Browser or app', s: 'sends a request', icon: 'LuSmartphone' },
        { id: 's', x: 36, y: 30, w: 28, h: 40, t: 'Node.js server', s: 'routes, rules, auth', tone: 'acc', icon: 'LuServer' },
        { id: 'd', x: 78, y: 34, w: 22, h: 32, t: 'Database', s: 'orders, users', shape: 'cyl' },
      ], edges: [
        { a: 'c', b: 's', t: 'GET /orders' }, { a: 's', b: 'd', t: 'query' },
      ], caption: 'This course builds the middle box, one layer at a time.' },
    },
    {
      type: 'table', title: 'The diagnostic and how it is used',
      head: ['Part', 'What it checks', 'Why it matters'],
      widths: [0.22, 0.42, 0.36],
      rows: [
        ['JavaScript basics', 'Variables, functions, arrays, objects, loops', 'Everything in Node is JavaScript'],
        ['Web basics', 'What HTTP, a URL and JSON are', 'The language of every API'],
        ['Problem solving', 'One short coding task', 'Turning an idea into working code'],
        ['Tools', 'Terminal and Git familiarity', 'You will use both every lecture'],
      ],
      note: 'The score sets your starting point and stretch tasks. It does not count towards marks.',
    },
    {
      type: 'steps', title: 'Set up your machine',
      steps: [
        { icon: 'LuDownload', head: 'Node.js LTS', text: 'Install the LTS release. Check with node -v and npm -v.' },
        { icon: 'LuCode', head: 'VS Code', text: 'Add ESLint and Prettier; turn on format on save.' },
        { icon: 'LuGitBranch', head: 'Git', text: 'Set user.name and user.email; create a GitHub account.' },
        { icon: 'LuFolderGit2', head: 'Repository', text: 'Create the course repo; clone it; first commit.' },
      ],
    },
    {
      type: 'code', title: 'Your first commit, from the terminal', lang: 'bash', file: 'terminal',
      code: `node -v                     # v22.x (LTS)
git config --global user.name "Asha Verma"
git config --global user.email "asha@example.com"

mkdir backend-course && cd backend-course
git init
echo "# Backend course" > README.md
echo "node_modules/" > .gitignore
git add README.md .gitignore
git commit -m "Start the course repository"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main`,
      points: ['Use the LTS version of Node: it gets fixes for the longest time.', '.gitignore keeps node_modules out of the repository.', 'One commit per meaningful change, with a message that says what.', 'push -u sets the default remote so later you just type git push.'],
    },
    {
      type: 'diagram', title: 'The Git workflow you will use every day',
      visual: { kind: 'flow', steps: [
        { t: 'Working folder', s: 'edit files', tone: 'soft' },
        { t: 'Staging area', s: 'git add' },
        { t: 'Local repo', s: 'git commit' },
        { t: 'GitHub', s: 'git push', tone: 'acc' },
      ], labels: ['add', 'commit', 'push'], caption: 'git status tells you which stage each file is in.' },
      side: { head: 'Habits that help', items: ['Commit small and often.', 'Write the message as an instruction: “Add login route”.', 'Pull before you start work each day.', 'Never commit secrets or .env files.'] },
    },
    // ---------------- Lecture 2 ----------------
    { type: 'divider', n: 2, icon: 'LuBraces', topics: ['Variables with let and const', 'Arrow functions and template literals', 'Destructuring and spread', 'ES modules: import and export'] },
    {
      type: 'compare', title: 'var, let or const?', vs: false,
      cols: [
        { head: 'const', icon: 'LuLock', tone: 'good', items: ['Cannot be reassigned', 'Block scoped', 'Use by default'] },
        { head: 'let', icon: 'LuPencil', tone: 'acc', items: ['Can be reassigned', 'Block scoped', 'Use for counters and values that change'] },
        { head: 'var', icon: 'LuBan', tone: 'bad', items: ['Function scoped, leaks out of blocks', 'Hoisted: usable before its line', 'Avoid in new code'] },
      ],
      verdict: 'Write const first. Change it to let only when you really need to reassign.',
    },
    {
      type: 'code', title: 'Arrow functions and template literals', lang: 'js', file: 'syntax.js',
      code: `// function declaration
function priceWithTax(price, rate) {
  return price * (1 + rate);
}

// the same as an arrow function
const withTax = (price, rate) => price * (1 + rate);

const items = [499, 1299, 250];
const total = items.map(p => withTax(p, 0.18))
                   .reduce((sum, p) => sum + p, 0);

console.log(\`Total: ₹\${total.toFixed(2)}\`);
// Total: ₹2410.84`,
      points: ['One-expression arrows return the value without return.', 'map transforms each item; reduce folds them into one value.', 'Backticks allow \${...} inside strings.', 'Arrows do not get their own this: useful in callbacks.'],
    },
    {
      type: 'code', title: 'Destructuring and spread', lang: 'js', file: 'objects.js',
      code: `const order = { id: 42, customer: "Kiran",
                total: 1299, status: "paid" };

// pull fields out by name
const { id, total } = order;

// rename and give a default
const { coupon: code = "NONE" } = order;

// copy and change one field: the original stays as it is
const shipped = { ...order, status: "shipped" };

// arrays too
const [first, ...rest] = [10, 20, 30];   // 10, [20, 30]
const all = [...rest, 40];               // [20, 30, 40]`,
      points: ['Destructuring reads fields into variables in one line.', '{ ...obj } makes a shallow copy; later keys win.', 'Spread is how you update data without mutating it.', 'Express handlers use this constantly: const { id } = req.params.'],
    },
    {
      type: 'diagram', title: 'Spread copies the top level only',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 8, w: 30, h: 22, t: 'order', s: 'id, status, address →', tone: 'soft' },
        { id: 'b', x: 0, y: 62, w: 30, h: 22, t: 'shipped', s: 'id, status, address →', tone: 'acc' },
        { id: 'x', x: 62, y: 35, w: 34, h: 28, t: 'address object', s: 'city: "Patiala"', shape: 'cyl' },
      ], edges: [
        { a: 'a', b: 'x', t: 'same reference' }, { a: 'b', b: 'x', t: 'same reference', labelBelow: true },
      ], caption: 'Changing shipped.address.city also changes order.address.city.' },
      side: { head: 'So remember', items: ['Top-level fields are copied.', 'Nested objects are shared.', 'Copy nested objects too, or use structuredClone().'] },
    },
    {
      type: 'code', title: 'ES modules: split code into files', lang: 'js', file: 'pricing.js and app.js',
      code: `// pricing.js
export const GST = 0.18;
export function withTax(p) { return p * (1 + GST); }
export default function format(p) {
  return \`₹\${p.toFixed(2)}\`;
}

// app.js
import format, { withTax, GST } from "./pricing.js";
console.log(format(withTax(1000)), GST);   // ₹1180.00 0.18

// package.json needs:  "type": "module"`,
      points: ['Named exports: import them by name in braces.', 'One default export per file, imported without braces.', 'Include the .js extension in Node import paths.', 'Older code uses require() and module.exports (CommonJS).'],
    },
    {
      type: 'mistakes', title: 'Modern JavaScript mistakes',
      items: [
        { bad: 'Using == and getting "0" == 0 is true.', fix: 'Always use === and !==, which also compare types.' },
        { bad: 'Mutating a shared object, then wondering why another part changed.', fix: 'Copy with spread and change the copy.' },
        { bad: 'Forgetting return in a multi-line arrow: x => { x * 2 }.', fix: 'Braces need return; or drop the braces for one expression.' },
        { bad: 'import from "./pricing" and getting “module not found”.', fix: 'Node ES modules need the full file name: "./pricing.js".' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'const user = { name: "Neel" }; user.name = "Ravi"; What happens?', options: ['TypeError', 'name becomes "Ravi"', 'A new object is made', 'Nothing changes'], answer: 1, why: 'const stops reassigning the variable, not changing the object it points to.' },
        { q: 'const { a, ...rest } = { a: 1, b: 2, c: 3 }; rest is:', options: ['{ a: 1 }', '[2, 3]', '{ b: 2, c: 3 }', 'undefined'], answer: 2, why: 'Rest collects the remaining properties into a new object.' },
      ],
    },
    // ---------------- Lecture 3 ----------------
    { type: 'divider', n: 3, icon: 'LuTimer', topics: ['Why servers need asynchronous code', 'Callbacks and the error-first style', 'Promises and chaining', 'Writing async code with await'] },
    {
      type: 'keyidea', icon: 'LuTimer', title: 'Key idea',
      statement: 'A server must not sit idle while a file or database answers. Asynchronous code starts the work and carries on, then handles the result when it arrives.',
      sub: 'One Node process can serve thousands of users because it never waits with its hands folded.',
    },
    {
      type: 'diagram', title: 'Waiting versus not waiting',
      visual: { kind: 'gantt', unit: 'ms', bars: [
        { t: 'Sync: read A', start: 0, dur: 100, tone: 'bad' },
        { t: 'Sync: read B', start: 100, dur: 100, tone: 'bad' },
        { t: 'Sync: query DB', start: 200, dur: 100, tone: 'bad' },
        { t: 'Async: read A', start: 0, dur: 100, tone: 'good' },
        { t: 'Async: read B', start: 0, dur: 100, tone: 'good' },
        { t: 'Async: query DB', start: 0, dur: 100, tone: 'good' },
      ] },
      side: { head: 'Read the bars', items: ['Done one after another: 300 ms in total.', 'Started together: about 100 ms in total.', 'Node runs your JavaScript on one thread; the waiting happens elsewhere.', 'Timings are illustrative.'] },
    },
    {
      type: 'code', title: 'Callbacks: the original style', lang: 'js', file: 'callbacks.js',
      code: `import fs from "fs";

fs.readFile("orders.json", "utf8", (err, text) => {
  if (err) {                       // error comes first
    console.error("Could not read:", err.message);
    return;
  }
  const orders = JSON.parse(text);
  console.log(orders.length, "orders");
});

console.log("This line prints first");`,
      points: ['The callback runs later, when the file has been read.', 'Node callbacks put the error first: (err, result).', 'The last line prints before the file contents.', 'Nesting callbacks inside callbacks gets hard to read fast.'],
    },
    {
      type: 'code', title: 'Promises: then and catch', lang: 'js', file: 'promises.js',
      code: `import { readFile } from "fs/promises";

readFile("orders.json", "utf8")
  .then(text => JSON.parse(text))
  .then(orders => orders.filter(o => o.status === "paid"))
  .then(paid => console.log(paid.length, "paid orders"))
  .catch(err => console.error("Failed:", err.message))
  .finally(() => console.log("done"));

// A promise is pending, then fulfilled or rejected, once.`,
      points: ['Each then gets the value returned by the step before.', 'One catch at the end handles an error from any step.', 'finally runs either way: good for clean-up.', 'fs/promises gives promise versions of the file functions.'],
    },
    {
      type: 'diagram', title: 'The three states of a promise',
      visual: { kind: 'boxes', nodes: [
        { id: 'p', x: 0, y: 35, w: 26, h: 30, t: 'Pending', s: 'work in progress', tone: 'warn' },
        { id: 'f', x: 64, y: 5, w: 34, h: 30, t: 'Fulfilled', s: 'has a value → then', tone: 'good' },
        { id: 'r', x: 64, y: 65, w: 34, h: 30, t: 'Rejected', s: 'has an error → catch', tone: 'bad' },
      ], edges: [
        { a: 'p', b: 'f', t: 'resolve(value)' }, { a: 'p', b: 'r', t: 'reject(error)', labelBelow: true },
      ], caption: 'A settled promise never changes state again.' },
      side: { head: 'Remember', items: ['Pending until the work finishes.', 'Settles exactly once.', 'An unhandled rejection can crash a Node process.'] },
    },
    {
      type: 'code', title: 'async/await: promises that read like normal code', lang: 'js', file: 'await.js',
      code: `import { readFile } from "fs/promises";

async function paidTotal(path) {
  try {
    const text = await readFile(path, "utf8");
    const orders = JSON.parse(text);
    return orders
      .filter(o => o.status === "paid")
      .reduce((sum, o) => sum + o.total, 0);
  } catch (err) {
    console.error("Could not total:", err.message);
    return 0;
  }
}

// top-level await works in ES modules
const total = await paidTotal("orders.json");`,
      points: ['await pauses this function, not the whole server.', 'An async function always returns a promise.', 'try/catch handles rejected awaits and thrown errors alike.', 'Top-level await works only in ES modules.'],
    },
    {
      type: 'code', title: 'Run independent work in parallel', lang: 'js', file: 'parallel.js',
      code: `// slow: each await waits for the one before
const user   = await getUser(7);
const orders = await getOrders(7);
const offers = await getOffers();

// faster: start all three, then wait for all of them
const [u, o, f] = await Promise.all([
  getUser(7), getOrders(7), getOffers(),
]);

// keep going even if some fail
const results = await Promise.allSettled([a(), b()]);`,
      points: ['Await in a row only when a step needs the one before.', 'Promise.all rejects as soon as any one rejects.', 'allSettled waits for every promise and reports each result.', 'Parallel calls can overload a database: limit how many you start.'],
    },
    {
      type: 'table', title: 'Which async tool when',
      head: ['Situation', 'Use', 'Why'],
      widths: [0.38, 0.24, 0.38],
      rows: [
        ['Step 2 needs step 1’s result', '`await` one after another', 'There is nothing to run in parallel'],
        ['Independent calls, all needed', '`Promise.all`', 'Total time ≈ the slowest call'],
        ['Independent calls, some may fail', '`Promise.allSettled`', 'You see every success and failure'],
        ['First answer wins (timeouts)', '`Promise.race`', 'Settles with the first to finish'],
        ['Old library with callbacks', '`util.promisify`', 'Turns it into a promise function'],
      ],
    },
    {
      type: 'mistakes', title: 'Async mistakes that break servers',
      items: [
        { bad: 'Forgetting await: const user = getUser(7); then user.name is undefined.', fix: 'await the call, or use .then; a promise is not the value.' },
        { bad: 'No catch on a promise chain.', fix: 'Add catch or try/catch; an unhandled rejection can stop the process.' },
        { bad: 'await inside a for loop over 1,000 independent items.', fix: 'Use Promise.all in batches when the items do not depend on each other.' },
        { bad: 'Using readFileSync inside a request handler.', fix: 'Sync calls block every user; use the promise version.' },
      ],
    },
    {
      type: 'lab', title: 'Practice: async exercises', ref: 'L2–L3 practice', time: '2 lectures',
      goal: 'Write modern, asynchronous JavaScript and commit it to the course repository.',
      steps: [
        'Rewrite 10 short snippets your trainer shares using const, arrows, destructuring and spread.',
        'Read orders.json three ways: callback, then/catch and async/await.',
        'Fetch three independent fake services with await in a row, then with Promise.all; log both times.',
        'Make one service fail and handle it with try/catch and with allSettled.',
      ],
      deliver: 'A folder week1/ in your repository with the exercises and a short README of the timings.',
      visual: { kind: 'terminal', title: 'node week1/parallel.js', lines: ['$ node week1/parallel.js', 'one by one:  912 ms', 'Promise.all: 305 ms', 'allSettled:  2 ok, 1 failed', '$ git add week1/', '$ git commit -m "Week 1"'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'What does an async function return?', options: ['The value directly', 'A promise', 'undefined', 'A callback'], answer: 1, why: 'Every async function returns a promise of its return value.' },
        { q: 'Three independent calls take 100, 200 and 300 ms. With Promise.all the total is about:', options: ['100 ms', '300 ms', '600 ms', '900 ms'], answer: 1, why: 'They run together, so the total is the slowest one.' },
      ],
    },
  ],
  recap: [
    'A backend receives requests, applies rules, stores data and answers with JSON and a status code.',
    'Node LTS, VS Code and Git are set up; commit small and never commit node_modules or secrets.',
    'Prefer const, arrows, destructuring and spread; update data by copying, not mutating.',
    'Async code starts work and handles the result later: callbacks, promises, then async/await.',
    'Await in sequence only when steps depend on each other; otherwise use Promise.all.',
  ],
  practice: [
    { level: 'Warm-up', items: ['10 syntax exercises: arrows, destructuring, spread.', 'Make three commits with clear messages.'] },
    { level: 'Core', items: ['5 async exercises: callback, promise and await versions.', 'Time sequential vs Promise.all calls.'] },
    { level: 'Stretch', items: ['Wrap a callback function with util.promisify.', 'Write a timeout helper with Promise.race.'] },
  ],
  next: {
    cards: [
      { icon: 'LuServer', k: 'Next week', t: 'The Node.js runtime: the event loop, core modules (fs, path, events) and npm.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Diagnostic recorded and your Git repository created.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Think of a semester project idea: a small app that needs users and data.' },
    ],
  },
};
