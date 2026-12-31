// Full Stack Engineering, week 2: Hooks and forms. Sessions 3–5.
module.exports = {
  weekTitle: 'Hooks and forms',
  outcomes: [
    { icon: 'LuCamera', t: 'Explain that each render sees a snapshot of state, and use functional updates when the next state depends on the last.' },
    { icon: 'LuBraces', t: 'Update objects and arrays in state without mutating them: spread, map and filter.' },
    { icon: 'LuTimer', t: 'Write effects with the right dependency array and a clean-up function for timers and subscriptions.' },
    { icon: 'LuCloudDownload', t: 'Fetch data in an effect with loading and error states, and ignore stale responses.' },
    { icon: 'LuSquarePen', t: 'Handle events and build controlled forms that submit without reloading the page.' },
  ],
  roadmap: [
    { icon: 'LuAtom', k: 'Week 1', t: 'React set-up and components', s: 'Vite, JSX, components, props, state, one-way data flow.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Hooks and forms', s: 'useState in depth, useEffect with clean-up, events and controlled forms.' },
    { icon: 'LuPalette', k: 'Week 3', t: 'Lists, keys and styling', s: 'Controlled vs uncontrolled, conditional rendering, keys, Tailwind or Bootstrap.' },
    { icon: 'LuPresentation', k: 'Week 5', t: 'Mini Project 1 demo', s: 'Your first complete React front end.' },
  ],
  body: [
    // ---------------- Session 3 ----------------
    { type: 'divider', n: 3, icon: 'LuCamera', topics: ['What a re-render is', 'State as a snapshot; functional updates', 'Objects and arrays in state', 'The rules of hooks'] },
    {
      type: 'concept', title: 'Every render is a snapshot',
      lead: 'Calling a setter does not change the variable you already have. It asks React to render again with a new value.',
      bullets: [
        'Inside one render, `count` is a constant: it never changes mid-function.',
        'The setter schedules the next render; the new value appears there.',
        'React batches several updates from one event into a single re-render.',
        'So reading `count` right after `setCount` still shows the old value.',
      ],
      visual: { kind: 'flow', vertical: true, steps: [
        { t: 'Render 1', s: 'count = 0', tone: 'soft' },
        { t: 'Click: setCount(count + 1)', s: 'schedules render 2' },
        { t: 'Render 2', s: 'count = 1', tone: 'acc' },
      ] },
    },
    {
      type: 'code', title: 'Functional updates', lang: 'js', file: 'Counter.jsx',
      code: `function Counter() {
  const [count, setCount] = useState(0);

  function addThreeWrong() {
    setCount(count + 1);   // 0 + 1
    setCount(count + 1);   // 0 + 1
    setCount(count + 1);   // 0 + 1  -> shows 1
  }

  function addThree() {
    setCount(c => c + 1);  // 0 -> 1
    setCount(c => c + 1);  // 1 -> 2
    setCount(c => c + 1);  // 2 -> 3  -> shows 3
  }
  ...
}`,
      points: ['All three wrong calls read the same snapshot, count = 0.', 'Passing a function gives you the latest pending value.', 'Use the function form whenever the new state depends on the old one.'],
    },
    {
      type: 'table', title: 'Choosing the initial state',
      head: ['You write', 'What happens', 'Use it when'],
      widths: [0.34, 0.36, 0.30],
      rows: [
        ['`useState(0)`', 'Initial value used on the first render only', 'Simple values'],
        ['`useState([])`, `useState({})`', 'Empty list or object to fill later', 'Collections and forms'],
        ['`useState(load())`', 'load() runs on every render, result ignored after the first', 'Avoid for slow work'],
        ['`useState(() => load())`', 'Lazy: load() runs once, on the first render', 'Reading localStorage, heavy setup'],
      ],
      note: 'Changing a prop later does not reset state that was initialised from it.',
    },
    {
      type: 'code', title: 'Objects in state: copy, then change', lang: 'js', file: 'Profile.jsx',
      code: `const [user, setUser] = useState({
  name: "Asha", city: "Mohali", prefs: { theme: "light" },
});

// wrong: mutates the same object, React sees no change
user.city = "Pune"; setUser(user);

// right: a new object with one field replaced
setUser({ ...user, city: "Pune" });

// nested: copy each level you change
setUser({ ...user, prefs: { ...user.prefs, theme: "dark" } });`,
      points: ['React compares the old and new object by reference.', 'Mutating keeps the same reference, so nothing re-renders.', 'Spread copies one level; nested objects need their own spread.'],
    },
    {
      type: 'table', title: 'Array updates without mutation',
      head: ['Goal', 'Avoid (mutates)', 'Use (new array)'],
      widths: [0.22, 0.3, 0.48],
      rows: [
        ['Add', '`push`, `unshift`', '`[...items, newItem]`'],
        ['Remove', '`splice`, `pop`', '`items.filter(i => i.id !== id)`'],
        ['Update one', '`items[2] = x`', '`items.map(i => i.id === id ? {...i, done: true} : i)`'],
        ['Insert at i', '`splice(i, 0, x)`', '`[...items.slice(0, i), x, ...items.slice(i)]`'],
        ['Sort', '`items.sort()`', '`[...items].sort()` or `items.toSorted()`'],
      ],
    },
    {
      type: 'cards', title: 'The rules of hooks',
      lead: 'React tracks hooks by call order, so the order must be the same on every render.',
      cards: [
        { icon: 'LuArrowUpToLine', head: 'Top level only', text: 'Never call a hook inside if, for, or a nested function.' },
        { icon: 'LuComponent', head: 'React functions only', text: 'Call hooks in components or in custom hooks, not in plain helpers.', tone: 'sky' },
        { icon: 'LuTag', head: 'Name it useX', text: 'Custom hooks start with “use” so tools can check the rules.', tone: 'good' },
        { icon: 'LuShieldCheck', head: 'Let the linter help', text: 'eslint-plugin-react-hooks flags broken rules as you type.', tone: 'warn' },
      ],
    },
    {
      type: 'mistakes', title: 'useState mistakes',
      items: [
        { bad: '`console.log(count)` right after `setCount` shows the old value.', fix: 'That is expected: the new value arrives in the next render.' },
        { bad: '`items.push(x); setItems(items)` and the list does not update.', fix: 'Create a new array: `setItems([...items, x])`.' },
        { bad: 'Calling useState inside an if block.', fix: 'Call every hook at the top level; put the condition inside.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'count is 5. A click calls setCount(count + 1) twice. What is shown next?', options: ['5', '6', '7', 'An error'], answer: 1, why: 'Both calls read the snapshot 5, so both set 6.' },
      { q: 'Which removes the todo with id 3 correctly?', options: ['todos.splice(2, 1)', 'delete todos[3]', 'setTodos(todos.filter(t => t.id !== 3))', 'todos.pop()'], answer: 2, why: 'filter returns a new array; the others mutate the existing one.' },
    ] },

    // ---------------- Session 4 ----------------
    { type: 'divider', n: 4, icon: 'LuTimer', topics: ['What a side effect is', 'Dependency arrays', 'Clean-up functions', 'Fetching data; loops and race conditions'] },
    {
      type: 'concept', title: 'Effects connect your component to the outside world',
      lead: 'Rendering should only calculate JSX. Anything that reaches outside goes in useEffect, which runs after React updates the screen.',
      bullets: [
        'Fetching data from an API.',
        'Starting a timer or interval.',
        'Subscribing to a WebSocket, resize or keyboard event.',
        'Changing document.title or using a browser API.',
      ],
      visual: { kind: 'cycle', items: ['Render', 'Commit to DOM', 'Run effect', 'State or props change', 'Clean up old effect'], hot: 2 },
    },
    {
      type: 'table', title: 'The dependency array decides when an effect runs',
      head: ['You write', 'Runs after', 'Typical use'],
      widths: [0.34, 0.33, 0.33],
      rows: [
        ['`useEffect(fn)`', 'Every render', 'Rarely what you want'],
        ['`useEffect(fn, [])`', 'The first render only', 'One-time set-up, initial fetch'],
        ['`useEffect(fn, [userId])`', 'First render, and when userId changes', 'Fetch data for the current user'],
      ],
      note: 'List every prop, state value or function from the component that the effect uses. The linter checks this for you.',
    },
    {
      type: 'code', title: 'A timer with clean-up', lang: 'js', file: 'Clock.jsx',
      code: `function Clock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);    // clean-up
  }, []);

  return <p>{now.toLocaleTimeString()}</p>;
}`,
      points: ['The returned function runs before the effect re-runs and when the component unmounts.', 'Without clean-up, every mount adds another interval that never stops.', 'In development StrictMode mounts twice on purpose, to expose missing clean-up.'],
    },
    {
      type: 'diagram', title: 'When effects and clean-ups run',
      visual: { kind: 'seq', actors: ['React', 'Your effect'], msgs: [
        { a: 0, b: 1, t: 'Mount: run effect (userId = 1)', tone: 'acc' },
        { a: 0, b: 1, t: 'userId changes to 2: clean up effect for 1', dash: true },
        { a: 0, b: 1, t: 'Run effect (userId = 2)', tone: 'acc' },
        { a: 0, b: 1, t: 'Unmount: clean up effect for 2', dash: true },
      ] },
      side: { head: 'Think in pairs', items: ['Every effect run is paired with one clean-up.', 'Subscribe in the effect, unsubscribe in the clean-up.', 'Start in the effect, stop in the clean-up.'] },
    },
    {
      type: 'code', title: 'Fetching data with loading and error states', lang: 'js', codeW: 7.8, file: 'User.jsx',
      code: `function User({ id }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetch(\`/api/users/\${id}\`)
      .then(r => {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then(data => { if (!ignore) setUser(data); })
      .catch(err => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };  // drop stale data
  }, [id]);

  if (error) return <p>Error: {error}</p>;
  if (!user) return <p>Loading…</p>;
  return <h2>{user.name}</h2>;
}`,
      points: ['Three states: loading, error, data.', 'If id changes quickly, an old slow response could overwrite the new one; `ignore` stops that.', 'Week 4 replaces hand-written fetching with a data library.'],
    },
    {
      type: 'mistakes', title: 'useEffect mistakes',
      items: [
        { bad: 'Setting state in an effect with no dependency array: an infinite loop.', fix: 'Add the right dependencies, or compute the value during render instead.' },
        { bad: '`useEffect(async () => {...})`', fix: 'An effect must return nothing or a clean-up. Define an async function inside and call it.' },
        { bad: 'An object or function created during render listed as a dependency.', fix: 'It is new every render, so the effect always runs. Depend on primitive values.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'When does the clean-up function of an effect run?', options: ['Only on unmount', 'Before the effect re-runs and on unmount', 'Before every render', 'Never in production'], answer: 1, why: 'React cleans up the previous run before the next one, and once more on unmount.' },
      { q: 'An effect fetches /api/users/{id}. What belongs in its dependency array?', options: ['[]', '[id]', '[fetch]', 'Nothing: leave it out'], answer: 1, why: 'The effect uses id, so it must re-run when id changes.' },
    ] },

    // ---------------- Session 5 ----------------
    { type: 'divider', n: 5, icon: 'LuSquarePen', topics: ['Synthetic events and handlers', 'Passing arguments to handlers', 'Form submission and preventDefault', 'Controlled inputs'] },
    {
      type: 'code', title: 'Event handlers', lang: 'js', file: 'Todos.jsx',
      code: `function Todos({ items, onRemove }) {
  function handleKey(e) {
    if (e.key === "Escape") e.target.blur();
  }

  return (
    <ul onKeyDown={handleKey}>
      {items.map(t => (
        <li key={t.id}>
          {t.text}
          <button onClick={() => onRemove(t.id)}>Remove</button>
        </li>
      ))}
    </ul>
  );
}`,
      points: ['Pass a function: `onClick={handle}`, not `onClick={handle()}`.', 'Wrap in an arrow function to pass an argument such as the id.', 'React gives you a synthetic event `e` that works the same in every browser.'],
    },
    {
      type: 'table', title: 'Events you will use most',
      head: ['Event', 'Fires when', 'Common use'],
      widths: [0.22, 0.4, 0.38],
      rows: [
        ['onClick', 'An element is clicked or tapped', 'Buttons, cards, menu items'],
        ['onChange', 'An input’s value changes (every keystroke)', 'Controlled inputs'],
        ['onSubmit', 'A form is submitted (Enter or submit button)', 'Saving form data'],
        ['onKeyDown', 'A key is pressed', 'Shortcuts, Escape to close'],
        ['onBlur / onFocus', 'An input loses or gains focus', 'Validation messages'],
      ],
    },
    {
      type: 'diagram', title: 'A controlled input: React owns the value',
      visual: { kind: 'cycle', items: ['User types “a”', 'onChange(e)', 'setName(e.target.value)', 'Re-render', 'value={name} shows “a”'], hot: 2 },
      side: { head: 'Why control it', items: ['State is the single source of truth for the field.', 'You can validate, format or limit input on every keystroke.', 'Resetting the form is just setting state back.'] },
    },
    {
      type: 'code', title: 'A controlled form with several fields', lang: 'js', codeW: 8.2, file: 'SignupForm.jsx',
      code: `function SignupForm({ onSave }) {
  const empty = { name: "", email: "" };
  const [form, setForm] = useState(empty);

  const onField = e =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  function handleSubmit(e) {
    e.preventDefault();            // no page reload
    if (!form.email.includes("@")) return;
    onSave(form);
    setForm(empty);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" value={form.name} onChange={onField} />
      <input name="email" value={form.email} onChange={onField} />
      <button type="submit">Sign up</button>
    </form>
  );
}`,
      points: ['One handler for every field, using the input’s name attribute.', '`[name]: value` sets the matching key.', 'preventDefault stops the browser’s full-page submit.'],
    },
    {
      type: 'mistakes', title: 'Event and form mistakes',
      items: [
        { bad: '`onClick={remove(id)}` runs on every render.', fix: 'Pass a function: `onClick={() => remove(id)}`.' },
        { bad: 'The page reloads and state is lost when the form submits.', fix: 'Call `e.preventDefault()` in the submit handler.' },
        { bad: '`value={name}` with no onChange: the field is stuck.', fix: 'Add onChange, or use defaultValue for an uncontrolled field.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why call e.preventDefault() in onSubmit?', options: ['To stop event bubbling', 'To stop the browser reloading the page', 'To clear the form', 'To validate inputs'], answer: 1, why: 'A normal form submit navigates and reloads the page, losing React state.' },
      { q: 'What is wrong with <button onClick={save()}>?', options: ['Nothing', 'save runs during render, not on click', 'Buttons cannot have onClick', 'It must be onclick'], answer: 1, why: 'The parentheses call save immediately; pass save or an arrow function instead.' },
    ] },
    {
      type: 'lab', title: 'Lab 2: effects and data fetching', ref: 'Lab 2 · T4–T5', time: '2 hours',
      goal: 'Build three small components that use effects correctly and show every state.',
      steps: [
        'A countdown timer with start, pause and reset; clear the interval in the clean-up.',
        'A user card that fetches from a public test API with loading and error states.',
        'Change the user id quickly and show that the ignore flag prevents stale data.',
        'A controlled sign-up form that validates the email and clears after submit.',
      ],
      deliver: 'Code on GitHub and a short screen recording; trainer sign-off.',
      visual: { kind: 'boxes', frame: 'browser', url: 'localhost:5173', nodes: [
        { id: 't', x: 0, y: 0, w: 46, h: 44, t: '00:42', s: 'Start · Pause · Reset', tone: 'acc' },
        { id: 'u', x: 54, y: 0, w: 46, h: 44, t: 'Loading…', s: 'user #3', tone: 'soft' },
        { id: 'f', x: 0, y: 56, w: 100, h: 44, t: 'Sign-up form', s: 'name · email' },
      ] },
    },
  ],
  recap: [
    'Each render sees a snapshot of state; use functional updates when the next value depends on the last.',
    'Never mutate state: spread objects, and use map, filter and slice for arrays.',
    'Effects run after render; the dependency array controls when, and clean-up undoes the last run.',
    'Fetch in an effect with loading, error and data states, and ignore stale responses.',
    'Pass functions to event props, call preventDefault on submit, and control inputs with value plus onChange.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Predict the output of five setState snippets, then run them.', 'Show the click count in the browser tab title with an effect.'] },
    { level: 'Core', items: ['A todo list with add, toggle and delete, all immutable.', 'A window-width display that subscribes to resize and cleans up.'] },
    { level: 'Stretch', items: ['A search box that fetches results 300 ms after typing stops (debounce).', 'Write a custom hook useFetch(url) returning { data, error, loading }.'] },
  ],
  next: {
    cards: [
      { icon: 'LuPalette', k: 'Next week', t: 'Controlled vs uncontrolled inputs and useRef, conditional rendering, lists and keys, Tailwind or Bootstrap.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 1 reviewed; lab 2 effects and fetching signed off next week.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Read about why React keys matter and try rendering a list without them.' },
    ],
  },
};
