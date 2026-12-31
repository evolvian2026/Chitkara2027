// Tier 1 · Advanced System Design (6th semester), week 8: Caching at scale and the mid-semester test. Lectures 22–24.
module.exports = {
  weekTitle: 'Caching at scale',
  outcomes: [
    { icon: 'LuDatabaseZap', t: 'Explain how Redis Cluster spreads keys over 16,384 hash slots, and use hash tags for multi-key work.' },
    { icon: 'LuRefreshCw', t: 'Keep caches consistent by invalidating from the database’s change stream (CDC).' },
    { icon: 'LuShield', t: 'Stop cache stampedes and hot keys with single-flight, early refresh, jitter and local caches.' },
    { icon: 'LuLayers', t: 'Design a multi-tier cache from browser and CDN to Redis, with a staleness budget per tier.' },
    { icon: 'LuClipboardCheck', t: 'Sit the mid-semester design test, review scores by topic, and submit design document v1.' },
  ],
  roadmap: [
    { icon: 'LuRadio', k: 'Week 7', t: 'Event streaming', s: 'Kafka, event sourcing, CQRS, streams.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Caching at scale', s: 'Redis Cluster, CDC; mid-semester test.' },
    { icon: 'LuShieldCheck', k: 'Week 9', t: 'Resilience patterns', s: 'Timeouts, retries, breakers, rate limits.' },
    { icon: 'LuNetwork', k: 'Weeks 10–16', t: 'Case studies to mocks', s: 'Real systems, interviews, capstone defence.' },
  ],
  body: [
    // ---------------- Lecture 22 ----------------
    { type: 'divider', n: 22, icon: 'LuDatabaseZap', topics: ['Redis Cluster and hash slots', 'Consistency through CDC', 'Stampedes and hot keys', 'Multi-tier caches and CDNs'] },
    {
      type: 'keyidea', icon: 'LuCopy', title: 'A cache is a copy, and every copy goes stale',
      statement: 'Caching trades freshness for speed. At scale the hard parts are not “add Redis”: they are deciding how stale each item may be, how it is invalidated, and what happens when thousands of requests miss at once.',
      sub: 'Write a staleness budget for each cached thing before choosing a pattern.',
    },
    {
      type: 'table', title: 'Redis Cluster: where does a key live?',
      head: ['Key', 'Hashed part', 'Slot = CRC16 mod 16384', 'Node (3 masters)'],
      widths: [0.28, 0.2, 0.28, 0.24],
      firstBold: true,
      rows: [
        ['user:42', 'user:42', '15880', 'C (10923–16383)'],
        ['user:42:cart', 'user:42:cart', '12984', 'C'],
        ['product:1001', 'product:1001', '181', 'A (0–5460)'],
        ['{user:42}:profile', 'user:42', '15880', 'C'],
        ['{user:42}:cart', 'user:42', '15880', 'C: same slot'],
      ],
      note: 'Slots computed with CRC16-XMODEM, the same function Redis uses (it gives 12182 for “foo”, as CLUSTER KEYSLOT does).',
    },
    {
      type: 'diagram', title: 'Hash tags: put related keys in one slot',
      visual: { kind: 'terminal', title: 'redis-cli -c', lines: ['> CLUSTER KEYSLOT foo', '(integer) 12182', '> MGET user:42 user:42:cart', '(error) CROSSSLOT Keys in', '  request don\'t hash to the', '  same slot', '> MGET {user:42}:profile', '       {user:42}:cart', '1) "Asha"  2) "3 items"'] },
      side: { head: 'The rules', items: ['Only the text inside {…} is hashed.', 'Multi-key commands need one slot.', 'Tag by the entity: {user:42}.', 'Too many keys under one tag → a hot slot.'] },
    },
    {
      type: 'table', title: 'Redis Cluster facts you need in a design',
      head: ['Topic', 'What happens'],
      widths: [0.26, 0.74],
      firstBold: true,
      rows: [
        ['Sharding', '16,384 slots spread over masters; add a node and move slots to it'],
        ['Redirects', 'Wrong node replies MOVED; cluster-aware clients cache the slot map'],
        ['Replicas', 'Each master has replicas; one is promoted if the master fails'],
        ['Writes on failover', 'Replication is asynchronous: recent writes can be lost'],
        ['Transactions', 'MULTI and Lua scripts only work within one slot'],
      ],
      note: 'A cache may lose a few writes on failover; that is fine for a cache, not for a primary store.',
    },
    {
      type: 'diagram', title: 'The race that leaves a stale value for a whole TTL',
      visual: { kind: 'seq', actors: ['Reader A', 'Cache', 'Database', 'Writer B'], msgs: [
        { a: 0, b: 1, t: 'GET product:7 → miss' },
        { a: 0, b: 2, t: 'read price = 499 (old)' },
        { a: 3, b: 2, t: 'UPDATE price = 599' },
        { a: 3, b: 1, t: 'DEL product:7' },
        { a: 0, b: 1, t: 'SET product:7 = 499', tone: 'bad' },
      ] },
      side: { head: 'Why it happens', items: ['A read before B wrote.', 'A wrote to the cache after B deleted.', 'Now the cache holds 499 until the TTL.', 'App-level “update DB, delete cache” is not enough.'] },
    },
    {
      type: 'diagram', title: 'Invalidate from the change stream',
      visual: { kind: 'flow', steps: [{ t: 'App writes DB', s: 'one commit' }, { t: 'WAL / binlog', s: 'ordered changes' }, { t: 'Debezium', s: 'reads the log' }, { t: 'Kafka topic', s: 'one per table' }, { t: 'Invalidator', s: 'DEL the key' }] },
      side: { head: 'What CDC buys', items: ['Every committed change is seen, from any service.', 'Changes arrive in commit order per row.', 'Delete after commit, so the race window shrinks.', 'Still keep a TTL as a safety net.'] },
    },
    {
      type: 'code', title: 'A cache invalidator on the CDC topic', lang: 'py', file: 'invalidator.py',
      code: `c = Consumer({"bootstrap.servers": "kafka:9092",
              "group.id": "cache-invalidator",
              "enable.auto.commit": False})
c.subscribe(["shop.public.products"])     # Debezium: a topic per table

while True:
    msg = c.poll(1.0)
    if msg is None or msg.error():
        continue
    if msg.value() is not None:              # None: tombstone after delete
        change = json.loads(msg.value())["payload"]
        row = change["after"] or change["before"]   # before, on a delete
        r.delete(f"product:{row['id']}")     # delete, never set
    c.commit(msg)`,
      codeW: 8.6,
      points: ['Deleting is idempotent: replays are safe.', 'Never write the new value from here.', 'Commit after the delete: at-least-once.', 'Watch lag: lag is staleness.'],
    },
    {
      type: 'diagram', title: 'A stampede: 100 requests miss the same key at once',
      visual: { kind: 'chart', type: 'bar', data: [
        { name: 'database calls', labels: ['Plain cache-aside', 'Single-flight lock'], values: [100, 1] },
      ], yTitle: 'DB calls for one expired key' },
      side: { head: 'Measured', items: ['100 threads, one expired hot key.', 'A 200 ms database read.', 'Plain: every thread hits the DB.', 'Single-flight: one rebuilds; 99 wait and re-read.'] },
    },
    {
      type: 'code', title: 'Single-flight rebuild with SET NX', lang: 'py', file: 'products.py',
      code: `def get_product(pid, tries=20):
    key = f"product:{pid}"
    for _ in range(tries):
        val = r.get(key)
        if val is not None:
            return json.loads(val)
        if r.set(f"lock:{key}", "1", nx=True, px=3000):   # one rebuilder
            try:
                row = db.fetch_product(pid)
                r.set(key, json.dumps(row), ex=300 + random.randint(0, 60))
                return row
            finally:
                r.delete(f"lock:{key}")
        time.sleep(0.05)                       # others wait, then re-read
    return db.fetch_product(pid)               # give up: go to the DB`,
      codeW: 8.6,
      points: ['px=3000: the lock expires if the rebuilder dies.', 'TTL jitter stops keys expiring together.', 'Bounded retries, then a fallback.', 'Run with fakeredis: 1 DB call, not 100.'],
    },
    {
      type: 'table', title: 'Early refresh: rebuild before the key expires',
      head: ['Time left before expiry', 'Chance a request refreshes now'],
      widths: [0.5, 0.5],
      firstBold: true,
      rows: [
        ['30 s', 'about 0%'],
        ['5 s', '8%'],
        ['2 s', '37%'],
        ['1 s', '61%'],
        ['0.5 s', '78%'],
      ],
      note: 'Rule (“XFetch”): refresh if now − Δ·β·ln(rand) ≥ expiry, with Δ = rebuild time (2 s here), β = 1. Simulated over 100,000 draws; P = e^(−left/Δ).',
    },
    {
      type: 'table', title: 'Hot keys: one key, too many readers',
      head: ['Fix', 'How', 'Cost'],
      widths: [0.28, 0.46, 0.26],
      firstBold: true,
      rows: [
        ['Find them', 'redis-cli --hotkeys (LFU policy) or client-side counters', 'Monitoring work'],
        ['Local cache (L1)', 'In-process cache with a 1–5 s TTL in front of Redis', 'Seconds of staleness'],
        ['Replicate the key', 'Write key:0 … key:7 on different shards; read a random one', 'N writes per update'],
        ['Read from replicas', 'Send reads to Redis replicas', 'Replica lag'],
        ['Precompute', 'Push the value at write time, not at first read', 'More write work'],
      ],
    },
    {
      type: 'diagram', title: 'A multi-tier cache, fastest first',
      visual: { kind: 'layers', items: [
        { t: 'Browser cache', s: 'Cache-Control: max-age=60', tone: 'soft' },
        { t: 'CDN edge', s: 's-maxage=300, stale-while-revalidate=60' },
        { t: 'In-process (L1)', s: '5 s TTL, per server' },
        { t: 'Redis Cluster (L2)', s: '5 min TTL + CDC invalidation', tone: 'acc' },
        { t: 'Database', s: 'the source of truth', tone: 'good' },
      ] },
      side: { head: 'Design rules', items: ['Each tier has its own staleness budget.', 'Public content at the edge; private never.', 'Version static URLs: app.3f9a.js.', 'Purge the CDN only for urgent fixes.'] },
    },
    {
      type: 'table', title: 'Cache-Control headers in practice',
      head: ['Response', 'Header', 'Effect'],
      widths: [0.26, 0.44, 0.3],
      firstBold: true,
      rows: [
        ['Hashed static file', 'public, max-age=31536000, immutable', 'Cached for a year'],
        ['Product page', 'public, s-maxage=300, stale-while-revalidate=60', 'Edge caches 5 min'],
        ['Price API', 'public, max-age=5', 'Short browser cache'],
        ['Cart, profile', 'private, no-store', 'Never cached by a CDN'],
      ],
    },
    {
      type: 'mistakes', title: 'Caching-at-scale mistakes',
      items: [
        { bad: 'Same TTL on every key.', fix: 'Add jitter; keys expire at different times.' },
        { bad: 'Updating the cache from the writer.', fix: 'Delete it; let the next read fill it.' },
        { bad: 'A CDN caching a private page.', fix: 'private, no-store on user data.' },
        { bad: 'A lock without an expiry.', fix: 'SET NX PX: it frees itself if you crash.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'MGET user:7 user:7:cart fails with CROSSSLOT. The fix:', options: ['Use two clusters', 'Name them {user:7} and {user:7}:cart', 'Turn off cluster mode', 'Increase the TTL'], answer: 1, why: 'With a hash tag, only “user:7” is hashed, so both keys share a slot.' },
        { q: 'Why does the CDC invalidator delete keys rather than write new values?', options: ['Deletes are faster', 'A replayed or out-of-order write could set an old value; a delete is always safe', 'Redis cannot SET', 'To save memory'], answer: 1, why: 'Deletes are idempotent; the next read fetches the current row.' },
      ],
    },
    // ---------------- Lecture 23 ----------------
    { type: 'divider', n: 23, icon: 'LuClipboardCheck', topics: ['Test format', 'What it covers, weeks 1–7', 'A 45-minute plan', 'Scenario questions'] },
    {
      type: 'table', title: 'Mid-semester design test: the format',
      head: ['Part', 'What', 'Time'],
      widths: [0.22, 0.58, 0.2],
      firstBold: true,
      rows: [
        ['Part A', 'One design question, drawn and explained on paper', '45 min'],
        ['Part B', 'Scenario questions: short answers on weeks 1–7', 'Rest of the lecture'],
        ['Rules', 'Closed book; no laptops; diagrams by hand', '–'],
        ['Marked on', 'Method, numbers, trade-offs and clarity, more than the final design', '–'],
      ],
    },
    {
      type: 'table', title: 'What the test covers',
      head: ['Week', 'Topic', 'Be ready to'],
      widths: [0.1, 0.34, 0.56],
      firstBold: true,
      rows: [
        ['1–2', 'Method, estimates, SLOs, observability', 'Estimate QPS and storage; set an SLO; pick metrics'],
        ['3', 'Replication and consistency', 'Choose leader-follower or leaderless; read-your-writes'],
        ['4', 'Partitioning', 'Pick a shard key; consistent hashing; hot shards'],
        ['5', 'Transactions across services', 'Saga, outbox, CDC, idempotency keys'],
        ['6', 'Time and consensus', 'Leases, fencing tokens, why Raft needs a majority'],
        ['7', 'Event streaming', 'Partitions and keys, consumer groups, CQRS'],
      ],
    },
    {
      type: 'steps', title: 'Spend the 45 minutes like this',
      steps: [
        { icon: 'LuListChecks', head: 'Scope (10 min)', text: 'Requirements, estimates, SLOs.' },
        { icon: 'LuBraces', head: 'API, data (8 min)', text: 'Endpoints, entities, keys.' },
        { icon: 'LuNetwork', head: 'Design (12 min)', text: 'Boxes and arrows; one flow.' },
        { icon: 'LuSearch', head: 'Deep dive (15 min)', text: 'Two hard parts; trade-offs.' },
      ],
    },
    {
      type: 'table', title: 'How Part A is marked',
      head: ['Criterion', 'Weight', 'Full marks when'],
      widths: [0.26, 0.14, 0.6],
      firstBold: true,
      rows: [
        ['Requirements', '15%', 'Functional and non-functional, with numbers'],
        ['Estimates', '15%', 'QPS, storage, bandwidth, with working shown'],
        ['High-level design', '25%', 'Every requirement maps to a component'],
        ['Deep dives', '30%', 'Data, consistency or scaling reasoned with trade-offs'],
        ['Communication', '15%', 'A clear diagram; assumptions stated'],
      ],
      note: 'Illustrative weights; the course assessment plan in the Training Hub is final.',
    },
    {
      type: 'table', title: 'Scenario questions: practise the reasoning',
      head: ['Scenario', 'Good answer names'],
      widths: [0.5, 0.5],
      firstBold: true,
      rows: [
        ['A user posts, refreshes, and the post is missing', 'Replica lag; read-your-writes from the leader'],
        ['Two schedulers both think they are leader', 'Lease expired; fencing token rejects the old one'],
        ['One shard at 90% CPU, others at 20%', 'Hot key; split or salt the key'],
        ['Payment charged, order never created', 'Saga with outbox; compensate or retry'],
        ['Consumer lag climbs after a deploy', 'Slow handler or rebalances; scale to partitions'],
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'You have spent 25 minutes of Part A drawing boxes. Best move?', options: ['Keep perfecting the diagram', 'Pick two hard parts and deep-dive with trade-offs', 'Start again', 'Write more requirements'], answer: 1, why: 'Deep dives carry the most marks; a rough diagram is enough.' },
        { q: '“Consumer lag climbs; 12 partitions, 16 consumers.” Adding consumers will:', options: ['Fix it', 'Not help: 4 consumers already sit idle', 'Lose messages', 'Reorder partitions'], answer: 1, why: 'A group uses at most one consumer per partition.' },
      ],
    },
    // ---------------- Lecture 24 ----------------
    { type: 'divider', n: 24, icon: 'LuFileText', topics: ['Scores by topic', 'Reviewing your paper', 'Design document v1', 'Capstone milestone 1'] },
    {
      type: 'diagram', title: 'Cohort scores by topic',
      visual: { kind: 'chart', type: 'bar', data: [
        { name: 'average score %', labels: ['Estimates', 'Replication', 'Partitioning', 'Sagas', 'Consensus', 'Streaming'], values: [72, 66, 61, 54, 48, 63] },
      ], yTitle: 'Average % (illustrative)' },
      side: { head: 'What we do with it', items: ['Lowest topics get a revision slot.', 'Consensus and sagas: worked examples.', 'Your own chart goes in your review.', 'Illustrative numbers.'] },
    },
    {
      type: 'table', title: 'Review your paper by cause',
      head: ['Cause', 'Looks like', 'Action'],
      widths: [0.2, 0.42, 0.38],
      firstBold: true,
      rows: [
        ['Concept', 'Did not know what a fencing token prevents', 'Re-read week 6; explain it aloud'],
        ['Method', 'No estimates, so no reason for sharding', 'Always write numbers first'],
        ['Depth', 'Named Kafka but no partition key', 'For each box, say how it scales'],
        ['Time', 'No deep dive; ran out at 35 minutes', 'Practise the 45-minute plan twice'],
      ],
    },
    {
      type: 'table', title: 'Capstone design document v1: the sections',
      head: ['Section', 'Must contain'],
      widths: [0.3, 0.7],
      firstBold: true,
      rows: [
        ['Requirements and SLOs', 'Users, features, numbers; the SLOs from week 1'],
        ['Estimates', 'QPS, storage and growth, with working'],
        ['Architecture', 'Diagram; API; data model; partition keys'],
        ['Consistency and events', 'Which data is strong, which eventual; sagas; topics'],
        ['Caching plan', 'What is cached, where, TTL, invalidation, stampede guard'],
        ['Risks and open questions', 'Failure modes so far; what week 9 will add'],
      ],
    },
    {
      type: 'cards', title: 'How v1 is reviewed',
      cards: [
        { icon: 'LuScale', head: 'Every choice', text: 'Has a reason and a rejected option.' },
        { icon: 'LuCalculator', head: 'Numbers', text: 'Estimates drive the design.', tone: 'sky' },
        { icon: 'LuImage', head: 'Diagram', text: 'Matches the text exactly.', tone: 'good' },
        { icon: 'LuMessageSquare', head: 'Feedback', text: 'Turned into tracked actions.', tone: 'warn' },
      ],
    },
    {
      type: 'lab', title: 'Capstone caching plan and design doc v1', ref: 'L22–L24 practice', time: '60 min',
      goal: 'Write the capstone caching plan, then bring design document v1 to the milestone 1 review.',
      steps: [
        'List the five most-read items; give each a staleness budget.',
        'Choose tier, TTL and invalidation for each; CDC where it matters.',
        'Name the hot-key and stampede risk and its guard.',
        'Fill every v1 section; review it against the method in pairs.',
      ],
      deliver: 'Capstone milestone 1: design document v1 with the caching plan.',
      visual: { kind: 'terminal', title: 'caching-plan.md', lines: ['product page  CDN 5m, swr 60s', 'price         Redis 5m + CDC', 'cart          no cache', 'top-10 list   L1 5s + Redis', 'guard: SET NX + TTL jitter'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Your cart page is served with public, s-maxage=300. What can go wrong?', options: ['Nothing', 'The CDN may show one user’s cart to another', 'The page is slower', 'Redis fills up'], answer: 1, why: 'User-specific responses must be private, no-store.' },
        { q: 'A design document says “use Redis” and nothing more. What is missing?', options: ['A logo', 'What is cached, TTL, invalidation and stampede protection', 'The Redis version', 'Nothing'], answer: 1, why: 'A caching plan names the data, the staleness budget and how it stays correct.' },
      ],
    },
  ],
  recap: [
    'Redis Cluster hashes keys into 16,384 slots; hash tags keep related keys in one slot.',
    'Invalidate from CDC with deletes, never sets, and keep a TTL as a safety net.',
    'Stop stampedes with single-flight locks, early refresh and TTL jitter; spread hot keys.',
    'Each cache tier has its own staleness budget; never cache private data at the edge.',
    'Review the design test by cause, then turn feedback into design document v1.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Compute three hash slots.', 'Draw the stale-cache race.'] },
    { level: 'Core', items: ['Capstone caching plan.', 'Design doc v1 sections.'] },
    { level: 'Stretch', items: ['Add early refresh to a cache.', 'Design key replication.'] },
  ],
  next: {
    cards: [
      { icon: 'LuShieldCheck', k: 'Next week', t: 'Resilience patterns: timeouts, retries with backoff and jitter, circuit breakers, rate limiting and a chaos game day.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Mid-semester design test sat; capstone milestone 1: design document v1.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Find every network call in your capstone and note its timeout, if it has one.' },
    ],
  },
};
