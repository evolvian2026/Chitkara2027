// Full Stack Engineering, week 1: React set-up and components. Sessions 1–2.
module.exports = {
  weekTitle: 'React set-up and components',
  outcomes: [
    { icon: 'LuAtom', t: 'Explain what React does differently from editing the DOM by hand: the UI is a function of state.' },
    { icon: 'LuRocket', t: 'Create a React project with Vite, run it, and find your way around its files.' },
    { icon: 'LuCode', t: 'Write JSX correctly: one root, className, expressions in braces, lists and conditions.' },
    { icon: 'LuComponent', t: 'Split a page into reusable function components that receive data through props and children.' },
    { icon: 'LuArrowDownUp', t: 'Add state with useState, keep data flowing one way, and lift state up when siblings must share it.' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'This week', t: 'React set-up and components', s: 'Vite, JSX, components, props, state and one-way data flow.' },
    { icon: 'LuAnchor', k: 'Week 2', t: 'Hooks and forms', s: 'useState in depth, useEffect with clean-up, events and controlled forms.' },
    { icon: 'LuPalette', k: 'Weeks 3–4', t: 'Lists, styling, context, router', s: 'Keys, Tailwind or Bootstrap, context, reducers and routing.' },
    { icon: 'LuPresentation', k: 'Week 5', t: 'Mini Project 1 demo', s: 'Your first complete React front end, presented in week 5.' },
  ],
  body: [
    // ---------------- Session 1 ----------------
    { type: 'divider', n: 1, icon: 'LuAtom', topics: ['Why React', 'A Vite project and its structure', 'JSX rules and expressions', 'The virtual DOM in outline'] },
    {
      type: 'concept', title: 'React in one line: UI = f(state)',
      lead: 'You describe what the screen should look like for the current data. React works out how to update the page.',
      bullets: [
        'Without React you find elements and change them by hand: easy to miss one and leave the page inconsistent.',
        'With React you change the data; every part of the page that depends on it re-renders.',
        'Pages are built from small components you can reuse and test on their own.',
        'Used by Meta, Netflix, Airbnb and countless startups, so the skills carry to jobs directly.',
      ],
      visual: { kind: 'flow', vertical: true, steps: [
        { t: 'State', s: 'cart = 3 items', tone: 'soft' },
        { t: 'Component function', s: 'returns JSX for that state', tone: 'acc' },
        { t: 'What the user sees', s: '“Cart (3)” badge and item list', tone: 'dark' },
      ] },
    },
    {
      type: 'compare', title: 'Imperative DOM code vs declarative React', vs: true,
      cols: [
        { head: 'By hand (imperative)', icon: 'LuHand', tone: 'bad', items: ['`document.getElementById("count")`', 'Update text, classes and visibility step by step', 'Every new feature adds more update code', 'Bugs appear when one update is forgotten'] },
        { head: 'React (declarative)', icon: 'LuSparkles', tone: 'good', items: ['`<span>{count}</span>`', 'Say what the UI is for any value of count', 'React updates only what changed', 'The page always matches the data'] },
      ],
      verdict: 'You stop writing “how to change the page” and write “what the page is”.',
    },
    {
      type: 'code', title: 'Create and run a project with Vite', lang: 'bash', file: 'terminal',
      code: `npm create vite@latest shop-ui -- --template react
cd shop-ui
npm install
npm run dev`,
      output: ['  VITE ready in 412 ms', '  ➜  Local:   http://localhost:5173/', '  ➜  press h + enter to show help'],
      points: ['Vite starts a dev server in well under a second.', 'Edit a file and save: the browser updates without a full reload.', '`npm run build` makes the optimised files for deployment.', 'Needs Node.js 18 or newer.'],
    },
    {
      type: 'diagram', title: 'What Vite creates for you',
      visual: { kind: 'filetree', nameW: 3.2, items: [
        { t: 'shop-ui/', hot: true, s: 'project root' },
        { t: 'index.html', d: 1, s: 'the single HTML page; has <div id="root">' },
        { t: 'package.json', d: 1, s: 'dependencies and npm scripts' },
        { t: 'vite.config.js', d: 1, s: 'build settings and plugins' },
        { t: 'public/', d: 1, s: 'files served as they are' },
        { t: 'src/', d: 1, s: 'your code lives here', hot: true },
        { t: 'main.jsx', d: 2, s: 'mounts <App /> into #root' },
        { t: 'App.jsx', d: 2, s: 'the top-level component' },
        { t: 'App.css', d: 2, s: 'styles for App' },
      ] },
      side: { head: 'The start-up chain', items: ['The browser loads index.html.', 'index.html loads src/main.jsx.', 'main.jsx renders App into the root div.', 'Everything else is a component inside App.'] },
    },
    {
      type: 'code', title: 'main.jsx and App.jsx', lang: 'js', file: 'src/main.jsx + src/App.jsx',
      code: `// main.jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode><App /></StrictMode>
);

// App.jsx
export default function App() {
  const course = "Full Stack Engineering";
  return <h1>Welcome to {course}</h1>;
}`,
      points: ['A component is a function that returns JSX.', 'Component names start with a capital letter.', 'StrictMode runs extra checks in development only.'],
    },
    {
      type: 'table', title: 'JSX rules that trip up beginners',
      lead: 'JSX looks like HTML but is turned into JavaScript calls, so a few rules differ.',
      head: ['Rule', 'Write this', 'Not this'],
      widths: [0.36, 0.34, 0.30],
      rows: [
        ['Return one root element', '`<>...</>` around siblings', 'two elements side by side'],
        ['class is a JS keyword', '`className="card"`', '`class="card"`'],
        ['Attributes are camelCase', '`onClick`, `htmlFor`', '`onclick`, `for`'],
        ['Close every tag', '`<img />`, `<br />`', '`<img>`'],
        ['JavaScript goes in braces', '`{price * qty}`', '`price * qty` as text'],
        ['style takes an object', '`style={{ color: "red" }}`', '`style="color: red"`'],
      ],
    },
    {
      type: 'code', title: 'Expressions, lists and conditions in JSX', lang: 'js', file: 'Menu.jsx',
      code: `const items = ["Dosa", "Idli", "Vada"];
const isOpen = true;

export default function Menu() {
  return (
    <section>
      <h2>Today: {items.length} items</h2>
      {isOpen ? <p>Open now</p> : <p>Closed</p>}
      <ul>
        {items.map(name => <li key={name}>{name}</li>)}
      </ul>
    </section>
  );
}`,
      points: ['Any expression works inside braces: maths, calls, ternaries.', '`map` turns an array into a list of elements.', 'Every list item needs a stable `key`; week 3 explains why.', 'Statements such as if and for cannot go inside JSX.'],
    },
    {
      type: 'diagram', title: 'The virtual DOM, in outline',
      visual: { kind: 'flow', steps: [
        { t: 'State changes', s: 'setCount(4)', tone: 'acc' },
        { t: 'Re-render', s: 'component returns new JSX' },
        { t: 'Compare', s: 'new tree vs previous tree' },
        { t: 'Patch', s: 'change only the <span>', tone: 'dark' },
      ] },
      side: { head: 'Why it helps', items: ['Changing the real DOM is slow; comparing JavaScript objects is fast.', 'React batches updates and touches the minimum.', 'You never call DOM methods yourself.'] },
    },
    {
      type: 'mistakes', title: 'Set-up and JSX mistakes',
      items: [
        { bad: 'Naming a component `card` and seeing nothing render.', fix: 'Capitalise: `Card`. Lower-case tags are treated as HTML.' },
        { bad: 'Returning two sibling elements from a component.', fix: 'Wrap them in a fragment: `<>...</>`.' },
        { bad: 'Opening index.html directly from the file system.', fix: 'Run `npm run dev` and open the localhost address.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which attribute sets a CSS class in JSX?', options: ['class', 'className', 'cssClass', 'styleClass'], answer: 1, why: '`class` is a reserved word in JavaScript, so JSX uses `className`.' },
      { q: 'What does src/main.jsx do in a Vite React app?', options: ['Holds all the CSS', 'Defines the routes', 'Renders <App /> into the root element', 'Starts the dev server'], answer: 2, why: 'main.jsx creates the React root on #root and renders App into it.' },
    ] },

    // ---------------- Session 2 ----------------
    { type: 'divider', n: 2, icon: 'LuComponent', topics: ['Function components', 'Props and children', 'One-way data flow', 'State, and lifting it up'] },
    {
      type: 'diagram', title: 'Think of a page as a tree of components',
      visual: { kind: 'boxes', nodes: [
        { id: 'app', x: 38, y: 0, w: 24, h: 16, t: 'App', tone: 'acc' },
        { id: 'h', x: 0, y: 36, w: 22, h: 16, t: 'Header' },
        { id: 'pl', x: 32, y: 36, w: 30, h: 16, t: 'ProductList' },
        { id: 'c', x: 76, y: 36, w: 24, h: 16, t: 'Cart' },
        { id: 'p1', x: 18, y: 76, w: 20, h: 16, t: 'ProductCard', tone: 'soft' },
        { id: 'p2', x: 40, y: 76, w: 20, h: 16, t: 'ProductCard', tone: 'soft' },
        { id: 'p3', x: 62, y: 76, w: 20, h: 16, t: 'ProductCard', tone: 'soft' },
      ], edges: [{ a: 'app', b: 'h' }, { a: 'app', b: 'pl' }, { a: 'app', b: 'c' }, { a: 'pl', b: 'p1' }, { a: 'pl', b: 'p2' }, { a: 'pl', b: 'p3' }] },
      side: { head: 'How to split', items: ['Draw boxes around parts of a mock-up.', 'A part that repeats becomes one component used many times.', 'Keep each component small enough to read in one screen.'] },
    },
    {
      type: 'code', title: 'Props: inputs to a component', lang: 'js', file: 'ProductCard.jsx',
      code: `function ProductCard({ name, price, inStock }) {
  return (
    <div className="card">
      <h3>{name}</h3>
      <p>₹{price}</p>
      {!inStock && <span className="badge">Sold out</span>}
    </div>
  );
}

// used three times with different data
<ProductCard name="Headphones" price={1999} inStock />
<ProductCard name="Keyboard" price={1499} inStock={false} />
<ProductCard name="Mouse" price={599} inStock />`,
      points: ['Props are passed like HTML attributes and arrive as one object.', 'Destructure them in the parameter list for readability.', 'Props are read-only: a component never changes its own props.', 'Numbers and booleans go in braces; strings can use quotes.'],
    },
    {
      type: 'code', title: 'children: components that wrap other content', lang: 'js', file: 'Panel.jsx',
      code: `function Panel({ title, children }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      <div className="panel-body">{children}</div>
    </section>
  );
}

<Panel title="Order summary">
  <p>3 items</p>
  <button>Checkout</button>
</Panel>`,
      points: ['Whatever sits between the tags arrives as `children`.', 'Good for layout pieces: cards, modals, panels, pages.', 'The Panel does not need to know what it wraps.'],
    },
    {
      type: 'diagram', title: 'Data flows down; events flow up',
      visual: { kind: 'boxes', nodes: [
        { id: 'p', x: 30, y: 0, w: 40, h: 26, t: 'Parent', s: 'owns cartCount state', tone: 'acc' },
        { id: 'a', x: 0, y: 68, w: 40, h: 28, t: 'ProductCard', s: 'shows a button' },
        { id: 'b', x: 60, y: 68, w: 40, h: 28, t: 'CartBadge', s: 'shows the count' },
      ], edges: [
        { a: 'p', b: 'a', t: 'onAdd function', from: 'l', to: 't', tone: 'acc' },
        { a: 'a', b: 'p', t: 'calls onAdd()', from: 'r', to: 'b', dash: true, tone: 'good', labelBelow: true },
        { a: 'p', b: 'b', t: 'count prop', from: 'r', to: 't', tone: 'acc' },
      ] },
      side: { head: 'One-way data flow', items: ['A parent passes data and functions down as props.', 'A child reports events by calling a function it was given.', 'Only the owner of the state changes it, so bugs are easy to trace.'] },
    },
    {
      type: 'code', title: 'State: data that changes the UI', lang: 'js', file: 'Counter.jsx',
      code: `import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Clicked {count} times</p>
      <button onClick={() => setCount(count + 1)}>
        Add one
      </button>
    </div>
  );
}`,
      points: ['`useState(0)` returns the current value and a setter.', 'Calling the setter schedules a re-render with the new value.', 'Changing `count` directly does nothing on screen.', 'Each Counter on the page has its own count.'],
    },
    {
      type: 'table', title: 'Props or state?',
      head: ['Question', 'Props', 'State'],
      widths: [0.34, 0.33, 0.33],
      rows: [
        ['Who owns it?', 'The parent', 'The component itself'],
        ['Can the component change it?', 'No, read-only', 'Yes, with its setter'],
        ['Does a change re-render?', 'Yes, when the parent passes a new value', 'Yes'],
        ['Typical examples', 'Product name, price, a click handler', 'Input text, open/closed, cart items'],
      ],
      note: 'Rule of thumb: if a value can be computed from props or other state, it should not be state at all.',
    },
    {
      type: 'diagram', title: 'Lifting state up',
      lead: 'When two siblings need the same data, move the state to their closest common parent.',
      visual: { kind: 'split', titles: ['Before: each keeps its own copy', 'After: the parent owns one copy'], tones: ['bad', 'good'], items: [
        { kind: 'boxes', nodes: [
          { id: 'p', x: 25, y: 0, w: 50, h: 22, t: 'App' },
          { id: 'a', x: 0, y: 62, w: 46, h: 30, t: 'ProductList', s: 'cart = [...]', tone: 'bad' },
          { id: 'b', x: 54, y: 62, w: 46, h: 30, t: 'CartBadge', s: 'cart = [...]', tone: 'bad' },
        ], edges: [{ a: 'p', b: 'a' }, { a: 'p', b: 'b' }] },
        { kind: 'boxes', nodes: [
          { id: 'p', x: 20, y: 0, w: 60, h: 26, t: 'App', s: 'cart = [...]', tone: 'good' },
          { id: 'a', x: 0, y: 62, w: 46, h: 30, t: 'ProductList', s: 'gets onAdd' },
          { id: 'b', x: 54, y: 62, w: 46, h: 30, t: 'CartBadge', s: 'gets count' },
        ], edges: [{ a: 'p', b: 'a' }, { a: 'p', b: 'b' }] },
      ] },
      caption: 'Two copies drift apart; one copy in the parent keeps both children in sync.',
    },
    {
      type: 'code', title: 'Lifting state up in code', lang: 'js', file: 'App.jsx',
      code: `export default function App() {
  const [cart, setCart] = useState([]);

  function addToCart(product) {
    setCart([...cart, product]);
  }

  return (
    <>
      <Header count={cart.length} />
      <ProductList onAdd={addToCart} />
    </>
  );
}`,
      points: ['App owns `cart`; neither child keeps its own copy.', 'Header only reads; ProductList only reports clicks.', '`[...cart, product]` creates a new array: never push into state.'],
    },
    {
      type: 'mistakes', title: 'Component and state mistakes',
      items: [
        { bad: 'Changing a prop inside a child: `props.price = 0`.', fix: 'Ask the parent to change it by calling a function prop.' },
        { bad: '`count = count + 1` and wondering why the screen does not update.', fix: 'Call the setter: `setCount(count + 1)`.' },
        { bad: '`cart.push(item); setCart(cart);` and the list does not refresh.', fix: 'Create a new array: `setCart([...cart, item])`.' },
        { bad: 'Copying a prop into state and letting the two drift apart.', fix: 'Read the prop directly, or lift the state up.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A child needs to tell its parent a button was clicked. How?', options: ['Change a prop', 'Call a function the parent passed as a prop', 'Use document.querySelector', 'Return a value from render'], answer: 1, why: 'Data flows down; events go up through callback props.' },
      { q: 'Two sibling components show the same cart. Where should the cart state live?', options: ['In both siblings', 'In a global variable', 'In their closest common parent', 'In localStorage only'], answer: 2, why: 'Lifting state to the common parent keeps one source of truth.' },
    ] },
    {
      type: 'lab', title: 'Lab 1: your first components', ref: 'Lab 1 · T1–T2', time: '2 hours',
      goal: 'A small product page built from reusable components, with one piece of shared state.',
      steps: [
        'Create the Vite project and clear the starter content from App.jsx.',
        'Build Header, ProductList and ProductCard; render three products from an array with map.',
        'Add a Panel component that uses children for the order summary.',
        'Keep the cart in App and show its count in Header when “Add to cart” is clicked.',
      ],
      deliver: 'Project pushed to GitHub with a screenshot in the README; trainer sign-off.',
      visual: { kind: 'boxes', frame: 'browser', url: 'localhost:5173', nodes: [
        { id: 'h', x: 0, y: 0, w: 100, h: 16, t: 'Header · Cart (2)', tone: 'acc' },
        { id: 'a', x: 0, y: 26, w: 31, h: 44, t: 'Headphones', s: '₹1999', tone: 'soft' },
        { id: 'b', x: 34.5, y: 26, w: 31, h: 44, t: 'Keyboard', s: 'Sold out', tone: 'soft' },
        { id: 'c', x: 69, y: 26, w: 31, h: 44, t: 'Mouse', s: '₹599', tone: 'soft' },
        { id: 'p', x: 0, y: 80, w: 100, h: 20, t: 'Order summary · 2 items' },
      ] },
    },
  ],
  recap: [
    'React renders the UI from state; you change data, not the DOM.',
    '`npm create vite@latest` gives a running React project in a minute; main.jsx mounts App.',
    'JSX needs one root, className, closed tags and braces around JavaScript.',
    'Components take props (read-only) and children; repeat a component for repeated UI.',
    'State changes only through its setter. Lift it to the common parent when siblings share it.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Split a screenshot of any shopping site into a component tree on paper.', 'Fix five broken JSX snippets from the practice sheet.'] },
    { level: 'Core', items: ['Build a ProfileCard that takes name, role and avatar props; render four of them.', 'Add a like counter with useState to each card.'] },
    { level: 'Stretch', items: ['Show a “total likes” figure in the parent by lifting the like state up.', 'Make a reusable Modal with children and an onClose prop.'] },
  ],
  next: {
    cards: [
      { icon: 'LuAnchor', k: 'Next week', t: 'useState in depth, useEffect and clean-up, fetching data, events and controlled forms.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 1 components finished and reviewed next week; Mini Project 1 demo in week 5.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Revise array map, filter, spread syntax and arrow functions in JavaScript.' },
    ],
  },
};
