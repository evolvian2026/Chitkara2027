// Advanced System Design, week 3: Caching and databases. Sessions 5–6.
module.exports = {
  weekTitle: 'Caching and databases',
  outcomes: [
    { icon: 'LuLayers', t: 'Place caches at the right layer: browser, CDN, application and database.' },
    { icon: 'LuRefreshCw', t: 'Choose between cache-aside, write-through and write-back, with a TTL and an eviction policy.' },
    { icon: 'LuTriangleAlert', t: 'Recognise and prevent cache stampede, penetration, avalanche and hot keys.' },
    { icon: 'LuDatabase', t: 'Compare relational, document, key-value, wide-column and graph stores for a given workload.' },
    { icon: 'LuListTree', t: 'Explain B-tree and composite indexes, the left-prefix rule, and when to denormalise.' },
  ],
  roadmap: [
    { icon: 'LuContainer', k: 'Week 2', t: 'Docker and load balancing', s: 'Twelve-factor apps, containers, balancing algorithms, health checks.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Caching and databases', s: 'Cache layers and strategies, failure modes, SQL vs NoSQL, indexes.' },
    { icon: 'LuLock', k: 'Week 4', t: 'Transactions and schemas', s: 'ACID, isolation levels, locking, ledgers and idempotency.' },
    { icon: 'LuClipboardCheck', k: 'Week 7', t: 'ST1', s: 'ST1 syllabus (L1–20) is complete by week 7.' },
  ],
  body: [
    // ---------------- Session 5 ----------------
    { type: 'divider', n: 5, icon: 'LuZap', topics: ['Where caches live', 'Cache-aside, write-through, write-back', 'TTL, LRU and LFU', 'Stampede, penetration, avalanche, hot keys; HTTP caching'] },
    {
      type: 'diagram', title: 'Caches at every layer',
      visual: { kind: 'layers', items: [
        { t: 'Browser cache', s: 'images, CSS, JS; controlled by HTTP headers', tone: 'acc' },
        { t: 'CDN edge', s: 'static files and public pages, close to users' },
        { t: 'Application cache (Redis)', s: 'query results, sessions, computed values' },
        { t: 'Database buffer pool', s: 'hot pages kept in RAM by the database itself' },
        { t: 'Disk', s: 'the source of truth', tone: 'dark' },
      ] },
      side: { head: 'The rule of thumb', items: ['The closer to the user, the faster, and the harder to invalidate.', 'Cache what is read often and changes rarely.', 'Every cache is a copy: decide how stale it may be.'] },
    },
    {
      type: 'stat', title: 'Why caching pays off',
      lead: 'Typical times for one read, inside one data centre:',
      stats: [
        { value: '0.1 µs', label: 'Read from the app’s own memory' },
        { value: '0.5 ms', label: 'Round trip to Redis on the same network' },
        { value: '5–50 ms', label: 'A database query that touches disk or does a join' },
        { value: '150 ms', label: 'A request to another continent' },
      ],
      note: 'With a 90% hit rate, average read time drops from 20 ms to about 2.5 ms, and the database serves a tenth of the load.',
    },
    {
      type: 'diagram', title: 'Cache-aside: the most common pattern',
      visual: { kind: 'seq', actors: ['App', 'Redis', 'Database'], msgs: [
        { a: 0, b: 1, t: 'GET product:42' },
        { a: 1, b: 0, t: 'miss (null)', dash: true },
        { a: 0, b: 2, t: 'SELECT … WHERE id = 42' },
        { a: 2, b: 0, t: 'row', dash: true },
        { a: 0, b: 1, t: 'SET product:42 … EX 300' },
        { a: 0, b: 1, t: 'Next request: GET product:42 → hit', tone: 'acc' },
      ] },
      side: { head: 'How it works', items: ['The app checks the cache first.', 'On a miss it reads the database and fills the cache.', 'On a write it updates the database, then deletes the cache key.', 'The cache holds only data that was asked for.'] },
    },
    {
      type: 'code', title: 'Cache-aside in Express with ioredis', lang: 'js', file: 'products.js',
      code: `const Redis = require("ioredis");
const redis = new Redis(process.env.REDIS_URL);

async function getProduct(id) {
  const key = \`product:\${id}\`;
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit);          // hit

  const row = await db.query(
    "SELECT * FROM products WHERE id = $1", [id]);
  if (row) {
    await redis.set(key, JSON.stringify(row), "EX", 300);
  }
  return row;
}

async function updatePrice(id, price) {
  await db.query(
    "UPDATE products SET price = $1 WHERE id = $2", [price, id]);
  await redis.del(\`product:\${id}\`);     // invalidate
}`,
      codeW: 8.4,
      points: ['TTL of 300 s caps how stale a copy can be.', 'Delete the key on write rather than updating it: simpler and avoids races.', 'If Redis is down, fall back to the database instead of failing.'],
    },
    {
      type: 'table', title: 'Three write strategies',
      head: ['Strategy', 'On a write', 'Good', 'Risk'],
      widths: [0.18, 0.3, 0.26, 0.26],
      rows: [
        ['Cache-aside', 'Write the DB; delete the cache key', 'Simple; cache holds only hot data', 'First read after a write is slow'],
        ['Write-through', 'Write the cache and the DB together', 'Cache is always fresh', 'Every write is slower; cold data cached'],
        ['Write-back', 'Write the cache now; flush to the DB later', 'Very fast writes; batching', 'Data lost if the cache dies first'],
      ],
      note: 'Write-back suits counters and analytics. Never use it for money.',
    },
    {
      type: 'table', title: 'Expiry and eviction',
      head: ['Policy', 'Removes', 'Suits'],
      widths: [0.2, 0.42, 0.38],
      rows: [
        ['TTL', 'Keys older than a set time', 'Data that may be a little stale'],
        ['LRU', 'The key not used for the longest time', 'General use; recent items are likely again'],
        ['LFU', 'The key used least often', 'Stable favourites, such as popular products'],
        ['No eviction', 'Nothing: writes fail when memory is full', 'When the cache is also the store (avoid)'],
      ],
      note: 'In Redis set maxmemory and maxmemory-policy, for example allkeys-lru.',
    },
    {
      type: 'cards', title: 'Four ways a cache fails, and the fixes',
      cards: [
        { icon: 'LuUsers', head: 'Stampede', text: 'A hot key expires and thousands of requests hit the DB at once. Fix: a lock so one request refills it.', tone: 'bad' },
        { icon: 'LuSearchX', head: 'Penetration', text: 'Requests for ids that do not exist always miss. Fix: cache the “not found” briefly, or a Bloom filter.', tone: 'warn' },
        { icon: 'LuTimer', head: 'Avalanche', text: 'Many keys expire at the same moment. Fix: add random jitter to each TTL.', tone: 'sky' },
        { icon: 'LuFlame', head: 'Hot key', text: 'One key gets most of the traffic and overloads one node. Fix: local copies or split the key.' },
      ],
    },
    {
      type: 'code', title: 'Preventing a stampede with a short lock', lang: 'js', file: 'cache.js',
      code: `async function getWithLock(key, load, ttl = 300) {
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit);

  const lockKey = \`lock:\${key}\`;
  const lock = await redis.set(lockKey, "1", "NX", "EX", 10);
  if (!lock) {                       // someone else is loading
    await sleep(50);
    return getWithLock(key, load, ttl);
  }
  try {
    const value = await load();
    const jitter = Math.floor(Math.random() * 60);
    const json = JSON.stringify(value);
    await redis.set(key, json, "EX", ttl + jitter);
    return value;
  } finally {
    await redis.del(lockKey);
  }
}`,
      codeW: 8.4,
      points: ['SET … NX succeeds for only one caller: that caller loads.', 'The lock expires after 10 s even if the loader crashes.', 'Random jitter on the TTL also prevents an avalanche.'],
    },
    {
      type: 'table', title: 'HTTP caching headers',
      head: ['Header', 'Example', 'Meaning'],
      widths: [0.2, 0.36, 0.44],
      rows: [
        ['Cache-Control', 'public, max-age=31536000, immutable', 'Cache for a year; for files with a hash in the name'],
        ['Cache-Control', 'private, max-age=60', 'Only the browser may cache, for 60 s'],
        ['Cache-Control', 'no-store', 'Never cache: bank pages, personal data'],
        ['ETag', '"v42-a1b2"', 'A version tag for the response'],
        ['If-None-Match', '"v42-a1b2"', 'Browser asks: changed since this version? If not, 304 Not Modified'],
      ],
      note: 'A 304 response has no body, so it saves bandwidth even when the browser must check.',
    },
    {
      type: 'mistakes', title: 'Caching mistakes',
      items: [
        { bad: 'Caching a wallet balance for 5 minutes.', fix: 'Money and stock counts must be exact: read from the database, or invalidate on every write.' },
        { bad: 'Setting the same TTL on a million keys loaded at start-up.', fix: 'Add random jitter so they do not all expire together.' },
        { bad: 'Serving user-specific pages with Cache-Control: public.', fix: 'A CDN could show one user’s page to another. Use private or no-store.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A product page and a wallet balance. Which should use a 5-minute cache?', options: ['Both', 'Only the product page', 'Only the wallet', 'Neither'], answer: 1, why: 'A slightly stale price display is acceptable; a stale balance is not.' },
      { q: 'Thousands of requests hit the database the moment a popular key expires. What is this?', options: ['Penetration', 'Avalanche', 'Stampede', 'Eviction'], answer: 2, why: 'A stampede: many callers refill the same key at once.' },
    ] },

    // ---------------- Session 6 ----------------
    { type: 'divider', n: 6, icon: 'LuDatabase', topics: ['Relational and NoSQL families', 'B-tree indexes', 'Composite indexes and the left-prefix rule', 'Normalise or denormalise; lab 3'] },
    {
      type: 'table', title: 'Five families of databases',
      head: ['Family', 'Stores', 'Examples', 'Good for'],
      widths: [0.16, 0.28, 0.24, 0.32],
      rows: [
        ['Relational', 'Tables with fixed columns; SQL joins', 'PostgreSQL, MySQL', 'Orders, payments, anything with relationships'],
        ['Document', 'JSON-like documents', 'MongoDB', 'Catalogues and profiles with varied fields'],
        ['Key-value', 'A value per key', 'Redis, DynamoDB', 'Sessions, caches, carts'],
        ['Wide-column', 'Rows with many sparse columns, by partition', 'Cassandra, HBase', 'Huge write volumes: logs, IoT, messages'],
        ['Graph', 'Nodes and edges', 'Neo4j', 'Friends of friends, fraud rings, routes'],
      ],
    },
    {
      type: 'compare', title: 'SQL or NoSQL?', vs: true,
      cols: [
        { head: 'Relational (SQL)', icon: 'LuTable', tone: 'acc', items: ['Schema enforced by the database', 'Joins and ACID transactions across tables', 'Scales up first; sharding takes work', 'Default choice for most business data'] },
        { head: 'NoSQL', icon: 'LuBraces', tone: 'sky', items: ['Flexible or no schema', 'Data shaped around the main queries', 'Built to spread across many machines', 'Weaker guarantees across records'] },
      ],
      verdict: 'Start with PostgreSQL unless a specific need (scale, shape, latency) points elsewhere. Many systems use both.',
    },
    {
      type: 'diagram', title: 'A B-tree index: a sorted, shallow tree',
      visual: { kind: 'boxes', nodes: [
        { id: 'r', x: 34, y: 0, w: 32, h: 22, t: '30 | 60', s: 'root', tone: 'acc' },
        { id: 'a', x: 0, y: 40, w: 28, h: 22, t: '10 | 20' },
        { id: 'b', x: 36, y: 40, w: 28, h: 22, t: '40 | 50' },
        { id: 'c', x: 72, y: 40, w: 28, h: 22, t: '70 | 80' },
        { id: 'l', x: 20, y: 78, w: 60, h: 22, t: 'Leaf pages → row locations', s: 'linked in order for range scans', tone: 'soft' },
      ], edges: [{ a: 'r', b: 'a' }, { a: 'r', b: 'b' }, { a: 'r', b: 'c' }, { a: 'b', b: 'l' }] },
      side: { head: 'Why it is fast', items: ['Each node holds hundreds of keys, so the tree is 3–4 levels deep even for 100 crore rows.', 'Equality and range queries (BETWEEN, <, ORDER BY) both use it.', 'The cost: every insert and update must also update the index.'] },
    },
    {
      type: 'code', title: 'Create an index and check that it is used', lang: 'bash', file: 'psql',
      code: `-- slow: full table scan
EXPLAIN ANALYZE
SELECT * FROM orders WHERE customer_id = 812;
--  Seq Scan on orders  (rows=2,000,000)  210 ms

CREATE INDEX idx_orders_customer ON orders (customer_id);

EXPLAIN ANALYZE
SELECT * FROM orders WHERE customer_id = 812;
--  Index Scan using idx_orders_customer  0.09 ms`,
      points: ['EXPLAIN shows the plan; ANALYZE runs it and times it.', 'Look for Seq Scan on big tables in frequent queries.', 'Index the columns in WHERE, JOIN and ORDER BY clauses of hot queries.'],
    },
    {
      type: 'table', title: 'Composite index (city, category, price): the left-prefix rule',
      lead: 'A composite index is sorted by the first column, then the second, then the third, like a phone book.',
      head: ['Query filters on', 'Uses the index?', 'Why'],
      widths: [0.38, 0.18, 0.44],
      rows: [
        ['city', 'Yes', 'Leftmost column'],
        ['city, category', 'Yes', 'A left prefix'],
        ['city, category, price range', 'Yes', 'Full prefix; range on the last column'],
        ['category', 'No', 'Skips city, the first column'],
        ['city, price', 'Partly', 'Uses city; price cannot use the order without category'],
      ],
      note: 'Order columns by how queries filter: equality columns first, the range column last.',
    },
    {
      type: 'compare', title: 'Normalise or denormalise?', vs: true,
      cols: [
        { head: 'Normalised', icon: 'LuNetwork', tone: 'good', items: ['Each fact stored once', 'Updates touch one row', 'Reads need joins', 'Default for transactional data'] },
        { head: 'Denormalised', icon: 'LuCopy', tone: 'warn', items: ['Copies data to avoid joins', 'Fast reads for one known query', 'Every copy must be kept in sync', 'For read-heavy views, reports and NoSQL'] },
      ],
      verdict: 'Normalise first. Denormalise one measured slow query at a time, and write down who keeps the copies in sync.',
    },
    {
      type: 'mistakes', title: 'Database mistakes',
      items: [
        { bad: 'Adding an index on every column “to be safe”.', fix: 'Each index slows writes and uses memory. Index for real, frequent queries.' },
        { bad: 'An index on (category, city) for queries that filter only on city.', fix: 'Follow the left-prefix rule: put city first, or add a separate index.' },
        { bad: 'Choosing MongoDB to avoid designing a schema.', fix: 'The schema still exists, in your code. Model the data either way.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'An index exists on (city, category). Which query cannot use it efficiently?', options: ['WHERE city = ?', 'WHERE city = ? AND category = ?', 'WHERE category = ?', 'WHERE city = ? ORDER BY category'], answer: 2, why: 'It skips the leftmost column, city.' },
      { q: 'Which store suits “friends of friends who bought this”?', options: ['Key-value', 'Graph', 'Wide-column', 'Document'], answer: 1, why: 'Graph databases follow relationships efficiently.' },
    ] },
    {
      type: 'lab', title: 'Lab 3: balancing algorithms under load', ref: 'Lab 3 · T9', time: '2 hours',
      goal: 'Measure how Nginx (and HAProxy) spread load over three replicas, and what users see when one fails.',
      steps: [
        'Start the week 2 Compose stack; make one replica slower with a 200 ms delay.',
        'Run a k6 test (50 users, 2 minutes) with round robin, then least_conn; record p95 latency.',
        'Repeat with HAProxy and compare with Nginx.',
        'Failover drill: stop a replica mid-test; record errors and how long recovery took.',
      ],
      deliver: 'k6 summaries, a results table and a short failover report; trainer sign-off.',
      visual: { kind: 'chart', type: 'bar', title: 'p95 latency (ms), one slow replica', data: [
        { name: 'p95', labels: ['Round robin', 'Least conn'], values: [212, 68] },
      ] },
    },
  ],
  recap: [
    'Cache close to the user for speed, and decide how stale each copy may be.',
    'Cache-aside fills on a miss and deletes on a write; write-back is fast but risky; use TTLs with jitter.',
    'Stampede, penetration, avalanche and hot keys each have a standard fix.',
    'Pick the database family from the data shape and the queries; relational is the safe default.',
    'B-tree indexes make lookups and ranges fast; composite indexes follow the left-prefix rule.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Choose a caching strategy and TTL for a product page and for a wallet balance; justify each.', 'Run EXPLAIN on three queries in your own project.'] },
    { level: 'Core', items: ['Add cache-aside with Redis to the URL shortener’s redirect lookup.', 'Design composite indexes for the five most common queries of a food-delivery app.'] },
    { level: 'Stretch', items: ['Simulate a stampede with k6 and fix it with a lock.', 'Return ETags from an Express route and confirm 304 responses in DevTools.'] },
  ],
  next: {
    cards: [
      { icon: 'LuLock', k: 'Next week', t: 'ACID, isolation levels and their anomalies, locking and deadlocks, schema design for booking and wallets, idempotency keys.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 3 signed off; lab 4 adds Redis to the URL shortener and measures latency before and after.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Think of a way two people could book the same last seat. Write the steps down.' },
    ],
  },
};
