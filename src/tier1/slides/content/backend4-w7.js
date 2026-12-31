// Tier 1 · Backend Engineering, week 7: SQL with PostgreSQL. Lectures 19–21.
module.exports = {
  weekTitle: 'SQL with PostgreSQL',
  outcomes: [
    { icon: 'LuTable', t: 'Design tables with primary keys, foreign keys and constraints for the notes project.' },
    { icon: 'LuTerminal', t: 'Write CRUD queries in PostgreSQL, filtering and sorting with WHERE and ORDER BY.' },
    { icon: 'LuMerge', t: 'Combine tables with inner and left joins, and summarise with GROUP BY and HAVING.' },
    { icon: 'LuPlug', t: 'Query PostgreSQL from Express with the pg library, always with parameterised queries.' },
    { icon: 'LuScale', t: 'Choose SQL or NoSQL for a feature and explain why.' },
  ],
  roadmap: [
    { icon: 'LuDatabase', k: 'Week 6', t: 'MongoDB and Mongoose', s: 'Documents, schemas, CRUD, references.' },
    { icon: 'LuMapPin', k: 'This week', t: 'SQL with PostgreSQL', s: 'Tables, keys, joins, pg from Node.' },
    { icon: 'LuKeyRound', k: 'Week 8', t: 'Authentication', s: 'bcrypt, JWT, roles, Milestone 1.' },
    { icon: 'LuRocket', k: 'Weeks 9–16', t: 'Security to deployment', s: 'CORS, tests, Docker, the project.' },
  ],
  body: [
    // ---------------- Lecture 19 ----------------
    { type: 'divider', n: 19, icon: 'LuTable', topics: ['Tables, rows and columns', 'Primary and foreign keys', 'Constraints', 'CRUD in psql'] },
    {
      type: 'diagram', title: 'Two tables, one relationship',
      visual: { kind: 'grid', rows: [['users', 'id', 'PK'], ['users', 'email', 'UNIQUE'], ['notes', 'id', 'PK'], ['notes', 'user_id', 'FK → users'], ['notes', 'title', 'NOT NULL']], colHead: ['Table', 'Column', 'Key'], hot: [[3, 2]], caption: 'PK = primary key, FK = foreign key. One user, many notes.' },
      side: { head: 'The vocabulary', items: ['Table: one kind of thing; row: one of them.', 'Primary key: identifies each row.', 'Foreign key: points to a row elsewhere.', 'One user has many notes.'] },
    },
    {
      type: 'code', title: 'Creating the tables', lang: 'sql', file: 'schema.sql',
      code: `CREATE TABLE users (
  id         SERIAL PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL UNIQUE,
  role       TEXT NOT NULL DEFAULT 'user'
             CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE notes (
  id         SERIAL PRIMARY KEY,
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      TEXT NOT NULL CHECK (length(title) <= 120),
  body       TEXT NOT NULL DEFAULT '',
  pinned     BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);`,
      points: ['SERIAL: an auto-increasing id.', 'UNIQUE and CHECK reject bad data at the source.', 'REFERENCES: no note without a real user.', 'CASCADE: deleting a user deletes their notes.'],
    },
    {
      type: 'table', title: 'Constraints do the validation you cannot forget',
      head: ['Constraint', 'Stops', 'Error the app sees'],
      widths: [0.24, 0.42, 0.34],
      firstBold: true,
      rows: [
        ['NOT NULL', 'A note with no title', 'not-null violation (23502)'],
        ['UNIQUE', 'Two accounts with one email', 'unique violation (23505)'],
        ['CHECK', 'role = "superuser"', 'check violation (23514)'],
        ['FOREIGN KEY', 'A note for user 999', 'foreign-key violation (23503)'],
      ],
      note: 'Map these codes to 400 or 409 in the error handler, as you did for Mongoose in week 6.',
    },
    {
      type: 'code', title: 'CRUD in psql', lang: 'sql', file: 'psql',
      code: `INSERT INTO users (name, email, role) VALUES
  ('Asha', 'asha@example.com', 'admin'),
  ('Ravi', 'ravi@example.com', 'user');

INSERT INTO notes (user_id, title, pinned)
VALUES (1, 'Lab 1 notes', true)
RETURNING id, created_at;

SELECT id, title FROM notes
WHERE pinned = true
ORDER BY created_at DESC
LIMIT 10;

UPDATE notes SET pinned = false WHERE id = 1;
DELETE FROM notes WHERE id = 1;`,
      points: ['RETURNING gives back the new row’s id.', 'Name the columns; avoid SELECT *.', 'UPDATE or DELETE without WHERE hits every row.', 'LIMIT keeps result sets small.'],
    },
    {
      type: 'mistakes', title: 'SQL basics mistakes we see most',
      items: [
        { bad: 'UPDATE notes SET pinned = true; (no WHERE).', fix: 'Write the WHERE first; run it as a SELECT.' },
        { bad: 'Storing a user’s name in every note.', fix: 'Store user_id; join when you need the name.' },
        { bad: 'Checking “email taken” only in JavaScript.', fix: 'A UNIQUE constraint; handle error 23505.' },
        { bad: 'Comparing with = NULL.', fix: 'Use IS NULL or IS NOT NULL.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'An insert with an email that already exists fails. Which constraint caught it?', options: ['NOT NULL', 'UNIQUE', 'CHECK', 'FOREIGN KEY'], answer: 1, why: 'UNIQUE on email allows each value once.' },
        { q: 'What does ON DELETE CASCADE on notes.user_id do?', options: ['Blocks deleting users', 'Deletes the user’s notes too', 'Sets user_id to 0', 'Nothing'], answer: 1, why: 'Child rows are removed with the parent.' },
      ],
    },
    // ---------------- Lecture 20 ----------------
    { type: 'divider', n: 20, icon: 'LuMerge', topics: ['Inner join', 'Left join', 'GROUP BY and HAVING', 'Reading a query in order'] },
    {
      type: 'diagram', title: 'The sample data',
      visual: { kind: 'grid', rows: [['1', 'Asha', 'Lab 1 notes, SQL tips'], ['2', 'Ravi', 'Exam plan'], ['3', 'Neel', 'Project ideas'], ['4', 'Meera', '(no notes)']], colHead: ['users.id', 'name', 'their notes'], hot: [[3, 2]], caption: '4 users, 4 notes. Meera has none: watch what each join does with her.' },
      side: { head: 'Questions to answer', items: ['Every note with its author’s name.', 'Every user, even with no notes.', 'How many notes each user has.', 'Users with no notes at all.'] },
    },
    {
      type: 'keyidea', icon: 'LuMerge', title: 'A join matches rows on a key',
      statement: 'For each user row, the database finds the note rows whose user_id equals that user’s id, and glues them side by side. The type of join decides what happens to rows with no match.',
      sub: 'Store each fact once, link with keys, join when you read. That is the heart of relational design.',
    },
    {
      type: 'code', title: 'Inner join vs left join', lang: 'sql', file: 'joins.sql',
      code: `-- INNER: only users who have notes   -> 4 rows
SELECT u.name, n.title
FROM users u
JOIN notes n ON n.user_id = u.id
ORDER BY u.name;

-- LEFT: every user, notes or not      -> 5 rows
SELECT u.name, n.title
FROM users u
LEFT JOIN notes n ON n.user_id = u.id
ORDER BY u.name;
-- Meera | NULL

-- users with no notes at all         -> Meera
SELECT u.name
FROM users u
LEFT JOIN notes n ON n.user_id = u.id
WHERE n.id IS NULL;`,
      points: ['ON says how rows match.', 'Inner join drops rows with no match.', 'Left join keeps every row on the left.', 'LEFT JOIN … IS NULL finds the missing.'],
    },
    {
      type: 'code', title: 'GROUP BY and HAVING', lang: 'sql', file: 'group.sql',
      code: `SELECT u.name, COUNT(n.id) AS notes
FROM users u
LEFT JOIN notes n ON n.user_id = u.id
GROUP BY u.id, u.name
ORDER BY notes DESC, u.name;
-- Asha 2 | Neel 1 | Ravi 1 | Meera 0

SELECT u.name, COUNT(n.id) AS notes
FROM users u
JOIN notes n ON n.user_id = u.id
WHERE n.pinned = true
GROUP BY u.id, u.name
HAVING COUNT(n.id) >= 1;            -- filter groups, not rows`,
      points: ['COUNT(n.id) counts 0 for Meera; COUNT(*) gives 1.', 'Every selected column is grouped or aggregated.', 'WHERE filters rows; HAVING filters groups.', 'Ties broken by name for a stable order.'],
    },
    {
      type: 'steps', title: 'The order PostgreSQL runs a query',
      steps: [
        { icon: 'LuTable', head: 'FROM and JOIN', text: 'Build the combined rows.' },
        { icon: 'LuFilter', head: 'WHERE', text: 'Drop rows that do not match.' },
        { icon: 'LuGroup', head: 'GROUP BY, HAVING', text: 'Make groups; drop groups.' },
        { icon: 'LuArrowDownUp', head: 'SELECT, ORDER, LIMIT', text: 'Pick columns, sort, cut.' },
      ],
    },
    {
      type: 'table', title: 'Which join?',
      head: ['You want', 'Join', 'Rows for Meera'],
      widths: [0.46, 0.26, 0.28],
      firstBold: true,
      rows: [
        ['Notes with author names', 'INNER JOIN', 'none'],
        ['All users, with notes if any', 'LEFT JOIN', 'one, title NULL'],
        ['Count of notes per user, zeros included', 'LEFT JOIN + COUNT(n.id)', 'one, count 0'],
        ['Users who never wrote a note', 'LEFT JOIN + IS NULL', 'one'],
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'With our data, how many rows does the LEFT JOIN of users to notes return?', options: ['4', '5', '8', '16'], answer: 1, why: '4 note rows plus 1 row for Meera with NULL.' },
        { q: 'Which clause filters after grouping?', options: ['WHERE', 'HAVING', 'ORDER BY', 'ON'], answer: 1, why: 'HAVING runs on groups; WHERE runs on rows before grouping.' },
      ],
    },
    // ---------------- Lecture 21 ----------------
    { type: 'divider', n: 21, icon: 'LuPlug', topics: ['A pg connection pool', 'Parameterised queries', 'The notes service on PostgreSQL', 'SQL or NoSQL?'] },
    {
      type: 'code', title: 'One pool for the whole app', lang: 'js', file: 'db.js',
      code: `import pg from "pg";

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,   // from .env
  max: 10,                                       // connections
});

export async function query(text, params) {
  const result = await pool.query(text, params);
  return result.rows;
}`,
      points: ['A pool reuses connections; do not connect per request.', 'The URL lives in .env, never in code.', 'query() returns plain row objects.', 'Close the pool when tests finish.'],
    },
    {
      type: 'diagram', title: 'One request, end to end',
      visual: { kind: 'seq', actors: ['Client', 'Express route', 'notes.service', 'pg pool', 'PostgreSQL'], msgs: [
        { a: 0, b: 1, t: 'GET /api/notes' },
        { a: 1, b: 2, t: 'listNotes(userId)' },
        { a: 2, b: 3, t: 'query(text, [userId])' },
        { a: 3, b: 4, t: 'borrowed connection' },
        { a: 4, b: 3, t: 'rows', tone: 'good' },
        { a: 1, b: 0, t: '200 JSON', tone: 'good' },
      ] },
      side: { head: 'Who does what', items: ['Route: HTTP in and out.', 'Service: the SQL and the rules.', 'Pool: lends and takes back connections.', 'Only the service knows it is PostgreSQL.'] },
    },
    {
      type: 'compare', title: 'Never build SQL from strings',
      cols: [
        { head: 'String building (SQL injection)', icon: 'LuShieldAlert', tone: 'bad', items: ['`… WHERE email = \'${email}\'`', 'email = \' OR \'1\'=\'1 returns every row', 'Attackers can read or drop tables', 'One of the oldest web attacks'] },
        { head: 'Parameterised query', icon: 'LuShieldCheck', tone: 'good', items: ['"… WHERE email = $1", [email]', 'The value is sent separately as data', 'It can never become SQL', 'Also handles quotes in names (O’Brien)'] },
      ],
      verdict: 'Every value from a request goes in as $1, $2…, without exception.',
    },
    {
      type: 'code', title: 'The notes service, now on PostgreSQL', lang: 'js', file: 'services/notes.service.js',
      code: `import { query } from "../db.js";

export async function listNotes(userId) {
  return query(
    "SELECT id, title, pinned, created_at FROM notes " +
    "WHERE user_id = $1 ORDER BY pinned DESC, created_at DESC",
    [userId]
  );
}

export async function createNote(userId, { title, body }) {
  const rows = await query(
    "INSERT INTO notes (user_id, title, body) " +
    "VALUES ($1, $2, $3) RETURNING *",
    [userId, title, body]
  );
  return rows[0];
}`,
      points: ['Same function names as the Mongoose version.', 'Controllers and routes do not change.', 'RETURNING * gives the created row back.', 'Zod still validates before this runs.'],
    },
    {
      type: 'code', title: 'Database errors into HTTP errors', lang: 'js', file: 'app.js',
      code: `app.use((err, req, res, next) => {
  if (err.code === "23505")                 // unique violation
    return res.status(409).json({ error: "Already exists" });
  if (err.code === "23503")                 // foreign key
    return res.status(400).json({ error: "Unknown reference" });
  if (err.code === "23502" || err.code === "23514")
    return res.status(400).json({ error: "Invalid data" });
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});`,
      points: ['The same one error format as week 5.', 'pg errors carry a five-character code.', 'Never send raw SQL errors to the client.', 'Log the full error on the server.'],
    },
    {
      type: 'table', title: 'SQL or NoSQL for this feature?',
      head: ['Feature', 'Better fit', 'Why'],
      widths: [0.3, 0.2, 0.5],
      firstBold: true,
      rows: [
        ['Users, orders, payments', 'SQL', 'Relations, constraints, transactions'],
        ['Reports: totals per month', 'SQL', 'Joins and GROUP BY are built in'],
        ['Activity logs, events', 'NoSQL', 'High write volume, flexible shape'],
        ['Product with varied attributes', 'Either', 'JSONB in PostgreSQL, or documents'],
        ['A student project with users and notes', 'Either', 'Pick one, design it well'],
      ],
      note: 'PostgreSQL JSONB columns store documents too, so one database often covers both.',
    },
    {
      type: 'lab', title: 'One module on PostgreSQL', ref: 'L21 practice', time: '75 min',
      goal: 'Move one project module from MongoDB to PostgreSQL with parameterised queries, then sit the SQL query test.',
      steps: [
        'Create the tables with keys and constraints in schema.sql.',
        'Add db.js with a pool; read DATABASE_URL from .env.',
        'Rewrite one service with $1 parameters; keep the controllers.',
        'Run the week 5 Postman tests again: all must still pass.',
      ],
      deliver: 'One module on PostgreSQL, Postman run green, and the SQL query test.',
      visual: { kind: 'terminal', title: 'psql notes_dev', lines: ['notes_dev=# \\dt', ' public | notes | table', ' public | users | table', 'notes_dev=# SELECT count(*)', '           FROM notes;', ' 4'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Which query is safe from SQL injection?', options: ['"… WHERE id = " + req.params.id', '`… WHERE id = ${id}`', '"… WHERE id = $1", [id]', 'Escaping quotes by hand'], answer: 2, why: 'Parameters are sent as data, never as SQL text.' },
        { q: 'A sign-up with a taken email raises pg error 23505. Best status?', options: ['200', '404', '409 Conflict', '500'], answer: 2, why: 'The request conflicts with existing data.' },
      ],
    },
  ],
  recap: [
    'Tables hold one kind of thing; primary keys identify rows, foreign keys link them.',
    'Constraints (NOT NULL, UNIQUE, CHECK, FK) are validation you cannot forget.',
    'Inner joins drop unmatched rows; left joins keep them with NULLs.',
    'WHERE filters rows, GROUP BY makes groups, HAVING filters groups.',
    'From Node: one pg pool, and every value as a $1 parameter, never string building.',
  ],
  practice: [
    { level: 'Warm-up', items: ['10 SELECT queries on the sample data.', 'Add a comments table with an FK.'] },
    { level: 'Core', items: ['10 join and GROUP BY queries.', 'One module on PostgreSQL.'] },
    { level: 'Stretch', items: ['Add an index; compare EXPLAIN.', 'A transaction for two inserts.'] },
  ],
  next: {
    cards: [
      { icon: 'LuKeyRound', k: 'Next week', t: 'Authentication: bcrypt passwords, sign-up and login, JWT, protected routes and roles, then Milestone 1 review.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'SQL query test, plus one project module on PostgreSQL.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Add a password_hash column to users; never a password column.' },
    ],
  },
};
