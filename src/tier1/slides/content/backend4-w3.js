// Tier 1 · Backend Engineering (Node.js and Express), week 3: HTTP and REST. Lectures 7–9.
module.exports = {
  weekTitle: 'HTTP and REST',
  outcomes: [
    { icon: 'LuGlobe', t: 'Trace a request from browser to server: URL, DNS, port, method, headers, status and body.' },
    { icon: 'LuTerminal', t: 'Inspect real requests with curl and the browser’s network tab.' },
    { icon: 'LuServer', t: 'Build a raw Node HTTP server that routes by URL and method and returns JSON.' },
    { icon: 'LuShapes', t: 'Apply REST principles: resources, URIs, methods, status codes and statelessness.' },
    { icon: 'LuClipboardList', t: 'Draft the resource list for your own semester project API.' },
  ],
  roadmap: [
    { icon: 'LuServer', k: 'Week 2', t: 'The Node.js runtime', s: 'Event loop, core modules, npm, project idea.' },
    { icon: 'LuMapPin', k: 'This week', t: 'HTTP and REST', s: 'How the web talks; a raw server; REST design.' },
    { icon: 'LuRoute', k: 'Week 4', t: 'Express basics', s: 'Routing, middleware, errors, CRUD mini-task.' },
    { icon: 'LuRocket', k: 'Weeks 5–16', t: 'Data to deployment', s: 'Databases, auth, tests, Docker, the project.' },
  ],
  body: [
    // ---------------- Lecture 7 ----------------
    { type: 'divider', n: 7, icon: 'LuGlobe', topics: ['Clients and servers', 'URLs, ports and DNS', 'Methods, status codes and headers', 'What HTTPS adds'] },
    {
      type: 'diagram', title: 'What happens when you open a URL',
      visual: { kind: 'seq', actors: ['Browser', 'DNS', 'Server'], msgs: [
        { a: 0, b: 1, t: 'Where is api.shop.in?' },
        { a: 1, b: 0, t: '203.0.113.7' },
        { a: 0, b: 2, t: 'TCP + TLS handshake on port 443' },
        { a: 0, b: 2, t: 'GET /products?page=2' },
        { a: 2, b: 0, t: '200 OK + JSON body' },
      ] },
      side: { head: 'Four steps', items: ['DNS turns the name into an IP address.', 'A connection opens to the server’s port.', 'The client sends a request; the server answers.', 'HTTP is text with a fixed shape.'] },
    },
    {
      type: 'diagram', title: 'The parts of a URL',
      visual: { kind: 'boxes', nodes: [
        { id: 's', x: 0, y: 30, w: 15, h: 40, t: 'https', s: 'scheme', tone: 'acc' },
        { id: 'h', x: 18, y: 30, w: 22, h: 40, t: 'api.shop.in', s: 'host', tone: 'soft' },
        { id: 'p', x: 43, y: 30, w: 11, h: 40, t: ':443', s: 'port' },
        { id: 'r', x: 57, y: 30, w: 20, h: 40, t: '/products/42', s: 'path', tone: 'soft' },
        { id: 'q', x: 80, y: 30, w: 20, h: 40, t: '?sort=price', s: 'query', tone: 'dark' },
      ], edges: [] },
      side: { head: 'Who uses what', items: ['Scheme and port: how to connect (443 is the HTTPS default).', 'Host: which server, found by DNS.', 'Path: which resource on the server.', 'Query: options such as filters and pages.'] },
    },
    {
      type: 'code', title: 'A request and a response are just text', lang: 'http', file: 'request.txt',
      code: `GET /products/42 HTTP/1.1
Host: api.shop.in
Accept: application/json
User-Agent: curl/8.5

HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 48

{"id":42,"name":"Desk lamp","price":899}`,
      points: ['Request line: method, path, version.', 'Headers: key: value pairs about the message.', 'A blank line, then the body (if any).', 'The response starts with a status line.'],
    },
    {
      type: 'table', title: 'HTTP methods',
      head: ['Method', 'Meaning', 'Has a body?', 'Safe to repeat?'],
      widths: [0.16, 0.42, 0.2, 0.22],
      rows: [
        ['`GET`', 'Read a resource or a list', 'No', 'Yes'],
        ['`POST`', 'Create a new resource', 'Yes', 'No: may create twice'],
        ['`PUT`', 'Replace a resource fully', 'Yes', 'Yes (idempotent)'],
        ['`PATCH`', 'Change some fields', 'Yes', 'Usually'],
        ['`DELETE`', 'Remove a resource', 'Rarely', 'Yes (idempotent)'],
      ],
      note: 'Idempotent: sending the same request twice leaves the server in the same state as sending it once.',
    },
    {
      type: 'cards', title: 'Status codes: the first digit tells the story',
      cards: [
        { icon: 'LuCircleCheck', head: '2xx success', text: '200 OK, 201 Created, 204 No Content.', tone: 'good' },
        { icon: 'LuCornerUpRight', head: '3xx redirect', text: '301 Moved, 304 Not Modified (use your cache).', tone: 'sky' },
        { icon: 'LuCircleAlert', head: '4xx client error', text: '400 Bad Request, 401, 403, 404, 409, 422.', tone: 'warn' },
        { icon: 'LuServerCrash', head: '5xx server error', text: '500 Internal Error, 502, 503: our fault, not the user’s.' },
      ],
    },
    {
      type: 'code', title: 'Inspect requests with curl', lang: 'bash', file: 'terminal',
      code: `# see the status line and headers
curl -i https://api.github.com/users/octocat

# only the headers
curl -I https://example.com

# send JSON with POST
curl -X POST http://localhost:3000/notes \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Buy milk"}'

# verbose: every step, including TLS
curl -v https://example.com`,
      points: ['-i shows headers with the body; -I shows headers only.', '-X sets the method; -H adds a header; -d sends a body.', 'Browser dev tools: Network tab, click a request.', 'Practice: compare the two for the same URL.'],
    },
    {
      type: 'compare', title: 'HTTP vs HTTPS', vs: true,
      cols: [
        { head: 'HTTP', icon: 'LuLockOpen', tone: 'warn', items: ['Plain text on the wire', 'Anyone on the Wi-Fi can read passwords', 'Responses can be altered in transit', 'Port 80'] },
        { head: 'HTTPS (HTTP over TLS)', icon: 'LuLock', tone: 'good', items: ['Encrypted: only the two ends can read it', 'Certificate proves the server’s identity', 'Tampering is detected', 'Port 443; required for logins and APIs'] },
      ],
      verdict: 'HTTPS changes the pipe, not the messages: methods, headers and status codes are the same.',
    },
    {
      type: 'quiz', questions: [
        { q: 'A user sends a form with a missing field. The best status is:', options: ['200', '400', '404', '500'], answer: 1, why: 'The client sent a bad request; 500 would blame the server.' },
        { q: 'Which method is NOT idempotent?', options: ['GET', 'PUT', 'DELETE', 'POST'], answer: 3, why: 'Two identical POSTs usually create two resources.' },
      ],
    },
    // ---------------- Lecture 8 ----------------
    { type: 'divider', n: 8, icon: 'LuServer', topics: ['The http module', 'Routing by URL and method', 'Reading a JSON body', 'Why frameworks exist'] },
    {
      type: 'code', title: 'The smallest HTTP server', lang: 'js', file: 'server.js',
      code: `import http from "node:http";

const server = http.createServer((req, res) => {
  console.log(req.method, req.url);
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Hello from Node\\n");
});

server.listen(3000, () => {
  console.log("Listening on http://localhost:3000");
});`,
      points: ['createServer takes one function, called for every request.', 'req: method, url, headers. res: what you send back.', 'res.end() finishes the response: forget it and the client hangs.', 'Try it: node server.js, then curl localhost:3000.'],
    },
    {
      type: 'code', title: 'Routing by method and path, with JSON', lang: 'js', file: 'server.js',
      code: `const notes = [{ id: 1, title: "Read RFC 9110" }];

function send(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

http.createServer((req, res) => {
  const { pathname } = new URL(req.url, "http://x");
  if (req.method === "GET" && pathname === "/health")
    return send(res, 200, { ok: true });
  if (req.method === "GET" && pathname === "/notes")
    return send(res, 200, notes);
  send(res, 404, { error: "Not found" });
}).listen(3000);`,
      codeW: 8.2,
      points: ['A helper keeps every JSON reply consistent.', 'new URL() splits the path from the query string.', 'Unknown routes fall through to a 404.', 'This is the practice task: three routes.'],
    },
    {
      type: 'code', title: 'Reading a JSON body for POST', lang: 'js', file: 'server.js',
      code: `async function readJson(req) {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

// inside the handler
if (req.method === "POST" && pathname === "/notes") {
  try {
    const body = await readJson(req);
    const note = { id: notes.length + 1, title: body.title };
    notes.push(note);
    return send(res, 201, note);
  } catch {
    return send(res, 400, { error: "Invalid JSON" });
  }
}`,
      codeW: 8.2,
      points: ['The body arrives as a stream of chunks.', 'for await collects them; then parse once.', 'Bad JSON is the client’s fault: 400.', 'Created: 201 with the new object.'],
    },
    {
      type: 'diagram', title: 'Request lifecycle in a raw server',
      visual: { kind: 'flow', steps: [
        { t: 'Request in', s: 'method, url, headers' },
        { t: 'Parse URL', s: 'path and query' },
        { t: 'Match route', s: 'if / else chain' },
        { t: 'Read body', s: 'stream to JSON' },
        { t: 'Send reply', s: 'status, headers, body' },
      ] },
      side: { head: 'What you write by hand', items: ['Every route is another if.', 'Body parsing, errors and headers are all manual.', 'No middleware: logging is copy-paste.', 'Express (next week) handles all of this.'] },
    },
    {
      type: 'mistakes', title: 'Raw-server mistakes',
      items: [
        { bad: 'Forgetting res.end(), so the request hangs.', fix: 'Every path through the handler must end the response.' },
        { bad: 'Sending JSON without a Content-Type header.', fix: 'Set application/json so clients parse it.' },
        { bad: 'JSON.parse without try/catch: one bad request crashes the server.', fix: 'Catch and reply 400.' },
        { bad: 'Comparing req.url with "/notes" when it has a query string.', fix: 'Parse with new URL() and compare pathname.' },
      ],
    },
    // ---------------- Lecture 9 ----------------
    { type: 'divider', n: 9, icon: 'LuShapes', topics: ['Resources and URIs', 'Methods map to actions', 'Statelessness', 'Designing your project’s API'] },
    {
      type: 'keyidea', icon: 'LuShapes', title: 'REST in one sentence',
      statement: 'Name the things (nouns) in the URL; say what to do with them using the HTTP method.',
      sub: 'Each request carries everything the server needs: no hidden session state between requests.',
    },
    {
      type: 'table', title: 'A REST resource: notes',
      head: ['Action', 'Method and path', 'Success', 'Common errors'],
      widths: [0.22, 0.32, 0.2, 0.26],
      rows: [
        ['List notes', '`GET /notes`', '200 + array', '—'],
        ['Read one', '`GET /notes/7`', '200 + object', '404'],
        ['Create', '`POST /notes`', '201 + object', '400, 422'],
        ['Replace', '`PUT /notes/7`', '200 + object', '400, 404'],
        ['Update fields', '`PATCH /notes/7`', '200 + object', '400, 404'],
        ['Delete', '`DELETE /notes/7`', '204, no body', '404'],
      ],
      note: 'Same path, different methods: the URL names the thing, the method names the action.',
    },
    {
      type: 'compare', title: 'Verbs in URLs vs REST', vs: true,
      cols: [
        { head: 'Action-style URLs', icon: 'LuX', tone: 'warn', items: ['POST /createNote', 'GET /getNoteById?id=7', 'POST /deleteNote', 'Every action is a new URL to learn'] },
        { head: 'Resource-style URLs', icon: 'LuCheck', tone: 'good', items: ['POST /notes', 'GET /notes/7', 'DELETE /notes/7', 'A few nouns, the standard methods'] },
      ],
      verdict: 'Plural nouns, ids in the path, filters in the query: GET /notes?tag=exam&page=2.',
    },
    {
      type: 'diagram', title: 'Nested resources for relationships',
      visual: { kind: 'boxes', nodes: [
        { id: 'u', x: 0, y: 34, w: 24, h: 32, t: '/users/12', s: 'a user', tone: 'acc' },
        { id: 'o', x: 38, y: 8, w: 26, h: 30, t: '/users/12/orders', s: 'their orders', tone: 'soft' },
        { id: 'a', x: 38, y: 62, w: 26, h: 30, t: '/users/12/addresses', s: 'their addresses', tone: 'soft' },
        { id: 'i', x: 76, y: 8, w: 24, h: 30, t: '/orders/88/items', s: 'one order’s items', tone: 'dark' },
      ], edges: [{ a: 'u', b: 'o' }, { a: 'u', b: 'a' }, { a: 'o', b: 'i' }] },
      side: { head: 'Guidelines', items: ['Nest one level for “belongs to”.', 'Do not nest deeper than two levels.', 'Give important things a top-level path too: /orders/88.', 'Keep names lowercase with hyphens.'] },
    },
    {
      type: 'cards', title: 'Statelessness and what it buys you',
      cards: [
        { icon: 'LuKeyRound', head: 'Every request is complete', text: 'Auth token, ids and filters travel with each request.' },
        { icon: 'LuServer', head: 'Any server can answer', text: 'Add servers behind a load balancer with no shared memory.', tone: 'sky' },
        { icon: 'LuRotateCcw', head: 'Easy retries', text: 'A failed GET or PUT can simply be sent again.', tone: 'good' },
        { icon: 'LuDatabase', head: 'State lives in the database', text: 'Not in a variable on one server.', tone: 'warn' },
      ],
    },
    {
      type: 'lab', title: 'Practice: draft your project’s API', ref: 'L9 practice', time: '50 min',
      goal: 'Write the resource list for your semester project before any code.',
      steps: [
        'List the 3–5 main nouns of your project (for example users, events, bookings).',
        'For each, write the six method + path rows like the notes table.',
        'Mark which routes need a logged-in user.',
        'Write one example request and response body for each resource.',
      ],
      deliver: 'API resource list drafted: one page in your project repository (docs/api.md).',
      visual: { kind: 'terminal', title: 'docs/api.md', lines: ['GET    /events          200', 'POST   /events          201', 'GET    /events/:id      200 404', 'POST   /events/:id/bookings 201'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Best path to list a user’s orders:', options: ['GET /getOrders?user=12', 'GET /users/12/orders', 'POST /orders/list', 'GET /order/12'], answer: 1, why: 'Plural nouns and a nested “belongs to” path, read with GET.' },
        { q: 'A successful DELETE with nothing to return should send:', options: ['200 with {}', '201', '204', '404'], answer: 2, why: '204 No Content: done, and no body.' },
      ],
    },
  ],
  recap: [
    'A request is a method, a URL, headers and an optional body; a response is a status, headers and a body.',
    'Status codes: 2xx success, 4xx the client’s fault, 5xx the server’s fault.',
    'Node’s http module can serve JSON, but routing, bodies and errors are all manual.',
    'REST: nouns in the URL, actions in the method, ids in the path, filters in the query.',
    'Stateless requests let any server answer and make retries safe.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Inspect five requests with curl -i and the Network tab.', 'Trace one request in browser dev tools.'] },
    { level: 'Core', items: ['Raw server with three routes returning JSON.', 'API resource list drafted for your project.'] },
    { level: 'Stretch', items: ['Add a 404 handler to the raw server.', 'Write request and response examples for each resource.'] },
  ],
  next: {
    cards: [
      { icon: 'LuRoute', k: 'Next week', t: 'Express basics: routing, middleware, error handling and a CRUD mini-task.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'API resource list drafted in your project repository.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Keep your raw server: we will rebuild it in Express and compare.' },
    ],
  },
};
