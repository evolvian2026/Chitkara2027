// Tier 1 · Full Stack (MERN), week 2: TypeScript. Lectures 4–6.
module.exports = {
  weekTitle: 'TypeScript',
  outcomes: [
    { icon: 'LuShieldCheck', t: 'Explain what TypeScript adds to JavaScript and why teams use it for large codebases.' },
    { icon: 'LuBraces', t: 'Write types, interfaces, unions and literal types for real application data.' },
    { icon: 'LuSplit', t: 'Narrow union types safely and model API states with discriminated unions.' },
    { icon: 'LuBoxes', t: 'Use generics and utility types (Partial, Pick, Omit, Record) to avoid repeating types.' },
    { icon: 'LuGitBranch', t: 'Set up the capstone repository with tsconfig, ESLint and Prettier for React and Node.' },
  ],
  roadmap: [
    { icon: 'LuUsers', k: 'Week 1', t: 'Team set-up and architecture', s: 'Teams, Git workflow, capstone idea, MERN overview.' },
    { icon: 'LuMapPin', k: 'This week', t: 'TypeScript', s: 'Types, generics, narrowing, repository set-up.' },
    { icon: 'LuAtom', k: 'Week 3', t: 'React foundations', s: 'Components, props, state and hooks with TypeScript.' },
    { icon: 'LuRocket', k: 'Weeks 4–16', t: 'Build and ship the capstone', s: 'Express API, MongoDB, auth, testing, deployment.' },
  ],
  body: [
    // ---------------- Lecture 4 ----------------
    { type: 'divider', n: 4, icon: 'LuShieldCheck', topics: ['Why TypeScript', 'Basic and literal types', 'Interfaces and type aliases', 'Union types'] },
    {
      type: 'compare', title: 'The same bug, found at two different times', vs: true,
      cols: [
        { head: 'JavaScript', icon: 'LuBug', tone: 'bad', items: ['user.nmae is just undefined', 'Found when a user sees a blank name', 'Often in production', 'Refactors are risky'] },
        { head: 'TypeScript', icon: 'LuShieldCheck', tone: 'good', items: ['Red underline as you type', 'Found before you even run the code', 'Editor autocompletes fields', 'Rename a field everywhere safely'] },
      ],
      verdict: 'TypeScript compiles to plain JavaScript. The types vanish at runtime: they are checks for the team, not for the browser.',
    },
    {
      type: 'keyidea', icon: 'LuShieldCheck', title: 'Key idea',
      statement: 'Types are documentation that the compiler checks for you, on every save.',
      sub: 'In a team of four, a type tells a teammate what a function needs and returns, without reading its code.',
    },
    {
      type: 'code', title: 'Basic types and inference', lang: 'ts', file: 'basics.ts',
      code: `let title: string = "Hostel booking";
let seats = 4;                  // inferred as number
let isOpen = true;              // inferred as boolean
let tags: string[] = ["wifi", "ac"];
let pair: [string, number] = ["A-101", 2]; // tuple

function price(nights: number, rate = 800): number {
  return nights * rate;
}

price("3");      // error: string is not assignable to number

let data: unknown = JSON.parse(text);   // safer than any
let size: "S" | "M" | "L" = "M";        // literal union`,
      points: ['Let TypeScript infer local variables; annotate function inputs.', 'Return types document intent and catch mistakes.', 'unknown forces a check before use; any switches checks off.', 'Literal unions restrict a value to a few exact strings.'],
    },
    {
      type: 'code', title: 'Interfaces and type aliases', lang: 'ts', file: 'models.ts',
      code: `interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;               // optional
  readonly createdAt: Date;     // cannot be reassigned
}

interface Student extends User {
  rollNo: string;
  year: 1 | 2 | 3 | 4;
}

type Role = "student" | "mentor" | "admin";
type WithRole<T> = T & { role: Role };   // intersection

const asha: WithRole<Student> = {
  id: "u1", name: "Asha", email: "asha@example.com",
  createdAt: new Date(), rollNo: "CS27-014", year: 3,
  role: "student",
};`,
      points: ['interface: object shapes, can be extended.', 'type: unions, intersections, and anything else.', '? marks optional fields; readonly blocks reassignment.', 'Pick one style per project and stay consistent.'],
    },
    {
      type: 'table', title: 'interface or type?',
      head: ['Need', 'interface', 'type'],
      widths: [0.4, 0.3, 0.3],
      rows: [
        ['Object shape', 'Yes', 'Yes'],
        ['Extend another shape', '`extends`', '`&` intersection'],
        ['Union of options', 'No', 'Yes: `"a" | "b"`'],
        ['Merge declarations from libraries', 'Yes', 'No'],
        ['Tuples and function types', 'Awkward', 'Natural'],
      ],
      note: 'A common team rule: interface for objects and props, type for unions and helpers.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Which type is safest for a value from JSON.parse?', options: ['any', 'unknown', 'object', 'string'], answer: 1, why: 'unknown makes you check the value before using it; any skips all checks.' },
        { q: 'let status: "idle" | "loading" = "done"; gives:', options: ['No error', 'A compile error', 'A runtime error only', 'status becomes string'], answer: 1, why: '"done" is not one of the allowed literal values.' },
      ],
    },
    // ---------------- Lecture 5 ----------------
    { type: 'divider', n: 5, icon: 'LuBoxes', topics: ['Narrowing union types', 'Discriminated unions', 'Generics', 'Utility types'] },
    {
      type: 'code', title: 'Narrowing: proving the type before use', lang: 'ts', file: 'narrow.ts',
      code: `function format(id: string | number) {
  if (typeof id === "number") {
    return id.toFixed(0);          // number here
  }
  return id.toUpperCase();         // string here
}

function greet(u: User | null) {
  if (!u) return "Hello, guest";
  return \`Hello, \${u.name}\`;     // User here
}

if ("rollNo" in person) { /* Student */ }
if (err instanceof Error) { console.log(err.message); }`,
      points: ['typeof checks primitives.', 'A null check removes null from the type.', '“in” checks for a property; instanceof for classes.', 'The editor shows the narrowed type on hover.'],
    },
    {
      type: 'diagram', title: 'Discriminated unions: model every API state',
      visual: { kind: 'boxes', nodes: [
        { id: 'r', x: 30, y: 0, w: 40, h: 22, t: 'Result<T>', s: 'switch on status', tone: 'acc' },
        { id: 'i', x: 0, y: 64, w: 22, h: 30, t: 'idle', s: 'nothing yet' },
        { id: 'l', x: 26, y: 64, w: 22, h: 30, t: 'loading', s: 'show spinner', tone: 'soft' },
        { id: 's', x: 52, y: 64, w: 22, h: 30, t: 'success', s: 'data: T', tone: 'good' },
        { id: 'e', x: 78, y: 64, w: 22, h: 30, t: 'error', s: 'message', tone: 'warn' },
      ], edges: [{ a: 'r', b: 'i' }, { a: 'r', b: 'l' }, { a: 'r', b: 's' }, { a: 'r', b: 'e' }] },
      side: { head: 'Why it helps', items: ['Each state carries only its own fields.', 'data exists only when status is "success".', 'Impossible states, like loading with an error, cannot be written.', 'switch over status covers every case.'] },
    },
    {
      type: 'code', title: 'Discriminated union in code', lang: 'ts', file: 'result.ts',
      code: `type Result<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };

function render(r: Result<Room[]>): string {
  switch (r.status) {
    case "idle":    return "Search for a room";
    case "loading": return "Loading…";
    case "success": return \`\${r.data.length} rooms\`;
    case "error":   return r.message;
    default:
      // compile error if a case is missed
      const never: never = r;
      return never;
  }
}`,
      points: ['status is the discriminant: a shared literal field.', 'Inside each case, TypeScript knows the exact shape.', 'The never line fails to compile if you add a state and forget it.', 'You will use this pattern for every fetch in React.'],
    },
    {
      type: 'code', title: 'Generics: one function, many types', lang: 'ts', file: 'generics.ts',
      code: `function first<T>(items: T[]): T | undefined {
  return items[0];
}
first([3, 1, 2]);           // number | undefined
first(["a", "b"]);          // string | undefined

interface ApiResponse<T> {
  ok: boolean;
  data: T;
  page?: number;
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json() as Promise<T>;
}

type Rooms = ApiResponse<Room[]>;
const rooms = await getJson<Rooms>("/api/rooms");`,
      points: ['T is a type parameter, filled in when the function is used.', 'Usually inferred from the arguments.', 'Generic interfaces describe wrappers like API responses.', 'The cast in getJson trusts the server: validate later with Zod.'],
    },
    {
      type: 'table', title: 'Utility types you will use every week',
      head: ['Utility', 'Gives you', 'Typical use'],
      widths: [0.26, 0.38, 0.36],
      rows: [
        ['`Partial<User>`', 'Every field optional', 'PATCH request bodies'],
        ['`Required<User>`', 'Every field required', 'After filling defaults'],
        ['`Pick<User, "id" | "name">`', 'Only the listed fields', 'List views, public profiles'],
        ['`Omit<User, "password">`', 'Every field except these', 'API responses'],
        ['`Record<Role, string[]>`', 'Object with set keys and value type', 'Permission maps, lookups'],
        ['`ReturnType<typeof fn>`', 'The type a function returns', 'Reusing inferred types'],
      ],
      note: 'Derive types from one source of truth instead of copying fields by hand.',
    },
    {
      type: 'mistakes', title: 'TypeScript mistakes',
      items: [
        { bad: 'Using any whenever the compiler complains.', fix: 'Use unknown and narrow, or write the real type.' },
        { bad: 'Copying User into UserUpdate by hand.', fix: 'Partial<Omit<User, "id">>: one source of truth.' },
        { bad: 'Trusting API data just because it has a type.', fix: 'Types vanish at runtime; validate input at the boundary.' },
        { bad: 'Optional fields everywhere to silence errors.', fix: 'Model states with a discriminated union instead.' },
      ],
    },
    // ---------------- Lecture 6 ----------------
    { type: 'divider', n: 6, icon: 'LuGitBranch', topics: ['TypeScript in React', 'TypeScript in Node and Express', 'Strict compiler, lint and format set-up', 'Capstone repository set-up'] },
    {
      type: 'code', title: 'TypeScript in React', lang: 'tsx', file: 'RoomCard.tsx',
      code: `interface RoomCardProps {
  room: Room;
  onBook: (roomId: string) => void;
  compact?: boolean;
}

export function RoomCard(
  { room, onBook, compact = false }: RoomCardProps) {
  const [nights, setNights] = useState<number>(1);
  return (
    <div className={compact ? "card sm" : "card"}>
      <h3>{room.name}</h3>
      <input type="number" value={nights}
        onChange={e => setNights(Number(e.target.value))} />
      <button onClick={() => onBook(room.id)}>Book</button>
    </div>
  );
}`,
      codeW: 8.2,
      points: ['Props get an interface; the parent is checked when it renders the card.', 'Callback props describe their arguments.', 'useState<number> fixes the state type.', 'Event types are inferred inside JSX handlers.'],
    },
    {
      type: 'code', title: 'TypeScript in Node and Express', lang: 'ts', file: 'rooms.routes.ts',
      code: `import { Router, Request, Response } from "express";

type CreateRoom = Pick<Room, "name" | "capacity" | "rate">;

const router = Router();

router.post("/rooms",
  async (req: Request<{}, {}, CreateRoom>, res: Response) => {
    const { name, capacity, rate } = req.body; // typed
    const room = await Rooms.create({ name, capacity, rate });
    res.status(201).json(room);
  });

export default router;`,
      codeW: 8.2,
      points: ['Request<Params, ResBody, ReqBody> types the parts of a request.', 'Pick derives the body type from the Room model.', 'Share types between client and server in a common folder.', 'Still validate req.body at runtime (week 7).'],
    },
    {
      type: 'cards', title: 'Where types pay off in a MERN app',
      cards: [
        { icon: 'LuDatabase', head: 'Models', text: 'One Room type drives the schema, the API and the UI.' },
        { icon: 'LuArrowLeftRight', head: 'API contracts', text: 'Request and response types shared by client and server.', tone: 'sky' },
        { icon: 'LuLayoutGrid', head: 'Component props', text: 'A parent cannot forget a required prop.', tone: 'good' },
        { icon: 'LuRefreshCw', head: 'Refactors', text: 'Rename a field; the compiler lists every place to fix.', tone: 'warn' },
      ],
    },
    {
      type: 'diagram', title: 'The capstone repository layout',
      visual: { kind: 'boxes', nodes: [
        { id: 'r', x: 34, y: 0, w: 32, h: 20, t: 'capstone/', s: 'one repository', tone: 'acc' },
        { id: 'c', x: 0, y: 40, w: 30, h: 24, t: 'client/', s: 'React + Vite + TS' },
        { id: 's', x: 35, y: 40, w: 30, h: 24, t: 'server/', s: 'Express + TS', tone: 'soft' },
        { id: 'sh', x: 70, y: 40, w: 30, h: 24, t: 'shared/', s: 'types used by both', tone: 'good' },
        { id: 'cfg', x: 18, y: 80, w: 64, h: 20, t: 'tsconfig · eslint · prettier · .github/workflows', tone: 'dark' },
      ], edges: [{ a: 'r', b: 'c' }, { a: 'r', b: 's' }, { a: 'r', b: 'sh' }] },
      side: { head: 'Why this shape', items: ['One pull request can change client and server together.', 'shared/ keeps request and response types in sync.', 'One lint and format setup for the whole team.', 'CI runs type-check and lint on every push.'] },
    },
    {
      type: 'code', title: 'tsconfig and scripts that keep the team honest', lang: 'js', file: 'tsconfig.json + package.json',
      code: `// tsconfig.json (key options)
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "outDir": "dist",
    "skipLibCheck": true
  }
}
// package.json scripts
"typecheck": "tsc --noEmit",
"lint": "eslint .",
"format": "prettier --write ."`,
      points: ['strict: true turns on the checks that catch real bugs.', 'noUncheckedIndexedAccess: arr[i] may be undefined.', 'tsc --noEmit type-checks without building.', 'Run typecheck and lint in CI before merging.'],
    },
    {
      type: 'steps', title: 'Capstone repository set-up, in order',
      steps: [
        { icon: 'LuFolderPlus', head: 'Scaffold', text: 'client with Vite React-TS; server with Express and tsx.' },
        { icon: 'LuSettings', head: 'Configure', text: 'Strict tsconfig, ESLint, Prettier, .editorconfig.' },
        { icon: 'LuShieldCheck', head: 'Protect main', text: 'Branch protection, PR template, one review required.' },
        { icon: 'LuWorkflow', head: 'Automate', text: 'CI workflow: install, typecheck, lint on every PR.' },
      ],
    },
    {
      type: 'lab', title: 'Practice: types first, then the repository', ref: 'L4–L6 practice', time: '3 lectures',
      goal: 'Model your capstone data in TypeScript and set up the shared repository.',
      steps: [
        'Write types for your three main entities, with one discriminated union.',
        'Write a generic fetch helper and a Result<T> type for API calls.',
        'Scaffold client/, server/ and shared/ with strict tsconfig, ESLint and Prettier.',
        'Add a CI workflow that runs typecheck and lint; open the first pull request.',
      ],
      deliver: 'Capstone repository set up, CI green, and reviewed by your mentor.',
      visual: { kind: 'terminal', title: 'capstone', lines: ['$ npm run typecheck', '> tsc --noEmit', '$ npm run lint', '> eslint .', 'CI: all checks passed'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Which type makes every field of User optional?', options: ['Pick<User>', 'Partial<User>', 'Omit<User>', 'Record<User>'], answer: 1, why: 'Partial<T> marks every property optional, which suits PATCH bodies.' },
        { q: 'Why add a never check in the default of a switch?', options: ['Faster code', 'To fail compilation if a union case is not handled', 'To catch runtime errors', 'ESLint needs it'], answer: 1, why: 'If a new status is added and not handled, r is no longer never, so the build fails.' },
      ],
    },
  ],
  recap: [
    'TypeScript catches mistakes before running; types disappear at runtime, so validate input.',
    'Annotate inputs, let locals be inferred; prefer unknown to any.',
    'Narrow unions with typeof, in, instanceof and null checks; model states with discriminated unions.',
    'Generics and utility types derive types from one source of truth.',
    'The capstone repository: client, server and shared types, strict tsconfig, lint and CI on every PR.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Type 10 functions from week 1 JavaScript.', 'Convert one JS file to TS with strict on.'] },
    { level: 'Core', items: ['Capstone types with a discriminated union.', 'Repository set up with CI.'] },
    { level: 'Stretch', items: ['Write a generic useFetch<T> hook signature.', 'Share one type between client and server.'] },
  ],
  next: {
    cards: [
      { icon: 'LuAtom', k: 'Next week', t: 'React foundations with TypeScript: components, props, state, effects and lists.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Capstone repository reviewed.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Sketch the three main screens of your capstone on paper.' },
    ],
  },
};
