// Tier 1 · Advanced System Design (6th semester), week 3: Replication. Lectures 7–9.
module.exports = {
  weekTitle: 'Replication',
  outcomes: [
    { icon: 'LuCopy', t: 'Compare leader-follower, multi-leader and leaderless replication and pick one for a scenario.' },
    { icon: 'LuTimer', t: 'Explain synchronous vs asynchronous replication and what each costs in latency and durability.' },
    { icon: 'LuShieldAlert', t: 'Describe failover, split brain and how fencing prevents two leaders.' },
    { icon: 'LuEye', t: 'Name replication-lag anomalies and fix them with read-your-writes and monotonic reads.' },
    { icon: 'LuScale', t: 'Reason about quorums (R + W > N), linearizability and PACELC trade-offs.' },
  ],
  roadmap: [
    { icon: 'LuActivity', k: 'Week 2', t: 'Observability; load testing', s: 'RED and USE, tracing, SLO alerts, k6.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Replication', s: 'Models, lag, quorums, a Postgres replica lab.' },
    { icon: 'LuGrid3X3', k: 'Week 4', t: 'Partitioning', s: 'Shard keys, consistent hashing, distributed IDs.' },
    { icon: 'LuNetwork', k: 'Weeks 5–16', t: 'Distributed systems in practice', s: 'Transactions, queues, case studies, mocks.' },
  ],
  body: [
    // ---------------- Lecture 7 ----------------
    { type: 'divider', n: 7, icon: 'LuCopy', topics: ['Why replicate', 'Leader-follower, multi-leader, leaderless', 'Synchronous vs asynchronous', 'Failover and split brain'] },
    {
      type: 'cards', title: 'Why keep copies of the data?',
      cards: [
        { icon: 'LuShieldCheck', head: 'Availability', text: 'A node dies; another copy keeps serving.' },
        { icon: 'LuGauge', head: 'Read scaling', text: 'Spread reads across many replicas.', tone: 'sky' },
        { icon: 'LuGlobe', head: 'Latency', text: 'Put a copy close to users in each region.', tone: 'good' },
        { icon: 'LuHardDrive', head: 'Durability', text: 'A disk failure does not lose committed data.', tone: 'warn' },
      ],
    },
    {
      type: 'diagram', title: 'Leader-follower replication',
      visual: { kind: 'boxes', nodes: [
        { id: 'c', x: 0, y: 38, w: 18, h: 24, t: 'App', s: 'writes + reads', tone: 'soft' },
        { id: 'l', x: 36, y: 38, w: 22, h: 24, t: 'Leader', s: 'all writes', tone: 'acc' },
        { id: 'f1', x: 78, y: 4, w: 22, h: 22, t: 'Follower 1', s: 'reads', tone: 'soft' },
        { id: 'f2', x: 78, y: 39, w: 22, h: 22, t: 'Follower 2', s: 'reads', tone: 'soft' },
        { id: 'f3', x: 78, y: 74, w: 22, h: 22, t: 'Follower 3', s: 'other region', tone: 'soft' },
      ], edges: [{ a: 'c', b: 'l', t: 'write' }, { a: 'l', b: 'f1', t: 'log' }, { a: 'l', b: 'f2', t: 'log' }, { a: 'l', b: 'f3', t: 'log' }] },
      side: { head: 'How it works', items: ['One node accepts writes and records them in a log.', 'Followers replay the log in the same order.', 'Reads can go to any follower.', 'PostgreSQL, MySQL and MongoDB all default to this.'] },
    },
    {
      type: 'table', title: 'Three replication models',
      head: ['', 'Leader-follower', 'Multi-leader', 'Leaderless'],
      widths: [0.19, 0.27, 0.27, 0.27],
      firstBold: true,
      rows: [
        ['Writes go to', 'One leader', 'A leader in each region', 'Any W of N nodes'],
        ['Conflicts', 'None (one order)', 'Yes: must resolve', 'Yes: versions, read repair'],
        ['Strength', 'Simple, consistent order', 'Low write latency per region', 'No failover; tolerates node loss'],
        ['Weakness', 'Leader is a bottleneck', 'Conflict resolution is hard', 'Tuning quorums; anomalies'],
        ['Examples', 'PostgreSQL, MySQL', 'Multi-region apps, CouchDB', 'Cassandra, DynamoDB'],
      ],
    },
    {
      type: 'compare', title: 'Synchronous vs asynchronous',
      cols: [
        { head: 'Synchronous', icon: 'LuLock', tone: 'acc', items: ['Leader waits for the follower to confirm', 'No data loss if the leader dies', 'Every write pays the network round trip', 'One slow follower slows all writes'] },
        { head: 'Asynchronous', icon: 'LuZap', tone: 'sky', items: ['Leader confirms immediately', 'Fast writes', 'Followers lag behind', 'Recent writes lost if the leader dies'] },
      ],
      verdict: 'Most systems run semi-synchronous: one synchronous follower for durability, the rest asynchronous.',
    },
    {
      type: 'steps', title: 'Failover, step by step',
      steps: [
        { icon: 'LuHeartPulse', head: 'Detect', text: 'Missed heartbeats for, say, 10–30 seconds.' },
        { icon: 'LuVote', head: 'Elect', text: 'Pick the most up-to-date follower; agree on it.' },
        { icon: 'LuRoute', head: 'Reroute', text: 'Clients and proxies send writes to the new leader.' },
        { icon: 'LuBan', head: 'Fence', text: 'Stop the old leader from accepting writes if it returns.' },
      ],
    },
    {
      type: 'keyidea', icon: 'LuShieldAlert', title: 'Split brain',
      statement: 'Two nodes both believe they are the leader and both accept writes. Data diverges and some is lost.',
      sub: 'Prevent it with a majority vote (an odd number of nodes or a witness) and fencing: an epoch number that makes stale leaders’ writes fail.',
    },
    {
      type: 'quiz', questions: [
        { q: 'With asynchronous replication, if the leader crashes:', options: ['No data can be lost', 'Recent unreplicated writes may be lost', 'All followers crash', 'Reads stop forever'], answer: 1, why: 'The leader confirmed writes before followers received them.' },
        { q: 'Fencing tokens prevent:', options: ['Slow reads', 'An old leader’s writes being accepted', 'Disk failure', 'Network partitions'], answer: 1, why: 'Storage rejects writes carrying an older epoch than the current leader’s.' },
      ],
    },
    // ---------------- Lecture 8 ----------------
    { type: 'divider', n: 8, icon: 'LuEye', topics: ['Replication-lag anomalies', 'Read-your-writes and monotonic reads', 'Quorums: R + W > N', 'Linearizability and PACELC'] },
    {
      type: 'diagram', title: 'Anomaly 1: reading your own write fails',
      visual: { kind: 'seq', actors: ['Asha', 'Leader', 'Follower'], msgs: [
        { a: 0, b: 1, t: 'UPDATE bio = "new"' },
        { a: 1, b: 0, t: 'OK' },
        { a: 0, b: 2, t: 'SELECT bio (a read replica)' },
        { a: 2, b: 0, t: '"old": not replicated yet', tone: 'bad' },
        { a: 1, b: 2, t: 'log arrives 300 ms later', dash: true },
      ] },
      side: { head: 'The fix: read-your-writes', items: ['Read your own profile from the leader.', 'Or for 1 minute after a write.', 'Or wait until the replica has reached your write’s log position.'] },
    },
    {
      type: 'table', title: 'Lag anomalies and their fixes',
      head: ['Anomaly', 'What the user sees', 'Fix'],
      widths: [0.24, 0.4, 0.36],
      firstBold: true,
      rows: [
        ['Read-your-writes', 'Saves a post, refreshes, post is gone', 'Read own data from the leader'],
        ['Monotonic reads', 'A comment appears, then disappears', 'Pin each user to one replica'],
        ['Consistent prefix', 'An answer shows before its question', 'Keep causally related writes in one partition'],
      ],
      note: 'Lag is usually milliseconds, but under load or after a failover it can reach seconds or minutes.',
    },
    {
      type: 'diagram', title: 'Quorums: R + W > N',
      visual: { kind: 'array', rows: [
        { label: 'write W=2', values: ['v2', 'v2', 'v1'], hot: [0, 1] },
        { label: 'read R=2', values: ['v2', 'v2', 'v1'], hot: [1, 2] },
      ], caption: 'N = 3 copies. Any 2 written and any 2 read must share at least one node, so the read sees v2.' },
      side: { head: 'Tuning N, R, W', items: ['N = 3, W = 2, R = 2: the common choice.', 'W = 1: fast writes, weaker reads.', 'R = 1: fast reads, needs W = N for overlap.', 'Still not linearizable on its own: edge cases remain.'] },
    },
    {
      type: 'compare', title: 'Linearizable vs eventually consistent',
      cols: [
        { head: 'Linearizable', icon: 'LuLock', tone: 'acc', items: ['Behaves like one copy', 'Once any read sees a value, later reads do too', 'Needed for locks, unique usernames, balances', 'Costs latency; may refuse requests in a partition'] },
        { head: 'Eventually consistent', icon: 'LuClock', tone: 'sky', items: ['Copies converge if writes stop', 'Reads may be stale for a while', 'Fine for likes, feeds, view counts', 'Fast and highly available'] },
      ],
      verdict: 'Ask per feature: what breaks if this read is two seconds old?',
    },
    {
      type: 'keyidea', icon: 'LuScale', title: 'PACELC',
      statement: 'If there is a Partition, choose Availability or Consistency. Else, choose Latency or Consistency.',
      sub: 'CAP only covers failures. PACELC adds the everyday trade-off: even with a healthy network, stronger consistency costs latency.',
    },
    {
      type: 'table', title: 'PACELC for real systems',
      head: ['System', 'On partition', 'Normally', 'Read as'],
      widths: [0.25, 0.22, 0.22, 0.31],
      firstBold: true,
      rows: [
        ['DynamoDB, Cassandra', 'Availability', 'Latency', 'PA/EL (tunable)'],
        ['PostgreSQL + sync replica', 'Consistency', 'Consistency', 'PC/EC'],
        ['MongoDB (majority)', 'Consistency', 'Latency (reads)', 'PC/EL-ish'],
        ['Spanner', 'Consistency', 'Consistency', 'PC/EC via TrueTime'],
      ],
      note: 'Labels are simplifications: most databases let you tune per query.',
    },
    {
      type: 'quiz', questions: [
        { q: 'N = 3, W = 1, R = 1. Is a read guaranteed to see the latest write?', options: ['Yes', 'No: R + W = 2 is not > 3', 'Only for small values', 'Only if reads go to the leader node'], answer: 1, why: 'The read and write sets may not overlap.' },
        { q: 'A comment appears on refresh, then vanishes on the next refresh. This is a failure of:', options: ['Read-your-writes', 'Monotonic reads', 'Durability', 'Partitioning'], answer: 1, why: 'The second read hit a replica further behind than the first.' },
      ],
    },
    // ---------------- Lecture 9 ----------------
    { type: 'divider', n: 9, icon: 'LuFlaskConical', topics: ['A primary and a replica in Docker', 'Measuring replication lag', 'Reproducing a stale read', 'Timing a failover'] },
    {
      type: 'code', title: 'Primary and replica in Docker Compose', lang: 'yaml', file: 'compose.yaml',
      code: `services:
  primary:
    image: bitnami/postgresql:16
    environment:
      POSTGRESQL_REPLICATION_MODE: master
      POSTGRESQL_REPLICATION_USER: repl
      POSTGRESQL_REPLICATION_PASSWORD: repl_pw
      POSTGRESQL_PASSWORD: app_pw
    ports: ["5432:5432"]

  replica:
    image: bitnami/postgresql:16
    depends_on: [primary]
    environment:
      POSTGRESQL_REPLICATION_MODE: slave
      POSTGRESQL_MASTER_HOST: primary
      POSTGRESQL_REPLICATION_USER: repl
      POSTGRESQL_REPLICATION_PASSWORD: repl_pw
      POSTGRESQL_PASSWORD: app_pw
    ports: ["5433:5432"]`,
      points: ['Streaming replication from the write-ahead log (WAL).', 'Port 5432 is the primary, 5433 the replica.', 'Lab passwords only: never commit real ones.', 'The image names its roles master and slave; we say primary and replica.'],
    },
    {
      type: 'code', title: 'Measure lag and inject it', lang: 'bash', file: 'lag.sh',
      code: `# on the primary: how far behind is each replica?
psql -h localhost -p 5432 -U postgres -c \\
  "SELECT client_addr, replay_lag FROM pg_stat_replication;"

# on the replica: time since the last replayed change
psql -h localhost -p 5433 -U postgres -c \\
  "SELECT now() - pg_last_xact_replay_timestamp() AS lag;"

# inject 500 ms of network delay on the replica
docker compose exec -u root replica \\
  tc qdisc add dev eth0 root netem delay 500ms`,
      codeW: 8.6,
      points: ['pg_stat_replication shows every replica’s lag.', 'tc netem adds delay (the image may need iproute2).', 'Remove it with tc qdisc del dev eth0 root.', 'Record lag before and after.'],
    },
    {
      type: 'steps', title: 'Reproduce a stale read, then fix it',
      steps: [
        { icon: 'LuPencil', head: 'Write', text: 'UPDATE on the primary, note the time.' },
        { icon: 'LuEye', head: 'Read fast', text: 'Immediately SELECT from the replica: see the old value.' },
        { icon: 'LuRoute', head: 'Fix', text: 'Route the user’s own reads to the primary for a short window.' },
        { icon: 'LuCheck', head: 'Prove', text: 'Rerun 20 times: zero stale reads for that user.' },
      ],
    },
    {
      type: 'stat', title: 'What to record in the lab',
      lead: 'Typical results on a laptop (illustrative): yours will differ, so measure them.',
      stats: [
        { value: '< 10 ms', label: 'replication lag when idle; about 500 ms with injected delay' },
        { value: '17 / 20', label: 'stale reads straight after a write, before the fix; 0 / 20 after' },
        { value: '≈ 15 s', label: 'failover by hand: stop the primary to the first successful write' },
      ],
    },
    {
      type: 'lab', title: 'Replication lab', ref: 'L9 lab', time: '90 min',
      goal: 'See replication lag, stale reads and failover with your own eyes.',
      steps: [
        'Start the primary and replica; create a table on the primary and confirm it appears on the replica.',
        'Measure lag idle, then with 500 ms of injected delay.',
        'Reproduce a stale read 20 times, add read-your-writes routing, and show zero stale reads.',
        'Stop the primary, promote the replica, and time how long writes were unavailable.',
      ],
      deliver: 'Replication lab: lag numbers, stale-read counts before and after, and failover time.',
      visual: { kind: 'terminal', title: 'promote replica', lines: ['$ docker compose stop primary', '$ docker compose exec replica \\', '    pg_ctl promote -D \\', '    /bitnami/postgresql/data', 'server promoting'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'You see a stale read on the replica right after a write. The best first fix for a profile page is:', options: ['Add more replicas', 'Read the user’s own profile from the primary', 'Turn off replication', 'Cache it for an hour'], answer: 1, why: 'Read-your-writes: the writer reads from the node that has the write.' },
        { q: 'Why does a 2-node cluster struggle with automatic failover?', options: ['Too expensive', 'Neither node can form a majority alone', 'Postgres forbids it', 'Replication is too fast'], answer: 1, why: 'With 2 nodes, a partition leaves each side with 1 of 2 votes: no safe majority.' },
      ],
    },
    {
      type: 'mistakes', title: 'Replication mistakes in design reviews',
      items: [
        { bad: 'Assuming replicas are always up to date.', fix: 'Name the lag you can tolerate per feature.' },
        { bad: 'Reading balances or stock from a replica.', fix: 'Read critical values from the leader.' },
        { bad: 'Two nodes and automatic failover.', fix: 'Use three nodes or a witness, so a majority decides.' },
        { bad: 'Never testing failover.', fix: 'Practise it, timed, like this lab.' },
      ],
    },
  ],
  recap: [
    'Replication buys availability, read scale, lower latency and durability; leader-follower is the default.',
    'Synchronous protects data but slows writes; asynchronous is fast but can lose recent writes.',
    'Failover needs detection, election, rerouting and fencing to avoid split brain.',
    'Lag causes stale reads: fix with read-your-writes and monotonic reads.',
    'Quorums need R + W > N; PACELC reminds us consistency costs latency even without failures.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Pick a model for chat, banking and analytics.', 'Draw failover for a 3-node cluster.'] },
    { level: 'Core', items: ['The consistency drill.', 'The replication lab.'] },
    { level: 'Stretch', items: ['Add a synchronous replica and measure write latency.', 'Explain one real outage caused by split brain.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGrid3X3', k: 'Next week', t: 'Partitioning: shard keys, hot partitions, consistent hashing, rebalancing and distributed IDs.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Replication lab: lag, stale reads fixed, failover timed.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Estimate your capstone’s largest table in rows and GB a year from now.' },
    ],
  },
};
