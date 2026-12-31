// Full Stack Engineering, week 9: full-stack integration and end-to-end auth. Sessions 23–25.
module.exports = {
  weekTitle: 'Full-stack integration and auth',
  outcomes: [
    { icon: 'LuPlug', t: 'Connect a Vite React app to an Express API with a dev proxy and environment variables.' },
    { icon: 'LuRefreshCw', t: 'Rotate refresh tokens on the server and detect a stolen, reused token.' },
    { icon: 'LuKeyRound', t: 'Choose where to keep tokens in the browser and explain the trade-offs.' },
    { icon: 'LuUserCheck', t: 'Build an auth context with silent refresh, and protect routes in React Router.' },
    { icon: 'LuShieldCheck', t: 'Show and hide UI by role while the server still enforces every rule (Mini Project 3).' },
  ],
  roadmap: [
    { icon: 'LuShieldCheck', k: 'Week 8', t: 'API hardening and uploads', s: 'Rate limits, CORS, Helmet, validation, Multer.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Integration and auth', s: 'Proxy, env vars, auth context, protected routes.' },
    { icon: 'LuLayers', k: 'Week 10', t: 'Full-stack CRUD', s: 'Optimistic updates, errors, toasts, upload progress.' },
    { icon: 'LuFlaskConical', k: 'Labs 8–9', t: 'Auth and Mini Project 3', s: 'Token rotation; secure REST API with RBAC.' },
  ],
  body: [
    // ---------------- Session 23 ----------------
    { type: 'divider', n: 23, icon: 'LuPlug', topics: ['React talks to Express', 'CORS in development', 'Environment variables in Vite and Node', 'The Vite proxy', 'Lab 8: token rotation'] },
    {
      type: 'keyidea', icon: 'LuPlug',
      statement: 'In development you run two servers: Vite on port 5173 and Express on port 4000. In production the browser usually sees one origin. Set up development to behave like production and most CORS pain disappears.',
      sub: 'Two tools do this: the Vite proxy for development, and environment variables so the same code finds the API everywhere.',
    },
    {
      type: 'diagram', title: 'The development setup',
      visual: { kind: 'boxes', nodes: [
        { id: 'b', x: 0, y: 34, w: 18, h: 30, t: 'Browser', s: 'localhost:5173', tone: 'sky' },
        { id: 'v', x: 30, y: 34, w: 24, h: 30, t: 'Vite dev server', s: 'serves React; proxies /api', tone: 'acc' },
        { id: 'e', x: 62, y: 0, w: 38, h: 30, t: 'Express API', s: 'localhost:4000', tone: 'good' },
        { id: 'm', x: 62, y: 68, w: 38, h: 30, t: 'MongoDB', s: 'MONGO_URI from .env' },
      ], edges: [{ a: 'b', b: 'v', t: '/api' }, { a: 'v', b: 'e', t: 'forwards' }, { a: 'e', b: 'm' }] },
      side: { head: 'Why the proxy helps', items: ['The browser only ever talks to 5173.', 'Same origin, so no CORS preflight.', 'Cookies work without SameSite tricks.', 'Matches a production reverse proxy.'] },
    },
    {
      type: 'compare', title: 'CORS in development or a proxy?', vs: true,
      cols: [
        { head: 'Enable CORS on Express', icon: 'LuGlobe', tone: 'warn', items: ['cors({ origin: "http://localhost:5173", credentials: true })', 'Every non-simple request sends a preflight', 'Cookies need credentials on both sides', 'Needed anyway if the front end is on another domain'] },
        { head: 'Vite proxy', icon: 'LuArrowRightLeft', tone: 'good', items: ['Requests go to /api on the same origin', 'No preflight, no CORS headers', 'Cookies just work', 'Development only: production needs its own proxy'] },
      ],
      verdict: 'Use the proxy in development. In production, serve React and the API behind one domain, or configure CORS for the exact front-end origin.',
    },
    {
      type: 'code', title: 'The Vite proxy', lang: 'js', file: 'client/vite.config.js',
      code: `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // /api/products -> http://localhost:4000/api/products
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
});`,
      points: ['Only paths starting with /api are forwarded.', 'Everything else is served by Vite.', 'Restart Vite after changing this file.'],
    },
    {
      type: 'table', title: 'Environment variables on each side',
      head: ['', 'Vite (client)', 'Node (server)'],
      widths: [0.2, 0.4, 0.4],
      rows: [
        ['File', '.env, .env.development, .env.production', '.env loaded by dotenv (or node --env-file)'],
        ['Read with', 'import.meta.env.VITE_API_URL', 'process.env.JWT_SECRET'],
        ['Exposed', 'Only names starting with VITE_', 'Never sent to the browser'],
        ['When set', 'Baked in at build time', 'Read when the process starts'],
        ['Secrets?', 'Never: anyone can read the bundle', 'Yes, but keep .env out of Git'],
      ],
      note: 'Commit a .env.example with the names and dummy values so a new developer knows what to set.',
    },
    {
      type: 'code', title: 'One API client for the whole app', lang: 'js', file: 'client/src/api.js',
      code: `import axios from "axios";

// "" in development (use the proxy), a full URL in production
const baseURL = import.meta.env.VITE_API_URL ?? "";

export const api = axios.create({
  baseURL: \`\${baseURL}/api\`,
  withCredentials: true,        // send the refresh-token cookie
  timeout: 10_000,
});

// .env.development   VITE_API_URL=
// .env.production    VITE_API_URL=https://api.shopkart.example

export async function getProducts(page = 1) {
  const res = await api.get("/products", { params: { page } });
  return res.data;              // { items, total, page }
}`,
      points: ['Every request goes through one instance.', 'Interceptors (session 24) attach here.', 'Components never build URLs themselves.'],
    },
    {
      type: 'diagram', title: 'Lab 8: refresh-token rotation',
      visual: { kind: 'seq', actors: ['React', 'Express', 'MongoDB'], msgs: [
        { a: 0, b: 1, t: 'POST /refresh (R1)' },
        { a: 1, b: 2, t: 'mark R1 used' },
        { a: 1, b: 2, t: 'store new R2' },
        { a: 1, b: 0, t: 'token + cookie R2', dash: true },
        { a: 0, b: 1, t: 'thief replays R1' },
        { a: 1, b: 2, t: 'R1 reused: revoke all' },
        { a: 1, b: 0, t: '401: log in again', dash: true },
      ] },
      side: { head: 'Rotation in one line', items: ['Each refresh token works once.', 'Using it issues a new one.', 'A reused token means theft.', 'Then revoke the whole family.'] },
    },
    {
      type: 'code', title: 'Lab 8: the rotating refresh route', lang: 'js', file: 'server/routes/auth.js',
      code: `router.post("/refresh", async (req, res) => {
  const token = req.cookies.refresh;
  if (!token) return res.sendStatus(401);      // no cookie

  const hash = sha256(token);  // store hashes only
  const saved = await RefreshToken.findOne({ hash });
  if (!saved) return res.status(401).json({ error: "Invalid" });

  if (saved.usedAt) {          // reuse: likely theft
    await RefreshToken.deleteMany({ family: saved.family });
    return res.status(401).json({ error: "Session revoked" });
  }
  saved.usedAt = new Date();
  await saved.save();

  const user = await User.findById(saved.userId);
  const next = await issueRefresh(user, saved.family);
  setRefreshCookie(res, next);
  res.json({ accessToken: signAccess(user) });
});`,
      points: ['The family links every token in one login.', 'Hash tokens at rest, like passwords.', 'An expired token fails in issueRefresh checks.'],
    },
    {
      type: 'mistakes', title: 'Integration mistakes',
      items: [
        { bad: 'Hard-coding http://localhost:4000 in components.', fix: 'Use one API client and VITE_API_URL; production breaks otherwise.' },
        { bad: 'Putting an API secret in a VITE_ variable.', fix: 'It ships in the bundle. Keep secrets on the server only.' },
        { bad: 'cors({ origin: "*", credentials: true }).', fix: 'Browsers reject that pair. Name the exact origin.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which variable can React code read?', options: ['JWT_SECRET', 'VITE_API_URL', 'MONGO_URI', 'API_KEY'], answer: 1, why: 'Vite exposes only variables whose names start with VITE_.' },
      { q: 'A used refresh token arrives again. What should the server do?', options: ['Issue a new one', 'Ignore it', 'Revoke the token family', 'Extend its expiry'], answer: 2, why: 'Reuse means it was probably stolen; revoke every token from that login.' },
    ] },

    // ---------------- Session 24 ----------------
    { type: 'divider', n: 24, icon: 'LuKeyRound', topics: ['Login across client and server', 'Where to store tokens', 'Auth context in React', 'Silent refresh', 'Lab 8: auth middleware'] },
    {
      type: 'diagram', title: 'The login flow end to end',
      visual: { kind: 'seq', actors: ['LoginForm', 'AuthContext', 'Express'], msgs: [
        { a: 0, b: 1, t: 'login(email, pw)' },
        { a: 1, b: 2, t: 'POST /auth/login' },
        { a: 2, b: 1, t: 'token + cookie', dash: true },
        { a: 1, b: 2, t: 'GET /me + Bearer' },
        { a: 2, b: 1, t: '{ id, name, role }', dash: true },
        { a: 1, b: 0, t: 'user set: navigate', dash: true },
      ] },
      side: { head: 'Who holds what', items: ['Access token: in memory, 15 minutes.', 'Refresh token: httpOnly cookie, 7 days.', 'User object: in React context.', 'Nothing sensitive in localStorage.'] },
    },
    {
      type: 'table', title: 'Where to store tokens',
      head: ['Place', 'XSS can read it?', 'Sent automatically?', 'Survives reload?', 'Use for'],
      widths: [0.2, 0.18, 0.2, 0.18, 0.24],
      rows: [
        ['localStorage', 'Yes', 'No', 'Yes', 'Avoid for tokens'],
        ['Memory (a variable)', 'Only while page is open', 'No', 'No', 'Access token'],
        ['httpOnly cookie', 'No', 'Yes, so guard CSRF', 'Yes', 'Refresh token'],
      ],
      note: 'CSRF guard for the cookie: SameSite=Strict or Lax, path=/api/auth, and only the refresh route reads it.',
    },
    {
      type: 'keyidea', icon: 'LuKeyRound',
      statement: 'Keep the short-lived access token in memory and the long-lived refresh token in an httpOnly cookie. A reload loses the access token, so the app asks for a new one silently on start-up.',
      sub: 'An XSS bug can still act as the user while the page is open, but it cannot steal a token that works for a week.',
    },
    {
      type: 'code', title: 'An auth context', lang: 'js', file: 'client/src/auth/AuthContext.jsx',
      code: `const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false); // checked yet?
  useEffect(() => {                  // silent login on load
    refreshSession().then(setUser)
      .finally(() => setReady(true));
  }, []);

  async function login(email, password) {
    const res = await api.post("/auth/login", {email, password});
    setAccessToken(res.data.accessToken);
    setUser((await api.get("/me")).data);
  }
  async function logout() {
    await api.post("/auth/logout");
    setAccessToken(null); setUser(null);
  }
  const value = { user, ready, login, logout };
  return <AuthContext value={value}>{children}</AuthContext>;
}`,
      codeW: 8.4,
      points: ['ready stops a flash of the login page.', 'refreshSession calls /auth/refresh then /me.', 'useAuth() = useContext(AuthContext).'],
    },
    {
      type: 'code', title: 'Silent refresh with an interceptor', lang: 'js', file: 'client/src/api.js',
      code: `let accessToken = null;
export const setAccessToken = (t) => { accessToken = t; };

api.interceptors.request.use((cfg) => {
  if (accessToken)
    cfg.headers.Authorization = "Bearer " + accessToken;
  return cfg;
});

let refreshing = null;                // one refresh at a time
api.interceptors.response.use(null, async (err) => {
  const cfg = err.config;
  const skip = cfg._retried || cfg.url === "/auth/refresh";
  if (err.response?.status !== 401 || skip) throw err;
  cfg._retried = true;
  refreshing ??= api.post("/auth/refresh")
    .finally(() => { refreshing = null; });
  const { data } = await refreshing;  // throws if refresh fails
  setAccessToken(data.accessToken);
  return api(cfg);                    // replay the request
});`,
      points: ['Five parallel 401s share one refresh call.', 'skip stops loops, including on /auth/refresh.', 'If refresh fails, the caller logs out.'],
    },
    {
      type: 'code', title: 'Lab 8: the auth middleware', lang: 'js', file: 'server/middleware/auth.js',
      code: `import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const header = req.get("Authorization") ?? "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token)
    return res.status(401).json({ error: "Login required" });
  try {
    const p = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    req.user = { id: p.sub, role: p.role };
    next();
  } catch (e) {
    const expired = e.name === "TokenExpiredError";
    const error = expired ? "Expired" : "Invalid";
    res.status(401).json({ error });
  }
}`,
      points: ['401 tells the client to try a refresh.', 'Pin the algorithm list.', 'req.user is all later handlers need.'],
    },
    {
      type: 'steps', title: 'What happens when the page reloads',
      steps: [
        { icon: 'LuRotateCw', head: 'Memory cleared', text: 'The access token and user state are gone; the cookie remains.' },
        { icon: 'LuLoader', head: 'ready = false', text: 'The app shows a spinner, not the login page.' },
        { icon: 'LuRefreshCw', head: 'POST /auth/refresh', text: 'The cookie is sent; a new access token comes back.' },
        { icon: 'LuUserCheck', head: 'GET /me', text: 'The user is restored and ready becomes true.' },
      ],
    },
    {
      type: 'mistakes', title: 'Auth flow mistakes',
      items: [
        { bad: 'Redirecting to /login before the first refresh finishes.', fix: 'Wait for ready; otherwise every reload logs the user out.' },
        { bad: 'Each failed request starts its own refresh.', fix: 'Share one in-flight promise, or rotation revokes the session.' },
        { bad: 'Storing the refresh token in localStorage “for simplicity”.', fix: 'Any XSS then steals a week-long session. Use an httpOnly cookie.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why keep the access token in memory?', options: ['It is faster', 'XSS cannot take it away for later use', 'Cookies are deprecated', 'It survives reloads'], answer: 1, why: 'It vanishes with the page; a stolen copy expires in minutes.' },
      { q: 'Why share one refresh promise?', options: ['Saves bandwidth only', 'With rotation, parallel refreshes look like reuse', 'Axios requires it', 'To log out faster'], answer: 1, why: 'The second call would present an already-used token and trigger revocation.' },
    ] },

    // ---------------- Session 25 ----------------
    { type: 'divider', n: 25, icon: 'LuUserCheck', topics: ['Protected routes in React', 'Login and logout', 'Role-based UI', 'Why the server must still check', 'Lab 9: Mini Project 3'] },
    {
      type: 'code', title: 'A protected route', lang: 'js', file: 'client/src/auth/RequireAuth.jsx',
      code: `import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "./AuthContext";

export function RequireAuth({ roles }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <Spinner />;           // still checking
  if (!user)                                // not logged in
    return <Navigate to="/login" replace
                     state={{ from: location }} />;
  if (roles && !roles.includes(user.role))  // wrong role
    return <Navigate to="/forbidden" replace />;
  return <Outlet />;                        // render the child
}`,
      points: ['state.from lets login send the user back.', 'replace keeps Back from looping.', 'One component guards many routes.'],
    },
    {
      type: 'code', title: 'Wiring the routes', lang: 'js', file: 'client/src/App.jsx',
      code: `<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/login" element={<Login />} />

  <Route element={<RequireAuth />}>        {/* any user */}
    <Route path="/orders" element={<MyOrders />} />
    <Route path="/profile" element={<Profile />} />
  </Route>

  <Route element={<RequireAuth roles={["admin"]} />}>
    <Route path="/admin/items" element={<ManageProducts />} />
    <Route path="/admin/users" element={<ManageUsers />} />
  </Route>

  <Route path="/forbidden" element={<Forbidden />} />
  <Route path="*" element={<NotFound />} />
</Routes>`,
      points: ['Layout routes wrap whole groups.', 'Adding a page never means adding a check.', 'After login: navigate(from ?? "/").'],
    },
    {
      type: 'compare', title: 'What the UI does and what the server does', vs: true,
      cols: [
        { head: 'React (convenience)', icon: 'LuEyeOff', tone: 'sky', items: ['Hides the Delete button for customers', 'Redirects away from /admin', 'Makes the app feel right for each role', 'Anyone can bypass it with DevTools or curl'] },
        { head: 'Express (security)', icon: 'LuShieldCheck', tone: 'good', items: ['requireAuth on every private route', 'requireRole("admin") on admin routes', 'Ownership checks: your orders only', 'The only check that actually protects data'] },
      ],
      verdict: 'Hiding a button is not access control. Every rule shown in the UI must also be enforced on the server.',
    },
    {
      type: 'code', title: 'Role checks on both sides', lang: 'js', file: 'client/src/auth/Can.jsx',
      code: `// client: show children only for the given roles
export function Can({ roles, children }) {
  const { user } = useAuth();
  return user && roles.includes(user.role) ? children : null;
}

// <Can roles={["admin"]}>
//   <button onClick={() => remove(p._id)}>Delete</button>
// </Can>

// server/middleware/auth.js: the real check
export const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user?.role)
    ? next()
    : res.status(403).json({ error: "Forbidden" });

// router.delete("/:id", requireAuth, requireRole("admin"),
//               deleteProduct);`,
      points: ['Same role names on both sides.', '401 = who are you? 403 = not allowed.', 'Test the server with curl, not just the UI.'],
    },
    {
      type: 'code', title: 'Logging out properly', lang: 'js', file: 'server/routes/auth.js',
      code: `router.post("/logout", async (req, res) => {
  const token = req.cookies.refresh;
  if (token) {
    const hash = sha256(token);
    const saved = await RefreshToken.findOne({ hash });
    if (saved)  // end this login only
      await RefreshToken.deleteMany({ family: saved.family });
  }
  res.clearCookie("refresh", { path: "/api/auth" });
  res.status(204).end();
});

// "log out everywhere": delete every token for the user
router.post("/logout-all", requireAuth, async (req, res) => {
  await RefreshToken.deleteMany({ userId: req.user.id });
  res.clearCookie("refresh", { path: "/api/auth" });
  res.status(204).end();
});`,
      points: ['Clearing the cookie alone is not enough.', 'Delete the token server-side too.', 'The cookie path must match when clearing.'],
    },
    {
      type: 'diagram', title: 'Mini Project 3: suggested structure',
      visual: { kind: 'filetree', nameW: 3.2, items: [
        { t: 'server/', d: 0 },
        { t: 'middleware/auth.js', d: 1, s: 'requireAuth, requireRole', hot: true },
        { t: 'routes/auth.js', d: 1, s: 'register, login, refresh, logout' },
        { t: 'routes/products.js', d: 1, s: 'admin writes, public reads' },
        { t: 'routes/orders.js', d: 1, s: 'owner or admin only' },
        { t: 'tests/rbac.test.js', d: 1, s: '401 / 403 / 200 matrix', hot: true },
        { t: 'client/src/', d: 0 },
        { t: 'auth/', d: 1, s: 'AuthContext, RequireAuth, Can' },
        { t: 'api.js', d: 1, s: 'axios instance and interceptors' },
      ] },
      side: { head: 'Three roles', items: ['customer: browse, order, see own orders.', 'staff: update order status.', 'admin: manage products and users.', 'Document every route in Swagger.'] },
    },
    {
      type: 'table', title: 'Mini Project 3: marking',
      head: ['Area', 'Evidence', 'Marks'],
      widths: [0.24, 0.6, 0.16],
      rows: [
        ['Auth', 'Register, login, rotating refresh, logout; hashed tokens', '4'],
        ['RBAC on the server', 'requireRole and ownership checks; a test per role per route', '5'],
        ['React integration', 'Auth context, silent refresh, protected routes, role-based UI', '4'],
        ['Hardening and docs', 'Rate limits, Helmet, validation, Swagger, .env.example', '2'],
      ],
      note: 'The demo includes a curl call that the UI would never make, showing the server refuses it.',
    },
    {
      type: 'mistakes', title: 'Role-based UI mistakes',
      items: [
        { bad: 'Trusting a role sent in the request body.', fix: 'Read the role from the verified token or the database only.' },
        { bad: 'Admin routes guarded only by RequireAuth in React.', fix: 'Add requireRole on the server; React guards are for UX.' },
        { bad: 'Returning 404 for every refusal.', fix: 'Use 401 for no login and 403 for the wrong role, consistently.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A customer calls DELETE /api/products/7 with curl. Correct response?', options: ['200', '401', '403', '404'], answer: 2, why: 'They are logged in (not 401) but lack the role: 403 Forbidden.' },
      { q: 'What does RequireAuth render while ready is false?', options: ['The login page', 'A spinner', 'The child route', 'Nothing, then crashes'], answer: 1, why: 'It waits for the silent refresh so a logged-in user is not bounced to /login.' },
    ] },
    {
      type: 'lab', title: 'Lab 9: Mini Project 3, secure REST API with RBAC', ref: 'T25 · Lab 9', time: '2 hours + project time',
      goal: 'Ship a REST API with three roles, rotating refresh tokens and server-side checks, connected to a React front end with protected routes.',
      steps: [
        'Auth routes with rotation, reuse detection and logout.',
        'requireAuth, requireRole and ownership checks on every route.',
        'React: auth context, silent refresh, RequireAuth and Can.',
        'Tests: a 401 / 403 / 200 matrix for each role and route.',
      ],
      deliver: 'Repository with README, Swagger docs and a short demo video including a refused curl call; due before week 10’s first session.',
      visual: { kind: 'terminal', title: 'RBAC matrix', lines: ['$ npm test', 'PASS rbac.test.js', ' ✓ guest  DELETE 401', ' ✓ customer DELETE 403', ' ✓ admin  DELETE 204', ' ✓ reused refresh 401', 'Tests: 24 passed'] },
    },
  ],
  recap: [
    'Use the Vite proxy in development and one API client configured by VITE_API_URL.',
    'Rotate refresh tokens; a reused token revokes the whole login family.',
    'Access token in memory, refresh token in an httpOnly cookie, silent refresh on load.',
    'RequireAuth and layout routes protect pages; Can hides buttons by role.',
    'The UI is convenience; the server enforces every rule with 401, 403 and ownership checks.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Add the Vite proxy to your project and remove the dev CORS setting.', 'Write .env.example for client and server.'] },
    { level: 'Core', items: ['Build AuthContext with silent refresh and a ready flag.', 'Guard /admin routes with RequireAuth roles={["admin"]}.'] },
    { level: 'Stretch', items: ['Add “log out everywhere” and a sessions list for the user.', 'Write a test that sends five parallel 401s and checks only one refresh happens.'] },
  ],
  next: {
    cards: [
      { icon: 'LuLayers', k: 'Next week', t: 'Full-stack CRUD: optimistic updates, loading and error states, toasts and uploads with progress bars.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 8 signed off; Mini Project 3 repository shared.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'When you click Delete, should the item vanish before or after the server confirms? What could go wrong each way?' },
    ],
  },
};
