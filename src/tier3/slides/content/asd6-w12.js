// Advanced System Design, week 12: machine coding with state and concurrency, then frontend system design. Sessions 23–24.
module.exports = {
  weekTitle: 'State, concurrency and frontend design',
  outcomes: [
    { icon: 'LuCpu', t: 'Model a Vending Machine and an ATM with the State pattern, and test them with Jest.' },
    { icon: 'LuGrid3X3', t: 'Build Tic-Tac-Toe with an O(1) win check and a clean class design.' },
    { icon: 'LuArmchair', t: 'Prevent double booking with seat holds, conditional updates and optimistic locking.' },
    { icon: 'LuMonitorSmartphone', t: 'Choose CSR, SSR, SSG or ISR, and improve Core Web Vitals with code splitting.' },
    { icon: 'LuFlaskConical', t: 'Complete lab 12: JWT refresh rotation, with a replayed token detected and blocked.' },
  ],
  roadmap: [
    { icon: 'LuKeyRound', k: 'Week 11', t: 'Auth and machine coding', s: 'Tokens, web attacks, LLD method.' },
    { icon: 'LuMapPin', k: 'This week', t: 'State, concurrency, frontend', s: 'Vending machine, seat locks, SSR.' },
    { icon: 'LuRocket', k: 'Week 13', t: 'Deployment and LLM apps', s: 'CI/CD, containers, RAG.' },
    { icon: 'LuFlaskConical', k: 'Lab 12', t: 'Refresh rotation', s: 'Replay a used token; block it.' },
  ],
  body: [
    // ---------------- Session 23 ----------------
    { type: 'divider', n: 23, icon: 'LuCpu', topics: ['The State pattern', 'Vending Machine and ATM', 'Tic-Tac-Toe', 'Seat locking for a cinema', 'Hotel and cab booking concurrency'] },
    {
      type: 'keyidea', icon: 'LuCpu',
      statement: 'When an object behaves differently depending on its current state, give each state its own class. The machine delegates every action to its current state object, and states decide the next state. No giant switch, and adding a state means adding a class.',
      sub: 'Interviewers look for this in Vending Machine, ATM, traffic light, elevator and order-status questions.',
    },
    {
      type: 'diagram', title: 'Vending Machine: states and transitions',
      visual: { kind: 'boxes', nodes: [
        { id: 'idle', x: 0, y: 0, w: 28, h: 22, t: 'Idle', s: 'waiting for coins', tone: 'acc' },
        { id: 'money', x: 72, y: 0, w: 28, h: 22, t: 'HasMoney', s: 'balance > 0', tone: 'acc' },
        { id: 'disp', x: 72, y: 76, w: 28, h: 22, t: 'Dispensing', s: 'item + change', tone: 'acc' },
        { id: 'sold', x: 0, y: 76, w: 28, h: 22, t: 'SoldOut', s: 'refund only', tone: 'warn' },
      ], edges: [
        { a: 'idle', b: 'money', t: 'insertCoin' },
        { a: 'money', b: 'disp', t: 'select (enough)' },
        { a: 'disp', b: 'idle', t: 'done', dash: true },
        { a: 'disp', b: 'sold', t: 'last item sold' },
        { a: 'sold', b: 'idle', t: 'restock', dash: true },
      ] },
      side: { head: 'Rules', items: ['Coins only count in Idle or HasMoney.', 'select with too little money: stay, show price.', 'refund from HasMoney returns to Idle.', 'SoldOut refunds every coin.'] },
    },
    {
      type: 'code', title: 'Vending Machine: the states', lang: 'js', file: 'vending/states.ts',
      code: `type VM = VendingMachine;
export interface State {
  insertCoin(m: VM, paise: number): void;
  select(m: VM, code: string): void;
  refund(m: VM): void;
}
export class Idle implements State {
  insertCoin(m: VM, paise: number) {
    m.balance += paise;
    m.setState(new HasMoney());
  }
  select() { throw new VendError('Insert money first'); }
  refund() { /* nothing to return */ }
}
export class HasMoney implements State {
  insertCoin(m: VM, paise: number) { m.balance += paise; }
  select(m: VM, code: string) { m.dispense(code); }
  refund(m: VM) {
    m.returnChange(m.balance);
    m.setState(new Idle());
  }
}`,
      codeW: 8.4,
      points: ['Each state handles every action.', 'Invalid actions throw clear errors.', 'Money in paise: no float errors.'],
    },
    {
      type: 'code', title: 'Vending Machine: the context', lang: 'js', file: 'vending/machine.ts',
      code: `export class VendingMachine {
  balance = 0;
  private state: State = new Idle();
  constructor(private stock: Map<string, Slot>,
              private coins: CoinBox) {}
  setState(s: State) { this.state = s; }
  insertCoin(p: number) { this.state.insertCoin(this, p); }
  select(code: string) { this.state.select(this, code); }
  refund() { this.state.refund(this); }
  dispense(code: string) {
    const slot = this.stock.get(code);
    const fail = (msg: string) => { throw new VendError(msg); };
    if (!slot || slot.count === 0) return fail('Sold out');
    if (this.balance < slot.price) return fail('Add more coins');
    const change = this.balance - slot.price;
    if (!this.coins.canMake(change)) return fail('No change');
    slot.count--;
    this.returnChange(change);
    this.balance = 0;
    this.setState(new Idle());
  }
}`,
      codeW: 8.4,
      points: ['The context only delegates.', 'Check change before dispensing.', 'Stock and coins are injected: testable.'],
    },
    {
      type: 'code', title: 'Lab: Jest tests for the vending machine', lang: 'js', file: 'vending/machine.test.ts',
      code: `const make = () => new VendingMachine(
  new Map([['A1', { price: 2000, count: 1 }]]),
  new CoinBox(5000));

test('dispenses and returns change', () => {
  const m = make();
  const spy = jest.spyOn(m, 'returnChange');
  m.insertCoin(1000); m.insertCoin(2000); m.select('A1');
  expect(spy).toHaveBeenCalledWith(1000);
  expect(m.balance).toBe(0);
});
test('select with no money throws', () => {
  const m = make();
  expect(() => m.select('A1')).toThrow('Insert money first');
});
test('second sale of last item fails, balance kept', () => {
  const m = make();
  m.insertCoin(2000); m.select('A1');
  m.insertCoin(2000);
  expect(() => m.select('A1')).toThrow('Sold out');
  expect(m.balance).toBe(2000);
});`,
      codeW: 8.4,
      points: ['One behaviour per test.', 'A factory keeps setup short.', 'Test failures keep the balance.'],
    },
    {
      type: 'table', title: 'ATM: the same pattern, different states',
      head: ['State', 'insertCard', 'enterPin', 'withdraw', 'eject'],
      widths: [0.2, 0.2, 0.22, 0.2, 0.18],
      rows: [
        ['Idle', '→ CardInserted', 'Error', 'Error', 'Error'],
        ['CardInserted', 'Error', 'OK → Authenticated; 3 fails → retain card', 'Error', '→ Idle'],
        ['Authenticated', 'Error', 'Error', '→ Dispensing', '→ Idle'],
        ['Dispensing', 'Error', 'Error', 'Error', 'After cash taken → Idle'],
      ],
      note: 'Withdraw must debit the account and dispense cash as one unit: debit with an idempotency key, reverse if the dispenser fails.',
    },
    {
      type: 'code', title: 'Tic-Tac-Toe: an O(1) win check', lang: 'js', file: 'tictactoe/board.ts',
      code: `type Result = 'win' | 'draw' | 'next';
export class Board {
  private rows: number[]; private cols: number[];
  private diag = 0; private anti = 0; private moves = 0;
  private cells: (Player | null)[][];
  constructor(private n = 3) {
    this.rows = Array(n).fill(0); this.cols = Array(n).fill(0);
    this.cells = [...Array(n)].map(() => Array(n).fill(null));
  }
  // X adds +1, O adds -1; a full line sums to +n or -n
  play(p: Player, r: number, c: number): Result {
    if (this.cells[r]?.[c] !== null) throw new Error('Bad move');
    this.cells[r][c] = p;
    const v = p === 'X' ? 1 : -1, n = this.n;
    this.rows[r] += v; this.cols[c] += v;
    if (r === c) this.diag += v;
    if (r + c === n - 1) this.anti += v;
    const s = [this.rows[r], this.cols[c], this.diag, this.anti];
    if (s.some(x => Math.abs(x) === n)) return 'win';
    return ++this.moves === n * n ? 'draw' : 'next';
  }
}`,
      codeW: 8.4,
      points: ['No board scan after each move.', 'Works for any n × n.', 'Game, Player and Board stay separate.'],
    },
    {
      type: 'keyidea', icon: 'LuArmchair',
      statement: 'Two people clicking the same seat is a race. The database must decide, atomically, who gets it: only one conditional update can change a seat from FREE to HELD. The winner gets a short hold while they pay; the loser is told immediately.',
      sub: 'Answer to last week’s question. Never check-then-write in application code: two requests can both see FREE.',
    },
    {
      type: 'diagram', title: 'Two users, one seat',
      visual: { kind: 'seq', actors: ['Asha', 'Booking API', 'Database', 'Bilal'], msgs: [
        { a: 0, b: 1, t: 'hold D7' },
        { a: 3, b: 1, t: 'hold D7 (same second)' },
        { a: 1, b: 2, t: 'UPDATE … WHERE status = FREE' },
        { a: 2, b: 1, t: '1 row: Asha holds D7', dash: true },
        { a: 1, b: 2, t: 'same UPDATE for Bilal' },
        { a: 2, b: 1, t: '0 rows', dash: true },
        { a: 1, b: 3, t: '409: seat just taken', dash: true },
      ] },
      side: { head: 'What makes it safe', items: ['The row lock serialises the two updates.', 'The WHERE clause re-checks status.', 'Rows changed tells you who won.', 'The hold expires if Asha does not pay.'] },
    },
    {
      type: 'code', title: 'Holding several seats atomically', lang: 'js', file: 'booking/hold.ts',
      code: `export async function holdSeats(showId: string, seats: string[],
                                userId: string) {
  return db.tx(async t => {
    const held = await t.query(
      \`UPDATE seats
          SET status = 'HELD', held_by = $1,
              hold_until = now() + interval '5 minutes'
        WHERE show_id = $2 AND seat_no = ANY($3)
          AND (status = 'FREE'
               OR (status = 'HELD' AND hold_until < now()))
        RETURNING seat_no\`, [userId, showId, seats]);
    if (held.rowCount !== seats.length) {
      throw new ConflictError('Some seats were just taken');
    }                                      // throw = ROLLBACK
    return { holdId: crypto.randomUUID(), seats, expiresIn: 300 };
  });
}
// payment success: HELD -> BOOKED only if held_by = user and
// hold_until > now(); otherwise refund and say so`,
      codeW: 8.4,
      points: ['All seats or none: one transaction.', 'Expired holds count as free.', 'Confirm re-checks the hold owner.'],
    },
    {
      type: 'compare', title: 'Pessimistic or optimistic locking?', vs: true,
      cols: [
        { head: 'Pessimistic (lock first)', icon: 'LuLock', tone: 'warn', items: ['SELECT … FOR UPDATE, or a conditional UPDATE', 'Others wait for the lock', 'Best when conflicts are common', 'Hot seats at a premiere'] },
        { head: 'Optimistic (check version)', icon: 'LuGitCompare', tone: 'good', items: ['Read version, write WHERE version = v', '0 rows: someone changed it; retry', 'Best when conflicts are rare', 'Hotel rooms on a quiet date'] },
      ],
      verdict: 'Either way the database arbitrates. Distributed locks (Redis) are for work outside one database.',
    },
    {
      type: 'code', title: 'Hotel inventory with optimistic locking', lang: 'js', file: 'hotel/reserve.ts',
      code: `// one row per (hotel, room type, date): available, version
export async function reserveNight(h: string, type: string,
                                   date: string, tries = 3) {
  for (let i = 0; i < tries; i++) {
    const row = await db.one(
      'SELECT available, version FROM inventory ' +
      'WHERE hotel_id = $1 AND room_type = $2 AND day = $3',
      [h, type, date]);
    if (row.available === 0) throw new SoldOutError();
    const res = await db.query(
      'UPDATE inventory SET available = available - 1, ' +
      'version = version + 1 WHERE hotel_id = $1 AND ' +
      'room_type = $2 AND day = $3 AND version = $4',
      [h, type, date, row.version]);
    if (res.rowCount === 1) return;  // we won
    await sleep(20 * 2 ** i);        // lost the race: retry
  }
  throw new ConflictError('Busy, please try again');
}`,
      codeW: 8.4,
      points: ['Version check replaces a lock.', 'Retry with backoff a few times.', 'Multi-night stays: one transaction.'],
    },
    {
      type: 'table', title: 'Concurrency in booking systems',
      head: ['System', 'Race', 'Fix'],
      widths: [0.18, 0.38, 0.44],
      rows: [
        ['Cinema', 'Two users take one seat', 'Conditional UPDATE to HELD with a TTL; confirm on payment'],
        ['Hotel', 'Last room sold twice', 'Inventory counter per night; optimistic version check'],
        ['Cab', 'One driver gets two rides', 'Assign with UPDATE drivers SET ride = $1 WHERE ride IS NULL'],
        ['Any payment', 'Retry charges twice', 'Idempotency key stored with the result (week 9)'],
      ],
      note: 'Pattern: let one atomic statement decide, report the loser clearly, and make every retry safe.',
    },
    {
      type: 'cards', title: 'ST2 syllabus complete: lectures 21–35',
      cards: [
        { icon: 'LuDatabase', head: 'Data at scale', text: 'Read replicas, consistency, sharding, CAP and API design (T21–24).' },
        { icon: 'LuRadio', head: 'APIs and real-time', text: 'gRPC, GraphQL, rate limiting, WebSockets and SSE (T25–27).' },
        { icon: 'LuShieldAlert', head: 'Queues and resilience', text: 'Kafka, DLQs, microservices, retries and circuit breakers (T28–30).' },
        { icon: 'LuPencilRuler', head: 'Security and LLD', text: 'Auth, web attacks and machine coding with state and concurrency (T31–35).' },
      ],
    },
    {
      type: 'mistakes', title: 'State and concurrency mistakes',
      items: [
        { bad: 'A switch on a status string in every method.', fix: 'Each new state touches every method. Use State classes.' },
        { bad: 'if (seat.status === "FREE") then save as HELD.', fix: 'Two requests both pass the check. Let one conditional UPDATE decide.' },
        { bad: 'Holding a seat lock until payment finishes.', fix: 'Hold with an expiry, release on timeout, confirm with a re-check.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In the State pattern, who changes the current state?', options: ['The caller', 'The state objects, via the context', 'A global switch', 'The database'], answer: 1, why: 'Each state decides the next one and calls setState.' },
      { q: 'An UPDATE … WHERE status = FREE returns 0 rows. This means…', options: ['A database error', 'Someone else got the seat first', 'The seat does not exist', 'Retry forever'], answer: 1, why: 'The condition failed: the seat is no longer free.' },
    ] },

    // ---------------- Session 24 ----------------
    { type: 'divider', n: 24, icon: 'LuMonitorSmartphone', topics: ['Where HTML is rendered', 'CSR, SSR, SSG and ISR', 'Core Web Vitals', 'Code splitting', 'Lab 12: refresh token rotation'] },
    {
      type: 'keyidea', icon: 'LuMonitorSmartphone',
      statement: 'Frontend system design starts with one question: when and where is each page’s HTML produced? In the browser at run time, on the server per request, or once at build time. The answer drives speed, SEO, server cost and how fresh the data is.',
      sub: 'Most real apps mix strategies: static marketing pages, server-rendered product pages, a client-rendered dashboard.',
    },
    {
      type: 'table', title: 'Four rendering strategies',
      head: ['Strategy', 'HTML made', 'Good for', 'Trade-off'],
      widths: [0.2, 0.24, 0.28, 0.28],
      rows: [
        ['CSR', 'In the browser by JS', 'Dashboards behind login', 'Blank until JS loads; weak SEO'],
        ['SSR', 'On the server, every request', 'Personalised or fast-changing pages', 'Server cost; slower TTFB'],
        ['SSG', 'Once, at build time', 'Docs, blogs, landing pages', 'Stale until the next build'],
        ['ISR', 'At build, then re-built in the background', 'Catalogues, news, listings', 'Briefly stale after a change'],
      ],
      note: 'SSR, SSG and ISR all send HTML first, then hydrate: React attaches event handlers in the browser.',
    },
    {
      type: 'code', title: 'The four strategies in Next.js (App Router)', lang: 'js', file: 'app/…/page.tsx',
      code: `// SSG: built once. generateStaticParams lists the pages.
export async function generateStaticParams() {
  return (await getDocs()).map(d => ({ slug: d.slug }));
}

// ISR: serve the cached page, rebuild at most every 60 s
export const revalidate = 60;

// SSR: fresh on every request
export default async function Orders() {
  const res = await fetch(\`\${API}/orders\`, { cache: 'no-store' });
  return <OrderTable orders={await res.json()} />;
}

// CSR: a client component fetches in the browser
'use client';                      // first line of its own file
export function LiveChart() {
  const { data } = useSWR('/api/metrics', fetcher);
  return data ? <Chart data={data} /> : <Skeleton />;
}`,
      codeW: 8.4,
      points: ['Server components by default.', 'revalidate turns SSG into ISR.', 'no-store forces SSR.'],
    },
    {
      type: 'stat', title: 'Core Web Vitals: the “good” thresholds',
      lead: 'Google measures real users at the 75th percentile of page loads.',
      stats: [
        { value: '≤ 2.5 s', label: 'LCP: largest content painted' },
        { value: '≤ 200 ms', label: 'INP: response to interactions' },
        { value: '≤ 0.1', label: 'CLS: unexpected layout shift' },
      ],
      note: 'LCP is loading, INP is responsiveness, CLS is visual stability. INP replaced FID in March 2024.',
    },
    {
      type: 'table', title: 'Fixing each vital',
      head: ['Vital', 'Common causes', 'Fixes'],
      widths: [0.12, 0.4, 0.48],
      rows: [
        ['LCP', 'Large hero image, render-blocking JS and CSS, slow server', 'Preload and size the hero image, SSR or SSG, CDN, compress'],
        ['INP', 'Long JavaScript tasks on the main thread, huge re-renders', 'Split long tasks, code-split, memoise, move work to a worker'],
        ['CLS', 'Images without size, late ads, web fonts swapping', 'Set width and height, reserve space, font-display: optional'],
      ],
      note: 'Measure first: Lighthouse in the lab, the web-vitals library in the field.',
    },
    {
      type: 'code', title: 'Code splitting and measuring vitals', lang: 'js', file: 'src/App.tsx, src/vitals.ts',
      code: `// load the heavy editor only when the route is visited
const Editor = lazy(() => import('./pages/Editor'));

<Suspense fallback={<Spinner />}>
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/editor" element={<Editor />} />
  </Routes>
</Suspense>

// Next.js: dynamic(() => import('./Map'), { ssr: false })

// vitals.ts: report real-user numbers to your API
import { onLCP, onINP, onCLS } from 'web-vitals';
const send = (m: Metric) => navigator.sendBeacon('/api/vitals',
  JSON.stringify({ name: m.name, value: m.value, id: m.id }));
onLCP(send); onINP(send); onCLS(send);`,
      points: ['Each lazy import is its own chunk.', 'Smaller first load: better LCP and INP.', 'sendBeacon survives page unload.'],
    },
    {
      type: 'mistakes', title: 'Frontend design mistakes',
      items: [
        { bad: 'CSR for public pages that must rank in search.', fix: 'Use SSG, ISR or SSR so crawlers and users get HTML at once.' },
        { bad: 'SSR for a page that is the same for everyone.', fix: 'Render it once with SSG or ISR and serve it from a CDN.' },
        { bad: 'Images with no width and height.', fix: 'The page jumps when they load: high CLS. Always reserve the space.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A product catalogue changes a few times an hour and must rank in search. Best fit?', options: ['CSR', 'ISR', 'SSR for every request', 'A static build per change'], answer: 1, why: 'HTML for SEO, cached, refreshed in the background.' },
      { q: 'Which vital measures responsiveness to clicks and key presses?', options: ['LCP', 'CLS', 'INP', 'TTFB'], answer: 2, why: 'Interaction to Next Paint.' },
    ] },
    {
      type: 'code', title: 'Lab 12: prove that reuse is blocked', lang: 'js', file: 'test/refresh.test.ts',
      code: `const refreshWith = (cookie: string) =>
  request(app).post('/auth/refresh').set('Cookie', cookie);

it('rotates, then blocks a replayed refresh token', async () => {
  const login = await request(app).post('/auth/login')
    .send({ email: 'kabir@example.com', password: 'S3cure!pass' });
  const first = login.headers['set-cookie'][0];

  const r1 = await refreshWith(first);      // legitimate use
  expect(r1.status).toBe(200);
  const second = r1.headers['set-cookie'][0];
  expect(second).not.toBe(first);           // rotated

  const replay = await refreshWith(first);  // attacker replays
  expect(replay.status).toBe(401);

  const r2 = await refreshWith(second);     // family revoked
  expect(r2.status).toBe(401);
  expect(audit.warn).toHaveBeenCalledWith('refresh reuse',
    expect.objectContaining({ user: expect.any(String) }));
});`,
      codeW: 8.4,
      points: ['Uses the week 11 refresh() design.', 'Replay revokes the whole family.', 'The audit log records the attack.'],
    },
    {
      type: 'lab', title: 'Lab 12: JWT login with refresh rotation', ref: 'T36 · Lab 12', time: '2 hours',
      goal: 'Build login, refresh and logout with short access tokens and rotating refresh tokens, then show that a replayed refresh token is detected and blocked.',
      steps: [
        'Login issues a 15-minute JWT and an httpOnly refresh cookie.',
        'Store hashed refresh tokens with a family id and used flag.',
        'Rotate on every refresh; reuse revokes the family.',
        'Write the replay test and a logout test; log reuse.',
      ],
      deliver: 'Auth service with passing tests, a short README of the token design and a log line from the replay test; trainer sign-off.',
      visual: { kind: 'terminal', title: 'npm test', lines: ['PASS test/login.test.ts', 'PASS test/refresh.test.ts', '  ✓ rotates on refresh', '  ✓ replay -> 401, family revoked', 'WARN refresh reuse user=u_81', 'Tests: 9 passed, 9 total'] },
    },
  ],
  recap: [
    'The State pattern gives each state a class; the context delegates and states pick the next state.',
    'Tic-Tac-Toe wins are found in O(1) with row, column and diagonal sums.',
    'Let one atomic, conditional UPDATE decide races; hold seats with an expiry and re-check on confirm.',
    'Optimistic locking with a version column suits rare conflicts; retry with backoff.',
    'Choose CSR, SSR, SSG or ISR per page; watch LCP, INP and CLS, and code-split heavy routes.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Add a Maintenance state to the vending machine.', 'Run Lighthouse on your capstone and note LCP and CLS.'] },
    { level: 'Core', items: ['Design a Snake and Ladder game: classes, turn loop and tests.', 'Write a cab assignment function that never double-assigns a driver.'] },
    { level: 'Stretch', items: ['BookMyShow end to end: hold, pay, confirm, release on timeout.', 'Convert one capstone page from CSR to ISR and compare LCP.'] },
  ],
  next: {
    cards: [
      { icon: 'LuRocket', k: 'Next week', t: 'Deployment and DevOps for the capstone, then LLM applications and retrieval-augmented generation.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 12 signed off; ST2 syllabus (lectures 21–35) complete.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Your app works on your laptop. List every step needed for it to run, reliably, on a server.' },
    ],
  },
};
