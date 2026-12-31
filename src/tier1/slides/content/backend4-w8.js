// Tier 1 · Backend Engineering, week 8: Authentication. Lectures 22–24.
module.exports = {
  weekTitle: 'Authentication',
  outcomes: [
    { icon: 'LuLock', t: 'Store passwords safely with bcrypt, and explain why hashing beats encryption here.' },
    { icon: 'LuUserPlus', t: 'Build sign-up and login endpoints with validation and honest, non-leaky errors.' },
    { icon: 'LuKeyRound', t: 'Issue and verify JWTs, and protect routes with an auth middleware.' },
    { icon: 'LuShieldCheck', t: 'Add a user and admin role check, and stop users touching each other’s data.' },
    { icon: 'LuClipboardCheck', t: 'Pass the Milestone 1 code review: API, database and authentication.' },
  ],
  roadmap: [
    { icon: 'LuTable', k: 'Week 7', t: 'SQL with PostgreSQL', s: 'Tables, keys, joins, pg from Node.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Authentication', s: 'bcrypt, JWT, roles, Milestone 1.' },
    { icon: 'LuShield', k: 'Week 9', t: 'API security', s: 'CORS, Helmet, rate limits, secrets.' },
    { icon: 'LuRocket', k: 'Weeks 10–16', t: 'Tests to deployment', s: 'Tests, Docker, CI, the project.' },
  ],
  body: [
    // ---------------- Lecture 22 ----------------
    { type: 'divider', n: 22, icon: 'LuLock', topics: ['Never store a password', 'Hashing with bcrypt', 'Sign-up flow', 'Login flow'] },
    {
      type: 'keyidea', icon: 'LuLock', title: 'Store a slow hash, never the password',
      statement: 'A hash is one-way: you can check a password against it but never turn it back. bcrypt adds a random salt and is slow on purpose, so a stolen table takes attackers years, not minutes.',
      sub: 'Encryption can be reversed with the key. For passwords you never need the original, so do not keep it.',
    },
    {
      type: 'compare', title: 'Ways to store a password',
      cols: [
        { head: 'Wrong', icon: 'LuCircleX', tone: 'bad', items: ['Plain text: one leak exposes everyone', 'Encrypted: the key leaks with the database', 'MD5 or SHA-256: billions of guesses a second', 'Same password, same hash: no salt'] },
        { head: 'Right', icon: 'LuCircleCheck', tone: 'good', items: ['bcrypt (or argon2) with a cost factor', 'A random salt per password, built in', 'Cost 12: roughly a quarter-second per hash', 'Raise the cost as hardware gets faster'] },
      ],
      verdict: 'Use a library made for passwords. Never write your own hashing.',
    },
    {
      type: 'diagram', title: 'What a bcrypt hash contains',
      visual: { kind: 'grid', rows: [['$2b$', 'algorithm version'], ['12$', 'cost: 2¹² rounds'], ['22 characters', 'the random salt'], ['31 characters', 'the hash itself']], colHead: ['Part', 'Meaning'], hot: [[1, 0]], caption: '60 characters in all, stored in users.password_hash (TEXT).' },
      side: { head: 'So you never store a salt', items: ['The salt lives inside the hash.', 'compare() reads it back out.', 'Two users with one password get different hashes.', 'Rainbow tables are useless.'] },
    },
    {
      type: 'code', title: 'Sign-up: hash, then insert', lang: 'js', file: 'services/auth.service.js',
      code: `import bcrypt from "bcrypt";
import { query } from "../db.js";

export async function signUp({ name, email, password }) {
  const hash = await bcrypt.hash(password, 12);   // cost 12
  const rows = await query(
    "INSERT INTO users (name, email, password_hash) " +
    "VALUES ($1, $2, $3) RETURNING id, name, email, role",
    [name, email, hash]
  );
  return rows[0];                  // never return the hash
}`,
      codeW: 8.4,
      points: ['hash() is async: await it.', 'The salt is generated for you.', 'A taken email hits UNIQUE: 409 from week 7.', 'RETURNING lists only safe columns.'],
    },
    {
      type: 'code', title: 'Login: compare, then sign a token', lang: 'js', file: 'services/auth.service.js',
      code: `import jwt from "jsonwebtoken";

export async function logIn({ email, password }) {
  const rows = await query(
    "SELECT id, role, password_hash FROM users " +
    "WHERE email = $1",
    [email]
  );
  const user = rows[0];
  const ok =
    user && (await bcrypt.compare(password, user.password_hash));
  if (!ok) throw new HttpError(401, "Invalid email or password");

  return jwt.sign(
    { sub: String(user.id), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
}`,
      codeW: 8.4,
      points: ['compare() reads the salt from the hash.', 'One message for wrong email or password.', 'The token carries the id and role only.', 'The secret comes from .env.'],
    },
    {
      type: 'code', title: 'Validate before you hash', lang: 'js', file: 'auth.schema.js',
      code: `import { z } from "zod";

export const signUpSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(72),     // bcrypt uses 72 bytes
});

export const logInSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

// routes
router.post("/signup", validate(signUpSchema), authController.signUp);
router.post("/login",  validate(logInSchema),  authController.logIn);`,
      codeW: 8.4,
      points: ['Lower-case emails so Asha@ and asha@ match.', 'Minimum 8 characters; length beats symbols.', 'bcrypt ignores bytes after 72.', 'Same validate() middleware as week 5.'],
    },
    {
      type: 'mistakes', title: 'Password mistakes we see most',
      items: [
        { bad: '“No account with that email” on login.', fix: 'One message: “Invalid email or password”.' },
        { bad: 'Logging req.body on the auth routes.', fix: 'Never log passwords or tokens.' },
        { bad: 'Returning password_hash in the user JSON.', fix: 'Select only safe columns.' },
        { bad: 'bcrypt.hashSync in a request handler.', fix: 'Use the async version; do not block Node.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Why is bcrypt better than SHA-256 for passwords?', options: ['It is shorter', 'It is deliberately slow and salted, so guessing is expensive', 'It can be decrypted', 'It is newer'], answer: 1, why: 'Fast hashes let attackers try billions of guesses a second.' },
        { q: 'Login fails because the email does not exist. What should the API say?', options: ['“No such user”', '“Invalid email or password”', '“Wrong password”', 'Nothing, status 200'], answer: 1, why: 'Different messages let attackers find which emails have accounts.' },
      ],
    },
    // ---------------- Lecture 23 ----------------
    { type: 'divider', n: 23, icon: 'LuKeyRound', topics: ['What is in a JWT', 'Sending the token', 'An auth middleware', 'Roles and ownership'] },
    {
      type: 'diagram', title: 'Logging in and using the token',
      visual: { kind: 'seq', actors: ['Client', 'API', 'PostgreSQL'], msgs: [
        { a: 0, b: 1, t: 'POST /login {email, password}' },
        { a: 1, b: 2, t: 'SELECT … WHERE email = $1' },
        { a: 1, b: 0, t: '200 { token }', tone: 'good' },
        { a: 0, b: 1, t: 'GET /notes  Authorization: Bearer …' },
        { a: 1, b: 1, t: 'verify signature and expiry' },
        { a: 1, b: 0, t: '200 [ only my notes ]', tone: 'good' },
      ] },
      side: { head: 'Stateless', items: ['The server keeps no session list.', 'Every request carries the token.', 'Signature proves the server issued it.', 'Expiry limits a stolen token’s life.'] },
    },
    {
      type: 'diagram', title: 'Inside a JWT: header . payload . signature',
      visual: { kind: 'grid', rows: [['Header', 'alg: HS256, typ: JWT', 'Readable'], ['Payload', 'sub: "7", role: "user", exp', 'Readable!'], ['Signature', 'HMAC of header + payload', 'Needs the secret']], colHead: ['Part', 'Holds', 'Note'], hot: [[1, 2]], caption: 'Anyone can decode the payload. Never put passwords or private data in it.' },
      side: { head: 'Rules', items: ['Signed, not encrypted.', 'Changing the role breaks the signature.', 'Keep JWT_SECRET long and secret.', 'Short expiry: 15 minutes to 1 hour.'] },
    },
    {
      type: 'code', title: 'The auth middleware', lang: 'js', file: 'middleware/auth.js',
      code: `import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token)
    return res.status(401).json({ error: "Missing token" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();                                   // { sub, role, iat, exp }
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

export const requireRole = (role) => (req, res, next) =>
  req.user.role === role
    ? next()
    : res.status(403).json({ error: "Forbidden" });`,
      codeW: 8.4,
      points: ['verify() checks the signature and exp.', 'req.user is available to every later handler.', '401: who are you? 403: not allowed.', 'requireRole runs after requireAuth.'],
    },
    {
      type: 'code', title: 'Protecting the routes', lang: 'js', file: 'notes.routes.js',
      code: `router.use(requireAuth);                       // every notes route

router.get("/", notes.list);                   // my notes
router.post("/", validate(noteSchema), notes.create);
router.delete("/:id", notes.remove);

// admin only
router.get("/admin/all", requireRole("admin"), notes.listAll);

// service: ownership is part of the query
export async function removeNote(userId, noteId) {
  const rows = await query(
    "DELETE FROM notes WHERE id = $1 AND user_id = $2 RETURNING id",
    [noteId, userId]
  );
  if (rows.length === 0) throw new HttpError(404, "Note not found");
}`,
      codeW: 8.4,
      points: ['Use req.user.sub, never a userId from the body.', 'AND user_id = $2 stops cross-user deletes.', '404, not 403: do not reveal other users’ notes.', 'Admins get separate, explicit routes.'],
    },
    {
      type: 'table', title: '401 or 403?',
      head: ['Situation', 'Status', 'Message'],
      widths: [0.5, 0.16, 0.34],
      rows: [
        ['No Authorization header', '401', 'Missing token'],
        ['Token expired or tampered with', '401', 'Invalid or expired token'],
        ['Valid user calls an admin route', '403', 'Forbidden'],
        ['Valid user deletes someone else’s note', '404', 'Note not found'],
        ['Valid user deletes their own note', '204', '(no body)'],
      ],
      note: '401 means “log in”; 403 means “logged in, but no”.',
    },
    {
      type: 'compare', title: 'Where should the browser keep the token?',
      cols: [
        { head: 'localStorage', icon: 'LuHardDrive', tone: 'warn', items: ['Easy: read it and set the header', 'Any injected script can read it (XSS)', 'Fine for learning projects', 'Keep expiry short'] },
        { head: 'httpOnly cookie', icon: 'LuCookie', tone: 'good', items: ['JavaScript cannot read it', 'Sent automatically by the browser', 'Needs SameSite and CSRF care', 'Often preferred in production'] },
      ],
      verdict: 'This week: the Bearer header, for clarity. Week 9 adds CORS, security headers and rate limits.',
    },
    {
      type: 'quiz', questions: [
        { q: 'A logged-in user (role "user") calls GET /notes/admin/all. Status?', options: ['200', '401', '403', '404'], answer: 2, why: 'Authenticated, but not allowed: 403 Forbidden.' },
        { q: 'Someone decodes a JWT payload and sees the role. Is that a breach?', options: ['Yes, JWTs are encrypted', 'No: payloads are readable by design; the signature stops changes', 'Yes, rotate all passwords', 'Only if the role is admin'], answer: 1, why: 'JWTs are signed, not encrypted; keep secrets out of them.' },
      ],
    },
    // ---------------- Lecture 24 ----------------
    { type: 'divider', n: 24, icon: 'LuClipboardCheck', topics: ['What Milestone 1 checks', 'How the review runs', 'Common review comments', 'Fixing and resubmitting'] },
    {
      type: 'table', title: 'Milestone 1: what is reviewed',
      head: ['Area', 'Pass means'],
      widths: [0.26, 0.74],
      firstBold: true,
      rows: [
        ['API design', 'REST routes, correct status codes, one error format'],
        ['Structure', 'Routes → controllers → services; no SQL in controllers'],
        ['Database', 'Schema with keys and constraints; parameterised queries only'],
        ['Validation', 'Zod on every body and parameter'],
        ['Auth', 'bcrypt hashes, JWT middleware, ownership checks, one admin route'],
        ['Repo', 'README with setup steps, .env.example, no secrets committed'],
      ],
    },
    {
      type: 'steps', title: 'How the review runs (20 minutes per team)',
      steps: [
        { icon: 'LuPlay', head: 'Demo', text: 'Sign up, log in, CRUD, a forbidden call.' },
        { icon: 'LuCode', head: 'Code walk', text: 'Trainer picks two files; you explain them.' },
        { icon: 'LuBug', head: 'Break it', text: 'Bad input, missing token, another user’s id.' },
        { icon: 'LuListChecks', head: 'Comments', text: 'Written as GitHub issues to fix this week.' },
      ],
    },
    {
      type: 'cards', title: 'Review comments we expect to write',
      cards: [
        { icon: 'LuKeyRound', head: 'Secret in the repo', text: 'JWT_SECRET in code or a committed .env.', tone: 'bad' },
        { icon: 'LuUsers', head: 'Missing ownership', text: 'Any user can edit any note by id.', tone: 'warn' },
        { icon: 'LuDatabase', head: 'SQL in controllers', text: 'Move it to the service layer.' },
        { icon: 'LuCircleAlert', head: '500 for bad input', text: 'Validation missing on a route.', tone: 'sky' },
      ],
    },
    {
      type: 'code', title: 'A quick self-check before the review', lang: 'bash', file: 'terminal',
      code: `# 1. secrets never committed?
git log --all -p | grep -i "jwt_secret=" || echo "clean"

# 2. no token: expect 401
curl -i http://localhost:3000/api/notes

# 3. another user's note: expect 404
curl -i -X DELETE http://localhost:3000/api/notes/1 \\
     -H "Authorization: Bearer $RAVI_TOKEN"

# 4. bad input: expect 400, not 500
curl -i -X POST http://localhost:3000/api/notes \\
     -H "Authorization: Bearer $ASHA_TOKEN" \\
     -H "Content-Type: application/json" -d '{"title": ""}'`,
      points: ['Run these before your slot.', 'A leaked secret must be rotated, not just deleted.', 'Each check maps to a review row.', 'Add them to your Postman collection.'],
    },
    {
      type: 'lab', title: 'Milestone 1 review and fixes', ref: 'L24 practice', time: '20 min review + fixes',
      goal: 'Pass the code review of the API with database and authentication, and close every review comment.',
      steps: [
        'Run the self-check; fix anything that fails before your slot.',
        'Demo sign-up, login, CRUD and a forbidden call in under 5 minutes.',
        'Explain the two files the trainer picks.',
        'Turn each comment into an issue; fix it in its own commit; link the commit.',
      ],
      deliver: 'Milestone 1: review passed and every comment closed with a linked commit.',
      visual: { kind: 'terminal', title: 'gh issue list', lines: ['#14 ownership on PATCH  closed', '#15 secret in config.js closed', '#16 500 on empty title  closed', '#17 README setup steps  open', '3 of 4 closed'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'You find JWT_SECRET in an old commit. Enough to delete it in a new commit?', options: ['Yes', 'No: it stays in history; rotate the secret too', 'Only if the repo is private', 'Yes, if you force-push'], answer: 1, why: 'Anyone with the history has it; a new secret makes old tokens useless.' },
        { q: 'The reviewer sends a note id owned by another user to DELETE. Best result?', options: ['204', '403 with the owner’s name', '404 Note not found', '500'], answer: 2, why: 'The query matched nothing for this user; do not reveal the note exists.' },
      ],
    },
  ],
  recap: [
    'Store bcrypt hashes with a cost factor; never plain, encrypted or fast-hashed passwords.',
    'Validate, hash, insert; on login give one message for every failure.',
    'A JWT is signed, not encrypted: readable payload, short expiry, secret in .env.',
    'requireAuth gives 401; requireRole gives 403; ownership lives in the SQL WHERE.',
    'Milestone 1: demo, explain your code, and close every review comment with a commit.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Hash and compare in a small script.', 'Decode a JWT at the command line.'] },
    { level: 'Core', items: ['Sign-up and login endpoints.', 'Protect project routes; one admin route.'] },
    { level: 'Stretch', items: ['Refresh tokens with rotation.', 'Constant-time login for unknown emails.'] },
  ],
  next: {
    cards: [
      { icon: 'LuShield', k: 'Next week', t: 'API security: CORS, Helmet and security headers, rate limiting, injection, and keeping secrets out of code.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Milestone 1 review: API, database and authentication; every comment closed.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Call your API from a page on another port and note the error you see.' },
    ],
  },
};
