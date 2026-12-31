// Tier 1 · Full Stack MERN (6th semester), week 4: Routing, forms, data fetching. Lectures 10–12.
module.exports = {
  weekTitle: 'Routing, forms and data fetching',
  outcomes: [
    { icon: 'LuRoute', t: 'Map the capstone’s pages to URLs with React Router, including nested layouts and URL params.' },
    { icon: 'LuLock', t: 'Protect routes for signed-in users and redirect back after login.' },
    { icon: 'LuClipboardCheck', t: 'Build typed forms with React Hook Form and validate them with one Zod schema.' },
    { icon: 'LuCloudDownload', t: 'Fetch and cache server data with TanStack Query: loading, error and stale states.' },
    { icon: 'LuMonitorPlay', t: 'Demo a frontend skeleton: every page routed, one real form and one real query.' },
  ],
  roadmap: [
    { icon: 'LuAtom', k: 'Week 3', t: 'React, advanced', s: 'Hooks in depth, component patterns, state.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Routing, forms, data', s: 'React Router, React Hook Form + Zod, TanStack Query.' },
    { icon: 'LuLayers', k: 'Week 5', t: 'Next.js', s: 'App router, server components, Server Actions.' },
    { icon: 'LuRocket', k: 'Weeks 6–16', t: 'Backend to deployment', s: 'Express API, MongoDB, auth, testing, CI/CD.' },
  ],
  body: [
    // ---------------- Lecture 10 ----------------
    { type: 'divider', n: 10, icon: 'LuRoute', topics: ['URLs as application state', 'Routes and nested layouts', 'Params, search params and links', 'Protected routes'] },
    {
      type: 'keyidea', icon: 'LuLink', title: 'The URL is state you can share',
      statement: 'If a user should be able to bookmark it, refresh it or send it to a friend, it belongs in the URL.',
      sub: 'Which product, which page of results, which filter: put them in the path or the query string, not in useState.',
    },
    {
      type: 'diagram', title: 'Nested routes share layouts',
      visual: { kind: 'boxes', nodes: [
        { id: 'r', x: 32, y: 0, w: 36, h: 18, t: '/', s: 'RootLayout: navbar', tone: 'acc' },
        { id: 'h', x: 0, y: 40, w: 28, h: 18, t: 'index', s: 'Home', tone: 'soft' },
        { id: 'p', x: 36, y: 40, w: 28, h: 18, t: 'products', s: 'ProductsLayout', tone: 'soft' },
        { id: 'a', x: 72, y: 40, w: 28, h: 18, t: 'account', s: 'protected', tone: 'warn' },
        { id: 'l', x: 20, y: 78, w: 28, h: 18, t: 'index', s: 'ProductList', tone: 'soft' },
        { id: 'd', x: 52, y: 78, w: 28, h: 18, t: ':id', s: 'ProductDetail', tone: 'soft' },
      ], edges: [{ a: 'r', b: 'h' }, { a: 'r', b: 'p' }, { a: 'r', b: 'a' }, { a: 'p', b: 'l' }, { a: 'p', b: 'd' }] },
      side: { head: 'How it renders', items: ['/products/42 renders RootLayout, then ProductsLayout, then ProductDetail.', 'Each layout shows its child with <Outlet />.', 'The navbar never re-mounts while you navigate.'] },
    },
    {
      type: 'code', title: 'Routes in React Router', lang: 'js', file: 'router.tsx',
      code: `import { createBrowserRouter } from 'react-router-dom';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,          // renders <Outlet />
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Home /> },
      { path: 'products', element: <ProductsLayout />,
        children: [
          { index: true, element: <ProductList /> },
          { path: ':id', element: <ProductDetail /> },
        ] },
      { path: 'login', element: <Login /> },
      { element: <RequireAuth />,
        children: [{ path: 'account', element: <Account /> }] },
      { path: '*', element: <NotFound /> },
    ],
  },
]);`,
      codeW: 8.2,
      points: ['Child paths are relative to the parent.', 'index: true is the default child at the parent URL.', 'errorElement catches render and loader errors.', 'path: "*" catches unknown URLs.'],
    },
    {
      type: 'code', title: 'Params, search params and links', lang: 'js', file: 'ProductList.tsx',
      code: `function ProductDetail() {
  const { id } = useParams();          // /products/:id
  return <Product id={id!} />;
}

function ProductList() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') ?? 1);   // ?page=2
  const sort = params.get('sort') ?? 'new';

  return (<>
    <select value={sort}
      onChange={e => setParams({ sort: e.target.value, page: '1' })}>
      <option value="new">Newest</option>
      <option value="price">Price</option>
    </select>
    <Products page={page} sort={sort} />
    <Link to={\`?page=\${page + 1}&sort=\${sort}\`}>Next</Link>
  </>);
}`,
      codeW: 8.2,
      points: ['Path params identify a thing: /products/42.', 'Search params describe a view: ?page=2&sort=price.', 'Refresh keeps the page and the sort.', 'Use <Link>, never <a href>, for in-app pages.'],
    },
    {
      type: 'code', title: 'A protected route', lang: 'js', file: 'RequireAuth.tsx',
      code: `export function RequireAuth() {
  const { user } = useAuth();          // from week 3
  const location = useLocation();

  if (!user) {
    // remember where they were going
    return <Navigate to="/login" replace
      state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

// in Login, after a successful sign-in:
const from = location.state?.from ?? '/';
navigate(from, { replace: true });`,
      points: ['A layout route with no path guards its children.', 'replace stops “back” returning to the login page.', 'After login, send users where they meant to go.', 'The server must still check every request: this is only UX.'],
    },
    {
      type: 'mistakes', title: 'Routing mistakes',
      items: [
        { bad: 'Storing the selected tab or filter only in useState.', fix: 'Put it in the URL so refresh and share work.' },
        { bad: 'Using <a href> for in-app links.', fix: '<Link> or navigate(): no full page reload.' },
        { bad: 'Treating a protected route as security.', fix: 'The API must check the token on every request.' },
        { bad: 'No catch-all route.', fix: 'Add path: "*" with a friendly 404 page.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'A product list’s current page number should live in:', options: ['useState', 'The URL search params', 'localStorage', 'A Redux store'], answer: 1, why: 'The URL keeps it on refresh and lets users share the exact view.' },
        { q: 'A protected route in React alone:', options: ['Secures the data', 'Improves UX only; the API must still check', 'Encrypts the page', 'Hides the JS bundle'], answer: 1, why: 'Anyone can call the API directly, so the server must enforce access.' },
      ],
    },
    // ---------------- Lecture 11 ----------------
    { type: 'divider', n: 11, icon: 'LuClipboardCheck', topics: ['Why form libraries exist', 'React Hook Form basics', 'One Zod schema for types and validation', 'Accessible error messages'] },
    {
      type: 'compare', title: 'Hand-rolled forms vs React Hook Form',
      cols: [
        { head: 'useState per field', icon: 'LuTurtle', tone: 'warn', items: ['A state and handler for every input', 'Re-render on every keystroke', 'Validation and touched logic by hand', 'Fine for one or two fields'] },
        { head: 'React Hook Form', icon: 'LuZap', tone: 'good', items: ['register() connects uncontrolled inputs', 'Few re-renders', 'Errors, dirty and submit state built in', 'Plugs into Zod with a resolver'] },
      ],
      verdict: 'For any capstone form with more than three fields, use React Hook Form.',
    },
    {
      type: 'code', title: 'One Zod schema: types and rules', lang: 'js', file: 'signupSchema.ts',
      code: `import { z } from 'zod';

export const signupSchema = z.object({
  name: z.string().min(2, 'Name is too short'),
  email: z.string().email('Enter a valid email'),
  password: z.string()
    .min(8, 'At least 8 characters')
    .regex(/[0-9]/, 'Include a number'),
  confirm: z.string(),
}).refine(d => d.password === d.confirm, {
  message: 'Passwords do not match',
  path: ['confirm'],
});

export type SignupInput = z.infer<typeof signupSchema>;`,
      points: ['The schema is the single source of truth.', 'z.infer gives the TypeScript type for free.', 'refine checks rules across fields.', 'Reuse the same schema on the Express server.'],
    },
    {
      type: 'code', title: 'The form with React Hook Form', lang: 'js', file: 'SignupForm.tsx',
      code: `export function SignupForm() {
  const { register, handleSubmit,
    formState: { errors, isSubmitting } } =
    useForm<SignupInput>({ resolver: zodResolver(signupSchema) });

  const onSubmit = async (data: SignupInput) => {
    await api.post('/auth/signup', data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <label htmlFor="email">Email</label>
      <input id="email" {...register('email')}
        aria-invalid={!!errors.email} />
      {errors.email && <p role="alert">{errors.email.message}</p>}
      {/* name, password and confirm follow the same shape */}
      <button disabled={isSubmitting}>Create account</button>
    </form>
  );
}`,
      codeW: 8.2,
      points: ['register spreads name, ref and handlers onto the input.', 'handleSubmit only calls onSubmit when the data is valid.', 'isSubmitting stops double submits.', 'role="alert" announces errors to screen readers.'],
    },
    {
      type: 'diagram', title: 'Validate on both sides with one schema',
      visual: { kind: 'flow', steps: [
        { t: 'Browser', s: 'Zod in the form: instant feedback' },
        { t: 'Request', s: 'POST /auth/signup with JSON' },
        { t: 'Express', s: 'The same schema checks req.body' },
        { t: 'Database', s: 'Only valid data is stored' },
      ] },
      side: { head: 'Why both', items: ['Client checks are for the user’s convenience.', 'Server checks are for safety: anyone can call the API.', 'A shared package keeps both schemas identical: signupSchema.safeParse(req.body) on the server.'] },
    },
    {
      type: 'table', title: 'Form UX checklist',
      head: ['Check', 'How'],
      widths: [0.34, 0.66],
      firstBold: true,
      rows: [
        ['Every input has a label', '<label htmlFor> matching the input id'],
        ['Errors are clear and close', 'Under the field, saying how to fix it'],
        ['Errors are announced', 'aria-invalid on the input, role="alert" on the message'],
        ['No double submit', 'Disable the button while isSubmitting'],
        ['Server errors shown', 'setError("email", …) when the email is taken'],
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Why validate on the server when the form already uses Zod?', options: ['It is faster', 'Anyone can send requests without your form', 'Zod does not work in browsers', 'To show nicer errors'], answer: 1, why: 'Client validation can be bypassed with curl or DevTools; the server must protect itself.' },
        { q: 'z.infer<typeof schema> gives you:', options: ['A runtime check', 'A TypeScript type matching the schema', 'A database model', 'A form'], answer: 1, why: 'It derives the static type, so types and rules never drift apart.' },
      ],
    },
    // ---------------- Lecture 12 ----------------
    { type: 'divider', n: 12, icon: 'LuCloudDownload', topics: ['Server state is different', 'Queries, keys and caching', 'Mutations and invalidation', 'Frontend skeleton demo'] },
    {
      type: 'keyidea', icon: 'LuCloud', title: 'Server state is borrowed',
      statement: 'Data from the API is a snapshot of something another system owns. It can be out of date the moment it arrives.',
      sub: 'So the questions are cache questions: how fresh must it be, who else shows it, and what must refresh after a change?',
    },
    {
      type: 'compare', title: 'Fetching by hand vs TanStack Query',
      cols: [
        { head: 'useEffect + fetch', icon: 'LuX', tone: 'bad', items: ['Loading, error and data states by hand', 'Race conditions unless you abort', 'Refetches on every mount', 'No sharing between components'] },
        { head: 'TanStack Query', icon: 'LuCheck', tone: 'good', items: ['useQuery returns all states', 'Cached by key, shared everywhere', 'Refetches stale data in the background', 'Retries and deduplication built in'] },
      ],
      verdict: 'Server state is a cache of someone else’s data. Use a cache library, not useState.',
    },
    {
      type: 'code', title: 'A query', lang: 'js', file: 'useProducts.ts',
      code: `export function useProducts(page: number, sort: string) {
  return useQuery({
    queryKey: ['products', { page, sort }],   // cache key
    queryFn: () =>
      api.get<Product[]>('/products', { params: { page, sort } }),
    staleTime: 60_000,                        // fresh for 1 min
    placeholderData: keepPreviousData,        // smooth paging
  });
}

function ProductList() {
  const { data, isPending, isError, refetch } =
    useProducts(page, sort);
  if (isPending) return <Skeleton rows={8} />;
  if (isError) return <Retry onClick={() => refetch()} />;
  return data.map(p => <ProductCard key={p.id} product={p} />);
}`,
      codeW: 8.4,
      points: ['The key identifies the data: same key, same cache entry.', 'Put every input (page, sort) in the key.', 'staleTime controls how long data counts as fresh.', 'Wrap the app in <QueryClientProvider>.'],
    },
    {
      type: 'diagram', title: 'Stale-while-revalidate',
      visual: { kind: 'seq', actors: ['Component', 'Query cache', 'API'], msgs: [
        { a: 0, b: 1, t: "useQuery(['products'])" },
        { a: 1, b: 0, t: 'cached data now (if any)' },
        { a: 1, b: 2, t: 'GET /products (if stale)' },
        { a: 2, b: 1, t: '200 fresh list' },
        { a: 1, b: 0, t: 're-render with fresh data' },
      ] },
      side: { head: 'Why users like it', items: ['Pages show instantly from the cache.', 'Fresh data arrives quietly after.', 'Refocusing the tab refreshes stale data.'] },
    },
    {
      type: 'code', title: 'A mutation that refreshes the list', lang: 'js', file: 'useAddProduct.ts',
      code: `export function useAddProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: NewProduct) =>
      api.post<Product>('/products', input),
    onSuccess: () => {
      // every query whose key starts with 'products'
      qc.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

const add = useAddProduct();
<button disabled={add.isPending}
  onClick={() => add.mutate(form)}>Save</button>`,
      points: ['Mutations change server data.', 'Invalidate the affected keys so they refetch.', 'isPending disables the button while saving.', 'Optimistic updates come later in the course.'],
    },
    {
      type: 'steps', title: 'Your frontend skeleton demo',
      steps: [
        { icon: 'LuRoute', head: 'Every page routed', text: 'All pages reachable, with a layout, a 404 and one protected route.' },
        { icon: 'LuClipboardCheck', head: 'One real form', text: 'React Hook Form + Zod, accessible errors, server error shown.' },
        { icon: 'LuCloudDownload', head: 'One real query', text: 'TanStack Query with loading and error states.' },
        { icon: 'LuMonitorPlay', head: 'Five-minute demo', text: 'Explain one routing, one form and one caching decision.' },
      ],
    },
    {
      type: 'lab', title: 'Build the frontend skeleton', ref: 'L12 practice', time: '60 min',
      goal: 'Have a clickable skeleton of the whole capstone frontend.',
      steps: [
        'Write the route tree for every page; add RootLayout, a 404 page and RequireAuth.',
        'Build the capstone’s main form with React Hook Form and a Zod schema in a shared folder.',
        'Add QueryClientProvider and one useQuery hook with loading, error and empty states.',
        'Add one mutation that invalidates its list, then rehearse the five-minute demo.',
      ],
      deliver: 'Frontend skeleton demo: routing, one form and one query, pushed to the team repository.',
      visual: { kind: 'terminal', title: 'src/', lines: ['routes/router.tsx', 'routes/RequireAuth.tsx', 'schemas/signup.ts', 'hooks/useProducts.ts', 'hooks/useAddProduct.ts', 'pages/…'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Two components call useQuery with the same key. The API is called:', options: ['Twice', 'Once; both share the cache', 'Never', 'Once per render'], answer: 1, why: 'Queries with the same key are deduplicated and share one cache entry.' },
        { q: 'After adding a product, the list updates because:', options: ['React re-renders', 'The mutation invalidates the products key', 'staleTime expires', 'The page reloads'], answer: 1, why: 'invalidateQueries marks it stale and refetches active queries for that key.' },
      ],
    },
  ],
  recap: [
    'The URL is shareable state: path params for things, search params for views.',
    'Nested routes share layouts through <Outlet />; a layout route can guard its children.',
    'React Hook Form + one Zod schema gives typed, validated, accessible forms.',
    'Validate on the client for users and on the server for safety.',
    'TanStack Query caches server state by key; mutations invalidate what they change.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Route tree for every capstone page.', 'Move one filter into search params.'] },
    { level: 'Core', items: ['The main capstone form with Zod.', 'One query and one mutation.'] },
    { level: 'Stretch', items: ['Prefetch a product on hover.', 'Share the Zod schema with the API.'] },
  ],
  next: {
    cards: [
      { icon: 'LuLayers', k: 'Next week', t: 'Next.js: the app router, server and client components, Server Actions, caching and streaming.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Frontend skeleton demo: every page routed, one form, one query.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'List which capstone pages need fresh data on every request and which rarely change.' },
    ],
  },
};
