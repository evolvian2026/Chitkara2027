// Advanced System Design, week 6: SOLID and UML. Sessions 11–12.
module.exports = {
  weekTitle: 'SOLID and UML',
  outcomes: [
    { icon: 'LuShapes', t: 'State each SOLID principle and spot its violation in real TypeScript code.' },
    { icon: 'LuWrench', t: 'Refactor a god class into small classes with single responsibilities.' },
    { icon: 'LuWorkflow', t: 'Draw UML class and sequence diagrams for a booking system from its requirements.' },
    { icon: 'LuFlaskConical', t: 'Write Jest unit tests with fakes for code that follows dependency inversion.' },
    { icon: 'LuUsers', t: 'Prove that 500 concurrent booking requests never double-book a seat, using a connection pool.' },
  ],
  roadmap: [
    { icon: 'LuRefreshCw', k: 'Week 5', t: 'Event loop and OOP', s: 'Async Node.js, TypeScript OOP, lab 5 anomalies.' },
    { icon: 'LuMapPin', k: 'This week', t: 'SOLID and UML', s: 'Five principles, refactoring, diagrams, Jest, lab 6.' },
    { icon: 'LuPuzzle', k: 'Week 7', t: 'Patterns and replicas', s: 'Design patterns, read replicas; ST1.' },
    { icon: 'LuClipboardCheck', k: 'ST1', t: 'In week 7', s: 'Lectures 1–20 are complete by then.' },
  ],
  body: [
    // ---------------- Session 11 ----------------
    { type: 'divider', n: 11, icon: 'LuShapes', topics: ['Why design principles matter', 'Single responsibility and open–closed', 'Liskov and interface segregation', 'Dependency inversion'] },
    {
      type: 'keyidea', icon: 'LuShapes',
      statement: 'SOLID is about one thing: making change cheap. Each principle limits how far a change can spread, so adding a payment method or a new show type touches one class, not twenty.',
      sub: 'The principles are guides, not laws. Apply them where code changes often; a script you will run once does not need five interfaces.',
    },
    {
      type: 'table', title: 'SOLID in one table',
      head: ['Letter', 'Principle', 'In one line', 'Smell when broken'],
      widths: [0.09, 0.27, 0.34, 0.30],
      rows: [
        ['S', 'Single responsibility', 'A class has one reason to change', 'A 900-line BookingManager'],
        ['O', 'Open–closed', 'Add behaviour without editing old code', 'A growing if/else on type'],
        ['L', 'Liskov substitution', 'A subclass works wherever its parent does', 'instanceof checks; thrown “not supported”'],
        ['I', 'Interface segregation', 'Small interfaces, only what callers use', 'Empty methods to satisfy an interface'],
        ['D', 'Dependency inversion', 'Depend on abstractions, inject details', 'new PostgresClient() inside logic'],
      ],
      note: 'You met D last week: BookingService took a Repository and a PaymentGateway in its constructor.',
    },
    {
      type: 'code', title: 'S: a god class with four reasons to change', lang: 'js', file: 'BookingManager.ts (before)',
      code: `class BookingManager {
  async book(req: Request) {
    // 1. validation rules change
    if (!req.body.seats?.length) throw new Error("No seats");

    // 2. pricing rules change
    let total = req.body.seats.length * 250;
    if (new Date().getDay() === 0) total *= 1.2;

    // 3. database schema changes
    const db = new Pool({ connectionString: process.env.DB });
    await db.query("INSERT INTO bookings ...", [/* ... */]);

    // 4. notification provider changes
    await fetch("https://sms.example.com/send", {
      method: "POST",
      body: JSON.stringify({ to: req.body.phone, text: "Booked" }),
    });
    return total;
  }
}`,
      codeW: 8.4,
      points: ['Four teams edit this one method for four different reasons.', 'It cannot be tested without a database and an SMS account.', 'A new Pool per call also leaks connections.'],
    },
    {
      type: 'code', title: 'S: after, one job per class', lang: 'js', file: 'booking/*.ts (after)',
      code: `// BookingValidator.check(), PriceCalculator.total(),
// BookingRepository.save(), Notifier.send(): one job each

class BookingService {
  constructor(private validator: BookingValidator,
              private prices: PriceCalculator,
              private repo: BookingRepository,
              private notifier: Notifier) {}

  async book(userId: string, seats: string[]) {
    this.validator.check(seats);
    const total = this.prices.total(seats, new Date());
    const id = await this.repo.save({ userId, seats, total });
    await this.notifier.send(userId, \`Booking \${id} confirmed\`);
    return { id, total };
  }
}`,
      codeW: 8.4,
      points: ['Each class has one reason to change.', 'BookingService.book() only coordinates: check, price, save, notify.', 'Each part can be tested on its own.'],
    },
    {
      type: 'code', title: 'O: add pricing rules without editing old code', lang: 'js', file: 'pricing.ts',
      code: `interface PricingRule {
  apply(total: number, when: Date): number;
}
class PriceCalculator {                  // never edited again
  constructor(private rules: PricingRule[]) {}
  total(seats: string[], when: Date) {
    const base = seats.length * 250;
    return this.rules.reduce((t, r) => r.apply(t, when), base);
  }
}
class WeekendSurcharge implements PricingRule {
  apply(t: number, d: Date) {
    return [0, 6].includes(d.getDay()) ? t * 1.2 : t;
  }
}
// next month's festival offer: one new class, no edits
class DiwaliOffer implements PricingRule {
  apply(t: number, d: Date) {
    return d.getMonth() === 10 ? t - 50 : t;
  }
}`,
      codeW: 8.4,
      points: ['Open for extension: write a new rule class.', 'Closed for modification: PriceCalculator never changes.', 'Old rules keep their passing tests.'],
    },
    {
      type: 'compare', title: 'L: a subclass that breaks its parent', vs: true,
      cols: [
        { head: 'Violates Liskov', icon: 'LuX', tone: 'bad', items: ['class Show { reserve(seat) }', 'class StandingShow extends Show', 'reserve(seat) throws “no seats here”', 'Callers now need instanceof checks'] },
        { head: 'Follows Liskov', icon: 'LuCheck', tone: 'good', items: ['interface Reservable { reserve(n): Ticket }', 'SeatedShow reserves seat numbers', 'StandingShow reserves capacity', 'Any Reservable works the same for callers'] },
      ],
      verdict: 'If a subclass must refuse or weaken its parent’s promise, the hierarchy is wrong: change the abstraction.',
    },
    {
      type: 'code', title: 'I and D: small interfaces, injected details', lang: 'js', file: 'notify.ts',
      code: `// I: a fat interface forces empty methods
interface FatNotifier {
  sendSms(to: string, text: string): Promise<void>;
  sendEmail(to: string, html: string): Promise<void>;
  sendPush(token: string, text: string): Promise<void>;
}

// better: one small interface per need
interface Notifier {
  send(userId: string, text: string): Promise<void>;
}

class SmsNotifier implements Notifier {
  constructor(private sms: SmsClient, private users: UserRepo) {}
  async send(userId: string, text: string) {
    const u = await this.users.byId(userId);
    await this.sms.send(u.phone, text);
  }
}
// D: only main.ts creates concrete classes and wires them:
// new BookingService(..., new SmsNotifier(twilio, userRepo))`,
      codeW: 8.4,
      points: ['BookingService needs “send a message”, not three channels.', 'High-level code owns the interface; low-level code implements it.', 'One file wires everything together.'],
    },
    {
      type: 'mistakes', title: 'Applying SOLID badly',
      items: [
        { bad: 'An interface for every class, each with one implementation forever.', fix: 'Add an abstraction when you have a second implementation or need a fake in tests.' },
        { bad: 'Splitting a class into ten tiny classes nobody can follow.', fix: 'Group by reason to change, not by line count.' },
        { bad: 'A subclass overriding a method to throw “not supported”.', fix: 'That breaks Liskov: split the interface or use composition.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Adding a new payment method means editing a switch in PaymentService. Which principle is broken?', options: ['Single responsibility', 'Open–closed', 'Liskov', 'Interface segregation'], answer: 1, why: 'New behaviour should come from a new class, not edits to old code.' },
      { q: 'A ReadOnlyRepo extends Repo and throws on save(). Which principle is broken?', options: ['Liskov substitution', 'Dependency inversion', 'Open–closed', 'None'], answer: 0, why: 'Code expecting a Repo breaks when given a ReadOnlyRepo.' },
    ] },

    // ---------------- Session 12 ----------------
    { type: 'divider', n: 12, icon: 'LuWorkflow', topics: ['Entities from requirements', 'UML class diagrams', 'UML sequence diagrams', 'Unit tests with Jest; lab 6'] },
    {
      type: 'steps', title: 'From requirements to classes',
      steps: [
        { head: 'Read', text: '“A user books one or more seats for a show at a theatre and pays online.”' },
        { head: 'Nouns', text: 'User, Seat, Show, Theatre, Booking, Payment: candidate classes.' },
        { head: 'Verbs', text: 'book, pay, cancel: methods, usually on a service class.' },
        { head: 'Relations', text: 'A Show has many Seats; a Booking holds Seats and one Payment.' },
      ],
    },
    {
      type: 'diagram', title: 'Class diagram: the booking domain',
      visual: { kind: 'boxes', nodes: [
        { id: 'u', x: 0, y: 4, w: 22, h: 30, t: 'User', s: 'id, name, phone' },
        { id: 'b', x: 36, y: 4, w: 26, h: 30, t: 'Booking', s: 'id, status, total; cancel()', tone: 'acc' },
        { id: 'p', x: 76, y: 4, w: 24, h: 30, t: 'Payment', s: 'id, amount, status' },
        { id: 'sh', x: 36, y: 66, w: 26, h: 30, t: 'Show', s: 'id, startsAt; seatPrice()', tone: 'sky' },
        { id: 'se', x: 76, y: 66, w: 24, h: 30, t: 'Seat', s: 'row, number' },
        { id: 't', x: 0, y: 66, w: 22, h: 30, t: 'Theatre', s: 'id, city, screens' },
      ], edges: [{ a: 'u', b: 'b', t: '1 to many' }, { a: 'b', b: 'p', t: '1 to 1' }, { a: 'b', b: 'sh' }, { a: 'sh', b: 'se', t: 'has many' }, { a: 't', b: 'sh' }] },
      side: { head: 'Reading the diagram', items: ['A User makes many Bookings.', 'Each Booking has exactly one Payment.', 'A Booking is for one Show; a Show belongs to a Theatre.', 'A Show owns its Seats: they make no sense alone (composition).'] },
    },
    {
      type: 'table', title: 'UML relationships you will actually use',
      head: ['Relationship', 'Notation', 'Meaning', 'Example'],
      widths: [0.2, 0.2, 0.3, 0.3],
      rows: [
        ['Association', 'Plain line', 'Knows about, uses', 'Booking → Show'],
        ['Composition', 'Filled diamond', 'Owns; dies with the owner', 'Show ◆— Seat'],
        ['Aggregation', 'Hollow diamond', 'Has, but parts live on', 'Theatre ◇— Show'],
        ['Inheritance', 'Hollow triangle', 'Is a', 'MovieShow ▷ Show'],
        ['Realisation', 'Dashed + triangle', 'Implements an interface', 'SmsNotifier ⇢ Notifier'],
        ['Multiplicity', '1, 0..1, *', 'How many on each end', 'User 1 — * Booking'],
      ],
      note: 'In interviews and design docs, clear boxes and labelled lines matter more than exact arrowheads.',
    },
    {
      type: 'diagram', title: 'Sequence diagram: booking two seats',
      visual: { kind: 'seq', actors: ['Client', 'BookingService', 'Repository', 'PaymentGateway'], msgs: [
        { a: 0, b: 1, t: 'book(user, [F12, F13])' },
        { a: 1, b: 2, t: 'holdSeats() in a transaction' },
        { a: 2, b: 1, t: 'held', dash: true },
        { a: 1, b: 3, t: 'charge(500)' },
        { a: 3, b: 1, t: 'paymentId', dash: true },
        { a: 1, b: 2, t: 'confirm(bookingId)' },
        { a: 1, b: 0, t: '201 Created', dash: true },
      ] },
      side: { head: 'What it shows', items: ['The order of calls over time, top to bottom.', 'Dashed arrows are replies.', 'Seats are held before payment, so two users cannot pay for one seat.', 'A failed charge releases the hold.'] },
    },
    {
      type: 'code', title: 'Unit testing BookingService with Jest', lang: 'js', file: 'booking.service.test.ts',
      code: `const repo = { save: jest.fn().mockResolvedValue("b1") };
const notifier = { send: jest.fn().mockResolvedValue(undefined) };
const service = new BookingService(new BookingValidator(),
  new PriceCalculator([]), repo, notifier);

beforeEach(() => jest.clearAllMocks());

test("books seats and notifies the user", async () => {
  const res = await service.book("u1", ["F12", "F13"]);
  expect(res).toEqual({ id: "b1", total: 500 });
  expect(repo.save).toHaveBeenCalledWith(
    expect.objectContaining({ userId: "u1", total: 500 }));
  expect(notifier.send)
    .toHaveBeenCalledWith("u1", "Booking b1 confirmed");
});

test("rejects an empty seat list, saves nothing", async () => {
  await expect(service.book("u1", []))
    .rejects.toThrow("No seats");
  expect(repo.save).not.toHaveBeenCalled();
});`,
      codeW: 8.4,
      points: ['Fakes replace the database and SMS: tests run in milliseconds.', 'Arrange, act, assert in each test.', 'Test behaviour (what was saved), not private details.'],
    },
    {
      type: 'diagram', title: 'Lab 6: 500 requests, one seat',
      visual: { kind: 'boxes', nodes: [
        { id: 'load', x: 0, y: 34, w: 20, h: 32, t: 'autocannon', s: '500 requests for F12', tone: 'warn' },
        { id: 'api', x: 28, y: 34, w: 20, h: 32, t: 'Node API', s: 'cluster × 4' },
        { id: 'pool', x: 56, y: 34, w: 18, h: 32, t: 'pg pool', s: 'max 20 per process', tone: 'sky' },
        { id: 'bouncer', x: 80, y: 4, w: 20, h: 28, t: 'PgBouncer', s: 'transaction mode' },
        { id: 'db', x: 80, y: 66, w: 20, h: 30, t: 'PostgreSQL', s: 'UNIQUE (show, seat)', tone: 'good' },
      ], edges: [{ a: 'load', b: 'api' }, { a: 'api', b: 'pool' }, { a: 'pool', b: 'bouncer' }, { a: 'bouncer', b: 'db' }] },
      side: { head: 'Pass criteria', items: ['Exactly 1 request gets 201; 499 get 409 Conflict.', 'No 500 errors and no “too many connections”.', 'SELECT count(*) for the seat returns 1.', 'Repeat 10 times: same result every time.'] },
    },
    {
      type: 'code', title: 'Lab 6: the booking that cannot double-book', lang: 'js', file: 'repo/pg-booking.ts',
      code: `export const pool = new Pool({ max: 20 });   // one per process

export async function bookSeat(show: number, seat: string,
                               user: number) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      \`INSERT INTO bookings (show_id, seat, user_id)
       VALUES ($1, $2, $3)\`, [show, seat, user]);
    await client.query("COMMIT");
    return { ok: true };
  } catch (e: any) {
    await client.query("ROLLBACK");
    if (e.code === "23505") return { ok: false };  // unique hit
    throw e;
  } finally {
    client.release();          // always back to the pool
  }
}
// schema: UNIQUE (show_id, seat): the database picks the winner`,
      codeW: 8.4,
      points: ['The UNIQUE constraint makes double booking impossible, not unlikely.', 'Map error 23505 to 409 Conflict.', 'Forgetting release() drains the pool in seconds.'],
    },
    {
      type: 'mistakes', title: 'Testing and lab 6 mistakes',
      items: [
        { bad: 'Unit tests that need a running database to pass.', fix: 'Inject fakes for unit tests; keep a few integration tests against a real database.' },
        { bad: 'Checking “is the seat free?” with SELECT, then INSERT.', fix: 'Two requests both see it free. Let a UNIQUE constraint or SELECT … FOR UPDATE decide.' },
        { bad: 'A new Pool or Client per request under load.', fix: 'Create one pool per process and release clients in finally.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In a sequence diagram, what does a dashed arrow usually show?', options: ['An error', 'A reply or return value', 'An optional call', 'Inheritance'], answer: 1, why: 'Solid arrows are calls; dashed arrows are returns.' },
      { q: 'Two requests run SELECT (seat free) then INSERT at the same moment, with no constraint. Result?', options: ['One fails safely', 'Both may succeed: double booking', 'The database queues them correctly', 'Both fail'], answer: 1, why: 'Check-then-act races unless the database enforces uniqueness or locks the row.' },
    ] },
    {
      type: 'lab', title: 'Lab 6: concurrency proof and a refactor', ref: 'Lab 6 · T16–T18', time: '2 hours',
      goal: 'Refactor a god class with SOLID, test it with Jest, then prove the booking API never double-books.',
      steps: [
        'Split the given BookingManager into validator, pricing, repository and notifier classes.',
        'Write Jest tests with fakes for the happy path, empty seats and a failed payment.',
        'Fire 500 concurrent requests for one seat with autocannon; record the status codes.',
        'Add a UNIQUE constraint, a pg pool and PgBouncer; repeat 10 runs and show exactly one booking.',
      ],
      deliver: 'Class and sequence diagrams, the refactored code with green tests, and the load-test results table.',
      visual: { kind: 'terminal', title: 'Load test', lines: [
        '$ autocannon -c 500 -a 500',
        '  -m POST localhost:3000/book',
        '201: 1',
        '409: 499',
        '5xx: 0',
        'seats booked for F12: 1',
      ] },
    },
  ],
  recap: [
    'SOLID limits how far a change spreads: one reason to change, extend without editing, honest subclasses.',
    'Small interfaces and injected dependencies make code easy to swap and easy to test.',
    'Find classes from nouns and methods from verbs; draw relationships with multiplicity.',
    'Sequence diagrams show the order of calls; hold seats before charging the card.',
    'Jest with fakes tests logic fast; a UNIQUE constraint and a pool make lab 6 safe under load.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Name the SOLID principle each smell in the table breaks, with an example of your own.', 'Draw a class diagram for a food-delivery order.'] },
    { level: 'Core', items: ['Refactor one long function in your project into injected parts and test it.', 'Draw the sequence diagram for cancelling a booking with a refund.'] },
    { level: 'Stretch', items: ['Reach 90% test coverage on BookingService, measured by Jest.', 'Repeat lab 6 with SELECT … FOR UPDATE instead of a constraint and compare throughput.'] },
  ],
  next: {
    cards: [
      { icon: 'LuPuzzle', k: 'Next week', t: 'Design patterns (strategy, factory, observer, adapter) and scaling reads with replicas.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 6 signed off. ST1 in week 7 covers lectures 1–20.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Your PricingRule classes are already one pattern. Which one?' },
    ],
  },
};
