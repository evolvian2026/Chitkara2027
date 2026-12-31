// Tier 1 · Advanced System Design (6th semester), week 7: Event streaming. Lectures 19–21.
module.exports = {
  weekTitle: 'Event streaming',
  outcomes: [
    { icon: 'LuRadio', t: 'Explain Kafka topics, partitions, replicas and the in-sync replica set, and what acks=all buys.' },
    { icon: 'LuListOrdered', t: 'Choose a partition key that gives ordering where it matters, and avoid hot partitions.' },
    { icon: 'LuUsers', t: 'Scale consumers with groups, survive rebalances, and turn retries into at-least-once with idempotent handlers.' },
    { icon: 'LuHistory', t: 'Rebuild state from events, serve reads from a CQRS model, and window and join streams.' },
    { icon: 'LuWrench', t: 'Run the lab: watch consumer lag, use a dead-letter topic, and reprocess from an offset.' },
  ],
  roadmap: [
    { icon: 'LuClock', k: 'Week 6', t: 'Time and consensus', s: 'Clocks, Raft, leases, fencing tokens.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Event streaming', s: 'Kafka, event sourcing, CQRS, streams.' },
    { icon: 'LuDatabaseZap', k: 'Week 8', t: 'Caching at scale', s: 'Redis Cluster, CDC; mid-semester test.' },
    { icon: 'LuNetwork', k: 'Weeks 9–16', t: 'Resilience to mocks', s: 'Resilience, case studies, interviews.' },
  ],
  body: [
    // ---------------- Lecture 19 ----------------
    { type: 'divider', n: 19, icon: 'LuRadio', topics: ['Partitions, replicas, ISR', 'Idempotent producers', 'Consumer groups and rebalancing', 'Ordering per key; compaction'] },
    {
      type: 'keyidea', icon: 'LuScrollText', title: 'Kafka is a replicated, append-only log',
      statement: 'Producers append records to the end of a partition. Each record gets an offset. Consumers read at their own pace and remember how far they got. Nothing is deleted on read.',
      sub: 'That is why many teams can read the same events, and why you can replay history.',
    },
    {
      type: 'diagram', title: 'A topic is split into partitions',
      visual: { kind: 'grid', colHead: ['offset 0', '1', '2', '3', '4', '5'], rows: [['o-17 placed', 'o-42 placed', 'o-17 paid', 'o-17 shipped', '', ''], ['o-08 placed', 'o-08 paid', 'o-91 placed', '', '', ''], ['o-33 placed', 'o-50 placed', 'o-33 paid', 'o-50 paid', 'o-33 shipped', '']], hot: [[0, 0], [0, 2], [0, 3]], caption: 'Topic orders, 3 partitions, key = order ID: every event for o-17 lands in partition 0, in order.' },
      side: { head: 'The rules', items: ['partition = hash(key) mod partitions.', 'Order is kept within a partition only.', 'Same key → same partition → ordered.', 'More partitions → more parallelism.'] },
    },
    {
      type: 'table', title: 'Replicas and the in-sync replica set',
      head: ['Setting', 'Typical value', 'What it means'],
      widths: [0.3, 0.2, 0.5],
      firstBold: true,
      rows: [
        ['replication.factor', '3', 'Each partition lives on three brokers: one leader, two followers'],
        ['ISR', 'Leader + caught-up followers', 'Only replicas in the ISR can become leader'],
        ['acks (producer)', 'all', 'A write succeeds once every ISR member has it'],
        ['min.insync.replicas', '2', 'With acks=all, refuse writes if fewer than 2 are in sync'],
        ['unclean.leader.election', 'false', 'Never elect an out-of-date replica: no silent data loss'],
      ],
      note: 'RF 3 + min.insync 2 + acks=all: one broker can fail with no data loss and writes keep working.',
    },
    {
      type: 'code', title: 'An idempotent producer', lang: 'py', file: 'producer.py',
      code: `import json
from confluent_kafka import Producer

p = Producer({
    "bootstrap.servers": "localhost:9092",
    "enable.idempotence": True,     # no duplicates on retry
    "acks": "all",                  # wait for the ISR
})

def on_delivery(err, msg):
    if err: log.error("send failed", err=str(err))

def publish(event: dict):
    p.produce("orders", key=event["order_id"],
              value=json.dumps(event).encode(), on_delivery=on_delivery)
    p.poll(0)                       # serve delivery callbacks

# at shutdown: p.flush()`,
      codeW: 8.4,
      points: ['Idempotence: producer ID + sequence numbers.', 'The broker drops a retried duplicate.', 'Key by order ID to keep its events ordered.', 'Default on in recent Kafka clients; set it anyway.'],
    },
    {
      type: 'diagram', title: 'Consumer groups share the partitions',
      visual: { kind: 'boxes', nodes: [
        { id: 'p0', x: 2, y: 6, w: 22, h: 18, t: 'partition 0' },
        { id: 'p1', x: 2, y: 40, w: 22, h: 18, t: 'partition 1' },
        { id: 'p2', x: 2, y: 74, w: 22, h: 18, t: 'partition 2' },
        { id: 'c1', x: 44, y: 14, w: 22, h: 20, t: 'billing-1', tone: 'acc' },
        { id: 'c2', x: 44, y: 64, w: 22, h: 20, t: 'billing-2', tone: 'acc' },
        { id: 'e1', x: 78, y: 38, w: 20, h: 20, t: 'emails-1', s: 'another group', tone: 'sky' },
      ], edges: [{ a: 'p0', b: 'c1' }, { a: 'p1', b: 'c1' }, { a: 'p2', b: 'c2' }, { a: 'c1', b: 'e1', t: 'also reads all 3' }] },
      side: { head: 'Rules', items: ['In one group, each partition has one consumer.', 'Each group gets every event.', 'More consumers than partitions: some sit idle.', 'Partitions cap a group’s parallelism.'] },
    },
    {
      type: 'table', title: 'Rebalancing: what happens and how to soften it',
      head: ['Trigger', 'Effect', 'Mitigation'],
      widths: [0.28, 0.36, 0.36],
      firstBold: true,
      rows: [
        ['A consumer joins or leaves', 'Partitions are reassigned', 'cooperative-sticky: only moved ones pause'],
        ['A consumer is slow', 'Misses max.poll.interval.ms; kicked out', 'Smaller batches; process faster'],
        ['A pod restarts in a deploy', 'Two rebalances: leave, then join', 'Static membership: group.instance.id'],
        ['Partitions added to the topic', 'Keys may map to new partitions', 'Plan the count up front'],
      ],
    },
    {
      type: 'compare', title: 'Delete or compact?',
      cols: [
        { head: 'cleanup.policy = delete', icon: 'LuTrash2', tone: 'sky', items: ['Keep records for a time or size', 'retention.ms = 7 days, say', 'For event history and streams', 'Old events are gone after that'] },
        { head: 'cleanup.policy = compact', icon: 'LuArchive', tone: 'acc', items: ['Keep the latest value per key', 'A null value (tombstone) deletes a key', 'For current state: prices, profiles', 'Lets a new service load full state'] },
      ],
      verdict: 'History topics delete by age; state topics compact by key.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Order o-17’s events must be processed in order. Which key?', options: ['A random UUID', 'The order ID', 'The timestamp', 'No key'], answer: 1, why: 'Same key → same partition → read in the order written.' },
        { q: 'A topic has 6 partitions; the group has 8 consumers. How many are idle?', options: ['0', '2', '6', '8'], answer: 1, why: 'Each partition goes to one consumer in a group; 2 have nothing to read.' },
      ],
    },
    // ---------------- Lecture 20 ----------------
    { type: 'divider', n: 20, icon: 'LuHistory', topics: ['Rebuilding state from events', 'CQRS read models', 'Windows and joins', 'Schema evolution'] },
    {
      type: 'keyidea', icon: 'LuHistory', title: 'Event sourcing: the log is the truth',
      statement: 'Instead of storing the current row, store every change as an event. Current state is a fold over the events. You get a full audit trail, and you can rebuild any past state.',
      sub: 'The cost: replay time, schema care, and every read needing a projection.',
    },
    {
      type: 'code', title: 'State is a fold over events', lang: 'py', file: 'order_state.py',
      code: `from functools import reduce

def apply(state: dict, e: dict) -> dict:
    match e["type"]:
        case "OrderPlaced":
            return {"status": "placed", "total": e["total"], "paid": 0}
        case "ItemAdded":
            return {**state, "total": state["total"] + e["amount"]}
        case "PaymentTaken":
            return {**state, "paid": state["paid"] + e["amount"],
                    "status": "paid"}
        case "OrderShipped":
            return {**state, "status": "shipped"}
    return state                       # ignore unknown types

order = reduce(apply, events_for("o-17"), {})
# {'status': 'shipped', 'total': 1500, 'paid': 1500}`,
      codeW: 8.4,
      points: ['apply is pure: easy to test.', 'Replay the first 2 events: status placed, total 1500.', 'Snapshots every N events speed up replay.', 'Unknown types are skipped, so old code survives.'],
    },
    {
      type: 'diagram', title: 'CQRS: write one way, read another',
      visual: { kind: 'flow', steps: [{ t: 'Command', s: 'POST /orders' }, { t: 'Write model', s: 'validate, append event' }, { t: 'Kafka', s: 'orders topic' }, { t: 'Projector', s: 'consumer group' }, { t: 'Read model', s: 'orders_by_user table' }] },
      side: { head: 'Why split them', items: ['Reads and writes scale apart.', 'Each read model fits one screen.', 'Several read models from one log.', 'Reads lag a little: say so in the UI.'] },
    },
    {
      type: 'table', title: 'Stream windows',
      head: ['Window', 'Shape', 'Example'],
      widths: [0.2, 0.38, 0.42],
      firstBold: true,
      rows: [
        ['Tumbling', 'Fixed size, no overlap', 'Orders per minute: 0–60 s, 60–120 s …'],
        ['Hopping', 'Fixed size, overlapping', '5-minute window every 1 minute'],
        ['Sliding', 'Moves with each event', 'Payments in the last 10 minutes per card'],
        ['Session', 'Closes after a gap of inactivity', 'One browsing session, 30-minute gap'],
      ],
      note: 'Events at 10, 35, 59, 61, 118 and 125 s → tumbling 1-minute counts 3, 2, 1. Late events need a grace period.',
    },
    {
      type: 'table', title: 'Joining streams',
      head: ['Join', 'Left', 'Right', 'Result'],
      widths: [0.2, 0.25, 0.25, 0.3],
      firstBold: true,
      rows: [
        ['Stream–stream', 'orders', 'payments', 'Paid orders, within a 15-minute window'],
        ['Stream–table', 'orders', 'customers (compacted)', 'Each order enriched with the customer tier'],
        ['Table–table', 'customers', 'addresses', 'A live customer profile'],
      ],
      note: 'Both sides must be keyed and partitioned the same way (co-partitioned), or a repartition step is needed.',
    },
    {
      type: 'table', title: 'Schema evolution without breaking consumers',
      head: ['Change', 'Backward compatible?', 'Do this'],
      widths: [0.34, 0.24, 0.42],
      firstBold: true,
      rows: [
        ['Add a field with a default', 'Yes', 'The usual way to evolve'],
        ['Remove a field with a default', 'Yes', 'Readers fall back to the default'],
        ['Rename a field', 'No', 'Add the new field; deprecate the old'],
        ['Change a field’s type', 'No', 'New field, or a new versioned topic'],
      ],
      note: 'A schema registry (Avro or Protobuf) rejects incompatible schemas at deploy time, not in production.',
    },
    {
      type: 'quiz', questions: [
        { q: 'The orders-by-user screen is slow because it scans the event log. CQRS fix?', options: ['Bigger brokers', 'A projector that keeps an orders_by_user table', 'Fewer partitions', 'Delete old events'], answer: 1, why: 'A read model built from the log serves the screen directly.' },
        { q: 'Which change is safe under backward compatibility?', options: ['Rename total to amount', 'Add currency with default "INR"', 'Change total from int to string', 'Remove order_id with no default'], answer: 1, why: 'A new field with a default can be read from old records.' },
      ],
    },
    // ---------------- Lecture 21 ----------------
    { type: 'divider', n: 21, icon: 'LuWrench', topics: ['At-least-once consumers', 'Scaling a group; watching lag', 'Dead-letter topics', 'Reprocessing from an offset'] },
    {
      type: 'code', title: 'A consumer: process, then commit', lang: 'py', file: 'billing_consumer.py',
      code: `c = Consumer({
    "bootstrap.servers": "localhost:9092",
    "group.id": "billing",
    "enable.auto.commit": False,          # we commit ourselves
    "auto.offset.reset": "earliest",
    "partition.assignment.strategy": "cooperative-sticky",
})
c.subscribe(["orders"])
while True:
    msg = c.poll(1.0)
    if msg is None or msg.error():
        continue
    try:
        handle(json.loads(msg.value()))  # must be idempotent
    except Exception as e:
        send_to_dlq(msg, e)              # never block the partition
    c.commit(message=msg, asynchronous=False)`,
      codeW: 8.4,
      points: ['Commit after processing: at-least-once.', 'A crash before commit means a redelivery.', 'So handle() must be safe to run twice.', 'Week 5: an idempotency key table.'],
    },
    {
      type: 'compare', title: 'Delivery guarantees',
      cols: [
        { head: 'At-most-once', icon: 'LuTriangleAlert', tone: 'warn', items: ['Commit, then process', 'A crash loses the event', 'Fine for metrics you can miss', 'Simplest'] },
        { head: 'At-least-once', icon: 'LuCircleCheck', tone: 'good', items: ['Process, then commit', 'A crash repeats the event', 'Make handlers idempotent', 'The usual default'] },
      ],
      verdict: 'Exactly-once inside Kafka needs transactions (read-process-write); across a database, use idempotency keys.',
    },
    {
      type: 'diagram', title: 'Watching consumer lag',
      visual: { kind: 'terminal', title: 'kafka-consumer-groups --describe', lines: ['GROUP   PART CURRENT  END   LAG', 'billing 0    10412  10420    8', 'billing 1     9876  12950 3074', 'billing 2    11003  11005    2', '# partition 1 is falling behind'] },
      side: { head: 'Reading it', items: ['Lag = end offset − committed offset.', 'One partition lagging: hot key or slow event.', 'All lagging: add consumers, up to partitions.', 'Alert on lag that keeps growing.'] },
    },
    {
      type: 'steps', title: 'A dead-letter topic, end to end',
      steps: [
        { icon: 'LuCircleX', head: 'Fail', text: 'handle() throws on a bad event.' },
        { icon: 'LuRepeat', head: 'Retry a little', text: '3 tries with backoff for transient errors.' },
        { icon: 'LuInbox', head: 'Park it', text: 'Send to orders.dlq with the error in a header.' },
        { icon: 'LuWrench', head: 'Fix and replay', text: 'Fix the code; republish the DLQ events.' },
      ],
    },
    {
      type: 'code', title: 'Reprocess from an offset', lang: 'bash', file: 'terminal',
      code: `# 1. stop every consumer (the reset needs an empty group)
kubectl scale deploy/billing --replicas=0

# 2. preview, then apply the reset
kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --group billing --topic orders:1 \\
  --reset-offsets --to-offset 9800 --dry-run     # then --execute

# or by time, for every partition:
#   --topic orders --to-datetime 2027-03-05T10:00:00.000

# 3. start again; events from 9800 are processed again
kubectl scale deploy/billing --replicas=3`,
      codeW: 8.6,
      points: ['Only safe with idempotent handlers.', 'Always --dry-run first.', 'A new group ID is another way to replay.', 'Log why and when you reset.'],
    },
    {
      type: 'mistakes', title: 'Streaming mistakes we see in designs',
      items: [
        { bad: 'One partition “for ordering”.', fix: 'Order per key; many partitions.' },
        { bad: 'Auto-commit with side effects.', fix: 'Commit after processing; idempotent handlers.' },
        { bad: 'A poison event retried forever.', fix: 'Bounded retries, then a DLQ.' },
        { bad: 'Celebrity key on one partition.', fix: 'Salt the key, or split that entity.' },
      ],
    },
    {
      type: 'lab', title: 'Kafka lab: lag, DLQ and replay', ref: 'L19–L21 practice', time: '75 min',
      goal: 'Run a local Kafka, scale a consumer group, break it on purpose, and recover without losing or double-charging an order.',
      steps: [
        'Create orders with 3 partitions, RF 1 locally; produce 10,000 keyed events.',
        'Run 1, then 3 billing consumers; record lag each time.',
        'Inject 5 malformed events; confirm they land in orders.dlq.',
        'Reset one partition to an earlier offset; show no double charges.',
      ],
      deliver: 'Kafka lab: lag before and after scaling, DLQ count, replay evidence; capstone partition plan.',
      visual: { kind: 'terminal', title: 'lab-notes.md', lines: ['1 consumer : lag peak 9,600', '3 consumers: lag peak 1,100', 'DLQ        : 5 events', 'replay p1  : 600 events', 'charges    : 0 duplicates', 'key        : order_id'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Lag is high on partition 1 only. Most likely cause?', options: ['Too few brokers', 'A hot key or one slow event on that partition', 'Too many partitions', 'acks=all'], answer: 1, why: 'Uniform load would lag everywhere; one partition points at its keys or a stuck event.' },
        { q: 'Before resetting a group’s offsets you must:', options: ['Delete the topic', 'Stop every consumer in the group', 'Add partitions', 'Turn off idempotence'], answer: 1, why: 'The reset tool refuses while the group has active members.' },
      ],
    },
  ],
  recap: [
    'Kafka is a replicated log: order within a partition, partitions for parallelism.',
    'RF 3, min.insync.replicas 2 and acks=all survive a broker failure; idempotent producers stop retry duplicates.',
    'One consumer per partition per group; cooperative-sticky and static membership calm rebalances.',
    'Event sourcing folds events into state; CQRS projects them into read models; windows bound streams.',
    'Commit after processing, make handlers idempotent, park poison events in a DLQ, replay by offset.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Pick keys for three capstone topics.', 'Compute lag from offsets.'] },
    { level: 'Core', items: ['One CQRS read model.', 'Kafka lab: lag, DLQ, replay.'] },
    { level: 'Stretch', items: ['Transactional read-process-write.', 'A compacted topic for prices.'] },
  ],
  next: {
    cards: [
      { icon: 'LuDatabaseZap', k: 'Next week', t: 'Caching at scale: Redis Cluster, consistency through CDC, stampedes, hot keys and CDNs; then the mid-semester design test.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Kafka lab signed off; capstone partition plan in the design document.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Find the three most-read things in your capstone and how stale each may be.' },
    ],
  },
};
