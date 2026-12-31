// Full Stack Engineering, week 4: Context, reducers and custom hooks. Sessions 9–11.
module.exports = {
  weekTitle: 'Context, reducers and custom hooks',
  outcomes: [
    { icon: 'LuMapPin', t: 'Decide where a piece of state should live: local, lifted, context or server.' },
    { icon: 'LuLayers', t: 'Recognise prop drilling, and know when Context is the right fix and when it is not.' },
    { icon: 'LuShare2', t: 'Create, provide and consume context with useContext, and split contexts to avoid extra re-renders.' },
    { icon: 'LuWorkflow', t: 'Manage complex state with useReducer, actions and a pure reducer function.' },
    { icon: 'LuPuzzle', t: 'Extract shared logic into custom hooks such as useFetch and useLocalStorage.' },
  ],
  roadmap: [
    { icon: 'LuList', k: 'Week 3', t: 'Lists, keys and styling', s: 'useRef, validation, conditional rendering, keys, Tailwind and Bootstrap.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Context, reducers and custom hooks', s: 'Prop drilling, useContext, useReducer, custom hooks; Mini Project 1 starts.' },
    { icon: 'LuRoute', k: 'Week 5', t: 'Router and API calls', s: 'React Router, Axios and fetch; Mini Project 1 demo.' },
    { icon: 'LuPresentation', k: 'Week 5', t: 'Mini Project 1 demo', s: 'A task board or product catalogue, end to end.' },
  ],
  body: [
    // ---------------- Session 9 ----------------
    { type: 'divider', n: 9, icon: 'LuLayers', topics: ['Deciding where state lives', 'The prop-drilling problem', 'When Context is the right answer', 'Finishing lab 3'] },
    {
      type: 'table', title: 'Where should this state live?',
      head: ['Kind of state', 'Example', 'Put it in'],
      widths: [0.26, 0.38, 0.36],
      rows: [
        ['Used by one component', 'Is this dropdown open?', 'useState in that component'],
        ['Shared by siblings', 'Selected filter and the filtered list', 'The closest common parent'],
        ['Needed almost everywhere', 'Signed-in user, theme, language', 'Context'],
        ['Complex, many transitions', 'Cart with add, remove, quantity, coupon', 'useReducer (often inside context)'],
        ['Comes from the server', 'Products, orders', 'Fetched data with loading and error state'],
        ['Belongs in the URL', 'Search query, page number', 'The router (week 5)'],
      ],
      note: 'Start local. Move state up only when another component needs it.',
    },
    {
      type: 'diagram', title: 'Prop drilling: data passed through layers that ignore it',
      visual: { kind: 'boxes', nodes: [
        { id: 'app', x: 34, y: 0, w: 32, h: 18, t: 'App', s: 'owns user', tone: 'acc' },
        { id: 'layout', x: 34, y: 27, w: 32, h: 18, t: 'Layout', s: 'passes user' },
        { id: 'header', x: 34, y: 54, w: 32, h: 18, t: 'Header', s: 'passes user' },
        { id: 'avatar', x: 34, y: 81, w: 32, h: 18, t: 'Avatar', s: 'uses user', tone: 'acc' },
        { id: 'side', x: 76, y: 27, w: 24, h: 18, t: 'Sidebar', s: 'passes user' },
        { id: 'menu', x: 76, y: 54, w: 24, h: 18, t: 'UserMenu', s: 'uses user', tone: 'soft' },
      ], edges: [{ a: 'app', b: 'layout', t: 'user' }, { a: 'layout', b: 'header', t: 'user' }, { a: 'header', b: 'avatar', t: 'user' }, { a: 'layout', b: 'side', t: 'user' }, { a: 'side', b: 'menu', t: 'user' }] },
      side: { head: 'Why it hurts', items: ['Layout, Header and Sidebar must accept and forward a prop they never read.', 'Renaming the prop means editing every layer.', 'Two or three levels is fine; five or more is a smell.'] },
    },
    {
      type: 'compare', title: 'Is Context the answer?', vs: true,
      cols: [
        { head: 'Use Context when', icon: 'LuCircleCheck', tone: 'good', items: ['Many components at different depths need the value', 'The value changes rarely: user, theme, locale', 'You would otherwise drill it through many layers', 'You want one place to update it'] },
        { head: 'Try something else when', icon: 'LuCircleX', tone: 'bad', items: ['Only one or two levels separate the components', 'The value changes on every keystroke', 'You can pass a component as children instead', 'It is server data: fetch it where it is used'] },
      ],
      verdict: 'Context removes drilling, not state management. Every consumer re-renders when the value changes.',
    },
    {
      type: 'code', title: 'Composition first: pass components, not data', lang: 'js', file: 'Layout.jsx',
      code: `// before: Layout forwards user only for Header's sake
<Layout user={user} />

// after: App builds the parts and Layout just places them
function App() {
  const [user] = useState({ name: "Asha" });
  return (
    <Layout header={<Header user={user} />}>
      <Dashboard />
    </Layout>
  );
}

function Layout({ header, children }) {
  return (
    <div className="grid gap-4">
      {header}
      <main>{children}</main>
    </div>
  );
}`,
      points: ['Layout no longer knows about user at all.', 'children and element props often remove drilling without Context.', 'Reach for Context when this stops being enough.'],
    },
    { type: 'quiz', questions: [
      { q: 'Which value is the best fit for Context?', options: ['The text in a search box', 'The signed-in user', 'Whether one dropdown is open', 'A list fetched for one page'], answer: 1, why: 'Needed in many places and changes rarely.' },
      { q: 'Two siblings need the same filter value. Where should it live?', options: ['In each sibling', 'In their closest common parent', 'In a global context', 'In localStorage'], answer: 1, why: 'Lift state to the nearest shared parent first.' },
    ] },

    // ---------------- Session 10 ----------------
    { type: 'divider', n: 10, icon: 'LuShare2', topics: ['Creating and providing context', 'Consuming it with useContext', 'Splitting contexts to avoid re-renders', 'Planning Mini Project 1'] },
    {
      type: 'steps', title: 'Context in four steps',
      steps: [
        { head: 'Create', text: 'const ThemeContext = createContext("light"); in its own file.' },
        { head: 'Provide', text: 'Wrap part of the tree: <ThemeContext.Provider value={theme}>.' },
        { head: 'Consume', text: 'Any component inside reads it: const theme = useContext(ThemeContext);' },
        { head: 'Update', text: 'Put the setter in the value too, so consumers can change it.' },
      ],
    },
    {
      type: 'code', title: 'An auth context with a custom provider', lang: 'js', file: 'AuthContext.jsx',
      code: `import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const login = (name) => setUser({ name });
  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {           // a small custom hook
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("Wrap the app in <AuthProvider>");
  return ctx;
}`,
      points: ['The provider component owns the state.', 'useAuth hides useContext and catches a missing provider.', 'Wrap <App /> in <AuthProvider> in main.jsx.'],
    },
    {
      type: 'code', title: 'Consuming the context anywhere', lang: 'js', file: 'UserMenu.jsx',
      code: `import { useAuth } from "./AuthContext";

function UserMenu() {
  const { user, login, logout } = useAuth();

  if (!user)
    return (
      <button onClick={() => login("Asha")}>Sign in</button>
    );
  return (
    <div className="flex items-center gap-2">
      <span>Hi, {user.name}</span>
      <button onClick={logout}>Sign out</button>
    </div>
  );
}

// main.jsx
createRoot(document.getElementById("root")).render(
  <AuthProvider><App /></AuthProvider>
);`,
      points: ['No props pass through Layout, Header or Sidebar.', 'Any depth works, as long as it is inside the provider.', 'Outside the provider, useAuth throws a clear error.'],
    },
    {
      type: 'diagram', title: 'Every consumer re-renders when the value changes',
      visual: { kind: 'boxes', nodes: [
        { id: 'p', x: 30, y: 0, w: 40, h: 20, t: 'AppProvider', s: 'value = { user, theme, cart }', tone: 'acc' },
        { id: 'a', x: 0, y: 44, w: 28, h: 22, t: 'Avatar', s: 'reads user', tone: 'bad' },
        { id: 'b', x: 36, y: 44, w: 28, h: 22, t: 'ThemeToggle', s: 'reads theme', tone: 'bad' },
        { id: 'c', x: 72, y: 44, w: 28, h: 22, t: 'CartBadge', s: 'reads cart', tone: 'bad' },
        { id: 'n', x: 20, y: 80, w: 60, h: 18, t: 'Add one item to the cart', s: 'all three re-render', tone: 'soft' },
      ], edges: [{ a: 'p', b: 'a' }, { a: 'p', b: 'b' }, { a: 'p', b: 'c' }] },
      side: { head: 'Fixes', items: ['Split into AuthContext, ThemeContext and CartContext.', 'Each component subscribes only to what it reads.', 'Memoise the value object with useMemo so it is not new on every render.', 'Keep fast-changing state out of context.'] },
    },
    {
      type: 'code', title: 'Splitting and memoising the value', lang: 'js', file: 'ThemeContext.jsx',
      code: `const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");

  const toggle = () =>
    setTheme(t => (t === "light" ? "dark" : "light"));
  const value = useMemo(() => ({ theme, toggle }),
    [theme]);                 // new only when theme changes

  return (
    <ThemeContext.Provider value={value}>
      <div className={theme}>{children}</div>
    </ThemeContext.Provider>
  );
}
// nest them: <AuthProvider><ThemeProvider><App/>...`,
      codeW: 8.4,
      points: ['Without useMemo the value is a new object every render.', 'Separate providers mean a cart change does not touch the theme.', 'With Tailwind, the dark class enables dark: variants.'],
    },
    {
      type: 'cards', title: 'Mini Project 1: choose one',
      cards: [
        { icon: 'LuKanban', head: 'Task board', text: 'Columns To do, Doing, Done; add, edit, move and delete tasks; filters; saved in localStorage.' },
        { icon: 'LuShoppingBag', head: 'Product catalogue', text: 'Product grid, search and category filters, product details, a cart with quantities.', tone: 'sky' },
        { icon: 'LuShare2', head: 'Must use', text: 'At least one context, one useReducer and one custom hook; stable keys; responsive layout.', tone: 'good' },
        { icon: 'LuCalendarCheck', head: 'Timeline', text: 'Plan and layout this week; features next; styling and demo in week 5.', tone: 'warn' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A component calls useContext(ThemeContext) but is outside any provider. What does it get?', options: ['An error', 'undefined always', 'The default value passed to createContext', 'The nearest parent’s props'], answer: 2, why: 'Without a provider, useContext returns the createContext default.' },
      { q: 'Why wrap a context value in useMemo?', options: ['To make it global', 'So consumers do not re-render when the provider re-renders for other reasons', 'To store it in localStorage', 'It is required by React'], answer: 1, why: 'A new object on every render looks like a changed value to every consumer.' },
    ] },

    // ---------------- Session 11 ----------------
    { type: 'divider', n: 11, icon: 'LuWorkflow', topics: ['Reducers and actions', 'Complex state with useReducer', 'Writing custom hooks', 'Building useFetch and useLocalStorage'] },
    {
      type: 'diagram', title: 'useReducer: dispatch what happened, reduce to new state',
      visual: { kind: 'cycle', center: 'useReducer', hot: 2, items: ['User clicks Add', 'dispatch({ type: "added" })', 'reducer(state, action)', 'New state; React re-renders'] },
      side: { head: 'The rules for a reducer', items: ['Pure: same input, same output; no fetch, no random ids.', 'Never mutate state: return a new object or array.', 'One switch on action.type; throw on unknown types.', 'Easy to test without React at all.'] },
    },
    {
      type: 'code', title: 'A task board reducer', lang: 'js', file: 'tasksReducer.js',
      code: `export function tasksReducer(tasks, action) {
  switch (action.type) {
    case "added":
      return [...tasks,
        { id: action.id, text: action.text, status: "todo" }];
    case "moved":
      return tasks.map(t =>
        t.id === action.id ? { ...t, status: action.to } : t);
    case "deleted":
      return tasks.filter(t => t.id !== action.id);
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

// in the component
const [tasks, dispatch] = useReducer(tasksReducer, []);
dispatch({ type: "added", id: crypto.randomUUID(), text });
dispatch({ type: "moved", id: t.id, to: "done" });`,
      codeW: 8.2,
      points: ['The id is created in the event handler, keeping the reducer pure.', 'Every change goes through one function: easy to debug.', 'Action names describe events: added, moved, deleted.'],
    },
    {
      type: 'compare', title: 'useState or useReducer?', vs: true,
      cols: [
        { head: 'useState', icon: 'LuToggleLeft', tone: 'sky', items: ['One or two independent values', 'Simple updates: set to x', 'Logic lives in event handlers', 'Less code for small cases'] },
        { head: 'useReducer', icon: 'LuWorkflow', tone: 'acc', items: ['Several values that change together', 'Many kinds of update on the same data', 'Logic in one testable function', 'Pairs well with context: share dispatch'] },
      ],
      verdict: 'Switch to useReducer when handlers start repeating the same update logic, or one action must change several values.',
    },
    {
      type: 'code', title: 'Custom hook: useLocalStorage', lang: 'js', file: 'useLocalStorage.js',
      code: `export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initial;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];         // same shape as useState
}

// usage
const [theme, setTheme] = useLocalStorage("theme", "light");`,
      points: ['A custom hook is a function whose name starts with use and calls hooks.', 'The lazy initialiser reads localStorage only once.', 'Each component that calls it gets its own state.'],
    },
    {
      type: 'code', title: 'Custom hook: useFetch with clean-up', lang: 'js', file: 'useFetch.js',
      code: `export function useFetch(url) {
  const empty = { data: null, loading: true, error: null };
  const [state, setState] = useState(empty);

  useEffect(() => {
    const ctrl = new AbortController();
    setState(s => ({ ...s, loading: true }));
    fetch(url, { signal: ctrl.signal })
      .then(r => r.ok ? r.json()
                      : Promise.reject(new Error(r.status)))
      .then(data =>
        setState({ data, loading: false, error: null }))
      .catch(err => {
        if (err.name !== "AbortError")
          setState({ data: null, loading: false, error: err });
      });
    return () => ctrl.abort();    // cancel on url change
  }, [url]);

  return state;
}`,
      codeW: 8.4,
      points: ['fetch does not reject on 404: check r.ok yourself.', 'Aborting prevents a stale response overwriting a newer one.', 'Week 5 replaces fetch with Axios in the same shape.'],
    },
    {
      type: 'mistakes', title: 'Reducer and hook mistakes',
      items: [
        { bad: 'tasks.push(newTask); return tasks; inside a reducer.', fix: 'Return a new array: [...tasks, newTask]. Mutation skips the re-render.' },
        { bad: 'Calling a custom hook inside an if or a loop.', fix: 'Hooks run in the same order every render: call them at the top level.' },
        { bad: 'Expecting two components using useLocalStorage to share state.', fix: 'Each call has its own state; share it through context if needed.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Where should crypto.randomUUID() be called for a new task?', options: ['Inside the reducer', 'In the event handler, before dispatch', 'In useEffect', 'In the JSX'], answer: 1, why: 'Reducers must be pure; random ids make them unpredictable.' },
      { q: 'What makes a function a custom hook?', options: ['It returns JSX', 'Its name starts with use and it calls other hooks', 'It is exported from hooks.js', 'It uses useReducer'], answer: 1, why: 'The use prefix lets React and the linter enforce the rules of hooks.' },
    ] },
    {
      type: 'lab', title: 'Lab 4: Mini Project 1, plan and features', ref: 'Lab 4 · T9–T10', time: '2 hours',
      goal: 'Start Mini Project 1 with clean state: context for shared data, a reducer for updates, and custom hooks.',
      steps: [
        'Sketch the screens and the component tree; mark where each piece of state lives.',
        'Create the context and provider (auth, theme or cart) and replace any drilled props.',
        'Move the main data (tasks or cart) into a reducer with at least three actions.',
        'Persist it with useLocalStorage; load product or seed data with useFetch.',
      ],
      deliver: 'Repository with the component tree sketch in the README and the first working features; trainer sign-off.',
      visual: { kind: 'filetree', nameW: 3.4, items: [
        { t: 'src/', d: 0 },
        { t: 'context/', d: 1 },
        { t: 'CartContext.jsx', d: 2, hot: true },
        { t: 'reducers/', d: 1 },
        { t: 'cartReducer.js', d: 2, hot: true },
        { t: 'hooks/', d: 1 },
        { t: 'useFetch.js', d: 2 },
        { t: 'useLocalStorage.js', d: 2 },
        { t: 'components/', d: 1 },
        { t: 'App.jsx', d: 1 },
      ] },
    },
  ],
  recap: [
    'Keep state as local as possible; lift it to the nearest shared parent before reaching for Context.',
    'Prop drilling is passing data through layers that do not use it; composition or Context removes it.',
    'createContext, a provider that owns the state, and a useX hook that calls useContext.',
    'Split contexts and memoise their values so consumers re-render only when their data changes.',
    'useReducer centralises updates in a pure function; custom hooks share logic, not state.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Add a ThemeContext with a toggle to your lab 3 app.', 'Write a useToggle(initial) hook that returns [on, toggle].'] },
    { level: 'Core', items: ['Convert a cart built with several useState calls into one useReducer.', 'Write useDebounce(value, delay) and use it in a search box.'] },
    { level: 'Stretch', items: ['Combine CartContext with useReducer so any component can dispatch.', 'Write unit tests for your reducer with Vitest.'] },
  ],
  next: {
    cards: [
      { icon: 'LuRoute', k: 'Next week', t: 'React Router I and II (routes, params, nested layouts, protected routes) and API calls with Axios and fetch.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 4 signed off; Mini Project 1 styling and demo in week 5.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'List the pages your Mini Project 1 needs and the URL for each.' },
    ],
  },
};
