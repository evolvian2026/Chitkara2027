// Advanced System Design, week 9: gRPC, GraphQL, rate limiting and real-time. Sessions 17–18.
module.exports = {
  weekTitle: 'API styles, rate limits and real-time',
  outcomes: [
    { icon: 'LuBraces', t: 'Compare REST, gRPC and GraphQL, and pick one for a given client and workload.' },
    { icon: 'LuLayers', t: 'Spot the GraphQL N+1 problem and fix it with batching.' },
    { icon: 'LuGauge', t: 'Explain token bucket, leaky bucket and sliding window limits, and where to enforce them.' },
    { icon: 'LuRadio', t: 'Choose between polling, long polling, SSE and WebSockets, and scale millions of connections.' },
    { icon: 'LuDatabase', t: 'Show a stale read from a lagging replica in lab 9, then fix it with read-your-writes.' },
  ],
  roadmap: [
    { icon: 'LuDatabase', k: 'Week 8', t: 'Sharding, CAP and API design', s: 'Shard keys, consistent hashing, pagination.' },
    { icon: 'LuMapPin', k: 'This week', t: 'API styles, limits, real-time', s: 'gRPC, GraphQL, token bucket, WebSockets.' },
    { icon: 'LuWorkflow', k: 'Week 10', t: 'Queues and resilience', s: 'Kafka, DLQs, microservices, circuit breakers.' },
    { icon: 'LuFlaskConical', k: 'Lab 9', t: 'Replica lag', s: 'Primary and replica in Docker; stale reads.' },
  ],
  body: [
    // ---------------- Session 17 ----------------
    { type: 'divider', n: 17, icon: 'LuBraces', topics: ['REST, gRPC and GraphQL', 'Protocol buffers', 'GraphQL and the N+1 problem', 'Rate limiting algorithms', 'Where to enforce limits'] },
    {
      type: 'keyidea', icon: 'LuBraces',
      statement: 'REST, gRPC and GraphQL are not rivals for the same job. REST suits public resources, gRPC suits fast calls between your own services, and GraphQL suits clients that need many shapes of the same data.',
      sub: 'Many real systems use all three: GraphQL or REST at the edge, gRPC inside.',
    },
    {
      type: 'table', title: 'Three API styles side by side',
      head: ['', 'REST', 'gRPC', 'GraphQL'],
      widths: [0.16, 0.28, 0.28, 0.28],
      rows: [
        ['Transport', 'HTTP/1.1 or 2, JSON', 'HTTP/2, protobuf binary', 'HTTP, usually one POST /graphql'],
        ['Contract', 'OpenAPI (optional)', '.proto file (required)', 'Schema (required)'],
        ['Client picks fields?', 'No: server decides', 'No', 'Yes: exactly what it asks for'],
        ['Streaming', 'Not built in (SSE)', 'Client, server or both ways', 'Subscriptions'],
        ['HTTP caching', 'Easy (GET + ETag)', 'Hard', 'Hard (needs persisted queries)'],
        ['Best for', 'Public APIs, simple CRUD', 'Service-to-service, low latency', 'Mobile and web screens with varied needs'],
      ],
    },
    {
      type: 'code', title: 'A gRPC contract in protocol buffers', lang: 'js', file: 'proto/orders/v1/orders.proto',
      code: `syntax = "proto3";
package orders.v1;

service OrderService {
  rpc GetOrder (GetOrderRequest) returns (Order);
  rpc WatchOrder (GetOrderRequest) returns (stream OrderEvent);
}

message GetOrderRequest { string id = 1; }

message Order {
  string id = 1;
  string customer_id = 2;
  int64 total_paise = 3;           // money as whole paise
  Status status = 4;
  enum Status { PENDING = 0; PAID = 1; SHIPPED = 2; }
}

message OrderEvent { string id = 1; Order.Status status = 2; }`,
      points: ['Field numbers, not names, go on the wire.', 'Never reuse a number; add new fields only.', 'protoc generates typed clients in each language.'],
    },
    {
      type: 'code', title: 'GraphQL: a schema and naive resolvers', lang: 'js', file: 'src/graphql/schema.ts',
      code: `const typeDefs = \`#graphql
  type Author { id: ID!, name: String! }
  type Post   { id: ID!, title: String!, author: Author! }
  type Query  { posts(first: Int = 20): [Post!]! }
\`;

const resolvers = {
  Query: {
    posts: (_: unknown, a: { first: number }) =>
      db.posts.findMany({ take: a.first }),  // 1 query
  },
  Post: {
    author: (post: Post) =>
      db.authors.findById(post.authorId),    // once per post
  },
};

// client:  { posts(first: 20) { title author { name } } }
// result:  1 query for posts + 20 queries for authors = 21`,
      points: ['Each field has its own resolver.', 'author runs once per post: the N+1 problem.', 'Fine for 20 rows; deadly for 2,000.'],
    },
    {
      type: 'code', title: 'Fixing N+1 with DataLoader', lang: 'js', file: 'src/graphql/loaders.ts',
      code: `import DataLoader from "dataloader";

// new loaders per request, so nothing leaks between users
export const makeLoaders = () => ({
  author: new DataLoader(async (ids: readonly string[]) => {
    const rows = await db.authors.findMany({ id: { in: ids } });
    const byId = new Map(rows.map((a) => [a.id, a]));
    return ids.map((id) => byId.get(id) ?? null);  // keep order
  }),
});

// server: context: () => ({ loaders: makeLoaders() })
const resolvers = {
  Post: {
    author: (post: Post, _: unknown, ctx: Ctx) =>
      ctx.loaders.author.load(post.authorId),      // batched
  },
};
// 20 posts -> 1 query for posts + 1 query for authors = 2`,
      points: ['load() calls in one tick are batched.', 'It also caches repeats within the request.', 'Return results in the same order as ids.'],
    },
    {
      type: 'keyidea', icon: 'LuGauge',
      statement: 'A rate limit says how many requests a client may make in a period, and answers the rest with 429 Too Many Requests. It protects your service from abuse, bugs and one noisy customer starving everyone else.',
      sub: 'Decide three things: who is counted (IP, user, API key), which algorithm, and where the check runs.',
    },
    {
      type: 'table', title: 'Rate limiting algorithms',
      head: ['Algorithm', 'How it works', 'Bursts', 'Memory per client'],
      widths: [0.2, 0.44, 0.18, 0.18],
      rows: [
        ['Fixed window', 'Count per calendar minute; reset at :00', 'Up to 2× at the boundary', 'One counter'],
        ['Sliding log', 'Keep every timestamp; count those in the last 60 s', 'Exact', 'One entry per request'],
        ['Sliding window counter', 'Blend this and last window’s counts by overlap', 'Close to exact', 'Two counters'],
        ['Token bucket', 'Tokens refill at rate r up to capacity b; each request spends one', 'Allows b at once', 'Tokens + timestamp'],
        ['Leaky bucket', 'Queue requests; process at a fixed rate', 'Smoothed out', 'A queue'],
      ],
      note: 'Token bucket is the usual choice for APIs: a steady average with a controlled burst.',
    },
    {
      type: 'diagram', title: 'A token bucket over ten seconds',
      visual: { kind: 'chart', type: 'line', title: 'Capacity 10, refill 2 per second', xTitle: 'Second', legend: true, data: [
        { name: 'Tokens left', labels: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], values: [10, 2, 0, 0, 2, 4, 6, 6, 8, 10] },
        { name: 'Requests', labels: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], values: [0, 10, 4, 5, 0, 0, 0, 2, 0, 0] },
      ] },
      side: { head: 'Reading it', items: ['Second 1: a burst of 10 empties the bucket.', 'Second 3: 5 requests, only 2 tokens: 3 get 429.', 'Quiet seconds refill it to the cap.', 'Average stays at 2 per second.'] },
    },
    {
      type: 'code', title: 'A token bucket in TypeScript', lang: 'js', file: 'src/limits/tokenBucket.ts',
      code: `export class TokenBucket {
  private tokens: number;
  private last = Date.now();

  constructor(private capacity: number,
              private perSec: number) {
    this.tokens = capacity;             // start full
  }

  take(): boolean {
    const now = Date.now();
    const refill = ((now - this.last) / 1000) * this.perSec;
    this.tokens = Math.min(this.capacity, this.tokens + refill);
    this.last = now;
    if (this.tokens < 1) return false;  // caller sends 429
    this.tokens -= 1;
    return true;
  }
}
// one bucket per API key; lab 10 moves this into Redis`,
      points: ['Refill is computed lazily: no timers.', 'In memory works for one server only.', 'Many servers need a shared store (week 10).'],
    },
    {
      type: 'table', title: 'Where to enforce limits',
      head: ['Layer', 'Counts by', 'Good at', 'Blind to'],
      widths: [0.2, 0.22, 0.3, 0.28],
      rows: [
        ['CDN or edge', 'IP, country', 'Floods before they reach you', 'Who the user is'],
        ['API gateway', 'API key, plan', 'Per-customer quotas, one place', 'Cost of each call'],
        ['Service', 'User, endpoint', 'Expensive operations (search, export)', 'Traffic it never sees'],
        ['Database', 'Connections', 'A last line of defence', 'Everything else'],
      ],
      note: 'Layer them: a coarse IP limit at the edge, plan quotas at the gateway, tight limits on costly endpoints.',
    },
    {
      type: 'table', title: 'Lab activity: limits for a public API',
      head: ['Endpoint or plan', 'Limit', 'Key', 'Why'],
      widths: [0.26, 0.2, 0.16, 0.38],
      rows: [
        ['Free plan', '60 / min, burst 20', 'API key', 'Enough to try the API; stops scraping'],
        ['Pro plan', '1,000 / min, burst 200', 'API key', 'Paid traffic gets headroom'],
        ['POST /login', '5 / min', 'IP + email', 'Slows password guessing'],
        ['GET /export', '2 / hour', 'User', 'Each call scans millions of rows'],
      ],
      note: 'Reply 429 with Retry-After and RateLimit-Limit / RateLimit-Remaining headers so clients can back off politely.',
    },
    {
      type: 'mistakes', title: 'API and rate-limit mistakes',
      items: [
        { bad: 'Limiting by IP only.', fix: 'Offices share one IP and attackers rotate many. Prefer API key or user.' },
        { bad: 'A new DataLoader shared across all requests.', fix: 'Its cache would leak one user’s data to another. Create it per request.' },
        { bad: 'Renumbering protobuf fields to tidy the file.', fix: 'Old clients then decode the wrong field. Numbers are forever.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A post list with authors makes 101 queries for 100 posts. What is this?', options: ['A cache miss', 'The N+1 problem', 'A hot shard', 'Replica lag'], answer: 1, why: 'One query for the list, then one per item: N+1.' },
      { q: 'Which algorithm allows a controlled burst with a steady average?', options: ['Fixed window', 'Leaky bucket', 'Token bucket', 'Sliding log'], answer: 2, why: 'Capacity sets the burst; refill rate sets the average.' },
    ] },

    // ---------------- Session 18 ----------------
    { type: 'divider', n: 18, icon: 'LuRadio', topics: ['Polling, long polling, SSE, WebSockets', 'Scaling connections', 'Case study 5: a WhatsApp-scale messenger', 'Lab 9: replica lag and stale reads'] },
    {
      type: 'table', title: 'Four ways to push updates',
      head: ['Technique', 'Direction', 'How', 'Use when'],
      widths: [0.18, 0.18, 0.34, 0.3],
      rows: [
        ['Short polling', 'Client asks', 'GET every few seconds', 'Updates are rare; simplest to build'],
        ['Long polling', 'Client asks, server waits', 'Request held open until news or timeout', 'Old proxies; no other option'],
        ['Server-Sent Events', 'Server to client', 'One long HTTP response of text events', 'Feeds, notifications, order status'],
        ['WebSockets', 'Both ways', 'HTTP upgrade to a full-duplex socket', 'Chat, games, live collaboration'],
      ],
      note: 'SSE reconnects automatically and resumes from Last-Event-ID; WebSockets need you to build reconnection.',
    },
    {
      type: 'code', title: 'Server-Sent Events with Express', lang: 'js', file: 'src/routes/orderEvents.ts',
      code: `app.get("/orders/:id/events", (req, res) => {
  res.set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });
  res.flushHeaders();

  const send = (e: OrderEvent) => res.write(
    \`id: \${e.seq}\\nevent: status\\ndata: \${JSON.stringify(e)}\\n\\n\`);
  const off = bus.subscribe(\`order:\${req.params.id}\`, send);
  const ping = setInterval(() => res.write(":\\n\\n"), 25_000);

  req.on("close", () => { clearInterval(ping); off(); });
});

// browser
const es = new EventSource("/orders/42/events");
es.addEventListener("status", (e) => show(JSON.parse(e.data)));`,
      codeW: 8.4,
      points: ['Plain HTTP: works through most proxies.', 'Pings stop idle connections being cut.', 'Always clean up on close.'],
    },
    {
      type: 'code', title: 'WebSockets across many servers', lang: 'js', file: 'src/chat/gateway.ts',
      code: `import { WebSocketServer } from "ws";
import { createClient } from "redis";

const wss = new WebSocketServer({ port: 8080 });
const pub = createClient(); await pub.connect();
const sub = pub.duplicate(); await sub.connect();

wss.on("connection", async (ws, req) => {
  const me = authenticate(req);  // reject if no valid token
  const channel = \`user:\${me}\`;
  await sub.subscribe(channel, (msg) => ws.send(msg));

  ws.on("message", (raw) => {
    const { to, text } = JSON.parse(String(raw));
    const out = JSON.stringify({ from: me, text });
    pub.publish(\`user:\${to}\`, out);
  });
  ws.on("close", () => sub.unsubscribe(channel));
});`,
      points: ['The recipient may be on another server.', 'Redis pub/sub carries the message there.', 'Pub/sub is fire-and-forget: store messages too.'],
    },
    {
      type: 'diagram', title: 'Scaling to millions of connections',
      visual: { kind: 'boxes', nodes: [
        { id: 'c', x: 0, y: 36, w: 16, h: 26, t: 'Phones', s: 'one socket each', tone: 'sky' },
        { id: 'l', x: 22, y: 36, w: 16, h: 26, t: 'L4 load balancer', s: 'spreads sockets' },
        { id: 'g', x: 44, y: 36, w: 20, h: 26, t: 'Gateway fleet', s: '~100k sockets per node', tone: 'acc' },
        { id: 'p', x: 72, y: 0, w: 28, h: 26, t: 'Presence', s: 'user → gateway node', tone: 'warn' },
        { id: 'm', x: 72, y: 36, w: 28, h: 26, t: 'Message service', s: 'routes and stores', tone: 'good' },
        { id: 'q', x: 72, y: 72, w: 28, h: 26, t: 'Inbox store', s: 'undelivered messages' },
      ], edges: [{ a: 'c', b: 'l' }, { a: 'l', b: 'g' }, { a: 'g', b: 'm' }, { a: 'm', b: 'p', dash: true }, { a: 'm', b: 'q' }] },
      side: { head: 'Design choices', items: ['Gateways hold sockets and little else.', 'Presence says where a user is connected.', 'Offline users: store, then push later.', 'Deploys drain sockets slowly, in waves.'] },
    },
    {
      type: 'stat', title: 'Case study 5: back-of-envelope for a messenger',
      lead: 'Suppose 500 million people use the app daily and a fifth are online at peak.',
      stats: [
        { value: '100M', label: 'open sockets at peak' },
        { value: '1,000', label: 'gateway nodes at 100k each' },
        { value: '~230k', label: 'messages a second (20B a day)' },
        { value: '~2 KB', label: 'memory per idle socket: 200 GB in total' },
      ],
      note: 'Illustrative numbers for practice; they show why gateways must be thin and horizontally scaled.',
    },
    {
      type: 'diagram', title: 'One message, from tap to two blue ticks',
      visual: { kind: 'flow', steps: [
        { t: 'Send', s: 'over the socket' },
        { t: 'Store', s: 'saved: one tick' },
        { t: 'Route', s: 'find the gateway' },
        { t: 'Deliver', s: 'phone acks: two ticks' },
        { t: 'Read', s: 'receipt: blue ticks' },
      ] },
      side: { head: 'Reliability', items: ['Each hop acknowledges.', 'Client-generated message ids stop duplicates.', 'Offline? Push notification, then sync on connect.', 'Order is kept per conversation.'] },
    },
    {
      type: 'diagram', title: 'Lab 9: why a replica returns old data',
      visual: { kind: 'seq', actors: ['App', 'Primary', 'Replica'], msgs: [
        { a: 0, b: 1, t: 'UPDATE name = Riya' },
        { a: 1, b: 0, t: 'OK (committed)', dash: true },
        { a: 1, b: 2, t: 'WAL ships, applied 5 s later' },
        { a: 0, b: 2, t: 'SELECT name (0.1 s later)' },
        { a: 2, b: 0, t: 'Asha: stale!', dash: true },
      ] },
      side: { head: 'Asynchronous replication', items: ['The primary commits without waiting.', 'Replicas apply the log a little later.', 'Usually milliseconds; under load, seconds.', 'The lab adds a 5 s delay to make it visible.'] },
    },
    {
      type: 'code', title: 'Lab 9: a primary and a delayed replica', lang: 'yaml', file: 'docker-compose.yml',
      code: `services:
  primary:
    image: postgres:16
    environment: { POSTGRES_PASSWORD: dev }
    volumes: ["./init:/docker-entrypoint-initdb.d"]  # repl
    ports: ["5432:5432"]
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "localhost"]
      interval: 2s
  replica:
    image: postgres:16
    user: postgres
    environment: { PGPASSWORD: repl }
    depends_on: { primary: { condition: service_healthy } }
    ports: ["5433:5432"]
    command: >
      bash -c "pg_basebackup -h primary -U repl -D /tmp/r -R
      -X stream && chmod 700 /tmp/r &&
      exec postgres -D /tmp/r -c recovery_min_apply_delay=5s"`,
      points: ['init/ creates a REPLICATION role and pg_hba line.', '-R writes the standby settings for you.', 'The apply delay makes lag easy to see.'],
    },
    {
      type: 'code', title: 'Lab 9: fix it with read-your-writes', lang: 'js', file: 'src/users/repo.ts',
      code: `// after a write, remember how far the primary's log has gone
export async function rename(id: number, name: string,
                             s: Session) {
  await primary.query("UPDATE users SET name=$1 WHERE id=$2",
                      [name, id]);
  const r = await primary.query(
    "SELECT pg_current_wal_lsn() AS lsn");
  s.lastWriteLsn = r.rows[0].lsn;
}

// read from the replica only if it has replayed that far
export async function getUser(id: number, s: Session) {
  if (s.lastWriteLsn) {
    const r = await replica.query(
      "SELECT pg_last_wal_replay_lsn() >= $1::pg_lsn AS ok",
      [s.lastWriteLsn]);
    if (!r.rows[0].ok) return findUser(primary, id);  // behind
  }
  return findUser(replica, id);
}`,
      points: ['Only this user is routed to the primary.', 'Everyone else still reads the replica.', 'Simpler fallback: primary for 10 s after a write.'],
    },
    {
      type: 'mistakes', title: 'Real-time and replica mistakes',
      items: [
        { bad: 'Treating Redis pub/sub as message storage.', fix: 'Offline users miss messages. Persist first, then publish.' },
        { bad: 'Sticky HTTP sessions to “fix” WebSocket scaling.', fix: 'Track presence explicitly; sticky routing breaks on every deploy.' },
        { bad: 'Reading your own write from a replica.', fix: 'Route that user to the primary until the replica catches up.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Live order status, server to browser only. Simplest good choice?', options: ['Short polling', 'Server-Sent Events', 'WebSockets', 'gRPC streaming in the browser'], answer: 1, why: 'One-way updates over plain HTTP with automatic reconnection.' },
      { q: 'A user saves a profile and sees the old name. Most likely cause?', options: ['Browser cache only', 'Read from a lagging replica', 'A hot shard', 'Rate limiting'], answer: 1, why: 'Asynchronous replication: the replica has not applied the write yet.' },
    ] },
    {
      type: 'lab', title: 'Lab 9: replica lag and stale reads', ref: 'T27 · Lab 9', time: '2 hours',
      goal: 'Run a PostgreSQL primary and replica in Docker, make a stale read happen on purpose, then fix it without sending all reads to the primary.',
      steps: [
        'docker compose up; confirm the replica with pg_stat_replication.',
        'Set a 5 s apply delay; write on 5432, read on 5433 at once.',
        'Measure lag with pg_last_xact_replay_timestamp().',
        'Add read-your-writes by LSN; show the stale read is gone.',
      ],
      deliver: 'Repository with compose file, init script, the fixed repository code and a short recording of the before and after.',
      visual: { kind: 'terminal', title: 'stale read demo', lines: ['$ ./write.sh 1 Riya', 'UPDATE 1      (primary)', '$ ./read.sh 1', 'Asha          (replica, stale)', '$ ./read.sh 1 --ryw', 'Riya          (fixed)'] },
    },
  ],
  recap: [
    'REST for public resources, gRPC between services, GraphQL for varied client shapes.',
    'GraphQL resolvers cause N+1 queries; a per-request DataLoader batches them.',
    'Token bucket gives a steady rate with a controlled burst; reply 429 with Retry-After.',
    'SSE for one-way pushes, WebSockets for two-way; gateways plus presence scale connections.',
    'Async replicas lag; read-your-writes routes a user to the primary until the replica catches up.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Write a .proto for a payments service with two RPCs.', 'Draw the token bucket for capacity 5, refill 1 per second.'] },
    { level: 'Core', items: ['Add DataLoader to a GraphQL server and log the query count before and after.', 'Build an SSE endpoint that streams order status changes.'] },
    { level: 'Stretch', items: ['Implement a sliding window counter and compare it with fixed windows at the boundary.', 'Estimate gateway nodes and memory for 20M concurrent sockets.'] },
  ],
  next: {
    cards: [
      { icon: 'LuWorkflow', k: 'Next week', t: 'Queues and streams, retries and dead-letter queues, microservices, then circuit breakers and a Redis rate limiter in lab 10.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 9 recording shows the stale read and the fix.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'The payment service is down for 30 seconds. Should the order service wait, retry, or do something else?' },
    ],
  },
};
