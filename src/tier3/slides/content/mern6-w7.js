// Full Stack Engineering, week 7: JWT, refresh tokens and RBAC. Sessions 18–20.
module.exports = {
  weekTitle: 'JWT, refresh tokens and RBAC',
  outcomes: [
    { icon: 'LuKeyRound', t: 'Explain the three parts of a JWT and what the signature does and does not protect.' },
    { icon: 'LuFileCheck', t: 'Sign and verify access tokens with an expiry, and send them in the Authorization header.' },
    { icon: 'LuRefreshCw', t: 'Add refresh tokens with rotation, safe storage and revocation when a token is reused.' },
    { icon: 'LuShieldCheck', t: 'Protect Express routes with auth middleware and role-based permissions.' },
    { icon: 'LuBan', t: 'Return 401 and 403 correctly, and guard React routes to match the server.' },
  ],
  roadmap: [
    { icon: 'LuSettings2', k: 'Week 6', t: 'Interceptors, Swagger and auth', s: 'Axios instances, OpenAPI, bcrypt passwords.' },
    { icon: 'LuMapPin', k: 'This week', t: 'JWT, refresh tokens and RBAC', s: 'Tokens, rotation, middleware, roles.' },
    { icon: 'LuShield', k: 'Week 8', t: 'API hardening and uploads', s: 'Rate limits, CORS, Helmet, validation, Multer.' },
    { icon: 'LuFlaskConical', k: 'Labs 6–7', t: 'Guards and Mini Project 2', s: 'Navigation guards; React front end on a REST API.' },
  ],
  body: [
    // ---------------- Session 18 ----------------
    { type: 'divider', n: 18, icon: 'LuKeyRound', topics: ['Sessions versus tokens', 'Header, payload, signature', 'Signing and verifying', 'Access tokens and expiry'] },
    {
      type: 'compare', title: 'Server sessions or signed tokens?', vs: true,
      cols: [
        { head: 'Server session', icon: 'LuDatabase', tone: 'sky', items: ['Server stores session data; the cookie holds an id', 'Logout: delete the row, effective at once', 'Every request looks up the store', 'Scaling needs a shared store such as Redis'] },
        { head: 'JWT access token', icon: 'LuKeyRound', tone: 'good', items: ['The token itself carries the user id and role', 'Verified by signature: no lookup', 'Cannot be cancelled before it expires', 'So keep it short-lived: 5–15 minutes'] },
      ],
      verdict: 'Most SPAs pair a short-lived JWT access token with a long-lived, revocable refresh token.',
    },
    {
      type: 'diagram', title: 'Anatomy of a JWT',
      visual: { kind: 'boxes', nodes: [
        { id: 'h', x: 0, y: 6, w: 30, h: 40, t: 'Header', s: '{"alg":"HS256","typ":"JWT"}', tone: 'bad' },
        { id: 'p', x: 35, y: 6, w: 30, h: 40, t: 'Payload', s: '{"sub":"u42","role":"user","exp":…}', tone: 'acc' },
        { id: 's', x: 70, y: 6, w: 30, h: 40, t: 'Signature', s: 'HMAC-SHA256(header.payload, secret)', tone: 'sky' },
        { id: 't', x: 0, y: 64, w: 100, h: 26, t: 'eyJhbGciOi… . eyJzdWIiOi… . SflKxwRJSM…', s: 'three base64url parts joined by dots' },
      ], edges: [{ a: 'h', b: 't' }, { a: 'p', b: 't' }, { a: 's', b: 't' }] },
      side: { head: 'Read this carefully', items: ['Header and payload are encoded, not encrypted.', 'Anyone can decode and read the payload.', 'The signature proves nobody changed it.', 'Never put passwords or secrets in the payload.'] },
    },
    {
      type: 'table', title: 'Standard claims in the payload',
      head: ['Claim', 'Meaning', 'Example'],
      widths: [0.14, 0.46, 0.4],
      rows: [
        ['sub', 'Subject: who the token is about', '"u42" (the user id)'],
        ['exp', 'Expiry time, seconds since 1970', '1738400000 (15 minutes ahead)'],
        ['iat', 'Issued at', '1738399100'],
        ['iss / aud', 'Issuer and intended audience', '"booking-api" / "booking-web"'],
        ['role', 'A custom claim your app defines', '"admin"'],
      ],
      note: 'Keep the payload small: the token travels with every request.',
    },
    {
      type: 'code', title: 'Sign and verify with jsonwebtoken', lang: 'js', file: 'server/auth/tokens.js',
      code: `import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET;   // 32+ random bytes

export function signAccess(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    SECRET,
    { expiresIn: "15m", issuer: "booking-api" }
  );
}

export function verifyAccess(token) {
  // throws TokenExpiredError or JsonWebTokenError
  return jwt.verify(token, SECRET, {
    algorithms: ["HS256"],
    issuer: "booking-api",
  });
}`,
      points: ['The secret lives in an environment variable, never in Git.', 'Pin algorithms to stop algorithm-swap attacks.', 'verify() checks the signature and the expiry together.'],
    },
    {
      type: 'diagram', title: 'Login, then every request',
      visual: { kind: 'seq', actors: ['React app', 'Express API', 'MongoDB'], msgs: [
        { a: 0, b: 1, t: 'POST /auth/login {email, password}' },
        { a: 1, b: 2, t: 'find user, bcrypt.compare()' },
        { a: 2, b: 1, t: 'user', dash: true },
        { a: 1, b: 0, t: '200 { accessToken }', dash: true },
        { a: 0, b: 1, t: 'GET /bookings  Authorization: Bearer …' },
        { a: 1, b: 0, t: '200 bookings (no DB lookup for auth)', dash: true },
      ] },
      side: { head: 'Where the token goes', items: ['Sent as Authorization: Bearer <token>.', 'Last week’s request interceptor adds it.', 'The server verifies; it stores nothing.', 'After 15 minutes the API answers 401.'] },
    },
    {
      type: 'mistakes', title: 'JWT mistakes',
      items: [
        { bad: 'Putting the user’s e-mail, address or password hash in the payload.', fix: 'The payload is readable by anyone. Store the id and role only.' },
        { bad: 'A weak secret such as "secret" or "jwt123".', fix: 'Use 32+ random bytes from crypto.randomBytes, kept in an environment variable.' },
        { bad: 'Access tokens that last 30 days.', fix: 'A stolen token works until it expires. Keep access tokens to minutes.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Can a user read the payload of their own JWT?', options: ['No, it is encrypted', 'Yes, it is only base64url-encoded', 'Only with the secret', 'Only the admin can'], answer: 1, why: 'The signature protects integrity, not secrecy.' },
      { q: 'What does jwt.verify check?', options: ['Only the format', 'The signature and the expiry', 'The database', 'The password'], answer: 1, why: 'A changed payload or an expired token both throw.' },
    ] },

    // ---------------- Session 19 ----------------
    { type: 'divider', n: 19, icon: 'LuRefreshCw', topics: ['Why access tokens must be short', 'Refresh tokens and rotation', 'Where to store each token', 'Express auth middleware'] },
    {
      type: 'keyidea', icon: 'LuRefreshCw',
      statement: 'Short access tokens limit the damage of a leak, but nobody wants to log in every 15 minutes. A refresh token, stored safely and swapped on every use, quietly gets a new access token.',
      sub: 'Rotation means each refresh token works once. If an old one shows up again, someone copied it: revoke the whole family.',
    },
    {
      type: 'diagram', title: 'Refresh with rotation',
      visual: { kind: 'seq', actors: ['React app', 'Express API', 'Token store'], msgs: [
        { a: 0, b: 1, t: 'GET /bookings → 401 (expired)' },
        { a: 0, b: 1, t: 'POST /auth/refresh (cookie: R1)' },
        { a: 1, b: 2, t: 'R1 valid and unused? mark used' },
        { a: 1, b: 2, t: 'save R2 (same family)' },
        { a: 1, b: 0, t: '200 { access } + Set-Cookie: R2', dash: true },
        { a: 0, b: 1, t: 'retry GET /bookings → 200' },
      ] },
      side: { head: 'Reuse detection', items: ['R1 is now marked used.', 'If R1 arrives again, it was stolen or replayed.', 'Revoke every token in that family.', 'The real user simply logs in again.'] },
    },
    {
      type: 'table', title: 'Where should each token live?',
      head: ['Storage', 'Readable by JavaScript?', 'Sent automatically?', 'Use it for'],
      widths: [0.24, 0.24, 0.22, 0.3],
      rows: [
        ['localStorage', 'Yes: XSS can steal it', 'No', 'Avoid for tokens'],
        ['Memory (a JS variable)', 'Only by your code; lost on reload', 'No', 'The access token'],
        ['httpOnly, Secure, SameSite cookie', 'No', 'Yes, to your API only', 'The refresh token'],
      ],
      note: 'A cookie sent automatically needs SameSite=Strict or Lax plus a narrow path (/auth/refresh) to limit CSRF.',
    },
    {
      type: 'code', title: 'Issue and rotate refresh tokens', lang: 'js', file: 'server/auth/refresh.js',
      code: `import crypto from "node:crypto";

const hash = (t) =>
  crypto.createHash("sha256").update(t).digest("hex");

export async function issueRefresh(res, userId, family) {
  const token = crypto.randomBytes(32).toString("base64url");
  await RefreshToken.create({
    userId, family: family ?? crypto.randomUUID(),
    hash: hash(token), used: false,
    expiresAt: new Date(Date.now() + 7 * 864e5), // 7 days
  });
  res.cookie("rt", token, {
    httpOnly: true, secure: true, sameSite: "strict",
    path: "/auth/refresh", maxAge: 7 * 864e5,
  });
}`,
      codeW: 8.4,
      points: ['Store a hash, never the raw token, like a password.', 'family links every token from one login.', 'The cookie is sent only to /auth/refresh.'],
    },
    {
      type: 'code', title: 'The refresh route with reuse detection', lang: 'js', file: 'server/routes/auth.js',
      code: `router.post("/auth/refresh", async (req, res) => {
  const raw = req.cookies.rt;
  if (!raw) return res.sendStatus(401);
  const doc = await RefreshToken.findOne({ hash: hash(raw) });

  if (!doc || doc.expiresAt < new Date())
    return res.sendStatus(401);
  if (doc.used) {                          // replayed token
    await RefreshToken.deleteMany({ family: doc.family });
    return res.sendStatus(401);
  }
  doc.used = true;
  await doc.save();

  const user = await User.findById(doc.userId);
  await issueRefresh(res, user.id, doc.family);  // rotate
  res.json({ accessToken: signAccess(user) });
});`,
      codeW: 8.4,
      points: ['A used token means theft: revoke the family.', 'Logout deletes the family and clears the cookie.', 'The response interceptor calls this on a 401.'],
    },
    {
      type: 'code', title: 'Express auth middleware', lang: 'js', file: 'server/middleware/auth.js',
      code: `export function requireAuth(req, res, next) {
  const header = req.get("Authorization") ?? "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token)
    return res.status(401).json({ error: "Missing token" });

  try {
    const claims = verifyAccess(token);
    req.user = { id: claims.sub, role: claims.role };
    next();
  } catch (err) {
    const msg = err.name === "TokenExpiredError"
      ? "Token expired" : "Invalid token";
    res.status(401).json({ error: msg });
  }
}

router.get("/bookings", requireAuth, listMyBookings);`,
      points: ['Every protected route gets req.user.', '401 tells the client to refresh or log in.', '“Token expired” lets the interceptor refresh silently.'],
    },
    {
      type: 'mistakes', title: 'Refresh token mistakes',
      items: [
        { bad: 'Keeping both tokens in localStorage.', fix: 'Any XSS reads them. Access token in memory; refresh token in an httpOnly cookie.' },
        { bad: 'Refresh tokens that never change.', fix: 'Rotate on every use, so a stolen one is caught the moment it is reused.' },
        { bad: 'Saving raw refresh tokens in the database.', fix: 'A database leak becomes a login leak. Store a SHA-256 hash.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'An already-used refresh token arrives. What should the server do?', options: ['Accept it once more', 'Revoke every token in its family', 'Extend its expiry', 'Ignore it'], answer: 1, why: 'Reuse means someone else has a copy, so cancel the whole chain.' },
      { q: 'Why store the refresh token in an httpOnly cookie?', options: ['It is faster', 'JavaScript, including injected scripts, cannot read it', 'Cookies never expire', 'It encrypts the token'], answer: 1, why: 'httpOnly hides the cookie from document.cookie, blunting XSS theft.' },
    ] },

    // ---------------- Session 20 ----------------
    { type: 'divider', n: 20, icon: 'LuShieldCheck', topics: ['Protecting API routes', 'Roles and permissions', 'Permission middleware', '401 versus 403'] },
    {
      type: 'compare', title: '401 or 403?', vs: true,
      cols: [
        { head: '401 Unauthorized', icon: 'LuUserX', tone: 'warn', items: ['“Who are you?”', 'No token, expired token or bad signature', 'Client should refresh or log in', 'Really means unauthenticated'] },
        { head: '403 Forbidden', icon: 'LuBan', tone: 'bad', items: ['“I know you, and the answer is no.”', 'Valid token, missing permission', 'Refreshing will not help', 'Do not retry; show a message'] },
      ],
      verdict: 'The interceptor refreshes on 401 only. On 403 it shows “You do not have access”.',
    },
    {
      type: 'table', title: 'Roles and permissions for the booking app',
      head: ['Permission', 'user', 'organiser', 'admin'],
      widths: [0.4, 0.2, 0.2, 0.2],
      rows: [
        ['booking:create', '✓', '✓', '✓'],
        ['booking:read:own', '✓', '✓', '✓'],
        ['event:create', '', '✓', '✓'],
        ['event:update:own', '', '✓', '✓'],
        ['booking:read:any', '', '', '✓'],
        ['user:manage', '', '', '✓'],
      ],
      note: 'Check permissions, not role names, in routes: adding a role then means editing one table.',
    },
    {
      type: 'code', title: 'Permission middleware', lang: 'js', file: 'server/middleware/rbac.js',
      code: `const PERMISSIONS = {
  user:      ["booking:create", "booking:read:own"],
  organiser: ["booking:create", "booking:read:own",
              "event:create", "event:update:own"],
  admin:     ["*"],
};

export const can = (role, perm) => {
  const list = PERMISSIONS[role] ?? [];
  return list.includes("*") || list.includes(perm);
};

export const requirePermission = (perm) => (req, res, next) =>
  can(req.user?.role, perm)
    ? next()
    : res.status(403).json({ error: "Forbidden" });

router.post("/events", requireAuth,
  requirePermission("event:create"), createEvent);`,
      points: ['requireAuth runs first, so req.user exists.', 'Unknown roles get no permissions by default.', 'Middleware order matters: auth, then permission, then handler.'],
    },
    {
      type: 'code', title: 'Ownership checks: the “:own” part', lang: 'js', file: 'server/controllers/events.js',
      code: `export async function updateEvent(req, res) {
  const event = await Event.findById(req.params.id);
  if (!event) return res.sendStatus(404);

  const isOwner = event.organiserId.equals(req.user.id);
  if (!isOwner && !can(req.user.role, "*"))
    return res.status(403).json({ error: "Not your event" });

  Object.assign(event, pick(req.body, ["title", "date"]));
  await event.save();
  res.json(event);
}

// pick() copies only allowed fields, so a user cannot
// send { organiserId: "someone-else" } in the body`,
      points: ['Roles say what kind of thing; ownership says which one.', 'Missing ownership checks are a top API risk (BOLA).', 'Whitelist updatable fields.'],
    },
    {
      type: 'code', title: 'Matching guards in React', lang: 'js', file: 'client/src/routes/Protected.jsx',
      code: `export function Protected({ perm, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner />;
  if (!user)
    return <Navigate to="/login" replace
                     state={{ from: location }} />;
  if (perm && !can(user.role, perm))
    return <Forbidden />;
  return children;
}

<Route path="/events/new" element={
  <Protected perm="event:create"><NewEvent /></Protected>
} />`,
      points: ['The UI guard is for user experience only.', 'The server check is the real security.', 'state.from returns users to where they were after login.'],
    },
    {
      type: 'mistakes', title: 'Authorisation mistakes',
      items: [
        { bad: 'Hiding the admin button and calling that security.', fix: 'Anyone can call the API with curl. Check permissions on the server.' },
        { bad: 'Returning 401 for a logged-in user without permission.', fix: 'Use 403, or the client will loop through refresh attempts.' },
        { bad: 'Checking the role but not ownership on /events/:id.', fix: 'An organiser could edit someone else’s event. Check both.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A valid user without event:create calls POST /events. Which status?', options: ['200', '401', '403', '404'], answer: 2, why: 'They are authenticated but not allowed.' },
      { q: 'Why is a React route guard not enough?', options: ['React is slow', 'The API can be called directly, bypassing the UI', 'Guards break routing', 'It is enough'], answer: 1, why: 'Only the server can enforce access.' },
    ] },
    {
      type: 'lab', title: 'Labs 6–7: guards and Mini Project 2', ref: 'Lab 6 · Lab 7', time: '2 hours per lab',
      goal: 'Protect the booking app end to end: tokens, refresh, middleware, roles and matching React guards.',
      steps: [
        'Lab 6: navigation guards for /bookings and /events/new, with redirect back after login.',
        'Access token in memory; refresh token in an httpOnly cookie with rotation.',
        'requireAuth and requirePermission on every write route; ownership on updates.',
        'Mini Project 2: the React front end talks to the REST API through the Axios interceptors.',
      ],
      deliver: 'Repository with client/ and server/; a short README listing each route and its permission.',
      visual: { kind: 'filetree', nameW: 3.4, items: [
        { t: 'server/', d: 0 },
        { t: 'auth/tokens.js', d: 1, hot: true },
        { t: 'auth/refresh.js', d: 1, hot: true },
        { t: 'middleware/auth.js', d: 1 },
        { t: 'middleware/rbac.js', d: 1 },
        { t: 'client/src/', d: 0 },
        { t: 'routes/Protected.jsx', d: 1, hot: true },
        { t: 'api/client.js', d: 1 },
      ] },
    },
  ],
  recap: [
    'A JWT is header.payload.signature: readable by anyone, tamper-evident thanks to the signature.',
    'Access tokens are short-lived and sent as Bearer tokens; verify signature, algorithm and expiry.',
    'Refresh tokens live in httpOnly cookies, are hashed in the database and rotate on every use.',
    'requireAuth sets req.user; requirePermission and ownership checks decide what they may do.',
    '401 means log in or refresh; 403 means no. UI guards help users; the server enforces.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Decode a JWT at the command line with base64 and read its claims.', 'List every route in your API with the permission it needs.'] },
    { level: 'Core', items: ['Add logout that deletes the refresh token family and clears the cookie.', 'Write Jest tests for requirePermission: allowed, forbidden, no token.'] },
    { level: 'Stretch', items: ['“Log out of all devices”: revoke every family for a user.', 'Sign with RS256 and expose the public key so another service can verify.'] },
  ],
  next: {
    cards: [
      { icon: 'LuShield', k: 'Next week', t: 'API security hardening (rate limits, CORS, Helmet, validation, injection) and file uploads with Multer.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 6–7 signed off: guards working and Mini Project 2 connected to the API.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'What could an attacker do with your login route if it accepted 10,000 attempts a minute?' },
    ],
  },
};
