// Advanced System Design, week 10: queues, streams, microservices and resilience. Sessions 19–20.
module.exports = {
  weekTitle: 'Queues, microservices and resilience',
  outcomes: [
    { icon: 'LuInbox', t: 'Tell a work queue from a log-based stream such as Kafka, and choose the right one.' },
    { icon: 'LuRepeat', t: 'Design retries with backoff, a dead-letter queue and idempotent consumers for at-least-once delivery.' },
    { icon: 'LuBoxes', t: 'Argue when to split a monolith, and explain service discovery and an API gateway.' },
    { icon: 'LuShieldAlert', t: 'Apply timeouts, retries with jitter, circuit breakers and bulkheads to a failing dependency.' },
    { icon: 'LuFlaskConical', t: 'Build a Redis-backed token bucket in lab 10 and show the 429s under a 1,000 rps burst.' },
  ],
  roadmap: [
    { icon: 'LuRadio', k: 'Week 9', t: 'API styles, limits, real-time', s: 'gRPC, GraphQL, token bucket, WebSockets.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Queues and resilience', s: 'Kafka, DLQs, microservices, circuit breakers.' },
    { icon: 'LuLock', k: 'Week 11', t: 'Auth and machine coding', s: 'Sessions, OAuth, web security, LLD method.' },
    { icon: 'LuFlaskConical', k: 'Lab 10', t: 'Distributed rate limit', s: 'Redis token bucket, burst test, 429s.' },
  ],
  body: [
    // ---------------- Session 19 ----------------
    { type: 'divider', n: 19, icon: 'LuInbox', topics: ['Why put a queue in the middle', 'Queues vs streams (Kafka)', 'Retries, backoff and dead letters', 'Idempotent consumers', 'Monolith or microservices?'] },
    {
      type: 'keyidea', icon: 'LuInbox',
      statement: 'A queue lets one service hand work to another without waiting for it. The sender stays fast, the worker goes at its own pace, and a slow or crashed worker no longer takes the sender down with it.',
      sub: 'You trade an immediate answer for resilience and smoothing of traffic spikes. The user sees “Order placed”, and the email arrives a few seconds later.',
    },
    {
      type: 'diagram', title: 'Synchronous chain or queue?',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 0, w: 20, h: 24, t: 'Checkout', tone: 'acc' },
        { id: 'b', x: 27, y: 0, w: 20, h: 24, t: 'Payment' },
        { id: 'c', x: 54, y: 0, w: 20, h: 24, t: 'Email', s: 'slow today', tone: 'bad' },
        { id: 'n1', x: 80, y: 0, w: 20, h: 24, t: '6 s response', tone: 'bad' },
        { id: 'd', x: 0, y: 58, w: 20, h: 24, t: 'Checkout', tone: 'acc' },
        { id: 'q', x: 27, y: 58, w: 20, h: 24, t: 'Queue', s: 'order.placed', tone: 'warn' },
        { id: 'e', x: 54, y: 58, w: 20, h: 24, t: 'Email worker', s: 'catches up later' },
        { id: 'n2', x: 80, y: 58, w: 20, h: 24, t: '120 ms response', tone: 'good' },
      ], edges: [{ a: 'a', b: 'b' }, { a: 'b', b: 'c' }, { a: 'c', b: 'n1', dash: true }, { a: 'd', b: 'q' }, { a: 'q', b: 'e' }, { a: 'e', b: 'n2', dash: true }] },
      side: { head: 'What the queue buys', items: ['Load levelling: absorb spikes.', 'Isolation: email can be down.', 'Scale workers on their own.', 'Cost: eventual, not instant.'] },
    },
    {
      type: 'compare', title: 'Work queue or log-based stream?', vs: true,
      cols: [
        { head: 'Queue (SQS, RabbitMQ)', icon: 'LuInbox', tone: 'sky', items: ['Each message goes to one worker', 'Deleted once acknowledged', 'Great for jobs: emails, thumbnails', 'Per-message retry and DLQ built in'] },
        { head: 'Stream (Kafka, Kinesis)', icon: 'LuScrollText', tone: 'good', items: ['Append-only log, kept for days', 'Many consumer groups read it all', 'Order kept within a partition', 'Replay history: rebuild a view'] },
      ],
      verdict: 'Use a queue for tasks to be done once. Use a stream when several systems react to the same events, or you need replay.',
    },
    {
      type: 'diagram', title: 'Kafka in one picture',
      visual: { kind: 'boxes', nodes: [
        { id: 'p', x: 0, y: 34, w: 18, h: 28, t: 'Order service', s: 'producer, key = orderId', tone: 'acc' },
        { id: 't0', x: 28, y: 0, w: 32, h: 22, t: 'orders · partition 0', s: 'offsets 0 1 2 3 …' },
        { id: 't1', x: 28, y: 37, w: 32, h: 22, t: 'orders · partition 1', s: 'offsets 0 1 2 …' },
        { id: 't2', x: 28, y: 74, w: 32, h: 22, t: 'orders · partition 2', s: 'offsets 0 1 …' },
        { id: 'g1', x: 72, y: 10, w: 28, h: 28, t: 'Billing group', s: 'its own offsets', tone: 'good' },
        { id: 'g2', x: 72, y: 58, w: 28, h: 28, t: 'Analytics group', s: 'its own offsets', tone: 'sky' },
      ], edges: [{ a: 'p', b: 't0' }, { a: 'p', b: 't1' }, { a: 'p', b: 't2' }, { a: 't1', b: 'g1' }, { a: 't1', b: 'g2' }] },
      side: { head: 'Key facts', items: ['Same key → same partition → in order.', 'Within a group, one consumer per partition.', 'Each group tracks its own offset.', 'Partitions cap a group’s parallelism.'] },
    },
    {
      type: 'table', title: 'Delivery guarantees',
      head: ['Guarantee', 'How it happens', 'Risk', 'Use when'],
      widths: [0.18, 0.32, 0.24, 0.26],
      rows: [
        ['At most once', 'Ack before processing', 'Lost messages', 'Metrics you can afford to drop'],
        ['At least once', 'Ack after processing; retry on failure', 'Duplicates', 'Almost everything (the default)'],
        ['Exactly once', 'At least once + idempotent or transactional consumer', 'Complexity', 'Payments, ledgers, counters'],
      ],
      note: 'In practice “exactly once” means at-least-once delivery with processing that is safe to repeat.',
    },
    {
      type: 'code', title: 'An idempotent consumer', lang: 'js', file: 'workers/charge.ts',
      code: `// at-least-once: the same message can arrive twice
async function handle(msg: OrderPlaced) {
  await db.tx(async (t) => {
    // unique index on processed_messages(message_id)
    const fresh = await t.oneOrNone(
      \`INSERT INTO processed_messages (message_id)
       VALUES ($1) ON CONFLICT DO NOTHING RETURNING 1\`,
      [msg.id]);
    if (!fresh) return;                  // seen before: skip

    await t.none(
      "UPDATE orders SET status = 'charged' WHERE id = $1",
      [msg.orderId]);
    await payments.charge(msg.orderId, msg.amount,
      { idempotencyKey: msg.id });       // provider dedupes too
  });
}`,
      points: ['Record the message ID in the same transaction.', 'A duplicate becomes a no-op.', 'Pass the ID as the provider’s idempotency key.'],
    },
    {
      type: 'diagram', title: 'Retries with backoff, then the dead-letter queue',
      visual: { kind: 'flow', steps: [
        { t: 'Consume', s: 'process message' },
        { t: 'Fails', s: 'timeout or 5xx' },
        { t: 'Retry', s: 'wait 1 s, 2 s, 4 s, 8 s + jitter' },
        { t: 'Still failing', s: 'after 5 attempts' },
        { t: 'DLQ', s: 'park it; alert; fix and replay' },
      ] },
      side: { head: 'Why a DLQ', items: ['One bad message must not block the rest.', 'Poison messages fail every time.', 'Keep the error and attempt count.', 'Replay once the bug is fixed.'] },
    },
    {
      type: 'diagram', title: 'Draw it: an order flow with a queue and a DLQ',
      visual: { kind: 'boxes', nodes: [
        { id: 'api', x: 0, y: 36, w: 16, h: 26, t: 'Order API', tone: 'acc' },
        { id: 'db', x: 0, y: 76, w: 16, h: 22, t: 'Orders DB', s: '+ outbox' },
        { id: 'ex', x: 24, y: 36, w: 18, h: 26, t: 'order.placed', s: 'topic / exchange', tone: 'warn' },
        { id: 'q1', x: 50, y: 0, w: 22, h: 24, t: 'payment queue' },
        { id: 'q2', x: 50, y: 38, w: 22, h: 24, t: 'email queue' },
        { id: 'q3', x: 50, y: 76, w: 22, h: 22, t: 'inventory queue' },
        { id: 'dlq', x: 80, y: 0, w: 20, h: 24, t: 'payment DLQ', s: 'after 5 tries', tone: 'bad' },
        { id: 'w', x: 80, y: 38, w: 20, h: 24, t: 'Workers', s: 'idempotent', tone: 'good' },
      ], edges: [{ a: 'api', b: 'ex' }, { a: 'api', b: 'db', dash: true }, { a: 'ex', b: 'q1' }, { a: 'ex', b: 'q2' }, { a: 'ex', b: 'q3' }, { a: 'q1', b: 'dlq', dash: true }, { a: 'q2', b: 'w' }] },
      side: { head: 'Talking points', items: ['Pub/sub: one event, three queues.', 'Outbox: save order and event together.', 'Each queue retries on its own.', 'DLQ depth is an alert metric.'] },
    },
    {
      type: 'compare', title: 'Monolith or microservices?', vs: true,
      cols: [
        { head: 'Modular monolith', icon: 'LuBox', tone: 'good', items: ['One deploy, one database', 'Function calls: fast, no network errors', 'Easy local dev and debugging', 'Right for small teams and new products'] },
        { head: 'Microservices', icon: 'LuBoxes', tone: 'warn', items: ['Teams deploy independently', 'Scale hot parts separately', 'Network failures, tracing, versioning', 'Pays off with many teams and clear domains'] },
      ],
      verdict: 'Do not split for fashion. Split when team or scaling pain is real, along domain lines, and keep each service’s data private.',
    },
    {
      type: 'diagram', title: 'Gateway and service discovery',
      visual: { kind: 'boxes', nodes: [
        { id: 'c', x: 0, y: 36, w: 16, h: 26, t: 'Clients', s: 'web, mobile', tone: 'sky' },
        { id: 'g', x: 24, y: 30, w: 22, h: 38, t: 'API gateway', s: 'auth, rate limit, routing, TLS', tone: 'acc' },
        { id: 'r', x: 24, y: 80, w: 22, h: 18, t: 'Registry', s: 'Consul / k8s DNS', tone: 'warn' },
        { id: 'o', x: 58, y: 0, w: 20, h: 24, t: 'orders', s: '3 instances' },
        { id: 'u', x: 58, y: 37, w: 20, h: 24, t: 'users', s: '2 instances' },
        { id: 'p', x: 58, y: 74, w: 20, h: 24, t: 'payments', s: '2 instances' },
        { id: 'db', x: 86, y: 0, w: 14, h: 24, t: 'DB', s: 'private' },
      ], edges: [{ a: 'c', b: 'g' }, { a: 'g', b: 'o' }, { a: 'g', b: 'u' }, { a: 'g', b: 'p' }, { a: 'g', b: 'r', dash: true }, { a: 'o', b: 'db' }] },
      side: { head: 'Who does what', items: ['Gateway: one front door for clients.', 'Registry: which instances are alive.', 'Health checks remove dead ones.', 'Each service owns its own data.'] },
    },
    { type: 'quiz', questions: [
      { q: 'A queue delivers a message twice. What makes that safe?', options: ['A faster worker', 'An idempotent consumer', 'A bigger queue', 'At-most-once delivery'], answer: 1, why: 'Processing it again must have no extra effect.' },
      { q: 'Billing and analytics both need every order event. Which fits best?', options: ['One work queue', 'A log-based stream with two consumer groups', 'A cron job', 'Direct HTTP calls'], answer: 1, why: 'Each group reads the full log at its own pace.' },
    ] },

    // ---------------- Session 20 ----------------
    { type: 'divider', n: 20, icon: 'LuShieldAlert', topics: ['How failures cascade', 'Timeouts and retries with jitter', 'Circuit breakers', 'Bulkheads', 'Lab 10: Redis token bucket'] },
    {
      type: 'keyidea', icon: 'LuShieldAlert',
      statement: 'In a distributed system something is always failing. The danger is not one slow service but every caller waiting on it, running out of threads, and failing too. Resilience patterns stop one failure from spreading.',
      sub: 'Four patterns cover most cases: timeouts, careful retries, circuit breakers and bulkheads.',
    },
    {
      type: 'diagram', title: 'A cascading failure',
      visual: { kind: 'seq', actors: ['Users', 'Checkout', 'Inventory', 'Database'], msgs: [
        { a: 0, b: 1, t: 'place order' },
        { a: 1, b: 2, t: 'reserve stock' },
        { a: 2, b: 3, t: 'slow query' },
        { a: 3, b: 2, t: '30 s later…', dash: true },
        { a: 1, b: 1, t: 'all threads waiting' },
        { a: 1, b: 0, t: '503 for everyone', dash: true },
      ] },
      side: { head: 'What went wrong', items: ['No timeout on the call.', 'Retries piled on more load.', 'Checkout shared one pool for all calls.', 'Nobody failed fast.'] },
    },
    {
      type: 'table', title: 'Timeouts and retries done right',
      head: ['Rule', 'Why', 'Example'],
      widths: [0.32, 0.38, 0.3],
      rows: [
        ['Every network call has a timeout', 'Default is often “forever”', '300 ms for a cache, 2 s for a payment'],
        ['Retry only safe calls', 'Retrying a non-idempotent POST double-charges', 'GET, or POST with an idempotency key'],
        ['Exponential backoff', 'Gives the dependency room to recover', '100, 200, 400, 800 ms'],
        ['Add jitter', 'Stops thousands of clients retrying in sync', 'sleep = random(0, backoff)'],
        ['Cap attempts and total time', 'Retries multiply load at every layer', '3 attempts; 5 s budget'],
      ],
      note: 'Three layers that each retry 3 times turn one failing request into 27 calls at the bottom.',
    },
    {
      type: 'code', title: 'Retry with exponential backoff and full jitter', lang: 'js', file: 'lib/retry.ts',
      code: `export async function retry<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  { attempts = 3, base = 100, cap = 2000, timeout = 1000 } = {},
): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await fn(AbortSignal.timeout(timeout));  // per try
    } catch (err) {
      if (i + 1 >= attempts || !isRetryable(err)) throw err;
      const backoff = Math.min(cap, base * 2 ** i);
      const wait = Math.random() * backoff;  // full jitter
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

const isRetryable = (e: any) =>
  e.name === "TimeoutError" || [502, 503, 504].includes(e.status);

// usage
const stock = await retry((s) => inventory.get(sku, { signal: s }));`,
      codeW: 8.4,
      points: ['Timeout on every attempt.', '4xx errors are not retried.', 'Full jitter spreads clients out.'],
    },
    {
      type: 'diagram', title: 'Circuit breaker states',
      visual: { kind: 'boxes', nodes: [
        { id: 'c', x: 0, y: 30, w: 26, h: 36, t: 'Closed', s: 'calls pass; count failures', tone: 'good' },
        { id: 'o', x: 74, y: 30, w: 26, h: 36, t: 'Open', s: 'fail fast; no calls sent', tone: 'bad' },
        { id: 'h', x: 37, y: 0, w: 26, h: 24, t: 'Half-open', s: 'let a few trial calls through', tone: 'warn' },
        { id: 'n1', x: 34, y: 76, w: 32, h: 20, t: 'failure rate > 50% in 10 s', tone: 'bad' },
      ], edges: [{ a: 'c', b: 'n1' }, { a: 'n1', b: 'o' }, { a: 'o', b: 'h', t: 'after 30 s' }, { a: 'h', b: 'c', t: 'trials pass' }] },
      side: { head: 'Why it helps', items: ['Callers get an answer in 1 ms, not 30 s.', 'The sick service gets time to recover.', 'Trials fail → back to open.', 'Pair it with a fallback.'] },
    },
    {
      type: 'code', title: 'A small circuit breaker', lang: 'js', file: 'lib/breaker.ts',
      code: `export class Breaker {
  private state: "closed" | "open" | "half-open" = "closed";
  private failures = 0; private since = 0;     // since = opened at
  constructor(private limit = 5, private coolMs = 30_000) {}
  async call<T>(fn: () => Promise<T>, fallback: () => T) {
    if (this.state === "open") {
      if (Date.now() - this.since < this.coolMs) return fallback();
      this.state = "half-open";                // allow a trial
    }
    try {
      const out = await fn();
      this.state = "closed"; this.failures = 0; // healthy again
      return out;
    } catch {
      this.failures++;
      const trip = this.state === "half-open"
                || this.failures >= this.limit;
      if (trip) { this.state = "open"; this.since = Date.now(); }
      return fallback();
    }
  }
}`,
      codeW: 8.4,
      points: ['Counts consecutive failures for simplicity.', 'Real libraries use rolling error rates.', 'Fallback: cached data or a friendly default.'],
    },
    {
      type: 'diagram', title: 'Bulkheads: separate pools',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 0, w: 44, h: 40, t: 'One shared pool (100)', s: 'slow recommendations use all 100', tone: 'bad' },
        { id: 'a2', x: 0, y: 56, w: 44, h: 40, t: 'Result', s: 'checkout also stuck', tone: 'bad' },
        { id: 'b', x: 56, y: 0, w: 44, h: 40, t: 'Pools: checkout 60, recs 20, search 20', s: 'recs can only block its own 20', tone: 'good' },
        { id: 'b2', x: 56, y: 56, w: 44, h: 40, t: 'Result', s: 'checkout keeps working', tone: 'good' },
      ], edges: [{ a: 'a', b: 'a2' }, { a: 'b', b: 'b2' }] },
      side: { head: 'Bulkhead options', items: ['Separate connection pools.', 'A concurrency limit per dependency.', 'Separate worker queues.', 'Separate deployments for critical paths.'] },
    },
    {
      type: 'table', title: 'Which pattern for which symptom?',
      head: ['Symptom', 'Pattern', 'Effect'],
      widths: [0.38, 0.24, 0.38],
      rows: [
        ['Requests hang for 30 s', 'Timeout', 'Fail in a known, short time'],
        ['Brief blips: one 503 in a hundred', 'Retry + jitter', 'Hides transient errors'],
        ['A dependency is down for minutes', 'Circuit breaker', 'Fail fast and let it recover'],
        ['One slow feature drags down all others', 'Bulkhead', 'Contain the damage'],
        ['Clients flood you during recovery', 'Rate limit', 'Shed load with 429 and Retry-After'],
      ],
    },
    {
      type: 'code', title: 'Lab 10: a token bucket in Redis (Lua)', lang: 'js', file: 'limiter/bucket.lua',
      code: `-- KEYS[1] = bucket key, ARGV = capacity, rate/s, now (ms)
local cap  = tonumber(ARGV[1])
local rate = tonumber(ARGV[2])
local now  = tonumber(ARGV[3])

local b = redis.call("HMGET", KEYS[1], "tokens", "ts")
local tokens = tonumber(b[1]) or cap
local ts     = tonumber(b[2]) or now

-- refill for the time that passed, up to capacity
tokens = math.min(cap, tokens + (now - ts) / 1000 * rate)

local allowed = 0
if tokens >= 1 then
  tokens = tokens - 1
  allowed = 1
end
redis.call("HSET", KEYS[1], "tokens", tokens, "ts", now)
redis.call("PEXPIRE", KEYS[1], math.ceil(cap / rate * 1000))
return { allowed, tokens }`,
      points: ['Lua runs atomically inside Redis.', 'Every API instance shares one bucket.', 'Key expires when the bucket would be full.'],
    },
    {
      type: 'code', title: 'Lab 10: middleware and the burst test', lang: 'js', file: 'limiter/middleware.ts',
      code: `const script = fs.readFileSync("bucket.lua", "utf8");

export function limit(cap = 100, ratePerSec = 50) {
  return async (req: Request, res: Response, next: () => void) => {
    const key = \`rl:\${req.header("x-api-key") ?? req.ip}\`;
    const [ok, left] = (await redis.eval(script, {
      keys: [key], arguments: [String(cap), String(ratePerSec),
                               String(Date.now())],
    })) as [number, number];
    res.set("X-RateLimit-Remaining", String(Math.floor(left)));
    if (!ok) {
      res.set("Retry-After", "1");
      return res.status(429).json({ error: "RATE_LIMITED" });
    }
    next();
  };
}

// burst: 1,000 requests per second for 10 s
// $ autocannon -R 1000 -d 10 http://localhost:3000/api/items`,
      codeW: 8.4,
      points: ['Key by API key, falling back to IP.', 'Headers tell clients when to slow down.', 'autocannon or k6 generates the burst.'],
    },
    {
      type: 'diagram', title: 'Lab 10: what the burst should show',
      visual: { kind: 'chart', type: 'bar', title: 'Responses per second during a 1,000 rps burst (cap 100, refill 50/s)', legend: true, data: [
        { name: '200 OK', labels: ['1 s', '2 s', '3 s', '4 s', '5 s', '6 s'], values: [150, 50, 50, 50, 50, 50] },
        { name: '429', labels: ['1 s', '2 s', '3 s', '4 s', '5 s', '6 s'], values: [850, 950, 950, 950, 950, 950] },
      ] },
      side: { head: 'Reading it', items: ['Second 1: the full bucket (100) + refill (50).', 'Then exactly the refill rate gets through.', 'Same result with 3 API instances.', 'Expected, not measured: compare yours.'] },
    },
    {
      type: 'mistakes', title: 'Resilience mistakes',
      items: [
        { bad: 'Retrying immediately, in a tight loop, from every layer.', fix: 'Retry at one layer, with backoff, jitter and a cap.' },
        { bad: 'A rate limiter kept in each server’s memory.', fix: 'Behind a load balancer each server allows the full rate. Share state in Redis.' },
        { bad: 'A circuit breaker with no fallback.', fix: 'Decide what users see when it opens: cached data, a default or a clear message.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why add jitter to retry delays?', options: ['To make retries faster', 'So many clients do not retry at the same moment', 'To avoid timeouts', 'It is required by HTTP'], answer: 1, why: 'Synchronised retries hit the recovering service in waves.' },
      { q: 'What does a circuit breaker do in the open state?', options: ['Sends every call', 'Fails fast without calling the dependency', 'Retries more', 'Restarts the service'], answer: 1, why: 'It protects callers and gives the dependency time to recover.' },
    ] },
    {
      type: 'lab', title: 'Lab 10: a Redis-backed token bucket', ref: 'T30 · Lab 10', time: '2 hours',
      goal: 'Rate-limit an API across several instances with a shared Redis token bucket, then prove it under a 1,000 rps burst.',
      steps: [
        'docker compose: Redis plus 3 API instances behind nginx.',
        'Load bucket.lua; add the limit() middleware to /api/items.',
        'Burst with autocannon -R 1000 -d 10; record 200s and 429s.',
        'Chart per-second results; explain the first-second spike.',
      ],
      deliver: 'Repository with compose file, Lua script, middleware, the burst output and a one-page write-up with the chart.',
      visual: { kind: 'terminal', title: 'autocannon', lines: ['$ autocannon -R 1000 -d 10', '2xx: 600', 'non-2xx: 9,400', '429: 9,400 (94%)', 'avg latency 4 ms'] },
    },
  ],
  recap: [
    'Queues decouple services and absorb spikes; streams keep a replayable log for many readers.',
    'At-least-once plus idempotent consumers is how real systems get “exactly once”.',
    'Retries need backoff, jitter and a cap; poison messages go to a DLQ.',
    'Split into microservices for team and scaling reasons, not by default.',
    'Timeouts, circuit breakers, bulkheads and shared rate limits stop failures spreading.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Draw the order flow with an outbox, three queues and a DLQ.', 'Work out the retry delays for 5 attempts with base 100 ms.'] },
    { level: 'Core', items: ['Make your lab 9 consumer idempotent and test it with duplicates.', 'Wrap a flaky call with retry() and the Breaker class.'] },
    { level: 'Stretch', items: ['Run Kafka in Docker with two consumer groups.', 'Compare token bucket and sliding window logs in Redis.'] },
  ],
  next: {
    cards: [
      { icon: 'LuLock', k: 'Next week', t: 'Authentication and web security, then the machine coding method for low-level design.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 10 burst results and chart pushed.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Sessions or JWTs: which would you pick for a banking app, and why?' },
    ],
  },
};
