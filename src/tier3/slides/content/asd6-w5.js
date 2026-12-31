// Advanced System Design, week 5: Event loop and OOP. Sessions 9–10.
module.exports = {
  weekTitle: 'Event loop and OOP',
  outcomes: [
    { icon: 'LuRefreshCw', t: 'Explain the Node.js event loop: call stack, phases, microtasks, macrotasks and the libuv thread pool.' },
    { icon: 'LuListOrdered', t: 'Predict the output order of code mixing promises, timers and process.nextTick.' },
    { icon: 'LuZap', t: 'Run independent I/O in parallel with Promise.all, and move CPU work off the loop with worker_threads.' },
    { icon: 'LuBoxes', t: 'Apply OOP in TypeScript: interfaces, abstract classes, generics, and composition over inheritance.' },
    { icon: 'LuBug', t: 'Reproduce and fix a dirty read, phantom read, lost update and deadlock in lab 5.' },
  ],
  roadmap: [
    { icon: 'LuLock', k: 'Week 4', t: 'Transactions and schemas', s: 'ACID, isolation, locking, ledgers and idempotency.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Event loop and OOP', s: 'Async Node.js, the Instagram case study, TypeScript OOP, lab 5.' },
    { icon: 'LuShapes', k: 'Week 6', t: 'SOLID and UML', s: 'Five design principles, class and sequence diagrams, Jest.' },
    { icon: 'LuClipboardCheck', k: 'Week 7', t: 'ST1', s: 'Covers lectures 1–20.' },
  ],
  body: [
    // ---------------- Session 9 ----------------
    { type: 'divider', n: 9, icon: 'LuRefreshCw', topics: ['One thread, many connections', 'Event loop phases', 'Microtasks and macrotasks', 'Promise.all, workers and the Instagram case'] },
    {
      type: 'keyidea', icon: 'LuRefreshCw',
      statement: 'Node runs your JavaScript on one thread, and never waits for I/O. It starts the work, moves on, and runs a callback when the result arrives.',
      sub: 'That is how one process serves thousands of connections. It is also why one slow, CPU-heavy function freezes every user at once.',
    },
    {
      type: 'diagram', title: 'What runs where',
      visual: { kind: 'boxes', nodes: [
        { id: 'stack', x: 0, y: 6, w: 30, h: 36, t: 'Call stack', s: 'your JS, one frame at a time', tone: 'acc' },
        { id: 'micro', x: 0, y: 58, w: 30, h: 36, t: 'Microtask queue', s: 'promise callbacks, nextTick', tone: 'good' },
        { id: 'loop', x: 38, y: 32, w: 24, h: 36, t: 'Event loop', s: 'picks the next callback', tone: 'sky' },
        { id: 'macro', x: 70, y: 6, w: 30, h: 36, t: 'Macrotask queues', s: 'timers, I/O, setImmediate' },
        { id: 'uv', x: 70, y: 58, w: 30, h: 36, t: 'libuv + OS', s: 'sockets; thread pool for fs, dns, crypto', tone: 'warn' },
      ], edges: [{ a: 'loop', b: 'stack', t: 'push' }, { a: 'micro', b: 'loop' }, { a: 'macro', b: 'loop' }, { a: 'uv', b: 'macro', t: 'done' }] },
      side: { head: 'The rule', items: ['Run the current callback until the stack is empty.', 'Then drain all microtasks.', 'Then take the next macrotask from the current phase.', 'Network I/O uses the OS; file and crypto work uses 4 pool threads by default.'] },
    },
    {
      type: 'diagram', title: 'One turn of the event loop',
      visual: { kind: 'cycle', center: 'tick', hot: 2, items: ['Timers: setTimeout, setInterval', 'Pending callbacks', 'Poll: I/O results', 'Check: setImmediate', 'Close callbacks'] },
      side: { head: 'Between every callback', items: ['process.nextTick queue runs first.', 'Then the promise microtask queue.', 'Only then does the loop move on.', 'A nextTick that schedules itself forever starves I/O.'] },
    },
    {
      type: 'table', title: 'Who does the waiting?',
      head: ['Work', 'Where it runs', 'Blocks the loop?'],
      widths: [0.36, 0.38, 0.26],
      rows: [
        ['HTTP, database and Redis sockets', 'OS (epoll, kqueue, IOCP)', 'No'],
        ['fs.readFile, dns.lookup', 'libuv thread pool (4 threads)', 'No, but the pool can queue up'],
        ['crypto.pbkdf2, zlib.gzip, bcrypt', 'libuv thread pool', 'No, but CPU-heavy'],
        ['JSON.parse of a 50 MB body', 'Main thread', 'Yes'],
        ['A for loop over a million items', 'Main thread', 'Yes'],
        ['fs.readFileSync, crypto.pbkdf2Sync', 'Main thread', 'Yes: never in a request handler'],
      ],
      note: 'UV_THREADPOOL_SIZE raises the pool size when many file or crypto calls queue up.',
    },
    {
      type: 'code', title: 'Predict the output', lang: 'js', file: 'order.js',
      code: `console.log("1 sync");

setTimeout(() => console.log("5 timeout"), 0);
setImmediate(() => console.log("6 immediate"));

Promise.resolve().then(() => console.log("4 promise"));
process.nextTick(() => console.log("3 nextTick"));

console.log("2 sync");

// 1 sync, 2 sync, 3 nextTick, 4 promise,
// then 5 timeout and 6 immediate
// (their order can swap in the main module;
//  inside an I/O callback, immediate is always first)`,
      points: ['Synchronous code always finishes first.', 'nextTick runs before promise callbacks.', 'Timers and setImmediate are macrotasks in different phases.'],
    },
    {
      type: 'code', title: 'Callbacks, promises, async/await and Promise.all', lang: 'js', file: 'profile.js',
      code: `// sequential: about 120 + 80 + 100 = 300 ms
async function profileSlow(id) {
  const user  = await db.getUser(id);        // 120 ms
  const posts = await db.getPosts(id);       //  80 ms
  const stats = await cache.getStats(id);    // 100 ms
  return { user, posts, stats };
}

// parallel: about max(120, 80, 100) = 120 ms
async function profileFast(id) {
  const [user, posts, stats] = await Promise.all([
    db.getUser(id), db.getPosts(id), cache.getStats(id),
  ]);
  return { user, posts, stats };
}
// Promise.allSettled: keep going if one fails`,
      points: ['Await one after another only when a call needs the previous result.', 'Promise.all rejects as soon as any promise rejects.', 'allSettled returns every outcome for partial results.'],
    },
    {
      type: 'code', title: 'Keep CPU work off the event loop', lang: 'js', file: 'thumbs.js',
      code: `// BAD: resizing on the main thread blocks every request
app.post("/thumb", (req, res) => {
  res.send(resizeSync(req.body));   // 400 ms of CPU
});

// GOOD: hand it to a worker thread
const { Worker } = require("node:worker_threads");

function resizeInWorker(buf) {
  return new Promise((resolve, reject) => {
    const w = new Worker("./resize-worker.js",
                         { workerData: buf });
    w.once("message", resolve);
    w.once("error", reject);
  });
}

app.post("/thumb", async (req, res) => {
  res.send(await resizeInWorker(req.body));
});`,
      points: ['Workers run JavaScript on other threads with their own event loops.', 'In production, reuse a pool of workers (for example piscina).', 'cluster or PM2 runs one process per CPU core for more throughput.'],
    },
    {
      type: 'stat', title: 'What one blocking call costs',
      lead: 'An API serving 200 requests per second; one endpoint runs 200 ms of synchronous CPU work:',
      stats: [
        { value: '200 ms', label: 'Every other request waits while it runs' },
        { value: '5', label: 'Such calls per second fill the only thread completely' },
        { value: '< 5 ms', label: 'Typical event-loop lag on a healthy service' },
        { value: '8 cores', label: 'A cluster of 8 processes still blocks one user in 8' },
      ],
      note: 'Watch event-loop lag in production (perf_hooks.monitorEventLoopDelay); lab 7 measures it under load.',
    },
    {
      type: 'table', title: 'Case study 1: Instagram, from blocking to async',
      head: ['Stage', 'How a feed request was handled', 'Result'],
      widths: [0.2, 0.46, 0.34],
      rows: [
        ['Early', 'One worker per request; each database and cache call waited in turn', 'Workers sat idle on I/O; more servers for the same traffic'],
        ['Async I/O', 'Fetch the user, follow graph and ranked posts concurrently', 'Feed time near the slowest call, not the sum'],
        ['Background work', 'Thumbnails, notifications and counters moved to queues and workers', 'Requests return fast; heavy work runs later'],
        ['Caching', 'Hot feeds and counts served from memory', 'Far fewer database reads'],
      ],
      note: 'The lesson applies to any stack: overlap waiting, move CPU and slow work out of the request, and cache what is read often.',
    },
    { type: 'quiz', questions: [
      { q: 'Three independent database calls take 50, 70 and 90 ms. How long does Promise.all take?', options: ['About 50 ms', 'About 90 ms', 'About 210 ms', 'About 70 ms'], answer: 1, why: 'They run concurrently, so the total is close to the slowest call.' },
      { q: 'Which runs first: a promise .then callback or a setTimeout(…, 0) callback?', options: ['setTimeout', 'The promise callback', 'It is random', 'Whichever was written first'], answer: 1, why: 'Microtasks are drained before the loop moves to the timers phase.' },
    ] },

    // ---------------- Session 10 ----------------
    { type: 'divider', n: 10, icon: 'LuBoxes', topics: ['The four pillars in practice', 'Interfaces and abstract classes in TypeScript', 'Generics', 'Composition over inheritance; lab 5'] },
    {
      type: 'cards', title: 'The four pillars, in one booking system',
      cards: [
        { icon: 'LuLock', head: 'Encapsulation', text: 'Booking keeps seats private; only reserve() and cancel() change them.' },
        { icon: 'LuLayers', head: 'Abstraction', text: 'Callers use a PaymentGateway interface, never Razorpay or Stripe details.', tone: 'sky' },
        { icon: 'LuGitBranch', head: 'Inheritance', text: 'MovieShow and ConcertShow share Show’s pricing and timing.', tone: 'warn' },
        { icon: 'LuShapes', head: 'Polymorphism', text: 'gateway.charge() runs the right code for whichever gateway was injected.', tone: 'good' },
      ],
    },
    {
      type: 'code', title: 'Interfaces and an abstract class', lang: 'js', file: 'payments.ts',
      code: `interface PaymentGateway {
  charge(amountPaise: number, ref: string): Promise<string>;
}

abstract class Show {
  constructor(readonly id: string, protected basePrice: number) {}
  abstract seatPrice(row: string): number;      // each type decides
  isWeekend(d: Date): boolean { return [0, 6].includes(d.getDay()); }
}

class MovieShow extends Show {
  seatPrice(row: string) {
    return row <= "C" ? this.basePrice : this.basePrice * 1.5;
  }
}

class RazorpayGateway implements PaymentGateway {
  async charge(amountPaise: number, ref: string) {
    // call the Razorpay API here
    return "pay_" + ref;
  }
}`,
      codeW: 8.4,
      points: ['An interface is a pure contract: no code, no state.', 'An abstract class shares code and forces subclasses to fill gaps.', 'readonly and protected are checked at compile time.'],
    },
    {
      type: 'code', title: 'Generics: one repository for every entity', lang: 'js', file: 'repo.ts',
      code: `interface Entity { id: string }

interface Repository<T extends Entity> {
  findById(id: string): Promise<T | null>;
  save(item: T): Promise<void>;
}

class InMemoryRepo<T extends Entity> implements Repository<T> {
  private items = new Map<string, T>();

  async findById(id: string) { return this.items.get(id) ?? null; }
  async save(item: T) { this.items.set(item.id, item); }
}

interface Booking extends Entity { showId: string; seats: string[] }

const bookings = new InMemoryRepo<Booking>();
await bookings.save({ id: "b1", showId: "s7", seats: ["F12"] });
const b = await bookings.findById("b1");   // type: Booking | null`,
      codeW: 8.4,
      points: ['T extends Entity means every T must have an id.', 'One implementation, fully typed for Booking, User or Show.', 'Swap InMemoryRepo for a PostgresRepo in production; callers do not change.'],
    },
    {
      type: 'table', title: 'interface, type or abstract class?',
      head: ['', 'interface', 'type alias', 'abstract class'],
      widths: [0.22, 0.26, 0.26, 0.26],
      rows: [
        ['Contains code?', 'No', 'No', 'Yes: shared methods'],
        ['Exists at run time?', 'No: erased', 'No: erased', 'Yes: a real class'],
        ['Multiple?', 'implements A, B', 'Unions and intersections', 'extends one only'],
        ['Best for', 'Contracts between parts', 'Unions: "held" | "paid"', 'A family sharing behaviour'],
      ],
      note: 'Default to interfaces for contracts; reach for an abstract class only when subclasses really share code.',
    },
    {
      type: 'compare', title: 'Inheritance or composition?', vs: true,
      cols: [
        { head: 'Inheritance: is-a', icon: 'LuGitBranch', tone: 'warn', items: ['NotifyingCachedLoggedBookingService extends …', 'Every combination needs a new subclass', 'A change in the base class ripples to all children', 'Fixed at compile time'] },
        { head: 'Composition: has-a', icon: 'LuPuzzle', tone: 'good', items: ['BookingService has a cache, a logger, a notifier', 'Combine parts freely in the constructor', 'Replace one part in tests with a fake', 'Change behaviour by passing a different object'] },
      ],
      verdict: 'Inherit for a true is-a with shared behaviour; otherwise compose small parts through interfaces.',
    },
    {
      type: 'code', title: 'Composition with constructor injection', lang: 'js', file: 'booking-service.ts',
      code: `class BookingService {
  constructor(
    private repo: Repository<Booking>,
    private gateway: PaymentGateway,
    private notify: (userId: string, msg: string) => Promise<void>,
  ) {}

  async book(userId: string, showId: string, seats: string[]) {
    const id = crypto.randomUUID();
    const payId = await this.gateway.charge(seats.length * 25000, id);
    await this.repo.save({ id, showId, seats });
    await this.notify(userId, \`Booked \${seats.join(", ")} (\${payId})\`);
    return id;
  }
}

// production
new BookingService(pgRepo, new RazorpayGateway(), sendSms);
// test: fakes, no network
new BookingService(new InMemoryRepo(), fakeGateway, async () => {});`,
      codeW: 8.4,
      points: ['BookingService depends on interfaces, not concrete classes.', 'Tests run in milliseconds with fakes.', 'This is dependency inversion: the D in SOLID, next week.'],
    },
    {
      type: 'table', title: 'Lab 5: reproduce each anomaly in two terminals',
      head: ['Anomaly', 'Session A', 'Session B', 'Fix'],
      widths: [0.17, 0.29, 0.29, 0.25],
      rows: [
        ['Dirty read', 'BEGIN; UPDATE balance = 0; (no commit)', 'SELECT balance; sees 0 at READ UNCOMMITTED', 'READ COMMITTED or higher'],
        ['Phantom', 'SELECT count(*) WHERE show = 7; twice', 'INSERT a booking for show 7; COMMIT', 'SERIALIZABLE or a UNIQUE constraint'],
        ['Lost update', 'Read 2000, write 1500', 'Read 2000, write 1500', 'balance = balance − 500 or FOR UPDATE'],
        ['Deadlock', 'Lock row 1, then row 2', 'Lock row 2, then row 1', 'Lock rows in id order; retry'],
      ],
      note: 'Dirty reads need MySQL at READ UNCOMMITTED: PostgreSQL never allows them. Use PostgreSQL for the other three.',
    },
    {
      type: 'mistakes', title: 'Async and OOP mistakes',
      items: [
        { bad: 'await inside a for loop for calls that do not depend on each other.', fix: 'Collect the promises and await Promise.all once.' },
        { bad: 'A forEach with an async callback, expecting it to wait.', fix: 'forEach ignores the promises. Use for…of with await, or Promise.all with map.' },
        { bad: 'Deep inheritance chains to reuse a helper method.', fix: 'Extract the helper into its own class and inject it.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'BookingService takes a PaymentGateway in its constructor. What does that make easy?', options: ['Faster payments', 'Swapping in a fake gateway for tests', 'Inheriting from the gateway', 'Removing TypeScript'], answer: 1, why: 'The service depends on an interface, so any implementation can be passed in.' },
      { q: 'Which PostgreSQL isolation level shows a dirty read?', options: ['Read uncommitted', 'Read committed', 'None of them', 'Serializable'], answer: 2, why: 'PostgreSQL treats read uncommitted as read committed.' },
    ] },
    {
      type: 'lab', title: 'Lab 5: four anomalies, four fixes', ref: 'Lab 5 · T15', time: '2 hours',
      goal: 'Open two database terminals side by side, make each anomaly happen, then make it impossible.',
      steps: [
        'Create accounts and bookings tables with a few rows; open two psql (and one mysql) sessions.',
        'Reproduce the dirty read (MySQL), phantom read and lost update by interleaving statements.',
        'Cause a deadlock and capture the error message PostgreSQL returns.',
        'Fix each one with isolation, an atomic update, FOR UPDATE or lock ordering; re-run to prove it.',
      ],
      deliver: 'A timeline for each anomaly (A and B columns), the fix and the evidence; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Session B', lines: [
        'bank=# UPDATE accounts',
        '  SET balance = balance + 1',
        '  WHERE id = 1;',
        'ERROR:  deadlock detected',
        'DETAIL: Process 812 waits',
        '  for ShareLock on txn 731',
        'HINT:  See server log.',
      ] },
    },
  ],
  recap: [
    'Node runs JavaScript on one thread and overlaps I/O; libuv and the OS do the waiting.',
    'After each callback: nextTick, then promise microtasks, then the next macrotask phase.',
    'Use Promise.all for independent I/O, and worker threads or separate processes for CPU-heavy work.',
    'TypeScript interfaces, abstract classes and generics give typed contracts and reusable code.',
    'Prefer composition with injected dependencies; reproduce and fix each isolation anomaly in the lab.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Predict the order for three nested setTimeout and Promise calls, then run it.', 'Write an interface Notifier with Email and SMS implementations.'] },
    { level: 'Core', items: ['Measure event-loop lag (perf_hooks) while a slow sync loop runs.', 'Write a generic Cache<K, V> class with a TTL.'] },
    { level: 'Stretch', items: ['Use piscina to run a pool of four workers and benchmark it.', 'Turn a three-level inheritance chain in your project into composition.'] },
  ],
  next: {
    cards: [
      { icon: 'LuShapes', k: 'Next week', t: 'The SOLID principles with before-and-after refactors, UML class and sequence diagrams, and unit testing with Jest.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 5 signed off. Lab 6 fires 500 concurrent booking requests at your API.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Find the longest class in your project. List every reason it might need to change.' },
    ],
  },
};
