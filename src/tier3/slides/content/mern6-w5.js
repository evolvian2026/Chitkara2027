// Full Stack Engineering, week 5: React Router and API calls. Sessions 12–14.
module.exports = {
  weekTitle: 'Router and API calls',
  outcomes: [
    { icon: 'LuRoute', t: 'Explain client-side routing and set up routes, links and a not-found page with React Router.' },
    { icon: 'LuHash', t: 'Read route parameters and query strings with useParams and useSearchParams.' },
    { icon: 'LuLayoutDashboard', t: 'Build nested routes with shared layouts and Outlet, and navigate in code with useNavigate.' },
    { icon: 'LuShieldCheck', t: 'Guard pages with a protected-route component that redirects signed-out users.' },
    { icon: 'LuCloudDownload', t: 'Call APIs with fetch and Axios, handling loading, error and empty states and cancelling requests.' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'Week 4', t: 'Context, reducers and custom hooks', s: 'Prop drilling, useContext, useReducer, custom hooks.' },
    { icon: 'LuRoute', k: 'This week', t: 'Router and API calls', s: 'Routes, params, nested layouts, guards, fetch and Axios.' },
    { icon: 'LuFileCode', k: 'Week 6', t: 'Interceptors, Swagger and auth', s: 'Axios instances, OpenAPI docs, bcrypt password hashing.' },
    { icon: 'LuPresentation', k: 'This week', t: 'Mini Project 1 demo', s: 'Show your task board or product catalogue.' },
  ],
  body: [
    // ---------------- Session 12 ----------------
    { type: 'divider', n: 12, icon: 'LuRoute', topics: ['Client-side routing', 'Routes, links and navigation', 'Route parameters', 'Not-found pages; Mini Project 1 demo'] },
    {
      type: 'compare', title: 'Server routing or client routing?', vs: true,
      cols: [
        { head: 'Multi-page site', icon: 'LuServer', tone: 'sky', items: ['Each link asks the server for a new HTML page', 'The whole page reloads and state is lost', 'Simple, and good for search engines', 'Slower feeling between pages'] },
        { head: 'Single-page app', icon: 'LuRoute', tone: 'acc', items: ['One HTML page; JavaScript swaps components', 'The URL changes with the History API, no reload', 'State in memory survives navigation', 'The server must return index.html for every path'] },
      ],
      verdict: 'React Router maps each URL to a component tree, keeping the back button and shareable links working.',
    },
    {
      type: 'code', title: 'Routes and links', lang: 'js', file: 'main.jsx',
      code: `import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

function App() {
  return (
    <BrowserRouter>
      <nav className="flex gap-4">
        <Link to="/">Home</Link>
        <Link to="/products">Products</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}`,
      codeW: 8.4,
      points: ['Link changes the URL without a page reload; never use a plain a href for internal pages.', 'path="*" catches every unknown URL.', ':id is a parameter: /products/42 matches with id = "42".'],
    },
    {
      type: 'code', title: 'Reading parameters and query strings', lang: 'js', file: 'ProductPage.jsx',
      code: `import { useParams, useSearchParams, NavLink } from "react-router-dom";

function ProductPage() {
  const { id } = useParams();            // always a string
  const product = products.find(p => p.id === Number(id));
  if (!product) return <NotFound />;
  return <h1>{product.name}</h1>;
}

function Products() {
  const [params, setParams] = useSearchParams();
  const sort = params.get("sort") ?? "name";   // ?sort=price
  return (
    <>
      <button onClick={() => setParams({ sort: "price" })}>
        Sort by price
      </button>
      <ProductList sort={sort} />
    </>
  );
}`,
      codeW: 8.2,
      points: ['Parameters identify a resource; query strings describe a view of it.', 'Convert id with Number() before comparing.', 'Filters in the URL survive a refresh and can be shared.'],
    },
    {
      type: 'table', title: 'Which tool for which navigation?',
      head: ['Need', 'Use', 'Example'],
      widths: [0.32, 0.26, 0.42],
      rows: [
        ['A normal link', '<Link to>', '<Link to="/cart">Cart</Link>'],
        ['A menu that shows the active page', '<NavLink>', 'className={({ isActive }) => isActive ? "font-bold" : ""}'],
        ['Go somewhere after an action', 'useNavigate()', 'navigate("/orders/" + order.id)'],
        ['Redirect while rendering', '<Navigate to>', '<Navigate to="/login" replace />'],
        ['Read the current URL', 'useLocation()', 'location.pathname'],
      ],
      note: 'replace swaps the history entry, so the back button does not return to the page you redirected from.',
    },
    {
      type: 'cards', title: 'Mini Project 1 demo: what we look for',
      cards: [
        { icon: 'LuLayoutDashboard', head: 'It works', text: 'Add, edit, delete and filter without errors in the console; data survives a refresh.' },
        { icon: 'LuShare2', head: 'State', text: 'At least one context, one reducer and one custom hook, each with a reason.', tone: 'sky' },
        { icon: 'LuSmartphone', head: 'Responsive', text: 'Usable at 375 px and 1280 px wide; consistent spacing and type.', tone: 'good' },
        { icon: 'LuPresentation', head: 'Five minutes', text: 'Demo the main flow, show one piece of code you are proud of, take questions.', tone: 'warn' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A user opens /products/42. What does useParams() return for path /products/:id?', options: ['{ id: 42 }', '{ id: "42" }', '42', '"/products/42"'], answer: 1, why: 'URL parameters are always strings.' },
      { q: 'Why use <Link> instead of <a href> inside the app?', options: ['It looks better', 'It changes the URL without reloading the page', 'It is required for CSS', 'It is faster to type'], answer: 1, why: 'A plain anchor reloads the page and throws away React state.' },
    ] },

    // ---------------- Session 13 ----------------
    { type: 'divider', n: 13, icon: 'LuLayoutDashboard', topics: ['Nested routes and layouts', 'Outlet and index routes', 'Navigating in code', 'Protected routes'] },
    {
      type: 'diagram', title: 'Nested routes share a layout',
      visual: { kind: 'boxes', frame: 'URL: /dashboard/orders', nodes: [
        { id: 'root', x: 0, y: 4, w: 100, h: 18, t: 'RootLayout', s: 'header and footer on every page', tone: 'acc' },
        { id: 'dash', x: 8, y: 32, w: 84, h: 18, t: 'DashboardLayout', s: 'sidebar for /dashboard/*', tone: 'sky' },
        { id: 'out', x: 16, y: 60, w: 68, h: 18, t: '<Outlet /> renders Orders', s: 'the matching child route', tone: 'good' },
      ], edges: [{ a: 'root', b: 'dash', t: 'Outlet' }, { a: 'dash', b: 'out' }] },
      side: { head: 'How it works', items: ['A parent route renders its layout and an <Outlet />.', 'The matching child route appears in the Outlet.', 'Layouts stay mounted when you move between children.', 'An index route is the default child.'] },
    },
    {
      type: 'code', title: 'Nested routes with an index route', lang: 'js', file: 'App.jsx',
      code: `<Routes>
  <Route element={<RootLayout />}>
    <Route index element={<Home />} />
    <Route path="login" element={<Login />} />

    <Route path="dashboard" element={<DashboardLayout />}>
      <Route index element={<Overview />} />
      <Route path="orders" element={<Orders />} />
      <Route path="orders/:id" element={<OrderDetail />} />
      <Route path="settings" element={<Settings />} />
    </Route>

    <Route path="*" element={<NotFound />} />
  </Route>
</Routes>
// DashboardLayout returns <Sidebar /> and <Outlet />`,
      codeW: 8.4,
      points: ['Child paths are relative: "orders" means /dashboard/orders.', 'The index route renders at /dashboard itself.', 'A route without a path is a layout-only route.'],
    },
    {
      type: 'code', title: 'Navigating after an action', lang: 'js', file: 'NewOrder.jsx',
      code: `import { useNavigate } from "react-router-dom";

function NewOrder() {
  const navigate = useNavigate();
  const { dispatch } = useCart();

  async function placeOrder() {
    const order = await api.createOrder();
    dispatch({ type: "cleared" });
    navigate(\`/dashboard/orders/\${order.id}\`,
             { replace: true });
  }

  return (
    <>
      <button onClick={() => navigate(-1)}>Back</button>
      <button onClick={placeOrder}>Place order</button>
    </>
  );
}`,
      points: ['navigate(-1) goes back one step in history.', 'replace: true stops “back” returning to the order form.', 'Call navigate in handlers or effects, never during render.'],
    },
    {
      type: 'code', title: 'A protected-route component', lang: 'js', file: 'RequireAuth.jsx',
      code: `import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

export function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace
                     state={{ from: location }} />;
  }
  return <Outlet />;
}

// wrap every private route
<Route element={<RequireAuth />}>
  <Route path="dashboard" element={<DashboardLayout />}>...</Route>
</Route>

// in Login, after success:
navigate(location.state?.from?.pathname
         ?? "/dashboard");`,
      codeW: 8.2,
      points: ['Signed-out users are sent to /login, remembering where they were going.', 'After login they return to that page.', 'This only hides pages: the API must still check the token (week 7).'],
    },
    {
      type: 'mistakes', title: 'Router mistakes',
      items: [
        { bad: 'Deploying the SPA and getting 404 on refresh at /dashboard.', fix: 'Configure the server or host to return index.html for unknown paths.' },
        { bad: 'Calling navigate() directly in the component body.', fix: 'Render <Navigate /> while rendering; call navigate in handlers and effects.' },
        { bad: 'Trusting a protected route to secure the data.', fix: 'Anyone can call the API directly: the server must check authorisation.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Where does a child route’s component appear?', options: ['At the top of the page', 'In the parent’s <Outlet />', 'In a new window', 'Replacing the parent'], answer: 1, why: 'The parent layout decides where children render by placing an Outlet.' },
      { q: 'A protected route hides /admin. Is the admin data now secure?', options: ['Yes', 'No: the API must check permissions too', 'Only in production', 'Only with HTTPS'], answer: 1, why: 'Client checks are for user experience; the server enforces security.' },
    ] },

    // ---------------- Session 14 ----------------
    { type: 'divider', n: 14, icon: 'LuCloudDownload', topics: ['Fetch versus Axios', 'GET and POST with JSON', 'Loading, error and empty states', 'Cancelling requests'] },
    {
      type: 'table', title: 'fetch or Axios?',
      head: ['', 'fetch (built in)', 'Axios (library)'],
      widths: [0.24, 0.38, 0.38],
      rows: [
        ['Install', 'Nothing: in every browser and Node 18+', 'npm install axios'],
        ['JSON', 'await res.json() yourself', 'res.data is already parsed'],
        ['HTTP errors (404, 500)', 'Resolves normally: check res.ok', 'Rejects: lands in catch'],
        ['Send JSON', 'Set headers and JSON.stringify the body', 'Pass an object; it does the rest'],
        ['Shared settings', 'Write a wrapper function', 'axios.create({ baseURL }) and interceptors'],
        ['Cancel', 'AbortController signal', 'AbortController signal'],
      ],
      note: 'Both are fine. Pick one per project and wrap it in a small api module so components never build URLs.',
    },
    {
      type: 'code', title: 'GET and POST, both ways', lang: 'js', file: 'api.js',
      code: `// fetch
const res = await fetch("/api/products");
if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
const products = await res.json();

await fetch("/api/products", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Pen", price: 20 }),
});

// Axios
import axios from "axios";
const { data } = await axios.get("/api/products");
await axios.post("/api/products", { name: "Pen", price: 20 });`,
      points: ['fetch needs the ok check and the JSON step.', 'Axios throws on 4xx and 5xx, so one catch handles all failures.', 'Keep these calls in api.js, not inside components.'],
    },
    {
      type: 'diagram', title: 'Every request has four states',
      visual: { kind: 'flow', steps: [
        { t: 'Idle', s: 'nothing requested yet' },
        { t: 'Loading', s: 'show a spinner or skeleton', tone: 'acc' },
        { t: 'Success', s: 'show data, or an empty message', tone: 'good' },
        { t: 'Error', s: 'show what failed and a retry button', tone: 'bad' },
      ] },
      side: { head: 'Design rules', items: ['Never show a blank screen while loading.', 'An empty list needs its own message: “No orders yet.”', 'Errors should say what to do next.', 'Disable submit buttons while a POST is in flight.'] },
    },
    {
      type: 'code', title: 'A product list with all four states', lang: 'js', file: 'Products.jsx',
      code: `function Products() {
  const [state, setState] = useState({ status: "loading" });

  useEffect(() => {
    const ctrl = new AbortController();
    axios.get("/api/products", { signal: ctrl.signal })
      .then(r =>
        setState({ status: "success", data: r.data }))
      .catch(err => {
        if (!axios.isCancel(err))
          setState({ status: "error", error: err.message });
      });
    return () => ctrl.abort();       // leaving the page cancels
  }, []);

  if (state.status === "loading") return <Spinner />;
  if (state.status === "error")
    return <ErrorBox msg={state.error} />;
  if (state.data.length === 0) return <p>No products yet.</p>;
  return <ProductGrid items={state.data} />;
}`,
      codeW: 8.4,
      points: ['One status field avoids impossible mixes like loading and error together.', 'The clean-up aborts the request if the user navigates away.', 'Week 4’s useFetch hook packages exactly this pattern.'],
    },
    {
      type: 'mistakes', title: 'API call mistakes',
      items: [
        { bad: 'Making useEffect itself async: useEffect(async () => …).', fix: 'Effects must return a clean-up, not a promise. Call an async function inside.' },
        { bad: 'Forgetting that fetch resolves on 404 and 500.', fix: 'Check res.ok and throw, or use Axios.' },
        { bad: 'Hard-coding http://localhost:5000 in every component.', fix: 'Use a Vite proxy or import.meta.env.VITE_API_URL in one api module.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'fetch("/api/x") returns status 500. What happens?', options: ['The promise rejects', 'The promise resolves with res.ok === false', 'The browser retries', 'An exception is thrown inside React'], answer: 1, why: 'fetch only rejects on network failures, not on HTTP error codes.' },
      { q: 'Why abort a request in the effect clean-up?', options: ['To save money', 'So a late response cannot update a page the user has left', 'Axios requires it', 'To clear the cache'], answer: 1, why: 'Otherwise a slow response can overwrite newer data or update an unmounted component.' },
    ] },
    {
      type: 'lab', title: 'Lab 4 demo and lab 5: Context and reducers', ref: 'Lab 4 · Lab 5 · T11–T13', time: '2 hours per lab',
      goal: 'Demo Mini Project 1, then rebuild a sample app with Context and a cart reducer, loading products from an API.',
      steps: [
        'Lab 4: present Mini Project 1 in five minutes; fix the feedback in your repository.',
        'Lab 5: take the sample app and replace three levels of prop drilling with an AuthContext.',
        'Build a shopping cart with useReducer: added, removed, quantityChanged and cleared.',
        'Load products from a JSON API with loading, error and empty states; add product pages at /products/:id.',
      ],
      deliver: 'Mini Project 1 demo signed off; lab 5 repository with routes, context and the cart reducer; trainer sign-off.',
      visual: { kind: 'filetree', nameW: 3.4, items: [
        { t: 'src/', d: 0 },
        { t: 'api/products.js', d: 1, hot: true },
        { t: 'context/AuthContext.jsx', d: 1 },
        { t: 'reducers/cartReducer.js', d: 1, hot: true },
        { t: 'routes/', d: 1 },
        { t: 'RequireAuth.jsx', d: 2 },
        { t: 'ProductPage.jsx', d: 2 },
        { t: 'App.jsx', d: 1 },
      ] },
    },
  ],
  recap: [
    'React Router maps URLs to components; Link and NavLink change the URL without reloading.',
    'useParams reads /products/:id; useSearchParams keeps filters in the URL.',
    'Nested routes share layouts through Outlet; index routes are the default child.',
    'A RequireAuth wrapper redirects signed-out users, but only the server can truly protect data.',
    'Handle loading, error and empty states, check res.ok with fetch, and abort requests in clean-up.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Add a NotFound page with a link home.', 'Highlight the active menu item with NavLink.'] },
    { level: 'Core', items: ['Add a /products?category=pens filter that survives a refresh.', 'Build a dashboard layout with three nested pages.'] },
    { level: 'Stretch', items: ['Rewrite your routes with createBrowserRouter and a loader.', 'Show a skeleton screen instead of a spinner.'] },
  ],
  next: {
    cards: [
      { icon: 'LuFileCode', k: 'Next week', t: 'Axios instances and interceptors, API documentation with Swagger and OpenAPI, and password hashing with bcrypt.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Mini Project 1 demoed and lab 5 signed off. The ST1 syllabus finishes next week.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Every request in your app needs the same token header. Where would you add it once?' },
    ],
  },
};
