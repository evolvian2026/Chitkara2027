// Tier 1 · Full Stack MERN (6th semester), week 7: Auth and security. Lectures 19–21.
module.exports = {
  weekTitle: 'Auth and security',
  outcomes: [
    { icon: 'LuKeyRound', t: 'Pair a short-lived access token with a rotating refresh token kept in an httpOnly cookie.' },
    { icon: 'LuShieldAlert', t: 'Name the common OWASP web risks and apply a security checklist to the capstone.' },
    { icon: 'LuLogIn', t: 'Explain the OAuth 2.0 code flow with PKCE, and add Google sign-in and roles.' },
    { icon: 'LuFlame', t: 'Use Firebase Authentication, Firestore and Hosting, and say when Firebase fits.' },
    { icon: 'LuCloud', t: 'Sign users in with Amazon Cognito and verify its tokens in Express and Next.js.' },
  ],
  roadmap: [
    { icon: 'LuServer', k: 'Week 6', t: 'Backend, types and AWS', s: 'Express + TS, GraphQL, tRPC, AWS SDK.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Auth and security', s: 'JWT, OAuth, Firebase, Cognito, OWASP.' },
    { icon: 'LuCreditCard', k: 'Week 8', t: 'Payments and Milestone 1', s: 'Integration, test payments, DynamoDB.' },
    { icon: 'LuRocket', k: 'Weeks 9–16', t: 'Testing to launch', s: 'Tests, CI/CD, deployment, demo day.' },
  ],
  body: [
    // ---------------- Lecture 19 ----------------
    { type: 'divider', n: 19, icon: 'LuKeyRound', topics: ['Access and refresh tokens', 'Where each token lives', 'Rotation and reuse detection', 'OWASP risks and fixes'] },
    {
      type: 'keyidea', icon: 'LuKeyRound', title: 'Short access, long refresh',
      statement: 'An access token proves who you are for about 15 minutes, so a stolen one dies quickly. A refresh token lasts days, is sent to one route only, and is replaced every time it is used.',
      sub: 'Short tokens limit damage; refresh tokens keep users signed in without long-lived access.',
    },
    {
      type: 'table', title: 'Access token vs refresh token',
      head: ['', 'Access token', 'Refresh token'],
      widths: [0.22, 0.39, 0.39],
      firstBold: true,
      rows: [
        ['Format', 'Signed JWT: sub, role, exp', 'Random 32 bytes; only its hash is stored'],
        ['Lifetime', '10–15 minutes', '7–30 days, rotated on every use'],
        ['Kept in', 'Memory in the React app', 'httpOnly, Secure, SameSite cookie'],
        ['Sent to', 'Every API call (Authorization header)', 'Only POST /auth/refresh (cookie path)'],
        ['If stolen', 'Useful until it expires', 'Reuse is detected; the whole family is revoked'],
      ],
    },
    {
      type: 'diagram', title: 'The refresh flow',
      visual: { kind: 'seq', actors: ['React app', 'API', 'Database'], msgs: [
        { a: 0, b: 1, t: 'GET /orders (expired access)' },
        { a: 1, b: 0, t: '401', tone: 'bad' },
        { a: 0, b: 1, t: 'POST /auth/refresh (cookie)' },
        { a: 1, b: 2, t: 'find hash; mark used; save new' },
        { a: 1, b: 0, t: 'new access + new cookie', tone: 'good' },
        { a: 0, b: 1, t: 'retry GET /orders' },
      ] },
      side: { head: 'What to notice', items: ['The user never sees the 401.', 'Each refresh token works once.', 'The database stores hashes, not tokens.', 'Logout deletes the family.'] },
    },
    {
      type: 'code', title: 'Issuing both tokens at login', lang: 'js', file: 'services/tokens.ts',
      code: `import crypto from "node:crypto";
import jwt from "jsonwebtoken";

const WEEK = 7 * 864e5;                       // 864e5 ms = one day
export const sha256 = (s: string) =>
  crypto.createHash("sha256").update(s).digest("hex");

export const signAccess = (sub: string, role: string) =>
  jwt.sign({ sub, role }, env.JWT_SECRET, { expiresIn: "15m" });

export async function issueRefresh(res, userId: string,
                                   family = crypto.randomUUID()) {
  const token = crypto.randomBytes(32).toString("base64url");
  await RefreshToken.create({ hash: sha256(token), userId, family,
                              expiresAt: new Date(Date.now() + WEEK) });
  res.cookie("refresh", token, { httpOnly: true, secure: true,
    sameSite: "strict", path: "/auth/refresh", maxAge: WEEK });
}`,
      codeW: 8.6,
      points: ['Store only the hash.', 'path limits where the cookie is sent.', 'A family ties all rotations together.', 'Cookie and row expire together.'],
    },
    {
      type: 'code', title: 'Refresh with rotation and reuse detection', lang: 'js', file: 'routes/auth.ts',
      code: `router.post("/auth/refresh", async (req, res) => {
  const token = req.cookies.refresh;              // httpOnly cookie
  const row = token &&
    await RefreshToken.findOne({ hash: sha256(token) });
  if (!row || row.expiresAt < new Date()) return res.sendStatus(401);

  if (row.usedAt) {                               // used twice: stolen
    await RefreshToken.deleteMany({ family: row.family });
    return res.sendStatus(401);
  }
  row.usedAt = new Date();
  await row.save();

  const user = await User.findById(row.userId);
  await issueRefresh(res, user.id, row.family);   // rotate
  res.json({ accessToken: signAccess(user.id, user.role) });
});`,
      codeW: 8.6,
      points: ['Every token works once.', 'A second use revokes the family.', 'The attacker and the user are both logged out.', 'Logout: delete the family, clear the cookie.'],
    },
    {
      type: 'code', title: 'The client retries once after a 401', lang: 'js', file: 'lib/api.ts',
      code: `let accessToken: string | null = null;     // memory, not localStorage

export async function api(path: string, init: RequestInit = {}) {
  const call = () => fetch(path, { ...init, headers: {
    ...init.headers, Authorization: \`Bearer \${accessToken}\` } });

  let res = await call();
  if (res.status === 401) {
    const r = await fetch("/auth/refresh",
                          { method: "POST", credentials: "include" });
    if (!r.ok) { location.href = "/login"; throw new Error("signed out"); }
    accessToken = (await r.json()).accessToken;
    res = await call();                          // retry once
  }
  return res;
}`,
      codeW: 8.6,
      points: ['credentials: "include" sends the cookie.', 'One retry, never a loop.', 'A page reload calls refresh first.', 'Several tabs: share one refresh promise.'],
    },
    {
      type: 'table', title: 'OWASP risks, and what we do in the capstone',
      head: ['Risk', 'What it looks like', 'Our fix'],
      widths: [0.25, 0.37, 0.38],
      firstBold: true,
      rows: [
        ['Broken access control', 'GET /orders/42 returns someone else’s order', 'Filter every query by req.user.sub'],
        ['Injection', 'A search box builds a query from raw input', 'Zod validation; parameterised queries'],
        ['Cross-site scripting', 'A review shows <script> to other users', 'React escapes; no dangerouslySetInnerHTML'],
        ['Authentication failures', 'Unlimited login attempts', 'Rate limits; bcrypt; short tokens'],
        ['Misconfiguration', 'CORS set to *, stack traces in 500s', 'Allow-list origins; Helmet; generic errors'],
        ['Vulnerable components', 'An old package with a known CVE', 'npm audit and Dependabot in CI'],
      ],
      note: 'Names follow the OWASP Top 10; read the current list at owasp.org.',
    },
    {
      type: 'mistakes', title: 'Token mistakes that become incidents',
      items: [
        { bad: 'Access token valid for 30 days.', fix: '15 minutes, plus a refresh token.' },
        { bad: 'Refresh token in localStorage.', fix: 'httpOnly cookie on one path.' },
        { bad: 'Raw refresh tokens in the database.', fix: 'Store a SHA-256 hash.' },
        { bad: 'JWT_SECRET in the repo.', fix: 'Parameter Store or Secrets Manager.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'A refresh token is used a second time. What should the API do?', options: ['Issue new tokens', 'Revoke the whole token family and return 401', 'Ignore it', 'Extend its expiry'], answer: 1, why: 'A second use means a copy exists; revoking the family logs out both copies.' },
        { q: 'Where should a React app keep its access token?', options: ['localStorage', 'In memory', 'A URL parameter', 'A non-httpOnly cookie'], answer: 1, why: 'Memory is cleared on reload, and refresh restores it; XSS cannot read old tokens from storage.' },
      ],
    },
    // ---------------- Lecture 20 ----------------
    { type: 'divider', n: 20, icon: 'LuLogIn', topics: ['OAuth 2.0 and OpenID Connect', 'Google sign-in', 'Roles', 'Firebase as a backend'] },
    {
      type: 'diagram', title: 'OAuth 2.0 authorisation code flow with PKCE',
      visual: { kind: 'flow', steps: [{ t: 'Redirect', s: 'app → Google + challenge' }, { t: 'Consent', s: 'user signs in' }, { t: 'Code', s: 'Google → app callback' }, { t: 'Exchange', s: 'code + verifier → tokens' }, { t: 'Session', s: 'app’s own tokens' }] },
      side: { head: 'Why PKCE', items: ['The app makes a random verifier.', 'It sends only its hash (the challenge).', 'A stolen code is useless without the verifier.', 'Required for browser and mobile apps.'] },
    },
    {
      type: 'table', title: 'OAuth words you will hear',
      head: ['Term', 'Meaning'],
      widths: [0.28, 0.72],
      firstBold: true,
      rows: [
        ['OAuth 2.0', 'Lets an app act on a user’s behalf; it is about access, not identity'],
        ['OpenID Connect', 'Adds identity on top: an ID token that says who signed in'],
        ['ID token', 'A JWT for the app: sub, email, name. Never send it to other APIs'],
        ['Access token', 'For calling an API, such as Google Calendar or your own'],
        ['Scope', 'What the app asks for: openid email profile'],
        ['State', 'A random value checked on return, to stop forged callbacks'],
      ],
    },
    {
      type: 'code', title: 'Google sign-in with Firebase Authentication', lang: 'js', file: 'lib/firebase.ts',
      code: `import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup }
  from "firebase/auth";

const app = initializeApp({ apiKey: "…",            // public config
  authDomain: "shop-dev.firebaseapp.com", projectId: "shop-dev" });
export const auth = getAuth(app);

export async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, new GoogleAuthProvider());
  const idToken = await cred.user.getIdToken();     // send to your API
  return fetch("/session", { method: "POST",
    headers: { Authorization: \`Bearer \${idToken}\` } });
}`,
      codeW: 8.6,
      points: ['Firebase handles the OAuth flow.', 'The web config is public by design.', 'Security comes from rules and server checks.', 'ID tokens last one hour; the SDK refreshes them.'],
    },
    {
      type: 'code', title: 'Verify the Firebase token and check a role', lang: 'js', file: 'middleware/firebaseAuth.ts',
      code: `import { getAuth } from "firebase-admin/auth";

export async function requireUser(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "Missing token" });
  try {
    req.user = await getAuth().verifyIdToken(token); // uid, role?
    next();
  } catch { res.status(401).json({ error: "Invalid token" }); }
}

export const requireRole = (role: string) => (req, res, next) =>
  req.user?.role === role ? next()
    : res.status(403).json({ error: "Forbidden" });

// once, from an admin script:
// await getAuth().setCustomUserClaims(uid, { role: "admin" });`,
      codeW: 8.6,
      points: ['verifyIdToken checks signature, audience, expiry.', 'Custom claims appear on the decoded token.', 'The user gets the claim at the next token refresh.', '401: who are you? 403: not allowed.'],
    },
    {
      type: 'cards', title: 'Firebase as a backend-as-a-service',
      cards: [
        { icon: 'LuUserCheck', head: 'Authentication', text: 'Email, Google, phone; tokens handled for you.' },
        { icon: 'LuDatabase', head: 'Firestore', text: 'Document database with live updates and rules.', tone: 'sky' },
        { icon: 'LuGlobe', head: 'Hosting', text: 'Static sites and SPAs on a CDN, with HTTPS.', tone: 'good' },
        { icon: 'LuShieldCheck', head: 'Security rules', text: 'Who can read and write each document.', tone: 'warn' },
      ],
    },
    {
      type: 'compare', title: 'When Firebase fits, and when it does not',
      cols: [
        { head: 'Fits', icon: 'LuCircleCheck', tone: 'good', items: ['Prototypes and hackathons', 'Small teams with no backend owner', 'Live data: chat, dashboards', 'Mobile apps needing offline sync'] },
        { head: 'Think twice', icon: 'LuTriangleAlert', tone: 'warn', items: ['Complex queries, joins, reports', 'Heavy server-side business logic', 'Strict data-residency rules', 'Costs that grow per read at scale'] },
      ],
      verdict: 'For the capstone, Firebase Auth is a demo; Cognito is the AWS path we build on.',
    },
    {
      type: 'quiz', questions: [
        { q: 'What does PKCE protect against?', options: ['XSS', 'An intercepted authorisation code being exchanged by an attacker', 'SQL injection', 'Expired tokens'], answer: 1, why: 'Only the app holds the verifier that matches the challenge.' },
        { q: 'You set a custom claim role = admin. The user still gets 403. Why?', options: ['Claims never reach tokens', 'The current ID token predates the claim; refresh it', 'Admins need a new account', 'Firebase is down'], answer: 1, why: 'Claims appear at the next token refresh: getIdToken(true) or sign in again.' },
      ],
    },
    // ---------------- Lecture 21 ----------------
    { type: 'divider', n: 21, icon: 'LuCloud', topics: ['User pools and app clients', 'Hosted UI and social login', 'Verifying Cognito tokens', 'Cognito vs Firebase vs your own JWT'] },
    {
      type: 'diagram', title: 'Cognito in the capstone',
      visual: { kind: 'boxes', nodes: [
        { id: 'b', x: 2, y: 40, w: 22, h: 22, t: 'Browser', s: 'Next.js app' },
        { id: 'h', x: 34, y: 6, w: 28, h: 22, t: 'Cognito hosted UI', s: 'sign-in page', tone: 'acc' },
        { id: 'g', x: 76, y: 6, w: 22, h: 22, t: 'Google', s: 'social login' },
        { id: 'p', x: 76, y: 44, w: 22, h: 22, t: 'User pool', s: 'users · groups' },
        { id: 'a', x: 34, y: 76, w: 28, h: 22, t: 'Express API', s: 'verifies JWT', tone: 'good' },
      ], edges: [{ a: 'b', b: 'h', t: 'redirect' }, { a: 'h', b: 'g' }, { a: 'h', b: 'p' }, { a: 'b', b: 'a', t: 'access token' }, { a: 'a', b: 'p', t: 'public keys' }] },
      side: { head: 'The parts', items: ['User pool: the user directory.', 'App client: one per front end.', 'Hosted UI: a ready-made login page.', 'API checks tokens against the pool’s public keys.'] },
    },
    {
      type: 'table', title: 'The three Cognito tokens',
      head: ['Token', 'Use it for', 'Useful claims'],
      widths: [0.2, 0.4, 0.4],
      firstBold: true,
      rows: [
        ['ID token', 'Showing who is signed in, in the app', 'sub, email, name'],
        ['Access token', 'Calling your API', 'sub, client_id, scope, cognito:groups'],
        ['Refresh token', 'Getting new ID and access tokens', 'Opaque to you; default 30 days'],
      ],
      note: 'Send the access token to your API, not the ID token. Groups such as admin arrive in cognito:groups.',
    },
    {
      type: 'code', title: 'Verify Cognito tokens in Express', lang: 'js', file: 'middleware/cognito.ts',
      code: `import { CognitoJwtVerifier } from "aws-jwt-verify";

const verifier = CognitoJwtVerifier.create({
  userPoolId: env.COGNITO_POOL_ID,      // ap-south-1_xxxxxxx
  clientId: env.COGNITO_CLIENT_ID,
  tokenUse: "access",
});

export async function requireUser(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  try {
    req.user = await verifier.verify(token ?? "");   // keys cached
    next();
  } catch { res.status(401).json({ error: "Invalid token" }); }
}

export const requireGroup = (g: string) => (req, res, next) =>
  req.user?.["cognito:groups"]?.includes(g) ? next()
    : res.status(403).json({ error: "Forbidden" });`,
      codeW: 8.6,
      points: ['aws-jwt-verify fetches and caches the JWKS.', 'It checks issuer, client, expiry and token use.', 'Groups become roles.', 'Pool and client IDs are config, not secrets.'],
    },
    {
      type: 'code', title: 'The same check in a Next.js route handler', lang: 'js', file: 'app/api/orders/route.ts',
      code: `import { verifier } from "@/lib/cognito";

export async function GET(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  let user;
  try { user = await verifier.verify(auth.replace("Bearer ", "")); }
  catch {
    return Response.json({ error: "Invalid token" }, { status: 401 });
  }
  const orders = await listOrders(user.sub);  // this user's orders only
  return Response.json(orders);
}`,
      codeW: 8.6,
      points: ['Same verifier, shared from lib/.', 'user.sub filters the data.', 'Server components can read a cookie instead.', 'Never trust a userId from the request body.'],
    },
    {
      type: 'steps', title: 'Setting up the user pool',
      steps: [
        { icon: 'LuUsers', head: 'Create the pool', text: 'Email sign-in; MFA optional.' },
        { icon: 'LuAppWindow', head: 'App client', text: 'Public client, code flow, PKCE.' },
        { icon: 'LuLink', head: 'Callback URLs', text: 'localhost and the deployed URL.' },
        { icon: 'LuUserCog', head: 'Google and groups', text: 'Add Google; create admin group.' },
      ],
    },
    {
      type: 'table', title: 'Cognito, Firebase Auth or your own JWT?',
      head: ['', 'Amazon Cognito', 'Firebase Auth', 'Your own JWT'],
      widths: [0.22, 0.26, 0.26, 0.26],
      firstBold: true,
      rows: [
        ['Best when', 'Rest of the stack is on AWS', 'Firebase or Google Cloud app', 'Learning, or full control'],
        ['Social login', 'Built in, hosted UI', 'Built in, client SDK', 'You build each provider'],
        ['Roles', 'Groups in the token', 'Custom claims', 'Your own column'],
        ['You maintain', 'Pool config', 'Project config', 'Hashing, reset, rotation, MFA'],
        ['Lock-in', 'Medium: AWS', 'Medium: Google', 'None'],
      ],
      note: 'Capstone default: Cognito, because data and hosting are on AWS. Keep the auth check in one middleware so it can change.',
    },
    {
      type: 'lab', title: 'Cognito login on a capstone branch', ref: 'L19–L21 practice', time: '60 min',
      goal: 'Replace the capstone’s demo login with Cognito, keep roles, and pass the security checklist.',
      steps: [
        'Create a user pool, an app client with PKCE, and an admin group.',
        'Wire the hosted UI sign-in and sign-out into the Next.js app.',
        'Protect /api/orders with the verifier; one admin-only route.',
        'Run the OWASP checklist; open an issue for each gap.',
      ],
      deliver: 'Branch feat/cognito: Google sign-in works, admin route returns 403 for others.',
      visual: { kind: 'terminal', title: 'curl checks', lines: ['GET /api/orders', '  no token     → 401', '  user token   → 200 (own)', 'GET /api/admin/orders', '  user token   → 403', '  admin token  → 200'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Which Cognito token should the React app send to your Express API?', options: ['ID token', 'Access token', 'Refresh token', 'All three'], answer: 1, why: 'Access tokens are meant for APIs; set tokenUse: "access" in the verifier.' },
        { q: 'A request body says { userId: "u42" }. How should the route pick whose orders to return?', options: ['Use body.userId', 'Use the verified token’s sub', 'Use a query string', 'Ask the client'], answer: 1, why: 'Only the verified token is trustworthy; the body is attacker-controlled.' },
      ],
    },
  ],
  recap: [
    'A 15-minute access token in memory, and a rotating refresh token in an httpOnly cookie on one path.',
    'Detect refresh-token reuse and revoke the family; store only hashes.',
    'OAuth code flow with PKCE for sign-in; OpenID Connect adds the ID token.',
    'Firebase is fast for prototypes; custom claims carry roles, refreshed with the token.',
    'Cognito: user pool, hosted UI, groups as roles; verify access tokens with aws-jwt-verify.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Decode a JWT; read exp and sub.', 'List your routes needing auth.'] },
    { level: 'Core', items: ['Refresh rotation with reuse check.', 'Cognito login and an admin group.'] },
    { level: 'Stretch', items: ['MFA with an authenticator app.', 'Refresh in Next.js middleware.'] },
  ],
  next: {
    cards: [
      { icon: 'LuCreditCard', k: 'Next week', t: 'Integration and payments in test mode, the Milestone 1 review, and data modelling with DynamoDB.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Security checklist applied; Cognito login working on a capstone branch.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Create a Razorpay or Stripe test account; do not enter real card details.' },
    ],
  },
};
