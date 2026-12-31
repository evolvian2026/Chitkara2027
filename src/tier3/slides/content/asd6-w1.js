// Advanced System Design, week 1: Request lifecycle and scaling. Sessions 1–2.
module.exports = {
  weekTitle: 'Request lifecycle and scaling',
  outcomes: [
    { icon: 'LuRoute', t: 'Trace one web request from the address bar to the server and back: DNS, TCP, TLS and HTTP.' },
    { icon: 'LuTimer', t: 'Read a timing waterfall and say which hop is slow and what would make it faster.' },
    { icon: 'LuLayers', t: 'Compare HTTP/1.1, HTTP/2 and HTTP/3, and explain what CDNs and reverse proxies add.' },
    { icon: 'LuServer', t: 'Choose between vertical and horizontal scaling and explain why horizontal scaling needs stateless services.' },
    { icon: 'LuDatabaseZap', t: 'Move sessions out of server memory into Redis so any instance can serve any user.' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'This week', t: 'Request lifecycle and scaling', s: 'The journey of a request, HTTP versions, and stateless horizontal scaling.' },
    { icon: 'LuContainer', k: 'Week 2', t: 'Docker and load balancing', s: 'Twelve-factor apps, containers, balancing algorithms, health checks, TLS termination.' },
    { icon: 'LuDatabase', k: 'Weeks 3–4', t: 'Caching and databases', s: 'Cache strategies, SQL vs NoSQL, indexes, transactions and schemas.' },
    { icon: 'LuClipboardCheck', k: 'Week 7', t: 'ST1', s: 'ST1 syllabus (L1–20) is complete by week 7.' },
  ],
  body: [
    // ---------------- Session 1 ----------------
    { type: 'divider', n: 1, icon: 'LuRoute', topics: ['DNS resolution and caching', 'TCP and TLS 1.3 handshakes', 'HTTP/1.1, HTTP/2 and HTTP/3', 'CDNs and reverse proxies'] },
    {
      type: 'steps', title: 'What happens after you press Enter', tint: true,
      steps: [
        { head: 'DNS', text: 'Turn shop.example.com into an IP address, from a cache if possible.' },
        { head: 'TCP', text: 'Open a reliable connection with a three-way handshake.' },
        { head: 'TLS', text: 'Agree keys and check the certificate so traffic is encrypted.' },
        { head: 'HTTP', text: 'Send GET /, wait for the server, receive the response.' },
        { head: 'Render', text: 'Parse HTML, fetch CSS, JS and images (more requests), paint.' },
      ],
    },
    {
      type: 'diagram', title: 'The whole journey on one page',
      visual: { kind: 'seq', actors: ['Browser', 'DNS resolver', 'Web server'], msgs: [
        { a: 0, b: 1, t: 'Where is shop.example.com?' },
        { a: 1, b: 0, t: '203.0.113.10 (TTL 300 s)', dash: true },
        { a: 0, b: 2, t: 'TCP SYN' },
        { a: 2, b: 0, t: 'SYN-ACK', dash: true },
        { a: 0, b: 2, t: 'ACK + TLS ClientHello' },
        { a: 2, b: 0, t: 'ServerHello, certificate, Finished', dash: true },
        { a: 0, b: 2, t: 'GET / HTTP/2', tone: 'acc' },
        { a: 2, b: 0, t: '200 OK + HTML', dash: true, tone: 'good' },
      ] },
      side: { head: 'Count the round trips', items: ['DNS: 1 (zero if cached).', 'TCP: 1.', 'TLS 1.3: 1.', 'HTTP request: 1.', 'At 50 ms per round trip that is 200 ms before the first byte of HTML.'] },
    },
    {
      type: 'table', title: 'DNS: asking for an address, cache by cache',
      lead: 'Each step is asked only if the one before has no fresh answer. TTL says how long an answer may be cached.',
      head: ['Who is asked', 'What it knows', 'Typical time'],
      widths: [0.3, 0.46, 0.24],
      rows: [
        ['Browser cache', 'Names this browser looked up recently', '0 ms'],
        ['Operating system cache', 'Names any program on this machine looked up', '< 1 ms'],
        ['Recursive resolver (ISP, 8.8.8.8)', 'Shared cache for many users; does the hard work', '5–30 ms'],
        ['Root server', 'Who runs .com, .in, .org', 'part of a miss'],
        ['TLD server (.com)', 'Which name servers hold example.com', 'part of a miss'],
        ['Authoritative server', 'The actual record: A, AAAA, CNAME', '20–100 ms on a miss'],
      ],
      note: 'Lower TTLs let you move traffic faster but cause more lookups. 300 seconds is a common middle ground.',
    },
    {
      type: 'diagram', title: 'TCP opens the connection',
      visual: { kind: 'seq', actors: ['Client', 'Server'], msgs: [
        { a: 0, b: 1, t: 'SYN: I want to talk, my sequence starts at x' },
        { a: 1, b: 0, t: 'SYN-ACK: got x, mine starts at y', dash: true },
        { a: 0, b: 1, t: 'ACK: got y. Data can flow.' },
        { a: 0, b: 1, t: 'Data, numbered and acknowledged', tone: 'acc' },
      ] },
      side: { head: 'What TCP guarantees', items: ['Bytes arrive in order, without gaps.', 'Lost packets are re-sent automatically.', 'Cost: one round trip before any data, and a lost packet stalls everything behind it.'] },
    },
    {
      type: 'concept', title: 'TLS 1.3: encryption in one round trip',
      lead: 'TLS gives privacy, integrity and proof that you reached the real server.',
      bullets: [
        'The client sends supported ciphers and a key share in its first message.',
        'The server replies with its key share, its certificate and Finished: one round trip in total.',
        'The browser checks the certificate chain up to a trusted certificate authority.',
        'TLS 1.2 needed two round trips; resumed TLS 1.3 sessions can send data immediately.',
      ],
      visual: { kind: 'seq', actors: ['Browser', 'Server'], msgs: [
        { a: 0, b: 1, t: 'ClientHello + key share' },
        { a: 1, b: 0, t: 'ServerHello + key share', dash: true },
        { a: 1, b: 0, t: 'Certificate, Finished', dash: true },
        { a: 0, b: 1, t: 'Finished + GET /', tone: 'acc' },
      ] },
    },
    {
      type: 'table', title: 'Three versions of HTTP',
      head: ['', 'HTTP/1.1', 'HTTP/2', 'HTTP/3'],
      widths: [0.22, 0.26, 0.26, 0.26],
      rows: [
        ['Runs over', 'TCP', 'TCP', 'QUIC over UDP'],
        ['Requests per connection', 'One at a time', 'Many at once (multiplexed)', 'Many at once'],
        ['Head-of-line blocking', 'At HTTP level', 'At TCP level: one lost packet stalls all streams', 'Removed: streams are independent'],
        ['Handshake', 'TCP + TLS: 2 round trips', 'TCP + TLS: 2 round trips', 'Combined: 1 round trip'],
        ['Headers', 'Plain text, repeated', 'Compressed (HPACK)', 'Compressed (QPACK)'],
      ],
      note: 'Browsers negotiate the best version both sides support; your code still sees ordinary requests and responses.',
    },
    {
      type: 'diagram', title: 'Why multiplexing matters',
      visual: { kind: 'split', vertical: true, titles: ['HTTP/1.1: one request at a time per connection', 'HTTP/2: all requests share one connection'], tones: ['bad', 'good'], items: [
        { kind: 'gantt', bars: [
          { t: 'style.css', start: 0, dur: 60, tone: 'muted' }, { t: 'app.js', start: 60, dur: 80, tone: 'muted' }, { t: 'logo.png', start: 140, dur: 50, tone: 'muted' },
        ] },
        { kind: 'gantt', bars: [
          { t: 'style.css', start: 0, dur: 60 }, { t: 'app.js', start: 5, dur: 80 }, { t: 'logo.png', start: 10, dur: 50 },
        ] },
      ] },
      caption: 'Browsers worked around HTTP/1.1 by opening about six connections per site; HTTP/2 needs only one.',
    },
    {
      type: 'diagram', title: 'CDNs and reverse proxies sit in front of your app',
      visual: { kind: 'boxes', nodes: [
        { id: 'u', x: 0, y: 38, w: 14, h: 24, t: 'User', s: 'Chandigarh', icon: 'LuUser' },
        { id: 'cdn', x: 22, y: 34, w: 20, h: 32, t: 'CDN edge', s: 'Delhi: cached images, CSS, JS', tone: 'acc' },
        { id: 'rp', x: 50, y: 34, w: 20, h: 32, t: 'Reverse proxy', s: 'Nginx: TLS, routing, compression', tone: 'soft' },
        { id: 'a1', x: 80, y: 6, w: 20, h: 22, t: 'App server 1' },
        { id: 'a2', x: 80, y: 39, w: 20, h: 22, t: 'App server 2' },
        { id: 'a3', x: 80, y: 72, w: 20, h: 22, t: 'App server 3' },
      ], edges: [{ a: 'u', b: 'cdn' }, { a: 'cdn', b: 'rp', t: 'misses only' }, { a: 'rp', b: 'a1' }, { a: 'rp', b: 'a2' }, { a: 'rp', b: 'a3' }] },
      caption: 'The CDN answers static files near the user; the reverse proxy is the single front door to your servers.',
    },
    {
      type: 'diagram', title: 'Reading a timing waterfall',
      lead: 'Chrome DevTools shows these phases for every request. Find the longest bar first.',
      visual: { kind: 'gantt', bars: [
        { t: 'DNS lookup', start: 0, dur: 24, tone: 'sky' },
        { t: 'TCP connect', start: 24, dur: 38, tone: 'warn' },
        { t: 'TLS handshake', start: 62, dur: 41, tone: 'bad' },
        { t: 'Waiting (TTFB)', start: 103, dur: 180, tone: 'acc' },
        { t: 'Content download', start: 283, dur: 35, tone: 'good' },
      ] },
      notes: 'Illustrative numbers. A long TTFB points at the server or database; long DNS or TCP points at network distance, which a CDN can shorten.',
    },
    {
      type: 'mistakes', title: 'Misconceptions about requests',
      items: [
        { bad: '“HTTPS is slow, so skip it.”', fix: 'TLS 1.3 adds one round trip, often zero on resume, and HTTP/2 in browsers requires it.' },
        { bad: 'Blaming the network for a 2-second page.', fix: 'Check the waterfall: a long TTFB is the server, not the network.' },
        { bad: 'Changing a DNS record and expecting every user to see it at once.', fix: 'Old answers live until their TTL expires. Lower the TTL before a migration.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What does HTTP/3 change at the transport layer?', options: ['It uses TCP with bigger windows', 'It runs over QUIC on UDP', 'It removes encryption', 'It uses one connection per request'], answer: 1, why: 'HTTP/3 runs over QUIC, which avoids TCP head-of-line blocking and merges the handshakes.' },
      { q: 'A waterfall shows TTFB of 1.8 s and everything else under 50 ms. Where do you look?', options: ['DNS settings', 'The CDN', 'The server and its database', 'The user’s Wi-Fi'], answer: 2, why: 'Time to first byte is time spent waiting for the server to produce the response.' },
    ] },

    // ---------------- Session 2 ----------------
    { type: 'divider', n: 2, icon: 'LuServer', topics: ['Vertical vs horizontal scaling', 'Stateless services', 'Sessions in Redis or a database', 'Lab 1: trace a request'] },
    {
      type: 'compare', title: 'Two ways to handle more traffic', vs: true,
      cols: [
        { head: 'Vertical: a bigger machine', icon: 'LuArrowUpWideNarrow', tone: 'warn', items: ['Add CPU and RAM to one server', 'No code changes needed', 'Hits a hardware ceiling; cost rises steeply', 'One machine is one point of failure'] },
        { head: 'Horizontal: more machines', icon: 'LuServer', tone: 'good', items: ['Add identical servers behind a load balancer', 'Scales almost without limit; survives one failure', 'Needs stateless services', 'How large web systems grow'] },
      ],
      verdict: 'Start vertical for simplicity. Design for horizontal from day one so you can switch when you must.',
    },
    {
      type: 'diagram', title: 'The problem with state in server memory',
      visual: { kind: 'boxes', nodes: [
        { id: 'u', x: 0, y: 38, w: 14, h: 24, t: 'User', icon: 'LuUser' },
        { id: 'lb', x: 24, y: 36, w: 20, h: 28, t: 'Load balancer', tone: 'acc' },
        { id: 's1', x: 62, y: 4, w: 38, h: 24, t: 'Server 1', s: 'session in memory: logged in', tone: 'good' },
        { id: 's2', x: 62, y: 38, w: 38, h: 24, t: 'Server 2', s: 'no session: “please log in”', tone: 'bad' },
        { id: 's3', x: 62, y: 72, w: 38, h: 24, t: 'Server 3', s: 'no session' },
      ], edges: [{ a: 'u', b: 'lb' }, { a: 'lb', b: 's1', t: 'request 1' }, { a: 'lb', b: 's2', t: 'request 2' }, { a: 'lb', b: 's3', dash: true }] },
      caption: 'The second request lands on another server, which has never heard of this user.',
    },
    {
      type: 'diagram', title: 'Stateless servers, shared state',
      visual: { kind: 'boxes', nodes: [
        { id: 'lb', x: 0, y: 38, w: 20, h: 24, t: 'Load balancer', tone: 'acc' },
        { id: 's1', x: 36, y: 4, w: 24, h: 22, t: 'Server 1', s: 'no local state' },
        { id: 's2', x: 36, y: 39, w: 24, h: 22, t: 'Server 2', s: 'no local state' },
        { id: 's3', x: 36, y: 74, w: 24, h: 22, t: 'Server 3', s: 'no local state' },
        { id: 'r', x: 76, y: 14, w: 24, h: 28, t: 'Redis', s: 'sessions, TTL 30 min', tone: 'dark', shape: 'cyl' },
        { id: 'db', x: 76, y: 60, w: 24, h: 28, t: 'Database', s: 'users, orders', shape: 'cyl' },
      ], edges: [{ a: 'lb', b: 's1' }, { a: 'lb', b: 's2' }, { a: 'lb', b: 's3' }, { a: 's1', b: 'r' }, { a: 's2', b: 'r' }, { a: 's3', b: 'db' }] },
      side: { head: 'Now', items: ['Any server can handle any request.', 'Add or remove servers freely.', 'A crashed server loses nothing.', 'Redis answers a session lookup in about a millisecond.'] },
    },
    {
      type: 'code', title: 'Express sessions stored in Redis', lang: 'js', file: 'server.js',
      code: `import express from "express";
import session from "express-session";
import RedisStore from "connect-redis";   // v7 API
import { createClient } from "redis";

const redisClient = createClient({ url: process.env.REDIS_URL });
await redisClient.connect();

const app = express();
app.use(session({
  store: new RedisStore({ client: redisClient }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 30 * 60 * 1000 },
}));`,
      points: ['The browser keeps only a session ID in a cookie.', 'Session data lives in Redis, shared by every instance.', 'Secrets and URLs come from environment variables, never the code.', 'Check your installed connect-redis version: its import style changed in v8.'],
    },
    {
      type: 'cards', title: 'Checklist for a stateless service',
      cards: [
        { icon: 'LuKeyRound', head: 'Sessions outside', text: 'In Redis or the database, or in a signed token (JWT) the client sends back.' },
        { icon: 'LuUpload', head: 'Files outside', text: 'Uploads go to object storage such as S3, not the server’s disk.', tone: 'sky' },
        { icon: 'LuSettings', head: 'Config from env', text: 'Same image everywhere; settings come from environment variables.', tone: 'good' },
        { icon: 'LuShuffle', head: 'Any instance', text: 'Test it: kill one server mid-session and the user should not notice.', tone: 'warn' },
      ],
    },
    {
      type: 'code', title: 'Lab tools: curl -v and dig', lang: 'bash', file: 'terminal',
      code: `dig +noall +answer example.com
curl -v https://example.com -o /dev/null
curl -w "dns=%{time_namelookup} tcp=%{time_connect} \\
tls=%{time_appconnect} ttfb=%{time_starttransfer}\\n" \\
  -o /dev/null -s https://example.com`,
      output: ['example.com.   1800  IN  A  93.184.215.14', 'dns=0.012 tcp=0.041 tls=0.089 ttfb=0.214'],
      points: ['`dig` shows the record and its remaining TTL.', '`curl -v` prints the TLS version and every request and response header.', '`-w` prints cumulative timings: subtract to get each hop.'],
    },
    {
      type: 'mistakes', title: 'Scaling mistakes',
      items: [
        { bad: 'Turning on sticky sessions so in-memory sessions “work”.', fix: 'Stickiness overloads some servers and loses sessions on crash. Externalise state instead.' },
        { bad: 'Saving uploads to the local disk of one instance.', fix: 'Store them in object storage and keep only the URL.' },
        { bad: 'Adding servers when the database is the bottleneck.', fix: 'Measure first. More app servers cannot fix a slow query.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why must services be stateless to scale horizontally?', options: ['Stateless code runs faster', 'Any instance must be able to serve any request', 'Load balancers reject stateful apps', 'It reduces memory use'], answer: 1, why: 'The load balancer can send each request to a different instance, so no instance may hold data others need.' },
      { q: 'Where should session data go in a three-server deployment?', options: ['Each server’s memory', 'A shared store such as Redis', 'A local file on server 1', 'The load balancer'], answer: 1, why: 'A shared, fast store lets every server read the same session.' },
    ] },
    {
      type: 'lab', title: 'Lab 1: trace one request end to end', ref: 'Lab 1 · T3', time: '2 hours',
      goal: 'Measure every hop of a real request and explain where the time goes.',
      steps: [
        'Pick three sites. Use dig to record each A record and its TTL; repeat and note the cached TTL.',
        'Use curl -w to time DNS, TCP, TLS and TTFB for each site, three runs each.',
        'Open the DevTools Network tab, reload with cache disabled, and screenshot the waterfall.',
        'Draw the full path of one request with timings, and name its slowest hop.',
      ],
      deliver: 'A one-page report with the timing table, the waterfall and your diagram.',
      visual: { kind: 'terminal', title: 'Timing table', lines: ['site         dns   tcp   tls   ttfb', 'site-a.com   12    41    89    214', 'site-b.in    35    98   172    410', 'site-c.org    3    29    61    120', '', '# ms, median of 3 runs'] },
      notes: 'Numbers are illustrative; students fill in their own.',
    },
  ],
  recap: [
    'A request costs DNS, TCP, TLS and HTTP round trips before the first byte arrives.',
    'DNS answers are cached at many levels for their TTL.',
    'HTTP/2 multiplexes over one TCP connection; HTTP/3 moves to QUIC and removes TCP head-of-line blocking.',
    'CDNs serve static files near users; reverse proxies are the front door to your servers.',
    'Horizontal scaling needs stateless services: sessions in Redis, files in object storage, config in env.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Draw the request journey from memory with the number of round trips.', 'Run dig on five domains and compare TTLs.'] },
    { level: 'Core', items: ['Use curl -w on a site over Wi-Fi and over mobile data; explain the difference.', 'List what in your last web project keeps state in memory.'] },
    { level: 'Stretch', items: ['Run an Express app with sessions in Redis; restart the app and show the session survives.', 'Check which HTTP version three popular sites serve.'] },
  ],
  next: {
    cards: [
      { icon: 'LuContainer', k: 'Next week', t: 'Twelve-factor apps and Docker, load-balancing algorithms, L4 vs L7, health checks and SSL termination.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 1 report submitted; lab 2 runs three Docker replicas behind a load balancer.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Install Docker Desktop (or Docker Engine on Linux) and run `docker run hello-world`.' },
    ],
  },
};
