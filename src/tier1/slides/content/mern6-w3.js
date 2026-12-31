// Tier 1 · Full Stack MERN (6th semester), week 3: React, advanced. Lectures 7–9.
module.exports = {
  weekTitle: 'React, advanced',
  outcomes: [
    { icon: 'LuRefreshCw', t: 'Use useEffect correctly: dependencies, cleanup and when you do not need an effect.' },
    { icon: 'LuGauge', t: 'Apply useMemo, useCallback and useRef where they help, and skip them where they do not.' },
    { icon: 'LuPuzzle', t: 'Extract logic into custom hooks with clean, typed interfaces.' },
    { icon: 'LuComponent', t: 'Build components with composition, controlled inputs and compound patterns.' },
    { icon: 'LuDatabase', t: 'Choose where state lives: local, lifted, Context, or a Zustand or Redux Toolkit store.' },
  ],
  roadmap: [
    { icon: 'LuShieldCheck', k: 'Week 2', t: 'TypeScript', s: 'Types, generics, narrowing, repository set-up.' },
    { icon: 'LuMapPin', k: 'This week', t: 'React, advanced', s: 'Hooks in depth, component patterns, state.' },
    { icon: 'LuRoute', k: 'Week 4', t: 'Routing, forms, data', s: 'React Router, React Hook Form + Zod, TanStack Query.' },
    { icon: 'LuRocket', k: 'Weeks 5–16', t: 'Next.js to deployment', s: 'Express API, MongoDB, auth, testing, CI/CD.' },
  ],
  body: [
    // ---------------- Lecture 7 ----------------
    { type: 'divider', n: 7, icon: 'LuRefreshCw', topics: ['How React renders', 'Effects, dependencies and cleanup', 'Memoising values and callbacks', 'Refs and custom hooks'] },
    {
      type: 'keyidea', icon: 'LuAtom', title: 'A render is a function of state',
      statement: 'UI = f(props, state). Every state change re-runs your component. Effects exist only to sync with things outside React.',
      sub: 'Fetching, subscriptions, timers and the DOM are outside React. Computing a value from props or state is not: do that during render.',
    },
    {
      type: 'diagram', title: 'One render cycle',
      visual: { kind: 'cycle', items: ['State changes', 'Component re-runs', 'React diffs the output', 'DOM is updated', 'Effects run'], center: 'render' },
      side: { head: 'What to remember', items: ['Rendering must be pure: no fetches, no mutations.', 'Effects run after the browser paints.', 'The cleanup runs before the next effect and on unmount.', 'StrictMode runs effects twice in development to find bugs.'] },
    },
    {
      type: 'code', title: 'useEffect with cleanup', lang: 'js', file: 'useUser.tsx',
      code: `function Profile({ id }: { id: string }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(\`/api/users/\${id}\`, { signal: ctrl.signal })
      .then(r => r.json())
      .then(setUser)
      .catch(() => {});        // aborted: ignore
    return () => ctrl.abort(); // cleanup
  }, [id]);                    // re-run when id changes

  return user ? <h2>{user.name}</h2> : <Spinner />;
}`,
      points: ['The dependency array lists every value the effect reads.', 'Cleanup cancels the old request when id changes.', 'Without it, a slow old response can overwrite a new one.', 'Next week TanStack Query does this for you.'],
    },
    {
      type: 'table', title: 'The dependency array',
      head: ['You write', 'The effect runs', 'Use it for'],
      widths: [0.26, 0.38, 0.36],
      rows: [
        ['No array', 'After every render', 'Almost never'],
        ['[]', 'Once after mount (cleanup on unmount)', 'Subscriptions, one-off set-up'],
        ['[id]', 'After mount and whenever id changes', 'Syncing with a prop or state'],
        ['[obj] (new object each render)', 'After every render: a bug', 'Fix: depend on obj.id or memoise'],
      ],
      note: 'Turn on the react-hooks/exhaustive-deps ESLint rule; it catches missing dependencies.',
    },
    {
      type: 'compare', title: 'You might not need an effect',
      cols: [
        { head: 'Effect for derived data', icon: 'LuX', tone: 'bad', items: ['useEffect(() => setTotal(sum(items)), [items])', 'Two renders per change', 'State can drift out of sync'] },
        { head: 'Compute during render', icon: 'LuCheck', tone: 'good', items: ['const total = sum(items);', 'One render, always correct', 'useMemo only if sum is slow'] },
      ],
      verdict: 'If you can calculate it from props or state, it is not state and it is not an effect.',
    },
    {
      type: 'code', title: 'useMemo and useCallback', lang: 'js', file: 'ProductList.tsx',
      code: `function ProductList({ products, query }: Props) {
  // recompute only when inputs change
  const visible = useMemo(
    () => products.filter(p => p.name.includes(query)),
    [products, query]
  );

  // same function identity across renders
  const onAdd = useCallback((id: string) => {
    addToCart(id);
  }, []);

  return visible.map(p =>
    <ProductRow key={p.id} product={p} onAdd={onAdd} />);
}

const ProductRow = memo(function ProductRow(props: RowProps) {
  /* re-renders only when its props change */
});`,
      points: ['useMemo caches a value; useCallback caches a function.', 'They matter when passed to memo() children or used as dependencies.', 'Measure first with React DevTools Profiler.', 'Over-memoising adds code and rarely speed.'],
    },
    {
      type: 'compare', title: 'useRef vs useState',
      cols: [
        { head: 'useState', icon: 'LuRefreshCw', tone: 'acc', items: ['Changing it re-renders', 'For values the UI shows', 'Read the new value next render'] },
        { head: 'useRef', icon: 'LuPin', tone: 'sky', items: ['Changing .current does not re-render', 'DOM nodes, timer ids, previous values', 'Read and write any time'] },
      ],
      verdict: 'Shown on screen: state. Remembered behind the scenes: ref.',
    },
    {
      type: 'code', title: 'A custom hook: useDebounce', lang: 'js', file: 'useDebounce.ts',
      code: `export function useDebounce<T>(value: T, ms = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);   // restart on change
  }, [value, ms]);
  return debounced;
}

// usage: search only after typing pauses
const [text, setText] = useState('');
const query = useDebounce(text, 400);
useEffect(() => { search(query); }, [query]);`,
      points: ['A custom hook is a function whose name starts with use.', 'It shares logic, not state: each caller gets its own.', 'Generic <T> keeps it typed for any value.', 'Your lab: one custom hook for the capstone.'],
    },
    {
      type: 'mistakes', title: 'Hook mistakes we see every year',
      items: [
        { bad: 'Calling a hook inside an if or a loop.', fix: 'Call hooks at the top level, in the same order every render.' },
        { bad: 'Missing dependencies to “stop the loop”.', fix: 'Fix the cause: move the value inside, or memoise it.' },
        { bad: 'setCount(count + 1) twice expecting +2.', fix: 'Use the updater: setCount(c => c + 1).' },
        { bad: 'Mutating state: items.push(x); setItems(items).', fix: 'Create new data: setItems([...items, x]).' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'An effect with [] as its dependencies runs:', options: ['Every render', 'Once after mount', 'Never', 'Before render'], answer: 1, why: 'An empty array means it depends on nothing, so it runs after the first mount only.' },
        { q: 'A timer id you need in a click handler belongs in:', options: ['useState', 'useRef', 'useMemo', 'A global variable'], answer: 1, why: 'It does not affect what is shown, so a ref keeps it without re-rendering.' },
      ],
    },
    // ---------------- Lecture 8 ----------------
    { type: 'divider', n: 8, icon: 'LuComponent', topics: ['Composition over configuration', 'Controlled vs uncontrolled inputs', 'Compound components', 'Refactoring the capstone'] },
    {
      type: 'diagram', title: 'Composition: pass components, not flags',
      visual: { kind: 'boxes', nodes: [
        { id: 'p', x: 30, y: 0, w: 40, h: 20, t: '<Card>', s: 'layout only', tone: 'acc' },
        { id: 'h', x: 0, y: 48, w: 30, h: 22, t: '<Card.Header>', s: 'title slot', tone: 'soft' },
        { id: 'b', x: 35, y: 48, w: 30, h: 22, t: 'children', s: 'any content', tone: 'soft' },
        { id: 'f', x: 70, y: 48, w: 30, h: 22, t: 'footer prop', s: 'buttons', tone: 'soft' },
      ], edges: [{ a: 'p', b: 'h' }, { a: 'p', b: 'b' }, { a: 'p', b: 'f' }] },
      side: { head: 'Why compose', items: ['A Card with 12 boolean props is hard to change.', 'A Card that renders children fits any content.', 'Slots (props that take JSX) handle headers and footers.', 'This is how most UI libraries are built.'] },
    },
    {
      type: 'code', title: 'Children and slot props', lang: 'js', file: 'Card.tsx',
      code: `type CardProps = {
  title: string;
  footer?: React.ReactNode;     // a slot
  children: React.ReactNode;
};

export function Card({ title, footer, children }: CardProps) {
  return (
    <section className="card">
      <h3>{title}</h3>
      <div className="card-body">{children}</div>
      {footer && <footer>{footer}</footer>}
    </section>
  );
}

<Card title="Order #42" footer={<Button>Pay</Button>}>
  <OrderItems items={items} />
</Card>`,
      points: ['React.ReactNode accepts text, elements or lists.', 'Card knows nothing about orders.', 'The caller decides what goes inside.', 'Prefer this to props like showFooter or variant="order".'],
    },
    {
      type: 'compare', title: 'Controlled vs uncontrolled inputs',
      cols: [
        { head: 'Controlled', icon: 'LuSlidersHorizontal', tone: 'acc', items: ['value + onChange from React state', 'Validate and format on each keystroke', 'One source of truth', 'Re-renders while typing'] },
        { head: 'Uncontrolled', icon: 'LuPointer', tone: 'sky', items: ['The DOM holds the value; read with a ref', 'Fewer re-renders', 'Good for large forms', 'React Hook Form works this way (week 4)'] },
      ],
      verdict: 'Use controlled inputs when the UI reacts to the value as it changes; otherwise uncontrolled is fine.',
    },
    {
      type: 'code', title: 'A controlled input', lang: 'js', file: 'SearchBox.tsx',
      code: `function SearchBox({ onSearch }: { onSearch: (q: string) => void }) {
  const [q, setQ] = useState('');
  const tooShort = q.length > 0 && q.length < 3;

  return (
    <form onSubmit={e => { e.preventDefault(); onSearch(q); }}>
      <input
        value={q}
        onChange={e => setQ(e.target.value.trimStart())}
        aria-invalid={tooShort}
      />
      {tooShort && <small>Type at least 3 letters</small>}
      <button disabled={q.length < 3}>Search</button>
    </form>
  );
}`,
      codeW: 8.4,
      points: ['value comes from state, so React is in charge.', 'Validation is computed during render.', 'aria-invalid helps screen readers.', 'preventDefault stops the page reloading.'],
    },
    {
      type: 'code', title: 'Compound components: Tabs', lang: 'js', file: 'Tabs.tsx',
      code: `const TabsCtx = createContext<{ active: string;
  setActive: (id: string) => void } | null>(null);

export function Tabs({ initial, children }: TabsProps) {
  const [active, setActive] = useState(initial);
  return <TabsCtx.Provider value={{ active, setActive }}>
    {children}
  </TabsCtx.Provider>;
}

Tabs.Tab = function Tab({ id, children }: TabProps) {
  const ctx = useContext(TabsCtx)!;
  return <button aria-selected={ctx.active === id}
    onClick={() => ctx.setActive(id)}>{children}</button>;
};

Tabs.Panel = function Panel({ id, children }: TabProps) {
  const ctx = useContext(TabsCtx)!;
  return ctx.active === id ? <div>{children}</div> : null;
};`,
      codeW: 8.4,
      points: ['Parts share state through a private Context.', 'Callers arrange the parts freely.', '<Tabs><Tabs.Tab id="a">…</Tabs.Tab></Tabs>.', 'Used by Radix, Headless UI and shadcn/ui.'],
    },
    {
      type: 'cards', title: 'Four patterns, when to reach for each',
      cards: [
        { icon: 'LuLayers', head: 'Children and slots', text: 'Layouts, cards, modals.' },
        { icon: 'LuSlidersHorizontal', head: 'Controlled', text: 'Inputs the UI reacts to.', tone: 'sky' },
        { icon: 'LuPuzzle', head: 'Compound', text: 'Tabs, menus, accordions.', tone: 'good' },
        { icon: 'LuWand', head: 'Custom hook', text: 'Logic shared without UI.', tone: 'warn' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'A Modal with props showHeader, showFooter, wide, danger… is best refactored with:', options: ['More booleans', 'Composition: children and slots', 'Redux', 'Inheritance'], answer: 1, why: 'Let the caller pass the parts; Modal only handles layout and behaviour.' },
        { q: 'Compound components share state through:', options: ['Global variables', 'A private Context', 'Props drilling 5 levels', 'localStorage'], answer: 1, why: 'The parent provides a Context that only its own parts read.' },
      ],
    },
    // ---------------- Lecture 9 ----------------
    { type: 'divider', n: 9, icon: 'LuDatabase', topics: ['Where should state live?', 'Context without re-render storms', 'Zustand and Redux Toolkit', 'Building the core screens'] },
    {
      type: 'diagram', title: 'Where state lives: start low, move up only when needed',
      visual: { kind: 'layers', items: [
        { t: 'Local state', s: 'useState in one component: an open menu, a draft input.' },
        { t: 'Lifted state', s: 'Moved to the nearest common parent of two siblings.' },
        { t: 'Context', s: 'Read by many, changed rarely: theme, signed-in user.', tone: 'acc' },
        { t: 'Store', s: 'Zustand or Redux Toolkit: a cart, app-wide UI state.' },
        { t: 'Server state', s: 'Data from the API: cache it with TanStack Query (week 4).', tone: 'dark' },
      ] },
      side: { head: 'The rule', items: ['Keep state as close as possible to where it is used.', 'Server data is not app state: cache it.', 'Most apps need far less global state than they think.'] },
    },
    {
      type: 'code', title: 'Context with a typed hook', lang: 'js', file: 'AuthContext.tsx',
      code: `type Auth = { user: User | null; logout: () => void };
const AuthCtx = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const value = useMemo(
    () => ({ user, logout: () => setUser(null) }),
    [user]
  );
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth outside AuthProvider');
  return ctx;
}`,
      codeW: 8.6,
      points: ['useMemo keeps value stable, so readers do not re-render needlessly.', 'The hook throws a clear error if the provider is missing.', 'Every reader re-renders when value changes.', 'Fast-changing data belongs in a store.'],
    },
    {
      type: 'code', title: 'A Zustand store for the cart', lang: 'js', file: 'cartStore.ts',
      code: `import { create } from 'zustand';

type CartState = {
  items: Record<string, number>;           // id -> qty
  add: (id: string) => void;
  remove: (id: string) => void;
};

export const useCart = create<CartState>()(set => ({
  items: {},
  add: id => set(s => ({
    items: { ...s.items, [id]: (s.items[id] ?? 0) + 1 },
  })),
  remove: id => set(s => {
    const { [id]: _, ...rest } = s.items;
    return { items: rest };
  }),
}));

// read only what you need: re-render on that alone
const count = useCart(s => Object.keys(s.items).length);`,
      points: ['No provider needed: import the hook and use it.', 'Selectors limit re-renders to the slice you read.', 'Updates are immutable, like useState.', 'About 1 KB; good default for the capstone.'],
    },
    {
      type: 'table', title: 'Zustand or Redux Toolkit?',
      head: ['', 'Zustand', 'Redux Toolkit'],
      widths: [0.28, 0.36, 0.36],
      firstBold: true,
      rows: [
        ['Set-up', 'One create() call', 'configureStore, slices, Provider'],
        ['Boilerplate', 'Very little', 'More, but structured'],
        ['DevTools', 'Via middleware', 'Built in, time-travel'],
        ['Best for', 'Small and medium apps', 'Large teams, strict conventions'],
        ['Server data', 'Pair with TanStack Query', 'RTK Query included'],
      ],
      note: 'Both are fine. Pick one per team, write down why, and stay consistent.',
    },
    {
      type: 'lab', title: 'Core screens with clean state', ref: 'L9 practice', time: '60 min',
      goal: 'Build the capstone’s core screens with state in the right place.',
      steps: [
        'List every piece of state on your two core screens and label it local, lifted, Context, store or server.',
        'Write one custom hook (for example useDebounce or useLocalStorage) and use it on a screen.',
        'Refactor one component with props like showX into composition with children or slots.',
        'Add a Zustand or Redux Toolkit store for one shared concern, such as the cart or filters.',
      ],
      deliver: 'Lab sign-off: core screens running, a custom hook, and a state map in the README.',
      visual: { kind: 'terminal', title: 'state-map.md', lines: ['menuOpen     local      Navbar', 'searchText   local      SearchBox', 'user         Context    AuthProvider', 'cart         store      useCart', 'products     server     (week 4)'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'The list of products from your API is best treated as:', options: ['Local state', 'Context', 'Server state, cached', 'A Redux slice'], answer: 2, why: 'It belongs to the server; a cache like TanStack Query handles loading, refetching and staleness.' },
        { q: 'Why wrap the Context value in useMemo?', options: ['To make it global', 'So readers do not re-render on every provider render', 'It is required', 'To persist it'], answer: 1, why: 'A new object each render would change value and re-render every reader.' },
      ],
    },
  ],
  recap: [
    'Rendering is pure; effects only sync with the outside world, and they need dependencies and cleanup.',
    'useMemo and useCallback are for measured problems; useRef holds values that should not re-render.',
    'Custom hooks share logic: a function named useX that calls other hooks.',
    'Compose with children and slots; use compound components for parts that share state.',
    'Keep state low; Context for rare changes, a store for shared state, a cache for server data.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Fix three buggy effects (missing deps, no cleanup).', 'Convert derived state into a computed value.'] },
    { level: 'Core', items: ['A custom hook for the capstone.', 'Refactor one component to composition.'] },
    { level: 'Stretch', items: ['A compound Accordion component.', 'Profile a slow list and memoise it.'] },
  ],
  next: {
    cards: [
      { icon: 'LuRoute', k: 'Next week', t: 'React Router with nested and protected routes, React Hook Form with Zod, TanStack Query for data.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Lab sign-off: core screens, a custom hook and a state map.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Sketch every page of your capstone and the URL for each.' },
    ],
  },
};
