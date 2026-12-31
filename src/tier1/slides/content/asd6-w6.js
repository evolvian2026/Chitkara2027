// Tier 1 · Advanced System Design (6th semester), week 6: Time and consensus. Lectures 16–18.
module.exports = {
  weekTitle: 'Time and consensus',
  outcomes: [
    { icon: 'LuClock', t: 'Explain why wall clocks cannot order events across machines, and how much they drift.' },
    { icon: 'LuListOrdered', t: 'Use Lamport clocks, vector clocks and hybrid logical clocks to order and detect concurrent events.' },
    { icon: 'LuTriangleAlert', t: 'Show how last-write-wins silently loses data, and what to use instead.' },
    { icon: 'LuVote', t: 'Walk through Raft: leader election, log replication, quorums and safety.' },
    { icon: 'LuLock', t: 'Build leader election on etcd with leases, and protect writes with fencing tokens.' },
  ],
  roadmap: [
    { icon: 'LuArrowLeftRight', k: 'Week 5', t: 'Distributed transactions', s: 'Sagas, outbox, CDC, idempotency.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Time and consensus', s: 'Clocks, Raft, leases, fencing tokens.' },
    { icon: 'LuRadio', k: 'Week 7', t: 'Event streaming', s: 'Kafka: partitions, consumer groups, delivery.' },
    { icon: 'LuNetwork', k: 'Weeks 8–16', t: 'Caching to mocks', s: 'Caches, case studies, interviews.' },
  ],
  body: [
    // ---------------- Lecture 16 ----------------
    { type: 'divider', n: 16, icon: 'LuClock', topics: ['Clock skew and NTP', 'Lamport clocks', 'Vector clocks', 'Hybrid logical clocks and LWW'] },
    {
      type: 'diagram', title: 'Two servers, two clocks, one wrong order',
      visual: { kind: 'seq', actors: ['Server A (clock +80 ms)', 'Database', 'Server B (clock correct)'], msgs: [
        { a: 0, b: 1, t: 'write x = 1   ts 10:00:00.180' },
        { a: 2, b: 1, t: 'write x = 2   ts 10:00:00.150 (really later)', tone: 'bad' },
        { a: 1, b: 1, t: 'LWW keeps x = 1: the newer write is lost', tone: 'bad' },
      ] },
      side: { head: 'Clocks drift', items: ['Quartz drifts ~10–100 ppm: up to ~9 s a day unsynced.', 'NTP keeps it to milliseconds, not zero.', 'Clocks can jump backwards after a sync.', 'Never order cross-machine events by wall time alone.'] },
    },
    {
      type: 'keyidea', icon: 'LuListOrdered', title: 'Lamport clock: a counter that respects cause and effect',
      statement: 'Each process keeps a counter. Increment it on every event; send it with every message; on receive, set it to max(local, received) + 1.',
      sub: 'If A happened before B, then L(A) < L(B). The reverse is not true: a smaller number does not prove causality.',
    },
    {
      type: 'table', title: 'Lamport clocks, traced',
      head: ['Step', 'Process P1', 'Process P2', 'Rule applied'],
      widths: [0.1, 0.26, 0.26, 0.38],
      rows: [
        ['1', 'local event → 1', '0', 'increment'],
        ['2', 'send m (ts 2) → 2', '0', 'increment, attach'],
        ['3', '2', 'local event → 1', 'increment'],
        ['4', '2', 'receive m → max(1, 2) + 1 = 3', 'max + 1'],
        ['5', 'local event → 3', '3', 'equal numbers: break ties by process id'],
      ],
      note: 'P1 step 5 and P2 step 4 both read 3 but are concurrent: Lamport clocks cannot tell you that.',
    },
    {
      type: 'diagram', title: 'Vector clocks detect concurrency',
      visual: { kind: 'grid', rows: [['Asha', '[1, 0, 0]', 'cart = {book}'], ['Ravi (saw Asha)', '[1, 1, 0]', 'cart = {book, pen}'], ['Neel (did not)', '[1, 0, 1]', 'cart = {book, bag}']], hot: [[1, 1], [2, 1]], colHead: ['Writer', 'Vector [A, R, N]', 'Value'], caption: '[1,1,0] vs [1,0,1]: neither ≤ the other, so the writes are concurrent.' },
      side: { head: 'Compare element by element', items: ['V1 ≤ V2 in every slot: V1 happened before.', 'Some bigger, some smaller: concurrent.', 'Concurrent: keep both (siblings) and merge.', 'Merged cart: {book, pen, bag}.'] },
    },
    {
      type: 'compare', title: 'Hybrid logical clocks vs last-write-wins',
      cols: [
        { head: 'Last-write-wins (LWW)', icon: 'LuTriangleAlert', tone: 'bad', items: ['Keep the value with the biggest timestamp', 'Skewed clock: a real later write loses', 'Concurrent writes: one vanishes silently', 'OK only for caches and idempotent sets'] },
        { head: 'Hybrid logical clock (HLC)', icon: 'LuClock', tone: 'good', items: ['Physical time + a logical counter', 'Close to wall time, yet causally ordered', 'Fits in 64 bits; used by CockroachDB, YugabyteDB', 'Still pair with conflict handling for concurrency'] },
      ],
      verdict: 'For data people care about, detect concurrent writes (versions, vector clocks, CRDTs) instead of letting a timestamp pick.',
    },
    {
      type: 'quiz', questions: [
        { q: 'P2’s Lamport clock is 4 and it receives a message stamped 7. Its new value:', options: ['5', '7', '8', '11'], answer: 2, why: 'max(4, 7) + 1 = 8.' },
        { q: 'Vector clocks [2, 1, 0] and [1, 2, 0] are:', options: ['First happened before second', 'Second happened before first', 'Concurrent', 'Equal'], answer: 2, why: 'Each is bigger in one slot, so neither happened before the other.' },
      ],
    },
    // ---------------- Lecture 17 ----------------
    { type: 'divider', n: 17, icon: 'LuVote', topics: ['Why consensus', 'Leader election', 'Log replication and commit', 'Quorums and where Raft runs'] },
    {
      type: 'keyidea', icon: 'LuVote', title: 'Consensus: several machines agree on one ordered log',
      statement: 'If every replica applies the same commands in the same order, they all end in the same state. Raft makes a majority agree on that order, even while machines crash and restart.',
      sub: 'It tolerates crashed or slow nodes, not lying ones (that is Byzantine fault tolerance).',
    },
    {
      type: 'diagram', title: 'Raft roles and terms',
      visual: { kind: 'cycle', items: [{ t: 'Follower', s: 'listens for heartbeats' }, { t: 'Candidate', s: 'timeout: term + 1, ask for votes' }, { t: 'Leader', s: 'majority of votes: sends heartbeats' }], center: 'One leader per term' },
      side: { head: 'Election rules', items: ['Election timeout is random: 150–300 ms.', 'Each node votes once per term.', 'Votes only for a log at least as up to date.', 'Higher term seen: step down to follower.'] },
    },
    {
      type: 'diagram', title: 'Log replication: commit on a majority',
      visual: { kind: 'seq', actors: ['Client', 'Leader', 'Follower 1', 'Follower 2'], msgs: [
        { a: 0, b: 1, t: 'SET x = 5' },
        { a: 1, b: 2, t: 'AppendEntries (term 3, index 8)' },
        { a: 1, b: 3, t: 'AppendEntries (term 3, index 8)' },
        { a: 2, b: 1, t: 'ok', tone: 'good' },
        { a: 1, b: 0, t: 'committed (2 of 3 have it)', tone: 'good' },
      ] },
      side: { head: 'Committed means safe', items: ['Leader appends, then replicates.', 'Majority stored it: committed, then applied.', 'Follower 2 catches up later.', 'A committed entry survives any later leader.'] },
    },
    {
      type: 'steps', title: 'The leader crashes: what happens next',
      steps: [
        { icon: 'LuHeartCrack', head: 'Silence', text: 'Followers stop getting heartbeats.' },
        { icon: 'LuTimer', head: 'Timeout', text: 'The first to time out becomes a candidate for term 4.' },
        { icon: 'LuVote', head: 'Votes', text: 'Majority votes, only from nodes whose log is not newer.' },
        { icon: 'LuCrown', head: 'New leader', text: 'Repairs followers’ logs; uncommitted entries may be dropped.' },
      ],
    },
    {
      type: 'table', title: 'Quorum sizes',
      head: ['Cluster size', 'Majority', 'Failures tolerated', 'Note'],
      widths: [0.2, 0.18, 0.24, 0.38],
      firstBold: true,
      rows: [
        ['3', '2', '1', 'Common default'],
        ['4', '3', '1', 'No gain over 3; avoid even sizes'],
        ['5', '3', '2', 'Survive one failure during maintenance'],
        ['7', '4', '3', 'Slower writes; rarely worth it'],
      ],
      note: 'Tolerated failures = ⌊(n − 1) / 2⌋. More nodes add safety, not speed: every write waits for a majority.',
    },
    {
      type: 'cards', title: 'Where Raft runs in systems you will use',
      cards: [
        { icon: 'LuBoxes', head: 'etcd', text: 'Kubernetes stores all cluster state here.' },
        { icon: 'LuRadio', head: 'Kafka KRaft', text: 'Controller quorum replaces ZooKeeper.', tone: 'sky' },
        { icon: 'LuDatabase', head: 'CockroachDB, TiKV', text: 'One Raft group per range of keys.', tone: 'good' },
        { icon: 'LuKeyRound', head: 'Consul, Vault', text: 'Service catalogue and secrets.', tone: 'warn' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'A 5-node Raft cluster loses 2 nodes. Can it still commit writes?', options: ['No', 'Yes, 3 of 5 is still a majority', 'Only reads', 'Only if the leader survived'], answer: 1, why: '3 is a majority of 5; a new leader can be elected if needed.' },
        { q: 'Why avoid a 4-node cluster?', options: ['Raft forbids it', 'It tolerates only 1 failure, the same as 3 nodes', 'It is too fast', 'Elections never finish'], answer: 1, why: 'Majority of 4 is 3, so only one node may fail.' },
      ],
    },
    // ---------------- Lecture 18 ----------------
    { type: 'divider', n: 18, icon: 'LuLock', topics: ['Leases', 'Leader election on etcd', 'Fencing tokens', 'When not to use a lock'] },
    {
      type: 'keyidea', icon: 'LuTimer', title: 'A lease is a lock that expires',
      statement: 'The holder must renew it before its TTL runs out. If the holder crashes, the lease expires and someone else can take over, with no human needed.',
      sub: 'The catch: a paused process may still believe it holds a lease that has already expired.',
    },
    {
      type: 'code', title: 'Leader election on etcd', lang: 'py', file: 'leader.py',
      code: `import etcd3

client = etcd3.client(host="etcd", port=2379)
lease = client.lease(ttl=10)              # renew well within 10 s

election = client.election("/jobs/report-leader")
election.campaign(b"worker-ravi", lease=lease)   # blocks until leader
print("I am the leader")

while True:
    lease.refresh()                       # keep-alive every 3 s
    run_report_step(token=election.revision)   # fencing token
    time.sleep(3)`,
      codeW: 8.4,
      points: ['Only one campaigner wins; others wait.', 'Crash: lease expires in 10 s, next one wins.', 'Each win gets a higher revision number.', 'Use it for cron-style jobs that must run once.'],
    },
    {
      type: 'diagram', title: 'Why you need fencing tokens',
      visual: { kind: 'seq', actors: ['Worker A', 'Lock service', 'Worker B', 'Storage'], msgs: [
        { a: 0, b: 1, t: 'acquire → token 33' },
        { a: 0, b: 0, t: 'GC pause 15 s… lease expires', tone: 'bad' },
        { a: 2, b: 1, t: 'acquire → token 34' },
        { a: 2, b: 3, t: 'write (token 34) ✓', tone: 'good' },
        { a: 0, b: 3, t: 'write (token 33) ✗ rejected: 33 < 34', tone: 'bad' },
      ] },
      side: { head: 'Storage checks the token', items: ['Tokens only increase.', 'Storage remembers the highest token seen.', 'Lower token: reject the write.', 'Without it, A and B both write.'] },
    },
    {
      type: 'code', title: 'The storage side of fencing', lang: 'sql', file: 'fenced_write.sql',
      code: `-- each resource remembers the highest token it has accepted
UPDATE reports
SET    body = $1,
       fence_token = $2
WHERE  id = $3
  AND  fence_token < $2;      -- reject stale holders

-- 0 rows updated → our lease is stale: stop and step down`,
      points: ['One conditional write does the check.', 'Works with any store that has compare-and-set.', 'The lock service alone cannot protect you.', 'etcd revision or a counter can be the token.'],
    },
    {
      type: 'compare', title: 'Do you really need a distributed lock?',
      cols: [
        { head: 'Use one', icon: 'LuLock', tone: 'acc', items: ['Exactly one scheduler or leader', 'Expensive work you must not repeat', 'Always with leases and fencing', 'Backed by etcd, ZooKeeper or Consul'] },
        { head: 'Prefer something simpler', icon: 'LuLightbulb', tone: 'good', items: ['Idempotent work: just let it run twice', 'One row: SELECT … FOR UPDATE or a version check', 'Queues: one consumer per partition', 'Redis lock alone: fine for efficiency, not correctness'] },
      ],
      verdict: 'Ask first: what breaks if two workers run at once? If nothing, skip the lock.',
    },
    {
      type: 'mistakes', title: 'Time and locking mistakes we see most',
      items: [
        { bad: 'Ordering events across servers by timestamp.', fix: 'Logical clocks, versions or a single sequencer.' },
        { bad: 'LWW on data users edit concurrently.', fix: 'Detect concurrency; merge or keep siblings.' },
        { bad: 'A lock without a TTL.', fix: 'Leases that expire, renewed by the holder.' },
        { bad: 'Trusting the lock after a pause.', fix: 'Fencing tokens checked by the storage.' },
      ],
    },
    {
      type: 'lab', title: 'Leader election demo', ref: 'L18 practice', time: '75 min',
      goal: 'Three workers elect one leader on etcd; killing it hands over within the lease TTL, and a stale leader’s write is rejected.',
      steps: [
        'Start a 3-node etcd cluster with docker compose.',
        'Run three workers; confirm exactly one prints “I am the leader”.',
        'Kill the leader; time the handover; it should be under 10 s.',
        'Pause a leader (SIGSTOP) past its TTL, resume it, and show its fenced write is rejected.',
      ],
      deliver: 'Leader election demo: recording or logs of handover and a rejected stale write.',
      visual: { kind: 'terminal', title: 'workers', lines: ['w1: leader (token 41)', '$ docker kill w1', 'w3: leader (token 42) +9.6s', '$ kill -CONT w2-old', 'w2: write token 40 rejected', 'w2: stepping down'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Storage last accepted token 51. A write arrives with token 49. It should:', options: ['Accept it', 'Reject it', 'Accept and log', 'Wait'], answer: 1, why: 'A lower token means a newer holder exists; the old one is stale.' },
        { q: 'A report job is idempotent and harmless if run twice. A distributed lock is:', options: ['Required', 'Probably not needed', 'Needed with Raft', 'Needed with LWW'], answer: 1, why: 'If two runs break nothing, a lock only adds complexity.' },
      ],
    },
  ],
  recap: [
    'Wall clocks drift and jump; never order cross-machine events by timestamp alone.',
    'Lamport clocks give a causal order; vector clocks also detect concurrent writes.',
    'Last-write-wins loses data silently; HLC plus conflict handling is safer.',
    'Raft: random timeouts elect a leader; an entry commits once a majority stores it.',
    'Leases expire so others can take over; fencing tokens stop stale holders writing.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Trace Lamport clocks for 6 events.', 'Compare 4 vector clock pairs.'] },
    { level: 'Core', items: ['Raft walkthrough on the visualiser.', 'Leader election demo with fencing.'] },
    { level: 'Stretch', items: ['Implement an HLC in 30 lines.', 'Read the Raft paper, sections 5.1–5.4.'] },
  ],
  next: {
    cards: [
      { icon: 'LuRadio', k: 'Next week', t: 'Event streaming with Kafka: topics, partitions, consumer groups, ordering and delivery guarantees.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Leader election demo: handover and a rejected stale write.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'List the events your capstone produces and who needs to react to each.' },
    ],
  },
};
