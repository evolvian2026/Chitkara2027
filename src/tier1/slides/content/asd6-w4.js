// Tier 1 · Advanced System Design (6th semester), week 4: Partitioning. Lectures 10–12.
module.exports = {
  weekTitle: 'Partitioning',
  outcomes: [
    { icon: 'LuGrid3X3', t: 'Compare range, hash and directory partitioning and choose a shard key for a workload.' },
    { icon: 'LuFlame', t: 'Spot hot partitions and fix them with key design, salting or splitting.' },
    { icon: 'LuSearch', t: 'Explain local vs global secondary indexes and what each costs on reads and writes.' },
    { icon: 'LuCircleDot', t: 'Build a consistent-hash ring with virtual nodes and plan rebalancing without downtime.' },
    { icon: 'LuFingerprint', t: 'Generate distributed IDs (Snowflake, UUIDv7) and design the capstone’s shard plan.' },
  ],
  roadmap: [
    { icon: 'LuCopy', k: 'Week 3', t: 'Replication', s: 'Models, lag, quorums, a Postgres replica lab.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Partitioning', s: 'Shard keys, consistent hashing, distributed IDs.' },
    { icon: 'LuArrowLeftRight', k: 'Week 5', t: 'Distributed transactions', s: 'Sagas, outbox, idempotency, no double charge.' },
    { icon: 'LuNetwork', k: 'Weeks 6–16', t: 'Distributed systems in practice', s: 'Queues, consensus, case studies, mocks.' },
  ],
  body: [
    // ---------------- Lecture 10 ----------------
    { type: 'divider', n: 10, icon: 'LuGrid3X3', topics: ['When one machine is not enough', 'Range, hash and directory partitioning', 'Choosing a shard key', 'Hot partitions and secondary indexes'] },
    {
      type: 'keyidea', icon: 'LuGrid3X3', title: 'Replication copies; partitioning splits',
      statement: 'Partition (shard) when one machine cannot hold the data or handle the writes. Each row lives on exactly one partition.',
      sub: 'Real systems do both: each partition is itself replicated. Shard late: it makes joins, transactions and operations harder.',
    },
    {
      type: 'stat', title: 'When do you actually need to shard?',
      lead: 'Rough single-node limits for a well-tuned PostgreSQL server (illustrative; measure your own).',
      stats: [
        { value: '≈ 5–10 TB', label: 'data before backups, restores and vacuum become painful' },
        { value: '≈ 10k–50k', label: 'simple writes a second before the primary saturates' },
        { value: '10×', label: 'read headroom you can often add with replicas and caching first' },
      ],
    },
    {
      type: 'table', title: 'Three ways to split the data',
      head: ['', 'Range', 'Hash', 'Directory'],
      widths: [0.18, 0.28, 0.27, 0.27],
      firstBold: true,
      rows: [
        ['Rule', 'Key ranges: A–F, G–M…', 'hash(key) mod N or a ring', 'A lookup table: key → shard'],
        ['Range scans', 'Fast (adjacent keys together)', 'Slow (scattered)', 'Depends on the mapping'],
        ['Hot spots', 'Likely (e.g. today’s dates)', 'Rare, spread evenly', 'You can move hot keys'],
        ['Rebalancing', 'Split a range', 'Hard with mod N; easy with a ring', 'Update the table'],
        ['Used by', 'HBase, Bigtable, CockroachDB', 'Cassandra, DynamoDB', 'Vitess, many SaaS tenants'],
      ],
    },
    {
      type: 'diagram', title: 'A good shard key spreads load and keeps queries local',
      visual: { kind: 'chart', type: 'bar', data: [
        { name: 'shard by created_date', labels: ['S1', 'S2', 'S3', 'S4'], values: [4, 3, 5, 88] },
        { name: 'shard by user_id hash', labels: ['S1', 'S2', 'S3', 'S4'], values: [26, 24, 25, 25] },
      ], yTitle: '% of today’s writes' },
      side: { head: 'Reading the chart (illustrative)', items: ['By date: all of today’s writes hit one shard.', 'By hashed user_id: even spread.', 'Also ask: do my main queries include the key?', 'If not, every query fans out to all shards.'] },
    },
    {
      type: 'table', title: 'Shard keys for three workloads',
      head: ['Workload', 'Shard key', 'Why'],
      widths: [0.26, 0.24, 0.5],
      firstBold: true,
      rows: [
        ['Chat messages', 'conversation_id', 'A conversation is read together; spread across many chats'],
        ['Multi-tenant SaaS', 'tenant_id', 'Queries stay inside one tenant; move big tenants alone'],
        ['IoT readings', 'device_id + time bucket', 'Spread devices; bound partition size per day'],
      ],
      note: 'The best key matches your most frequent query and has many distinct, evenly used values.',
    },
    {
      type: 'compare', title: 'Fixing a hot partition',
      cols: [
        { head: 'The problem', icon: 'LuFlame', tone: 'bad', items: ['A celebrity, a flash sale, a big tenant', 'One key gets most of the traffic', 'Hashing does not help: same key, same shard'] },
        { head: 'Fixes', icon: 'LuWrench', tone: 'good', items: ['Salt the key: post_id#0..9, read all 10', 'Cache the hot key in front', 'Split or isolate the hot tenant', 'Rate-limit and queue writes'] },
      ],
      verdict: 'Design for the average key, then plan explicitly for the hottest one.',
    },
    {
      type: 'compare', title: 'Secondary indexes on sharded data',
      cols: [
        { head: 'Local index', icon: 'LuHouse', tone: 'acc', items: ['Each shard indexes its own rows', 'Writes touch one shard: fast', 'Query by the index: ask every shard', 'Scatter-gather; latency of the slowest'] },
        { head: 'Global index', icon: 'LuGlobe', tone: 'sky', items: ['The index is partitioned by its own key', 'Query by the index: one shard', 'A write updates the row and a remote index', 'Usually updated asynchronously'] },
      ],
      verdict: 'DynamoDB offers both (LSI and GSI). Expect global indexes to be briefly stale.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Orders sharded by created_date. The problem:', options: ['Too many shards', 'Today’s shard takes nearly all writes', 'Hash collisions', 'Joins become faster'], answer: 1, why: 'New orders always have today’s date, so one range gets all the inserts.' },
        { q: 'A query by email on users sharded by user_id, with a local index, must:', options: ['Hit one shard', 'Ask every shard', 'Fail', 'Use the replica'], answer: 1, why: 'Each shard only indexes its own users, so all of them must be asked.' },
      ],
    },
    // ---------------- Lecture 11 ----------------
    { type: 'divider', n: 11, icon: 'LuCircleDot', topics: ['Why hash mod N breaks', 'The consistent-hash ring', 'Virtual nodes and rendezvous hashing', 'Rebalancing and request routing'] },
    {
      type: 'diagram', title: 'Why hash mod N breaks when N changes',
      visual: { kind: 'chart', type: 'bar', data: [
        { name: 'keys moved', labels: ['mod N: 4 → 5', 'ring: 4 → 5'], values: [80, 20] },
      ], yTitle: '% of keys that move' },
      side: { head: 'The numbers', items: ['mod N: a key stays only if h mod 4 = h mod 5, which is about 1 in 5 keys.', 'So about 80% of the data moves.', 'A ring moves only about 1/5: the new node’s share.', 'Moving data costs bandwidth and cache misses.'] },
    },
    {
      type: 'diagram', title: 'The consistent-hash ring',
      visual: { kind: 'cycle', items: ['Node A at 0°', 'key k1 → B', 'Node B at 120°', 'key k2 → C', 'Node C at 240°', 'key k3 → A'], center: 'hash ring' },
      side: { head: 'How it works', items: ['Hash nodes and keys onto the same circle.', 'A key belongs to the first node clockwise.', 'Add a node: it takes keys only from its neighbour.', 'Remove one: its keys go to the next node.'] },
    },
    {
      type: 'code', title: 'A ring with virtual nodes', lang: 'py', file: 'ring.py',
      code: `import bisect, hashlib

def h(s: str) -> int:
    return int(hashlib.md5(s.encode()).hexdigest(), 16)

class Ring:
    def __init__(self, nodes, vnodes=100):
        self.points = sorted(
            (h(f"{n}#{i}"), n) for n in nodes for i in range(vnodes))
        self.keys = [p for p, _ in self.points]

    def node_for(self, key: str) -> str:
        i = bisect.bisect(self.keys, h(key)) % len(self.points)
        return self.points[i][1]

ring = Ring(["db-a", "db-b", "db-c"])
print(ring.node_for("user:42"))     # e.g. db-b`,
      codeW: 8.4,
      points: ['Each physical node gets 100 points on the ring.', 'More points mean a more even share per node.', 'A stronger machine can get more virtual nodes.', 'bisect finds the first point clockwise in O(log n).'],
    },
    {
      type: 'compare', title: 'Rendezvous (highest-random-weight) hashing',
      cols: [
        { head: 'How', icon: 'LuTrophy', tone: 'acc', items: ['For a key, score every node: hash(key, node)', 'The highest score wins', 'Remove a node: only its keys move', 'No ring to store'] },
        { head: 'When', icon: 'LuCheck', tone: 'good', items: ['Few nodes (tens, not thousands)', 'O(N) per lookup is acceptable', 'Easy to add replicas: take the top 3', 'Used in some CDNs and load balancers'] },
      ],
      verdict: 'Both give minimal movement. Rings scale to many nodes; rendezvous is simpler to code.',
    },
    {
      type: 'steps', title: 'Rebalancing without downtime',
      steps: [
        { icon: 'LuCopy', head: 'Copy', text: 'Stream the moving partition to the new node.' },
        { icon: 'LuRefreshCw', head: 'Catch up', text: 'Replay writes that arrived during the copy.' },
        { icon: 'LuRoute', head: 'Switch', text: 'Update routing atomically; old node forwards stragglers.' },
        { icon: 'LuTrash2', head: 'Clean up', text: 'Delete the old copy after a safe delay.' },
      ],
    },
    {
      type: 'diagram', title: 'Who knows where a key lives?',
      visual: { kind: 'boxes', nodes: [
        { id: 'c', x: 0, y: 40, w: 18, h: 22, t: 'Client', s: 'app server', tone: 'soft' },
        { id: 'p', x: 30, y: 40, w: 20, h: 22, t: 'Router', s: 'proxy', tone: 'acc' },
        { id: 'm', x: 30, y: 2, w: 20, h: 22, t: 'Config', s: 'shard map', tone: 'warn' },
        { id: 's1', x: 70, y: 4, w: 22, h: 20, t: 'Shard 1', tone: 'soft' },
        { id: 's2', x: 70, y: 40, w: 22, h: 20, t: 'Shard 2', tone: 'soft' },
        { id: 's3', x: 70, y: 76, w: 22, h: 20, t: 'Shard 3', tone: 'soft' },
      ], edges: [{ a: 'c', b: 'p' }, { a: 'm', b: 'p', t: 'watch' }, { a: 'p', b: 's1' }, { a: 'p', b: 's2' }, { a: 'p', b: 's3' }] },
      side: { head: 'Three options', items: ['Proxy (shown): Vitess, mongos. Simple clients.', 'Smart client: the driver holds the map; no extra hop.', 'Any node: Cassandra nodes forward to the owner.', 'The map lives in ZooKeeper, etcd or a config DB.'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Adding a 5th node with hash mod N moves about:', options: ['0% of keys', '20%', '80%', '100%'], answer: 2, why: 'A key stays only if h mod 4 equals h mod 5, which happens for about 1 key in 5.' },
        { q: 'Virtual nodes mainly fix:', options: ['Security', 'Uneven load across physical nodes', 'Replication lag', 'Query syntax'], answer: 1, why: 'Many points per node average out the arc each node owns.' },
      ],
    },
    // ---------------- Lecture 12 ----------------
    { type: 'divider', n: 12, icon: 'LuFingerprint', topics: ['Why auto-increment breaks', 'Snowflake, UUIDv7 and ticket servers', 'Cross-shard queries', 'Worked example: an orders service'] },
    {
      type: 'diagram', title: 'A Snowflake ID: 64 bits',
      visual: { kind: 'array', rows: [
        { label: 'bits', values: ['1', '41', '10', '12'] },
        { label: 'field', values: ['sign', 'time', 'machine', 'seq'], hot: [1] },
      ], caption: 'time = ms since a custom epoch: 41 bits ≈ 69 years; 10 bits = 1,024 machines; 12 bits = 4,096 IDs per ms per machine.' },
      side: { head: 'Why it works', items: ['Generated locally: no coordination.', 'Roughly time-sorted: good for B-tree indexes.', 'Fits in a BIGINT.', 'Watch for clock going backwards.'] },
    },
    {
      type: 'table', title: 'Distributed ID options',
      head: ['Option', 'Sortable', 'Size', 'Trade-off'],
      widths: [0.22, 0.16, 0.16, 0.46],
      firstBold: true,
      rows: [
        ['Auto-increment', 'Yes', '8 B', 'One sequence per shard collides; leaks counts'],
        ['UUIDv4', 'No', '16 B', 'Random: scatters B-tree inserts'],
        ['UUIDv7', 'By time', '16 B', 'Time-ordered UUID; standard (RFC 9562)'],
        ['Snowflake', 'By time', '8 B', 'Needs unique machine IDs and sane clocks'],
        ['Ticket server', 'Yes', '8 B', 'Central counter; hand out blocks of 1,000'],
      ],
      note: 'Default for new systems: UUIDv7, or Snowflake if you need 8-byte keys.',
    },
    {
      type: 'code', title: 'A Snowflake generator', lang: 'py', file: 'snowflake.py',
      code: `import time, threading

EPOCH = 1735689600000          # 2025-01-01 in ms

class Snowflake:
    def __init__(self, machine_id: int):
        assert 0 <= machine_id < 1024
        self.mid, self.seq, self.last = machine_id, 0, -1
        self.lock = threading.Lock()

    def next_id(self) -> int:
        with self.lock:
            now = int(time.time() * 1000)
            if now == self.last:
                self.seq = (self.seq + 1) & 0xFFF   # 12 bits
                if self.seq == 0:                   # 4,096 used
                    while now <= self.last:
                        now = int(time.time() * 1000)
            else:
                self.seq = 0
            self.last = now
            return ((now - EPOCH) << 22) | (self.mid << 12) | self.seq`,
      codeW: 8.6,
      points: ['Shift the time left 22 bits: 10 machine + 12 sequence.', 'Wait for the next millisecond if 4,096 are used.', 'A real one also refuses to run if the clock goes back.', 'Use a library in production.'],
    },
    {
      type: 'compare', title: 'Cross-shard queries',
      cols: [
        { head: 'Avoid them', icon: 'LuShieldCheck', tone: 'good', items: ['Pick a key that keeps hot queries on one shard', 'Denormalise: copy the fields you need', 'Keep a read model per query pattern'] },
        { head: 'When you must', icon: 'LuShuffle', tone: 'warn', items: ['Scatter-gather with timeouts and limits', 'Push filters and sorting down to each shard', 'Analytics: copy data to a warehouse instead'] },
      ],
      verdict: 'A cross-shard JOIN in a hot path is a design smell.',
    },
    {
      type: 'table', title: 'Worked example: an orders service',
      head: ['Question', 'Decision'],
      widths: [0.34, 0.66],
      firstBold: true,
      rows: [
        ['Main queries', 'A customer’s orders (most frequent); one order by ID'],
        ['Shard key', 'customer_id, hashed onto 64 logical shards on 4 machines'],
        ['Order ID', 'Snowflake with 6 bits of the shard number, so ID → shard'],
        ['Seller dashboard', 'Global index by seller_id, updated asynchronously'],
        ['Reports', 'Nightly copy to the warehouse; no cross-shard SQL'],
      ],
      note: '64 logical shards on 4 machines: grow by moving whole logical shards, never by rehashing.',
    },
    {
      type: 'lab', title: 'Sharding design review', ref: 'L12 practice', time: '60 min',
      goal: 'Write and defend a shard plan for your capstone’s largest table.',
      steps: [
        'Estimate the table’s rows, size and writes a second in one year.',
        'List the top three queries and choose a shard key that keeps them on one shard.',
        'Choose an ID scheme and explain how a hot key would be handled.',
        'Present for five minutes; the reviewers try to find a cross-shard hot path.',
      ],
      deliver: 'Sharding design review: a one-page plan with key, ID scheme, indexes and rebalancing.',
      visual: { kind: 'terminal', title: 'shard-plan.md', lines: ['table      bookings', '1 yr       120M rows, 90 GB', 'peak       800 writes/s', 'key        hash(venue_id)', 'logical    64 shards on 4 nodes', 'ids        UUIDv7'] },
    },
    {
      type: 'mistakes', title: 'Partitioning mistakes',
      items: [
        { bad: 'Sharding on day one.', fix: 'Index, cache, replicate and measure first.' },
        { bad: 'A key with few values (country, status).', fix: 'Pick high-cardinality keys that match queries.' },
        { bad: 'hash(key) mod N with real machines.', fix: 'Use many logical shards or a ring.' },
        { bad: 'Auto-increment IDs per shard.', fix: 'Use UUIDv7, Snowflake or a ticket server.' },
      ],
    },
  ],
  recap: [
    'Partition when one machine cannot hold the data or the writes; replicate each partition too.',
    'Range keeps scans fast but makes hot spots; hash spreads load; a directory gives control.',
    'A good shard key has many values, even load, and matches your main query.',
    'Consistent hashing with virtual nodes moves only a small share of keys when nodes change.',
    'Use Snowflake or UUIDv7 for IDs and avoid cross-shard queries in hot paths.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Shard keys for three workloads.', 'Explain why mod N moves 80% of keys.'] },
    { level: 'Core', items: ['A hash ring with virtual nodes.', 'The capstone shard plan.'] },
    { level: 'Stretch', items: ['Measure key spread with 10 vs 200 vnodes.', 'Plan moving one logical shard live.'] },
  ],
  next: {
    cards: [
      { icon: 'LuArrowLeftRight', k: 'Next week', t: 'Distributed transactions: why 2PC is rare, sagas, the outbox pattern, CDC and idempotency keys.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Sharding design review: the capstone shard plan presented and defended.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Find one flow in your capstone that changes data in two services.' },
    ],
  },
};
