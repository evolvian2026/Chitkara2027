// Tier 1 · Advanced System Design (6th semester), week 5: Distributed transactions. Lectures 13–15.
module.exports = {
  weekTitle: 'Distributed transactions',
  outcomes: [
    { icon: 'LuCircleX', t: 'Explain how two-phase commit works and why it is rare across services.' },
    { icon: 'LuWorkflow', t: 'Design a saga with orchestration or choreography, and a compensating action for every step.' },
    { icon: 'LuInbox', t: 'Publish events reliably with the transactional outbox and change data capture (Debezium).' },
    { icon: 'LuKeyRound', t: 'Make endpoints and consumers idempotent so retries never repeat an effect.' },
    { icon: 'LuShieldCheck', t: 'Prove an order-and-payment saga never double-charges under duplicates and reordering.' },
  ],
  roadmap: [
    { icon: 'LuGrid3X3', k: 'Week 4', t: 'Partitioning', s: 'Shard keys, consistent hashing, distributed IDs.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Distributed transactions', s: 'Sagas, outbox, CDC, idempotency.' },
    { icon: 'LuClock', k: 'Week 6', t: 'Time and consensus', s: 'Clocks, Raft, leases, fencing tokens.' },
    { icon: 'LuNetwork', k: 'Weeks 7–16', t: 'Streams to mocks', s: 'Kafka, caching, case studies, interviews.' },
  ],
  body: [
    // ---------------- Lecture 13 ----------------
    { type: 'divider', n: 13, icon: 'LuWorkflow', topics: ['The problem: one action, many databases', 'Two-phase commit and its costs', 'Sagas: a chain of local transactions', 'Orchestration vs choreography'] },
    {
      type: 'diagram', title: 'One booking, three services, three databases',
      visual: { kind: 'boxes', nodes: [
        { id: 'c', x: 0, y: 36, w: 20, h: 28, t: 'Client', s: 'Book trip' },
        { id: 'o', x: 30, y: 36, w: 20, h: 28, t: 'Booking', s: 'own DB', tone: 'acc' },
        { id: 'f', x: 62, y: 2, w: 38, h: 26, t: 'Flights', s: 'reserve seat' },
        { id: 'h', x: 62, y: 37, w: 38, h: 26, t: 'Hotels', s: 'reserve room' },
        { id: 'p', x: 62, y: 72, w: 38, h: 26, t: 'Payments', s: 'charge card', tone: 'dark' },
      ], edges: [{ a: 'c', b: 'o' }, { a: 'o', b: 'f' }, { a: 'o', b: 'h' }, { a: 'o', b: 'p' }] },
      side: { head: 'No single BEGIN … COMMIT', items: ['Each service owns its data (week 1’s rule).', 'The seat may succeed and the card fail.', 'We need all-or-nothing, without a shared database.', 'Two answers: 2PC or a saga.'] },
    },
    {
      type: 'diagram', title: 'Two-phase commit',
      visual: { kind: 'seq', actors: ['Coordinator', 'Flights', 'Payments'], msgs: [
        { a: 0, b: 1, t: 'PREPARE' }, { a: 0, b: 2, t: 'PREPARE' },
        { a: 1, b: 0, t: 'YES (locks held)', tone: 'good' }, { a: 2, b: 0, t: 'YES (locks held)', tone: 'good' },
        { a: 0, b: 1, t: 'COMMIT' }, { a: 0, b: 2, t: 'COMMIT' },
      ] },
      side: { head: 'Why it is rare across services', items: ['Participants hold locks until the coordinator decides.', 'Coordinator crash after PREPARE: everyone is stuck.', 'Every service must support XA; most queues and APIs do not.', 'Fine inside one database cluster.'] },
    },
    {
      type: 'keyidea', icon: 'LuWorkflow', title: 'A saga: local transactions plus undo steps',
      statement: 'Each step commits locally and publishes an event. If a later step fails, earlier steps run compensating actions: cancel the seat, release the room, refund the card.',
      sub: 'You give up isolation: others may briefly see a reserved seat that is later released. Design for it.',
    },
    {
      type: 'table', title: 'The booking saga and its compensations',
      head: ['Step', 'Action', 'Compensation', 'Note'],
      widths: [0.1, 0.28, 0.3, 0.32],
      rows: [
        ['1', 'Create booking (PENDING)', 'Mark booking CANCELLED', 'Visible state, not deleted'],
        ['2', 'Reserve seat', 'Release seat', 'Seat held for 15 minutes'],
        ['3', 'Reserve room', 'Release room', ''],
        ['4', 'Charge card', 'Refund', 'Pivot: after this, only go forward'],
        ['5', 'Confirm booking', '–', 'Retry until it succeeds'],
      ],
      note: 'Put the riskiest, hardest-to-undo step (payment) late, so fewer steps ever need undoing.',
    },
    {
      type: 'compare', title: 'Orchestration vs choreography',
      cols: [
        { head: 'Orchestration', icon: 'LuWorkflow', tone: 'acc', items: ['A central saga orchestrator sends commands', 'Flow is in one place: easy to read and test', 'State machine: PENDING → SEAT_HELD → PAID', 'Tools: Temporal, AWS Step Functions'] },
        { head: 'Choreography', icon: 'LuRadio', tone: 'sky', items: ['Services react to each other’s events', 'No central point; loosely coupled', 'Flow is spread out: hard to see', 'Fine for 2–3 steps'] },
      ],
      verdict: 'Choose orchestration once a saga has more than three steps or any compensation logic.',
    },
    {
      type: 'diagram', title: 'The orchestrator is a state machine',
      visual: { kind: 'flow', steps: [{ t: 'PENDING', s: 'booking saved' }, { t: 'SEAT_HELD', s: 'flights replied' }, { t: 'ROOM_HELD', s: 'hotels replied' }, { t: 'PAID', s: 'pivot step' }, { t: 'CONFIRMED', s: 'done' }] },
      side: { head: 'On a failure before PAID', items: ['Move to COMPENSATING.', 'Release room, then seat: reverse order.', 'End in CANCELLED, with the reason stored.', 'State lives in the DB, so a restart resumes it.'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'The payment step fails after seat and room were reserved. A saga will:', options: ['Roll back with a database ROLLBACK', 'Release the room and seat with compensating actions', 'Leave them reserved', 'Retry the payment forever'], answer: 1, why: 'Each committed step is undone by its compensation, in reverse order.' },
        { q: 'The main reason 2PC is rare between microservices:', options: ['It is too new', 'Locks are held and a coordinator failure blocks participants', 'It needs Kafka', 'It only works in Python'], answer: 1, why: 'Blocking on the coordinator hurts availability across services.' },
      ],
    },
    // ---------------- Lecture 14 ----------------
    { type: 'divider', n: 14, icon: 'LuInbox', topics: ['The dual-write problem', 'Transactional outbox', 'CDC with Debezium', 'Idempotency keys'] },
    {
      type: 'mistakes', title: 'The dual-write problem',
      items: [
        { bad: 'Save the order, then publish the event: crash in between, event lost.', fix: 'Write the event to an outbox table in the same transaction.' },
        { bad: 'Publish first, then save: crash, event for an order that never existed.', fix: 'Never publish before the commit.' },
        { bad: 'Wrap the DB and the broker in one “transaction”.', fix: 'They are two systems; only the outbox makes it atomic.' },
      ],
    },
    {
      type: 'code', title: 'The transactional outbox', lang: 'py', file: 'orders.py',
      code: `def place_order(db, order):
    with db.transaction():                # one local transaction
        db.execute(INSERT_ORDER, (order.id, order.total))
        db.execute(INSERT_OUTBOX,
                   (uuid7(), "order.placed", order.to_json()))
    # both rows commit together, or neither does

def relay(db, broker):                    # separate process
    for row in db.query(UNSENT_OUTBOX_ROWS):    # oldest first
        broker.publish(row.topic, row.payload, key=row.id)
        db.execute(MARK_SENT, (row.id,))  # crash here = resend`,
      codeW: 8.4,
      points: ['The order and its event commit atomically.', 'The relay may publish twice after a crash.', 'So consumers must be idempotent.', 'UUIDv7 ids keep the outbox in time order.'],
    },
    {
      type: 'diagram', title: 'CDC: let the database log publish for you',
      visual: { kind: 'flow', steps: [{ t: 'App commits', s: 'orders + outbox' }, { t: 'Postgres WAL', s: 'write-ahead log' }, { t: 'Debezium', s: 'reads the WAL' }, { t: 'Kafka topic', s: 'order.placed' }, { t: 'Consumers', s: 'payments, email' }] },
      side: { head: 'Instead of polling', items: ['Debezium tails the WAL, like a replica.', 'No polling load, low latency.', 'Outbox event router: one topic per event type.', 'Still at-least-once: duplicates happen.'] },
    },
    {
      type: 'cards', title: 'Living without isolation',
      cards: [
        { icon: 'LuLock', head: 'Semantic lock', text: 'A PENDING status warns other flows the record is in a saga.' },
        { icon: 'LuArrowDownUp', head: 'Commutative updates', text: 'Steps that give the same result in any order.', tone: 'sky' },
        { icon: 'LuRefreshCw', head: 'Re-read before acting', text: 'Check the price or stock again at the pivot step.', tone: 'good' },
        { icon: 'LuEye', head: 'Honest UI', text: 'Show “Booking in progress”, not “Confirmed”, until the end.', tone: 'warn' },
      ],
    },
    {
      type: 'keyidea', icon: 'LuKeyRound', title: 'Exactly-once effects from at-least-once delivery',
      statement: 'Networks retry and brokers redeliver, so messages arrive at least once. Make processing idempotent: doing it twice has the same effect as doing it once.',
      sub: 'Exactly-once delivery is not on offer; exactly-once effect is something you build.',
    },
    {
      type: 'code', title: 'An idempotent payment endpoint', lang: 'py', file: 'payments.py',
      code: `def charge(db, idem_key, order_id, amount):
    with db.transaction():
        first = db.query_one(CLAIM_KEY, (idem_key, order_id))
        # CLAIM_KEY: INSERT ... ON CONFLICT (key) DO NOTHING RETURNING key
        if first is None:                       # seen this key before
            return db.query_one(STORED_RESPONSE, (idem_key,))
        result = gateway.charge(order_id, amount, idem_key=idem_key)
        db.execute(SAVE_RESPONSE, (json.dumps(result), idem_key))
        return result`,
      codeW: 8.6,
      points: ['The client sends Idempotency-Key: a UUID per intent.', 'A unique constraint decides who is first.', 'Repeats get the stored response.', 'Pass the key on to the gateway too.'],
    },
    {
      type: 'table', title: 'Ways to make consumers idempotent',
      head: ['Technique', 'How', 'Good for'],
      widths: [0.26, 0.42, 0.32],
      firstBold: true,
      rows: [
        ['Processed-messages table', 'Insert message id with a unique key; skip on conflict', 'Any consumer'],
        ['Natural idempotency', 'SET status = PAID, not balance = balance − x', 'State updates'],
        ['Conditional write', 'UPDATE … WHERE version = 7', 'Out-of-order events'],
        ['Upsert by business key', 'INSERT … ON CONFLICT (order_id) DO UPDATE', 'Projections, read models'],
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Why must consumers of an outbox relay be idempotent?', options: ['For speed', 'The relay can publish the same event twice after a crash', 'Kafka requires it', 'To save storage'], answer: 1, why: 'A crash between publish and marking sent causes a re-send.' },
        { q: 'Which update is naturally idempotent?', options: ['balance = balance − 500', 'status = \'PAID\'', 'count = count + 1', 'INSERT without a key'], answer: 1, why: 'Setting a value twice leaves the same result.' },
      ],
    },
    // ---------------- Lecture 15 ----------------
    { type: 'divider', n: 15, icon: 'LuShieldCheck', topics: ['Lab setup', 'Replay duplicates', 'Replay out of order', 'Prove no double charge'] },
    {
      type: 'diagram', title: 'The lab: order and payment saga',
      visual: { kind: 'boxes', nodes: [
        { id: 'o', x: 0, y: 30, w: 24, h: 40, t: 'Orders', s: 'Postgres + outbox', tone: 'acc' },
        { id: 'k', x: 38, y: 30, w: 24, h: 40, t: 'Kafka / Redpanda', s: 'order.*, payment.*', tone: 'dark' },
        { id: 'p', x: 76, y: 4, w: 24, h: 40, t: 'Payments', s: 'idempotency table' },
        { id: 'n', x: 76, y: 56, w: 24, h: 40, t: 'Chaos script', s: 'duplicate, delay, reorder', tone: 'soft' },
      ], edges: [{ a: 'o', b: 'k', t: 'Debezium' }, { a: 'k', b: 'p' }, { a: 'n', b: 'k', t: 'replays' }, { a: 'p', b: 'k', t: 'payment.done' }] },
      side: { head: 'docker compose up', items: ['Postgres, Redpanda, Debezium, two services.', 'Orders runs the saga orchestrator.', 'Chaos script replays messages from offsets.', 'Fake payment gateway logs every charge.'] },
    },
    {
      type: 'steps', title: 'What the chaos script does',
      steps: [
        { icon: 'LuCopy', head: 'Duplicate', text: 'Re-send order.placed for 50 orders, 3 times each.' },
        { icon: 'LuShuffle', head: 'Reorder', text: 'Deliver payment.done before order.placed.' },
        { icon: 'LuPower', head: 'Crash', text: 'Kill the payments service mid-charge, restart it.' },
        { icon: 'LuClock', head: 'Delay', text: 'Hold messages 30 s, then release them all.' },
      ],
    },
    {
      type: 'code', title: 'The proof: one charge per order', lang: 'sql', file: 'checks.sql',
      code: `-- 1. No order is charged more than once
SELECT order_id, COUNT(*) AS charges
FROM gateway_log
GROUP BY order_id
HAVING COUNT(*) > 1;                 -- expect: 0 rows

-- 2. Every PAID order has exactly one charge
SELECT o.id FROM orders o
LEFT JOIN gateway_log g ON g.order_id = o.id
WHERE o.status = 'PAID' AND g.order_id IS NULL;   -- expect: 0 rows

-- 3. Nothing stuck half-way
SELECT status, COUNT(*) FROM orders GROUP BY status;`,
      codeW: 8.4,
      points: ['Check the gateway log, not your own tables.', 'Run after every chaos scenario.', 'PENDING rows older than 15 min = stuck saga.', 'Paste the results in the lab report.'],
    },
    {
      type: 'mistakes', title: 'Saga mistakes we see most',
      items: [
        { bad: 'A compensation that can fail silently.', fix: 'Retry compensations until they succeed; alert if stuck.' },
        { bad: 'Payment first, then reserve stock.', fix: 'Do reversible steps first; pay at the pivot.' },
        { bad: 'Idempotency key generated on each retry.', fix: 'One key per user intent, reused on every retry.' },
        { bad: 'Assuming events arrive in order.', fix: 'Version checks or a state machine that ignores stale events.' },
      ],
    },
    {
      type: 'lab', title: 'Saga lab: no double charge', ref: 'L15 practice', time: '90 min',
      goal: 'An order-and-payment saga with an outbox that charges each order exactly once, whatever the chaos script does.',
      steps: [
        'Start the stack; place 50 orders; confirm 50 charges.',
        'Run duplicate and reorder scenarios; run the three SQL checks.',
        'Kill payments mid-charge; restart; run the checks again.',
        'Write up: each failure you saw, the fix, and the passing check output.',
      ],
      deliver: 'Saga lab: repo link, chaos results and the three checks returning 0 rows.',
      visual: { kind: 'terminal', title: 'chaos', lines: ['$ ./chaos.sh duplicate 3', 'replayed 150 messages', '$ psql -f checks.sql', 'check 1: 0 rows', 'check 2: 0 rows', 'PAID 50 | PENDING 0'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'A retried request arrives with the same Idempotency-Key. The endpoint should:', options: ['Charge again', 'Return the stored response without charging', 'Return 500', 'Ignore it silently with no response'], answer: 1, why: 'The key identifies one intent; repeats get the first result.' },
        { q: 'In the booking saga, why put payment late?', options: ['It is the cheapest step', 'It is the hardest to undo, so fewer steps need compensating', 'Payments are slow', 'The gateway requires it'], answer: 1, why: 'Refunds are costly and visible; reversible steps go first.' },
      ],
    },
  ],
  recap: [
    '2PC holds locks and blocks on its coordinator, so it is rare across services.',
    'A saga is local transactions plus compensations; orchestrate once it grows.',
    'The outbox writes the event in the same transaction as the data; CDC publishes it.',
    'Delivery is at-least-once; idempotency keys and unique constraints give exactly-once effects.',
    'Prove it: replay duplicates and reordering, then count charges per order.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Saga table for a food order.', 'Spot 3 non-idempotent updates.'] },
    { level: 'Core', items: ['Idempotent endpoint with a key.', 'Saga lab with all checks passing.'] },
    { level: 'Stretch', items: ['Orchestrate the saga in Temporal.', 'Debezium outbox event router.'] },
  ],
  next: {
    cards: [
      { icon: 'LuClock', k: 'Next week', t: 'Time and consensus: clock skew, Lamport and vector clocks, Raft, leases and fencing tokens.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Saga lab: no double charge under duplicates, reordering and crashes.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Run date on two machines and compare: how far apart are their clocks?' },
    ],
  },
};
