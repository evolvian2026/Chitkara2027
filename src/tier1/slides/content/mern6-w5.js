// Tier 1 · Full Stack MERN (6th semester), week 5: Next.js. Lectures 13–15.
module.exports = {
  weekTitle: 'Next.js',
  outcomes: [
    { icon: 'LuFolderTree', t: 'Structure pages, layouts and route handlers with the Next.js app router.' },
    { icon: 'LuServer', t: 'Decide between server and client components, and between static and dynamic rendering.' },
    { icon: 'LuSend', t: 'Handle a form with a Server Action, useActionState and useOptimistic.' },
    { icon: 'LuRefreshCw', t: 'Control caching and revalidation, by time and on demand.' },
    { icon: 'LuLoader', t: 'Stream slow parts of a page with Suspense and loading.tsx, and guard routes with middleware.' },
  ],
  roadmap: [
    { icon: 'LuRoute', k: 'Week 4', t: 'Routing, forms, data', s: 'React Router, React Hook Form + Zod, TanStack Query.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Next.js', s: 'App router, server components, Server Actions.' },
    { icon: 'LuServer', k: 'Week 6', t: 'Backend and types', s: 'Express + TypeScript, GraphQL, tRPC, AWS SDK.' },
    { icon: 'LuRocket', k: 'Weeks 7–16', t: 'Auth to deployment', s: 'Auth, data on AWS, testing, CI/CD.' },
  ],
  body: [
    // ---------------- Lecture 13 ----------------
    { type: 'divider', n: 13, icon: 'LuFolderTree', topics: ['Why Next.js', 'Files become routes', 'Layouts and navigation', 'Route handlers (API routes)'] },
    {
      type: 'compare', title: 'React with Vite vs Next.js',
      cols: [
        { head: 'React + Vite (weeks 3–4)', icon: 'LuAtom', tone: 'sky', items: ['Runs in the browser only', 'You add a router and a data library', 'Blank HTML until JavaScript loads', 'Backend is a separate project'] },
        { head: 'Next.js', icon: 'LuLayers', tone: 'acc', items: ['Renders on the server and the browser', 'File-based routing built in', 'HTML arrives ready: faster, SEO-friendly', 'API routes and server code in one project'] },
      ],
      verdict: 'Next.js is still React: components, hooks and props carry over. What changes is where code runs.',
    },
    {
      type: 'diagram', title: 'Folders become URLs',
      visual: { kind: 'filetree', items: [
        { t: 'app/', d: 0 },
        { t: 'layout.tsx', d: 1, s: 'shell for every page' },
        { t: 'page.tsx', d: 1, s: '/' },
        { t: 'products/', d: 1 },
        { t: 'page.tsx', d: 2, s: '/products' },
        { t: '[id]/', d: 2 },
        { t: 'page.tsx', d: 3, s: '/products/42' },
        { t: '(shop)/cart/page.tsx', d: 1, s: '/cart (group not in URL)' },
        { t: 'api/products/route.ts', d: 1, s: 'GET/POST /api/products' },
      ], nameW: 3.4 },
      side: { head: 'Special file names', items: ['page.tsx makes a folder a route.', 'layout.tsx wraps its folder and below.', '[id] is a dynamic segment.', 'loading.tsx, error.tsx, not-found.tsx.'] },
    },
    {
      type: 'code', title: 'A layout and a dynamic page', lang: 'js', file: 'app/products/[id]/page.tsx',
      code: `// app/layout.tsx
export default function RootLayout({ children }) {
  return (
    <html lang="en"><body><NavBar />{children}</body></html>
  );
}

// app/products/[id]/page.tsx  (a server component)
export default async function ProductPage({ params }) {
  const { id } = await params;          // params is a Promise
  const p = await getProduct(id);       // runs on the server
  if (!p) notFound();
  return <h1>{p.name} · ₹{p.price}</h1>;
}`,
      codeW: 8.4,
      points: ['The layout stays mounted between pages.', 'Pages can be async: fetch right inside.', 'notFound() shows not-found.tsx.', 'Use <Link href> to navigate without reloads.'],
    },
    {
      type: 'code', title: 'A route handler (API route)', lang: 'js', file: 'app/api/products/route.ts',
      code: `import { NextResponse } from "next/server";
import { productSchema } from "@/lib/schemas";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  return NextResponse.json(await listProducts(q));
}

export async function POST(req: Request) {
  const parsed = productSchema.safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json(parsed.error.flatten(), { status: 400 });
  return NextResponse.json(await createProduct(parsed.data),
                           { status: 201 });
}`,
      codeW: 8.4,
      points: ['One exported function per HTTP method.', 'Same Zod schema as the week 4 form.', 'Good for webhooks and mobile clients.', 'Your own pages can skip it: call data code directly.'],
    },
    {
      type: 'steps', title: 'Moving the capstone pages across',
      steps: [
        { icon: 'LuFolderPlus', head: 'Create', text: 'npx create-next-app@latest with TypeScript and the app router.' },
        { icon: 'LuFolderTree', head: 'Map', text: 'One folder per React Router route; shared layouts to layout.tsx.' },
        { icon: 'LuLink', head: 'Links', text: 'Swap react-router Link and useNavigate for next/link and useRouter.' },
        { icon: 'LuCircleCheck', head: 'Check', text: 'Every key page loads at its old URL.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Which file serves the URL /products/42?', options: ['app/products/42.tsx', 'app/products/[id]/page.tsx', 'pages/products.tsx', 'app/[products]/page.tsx'], answer: 1, why: 'A folder named [id] matches any value in that segment; page.tsx makes it a route.' },
        { q: 'What does app/(shop)/cart/page.tsx serve?', options: ['/shop/cart', '/cart', '/(shop)/cart', 'Nothing'], answer: 1, why: 'Folders in brackets are route groups and are left out of the URL.' },
      ],
    },
    // ---------------- Lecture 14 ----------------
    { type: 'divider', n: 14, icon: 'LuServer', topics: ['Server components by default', 'When to use "use client"', 'Static vs dynamic rendering', 'Passing data across the boundary'] },
    {
      type: 'keyidea', icon: 'LuServer', title: 'Components run on the server unless you say otherwise',
      statement: 'Server components can read the database and secrets directly and send zero JavaScript to the browser. Add "use client" only where you need state, effects or event handlers.',
      sub: 'Keep client components small and near the leaves of the tree.',
    },
    {
      type: 'compare', title: 'Server component vs client component',
      cols: [
        { head: 'Server (default)', icon: 'LuServer', tone: 'acc', items: ['async/await data right in the component', 'Database, files, secret keys', 'No JS shipped for it', 'Cannot use useState, onClick'] },
        { head: 'Client ("use client")', icon: 'LuMonitor', tone: 'sky', items: ['useState, useEffect, event handlers', 'Browser APIs: localStorage, window', 'Still pre-rendered to HTML first', 'Props from server must be serialisable'] },
      ],
      verdict: 'A product page: server component for the details, a small client component for “Add to cart”.',
    },
    {
      type: 'code', title: 'Mixing the two', lang: 'js', file: 'AddToCart.tsx',
      code: `// app/products/[id]/page.tsx: server
export default async function Page({ params }) {
  const p = await getProduct((await params).id);
  return (<>
    <ProductDetails product={p} />      {/* server, no JS */}
    <AddToCart id={p.id} stock={p.stock} />  {/* client */}
  </>);
}

// components/AddToCart.tsx
"use client";
import { useState } from "react";
export function AddToCart({ id, stock }) {
  const [qty, setQty] = useState(1);
  return <button onClick={() => addItem(id, qty)}>Add {qty}</button>;
}`,
      codeW: 8.4,
      points: ['"use client" goes at the very top of the file.', 'Pass ids and plain data, not functions.', 'A client component cannot import a server one…', '…but can receive one as children.'],
    },
    {
      type: 'table', title: 'Static or dynamic? Next.js decides from your code',
      head: ['Rendering', 'When it happens', 'Triggered by', 'Good for'],
      widths: [0.18, 0.24, 0.3, 0.28],
      firstBold: true,
      rows: [
        ['Static (SSG)', 'At build time', 'No request data used', 'About, docs, blog posts'],
        ['ISR', 'Build, then refreshed', 'revalidate = 3600', 'Product catalogue'],
        ['Dynamic (SSR)', 'On every request', 'cookies(), headers(), searchParams', 'Cart, dashboard, search'],
        ['Client', 'In the browser', '"use client" + fetch or Query', 'Live widgets'],
      ],
      note: 'next build prints each route with ○ (static) or ƒ (dynamic). Check it after every change.',
    },
    {
      type: 'code', title: 'Pre-building dynamic routes', lang: 'js', file: 'app/products/[id]/page.tsx',
      code: `export async function generateStaticParams() {
  const top = await listTopProducts(100);
  return top.map(p => ({ id: String(p.id) }));   // built ahead
}

export const revalidate = 3600;   // rebuild a page at most hourly

export async function generateMetadata({ params }) {
  const p = await getProduct((await params).id);
  return { title: \`\${p.name} | Campus Shop\` };   // SEO
}`,
      codeW: 8.4,
      points: ['Top 100 pages are ready at deploy time.', 'Others render on first visit, then cache.', 'revalidate keeps prices fresh enough.', 'generateMetadata sets title and description.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'A component calls useState. It must be:', options: ['A server component', 'A client component with "use client"', 'A route handler', 'A layout'], answer: 1, why: 'State and effects only run in client components.' },
        { q: 'Your page reads cookies(). How will it render?', options: ['Static at build time', 'Dynamically on every request', 'Only in the browser', 'It will not compile'], answer: 1, why: 'Request data makes the route dynamic.' },
      ],
    },
    // ---------------- Lecture 15 ----------------
    { type: 'divider', n: 15, icon: 'LuSend', topics: ['Server Actions for forms', 'React 19: useActionState, useOptimistic, use', 'Caching and revalidation', 'Streaming and middleware'] },
    {
      type: 'code', title: 'A Server Action with useActionState', lang: 'js', file: 'app/products/new/actions.ts',
      code: `"use server";
export async function createProduct(prev, formData: FormData) {
  const data = Object.fromEntries(formData);
  const parsed = productSchema.safeParse(data);
  if (!parsed.success)
    return { errors: parsed.error.flatten().fieldErrors };
  await db.product.create(parsed.data);
  revalidatePath("/products");          // refresh the list
  redirect("/products");
}

// NewProductForm.tsx  ("use client")
const [state, formAction, pending] =
  useActionState(createProduct, {});
return <form action={formAction}>
  <input name="name" />  {state.errors?.name}
  <button disabled={pending}>Save</button>
</form>;`,
      codeW: 8.6,
      points: ['A server function called straight from a form.', 'No fetch, no API route, no JSON by hand.', 'Validate on the server every time.', 'pending drives the button state.'],
    },
    {
      type: 'code', title: 'useOptimistic and use', lang: 'js', file: 'Wishlist.tsx',
      code: `"use client";
import { useOptimistic, use } from "react";

export function Wishlist({ itemsPromise }) {
  const items = use(itemsPromise);         // read a promise
  const [shown, addShown] = useOptimistic(
    items, (cur, item) => [...cur, { ...item, saving: true }]);

  async function add(formData) {
    addShown({ name: formData.get("name") });   // show it now
    await addToWishlist(formData);              // Server Action
  }
  return <form action={add}>
    {shown.map(i => <Row key={i.name} {...i} />)}…</form>;
}`,
      codeW: 8.6,
      points: ['useOptimistic shows the result before the server replies.', 'If the action fails, React rolls it back.', 'use() reads a promise passed from a server component.', 'Wrap use() callers in <Suspense>.'],
    },
    {
      type: 'table', title: 'Caching and revalidation',
      head: ['Tool', 'What it does', 'Example'],
      widths: [0.3, 0.38, 0.32],
      firstBold: true,
      rows: [
        ['fetch(url, { cache: "force-cache" })', 'Cache the response', 'Category list'],
        ['next: { revalidate: 60 }', 'Refresh at most every 60 s', 'Prices'],
        ['next: { tags: ["products"] }', 'Label cached data', 'Product queries'],
        ['revalidateTag("products")', 'Refresh on demand, by tag', 'After an admin edit'],
        ['revalidatePath("/products")', 'Refresh one route', 'After a Server Action'],
      ],
      note: 'In recent Next.js versions fetch is not cached by default: opt in where data rarely changes.',
    },
    {
      type: 'diagram', title: 'Streaming with Suspense',
      visual: { kind: 'seq', actors: ['Browser', 'Next.js server', 'Reviews API'], msgs: [
        { a: 0, b: 1, t: 'GET /products/42' },
        { a: 1, b: 0, t: 'HTML: header, details, skeleton', tone: 'good' },
        { a: 1, b: 2, t: 'fetch reviews (slow, 2 s)' },
        { a: 2, b: 1, t: 'reviews' },
        { a: 1, b: 0, t: 'stream reviews into place', tone: 'good' },
      ] },
      side: { head: 'Fast pages with slow parts', items: ['<Suspense fallback={<Skeleton/>}> wraps the slow part.', 'loading.tsx does the same for a whole route.', 'The user sees content at once.', 'error.tsx catches failures per route.'] },
    },
    {
      type: 'cards', title: 'Special files that handle waiting and failure',
      cards: [
        { icon: 'LuLoader', head: 'loading.tsx', text: 'Shown at once while the route’s data loads.' },
        { icon: 'LuTriangleAlert', head: 'error.tsx', text: 'Catches errors in its folder; offers a retry. Must be a client component.', tone: 'warn' },
        { icon: 'LuSearchX', head: 'not-found.tsx', text: 'Rendered when a page calls notFound().', tone: 'sky' },
        { icon: 'LuLayers', head: '<Suspense>', text: 'Finer control: one fallback per slow section.', tone: 'good' },
      ],
    },
    {
      type: 'code', title: 'Middleware: guard a whole section', lang: 'js', file: 'middleware.ts',
      code: `import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const session = req.cookies.get("session")?.value;
  if (!session) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/account/:path*", "/admin/:path*"],
};`,
      codeW: 8.4,
      points: ['Runs before the route, on every match.', 'Keep it light: check, redirect, set headers.', 'Still check permissions in the page or action.', 'Replaces week 4’s RequireAuth wrapper.'],
    },
    {
      type: 'mistakes', title: 'Next.js mistakes we see most',
      items: [
        { bad: '"use client" at the top of every file.', fix: 'Default to server; add it only where needed.' },
        { bad: 'Secrets imported into a client component.', fix: 'Keep them in server code; import "server-only".' },
        { bad: 'Trusting the form because the UI validated it.', fix: 'Validate again inside the Server Action.' },
        { bad: 'Stale list after a mutation.', fix: 'revalidatePath or revalidateTag after writes.' },
      ],
    },
    {
      type: 'lab', title: 'Move the capstone to Next.js', ref: 'L13–15 practice', time: '75 min',
      goal: 'The capstone runs on the app router, with one Server Action form and one streamed page.',
      steps: [
        'Move key pages to app/ folders; check every old URL still works.',
        'Render product pages on the server; keep “Add to cart” as a client component.',
        'Turn the create form into a Server Action with useActionState and revalidatePath.',
        'Wrap a slow section in <Suspense> with a skeleton; protect /account with middleware.',
      ],
      deliver: 'Key pages moved and rendered; one form on Server Actions; one streamed page.',
      visual: { kind: 'terminal', title: 'next build', lines: ['Route              Size', '○ /                1.2 kB', '○ /products        2.4 kB', '● /products/[id]   3.1 kB', 'ƒ /cart            1.8 kB', '○ static ● SSG ƒ dynamic'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'After a Server Action adds a product, the list page still shows old data. Fix:', options: ['Reload the browser', 'Call revalidatePath("/products") in the action', 'Add "use client" to the list', 'Use useEffect'], answer: 1, why: 'Revalidating clears the cached route so it renders fresh data.' },
        { q: 'What does useOptimistic give you?', options: ['Server-side caching', 'An instant UI update that rolls back on failure', 'Automatic retries', 'Form validation'], answer: 1, why: 'It shows the expected result while the action runs.' },
      ],
    },
  ],
  recap: [
    'The app router maps folders to URLs; layouts wrap pages; route.ts files are APIs.',
    'Components are server components by default; "use client" only for interactivity.',
    'Next.js renders static or dynamic from your code; next build shows which.',
    'Server Actions handle forms on the server; useActionState and useOptimistic polish the UI.',
    'Revalidate after writes, stream slow parts with Suspense, guard sections with middleware.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Map 5 routes to app/ folders.', 'Label 5 components server or client.'] },
    { level: 'Core', items: ['One form on a Server Action.', 'One page streamed with Suspense.'] },
    { level: 'Stretch', items: ['On-demand revalidateTag from an admin page.', 'Parallel routes for a modal.'] },
  ],
  next: {
    cards: [
      { icon: 'LuServer', k: 'Next week', t: 'Express with TypeScript, GraphQL and tRPC, and the AWS SDK with Parameter Store.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Key pages moved and rendered; one Server Action form; one streamed page.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Sketch the capstone’s data: collections or tables, and how they link.' },
    ],
  },
};
