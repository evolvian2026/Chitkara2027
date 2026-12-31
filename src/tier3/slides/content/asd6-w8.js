// Advanced System Design, week 8: sharding, CAP and API design. Sessions 15–16.
module.exports = {
  weekTitle: 'Sharding, CAP and API design',
  outcomes: [
    { icon: 'LuDatabase', t: 'Tell partitioning from sharding, and choose a shard key that spreads load evenly.' },
    { icon: 'LuFlame', t: 'Spot hot shards and fix them with better keys, salting or splitting.' },
    { icon: 'LuCircleDashed', t: 'Explain consistent hashing and why it moves far fewer keys than hash mod N.' },
    { icon: 'LuScale', t: 'State what CAP really constrains, and how a leader is elected.' },
    { icon: 'LuBraces', t: 'Design REST resources with versioning and cursor pagination.' },
  ],
  roadmap: [
    { icon: 'LuShapes', k: 'Week 7', t: 'Design patterns and read replicas', s: 'Ten patterns, replication, consistency.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Sharding, CAP and API design', s: 'Shard keys, consistent hashing, pagination.' },
    { icon: 'LuRadio', k: 'Week 9', t: 'gRPC, GraphQL and rate limits', s: 'API styles, throttling, real-time, lab 9.' },
    { icon: 'LuFlaskConical', k: 'Lab 8', t: 'Refactor a god class', s: 'Gateway factory, order builder, Jest.' },
  ],
  body: [
    // ---------------- Session 15 ----------------
    { type: 'divider', n: 15, icon: 'LuDatabase', topics: ['Partitioning and sharding', 'Choosing a shard key', 'Hot shards and consistent hashing', 'CAP and leader election'] },
    {
      type: 'keyidea', icon: 'LuDatabase',
      statement: 'Read replicas copy all the data to more machines. Sharding splits the data, so each machine holds only part of it. That is how writes and storage grow past one server.',
      sub: 'Sharding is powerful and expensive: cross-shard queries, transactions and resharding all become your problem.',
    },
    {
      type: 'table', title: 'Partitioning or sharding?',
      head: ['', 'Partitioning', 'Sharding'],
      widths: [0.22, 0.39, 0.39],
      rows: [
        ['Where', 'One database server', 'Many database servers'],
        ['Example', 'orders_2027_01, orders_2027_02 … in PostgreSQL', 'Customers A–M on db1, N–Z on db2'],
        ['Helps with', 'Big tables: faster scans, easy archiving', 'Write throughput and total storage'],
        ['Joins and transactions', 'Work as normal', 'Hard or impossible across shards'],
        ['Who routes queries', 'The database itself', 'Your app, a proxy or the database cluster'],
      ],
      note: 'Try indexes, caching, replicas and partitioning first. Shard when one server truly cannot keep up.',
    },
    {
      type: 'diagram', title: 'A sharded orders database',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 30, y: 0, w: 40, h: 18, t: 'Order API', s: 'TypeScript service', tone: 'sky' },
        { id: 'r', x: 30, y: 30, w: 40, h: 18, t: 'Shard router', s: 'shard = f(customer_id)', tone: 'acc' },
        { id: 's1', x: 0, y: 66, w: 30, h: 26, t: 'Shard 1', s: 'customers hashing to 1' },
        { id: 's2', x: 35, y: 66, w: 30, h: 26, t: 'Shard 2', s: 'customers hashing to 2' },
        { id: 's3', x: 70, y: 66, w: 30, h: 26, t: 'Shard 3', s: 'customers hashing to 3' },
      ], edges: [{ a: 'a', b: 'r' }, { a: 'r', b: 's1' }, { a: 'r', b: 's2' }, { a: 'r', b: 's3' }] },
      side: { head: 'The router decides', items: ['Every query must carry the shard key.', '“Orders for customer 42” hits one shard.', '“All orders today” hits every shard.', 'Each shard can have its own replicas.'] },
    },
    {
      type: 'table', title: 'Choosing a shard key for orders',
      head: ['Candidate', 'Spread', 'Common queries', 'Verdict'],
      widths: [0.2, 0.26, 0.3, 0.24],
      rows: [
        ['created_at', 'Poor: today’s shard takes every write', 'Range by date: one shard', 'Hot shard'],
        ['order_id (hashed)', 'Excellent', '“My orders” hits every shard', 'Scatter-gather'],
        ['customer_id (hashed)', 'Good, unless one customer is huge', '“My orders”: one shard', 'Best fit'],
        ['country', 'Poor: India ≫ Iceland', 'Regional reports', 'Too coarse'],
      ],
      note: 'A good key has many distinct values, spreads writes evenly, and matches the most frequent query.',
    },
    {
      type: 'diagram', title: 'A hot shard',
      visual: { kind: 'chart', type: 'bar', title: 'Writes per second by shard (key: created_at)', data: [{ name: 'Writes/s', labels: ['Shard 1', 'Shard 2', 'Shard 3', 'Shard 4'], values: [12, 9, 14, 4800] }] },
      side: { head: 'Causes and fixes', items: ['Time keys send all new writes to one shard.', 'A celebrity account floods its shard.', 'Fix: hash the key, or add a salt (key + n).', 'Split a hot range into smaller shards.'] },
    },
    {
      type: 'code', title: 'Hash mod N, and why resharding hurts', lang: 'js', file: 'src/sharding/modN.ts',
      code: `import { createHash } from "node:crypto";

function hash(key: string): number {
  return createHash("md5").update(key).digest().readUInt32BE(0);
}

const shardFor = (key: string, n: number) => hash(key) % n;

// how many keys move when we grow from 4 to 5 shards?
let moved = 0;
const total = 100_000;
for (let i = 0; i < total; i++) {
  const key = "customer-" + i;
  if (shardFor(key, 4) !== shardFor(key, 5)) moved++;
}
console.log((100 * moved / total).toFixed(1) + "%");
// -> about 80.0%: four in five rows must be copied`,
      points: ['A key stays only if both moduli agree: about 1 in 5.', 'Moving 80% of the data is days of copying.', 'Consistent hashing fixes this.'],
    },
    {
      type: 'diagram', title: 'Consistent hashing: a ring of hashes',
      visual: { kind: 'cycle', center: 'hash ring 0 … 2³²', hot: 1, items: ['Node A', 'key “c-42” → next node clockwise', 'Node B', 'Node C', 'new Node D takes part of A’s range'] },
      side: { head: 'How it works', items: ['Hash nodes and keys onto the same ring.', 'A key belongs to the next node clockwise.', 'Adding a node moves only the keys in its arc.', 'With N nodes, about 1/N of keys move.'] },
    },
    {
      type: 'code', title: 'A ring with virtual nodes', lang: 'js', file: 'src/sharding/ring.ts',
      code: `export class HashRing {
  private points: { pos: number; node: string }[] = [];
  constructor(nodes: string[], private vnodes = 100) {
    nodes.forEach((n) => this.add(n));
  }
  add(node: string) {                 // 100 points per node
    for (let v = 0; v < this.vnodes; v++)
      this.points.push({ pos: hash(node + "#" + v), node });
    this.points.sort((a, b) => a.pos - b.pos);
  }

  nodeFor(key: string): string {      // first point clockwise
    const h = hash(key), p = this.points;
    let lo = 0, hi = p.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (p[mid].pos < h) lo = mid + 1; else hi = mid;
    }
    return p[lo % p.length].node;     // wrap past the top
  }
}`,
      points: ['Virtual nodes even out the arcs.', 'Binary search: O(log V) per lookup.', 'Used by Cassandra, DynamoDB and many caches.'],
    },
    {
      type: 'stat', title: 'Growing from 4 to 5 shards',
      lead: 'Share of keys that must move to a new shard:',
      stats: [
        { value: '≈ 80%', label: 'Hash mod N: almost every key changes shard' },
        { value: '≈ 20%', label: 'Consistent hashing: only the new node’s share (1/5)' },
        { value: '100', label: 'Virtual nodes per server: a typical starting point' },
      ],
      note: 'Fewer moved keys means a shorter migration and less risk while it runs.',
    },
    {
      type: 'keyidea', icon: 'LuScale',
      statement: 'CAP: when the network splits (a partition), a distributed database must choose. Either refuse some requests to stay consistent (CP), or keep answering and risk stale data (AP).',
      sub: 'CAP only bites during a partition. The rest of the time, the trade-off is latency versus consistency (PACELC).',
    },
    {
      type: 'compare', title: 'During a partition: CP or AP?', vs: true,
      cols: [
        { head: 'CP: stay consistent', icon: 'LuLock', tone: 'sky', items: ['The minority side refuses writes', 'Every read sees the latest write', 'Some users get errors or timeouts', 'Bank balances, seat booking, stock'] },
        { head: 'AP: stay available', icon: 'LuWifi', tone: 'warn', items: ['Both sides keep accepting writes', 'Reads may be stale', 'Conflicts are merged later', 'Likes, carts, feeds, view counts'] },
      ],
      verdict: 'Choose per feature, not per company: booking a seat is CP, counting views is AP.',
    },
    {
      type: 'diagram', title: 'Leader election in outline (Raft)',
      visual: { kind: 'seq', actors: ['Node A', 'Node B', 'Node C'], msgs: [
        { a: 0, b: 0, t: 'no heartbeat for 300 ms: become candidate' },
        { a: 0, b: 1, t: 'vote for me? (term 7)' },
        { a: 0, b: 2, t: 'vote for me? (term 7)' },
        { a: 1, b: 0, t: 'yes', dash: true },
        { a: 0, b: 0, t: '2 of 3 votes: leader' },
        { a: 0, b: 2, t: 'heartbeat; all writes go through A' },
      ] },
      side: { head: 'Why a majority', items: ['Two leaders would accept conflicting writes.', 'Only one side of a split can hold a majority.', 'Terms number each election.', 'etcd, Consul and MongoDB elect this way.'] },
    },
    {
      type: 'mistakes', title: 'Sharding and CAP mistakes',
      items: [
        { bad: 'Sharding by created_at.', fix: 'Every new write lands on one shard. Hash a high-cardinality key.' },
        { bad: 'Choosing a key your main query does not use.', fix: 'Every request becomes scatter-gather. Key on what you filter by most.' },
        { bad: '“Our system is CA.”', fix: 'Partitions happen in any network. The real choice is CP or AP when they do.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which shard key best serves “show my orders”?', options: ['created_at', 'order_id', 'customer_id (hashed)', 'country'], answer: 2, why: 'All of a customer’s orders live on one shard, and hashing spreads customers.' },
      { q: 'Adding a 5th node with consistent hashing moves about…', options: ['80% of keys', '50% of keys', '20% of keys', 'No keys'], answer: 2, why: 'Only the keys in the new node’s arcs move: about 1/5.' },
    ] },

    // ---------------- Session 16 ----------------
    { type: 'divider', n: 16, icon: 'LuBraces', topics: ['REST resource design', 'Versioning', 'Offset and cursor pagination', 'Lab 8: refactor a god class'] },
    {
      type: 'table', title: 'REST resources: nouns, not verbs',
      head: ['Avoid', 'Prefer', 'Why'],
      widths: [0.32, 0.36, 0.32],
      rows: [
        ['POST /createOrder', 'POST /orders', 'The method is the verb'],
        ['GET /getOrdersByCustomer?id=42', 'GET /customers/42/orders', 'Nesting shows ownership'],
        ['POST /orders/7/cancel', 'PATCH /orders/7 { status }', 'Change state through the resource'],
        ['GET /orders?all=true', 'GET /orders?limit=20', 'Lists are always paginated'],
        ['200 { error: "not found" }', '404 with a problem body', 'Status codes carry meaning'],
      ],
      note: 'Some actions really are verbs (POST /payments/7/refund). That is fine when no noun fits.',
    },
    {
      type: 'code', title: 'Typed routes for an order resource', lang: 'js', file: 'src/routes/orders.ts',
      code: `const router = Router();

router.get("/customers/:id/orders", async (req, res) => {
  const q = req.query as Record<string, string>;
  res.json(await orders.listForCustomer(req.params.id,
    { limit: Number(q.limit ?? 20), cursor: q.cursor }));
});

router.post("/orders", validate(newOrder), async (req, res) => {
  const order = await orders.create(req.body);
  res.status(201).location("/v1/orders/" + order.id).json(order);
});

router.patch("/orders/:id", validate(edit), async (req, res) => {
  const order = await orders.update(req.params.id, req.body);
  if (!order) return res.sendStatus(404);
  res.json(order);
});

app.use("/v1", router);`,
      codeW: 8.4,
      points: ['201 plus a Location header for creation.', 'A list returns { data, nextCursor }, never a bare array.', 'The version prefix lives in one place.'],
    },
    {
      type: 'table', title: 'Four ways to version an API',
      head: ['Style', 'Example', 'Pros', 'Cons'],
      widths: [0.18, 0.3, 0.26, 0.26],
      rows: [
        ['URL path', '/v1/orders', 'Obvious, easy to route and cache', 'URLs change between versions'],
        ['Header', 'Accept-Version: 2', 'Clean URLs', 'Hidden; harder to test in a browser'],
        ['Media type', 'application/vnd.shop.v2+json', 'Precise, standards-based', 'Verbose; few teams use it'],
        ['Query string', '/orders?version=2', 'Simple', 'Easy to forget; messy caching'],
      ],
      note: 'Add fields freely; never rename or remove one in place. Breaking changes need a new version and a deprecation date.',
    },
    {
      type: 'compare', title: 'Offset or cursor pagination?', vs: true,
      cols: [
        { head: 'Offset: ?page=3&limit=20', icon: 'LuListOrdered', tone: 'warn', items: ['Jump straight to page 50', 'OFFSET 1000 still reads 1,000 rows', 'New rows shift pages: duplicates or gaps', 'Fine for small admin tables'] },
        { head: 'Cursor: ?after=ord_88f2', icon: 'LuArrowRightToLine', tone: 'good', items: ['Next and previous only', 'Uses an index: same speed on page 1 or 1,000', 'Stable while rows are inserted', 'Best for feeds, orders, infinite scroll'] },
      ],
      verdict: 'Default to cursors for anything that grows or changes; offsets only for small, static lists.',
    },
    {
      type: 'diagram', title: 'Why offsets repeat rows',
      visual: { kind: 'array', rows: [
        { label: 'page 1 seen', values: ['o9', 'o8', 'o7', 'o6'], hot: [0, 1, 2, 3] },
        { label: 'new order', values: ['o10', 'o9', 'o8', 'o7', 'o6', 'o5', 'o4'], hot: [0] },
        { label: 'page 2 sent', values: ['o6', 'o5', 'o4', 'o3'], hot: [0] },
      ], caption: 'OFFSET 4 after o10 arrives starts at o6 again. A cursor (“older than o6”) would start at o5.' },
      side: { head: 'The cursor fix', items: ['Remember the last row the client saw.', 'Query WHERE id < cursor ORDER BY id DESC.', 'Insertions above do not shift the page.', 'Encode the cursor so clients do not rely on it.'] },
    },
    {
      type: 'code', title: 'Cursor pagination with an index', lang: 'js', file: 'src/repos/orders.ts',
      code: `type Page<T> = { data: T[]; nextCursor: string | null };
type Opts = { limit?: number; cursor?: string };

// order ids are ULIDs, so they sort by creation time
export async function listForCustomer(
  customerId: string, { limit = 20, cursor }: Opts,
): Promise<Page<Order>> {
  const take = Math.min(limit, 100);           // cap page size
  const rows = await db.query<Order>(
    \`SELECT * FROM orders
     WHERE customer_id = $1
       AND ($2::text IS NULL OR id < $2)
     ORDER BY id DESC
     LIMIT $3\`,
    [customerId, cursor ?? null, take + 1],    // one extra row
  );
  const more = rows.length > take;
  const data = rows.slice(0, take);
  return { data, nextCursor: more ? data[take - 1].id : null };
}`,
      codeW: 8.4,
      points: ['Time-ordered ids make id alone a stable cursor.', 'One extra row tells you if there is a next page.', 'Index (customer_id, id) makes every page a seek.'],
    },
    {
      type: 'diagram', title: 'Lab 8: from god class to small parts',
      visual: { kind: 'boxes', nodes: [
        { id: 'g', x: 0, y: 0, w: 36, h: 44, t: 'OrderManager', s: '1,400 lines: validate, price, pay by switch, email, log', tone: 'bad' },
        { id: 'b', x: 52, y: 0, w: 48, h: 18, t: 'OrderBuilder', s: 'builds a valid Order step by step', tone: 'good' },
        { id: 'f', x: 52, y: 26, w: 48, h: 18, t: 'GatewayFactory', s: 'registry: “upi” → UpiGateway', tone: 'good' },
        { id: 'p', x: 52, y: 52, w: 48, h: 18, t: 'PaymentGateway interface', s: 'Card, Upi, Wallet … PayLater', tone: 'sky' },
        { id: 's', x: 0, y: 60, w: 36, h: 22, t: 'OrderService', s: 'coordinates; easy to test', tone: 'acc' },
      ], edges: [{ a: 'g', b: 's', t: 'split', dash: true }, { a: 's', b: 'b' }, { a: 's', b: 'f' }, { a: 'f', b: 'p' }] },
      side: { head: 'Patterns from week 7', items: ['Builder replaces a 9-argument constructor.', 'Factory replaces the payment switch.', 'Open/closed: new gateway, no edits.', 'Jest tests guard the refactor.'] },
    },
    {
      type: 'code', title: 'Add a gateway without touching old code', lang: 'js', file: 'src/payments/factory.ts',
      code: `export interface PaymentGateway {
  charge(paise: number, ref: string): Promise<PaymentResult>;
}
type Maker = () => PaymentGateway;
const registry = new Map<string, Maker>();
export const registerGateway = (name: string, make: Maker) =>
  registry.set(name, make);

export function gatewayFor(name: string): PaymentGateway {
  const make = registry.get(name);
  if (!make) throw new Error(\`Unknown gateway: \${name}\`);
  return make();
}

// payLater.ts: a new file, nothing else edited
registerGateway("paylater", () => new PayLaterGateway());

test("new gateway is picked up", async () => {
  const r = await gatewayFor("paylater").charge(49900, "ord_1");
  expect(r.status).toBe("authorised");
});`,
      codeW: 8.4,
      points: ['The switch statement is gone.', 'Each gateway registers itself.', 'Tests prove old gateways still pass.'],
    },
    {
      type: 'mistakes', title: 'API design mistakes',
      items: [
        { bad: 'Returning every order in one response.', fix: 'Lists grow without limit. Paginate from day one, with a maximum page size.' },
        { bad: 'Renaming a field in /v1 because it reads better.', fix: 'Old clients break. Add the new field; deprecate the old one in v2.' },
        { bad: 'OFFSET pagination on a fast-moving feed.', fix: 'Users see duplicates and skips. Use a cursor on an indexed column.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which URL is most RESTful for one customer’s orders?', options: ['GET /getOrders?cust=42', 'GET /customers/42/orders', 'POST /orders/list', 'GET /orders/customer=42'], answer: 1, why: 'A nested noun resource, read with GET.' },
      { q: 'Why is a cursor faster than OFFSET 100000?', options: ['It caches pages', 'It seeks with an index instead of skipping rows', 'It returns fewer columns', 'It is not faster'], answer: 1, why: 'WHERE id < cursor seeks in the index; OFFSET reads and discards every skipped row.' },
    ] },
    {
      type: 'lab', title: 'Lab 8: refactor a god class', ref: 'T24 · Lab 8', time: '2 hours',
      goal: 'Break OrderManager into a builder, a gateway factory and a service, then add a gateway without editing existing files.',
      steps: [
        'Write Jest tests that pin the current OrderManager behaviour.',
        'Extract OrderBuilder; replace the 9-argument constructor.',
        'Replace the payment switch with GatewayFactory and an interface.',
        'Add PayLaterGateway in a new file; all tests still pass.',
      ],
      deliver: 'Pull request with before and after class diagrams, coverage report and a note on which files changed for the new gateway.',
      visual: { kind: 'terminal', title: 'npx jest', lines: ['PASS order.builder.test', 'PASS gateway.factory.test', 'PASS order.service.test', 'Tests: 24 passed', 'Coverage: 91%', 'Files edited for', 'PayLater: 0'] },
    },
  ],
  recap: [
    'Partitioning splits a table on one server; sharding spreads data across servers.',
    'A good shard key has many values, spreads writes, and matches the main query.',
    'Consistent hashing moves about 1/N of keys when a node joins; hash mod N moves most.',
    'CAP: during a partition, choose consistency (CP) or availability (AP), per feature.',
    'REST: noun resources, a version prefix, and cursor pagination for growing lists.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Pick a shard key for a chat app’s messages table and justify it.', 'Rewrite five verb-style URLs as REST resources.'] },
    { level: 'Core', items: ['Extend HashRing with remove(node) and measure keys moved.', 'Add cursor pagination to GET /products with a Jest test.'] },
    { level: 'Stretch', items: ['Simulate a hot shard and fix it with key salting.', 'Write the v2 of one endpoint with a deprecation header on v1.'] },
  ],
  next: {
    cards: [
      { icon: 'LuRadio', k: 'Next week', t: 'gRPC, GraphQL and rate limiting, then real-time systems and lab 9.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 8 pull request reviewed, with tests and class diagrams.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'A mobile screen needs data from five REST endpoints. What does that cost on a slow network?' },
    ],
  },
};
