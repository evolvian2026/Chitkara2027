// Advanced System Design, week 2: Docker and load balancing. Sessions 3–4.
module.exports = {
  weekTitle: 'Docker and load balancing',
  outcomes: [
    { icon: 'LuListChecks', t: 'Apply the twelve-factor rules that matter most for scaling: config, statelessness, disposability and logs.' },
    { icon: 'LuContainer', t: 'Write a Dockerfile for an Express app, build an image and run containers from it.' },
    { icon: 'LuShuffle', t: 'Choose between round robin, weighted, least connections and IP hash, and explain L4 vs L7 balancing.' },
    { icon: 'LuHeartPulse', t: 'Configure active and passive health checks, and explain the cost of sticky sessions.' },
    { icon: 'LuLock', t: 'Explain SSL termination at the load balancer and run three replicas behind Nginx with Docker Compose.' },
  ],
  roadmap: [
    { icon: 'LuRoute', k: 'Week 1', t: 'Request lifecycle and scaling', s: 'DNS, TCP, TLS, HTTP versions, stateless horizontal scaling.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Docker and load balancing', s: 'Twelve-factor apps, containers, balancing algorithms, health checks, TLS.' },
    { icon: 'LuDatabase', k: 'Week 3', t: 'Caching and databases', s: 'Cache strategies and failure modes, SQL vs NoSQL, indexes.' },
    { icon: 'LuClipboardCheck', k: 'Week 7', t: 'ST1', s: 'ST1 syllabus (L1–20) is complete by week 7.' },
  ],
  body: [
    // ---------------- Session 3 ----------------
    { type: 'divider', n: 3, icon: 'LuContainer', topics: ['Twelve-factor basics', 'Docker images and containers', 'Load-balancing algorithms', 'L4 vs L7 load balancers'] },
    {
      type: 'table', title: 'Twelve-factor rules that make scaling possible',
      lead: 'The twelve-factor method is a checklist for apps that run as many identical copies. These six matter most here.',
      head: ['Factor', 'Rule', 'Why it helps'],
      widths: [0.2, 0.4, 0.4],
      rows: [
        ['Config', 'Settings come from environment variables', 'One image runs in dev, test and production'],
        ['Dependencies', 'Declared in package.json and locked', 'Every copy is built the same way'],
        ['Backing services', 'Databases and caches are attached by URL', 'Swap a local Redis for a managed one'],
        ['Processes', 'Stateless; nothing kept in memory between requests', 'Any copy can serve any request'],
        ['Disposability', 'Start fast, shut down cleanly on SIGTERM', 'Copies can be added or removed any time'],
        ['Logs', 'Write to stdout as a stream', 'The platform collects logs from every copy'],
      ],
    },
    {
      type: 'keyidea', title: 'Cattle, not pets', icon: 'LuCopy',
      statement: 'A server you name, patch by hand and fear to restart is a pet. Scalable systems run cattle: identical, replaceable copies.',
      sub: 'Containers make this practical: build the image once, run as many copies as the load needs, and replace any that fail.',
    },
    {
      type: 'compare', title: 'Virtual machines and containers', vs: true,
      cols: [
        { head: 'Virtual machine', icon: 'LuMonitor', tone: 'sky', items: ['Full guest operating system per VM', 'Gigabytes in size; boots in minutes', 'Strong isolation through a hypervisor', 'Good for running different operating systems'] },
        { head: 'Container', icon: 'LuContainer', tone: 'acc', items: ['Shares the host kernel; packages only the app', 'Megabytes in size; starts in about a second', 'Isolated with namespaces and cgroups', 'Good for many copies of one service'] },
      ],
      verdict: 'In practice containers usually run inside VMs: the VM is the machine, containers are the apps.',
    },
    {
      type: 'diagram', title: 'An image is a stack of read-only layers',
      visual: { kind: 'layers', items: [
        { t: 'Container layer', s: 'writable; thrown away when the container is removed', tone: 'acc' },
        { t: 'CMD ["node", "server.js"]', s: 'how to start the app' },
        { t: 'COPY . .', s: 'your source code: changes often' },
        { t: 'RUN npm ci', s: 'dependencies: cached until package files change' },
        { t: 'FROM node:20-alpine', s: 'base image with Node.js', tone: 'dark' },
      ] },
      side: { head: 'Layer caching', items: ['Docker reuses a layer if nothing above it changed.', 'Copy package files and install before copying code.', 'Then editing code rebuilds only the last layers: seconds, not minutes.'] },
    },
    {
      type: 'code', title: 'A Dockerfile for the Express app', lang: 'docker', file: 'Dockerfile',
      code: `FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .
ENV PORT=3000
EXPOSE 3000
USER node
CMD ["node", "server.js"]`,
      points: ['Small base image: alpine keeps it around 150 MB.', '`npm ci` installs exactly what the lock file says.', '`USER node` avoids running as root inside the container.', 'Add node_modules to .dockerignore so it is never copied.'],
    },
    {
      type: 'code', title: 'Build, run and inspect', lang: 'bash', file: 'terminal',
      code: `docker build -t shop-api:1.0 .
docker run -d --name api1 -p 3001:3000 \\
  -e REDIS_URL=redis://host.docker.internal:6379 shop-api:1.0
docker ps                      # running containers
docker logs -f api1            # follow stdout
docker exec -it api1 sh        # shell inside
docker stop api1 && docker rm api1`,
      points: ['`-p 3001:3000` maps host port 3001 to container port 3000.', '`-e` passes config as environment variables: factor III.', 'Logs are just stdout: factor XI.', 'A stopped container can be removed and recreated at any time.'],
    },
    {
      type: 'cards', title: 'Four load-balancing algorithms',
      cards: [
        { icon: 'LuRefreshCw', head: 'Round robin', text: 'Each server in turn: 1, 2, 3, 1, 2, 3. Simple and fair when servers and requests are alike.' },
        { icon: 'LuScale', head: 'Weighted', text: 'Bigger servers get more turns, e.g. weights 3 : 1 : 1.', tone: 'sky' },
        { icon: 'LuActivity', head: 'Least connections', text: 'Send to the server with the fewest open requests. Best when request times vary.', tone: 'good' },
        { icon: 'LuFingerprint', head: 'IP hash', text: 'Hash the client IP to pick a server, so a client keeps landing on the same one.', tone: 'warn' },
      ],
    },
    {
      type: 'table', title: 'Pick an algorithm for the situation',
      head: ['Situation', 'Choose', 'Reason'],
      widths: [0.4, 0.22, 0.38],
      rows: [
        ['Identical servers, short similar requests', 'Round robin', 'Even spread with no state to track'],
        ['One new 8-core server and two old 2-core ones', 'Weighted', 'Give capacity-matched shares'],
        ['Mix of 20 ms reads and 5 s report exports', 'Least connections', 'Avoids piling long jobs on one server'],
        ['Legacy app keeps sessions in memory', 'IP hash', 'Keeps a client on one server, until you fix the app'],
      ],
    },
    {
      type: 'compare', title: 'Layer 4 or layer 7 load balancing?', vs: true,
      cols: [
        { head: 'L4 (transport)', icon: 'LuNetwork', tone: 'sky', items: ['Sees IP addresses and ports only', 'Forwards TCP or UDP connections', 'Very fast; cannot read HTTP', 'Examples: AWS NLB, HAProxy in TCP mode'] },
        { head: 'L7 (application)', icon: 'LuGlobe', tone: 'acc', items: ['Reads HTTP: path, headers, cookies', 'Route /api and /images to different pools', 'Can terminate TLS, compress, add headers', 'Examples: Nginx, AWS ALB, Envoy'] },
      ],
      verdict: 'Most web apps use L7 for its routing; L4 suits raw TCP services and extreme throughput.',
    },
    { type: 'quiz', questions: [
      { q: 'Requests take anywhere from 10 ms to 10 s. Which algorithm spreads load best?', options: ['Round robin', 'IP hash', 'Least connections', 'Random'], answer: 2, why: 'It accounts for how busy each server is, so long requests do not pile up.' },
      { q: 'Why copy package.json and run npm ci before COPY . . in a Dockerfile?', options: ['It is required syntax', 'So the dependency layer stays cached when only code changes', 'To make the image smaller', 'To run as a non-root user'], answer: 1, why: 'Docker reuses the npm ci layer until package files change.' },
    ] },

    // ---------------- Session 4 ----------------
    { type: 'divider', n: 4, icon: 'LuHeartPulse', topics: ['Active and passive health checks', 'Sticky sessions and their cost', 'SSL termination', 'Lab 2: three replicas with Compose'] },
    {
      type: 'compare', title: 'Two ways to know a server is unhealthy', vs: false,
      cols: [
        { head: 'Active checks', icon: 'LuStethoscope', tone: 'good', items: ['The balancer calls GET /healthz every few seconds', 'Mark down after 3 failures, up after 2 successes', 'Finds a dead server before users hit it', 'Costs a little extra traffic'] },
        { head: 'Passive checks', icon: 'LuEye', tone: 'sky', items: ['Watch real traffic for errors and timeouts', 'Mark down after, say, 3 failures in 30 s', 'No extra requests', 'Some users see the first failures'] },
      ],
      verdict: 'Use both: active checks catch dead servers early, passive checks catch servers that respond but fail.',
    },
    {
      type: 'code', title: 'A health endpoint and an Nginx upstream', lang: 'js', file: 'server.js + nginx.conf',
      code: `// server.js
app.get("/healthz", async (req, res) => {
  try { await redis.ping(); res.status(200).send("ok"); }
  catch { res.status(503).send("redis down"); }
});

# nginx.conf
upstream api {
  least_conn;
  server api1:3000 max_fails=3 fail_timeout=30s;
  server api2:3000 max_fails=3 fail_timeout=30s;
  server api3:3000 max_fails=3 fail_timeout=30s;
}
server {
  listen 80;
  location / { proxy_pass http://api; }
}`,
      points: ['/healthz checks what the app needs, such as Redis, not just that Node is alive.', 'Open-source Nginx does passive checks with max_fails and fail_timeout.', 'Active checks need HAProxy, Nginx Plus or a cloud balancer.'],
    },
    {
      type: 'diagram', title: 'Sticky sessions: convenient, with a cost',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 6, w: 16, h: 22, t: 'Users A–F', icon: 'LuUsers' },
        { id: 'b', x: 0, y: 72, w: 16, h: 22, t: 'Users G, H', icon: 'LuUser' },
        { id: 'lb', x: 30, y: 36, w: 20, h: 28, t: 'Load balancer', s: 'cookie: server=1', tone: 'acc' },
        { id: 's1', x: 66, y: 4, w: 34, h: 26, t: 'Server 1', s: '80% of traffic', tone: 'bad' },
        { id: 's2', x: 66, y: 38, w: 34, h: 24, t: 'Server 2', s: '15%' },
        { id: 's3', x: 66, y: 70, w: 34, h: 24, t: 'Server 3', s: '5%' },
      ], edges: [{ a: 'a', b: 'lb' }, { a: 'b', b: 'lb' }, { a: 'lb', b: 's1', tone: 'bad' }, { a: 'lb', b: 's2' }, { a: 'lb', b: 's3' }] },
      side: { head: 'The cost', items: ['Load becomes uneven: heavy users stay put.', 'If server 1 crashes, its users lose their sessions.', 'Draining a server for deployment takes as long as its longest session.', 'The fix is the week 1 fix: keep sessions in Redis.'] },
    },
    {
      type: 'diagram', title: 'SSL termination at the load balancer',
      visual: { kind: 'boxes', nodes: [
        { id: 'u', x: 0, y: 36, w: 16, h: 28, t: 'Browser', icon: 'LuGlobe' },
        { id: 'lb', x: 30, y: 30, w: 24, h: 40, t: 'Load balancer', s: 'holds the certificate; decrypts', tone: 'acc', icon: 'LuLock' },
        { id: 's1', x: 74, y: 4, w: 26, h: 24, t: 'App 1' },
        { id: 's2', x: 74, y: 38, w: 26, h: 24, t: 'App 2' },
        { id: 's3', x: 74, y: 72, w: 26, h: 24, t: 'App 3' },
      ], edges: [{ a: 'u', b: 'lb', t: 'HTTPS', tone: 'good' }, { a: 'lb', b: 's1', t: 'HTTP' }, { a: 'lb', b: 's2', t: 'HTTP' }, { a: 'lb', b: 's3', t: 'HTTP' }] },
      side: { head: 'Why terminate here', items: ['One place to install and renew certificates.', 'App servers skip the encryption work.', 'The balancer can read HTTP to route and add headers.', 'Traffic inside the private network is plain HTTP.'] },
    },
    {
      type: 'table', title: 'Three ways to handle TLS behind a balancer',
      head: ['Mode', 'Balancer to app', 'When to use'],
      widths: [0.22, 0.3, 0.48],
      rows: [
        ['Termination', 'Plain HTTP', 'Trusted private network; the common default'],
        ['Re-encryption', 'New HTTPS connection', 'Compliance needs encryption everywhere (payments, health data)'],
        ['Pass-through (L4)', 'Original encrypted stream', 'The app must hold the certificate; no L7 routing possible'],
      ],
      note: 'With termination, pass the client’s details on in X-Forwarded-For and X-Forwarded-Proto headers.',
    },
    {
      type: 'code', title: 'Three replicas and Nginx with Docker Compose', lang: 'yaml', file: 'compose.yaml',
      code: `services:
  redis:
    image: redis:7-alpine
  api1: &api
    build: .
    environment:
      REDIS_URL: redis://redis:6379
    depends_on: [redis]
  api2: *api
  api3: *api
  nginx:
    image: nginx:alpine
    ports: ["8080:80"]
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on: [api1, api2, api3]`,
      points: ['`&api` defines the service once; `*api` reuses it for the other replicas.', 'Services reach each other by name: redis, api1, api2.', '`docker compose up -d --build`, then `docker compose stop api2` to test failover.'],
    },
    {
      type: 'mistakes', title: 'Load-balancing mistakes',
      items: [
        { bad: 'A health check that only returns 200 from Express.', fix: 'Check real dependencies (database, Redis) so a broken server is taken out.' },
        { bad: 'Turning on sticky sessions to hide in-memory state.', fix: 'Move the state to Redis; keep servers interchangeable.' },
        { bad: 'Apps see every request coming from the balancer’s IP.', fix: 'Read X-Forwarded-For; in Express set `app.set("trust proxy", 1)`.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What is SSL termination?', options: ['Disabling HTTPS', 'Decrypting TLS at the load balancer and forwarding plain HTTP inside', 'Renewing certificates automatically', 'Blocking old TLS versions'], answer: 1, why: 'The balancer holds the certificate, decrypts, and talks HTTP to the app servers.' },
      { q: 'Server 2 of three is stopped during the lab. What should users see with health checks on?', options: ['One in three requests fail forever', 'No errors after the balancer marks server 2 down', 'All requests fail', 'Sessions move to server 2'], answer: 1, why: 'After a few failures the balancer stops sending traffic to server 2.' },
    ] },
    {
      type: 'lab', title: 'Lab 2: Dockerise and replicate', ref: 'Lab 2 · T6', time: '2 hours',
      goal: 'Run three replicas of the week 1 Express app behind Nginx and survive one failing.',
      steps: [
        'Write a Dockerfile and .dockerignore; build the image and run one container.',
        'Write compose.yaml with Redis, three API replicas and Nginx.',
        'Send 100 requests and count which replica answered each (return the hostname).',
        'Stop one replica mid-test, then start it again; record what users saw.',
      ],
      deliver: 'Dockerfile, compose.yaml, nginx.conf and a short failover report.',
      visual: { kind: 'terminal', title: 'Who answered?', lines: ['$ for i in $(seq 100); do', '    curl -s localhost:8080/whoami', '  done | sort | uniq -c', '  34 api1', '  33 api2', '  33 api3'] },
    },
  ],
  recap: [
    'Twelve-factor apps take config from env, keep no state, start fast and log to stdout.',
    'An image is cached layers built from a Dockerfile; containers are disposable copies of it.',
    'Round robin for equal servers, weighted for unequal ones, least connections for uneven requests.',
    'L7 balancers read HTTP and can route and terminate TLS; L4 balancers forward connections.',
    'Health checks remove broken servers; sticky sessions trade even load for convenience.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Run docker history on your image and explain each layer.', 'Match four scenarios to a balancing algorithm.'] },
    { level: 'Core', items: ['Switch Nginx from least_conn to round robin and compare under load.', 'Make /healthz fail when Redis is down and watch Nginx react.'] },
    { level: 'Stretch', items: ['Replace Nginx with HAProxy and enable active health checks.', 'Add TLS termination in Nginx with a self-signed certificate.'] },
  ],
  next: {
    cards: [
      { icon: 'LuDatabase', k: 'Next week', t: 'Caching layers and strategies, stampede and other cache failures, HTTP cache headers, SQL vs NoSQL and indexing.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 2 signed off; lab 3 compares balancing algorithms under k6 load with a failover drill.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Install k6 and run its example script against localhost:8080.' },
    ],
  },
};
