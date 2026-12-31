// Advanced System Design, week 7: Design patterns, read replicas and consistency. Sessions 13–14.
module.exports = {
  weekTitle: 'Design patterns and read replicas',
  outcomes: [
    { icon: 'LuShapes', t: 'Use the creational patterns (Singleton, Factory, Abstract Factory, Builder, Prototype) in TypeScript.' },
    { icon: 'LuShuffle', t: 'Apply Strategy, Observer and State, and recognise when each one fits.' },
    { icon: 'LuPlug', t: 'Wrap awkward APIs with Adapter and add behaviour with Decorator without editing old code.' },
    { icon: 'LuCopy', t: 'Explain read replicas, replication lag and what they do to the data users see.' },
    { icon: 'LuRoute', t: 'Choose strong, eventual or read-your-writes consistency and route reads to match.' },
  ],
  roadmap: [
    { icon: 'LuWorkflow', k: 'Week 6', t: 'SOLID and UML', s: 'Design principles, class and sequence diagrams.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Design patterns and read replicas', s: 'Ten patterns, replication, consistency, lab 7.' },
    { icon: 'LuDatabase', k: 'Week 8', t: 'Sharding, CAP and API design', s: 'Shard keys, consistent hashing, pagination.' },
    { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'ST1 syllabus complete', s: 'Lectures 1–20 done; lab 7 on the event loop.' },
  ],
  body: [
    // ---------------- Session 13 ----------------
    { type: 'divider', n: 13, icon: 'LuShapes', topics: ['Creational patterns', 'Strategy, Observer and State', 'Adapter and Decorator', 'When not to use a pattern'] },
    {
      type: 'keyidea', icon: 'LuShapes',
      statement: 'A design pattern is a named, proven answer to a problem that keeps coming back. Its real value is the shared word: “use a Strategy here” says in four words what would take a page.',
      sub: 'We add Strategy, Observer, State, Adapter and Decorator to the syllabus because the machine-coding problems in lectures 33–35 need them.',
    },
    {
      type: 'table', title: 'Ten patterns and the problem each solves',
      head: ['Pattern', 'Kind', 'Use it when…'],
      widths: [0.2, 0.16, 0.64],
      rows: [
        ['Singleton', 'Creational', 'Exactly one shared instance: a config, a connection pool'],
        ['Factory', 'Creational', 'Callers need an object but should not know which class'],
        ['Abstract Factory', 'Creational', 'Families of objects must match (test vs live gateways)'],
        ['Builder', 'Creational', 'An object has many optional parts and must be valid when built'],
        ['Prototype', 'Creational', 'Copying a configured object is cheaper than building one'],
        ['Strategy', 'Behavioural', 'One task, several interchangeable algorithms (pricing rules)'],
        ['Observer', 'Behavioural', 'Many parts react to one event without the source knowing them'],
        ['State', 'Behavioural', 'Behaviour depends on a status with strict transitions'],
        ['Adapter', 'Structural', 'A library’s interface does not match the one your code expects'],
        ['Decorator', 'Structural', 'Add logging, retry or caching around an object, layer by layer'],
      ],
    },
    {
      type: 'code', title: 'Singleton: one pool for the whole app', lang: 'js', file: 'db.ts',
      code: `import { Pool } from "pg";

// ES modules are evaluated once, so this is a singleton
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
});

// The classic class form, when you need lazy creation
export class Config {
  private static instance?: Config;
  private constructor(readonly env = process.env) {}

  static get(): Config {
    return (this.instance ??= new Config());
  }
}`,
      points: ['In Node, a module-level instance is usually enough.', 'A private constructor stops new Config().', 'Singletons are global state: inject them so tests can replace them.'],
    },
    {
      type: 'code', title: 'Factory: choose a payment gateway', lang: 'js', file: 'payments/factory.ts',
      code: `interface PaymentGateway {
  charge(amountPaise: number, ref: string): Promise<string>;
}

class RazorpayGateway implements PaymentGateway { /* … */ }
class StripeGateway implements PaymentGateway { /* … */ }
class FakeGateway implements PaymentGateway {   // tests
  async charge() { return "fake_txn_1"; }
}

const makers: Record<string, () => PaymentGateway> = {
  razorpay: () => new RazorpayGateway(process.env.RZP_KEY!),
  stripe:   () => new StripeGateway(process.env.STRIPE_KEY!),
  fake:     () => new FakeGateway(),
};

export function createGateway(name: string): PaymentGateway {
  const make = makers[name];
  if (!make) throw new Error(\`Unknown gateway: \${name}\`);
  return make();
}`,
      codeW: 8.4,
      points: ['Callers depend on the interface only.', 'A new gateway is one new entry: open–closed.', 'Lab 8 adds a gateway without touching old code.'],
    },
    {
      type: 'code', title: 'Builder: an order that is valid when built', lang: 'js', file: 'orders/builder.ts',
      code: `class OrderBuilder {
  private items: { seat: string; price: number }[] = [];
  private coupon?: string;
  private userId?: string;

  forUser(id: string) { this.userId = id; return this; }
  addSeat(seat: string, price: number) {
    this.items.push({ seat, price }); return this;
  }
  withCoupon(code: string) { this.coupon = code; return this; }

  build(): Order {
    if (!this.userId) throw new Error("user required");
    if (this.items.length === 0) throw new Error("no seats");
    return new Order(this.userId, [...this.items], this.coupon);
  }
}

const order = new OrderBuilder().forUser("u42")
  .addSeat("F12", 250).addSeat("F13", 250).build();`,
      codeW: 8.4,
      points: ['Each method returns this, so calls chain.', 'build() checks the rules once.', 'No 7-argument constructor with nulls in the middle.'],
    },
    {
      type: 'cards', title: 'Abstract Factory and Prototype in one slide',
      cards: [
        { icon: 'LuFactory', head: 'Abstract Factory', text: 'One factory makes a matching family: LiveProviders gives a real gateway, SMS and e-mail; TestProviders gives fakes of all three.' },
        { icon: 'LuShieldCheck', head: 'Why a family', text: 'You can never mix a live gateway with a fake SMS sender by accident.', tone: 'good' },
        { icon: 'LuCopy', head: 'Prototype', text: 'Clone a configured object, then change a field: structuredClone(baseEvent) for each new show date.', tone: 'sky' },
        { icon: 'LuTriangleAlert', head: 'Watch out', text: 'A shallow copy shares nested objects. Use a deep copy for anything mutable.', tone: 'warn' },
      ],
    },
    {
      type: 'code', title: 'Strategy: swap the pricing rule', lang: 'js', file: 'pricing/strategy.ts',
      code: `interface PricingStrategy {
  price(base: number, ctx: { seatsLeft: number }): number;
}

const standard: PricingStrategy = { price: (b) => b };
const earlyBird: PricingStrategy = { price: (b) => b * 0.8 };
const surge: PricingStrategy = {
  price: (b, { seatsLeft }) => (seatsLeft < 10 ? b * 1.5 : b),
};

class Checkout {
  constructor(private strategy: PricingStrategy) {}
  setStrategy(s: PricingStrategy) { this.strategy = s; }
  total(base: number, seatsLeft: number) {
    return this.strategy.price(base, { seatsLeft });
  }
}

const c = new Checkout(earlyBird);
c.total(500, 40);   // 400`,
      points: ['Each rule is a small object you can test alone.', 'No if/else chain on a “type” string.', 'Choose the strategy at runtime from config.'],
    },
    {
      type: 'code', title: 'Observer: react to a booking', lang: 'js', file: 'events/booking.ts',
      code: `import { EventEmitter } from "node:events";

type BookingEvents = {
  confirmed: [{ bookingId: string; userId: string }];
};
export const bus = new EventEmitter<BookingEvents>();

// subscribers do not know about each other
bus.on("confirmed", (e) => email.sendTicket(e.userId));
bus.on("confirmed", (e) => analytics.track(e.bookingId));
bus.on("confirmed", (e) => loyalty.addPoints(e.userId, 10));

// the publisher does not know who listens
async function confirm(bookingId: string, userId: string) {
  await repo.markConfirmed(bookingId);
  bus.emit("confirmed", { bookingId, userId });
}`,
      codeW: 8.4,
      points: ['Adding a reaction never edits confirm().', 'Listeners run synchronously and in order.', 'A throwing listener breaks the rest: catch inside each one.'],
    },
    {
      type: 'diagram', title: 'State: a booking’s life cycle',
      visual: { kind: 'boxes', nodes: [
        { id: 'h', x: 0, y: 36, w: 20, h: 26, t: 'HELD', s: 'seats locked 10 min', tone: 'warn' },
        { id: 'p', x: 28, y: 36, w: 20, h: 26, t: 'PAID', s: 'payment captured', tone: 'sky' },
        { id: 'c', x: 56, y: 36, w: 20, h: 26, t: 'CONFIRMED', s: 'ticket sent', tone: 'good' },
        { id: 'x', x: 28, y: 80, w: 48, h: 18, t: 'CANCELLED', tone: 'bad' },
        { id: 'r', x: 82, y: 36, w: 18, h: 26, t: 'REFUNDED', s: 'money back' },
      ], edges: [{ a: 'h', b: 'p', t: 'pay' }, { a: 'p', b: 'c', t: 'issue' }, { a: 'c', b: 'r', t: 'refund' }, { a: 'h', b: 'x', t: 'expire', dash: true }, { a: 'c', b: 'x', t: 'cancel', dash: true }] },
      side: { head: 'Rules the code must enforce', items: ['You cannot pay for a CANCELLED booking.', 'You cannot refund a HELD booking.', 'Each state decides which actions are legal.', 'Illegal moves throw instead of corrupting data.'] },
    },
    {
      type: 'code', title: 'State: legal transitions in one table', lang: 'js', file: 'booking/state.ts',
      code: `type Status = "HELD" | "PAID" | "CONFIRMED"
            | "CANCELLED" | "REFUNDED";
type Action = "pay" | "issue" | "expire" | "cancel" | "refund";

const NEXT: Record<Status, Partial<Record<Action, Status>>> = {
  HELD:      { pay: "PAID", expire: "CANCELLED" },
  PAID:      { issue: "CONFIRMED", cancel: "CANCELLED" },
  CONFIRMED: { refund: "REFUNDED", cancel: "CANCELLED" },
  CANCELLED: {},
  REFUNDED:  {},
};

export function transition(s: Status, a: Action): Status {
  const next = NEXT[s][a];
  if (!next) throw new Error(\`Cannot \${a} a \${s} booking\`);
  return next;
}
// transition("HELD", "refund") -> Error`,
      codeW: 8.4,
      points: ['A table is the simplest State pattern in TypeScript.', 'Class-per-state suits states with lots of behaviour.', 'Save status with a WHERE status = old check to avoid races.'],
    },
    {
      type: 'code', title: 'Adapter: fit a legacy SMS library', lang: 'js', file: 'notify/adapter.ts',
      code: `// what our code expects
interface Notifier {
  send(to: string, text: string): Promise<void>;
}

// what the old vendor library offers
declare class LegacySms {
  sendMessage(opts: { msisdn: string; body: string },
              cb: (err?: Error) => void): void;
}

export class SmsAdapter implements Notifier {
  constructor(private sms: LegacySms) {}
  send(to: string, text: string) {
    return new Promise<void>((ok, fail) =>
      this.sms.sendMessage({ msisdn: to, body: text },
        (err) => (err ? fail(err) : ok())));
  }
}`,
      points: ['Converts names, argument shapes and callbacks to promises.', 'Swap vendors by writing a new adapter.', 'The rest of the app only knows Notifier.'],
    },
    {
      type: 'code', title: 'Decorator: add retry and logging in layers', lang: 'js', file: 'payments/decorators.ts',
      code: `class LoggingGateway implements PaymentGateway {
  constructor(private inner: PaymentGateway) {}
  async charge(amount: number, ref: string) {
    console.time(\`charge \${ref}\`);
    try { return await this.inner.charge(amount, ref); }
    finally { console.timeEnd(\`charge \${ref}\`); }
  }
}

class RetryGateway implements PaymentGateway {
  constructor(private inner: PaymentGateway, private n = 2) {}
  async charge(amount: number, ref: string) {
    for (let i = 0; ; i++) {
      try { return await this.inner.charge(amount, ref); }
      catch (e) { if (i >= this.n) throw e; }
    }
  }
}

const gw = new LoggingGateway(
  new RetryGateway(createGateway("razorpay")));`,
      codeW: 8.4,
      points: ['Same interface in and out, so layers stack.', 'Retry a charge only with an idempotency key (ref).', 'Order matters: logging outside retry logs one call.'],
    },
    {
      type: 'mistakes', title: 'Pattern mistakes',
      items: [
        { bad: 'A Factory, Builder and Strategy for a class that has one implementation.', fix: 'Patterns cost code. Add one when the second variant actually appears.' },
        { bad: 'Singletons reached through a global everywhere.', fix: 'Pass them in through the constructor so tests can swap them.' },
        { bad: 'Status strings changed with plain assignments all over the code.', fix: 'Route every change through one transition() function.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Discount rules change every festival season. Which pattern fits?', options: ['Singleton', 'Strategy', 'Adapter', 'Prototype'], answer: 1, why: 'Each rule is an interchangeable algorithm chosen at runtime.' },
      { q: 'A vendor SDK uses callbacks; your code expects promises. Which pattern?', options: ['Observer', 'Decorator', 'Adapter', 'Builder'], answer: 2, why: 'An adapter converts one interface into another.' },
    ] },

    // ---------------- Session 14 ----------------
    { type: 'divider', n: 14, icon: 'LuCopy', topics: ['Read replicas', 'Replication lag', 'Strong, eventual and read-your-writes', 'Lab 7: the event loop under load'] },
    {
      type: 'keyidea', icon: 'LuCopy',
      statement: 'Most apps read far more than they write. Read replicas copy the primary database so reads spread across machines, at the cost of replicas that can be a little behind.',
      sub: 'That delay, replication lag, is usually milliseconds and occasionally seconds. Design for the seconds.',
    },
    {
      type: 'diagram', title: 'One primary, several read replicas',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 36, w: 20, h: 26, t: 'API servers', tone: 'acc' },
        { id: 'p', x: 36, y: 4, w: 26, h: 26, t: 'Primary', s: 'all writes', tone: 'bad' },
        { id: 'r1', x: 78, y: 4, w: 22, h: 22, t: 'Replica 1', s: 'reads', tone: 'sky' },
        { id: 'r2', x: 78, y: 38, w: 22, h: 22, t: 'Replica 2', s: 'reads', tone: 'sky' },
        { id: 'r3', x: 78, y: 72, w: 22, h: 22, t: 'Replica 3', s: 'reads', tone: 'sky' },
      ], edges: [{ a: 'a', b: 'p', t: 'INSERT, UPDATE' }, { a: 'p', b: 'r1', dash: true }, { a: 'p', b: 'r2', t: 'WAL stream', dash: true }, { a: 'p', b: 'r3', dash: true }, { a: 'a', b: 'r2', t: 'SELECT' }] },
      side: { head: 'What you gain and lose', items: ['Reads scale out: add replicas as traffic grows.', 'A replica can be promoted if the primary fails.', 'Writes do not scale: there is still one primary.', 'Replicas may return slightly old data.'] },
    },
    {
      type: 'diagram', title: 'The bug replication lag causes',
      visual: { kind: 'seq', actors: ['User', 'API', 'Primary', 'Replica'], msgs: [
        { a: 0, b: 1, t: 'POST /bookings (seat F12)' },
        { a: 1, b: 2, t: 'INSERT booking' },
        { a: 2, b: 3, t: 'replicate… (lag 800 ms)', dash: true },
        { a: 0, b: 1, t: 'GET /my-bookings (200 ms later)' },
        { a: 1, b: 3, t: 'SELECT my bookings' },
        { a: 3, b: 0, t: '[] — “where is my ticket?”', dash: true },
      ] },
      side: { head: 'Read-your-writes broken', items: ['The write succeeded on the primary.', 'The read hit a replica that had not caught up.', 'The user panics and books again.', 'Fix: route this user’s reads to the primary for a while.'] },
    },
    {
      type: 'table', title: 'Consistency models in plain words',
      head: ['Model', 'What a reader sees', 'Cost', 'Use for'],
      widths: [0.2, 0.34, 0.2, 0.26],
      rows: [
        ['Strong', 'Always the latest committed write', 'Reads hit the primary or wait', 'Seat stock, balances, payments'],
        ['Read-your-writes', 'Your own writes at once; others may lag', 'Routing logic per user', 'Profiles, “my bookings”, carts'],
        ['Monotonic reads', 'Never goes back in time between reads', 'Sticky replica per session', 'Feeds and timelines'],
        ['Eventual', 'Latest data soon, not immediately', 'Cheapest; scales best', 'Like counts, reviews, analytics'],
      ],
      note: 'Choose per feature, not per database: one app usually needs several of these.',
    },
    {
      type: 'compare', title: 'Synchronous or asynchronous replication?', vs: true,
      cols: [
        { head: 'Synchronous', icon: 'LuLock', tone: 'sky', items: ['Commit waits until a replica confirms', 'No data loss if the primary dies', 'Every write is slower', 'A slow replica stalls all writes'] },
        { head: 'Asynchronous', icon: 'LuZap', tone: 'good', items: ['Commit returns at once; replicas follow', 'Fast writes, the common default', 'A crash can lose the last few writes', 'Replicas lag under heavy load'] },
      ],
      verdict: 'Common setup: one synchronous standby for safety, the rest asynchronous for read scaling.',
    },
    {
      type: 'code', title: 'Route reads after writes', lang: 'js', file: 'db/router.ts',
      code: `import { Pool } from "pg";

const primary = new Pool({ connectionString: PRIMARY_URL });
const replicas = REPLICA_URLS.map(
  (u) => new Pool({ connectionString: u }));
const recentWriters = new Map<string, number>(); // userId -> ms

const STICKY_MS = 5_000;          // longer than the worst lag

export function noteWrite(userId: string) {
  recentWriters.set(userId, Date.now());
}

export function readPool(userId?: string, strong = false) {
  const t = userId ? recentWriters.get(userId) : undefined;
  const recent = t !== undefined && Date.now() - t < STICKY_MS;
  if (strong || recent) return primary;
  return replicas[Math.floor(Math.random() * replicas.length)];
}

// after a write: noteWrite(user.id)`,
      codeW: 8.4,
      points: ['Recent writers read from the primary for 5 seconds.', 'strong = true forces the primary for seat stock.', 'With several API servers, keep recentWriters in Redis or a cookie.'],
    },
    {
      type: 'stat', title: 'Read replicas in numbers',
      lead: 'A booking API with a 95 : 5 read-to-write ratio:',
      stats: [
        { value: '95%', label: 'Of queries can move off the primary' },
        { value: '< 100 ms', label: 'Typical asynchronous lag in one region' },
        { value: '5 s+', label: 'Lag during a bulk import or a long transaction' },
      ],
      note: 'Monitor lag (pg_stat_replication, replay_lag) and stop routing to a replica that falls too far behind.',
    },
    {
      type: 'mistakes', title: 'Replica mistakes',
      items: [
        { bad: 'Checking seat availability on a replica, then booking.', fix: 'Two users see the seat free. Check and lock on the primary in one transaction.' },
        { bad: 'Assuming lag is always milliseconds.', fix: 'Long transactions and bulk jobs push it to seconds. Measure it and alert.' },
        { bad: 'Writing to a replica by mistake.', fix: 'Replicas are read-only and reject writes. Keep separate pools named primary and replica.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A user updates their name, reloads, and sees the old name. What broke?', options: ['Strong consistency', 'Read-your-writes', 'Partition tolerance', 'Indexing'], answer: 1, why: 'Their read went to a replica that had not caught up with their own write.' },
      { q: 'Which data should never be read from an asynchronous replica before booking?', options: ['Event descriptions', 'Seat availability', 'Review counts', 'Venue photos'], answer: 1, why: 'Stale stock leads to double booking; read and lock it on the primary.' },
    ] },
    {
      type: 'lab', title: 'Lab 7: the event loop under load', ref: 'T21 · Lab 7', time: '2 hours',
      goal: 'Measure what blocking does to an API, then find out which fix helps: Promise.all (for waiting on I/O) or a worker thread (for CPU work).',
      steps: [
        'Add a /report route with 300 ms of synchronous CPU work; load test with autocannon.',
        'Record event-loop lag (perf_hooks) and p99 latency of /health while /report runs.',
        'Replace three sequential awaits with Promise.all and measure again.',
        'Move the CPU work into a worker_threads pool and repeat the test.',
      ],
      deliver: 'A table of p99 and lag for the three versions, with two sentences explaining the change.',
      visual: { kind: 'chart', type: 'bar', title: 'p99 of /health (ms)', data: [{ name: 'p99 of /health (ms)', labels: ['Blocking', 'Promise.all', 'Worker'], values: [1240, 1180, 18] }] },
    },
  ],
  recap: [
    'Creational patterns control how objects are made: Singleton, Factory, Abstract Factory, Builder, Prototype.',
    'Strategy swaps algorithms, Observer broadcasts events, State enforces legal transitions.',
    'Adapter fits a foreign interface; Decorator adds behaviour in stackable layers.',
    'Read replicas scale reads but lag; route recent writers and critical reads to the primary.',
    'ST1 syllabus (lectures 1–20) is complete; lab 7 shows why CPU work must leave the event loop.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Add a “student discount” Strategy and a unit test for it.', 'Draw the booking state machine and list three illegal transitions.'] },
    { level: 'Core', items: ['Write a CachingGateway decorator for a read-only “get rates” call.', 'Implement read-your-writes with a signed cookie instead of an in-memory map.'] },
    { level: 'Stretch', items: ['Run Postgres with one replica in Docker and measure lag during a bulk insert.', 'Refactor the State table into class-per-state and compare the two.'] },
  ],
  next: {
    cards: [
      { icon: 'LuDatabase', k: 'Next week', t: 'Partitioning, sharding, consistent hashing and CAP; then API design: resources, versioning and cursor pagination.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'ST1 syllabus complete. Lab 7 table of p99 and lag submitted.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'An orders table has 2 billion rows. Would you split it by order id, user id or date? Why?' },
    ],
  },
};
