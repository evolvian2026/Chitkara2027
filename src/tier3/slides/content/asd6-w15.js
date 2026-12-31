// Advanced System Design, week 15: case studies on live-stream traffic spikes, flash-sale inventory races and waiting rooms, multi-tenant ingestion, and what large outages teach. Session 29.
const B = (id, x, y, w, h, t, tone) => ({ id, x, y, w, h, t, tone: tone || 'soft' });

module.exports = {
  weekTitle: 'Spikes, waiting rooms, tenants and outages',
  outcomes: [
    { icon: 'LuTv', t: 'Plan for predictable live-event spikes with pre-scaling, a CDN and graceful degradation.' },
    { icon: 'LuTicket', t: 'Stop flash-sale overselling with atomic reservations that expire.' },
    { icon: 'LuHourglass', t: 'Design a virtual waiting room that admits users at a rate the system can handle.' },
    { icon: 'LuUsers', t: 'Protect tenants from noisy neighbours in shared ingestion pipelines and AI job queues.' },
    { icon: 'LuShieldAlert', t: 'Explain blast radius using two public outages, and design cells and safeguards to limit it.' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'Week 14', t: 'Case studies', s: 'Timelines, rides, peak-hour orders.' },
    { icon: 'LuTriangleAlert', k: 'This week', t: 'Spikes and outages', s: 'Live sport, flash sales, tenants, outages.' },
    { icon: 'LuTrophy', k: 'Week 16', t: 'Capstone defence', s: 'Design review, mock interview, Lab 15.' },
    { icon: 'LuHourglass', k: 'Lab', t: 'Virtual waiting room', s: 'Admission rate, tokens, fairness.' },
  ],
  body: [
    // ---------------- Session 29 ----------------
    { type: 'divider', n: 29, icon: 'LuTriangleAlert', topics: ['Live sport: predictable spikes', 'Flash sales and inventory races', 'Virtual waiting rooms', 'Multi-tenant ingestion and AI queues', 'Outages and blast radius'] },
    {
      type: 'keyidea', icon: 'LuTrendingUp',
      statement: 'The hardest traffic is not steady growth but a cliff: millions of people arriving in the same minute because a match starts, a sale opens or tatkal booking begins. These spikes are usually known in advance, so the winning designs prepare before the spike instead of reacting during it.',
      sub: 'Answer to last week’s question: put a virtual waiting room in front, admit users at the rate the booking system can serve, and make every seat reservation atomic.',
    },
    {
      type: 'diagram', title: 'A live cricket match, minute by minute',
      visual: { kind: 'chart', type: 'line', title: 'Concurrent viewers in millions (illustrative)', xTitle: 'Time (IST)', data: [
        { name: 'Viewers', labels: ['19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30'], values: [4, 12, 18, 9, 21, 28, 35, 6] },
      ] },
      side: { head: 'Where it hurts', items: ['Toss: millions join in minutes.', 'Innings break: viewers leave…', '… then all return at once.', 'Last overs: the record peak.'] },
    },
    {
      type: 'keyidea', icon: 'LuTimer',
      statement: 'Autoscaling reacts to load that has already arrived. Metrics are collected every minute, a new instance takes minutes to boot, pull its image and warm its caches, and by then the spike has passed or the system has fallen over. Streaming services that serve tens of millions of viewers (publicly reported) scale up before the match, to a planned ladder.',
      sub: 'Autoscaling still helps for the unplanned part; it is the safety net, not the plan.',
    },
    {
      type: 'table', title: 'Why autoscaling is too slow for a cliff',
      head: ['Step', 'Typical time', 'What you can do'],
      widths: [0.3, 0.2, 0.5],
      rows: [
        ['Metric noticed and alarm fires', '1–3 min', 'Scale on requests per second, not CPU'],
        ['New VM or node boots', '1–4 min', 'Keep warm spare nodes; pre-scale'],
        ['Image pull and app start', '30 s – 2 min', 'Small images, pre-pulled on nodes'],
        ['Caches and connections warm up', '1–5 min', 'Warm caches before the event'],
        ['Spike from 4 M to 18 M users', '~5 min', 'Must already be served'],
      ],
      note: 'Times are illustrative and vary by platform. The point: the spike is faster than the reaction.',
    },
    {
      type: 'compare', title: 'React or prepare?', vs: true,
      cols: [
        { head: 'Reactive autoscaling', icon: 'LuActivity', tone: 'acc', items: ['Scales on observed load', 'Cheap when traffic is calm', 'Lags behind sudden cliffs', 'Good for daily curves'] },
        { head: 'Pre-scaling to a ladder', icon: 'LuCalendarClock', tone: 'good', items: ['Capacity set from the event schedule', 'Ladder: 5 M, 10 M, 20 M, 40 M users', 'Load-tested at each rung', 'Costs more for a few hours'] },
      ],
      verdict: 'For known events, pre-scale to the next rung above the forecast and keep autoscaling on for surprises.',
    },
    {
      type: 'diagram', title: 'Live video and the API take different paths',
      visual: { kind: 'boxes', nodes: [
        B('cam', 0, 0, 16, 22, 'Stadium feed', 'dark'),
        B('enc', 26, 0, 18, 22, 'Encoders', 'acc'),
        B('org', 54, 0, 16, 22, 'Origin', 'acc'),
        B('cdn', 80, 0, 20, 22, 'CDN edges', 'good'),
        B('app', 80, 76, 20, 22, 'Apps', 'dark'),
        B('api', 44, 76, 22, 22, 'APIs: home, score', 'acc'),
        B('cache', 10, 76, 22, 22, 'Caches', 'soft'),
      ], edges: [
        { a: 'cam', b: 'enc' }, { a: 'enc', b: 'org' }, { a: 'org', b: 'cdn' },
        { a: 'cdn', b: 'app' }, { a: 'app', b: 'api' }, { a: 'api', b: 'cache' },
      ] },
      side: { head: 'Two very different loads', items: ['Video: cached chunks served by CDN edges.', 'APIs: home page, scorecard, login.', 'APIs usually break first.', 'Cache API responses for seconds.'] },
    },
    {
      type: 'table', title: 'Graceful degradation: what to switch off first',
      head: ['Level', 'Switched off', 'Kept'],
      widths: [0.14, 0.46, 0.4],
      rows: [
        ['0', 'Nothing', 'Everything'],
        ['1', 'Personalised rows, recommendations', 'Video, scorecard, login'],
        ['2', 'Comments, watch-history sync, search', 'Video, scorecard, login'],
        ['3', 'New sign-ups, profile edits', 'Video and scorecard for existing users'],
      ],
      note: 'Decide the order before the event, with the product team. Under pressure nobody should be debating what matters most.',
    },
    {
      type: 'code', title: 'Degradation levels as feature flags', lang: 'js', file: 'degrade.ts',
      code: `// a feature stays on while its level is above the current one
const level: Record<string, number> = {
  personalisedRows: 1,      // first to go
  recommendations: 1,
  comments: 2,
  watchHistorySync: 2,
  signups: 3,
  scorecard: 4,             // never switched off
  videoPlayback: 4,
};

let current = 0;            // 0 = normal, 3 = survival mode

export const enabled = (f: string) => (level[f] ?? 0) > current;

// ops switch, also flipped by an SLO alarm
app.post('/admin/degrade', requireRole('sre'), (req, res) => {
  current = Number(req.body.level);
  log.warn({ level: current }, 'degrade level changed');
  res.json({ level: current });
});`,
      points: ['One switch, many features.', 'Unknown features turn off first.', 'Store current in shared config.'],
    },
    {
      type: 'keyidea', icon: 'LuTicket',
      statement: 'In a flash sale or a tatkal-style booking, demand is far larger than supply: millions of people want a few thousand seats. Two things must hold. The system must stay up while everyone tries at once, and it must never sell the same seat twice. Read-then-write code that checks “is a seat left?” and then decrements will oversell under concurrency.',
      sub: 'Correctness comes from atomic operations in the database; survival comes from controlling how many people reach it.',
    },
    {
      type: 'stat', title: 'The shape of a flash sale',
      lead: 'One popular train or one phone launch (illustrative):',
      stats: [
        { value: '10 million', label: 'people waiting at 10:00:00' },
        { value: '1,000', label: 'seats or units on sale' },
        { value: '10,000 : 1', label: 'demand to supply: most will not get one' },
      ],
    },
    {
      type: 'diagram', title: 'How the last seat gets sold twice',
      visual: { kind: 'seq', actors: ['Kavya', 'Booking API', 'Database', 'Rohan'], msgs: [
        { a: 0, b: 1, t: 'book' },
        { a: 1, b: 2, t: 'SELECT available → 1' },
        { a: 3, b: 1, t: 'book' },
        { a: 1, b: 2, t: 'SELECT available → 1' },
        { a: 1, b: 2, t: 'UPDATE available = 0 (Kavya)' },
        { a: 1, b: 2, t: 'UPDATE available = 0 (Rohan)' },
      ] },
      side: { head: 'Check-then-act race', items: ['Both reads see one seat.', 'Both writes succeed.', 'Two tickets, one seat.', 'Fix: make check and write one step.'] },
    },
    {
      type: 'compare', title: 'Two ways to reserve safely', vs: true,
      cols: [
        { head: 'Lock the row', icon: 'LuLock', tone: 'acc', items: ['SELECT … FOR UPDATE, then update', 'Simple to reason about', 'Requests queue on one hot row', 'Slow under huge contention'] },
        { head: 'Conditional update', icon: 'LuZap', tone: 'good', items: ['UPDATE … WHERE available > 0', 'One statement, no long lock', 'Zero rows changed = sold out', 'Or an atomic DECR in Redis'] },
      ],
      verdict: 'Use a conditional update plus a time-limited hold. Split hot inventory into buckets (per coach or block) to spread the contention.',
    },
    {
      type: 'code', title: 'An atomic seat hold that expires', lang: 'js', file: 'hold.ts',
      code: `// reserve one seat atomically; never oversell
export async function holdSeat(trainId: string, user: string) {
  return db.tx(async (t) => {
    const { rows } = await t.query(
      \`UPDATE inventory SET available = available - 1
        WHERE train_id = $1 AND available > 0
        RETURNING available\`, [trainId]);
    if (rows.length === 0) return { ok: false };   // sold out

    // the hold lapses if payment is not done in 10 minutes
    await t.query(
      \`INSERT INTO holds (train_id, user_id, expires_at)
       VALUES ($1, $2, now() + interval '10 minutes')\`,
      [trainId, user]);
    return { ok: true, left: rows[0].available };
  });
}
// sweeper job: for each expired hold, available = available + 1`,
      points: ['WHERE available > 0 is the guard.', 'Both statements in one transaction.', 'Unpaid holds return to stock.'],
    },
    {
      type: 'keyidea', icon: 'LuHourglass',
      statement: 'A virtual waiting room sits in front of the booking site, usually at the CDN edge. Everyone who arrives gets a place in a queue and a page that shows their position. The waiting room admits users at a fixed rate the backend has been load-tested for, and gives each admitted user a signed, short-lived pass that the booking site checks on every request.',
      sub: 'Nobody is turned away; they wait in a cheap, static place instead of crushing the expensive dynamic one.',
    },
    {
      type: 'diagram', title: 'Waiting room flow',
      visual: { kind: 'boxes', nodes: [
        B('u', 0, 38, 14, 24, 'Users', 'dark'),
        B('edge', 22, 38, 18, 24, 'CDN edge check', 'acc'),
        B('wr', 50, 0, 22, 24, 'Waiting room page', 'warn'),
        B('q', 84, 0, 16, 24, 'Queue (Redis)', 'soft'),
        B('site', 50, 76, 22, 24, 'Booking site', 'good'),
        B('db', 84, 76, 16, 24, 'Inventory DB', 'soft'),
      ], edges: [
        { a: 'u', b: 'edge' }, { a: 'edge', b: 'wr', t: 'no pass' }, { a: 'wr', b: 'q' },
        { a: 'edge', b: 'site', t: 'valid pass' }, { a: 'site', b: 'db' },
      ] },
      side: { head: 'The rules', items: ['No pass: go to the waiting page.', 'Page polls for its turn.', 'Admitted: signed pass, 15 min.', 'Site rejects missing or expired passes.'] },
    },
    {
      type: 'code', title: 'Join, poll and admit', lang: 'js', file: 'waiting-room.ts',
      code: `const RATE = 2000;   // users admitted per second (load-tested)
app.post('/queue/join', async (req, res) => {
  const ticket = randomUUID();
  await redis.zadd('queue', Date.now(), ticket); // FIFO
  res.cookie('ticket', ticket, { httpOnly: true });
  res.json({ ticket });
});

app.get('/queue/poll', async (req, res) => {
  const pos = await redis.zrank('queue', req.cookies.ticket);
  if (pos === null) return res.status(400).end();
  // admitted counter refilled every second by a timer
  if (pos < RATE && (await redis.decr('admit')) >= 0) {
    const ticket = req.cookies.ticket;
    await redis.zrem('queue', ticket);
    const exp = Date.now() + 15 * 60_000;     // 15 minutes
    const pass = sign({ ticket, exp });
    return res.json({ admitted: true, pass });
  }
  res.json({ admitted: false, position: pos + 1,
             waitSec: Math.ceil(pos / RATE) });
});`,
      codeW: 8.4,
      points: ['Sorted set = queue with ranks.', 'Shared counter caps admissions.', 'Pass is signed and expires.'],
    },
    {
      type: 'table', title: 'Waiting room design choices',
      head: ['Choice', 'Options', 'Our pick'],
      widths: [0.22, 0.44, 0.34],
      rows: [
        ['Order before opening', 'Arrival time, or random draw for everyone early', 'Random for early birds, then FIFO'],
        ['Admission rate', 'Fixed, or adjusted by backend latency', 'Fixed, tuned by load tests'],
        ['Pass lifetime', '5–30 minutes', '15 minutes, one per account'],
        ['Polling', 'Every 1–30 s, with jitter', '10–20 s, jittered'],
        ['Bots', 'CAPTCHA, account limits, device checks', 'CAPTCHA at join, 1 pass per user'],
      ],
      note: 'A random draw for everyone already waiting at opening time stops a millisecond race that rewards bots and fast connections.',
    },
    {
      type: 'keyidea', icon: 'LuUsers',
      statement: 'A multi-tenant platform serves many customers on shared infrastructure: an analytics service ingesting events from thousands of companies, or a gen-AI service running image jobs for millions of users. The classic failure is the noisy neighbour: one tenant’s burst fills the shared queue and every other tenant slows down, even though they did nothing different.',
      sub: 'Fairness and isolation have to be designed in: quotas at the door, partitioning inside, and fair scheduling at the workers.',
    },
    {
      type: 'diagram', title: 'Multi-tenant event ingestion',
      visual: { kind: 'boxes', nodes: [
        B('t1', 0, 0, 16, 20, 'Tenant A', 'acc'),
        B('t2', 0, 40, 16, 20, 'Tenant B', 'acc'),
        B('t3', 0, 80, 16, 20, 'Tenant C (huge)', 'warn'),
        B('gw', 28, 36, 18, 28, 'Gateway: auth, quota', 'dark'),
        B('k', 58, 36, 18, 28, 'Stream partitioned by tenant', 'soft'),
        B('w', 86, 36, 14, 28, 'Workers', 'good'),
      ], edges: [
        { a: 't1', b: 'gw' }, { a: 't2', b: 'gw' }, { a: 't3', b: 'gw' }, { a: 'gw', b: 'k' }, { a: 'k', b: 'w' },
      ] },
      side: { head: 'Isolation at each stage', items: ['Gateway: per-tenant rate limit (429).', 'Stream: key by tenant ID.', 'Workers: fair share per tenant.', 'Huge tenants: their own cell.'] },
    },
    {
      type: 'table', title: 'Tools against noisy neighbours',
      head: ['Technique', 'Where', 'Effect'],
      widths: [0.3, 0.2, 0.5],
      rows: [
        ['Per-tenant quotas and rate limits', 'Gateway', 'A burst is rejected early with 429, not queued'],
        ['Partition by tenant key', 'Stream', 'One tenant’s backlog stays in its partitions'],
        ['Weighted fair queuing', 'Workers', 'Each tenant gets its share, weighted by plan'],
        ['Separate pools or cells', 'Everywhere', 'The largest tenants cannot touch the rest'],
        ['Per-tenant metrics', 'Monitoring', 'You can see who is causing the load'],
      ],
      note: 'Gen-AI job queues add a twist: jobs are slow and use scarce GPUs, so fair scheduling matters even more than raw throughput.',
    },
    {
      type: 'code', title: 'Fair scheduling for gen-AI jobs', lang: 'js', file: 'fair-scheduler.ts',
      code: `type Job = { id: string; tenant: string; prompt: string };
const queues = new Map<string, Job[]>();    // tenant -> FIFO
const weight = { enterprise: 3, pro: 2, free: 1 } as const;
const planOf = (t: string) => plans.get(t) ?? 'free';

// weighted round-robin: each tenant gets turns by plan
export function* schedule(): Generator<Job> {
  while (true) {
    let gave = false;
    for (const [tenant, q] of queues) {
      const n = weight[planOf(tenant)];      // jobs per turn
      for (let i = 0; i < n && q.length > 0; i++) {
        gave = true;
        yield q.shift()!;
      }
    }
    if (!gave) return;                       // all queues empty
  }
}
// GPU worker: for (const job of schedule()) await run(job);`,
      points: ['One queue per tenant.', 'A flood only fills its own queue.', 'Weights reflect the plan.'],
    },
    {
      type: 'compare', title: 'One shared pool or many cells?', vs: true,
      cols: [
        { head: 'Shared pool', icon: 'LuServer', tone: 'acc', items: ['Best utilisation and cost', 'Simple to operate', 'One bad deploy hits everyone', 'Noisy neighbours need careful limits'] },
        { head: 'Cells', icon: 'LuLayoutGrid', tone: 'good', items: ['Full copies of the stack per tenant group', 'A failure hits one cell only', 'Deploy cell by cell', 'More copies to run and pay for'] },
      ],
      verdict: 'Start shared with strong quotas; move the largest or most sensitive tenants into their own cells as you grow.',
    },
    {
      type: 'keyidea', icon: 'LuShieldAlert',
      statement: 'Blast radius is how much breaks when one thing goes wrong. Big outages are rarely caused by a single exotic failure; usually an ordinary action, such as a routine command, triggers a much wider failure than anyone expected, because hidden dependencies connect everything. Good design keeps each failure small.',
      sub: 'Ask of every component: if this fails, or if someone runs the wrong command on it, what else stops working?',
    },
    {
      type: 'table', title: 'Two public outages and their lessons',
      head: ['', 'AWS S3, us-east-1 (Feb 2017)', 'Facebook (Oct 2021)'],
      widths: [0.18, 0.41, 0.41],
      rows: [
        ['Trigger', 'A mistyped command during debugging removed more servers than intended', 'A maintenance command cut the backbone between data centres'],
        ['Why so wide', 'Core S3 subsystems needed a slow full restart; many services depended on S3', 'DNS servers withdrew their routes; internal tools went down too'],
        ['Duration', 'About four hours', 'About six hours'],
        ['Lesson', 'Limit how much one command can remove; keep the status page independent', 'Keep out-of-band access; safety systems must not lock you out'],
      ],
      note: 'Summarised from the companies’ public post-incident reports. Reading real postmortems is one of the best ways to learn system design.',
    },
    {
      type: 'diagram', title: 'Cells keep failures small',
      visual: { kind: 'boxes', nodes: [
        B('r', 36, 0, 28, 22, 'Thin cell router', 'dark'),
        B('c1', 0, 70, 28, 28, 'Cell 1: tenants A–H', 'good'),
        B('c2', 36, 70, 28, 28, 'Cell 2: tenants I–P', 'bad'),
        B('c3', 72, 70, 28, 28, 'Cell 3: tenants Q–Z', 'good'),
      ], edges: [
        { a: 'r', b: 'c1' }, { a: 'r', b: 'c2', tone: 'bad' }, { a: 'r', b: 'c3' },
      ] },
      side: { head: 'When cell 2 fails', items: ['Only a third of tenants affected.', 'Deploys go cell by cell.', 'The router stays very simple.', 'Same idea as availability zones.'] },
    },
    {
      type: 'steps', title: 'Habits that shrink the blast radius',
      steps: [
        { icon: 'LuWrench', head: 'Safe tools', text: 'Commands cap how much they change and ask before going wide.' },
        { icon: 'LuLayers', head: 'Staged rollout', text: 'One cell or zone first, watch, then the rest.' },
        { icon: 'LuKeyRound', head: 'Out-of-band', text: 'Admin access and status page that do not depend on prod.' },
        { icon: 'LuFlame', head: 'Practise', text: 'Game days and chaos tests find hidden dependencies early.' },
      ],
    },
    {
      type: 'mistakes', title: 'Design mistakes in this week’s cases',
      items: [
        { bad: 'Relying on autoscaling for a spike you know is coming at 10:00.', fix: 'It reacts in minutes. Pre-scale and load-test the ladder.' },
        { bad: 'Checking stock in one query and decrementing in another.', fix: 'Races oversell. Use one conditional update or atomic DECR.' },
        { bad: 'One shared queue for every tenant.', fix: 'One flood delays everyone. Quotas, per-tenant queues, fair share.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why pre-scale before a big match instead of relying on autoscaling?', options: ['Autoscaling costs more', 'New capacity takes minutes; the spike takes seconds', 'CDNs cannot autoscale', 'Video needs no servers'], answer: 1, why: 'By the time autoscaling reacts, the cliff has already hit.' },
      { q: 'Which statement prevents selling the last seat twice?', options: ['SELECT available', 'UPDATE … SET available = available − 1 WHERE available > 0', 'A bigger cache', 'Retrying payment'], answer: 1, why: 'The check and the change happen in one atomic statement.' },
    ] },
    { type: 'quiz', questions: [
      { q: 'One tenant’s burst slows every other tenant’s ingestion. What is this, and a first fix?', options: ['Split brain; add replicas', 'Noisy neighbour; per-tenant quotas and queues', 'Cache stampede; add TTLs', 'Deadlock; add locks'], answer: 1, why: 'Isolate tenants at the gateway and in the queues.' },
      { q: 'In the 2021 Facebook outage, why was recovery slow?', options: ['No backups existed', 'Internal tools and access depended on the same network that was down', 'The database was deleted', 'Too few engineers'], answer: 1, why: 'Out-of-band access is a key lesson from that postmortem.' },
    ] },
    {
      type: 'table', title: 'How the waiting room design is marked',
      head: ['Part', 'Marks', 'What we look for'],
      widths: [0.28, 0.12, 0.6],
      rows: [
        ['Capacity numbers', '2', 'Admission rate derived from a load-test figure, with arithmetic shown'],
        ['Architecture diagram', '3', 'Edge check, queue, pass signing, booking site, inventory DB'],
        ['Correctness', '2', 'Atomic holds, expiry and the sweeper; no overselling'],
        ['Fairness and abuse', '2', 'Opening-time draw, one pass per user, bot controls'],
        ['Failure modes', '1', 'Queue store down, pass key leaked, backend slower than planned'],
      ],
      note: 'Total 10. A clear diagram with honest numbers beats a long list of technologies.',
    },
    {
      type: 'lab', title: 'Lab: design a virtual waiting room', ref: 'T43–44', time: '75 minutes',
      goal: 'Design a waiting room for a booking site that serves 2,000 checkouts per second, facing 10 million users at 10:00, without overselling or turning anyone away.',
      steps: [
        'Estimate the wait for the last person in the queue.',
        'Draw edge check, queue, pass and booking flow.',
        'Specify the atomic hold, expiry and the sweeper.',
        'List three failure modes and your response to each.',
      ],
      deliver: 'One-page design (diagram plus numbers) in your team repo; two teams present and the panel picks one failure to probe.',
      visual: { kind: 'terminal', title: 'estimate', lines: ['users      10,000,000', 'admit/s         2,000', 'last wait  5,000 s', '         ≈ 83 minutes', 'seats sold out long before'] },
    },
  ],
  recap: [
    'Known spikes need preparation: pre-scale to a tested ladder, cache at the edge and degrade features in a planned order.',
    'Flash sales oversell with check-then-act code; one conditional update plus an expiring hold keeps stock correct.',
    'A virtual waiting room queues users cheaply at the edge and admits them with signed, short-lived passes.',
    'Multi-tenant systems need quotas, per-tenant partitions and fair scheduling so one tenant cannot slow the rest.',
    'Outages spread through hidden dependencies; cells, staged rollouts, safe tools and out-of-band access limit the blast radius.',
  ],
  practice: [
    { level: 'Warm-up', items: ['10 million viewers poll the scorecard every 30 s. How many requests per second?', 'List the degradation order you would choose for a food-delivery app at peak.'] },
    { level: 'Core', items: ['Implement holdSeat and the sweeper; hammer it with 1,000 parallel requests for 10 seats.', 'Add per-tenant rate limits to an ingestion API and show a 429 for a flooding tenant.'] },
    { level: 'Stretch', items: ['Read one public postmortem and write its blast radius and three lessons.', 'Extend the waiting room to two regions without admitting the same user twice.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTrophy', k: 'Next week', t: 'Capstone design review against the rubric, a mock HLD/LLD interview, then the Lab 15 capstone defence with a load test and an injected failure.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Waiting room design submitted; capstone load test and dashboard ready for review.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'During your defence the panel kills your database primary. What happens, step by step, and what will your dashboard show?' },
    ],
  },
};
