// Advanced System Design, week 4: Transactions and schemas. Sessions 7–8.
module.exports = {
  weekTitle: 'Transactions and schemas',
  outcomes: [
    { icon: 'LuShieldCheck', t: 'Explain each ACID property with an example of what goes wrong without it.' },
    { icon: 'LuLayers', t: 'Match each isolation level to the anomalies it prevents: dirty read, non-repeatable read, phantom, lost update.' },
    { icon: 'LuLock', t: 'Choose between pessimistic and optimistic locking, and explain how databases detect and break deadlocks.' },
    { icon: 'LuBookOpen', t: 'Design schemas for a booking system and a wallet with a double-entry ledger.' },
    { icon: 'LuKeyRound', t: 'Make payment APIs safe to retry with idempotency keys, and size a connection pool.' },
  ],
  roadmap: [
    { icon: 'LuZap', k: 'Week 3', t: 'Caching and databases', s: 'Cache strategies and failure modes, SQL vs NoSQL, indexes.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Transactions and schemas', s: 'ACID, isolation, locking, ledgers, idempotency; lab 4 with Redis.' },
    { icon: 'LuCpu', k: 'Week 5', t: 'Event loop and OOP', s: 'Node.js event loop, OOP and TypeScript for low-level design.' },
    { icon: 'LuClipboardCheck', k: 'Week 7', t: 'ST1', s: 'Covers lectures 1–20; complete after this week.' },
  ],
  body: [
    // ---------------- Session 7 ----------------
    { type: 'divider', n: 7, icon: 'LuLock', topics: ['ACID and transactions', 'Isolation levels and their anomalies', 'Pessimistic and optimistic locking', 'Deadlocks and how databases resolve them'] },
    {
      type: 'cards', title: 'ACID: four promises a transaction makes',
      cards: [
        { icon: 'LuAtom', head: 'Atomicity', text: 'All or nothing. Debit and credit both happen, or neither does.' },
        { icon: 'LuScale', head: 'Consistency', text: 'Rules hold before and after: balance ≥ 0, foreign keys valid.', tone: 'sky' },
        { icon: 'LuLayers', head: 'Isolation', text: 'Concurrent transactions do not see each other’s half-done work.', tone: 'warn' },
        { icon: 'LuHardDrive', head: 'Durability', text: 'Once COMMIT returns, the change survives a crash (write-ahead log).', tone: 'good' },
      ],
    },
    {
      type: 'code', title: 'A money transfer as one transaction', lang: 'bash', file: 'transfer.sql',
      code: `BEGIN;

UPDATE accounts SET balance = balance - 500
 WHERE id = 1 AND balance >= 500;  -- 0 rows: too little

UPDATE accounts SET balance = balance + 500
 WHERE id = 2;

INSERT INTO transfers (from_id, to_id, amount)
VALUES (1, 2, 500);

COMMIT;          -- or ROLLBACK if any step failed`,
      points: ['If the server crashes before COMMIT, nothing is applied.', 'The application must check that the first UPDATE changed one row.', 'A CHECK (balance >= 0) constraint is a second line of defence.'],
    },
    {
      type: 'table', title: 'Four anomalies that concurrency can cause',
      head: ['Anomaly', 'What happens', 'Example'],
      widths: [0.22, 0.4, 0.38],
      rows: [
        ['Dirty read', 'T2 reads data T1 has not committed; T1 then rolls back', 'A report shows a transfer that never happened'],
        ['Non-repeatable read', 'T1 reads a row twice and gets different values', 'Price changes between check and charge'],
        ['Phantom', 'T1 runs the same query twice and new rows appear', 'Two bookings both see “0 seats taken”'],
        ['Lost update', 'Two transactions read, modify and write the same row; one write is lost', 'Two withdrawals of ₹500 reduce the balance only once'],
      ],
    },
    {
      type: 'table', title: 'Isolation levels and what each prevents',
      head: ['Level', 'Dirty read', 'Non-repeatable', 'Phantom', 'Notes'],
      widths: [0.22, 0.14, 0.17, 0.14, 0.33],
      rows: [
        ['Read uncommitted', 'Possible', 'Possible', 'Possible', 'Rarely used; PostgreSQL treats it as read committed'],
        ['Read committed', 'Prevented', 'Possible', 'Possible', 'Default in PostgreSQL'],
        ['Repeatable read', 'Prevented', 'Prevented', 'Possible*', 'Default in MySQL InnoDB'],
        ['Serializable', 'Prevented', 'Prevented', 'Prevented', 'As if one at a time; may abort and need a retry'],
      ],
      note: '* PostgreSQL’s repeatable read (snapshot isolation) also prevents phantoms, but still allows write skew. Stronger isolation costs throughput.',
    },
    {
      type: 'diagram', title: 'A lost update, step by step',
      visual: { kind: 'seq', actors: ['T1 (withdraw 500)', 'accounts row', 'T2 (withdraw 500)'], msgs: [
        { a: 0, b: 1, t: 'read balance = 2000' },
        { a: 2, b: 1, t: 'read balance = 2000' },
        { a: 0, b: 1, t: 'write 1500; commit', tone: 'acc' },
        { a: 2, b: 1, t: 'write 1500; commit', tone: 'bad' },
        { a: 1, b: 0, t: 'final balance 1500: one withdrawal lost', dash: true, tone: 'bad' },
      ] },
      side: { head: 'Three fixes', items: ['Atomic update: SET balance = balance − 500.', 'Pessimistic: SELECT … FOR UPDATE locks the row first.', 'Optimistic: a version column; retry if it changed.'] },
    },
    {
      type: 'compare', title: 'Pessimistic or optimistic locking?', vs: true,
      cols: [
        { head: 'Pessimistic', icon: 'LuLock', tone: 'warn', items: ['Lock first: SELECT … FOR UPDATE', 'Others wait until you commit', 'Safe under heavy contention', 'Risk: waiting, and deadlocks'] },
        { head: 'Optimistic', icon: 'LuGitCompare', tone: 'sky', items: ['No lock: read the row and its version', 'UPDATE … WHERE version = :v', 'If 0 rows changed, someone else won: retry', 'Fast when conflicts are rare'] },
      ],
      verdict: 'Use pessimistic locks for hot rows such as the last seat or a shared wallet; optimistic for most other edits.',
    },
    {
      type: 'code', title: 'Both styles in SQL', lang: 'bash', file: 'locking.sql',
      code: `-- pessimistic: lock the seat row until COMMIT
BEGIN;
SELECT status FROM seats
 WHERE show_id = 7 AND seat = 'F12' FOR UPDATE;
UPDATE seats SET status = 'booked', user_id = 42
 WHERE show_id = 7 AND seat = 'F12' AND status = 'free';
COMMIT;

-- optimistic: version check, no lock held
UPDATE profiles
   SET bio = 'New bio', version = version + 1
 WHERE user_id = 42 AND version = 3;
-- 1 row: success.  0 rows: reload, merge, retry.`,
      points: ['FOR UPDATE makes a second booker wait, then see “booked”.', 'Keep locked transactions short: never wait for user input inside one.', 'The optimistic version needs no locks at all.'],
    },
    {
      type: 'diagram', title: 'A deadlock: each waits for the other',
      visual: { kind: 'boxes', nodes: [
        { id: 't1', x: 0, y: 10, w: 30, h: 26, t: 'T1', s: 'holds A, waits for B', tone: 'acc' },
        { id: 't2', x: 70, y: 10, w: 30, h: 26, t: 'T2', s: 'holds B, waits for A', tone: 'acc' },
        { id: 'a', x: 0, y: 64, w: 30, h: 26, t: 'Account A', shape: 'cyl' },
        { id: 'b', x: 70, y: 64, w: 30, h: 26, t: 'Account B', shape: 'cyl' },
      ], edges: [{ a: 't1', b: 'b', tone: 'bad', dash: true }, { a: 't2', b: 'a', tone: 'bad', dash: true }, { a: 't1', b: 'a', t: 'holds' }, { a: 't2', b: 'b', t: 'holds' }] },
      side: { head: 'How databases resolve it', items: ['Dashed red arrows: waiting. Neither can go on.', 'They detect the cycle in the wait-for graph.', 'One transaction is chosen as the victim and rolled back.', 'Your code must catch the error and retry.', 'Prevent it: always lock rows in the same order, e.g. by id.'] },
    },
    {
      type: 'mistakes', title: 'Transaction mistakes',
      items: [
        { bad: 'Reading the balance in code, subtracting, then writing it back.', fix: 'Let the database do it: SET balance = balance − 500, or lock the row first.' },
        { bad: 'Calling a payment gateway while holding a row lock.', fix: 'Keep transactions short; do slow external calls outside them.' },
        { bad: 'Treating a serialization or deadlock error as a crash.', fix: 'These are expected under load: retry the whole transaction a few times.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Two users book the last seat at the same time and both succeed. Which anomaly is this?', options: ['Dirty read', 'Phantom or write skew', 'Durability failure', 'Non-repeatable read'], answer: 1, why: 'Each checked “no booking exists”, then both inserted: neither saw the other’s new row.' },
      { q: 'How do you prevent most deadlocks between transfers?', options: ['Use read uncommitted', 'Always lock the two accounts in id order', 'Add more indexes', 'Use a bigger server'], answer: 1, why: 'A fixed lock order means no cycle of waits can form.' },
    ] },

    // ---------------- Session 8 ----------------
    { type: 'divider', n: 8, icon: 'LuBookOpen', topics: ['Schema design for bookings', 'Wallets and the double-entry ledger', 'Idempotency keys for safe retries', 'Connection pooling; lab 4'] },
    {
      type: 'code', title: 'A booking schema that cannot double-book', lang: 'bash', file: 'booking.sql',
      code: `CREATE TABLE shows (
  id         BIGSERIAL PRIMARY KEY,
  movie_id   BIGINT NOT NULL REFERENCES movies(id),
  starts_at  TIMESTAMPTZ NOT NULL
);

CREATE TABLE bookings (
  id         BIGSERIAL PRIMARY KEY,
  show_id    BIGINT NOT NULL REFERENCES shows(id),
  seat       TEXT   NOT NULL,
  user_id    BIGINT NOT NULL REFERENCES users(id),
  status     TEXT   NOT NULL DEFAULT 'held',  -- held/paid
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (show_id, seat)          -- the real guard
);`,
      points: ['The UNIQUE constraint makes a second insert fail, whatever the timing.', 'A held booking expires after a few minutes if unpaid.', 'Constraints beat application checks: they cannot be skipped.'],
    },
    {
      type: 'compare', title: 'Storing money: a balance column or a ledger?', vs: true,
      cols: [
        { head: 'Balance column only', icon: 'LuCircleX', tone: 'bad', items: ['UPDATE wallets SET balance = …', 'No record of why it changed', 'A bug silently corrupts money', 'Cannot audit or reconcile'] },
        { head: 'Double-entry ledger', icon: 'LuBookOpen', tone: 'good', items: ['Every movement is two rows: a debit and a credit', 'Rows are only inserted, never updated', 'Balance = sum of entries (cached if needed)', 'The sum of all entries is always 0'] },
      ],
      verdict: 'Banks, wallets and payment apps record money as an append-only, double-entry ledger.',
    },
    {
      type: 'table', title: 'One wallet top-up and one purchase in the ledger',
      head: ['txn', 'account', 'amount (₹)', 'meaning'],
      widths: [0.12, 0.32, 0.18, 0.38],
      rows: [
        ['T1', 'bank_clearing', '−1000', 'Money arrives from the bank'],
        ['T1', 'wallet:asha', '+1000', 'Asha’s wallet is credited'],
        ['T2', 'wallet:asha', '−250', 'Asha pays for a ticket'],
        ['T2', 'merchant:cinema', '+250', 'The cinema is owed 250'],
        ['', 'Sum of all rows', '0', 'Always zero: nothing created or lost'],
      ],
      note: 'Asha’s balance = 1000 − 250 = 750: the sum of her entries. A refund is a new pair of rows, never an edit.',
    },
    {
      type: 'diagram', title: 'Why payments need idempotency keys',
      visual: { kind: 'seq', actors: ['App', 'Payments API', 'Database'], msgs: [
        { a: 0, b: 1, t: 'POST /pay  Idempotency-Key: k-81f' },
        { a: 1, b: 2, t: 'charge 250; store k-81f → result' },
        { a: 1, b: 0, t: 'timeout: response lost on the network', dash: true, tone: 'bad' },
        { a: 0, b: 1, t: 'retry: same body, same key k-81f' },
        { a: 1, b: 2, t: 'key k-81f exists: return the stored result', tone: 'good' },
        { a: 1, b: 0, t: '200 OK (charged once)', dash: true, tone: 'good' },
      ] },
      side: { head: 'The rules', items: ['The client creates one key per logical action, e.g. a UUID.', 'The server stores the key with the result, under a UNIQUE constraint.', 'A repeat returns the saved result instead of charging again.', 'Keys expire after, say, 24 hours.'] },
    },
    {
      type: 'code', title: 'An idempotent payment endpoint', lang: 'js', file: 'pay.js',
      code: `app.post("/pay", async (req, res) => {
  const key = req.get("Idempotency-Key");
  if (!key) return res.status(400).json({ error: "no key" });

  const seen = await pool.query(
    "SELECT response FROM idem_keys WHERE key = $1", [key]);
  if (seen.rowCount) return res.json(seen.rows[0].response);

  const result = await withTransaction(async (db) => {
    await db.query(                 // UNIQUE: a racing twin fails
      "INSERT INTO idem_keys (key) VALUES ($1)", [key]);
    const r = await chargeAndRecord(db, req.body);
    await db.query(
      "UPDATE idem_keys SET response = $2 WHERE key = $1",
      [key, r]);
    return r;
  });
  res.json(result);
});`,
      codeW: 8.4,
      points: ['A repeat with a stored response is answered at once.', 'The UNIQUE key makes a simultaneous twin fail and roll back.', 'withTransaction wraps BEGIN, COMMIT, ROLLBACK and release().'],
    },
    {
      type: 'stat', title: 'Connection pooling',
      lead: 'Opening a PostgreSQL connection costs a TCP and TLS handshake, authentication and a new backend process.',
      stats: [
        { value: '20–50 ms', label: 'To open a new connection' },
        { value: '< 1 ms', label: 'To borrow one from a pool' },
        { value: '100', label: 'PostgreSQL’s default max_connections' },
        { value: '3 × 10', label: 'Three API replicas with a pool of 10 use 30 connections' },
      ],
      note: 'Size pools so replicas × pool size stays under max_connections. Add PgBouncer when you have many replicas.',
    },
    {
      type: 'code', title: 'A pool in Node.js with pg', lang: 'js', file: 'db.js',
      code: `const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,                        // connections per replica
  idleTimeoutMillis: 30000,       // close idle ones
  connectionTimeoutMillis: 2000,  // fail fast if exhausted
});

// one-off query: pool picks and returns a connection
const { rows } = await pool.query(
  "SELECT * FROM shows WHERE id = $1", [id]);

// transaction: hold one connection for every statement
const client = await pool.connect();
try { /* BEGIN ... COMMIT */ } finally { client.release(); }`,
      points: ['A transaction must use one client; pool.query may use different ones.', 'Forgetting release() leaks connections until the pool is empty.', 'Parameterised queries ($1) also prevent SQL injection.'],
    },
    {
      type: 'mistakes', title: 'Schema and API mistakes',
      items: [
        { bad: 'Checking “is the seat free?” in code, then inserting.', fix: 'Let a UNIQUE constraint decide; handle the duplicate-key error.' },
        { bad: 'Editing a ledger row to fix a wrong amount.', fix: 'Insert a correcting pair of entries; keep history intact.' },
        { bad: 'Retrying POST /pay after a timeout without a key.', fix: 'Send the same Idempotency-Key so the server can detect the repeat.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In a double-entry ledger, what is the sum of all entries?', options: ['The total of all balances', 'Zero', 'The number of transactions', 'The bank’s reserve'], answer: 1, why: 'Every debit has an equal credit, so the entries cancel out.' },
      { q: 'Four API replicas each use a pool of 30, and max_connections is 100. What happens at peak?', options: ['Nothing', 'Requests fail to get connections', 'PostgreSQL adds connections automatically', 'Queries get faster'], answer: 1, why: '4 × 30 = 120 is more than 100: connections are refused.' },
    ] },
    {
      type: 'lab', title: 'Lab 4: Redis in the URL shortener', ref: 'Lab 4 · T12', time: '2 hours',
      goal: 'Add a Redis cache to the URL shortener and measure the latency before and after.',
      steps: [
        'Add a Redis container to the Compose file and connect to it with ioredis.',
        'Apply cache-aside to the redirect lookup with a TTL; delete the key when a link is edited.',
        'Run the same k6 test (100 users, 2 minutes) before and after; record p50 and p95.',
        'Stop Redis mid-test: the service must fall back to the database, not fail.',
      ],
      deliver: 'Code, both k6 summaries, a results table and a note on the fallback test; trainer sign-off.',
      visual: { kind: 'chart', type: 'bar', title: 'Redirect latency (ms)', legend: true, data: [
        { name: 'Before (DB only)', labels: ['p50', 'p95'], values: [18, 64] },
        { name: 'After (Redis)', labels: ['p50', 'p95'], values: [3, 9] },
      ] },
    },
  ],
  recap: [
    'ACID: all or nothing, rules always hold, no half-done work visible, and committed means saved.',
    'Higher isolation prevents more anomalies but costs throughput; serializable transactions may need retries.',
    'Fix lost updates with atomic updates, SELECT … FOR UPDATE, or a version column; lock rows in a fixed order.',
    'Let constraints guard invariants; store money as an append-only, double-entry ledger.',
    'Idempotency keys make retries safe; pools reuse connections and must fit under max_connections.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Write the four anomalies as two-column timelines (T1, T2).', 'Design the tables for a wallet with top-ups, payments and refunds.'] },
    { level: 'Core', items: ['Reproduce a lost update in two psql sessions, then fix it with FOR UPDATE.', 'Add an Idempotency-Key check to one POST route in your project.'] },
    { level: 'Stretch', items: ['Cause a deadlock deliberately in two sessions and read the error PostgreSQL returns.', 'Benchmark pool sizes 2, 10 and 50 under the same k6 load.'] },
  ],
  next: {
    cards: [
      { icon: 'LuCpu', k: 'Next week', t: 'The Node.js event loop and async code, OOP and TypeScript for low-level design; lab 5 reproduces isolation anomalies.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 4 signed off. ST1 covers lectures 1–20 and is in week 7: start revising.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Predict the output order: console.log, setTimeout(0), Promise.then and process.nextTick.' },
    ],
  },
};
