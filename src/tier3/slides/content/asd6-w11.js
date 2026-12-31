// Advanced System Design, week 11: authentication, web security and the machine coding method. Sessions 21–22.
module.exports = {
  weekTitle: 'Auth, web security and machine coding',
  outcomes: [
    { icon: 'LuKeyRound', t: 'Choose between server sessions and JWTs, and design access and refresh tokens.' },
    { icon: 'LuRefreshCw', t: 'Rotate refresh tokens and detect reuse of a stolen token.' },
    { icon: 'LuShieldAlert', t: 'Explain how CSRF, XSS and SQL injection work, what CORS does and does not do, and defend against each.' },
    { icon: 'LuPencilRuler', t: 'Run a 90-minute machine coding round: requirements, entities, classes, code, tests, extension.' },
    { icon: 'LuFlaskConical', t: 'Complete lab 11: a BullMQ queue with backoff and a DLQ, and an opossum circuit breaker.' },
  ],
  roadmap: [
    { icon: 'LuShieldAlert', k: 'Week 10', t: 'Queues and resilience', s: 'Kafka, DLQs, circuit breakers.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Auth and machine coding', s: 'Tokens, web attacks, LLD method.' },
    { icon: 'LuCpu', k: 'Week 12', t: 'State, concurrency, frontend', s: 'Vending machine, seat locks, SSR.' },
    { icon: 'LuFlaskConical', k: 'Lab 11', t: 'Queue and breaker', s: 'BullMQ, DLQ, opossum.' },
  ],
  body: [
    // ---------------- Session 21 ----------------
    { type: 'divider', n: 21, icon: 'LuKeyRound', topics: ['Sessions vs JWT', 'Access and refresh tokens', 'Rotation and reuse detection', 'CORS, CSRF, XSS and SQL injection', 'A threat checklist for the capstone'] },
    {
      type: 'compare', title: 'Server sessions or JWTs?', vs: true,
      cols: [
        { head: 'Server session', icon: 'LuDatabase', tone: 'sky', items: ['Cookie holds a random session id', 'State lives in Redis or the DB', 'Logout and ban are instant: delete it', 'One lookup per request'] },
        { head: 'JWT access token', icon: 'LuKeyRound', tone: 'good', items: ['Signed token carries user id and role', 'Any service verifies it, no lookup', 'Cannot be revoked before it expires', 'Keep it short-lived: 5–15 minutes'] },
      ],
      verdict: 'Common design: short JWT access tokens plus a revocable refresh token stored server-side.',
    },
    {
      type: 'diagram', title: 'Access and refresh tokens together',
      visual: { kind: 'seq', actors: ['Browser', 'Auth service', 'API'], msgs: [
        { a: 0, b: 1, t: 'login: email + password' },
        { a: 1, b: 0, t: 'access (15 min) + refresh cookie', dash: true },
        { a: 0, b: 2, t: 'GET /orders  Bearer access' },
        { a: 2, b: 0, t: '401: access expired', dash: true },
        { a: 0, b: 1, t: 'POST /refresh (cookie)' },
        { a: 1, b: 0, t: 'new access + new refresh', dash: true },
      ] },
      side: { head: 'Why two tokens', items: ['Access: short, stateless, fast.', 'Refresh: long, revocable, sent only to /refresh.', 'A stolen access token dies in minutes.', 'Logout revokes the refresh token.'] },
    },
    {
      type: 'table', title: 'Where each token lives',
      head: ['Token', 'Lifetime', 'Stored in', 'Sent to'],
      widths: [0.2, 0.18, 0.36, 0.26],
      rows: [
        ['Access token', '5–15 min', 'JS memory (not localStorage)', 'Every API call'],
        ['Refresh token', '7–30 days', 'httpOnly, Secure, SameSite=Strict cookie', '/auth/refresh only'],
        ['Session id', 'Idle timeout', 'httpOnly, Secure, SameSite=Lax cookie', 'Every request'],
        ['CSRF token', 'Per session', 'Page or readable cookie', 'Unsafe methods'],
      ],
      note: 'httpOnly stops JavaScript, and so XSS, from reading the cookie. path=/auth/refresh limits where the refresh cookie travels.',
    },
    {
      type: 'code', title: 'Refresh rotation with reuse detection', lang: 'js', file: 'auth/refresh.ts',
      code: `// each refresh token belongs to a family (one login session)
export async function refresh(presented: string) {
  const hash = sha256(presented);
  const row = await db.refreshTokens.findOne({ hash });
  if (!row) throw new AuthError('unknown token');

  if (row.usedAt) {
    // a used token came back: someone has a stolen copy
    await db.refreshTokens.revokeFamily(row.familyId);
    audit.warn('refresh reuse', { user: row.userId });
    throw new AuthError('reuse detected: log in again');
  }
  if (row.expiresAt < new Date()) throw new AuthError('expired');

  await db.refreshTokens.markUsed(row.id);  // one use only
  const next = randomToken();
  await db.refreshTokens.insert({ hash: sha256(next),
    familyId: row.familyId, userId: row.userId,
    expiresAt: addDays(new Date(), 14) });
  return { access: signAccess(row.userId), refresh: next };
}`,
      codeW: 8.4,
      points: ['Store hashes, never raw tokens.', 'Reuse revokes the whole family.', 'Lab 12 tests exactly this.'],
    },
    {
      type: 'diagram', title: 'How reuse detection catches a thief',
      visual: { kind: 'flow', steps: [
        { t: 'R1 stolen', s: 'attacker copies it' },
        { t: 'User refreshes', s: 'R1 → R2; R1 marked used' },
        { t: 'Attacker uses R1', s: 'R1 is already used' },
        { t: 'Family revoked', s: 'R2 dies too' },
        { t: 'Both log in again', s: 'only the user can' },
      ] },
      side: { head: 'The idea', items: ['A refresh token works once.', 'A second use proves a copy exists.', 'Revoke everything in that session.', 'Alert the user.'] },
    },
    {
      type: 'table', title: 'Four terms every web developer must know',
      head: ['', 'What it is', 'Defence'],
      widths: [0.16, 0.44, 0.4],
      rows: [
        ['CORS', 'A browser rule for reading cross-origin responses. Not an attack and not a shield.', 'Allow-list exact origins; never * with credentials'],
        ['CSRF', 'Another site makes the browser send your cookie with a forged request.', 'SameSite cookies, CSRF tokens, check Origin'],
        ['XSS', 'Attacker script runs in your page: reads data, acts as the user.', 'Escape output, CSP, no raw HTML, httpOnly cookies'],
        ['SQL injection', 'Input changes the meaning of a query.', 'Parameterised queries or an ORM; least-privilege DB user'],
      ],
      note: 'CORS controls who may read responses in a browser. curl ignores it, so the server must still authenticate every request.',
    },
    {
      type: 'code', title: 'Cookies, CORS and CSRF in Express', lang: 'js', file: 'security.ts',
      code: `app.use(helmet());  // sane security headers
app.use(cors({
  origin: ['https://app.campus-eats.in'],  // exact origins only
  credentials: true,
}));

res.cookie('refresh', token, {
  httpOnly: true,                          // no JS access
  secure: true,                            // HTTPS only
  sameSite: 'strict',  // not sent cross-site
  path: '/auth/refresh',                   // only to this route
  maxAge: 14 * 864e5,
});

// CSRF for cookie-authenticated forms: double-submit check
app.use((req, res, next) => {
  if (['GET','HEAD','OPTIONS'].includes(req.method)) return next();
  const ok = req.get('x-csrf-token') === req.cookies.csrf;
  const sameOrigin = req.get('origin') === APP_ORIGIN;
  return ok && sameOrigin ? next() : res.status(403).end();
});`,
      codeW: 8.4,
      points: ['SameSite blocks most CSRF.', 'Token plus Origin check for the rest.', 'Bearer-header APIs are not CSRF-prone.'],
    },
    {
      type: 'code', title: 'XSS: escape by default, sanitise on purpose', lang: 'js', file: 'xss.tsx',
      code: `// React escapes text: this is safe even if bio = "<script>…"
<p>{user.bio}</p>

// DANGEROUS: raw HTML from a user
<div dangerouslySetInnerHTML={{ __html: post.body }} />

// if you must render user HTML, sanitise it first
import DOMPurify from 'dompurify';
const clean = DOMPurify.sanitize(post.body, {
  ALLOWED_TAGS: ['b', 'i', 'a', 'p', 'ul', 'li'],
});
<div dangerouslySetInnerHTML={{ __html: clean }} />

// and add a Content Security Policy as a second wall
app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"],              // no inline <script>
    objectSrc: ["'none'"],
  },
}));`,
      points: ['Frameworks escape text for you.', 'Raw HTML needs a sanitiser.', 'CSP limits damage if one slips.'],
    },
    {
      type: 'code', title: 'SQL injection: never build queries with strings', lang: 'js', file: 'orders.repo.ts',
      code: `// VULNERABLE: input becomes part of the SQL
const q = \`SELECT * FROM orders WHERE user_id = '\${userId}'\`;
// userId = "x' OR '1'='1"  ->  every user's orders

// SAFE: placeholders; the driver sends values separately
const { rows } = await pool.query(
  'SELECT * FROM orders WHERE user_id = $1 AND status = $2',
  [userId, status],
);

// SAFE: ORM or query builder
const orders = await prisma.order.findMany({
  where: { userId, status },
});

// identifiers cannot be parameters: allow-list them
const SORT = { date: 'created_at', total: 'amount' } as const;
const key = req.query.sort as keyof typeof SORT;
const col = SORT[key] ?? 'created_at';`,
      codeW: 8.4,
      points: ['Values go in parameters.', 'Column names come from an allow-list.', 'MongoDB has the same problem with operators.'],
    },
    {
      type: 'cards', title: 'Session task: a threat checklist for your capstone',
      cards: [
        { icon: 'LuKeyRound', head: 'Auth', text: 'Token lifetimes, storage, rotation, logout, password hashing with bcrypt or argon2.' },
        { icon: 'LuGlobe', head: 'Browser', text: 'CORS allow-list, cookie flags, CSRF plan, CSP, no raw HTML.' },
        { icon: 'LuDatabase', head: 'Data', text: 'Parameterised queries, input validation, least-privilege DB user, secrets in env.' },
        { icon: 'LuActivity', head: 'Abuse', text: 'Rate limits on login and refresh, audit logs, alerts on token reuse.' },
      ],
    },
    {
      type: 'mistakes', title: 'Auth and security mistakes',
      items: [
        { bad: 'Access tokens in localStorage “because it is easy”.', fix: 'Any XSS reads localStorage. Keep access tokens in memory; refresh in an httpOnly cookie.' },
        { bad: 'cors({ origin: "*", credentials: true }).', fix: 'Browsers reject it, and reflecting any origin is worse. List exact origins.' },
        { bad: 'Treating CORS as protection for the API.', fix: 'CORS only limits browsers. Authenticate and authorise every request on the server.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A used refresh token is presented again. What should happen?', options: ['Issue new tokens', 'Ignore it', 'Revoke the whole token family', 'Extend its expiry'], answer: 2, why: 'Reuse means a copy exists; end that session everywhere.' },
      { q: 'Which defence stops SQL injection?', options: ['CORS', 'Parameterised queries', 'httpOnly cookies', 'A CSP header'], answer: 1, why: 'Values are sent separately and never parsed as SQL.' },
    ] },

    // ---------------- Session 22 ----------------
    { type: 'divider', n: 22, icon: 'LuPencilRuler', topics: ['The machine coding round', 'Requirements to classes', 'Parking Lot', 'Elevator', 'Lab 11: BullMQ and opossum'] },
    {
      type: 'keyidea', icon: 'LuPencilRuler',
      statement: 'A machine coding round gives you 60–120 minutes to build a small but complete system that runs. Interviewers judge clear requirements, clean classes, working code, tests and how easily your design absorbs a new requirement.',
      sub: 'Working, readable and extensible beats clever and unfinished.',
    },
    {
      type: 'steps', title: 'The method, in four moves',
      steps: [
        { icon: 'LuListChecks', head: 'Requirements', text: 'Ask questions; write must-haves and out-of-scope in 5 lines each.' },
        { icon: 'LuShapes', head: 'Entities', text: 'Nouns become classes, verbs become methods; sketch the class diagram.' },
        { icon: 'LuCode', head: 'Code', text: 'Core path first, in-memory, behind interfaces; then edge cases.' },
        { icon: 'LuTestTube', head: 'Tests and extension', text: 'Tests for the core flows; then add the twist they give you.' },
      ],
    },
    {
      type: 'table', title: 'A 90-minute time budget',
      head: ['Minutes', 'Do', 'Output'],
      widths: [0.16, 0.5, 0.34],
      rows: [
        ['0–10', 'Clarify requirements and scope', 'Bullet list, agreed'],
        ['10–20', 'Entities, relations, interfaces', 'Class diagram sketch'],
        ['20–65', 'Code the core flow, then the edges', 'Running program'],
        ['65–80', 'Tests and a demo driver', 'Green tests, sample run'],
        ['80–90', 'Extension round and walkthrough', 'Change in 1–2 classes'],
      ],
      note: 'If time runs short, stub the edges and say so. A running core path is worth more than a half-built everything.',
    },
    {
      type: 'diagram', title: 'Parking Lot: the class diagram',
      visual: { kind: 'boxes', nodes: [
        { id: 'lot', x: 34, y: 0, w: 32, h: 22, t: 'ParkingLot', s: 'park(), leave()', tone: 'acc' },
        { id: 'fl', x: 0, y: 40, w: 26, h: 22, t: 'Floor', s: 'spots[]' },
        { id: 'sp', x: 0, y: 78, w: 26, h: 20, t: 'Spot', s: 'size, vehicle?' },
        { id: 'st', x: 37, y: 40, w: 26, h: 22, t: 'SpotFinder', s: 'interface', tone: 'warn' },
        { id: 'tk', x: 37, y: 78, w: 26, h: 20, t: 'Ticket', s: 'spot, entry time' },
        { id: 'pr', x: 74, y: 40, w: 26, h: 22, t: 'PricingPolicy', s: 'interface', tone: 'warn' },
        { id: 'vh', x: 74, y: 78, w: 26, h: 20, t: 'Vehicle', s: 'BIKE | CAR | BUS' },
      ], edges: [{ a: 'lot', b: 'fl' }, { a: 'fl', b: 'sp' }, { a: 'lot', b: 'st' }, { a: 'lot', b: 'pr' }, { a: 'lot', b: 'tk', dash: true }, { a: 'tk', b: 'vh', dash: true }] },
      side: { head: 'Design choices', items: ['Spot finding is a strategy.', 'Pricing is a strategy.', 'Lot coordinates; it does not compute.', 'Tickets link vehicle, spot and time.'] },
    },
    {
      type: 'code', title: 'Parking Lot: the core', lang: 'js', file: 'parking-lot.ts',
      code: `type Size = 'BIKE' | 'CAR' | 'BUS';
interface SpotFinder { find(f: Floor[], s: Size): Spot | null }
interface PricingPolicy { fee(t: Ticket, exit: Date): number }
export class ParkingLot {
  private tickets = new Map<string, Ticket>();
  constructor(private floors: Floor[],
    private finder: SpotFinder, private pricing: PricingPolicy) {}
  park(v: Vehicle, now = new Date()): Ticket {
    const spot = this.finder.find(this.floors, v.size);
    if (!spot) throw new LotFullError(v.size);
    spot.occupy(v);
    const t = new Ticket(crypto.randomUUID(), v, spot, now);
    this.tickets.set(t.id, t);
    return t;
  }
  leave(id: string, now = new Date()): number {
    const t = this.tickets.get(id);
    if (!t) throw new UnknownTicketError(id);
    t.spot.free(); this.tickets.delete(id);
    return this.pricing.fee(t, now);
  }
}`,
      codeW: 8.4,
      points: ['Dependencies injected: easy to test.', 'now is a parameter: tests control time.', 'Custom errors, not strings.'],
    },
    {
      type: 'code', title: 'Strategies make the extension round easy', lang: 'js', file: 'policies.ts',
      code: `export class NearestFirst implements SpotFinder {
  find(floors: Floor[], size: Size) {
    for (const f of floors)
      for (const s of f.spots)
        if (s.isFree() && s.fits(size)) return s;
    return null;
  }
}
export class HourlyPricing implements PricingPolicy {
  fee(t: Ticket, exit: Date) {
    const hours = Math.ceil((+exit - +t.entry) / 3.6e6) || 1;
    const base = 20 + 10 * (hours - 1);
    return t.vehicle.size === 'BUS' ? base * 3 : base;
  }
}
// extension "weekend flat ₹50": a new class wraps the old one
export class WeekendFlat implements PricingPolicy {
  constructor(private weekday: PricingPolicy) {}
  fee(t: Ticket, exit: Date) {
    return isWeekend(exit) ? 50 : this.weekday.fee(t, exit);
  }
}`,
      codeW: 8.4,
      points: ['NearestFirst: lowest floor first.', 'Hourly: ₹20, then ₹10 per hour; buses ×3.', 'Weekend rule wraps, never edits.'],
    },
    {
      type: 'table', title: 'Elevator: choosing a scheduling rule',
      head: ['Rule', 'How it moves', 'Trade-off'],
      widths: [0.22, 0.44, 0.34],
      rows: [
        ['FCFS', 'Serves requests in arrival order', 'Simple; lots of back-and-forth'],
        ['Nearest first', 'Goes to the closest request', 'Fast on average; far floors can starve'],
        ['SCAN', 'Sweeps to the end, then reverses', 'Fair; travels to the last floor needlessly'],
        ['LOOK', 'Like SCAN, but turns at the last request', 'Fair and efficient: usual interview choice'],
      ],
      note: 'Put the rule behind a Scheduler interface; the extension round often asks for a VIP floor or a second car.',
    },
    {
      type: 'code', title: 'Elevator: the LOOK rule', lang: 'js', file: 'elevator.ts',
      code: `type Dir = 'UP' | 'DOWN' | 'IDLE';

export class Elevator {
  floor = 0;
  dir: Dir = 'IDLE';
  private stops = new Set<number>();

  request(f: number) { if (f !== this.floor) this.stops.add(f); }

  step() {  // one tick = one floor
    if (this.stops.size === 0) { this.dir = 'IDLE'; return; }
    const above = [...this.stops].some(f => f > this.floor);
    const below = [...this.stops].some(f => f < this.floor);
    if (this.dir !== 'DOWN' && above) this.dir = 'UP';
    else if (this.dir !== 'UP' && below) this.dir = 'DOWN';
    else this.dir = above ? 'UP' : 'DOWN';  // turn around

    this.floor += this.dir === 'UP' ? 1 : -1;
    if (this.stops.delete(this.floor)) this.openDoors();
  }
  private openDoors() { /* emit event, wait, close */ }
}`,
      codeW: 8.4,
      points: ['Keep going while stops lie ahead.', 'Turn at the last request: LOOK.', 'step() makes it easy to test.'],
    },
    {
      type: 'table', title: 'Typical extension requests',
      head: ['They ask', 'Good design means', 'Classes touched'],
      widths: [0.34, 0.42, 0.24],
      rows: [
        ['EV charging spots', 'New spot size and a finder that prefers them', 'Spot, finder'],
        ['Monthly passes', 'A pricing policy that returns 0 for pass holders', 'New policy'],
        ['Two elevator cars', 'A dispatcher picks the car; each car keeps LOOK', 'New Dispatcher'],
        ['Display free spots per floor', 'Floor exposes a count; an observer updates boards', 'Floor, new Board'],
      ],
    },
    {
      type: 'code', title: 'Lab 11: BullMQ with backoff and a DLQ', lang: 'js', file: 'queue.ts',
      code: `import { Queue, Worker } from 'bullmq';
const connection = { host: 'localhost', port: 6379 };

export const emails = new Queue('emails', { connection,
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: 'exponential', delay: 1000 }, // 1s, 2s, 4s…
    removeOnComplete: 1000,
  } });
const dlq = new Queue('emails-dlq', { connection });

const worker = new Worker('emails', async job => {
  await sendEmail(job.data);  // throws on failure
}, { connection, concurrency: 5 });

worker.on('failed', async (job, err) => {
  if (job && job.attemptsMade >= (job.opts.attempts ?? 1)) {
    await dlq.add('dead', { ...job.data, error: err.message,
                            failedAt: Date.now() });
  }
});`,
      codeW: 8.4,
      points: ['Exponential backoff built in.', 'After the last attempt, park it in the DLQ.', 'Replay from the DLQ once fixed.'],
    },
    {
      type: 'code', title: 'Lab 11: an opossum circuit breaker', lang: 'js', file: 'breaker.ts',
      code: `import CircuitBreaker from 'opossum';

const breaker = new CircuitBreaker(callPaymentService, {
  timeout: 2000,                 // a call slower than 2 s fails
  errorThresholdPercentage: 50,  // open at 50% failures...
  volumeThreshold: 10,           // ...once 10 calls are seen
  resetTimeout: 10_000,          // try again after 10 s
});

breaker.fallback(() => ({ status: 'PENDING', retryLater: true }));
breaker.on('open', () => log.warn('breaker OPEN'));
breaker.on('halfOpen', () => log.info('breaker HALF-OPEN'));
breaker.on('close', () => log.info('breaker CLOSED'));

app.post('/pay', async (req, res) => {
  const result = await breaker.fire(req.body);
  res.status(result.status === 'PENDING' ? 202 : 200).json(result);
});`,
      codeW: 8.4,
      points: ['fire() replaces the direct call.', 'Fallback answers while open.', 'Log every state change for the lab.'],
    },
    {
      type: 'diagram', title: 'The breaker states you must show in lab 11',
      visual: { kind: 'flow', steps: [
        { t: 'CLOSED', s: 'calls pass through' },
        { t: '≥ 50% fail', s: 'over 10+ calls' },
        { t: 'OPEN', s: 'fail fast, fallback' },
        { t: 'after 10 s', s: 'one trial call' },
        { t: 'HALF-OPEN', s: 'success → CLOSED; fail → OPEN' },
      ] },
      side: { head: 'How to demo it', items: ['Make the fake service fail 80%.', 'Watch it open; calls return in ms.', 'Fix the service.', 'See half-open, then closed.'] },
    },
    {
      type: 'mistakes', title: 'Machine coding and lab 11 mistakes',
      items: [
        { bad: 'Coding for 40 minutes before asking a single question.', fix: 'Spend the first 10 minutes on scope. Wrong assumptions cost the whole round.' },
        { bad: 'One God class with every if/else inside.', fix: 'Split by responsibility; put variation behind interfaces.' },
        { bad: 'Retrying forever with no DLQ.', fix: 'Cap attempts, back off, and move poison jobs to a DLQ for later replay.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In a 90-minute round, what comes first?', options: ['Writing tests', 'Clarifying requirements', 'Choosing a database', 'The extension'], answer: 1, why: 'Scope decides everything that follows.' },
      { q: 'A breaker in HALF-OPEN gets a failed trial call. It goes to…', options: ['CLOSED', 'OPEN', 'Stays HALF-OPEN', 'Removed'], answer: 1, why: 'Failure re-opens it for another reset timeout.' },
    ] },
    {
      type: 'lab', title: 'Lab 11: queue with DLQ and a circuit breaker', ref: 'T33 · Lab 11', time: '2 hours',
      goal: 'Process jobs reliably with BullMQ retries and a dead-letter queue, and protect a flaky service with an opossum breaker.',
      steps: [
        'Redis in Docker; a BullMQ queue, worker and DLQ.',
        'Fake mail sender fails 30%; watch retries and DLQ entries.',
        'Wrap a flaky payment call in opossum with a fallback.',
        'Log open, half-open and closed; capture the timeline.',
      ],
      deliver: 'Repository with queue, worker, breaker and a README showing retry counts, DLQ entries and the breaker state log.',
      visual: { kind: 'terminal', title: 'lab11 log', lines: ['job 41 failed: attempt 3/5', 'job 41 completed', 'job 57 -> emails-dlq', 'breaker OPEN', 'breaker HALF-OPEN', 'breaker CLOSED'] },
    },
  ],
  recap: [
    'Short JWT access tokens plus a revocable, rotating refresh token in an httpOnly cookie.',
    'A reused refresh token means theft: revoke the whole family.',
    'CORS limits browsers only; CSRF needs SameSite and tokens; XSS needs escaping and CSP; SQLi needs parameters.',
    'Machine coding: requirements, entities, core code, tests, then the extension round.',
    'Strategies and interfaces let a new requirement land in one new class.',
  ],
  practice: [
    { level: 'Warm-up', items: ['List every cookie your capstone sets, with its flags.', 'Draw the class diagram for a library system in 10 minutes.'] },
    { level: 'Core', items: ['Implement refresh rotation with reuse detection and a test.', 'Build Parking Lot with two pricing policies and Jest tests.'] },
    { level: 'Stretch', items: ['Add a strict CSP to your app and fix what it breaks.', 'Elevator with two cars and a dispatcher, in 90 minutes.'] },
  ],
  next: {
    cards: [
      { icon: 'LuCpu', k: 'Next week', t: 'Vending Machine and ATM with the State pattern, seat locking and concurrency, then frontend system design.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 11 signed off; capstone threat checklist committed.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Two people click the same cinema seat in the same second. Who gets it, and how?' },
    ],
  },
};
