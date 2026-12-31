// Full Stack Engineering, week 3: Lists, keys and styling. Sessions 6–8.
module.exports = {
  weekTitle: 'Lists, keys and styling',
  outcomes: [
    { icon: 'LuToggleRight', t: 'Choose between controlled inputs and uncontrolled inputs with useRef, and explain the trade-off.' },
    { icon: 'LuCircleAlert', t: 'Validate a multi-field form and show helpful error messages at the right moment.' },
    { icon: 'LuGitBranch', t: 'Render conditionally with early returns, ternaries and &&, without the “0 on screen” bug.' },
    { icon: 'LuList', t: 'Render lists with map and stable keys, and explain why the index is a poor key.' },
    { icon: 'LuPalette', t: 'Style components with Tailwind utility classes or Bootstrap, and build a responsive layout.' },
  ],
  roadmap: [
    { icon: 'LuAnchor', k: 'Week 2', t: 'Hooks and forms', s: 'useState in depth, useEffect with clean-up, events and controlled forms.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Lists, keys and styling', s: 'useRef, validation, conditional rendering, keys, Tailwind and Bootstrap.' },
    { icon: 'LuShare2', k: 'Week 4', t: 'Context and reducers', s: 'Prop drilling, useContext, useReducer and custom hooks.' },
    { icon: 'LuPresentation', k: 'Week 5', t: 'Router and API calls', s: 'React Router, Axios and fetch; Mini Project 1 demo.' },
  ],
  body: [
    // ---------------- Session 6 ----------------
    { type: 'divider', n: 6, icon: 'LuToggleRight', topics: ['Controlled vs uncontrolled inputs', 'Refs with useRef: values that survive renders', 'Multi-field forms', 'Validation messages'] },
    {
      type: 'compare', title: 'Who owns the input’s value?', vs: true,
      cols: [
        { head: 'Controlled', icon: 'LuGamepad2', tone: 'acc', items: ['React state holds the value: value={name}', 'Every keystroke goes through onChange', 'Easy to validate, format or disable as you type', 'One re-render per keystroke'] },
        { head: 'Uncontrolled', icon: 'LuHand', tone: 'sky', items: ['The DOM holds the value', 'Read it when needed through a ref', 'Less code; no re-render while typing', 'Needed for file inputs: <input type="file">'] },
      ],
      verdict: 'Default to controlled inputs. Use uncontrolled ones for file uploads, very large forms, or wrapping non-React widgets.',
    },
    {
      type: 'code', title: 'An uncontrolled form with useRef', lang: 'js', file: 'Feedback.jsx',
      code: `function Feedback({ onSend }) {
  const nameRef = useRef(null);
  const fileRef = useRef(null);

  function handleSubmit(e) {
    e.preventDefault();
    onSend({
      name: nameRef.current.value,     // read on submit
      file: fileRef.current.files[0],
    });
    e.target.reset();                  // clear the inputs
  }

  return (
    <form onSubmit={handleSubmit}>
      <input ref={nameRef} defaultValue="" />
      <input ref={fileRef} type="file" />
      <button>Send</button>
    </form>
  );
}`,
      points: ['ref.current points at the real DOM element after the first render.', 'Use defaultValue, not value, for an uncontrolled input.', 'Nothing re-renders while the user types.'],
    },
    {
      type: 'code', title: 'useRef keeps a value without re-rendering', lang: 'js', file: 'SearchBox.jsx',
      code: `function SearchBox() {
  const inputRef = useRef(null);
  const renders = useRef(0);        // survives renders
  const [q, setQ] = useState("");

  renders.current += 1;             // no re-render

  useEffect(() => {
    inputRef.current.focus();       // focus on mount
  }, []);

  return (
    <>
      <input ref={inputRef} value={q}
             onChange={e => setQ(e.target.value)} />
      <small>Rendered {renders.current} times</small>
    </>
  );
}`,
      points: ['A ref is a box whose .current you can change freely.', 'Changing it does not re-render; changing state does.', 'Common uses: focus, scroll, timers’ ids, previous values.'],
    },
    {
      type: 'table', title: 'State or ref?',
      head: ['Need', 'Use', 'Why'],
      widths: [0.42, 0.18, 0.4],
      rows: [
        ['Show the value on screen', 'State', 'Changing it must re-render'],
        ['Focus or scroll an element', 'Ref', 'Direct access to the DOM node'],
        ['Store an interval or timeout id', 'Ref', 'Needed later for clean-up, never shown'],
        ['Remember the previous prop value', 'Ref', 'Updated after render without a loop'],
        ['Read a file input', 'Ref', 'File inputs cannot be controlled'],
      ],
      note: 'Do not read or write ref.current during rendering for anything shown on screen; React will not know it changed.',
    },
    {
      type: 'code', title: 'Validation messages at the right moment', lang: 'js', file: 'Register.jsx',
      code: `const rules = {
  name:  v => v.trim() ? "" : "Name is required",
  email: v => v.includes("@") ? "" : "Enter a valid email",
  age:   v => Number(v) >= 17 ? "" : "Must be 17 or older",
};
const empty = { name: "", email: "", age: "" };
const [form, setForm] = useState(empty);
const [touched, setTouched] = useState({});

const errors = {};
for (const k in rules) errors[k] = rules[k](form[k]);
const canSubmit = Object.values(errors).every(e => !e);

// in JSX, for each field:
<input name="email" value={form.email} onChange={onField}
  onBlur={() => setTouched({ ...touched, email: true })} />
{touched.email && errors.email &&
  <p className="err">{errors.email}</p>}`,
      codeW: 8.4,
      points: ['Errors are computed from state, not stored separately.', 'Show an error only after the field is touched.', 'Disable the button until canSubmit is true.'],
    },
    {
      type: 'mistakes', title: 'Form mistakes',
      items: [
        { bad: 'Switching an input from value={undefined} to value="x".', fix: 'React warns about controlled vs uncontrolled. Start with "" in state.' },
        { bad: 'Showing “Email is required” before the user has typed anything.', fix: 'Track touched fields; show errors on blur or after a submit attempt.' },
        { bad: 'Storing a counter in a ref and expecting the screen to update.', fix: 'If it is shown on screen, it belongs in state.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which input must be uncontrolled in React?', options: ['<input type="text">', '<textarea>', '<input type="file">', '<select>'], answer: 2, why: 'A file input’s value can only be set by the user, so React reads it through a ref.' },
      { q: 'What happens when you change ref.current?', options: ['The component re-renders', 'Nothing re-renders', 'React throws an error', 'The parent re-renders'], answer: 1, why: 'Refs are mutable boxes outside the render cycle.' },
    ] },

    // ---------------- Session 7 ----------------
    { type: 'divider', n: 7, icon: 'LuList', topics: ['Patterns for conditional rendering', 'Rendering lists with map', 'Why keys matter', 'Why the index is a poor key'] },
    {
      type: 'cards', title: 'Four ways to render conditionally',
      cards: [
        { icon: 'LuCornerDownLeft', head: 'Early return', text: 'if (loading) return <Spinner />; Best for whole-component states.' },
        { icon: 'LuSplit', head: 'Ternary', text: '{isAdmin ? <Admin /> : <User />} when there are two branches.', tone: 'sky' },
        { icon: 'LuAmpersand', head: 'Logical &&', text: '{error && <Alert msg={error} />} when the other branch is nothing.', tone: 'good' },
        { icon: 'LuCircleSlash', head: 'Return null', text: 'A component can render nothing: return null; hides it.', tone: 'warn' },
      ],
    },
    {
      type: 'code', title: 'Conditional rendering in practice', lang: 'js', file: 'Inbox.jsx',
      code: `function Inbox({ status, messages, user }) {
  if (status === "loading") return <Spinner />;
  if (status === "error") return <p>Could not load mail.</p>;

  return (
    <section>
      <h2>{user ? \`Hi, \${user.name}\` : "Welcome"}</h2>

      {messages.length > 0 && (
        <span className="badge">{messages.length} new</span>
      )}

      {messages.length === 0
        ? <p>No messages yet.</p>
        : <MessageList items={messages} />}
    </section>
  );
}`,
      points: ['Handle loading and error first, then the normal case.', 'Use messages.length > 0 &&, never messages.length &&.', 'Extract big branches into components to keep JSX readable.'],
    },
    {
      type: 'code', title: 'Lists with map and keys', lang: 'js', file: 'TodoList.jsx',
      code: `function TodoList({ todos, onToggle }) {
  const open = todos.filter(t => !t.done);

  return (
    <ul>
      {open.map(t => (
        <li key={t.id}>
          <label>
            <input type="checkbox" checked={t.done}
                   onChange={() => onToggle(t.id)} />
            {t.text}
          </label>
        </li>
      ))}
    </ul>
  );
}

// new items get an id when they are created:
const todo = { id: crypto.randomUUID(), text, done: false };`,
      points: ['The key goes on the outermost element returned from map.', 'Keys must be unique among siblings and stable between renders.', 'Create ids when data is created, not during render.'],
    },
    {
      type: 'table', title: 'Insert “Zara” at the top: index keys vs id keys',
      lead: 'Each row has its own input with text typed into it. React matches old and new items by key.',
      head: ['Key', 'Before', 'After insert', 'What React thinks'],
      widths: [0.16, 0.24, 0.24, 0.36],
      rows: [
        ['index 0', 'Asha (typed: “hi”)', 'Zara', 'Item 0 changed its text; keeps “hi”'],
        ['index 1', 'Ravi', 'Asha', 'Item 1 changed its text'],
        ['index 2', '—', 'Ravi', 'Item 2 is new'],
        ['id a7', 'Asha (typed: “hi”)', 'Asha (typed: “hi”)', 'Same item, moved down'],
        ['id z1', '—', 'Zara', 'New item at the top'],
      ],
      note: 'With index keys, “hi” now appears next to Zara. With id keys, every row keeps its own state.',
    },
    {
      type: 'keyidea', title: 'A key is an item’s identity', icon: 'LuFingerprint',
      statement: 'Keys tell React which item is which between renders. Use an id that belongs to the data, never Math.random() and rarely the index.',
      sub: 'The index is acceptable only for static lists that are never reordered, filtered or inserted into.',
    },
    {
      type: 'mistakes', title: 'List and condition mistakes',
      items: [
        { bad: '`{items.length && <List />}` shows a 0 when the list is empty.', fix: 'Use a boolean: `{items.length > 0 && <List />}`.' },
        { bad: '`key={Math.random()}` makes every item remount on every render.', fix: 'Use a stable id from the data.' },
        { bad: 'Putting the key on an inner element instead of the one map returns.', fix: 'The key belongs on the outermost element in the map callback.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What does {count && <Badge />} render when count is 0?', options: ['Nothing', 'The text 0', '<Badge />', 'An error'], answer: 1, why: '0 is falsy, so && returns 0, and React renders numbers.' },
      { q: 'Which is the best key for a list of products from an API?', options: ['The array index', 'Math.random()', 'product.id', 'product.name + index'], answer: 2, why: 'A unique, stable id that belongs to the data.' },
    ] },

    // ---------------- Session 8 ----------------
    { type: 'divider', n: 8, icon: 'LuPalette', topics: ['Utility-first styling with Tailwind', 'Bootstrap grid and components', 'Responsive layouts and breakpoints', 'Component-level styles'] },
    {
      type: 'compare', title: 'Tailwind CSS or Bootstrap?', vs: true,
      cols: [
        { head: 'Tailwind CSS', icon: 'LuWind', tone: 'sky', items: ['Small utility classes: p-4, text-lg, rounded-xl', 'You design every component yourself', 'Unused classes are removed from the build', 'Long class lists; extract components to tidy them'] },
        { head: 'Bootstrap', icon: 'LuLayoutGrid', tone: 'acc', items: ['Ready components: navbar, card, modal, alert', 'A 12-column grid with breakpoints', 'Fast to a decent-looking app', 'Apps tend to look alike unless themed'] },
      ],
      verdict: 'Pick one per project. Tailwind suits custom designs; Bootstrap suits admin panels and quick prototypes.',
    },
    {
      type: 'code', title: 'Adding Tailwind to a Vite project', lang: 'bash', file: 'terminal',
      code: `npm install tailwindcss @tailwindcss/vite

# vite.config.js
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  plugins: [react(), tailwindcss()],
});

# src/index.css
@import "tailwindcss";`,
      points: ['Tailwind v4 needs only the Vite plugin and one CSS import.', 'Restart npm run dev after changing the config.', 'For Bootstrap: npm install bootstrap, then import its CSS in main.jsx.'],
    },
    {
      type: 'code', title: 'A product card with Tailwind', lang: 'js', file: 'ProductCard.jsx',
      code: `function ProductCard({ p, onAdd }) {
  return (
    <article className="rounded-2xl bg-white p-5 shadow-sm
                        hover:shadow-md transition">
      <img src={p.image} alt={p.name}
           className="h-40 w-full rounded-xl object-cover" />
      <h3 className="mt-3 text-lg font-semibold">{p.name}</h3>
      <p className="text-slate-500">₹{p.price}</p>
      <button onClick={() => onAdd(p.id)}
        className="mt-4 w-full rounded-lg bg-emerald-600 py-2
                   text-white hover:bg-emerald-700
                   disabled:opacity-50"
        disabled={!p.inStock}>
        {p.inStock ? "Add to cart" : "Out of stock"}
      </button>
    </article>
  );
}`,
      points: ['className, not class, in JSX.', 'State prefixes: hover:, focus:, disabled:.', 'The component keeps its markup and styles in one place.'],
    },
    {
      type: 'table', title: 'Responsive breakpoints',
      head: ['Prefix (Tailwind)', 'Class (Bootstrap)', 'Applies from', 'Typical device'],
      widths: [0.24, 0.24, 0.22, 0.3],
      rows: [
        ['(none)', 'col-', '0 px', 'Phones'],
        ['sm:', 'col-sm-', '640 / 576 px', 'Large phones'],
        ['md:', 'col-md-', '768 px', 'Tablets'],
        ['lg:', 'col-lg-', '1024 / 992 px', 'Laptops'],
        ['xl:', 'col-xl-', '1280 / 1200 px', 'Desktops'],
      ],
      note: 'Both are mobile-first: unprefixed styles apply everywhere, and each prefix overrides them from that width up.',
    },
    {
      type: 'code', title: 'The same responsive grid, two ways', lang: 'js', file: 'Catalogue.jsx',
      code: `// Tailwind: 1 column, 2 from md, 4 from lg
<div className="grid grid-cols-1 gap-6
                md:grid-cols-2 lg:grid-cols-4">
  {products.map(p => <ProductCard key={p.id} p={p} />)}
</div>

// Bootstrap: 12-column rows
<div className="container">
  <div className="row g-4">
    {products.map(p => (
      <div key={p.id} className="col-12 col-md-6 col-lg-3">
        <ProductCard p={p} />
      </div>
    ))}
  </div>
</div>`,
      codeW: 8.2,
      points: ['Tailwind: say how many columns at each width.', 'Bootstrap: say how many of 12 columns each card spans.', 'Test by resizing the browser or using device mode in DevTools.'],
    },
    { type: 'quiz', questions: [
      { q: 'In Tailwind, what does md:grid-cols-2 do?', options: ['Two columns on every screen', 'Two columns from 768 px wide and up', 'Two columns below 768 px', 'Medium-sized columns'], answer: 1, why: 'Prefixes are mobile-first: they apply from that breakpoint upward.' },
      { q: 'A Bootstrap card has col-12 col-lg-4. How many cards fit per row on a laptop?', options: ['1', '3', '4', '12'], answer: 1, why: '12 ÷ 4 = 3 cards per row from the lg breakpoint.' },
    ] },
    {
      type: 'lab', title: 'Lab 3: forms, lists and styling', ref: 'Lab 3 · T7–T8', time: '2 hours',
      goal: 'Build a registration page and an entries list that work and look good on phone and laptop.',
      steps: [
        'Registration form: controlled text fields with validation, and an uncontrolled file input.',
        'Show errors only after a field is touched; disable submit until the form is valid.',
        'List the saved entries with stable keys; add filter buttons and an empty state.',
        'Style it with Tailwind or Bootstrap: one column on phones, three on laptops.',
      ],
      deliver: 'Code on GitHub and screenshots at phone and laptop widths; trainer sign-off.',
      visual: { kind: 'boxes', frame: 'browser', url: 'localhost:5173/register', nodes: [
        { id: 'f', x: 0, y: 0, w: 100, h: 40, t: 'Register', s: 'name · email · age · photo', tone: 'acc' },
        { id: 'a', x: 0, y: 52, w: 30, h: 48, t: 'Asha', s: 'CSE' },
        { id: 'b', x: 35, y: 52, w: 30, h: 48, t: 'Ravi', s: 'AIML' },
        { id: 'c', x: 70, y: 52, w: 30, h: 48, t: 'Meera', s: 'CSE' },
      ] },
    },
  ],
  recap: [
    'Controlled inputs keep the value in state; uncontrolled ones keep it in the DOM and are read through a ref.',
    'A ref survives renders without causing them: use it for DOM access and values not shown on screen.',
    'Compute errors from state, and show them only after a field is touched.',
    'Use early returns, ternaries and && with a real boolean; give list items stable keys from the data.',
    'Tailwind and Bootstrap are both mobile-first: prefixes and col- classes apply from a width up.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Focus the first invalid field when the form is submitted.', 'Render a list with index keys, insert at the top, and watch the inputs go wrong.'] },
    { level: 'Core', items: ['Add sorting (by name or date) to the entries list.', 'Build a responsive navbar that collapses to a menu button on phones.'] },
    { level: 'Stretch', items: ['Add a dark mode toggle with Tailwind’s dark: variant.', 'Write a usePrevious(value) hook with useRef and useEffect.'] },
  ],
  next: {
    cards: [
      { icon: 'LuShare2', k: 'Next week', t: 'Where state lives, prop drilling vs Context, useContext, useReducer and custom hooks. Mini Project 1 starts.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 2 reviewed; lab 3 forms and lists finished in session 9.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Pick your Mini Project 1: a task board or a product catalogue, and sketch its screens.' },
    ],
  },
};
