// Full Stack Engineering, week 14: Docker basics, Docker Compose, microservices basics, Labs 13–14. Sessions 38–40.
const B = (id, x, y, w, h, t, tone) => ({ id, x, y, w, h, t, tone: tone || 'soft' });

module.exports = {
  weekTitle: 'Docker, Compose and microservices',
  outcomes: [
    { icon: 'LuContainer', t: 'Explain images, containers and registries, and run the API in a container.' },
    { icon: 'LuLayers', t: 'Write a small, cache-friendly Dockerfile for a Node app with a .dockerignore.' },
    { icon: 'LuBoxes', t: 'Run the app, MongoDB, Redis and a worker together with Docker Compose.' },
    { icon: 'LuNetwork', t: 'Compare a monolith with microservices, and route requests through an API gateway.' },
    { icon: 'LuFlaskConical', t: 'Finish Lab 13 (queue and logs) and Lab 14 (Dockerfiles and Compose for the app).' },
  ],
  roadmap: [
    { icon: 'LuZap', k: 'Week 13', t: 'Caching, jobs and logs', s: 'Redis, BullMQ, Winston, Morgan.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Docker and services', s: 'Dockerfile, Compose, microservices.' },
    { icon: 'LuRocket', k: 'Week 15', t: 'CI/CD and the cloud', s: 'GitHub Actions, deployment I and II.' },
    { icon: 'LuFlaskConical', k: 'Labs 13–14', t: 'Queue, logs, containers', s: 'BullMQ, Winston, Docker Compose.' },
  ],
  body: [
    // ---------------- Session 38 ----------------
    { type: 'divider', n: 38, icon: 'LuContainer', topics: ['Why containers', 'Images and containers', 'A Dockerfile for the API', 'Layers, caching and .dockerignore', 'Lab 13: e-mail through a queue'] },
    {
      type: 'keyidea', icon: 'LuContainer',
      statement: 'A container packs your app with exactly the runtime, libraries and files it needs, and runs it isolated from everything else on the machine. The same image runs the same way on your laptop, a teammate’s laptop and the cloud server, so “it works on my machine” stops being an excuse.',
      sub: 'Answer to last week’s question: describe each piece once as a container, then start all four with one command. That is this week.',
    },
    {
      type: 'compare', title: 'Virtual machine or container?', vs: true,
      cols: [
        { head: 'Virtual machine', icon: 'LuServer', tone: 'warn', items: ['Full guest operating system', 'Gigabytes, boots in minutes', 'Strong isolation', 'A few per laptop'] },
        { head: 'Container', icon: 'LuContainer', tone: 'good', items: ['Shares the host kernel', 'Megabytes, starts in seconds', 'Process-level isolation', 'Dozens per laptop'] },
      ],
      verdict: 'Containers are light enough to run every part of the app separately, which is exactly what development and deployment need.',
    },
    {
      type: 'table', title: 'Docker vocabulary',
      head: ['Term', 'What it is', 'Like…'],
      widths: [0.18, 0.5, 0.32],
      rows: [
        ['Image', 'A read-only template: OS files, Node, your code', 'A class'],
        ['Container', 'A running (or stopped) instance of an image', 'An object'],
        ['Dockerfile', 'The recipe that builds an image, step by step', 'Source code'],
        ['Registry', 'Where images are stored and pulled from', 'npm for images'],
        ['Volume', 'Storage that outlives the container', 'An external disk'],
      ],
      note: 'Containers are disposable: delete one and start a new one from the same image. Data you care about goes in a volume.',
    },
    {
      type: 'diagram', title: 'Your first containers',
      visual: { kind: 'terminal', title: 'terminal', lines: ['$ docker run -d -p 6379:6379 \\', '    --name cache redis:7', '$ docker ps', 'cache  redis:7  Up 5s  6379', '$ docker logs cache', 'Ready to accept connections'] },
      side: { head: 'What each part does', items: ['-d: run in the background.', '-p host:container: open a port.', '--name: a name instead of an ID.', 'Pulled from Docker Hub on first use.'] },
    },
    {
      type: 'table', title: 'Commands you will use every day',
      head: ['Command', 'What it does'],
      widths: [0.42, 0.58],
      rows: [
        ['docker build -t taskapp-api .', 'Build an image from the Dockerfile here'],
        ['docker run -p 4000:4000 taskapp-api', 'Start a container from the image'],
        ['docker ps / docker ps -a', 'List running / all containers'],
        ['docker logs -f <name>', 'Follow a container’s output'],
        ['docker exec -it <name> sh', 'Open a shell inside a running container'],
        ['docker stop <name> && docker rm <name>', 'Stop and delete a container'],
      ],
      note: 'docker images lists images; docker system df shows how much disk Docker is using.',
    },
    {
      type: 'code', title: 'A first Dockerfile for the API', lang: 'docker', file: 'Dockerfile (first try)',
      code: `FROM node:20
WORKDIR /app
COPY . .
RUN npm install
EXPOSE 4000
CMD ["node", "src/server.js"]`,
      points: ['It works, but it is slow to rebuild.', 'Any code change reinstalls packages.', 'It copies node_modules and .env too.'],
    },
    {
      type: 'diagram', title: 'Each instruction is a cached layer',
      visual: { kind: 'boxes', nodes: [
        B('l1', 0, 0, 62, 13, 'FROM node:20-alpine', 'dark'),
        B('l2', 0, 17, 62, 13, 'WORKDIR /app', 'dark'),
        B('l3', 0, 34, 62, 13, 'COPY package*.json ./', 'acc'),
        B('l4', 0, 51, 62, 13, 'RUN npm ci --omit=dev', 'acc'),
        B('l5', 0, 68, 62, 13, 'COPY src ./src', 'warn'),
        B('l6', 0, 85, 62, 13, 'CMD ["node", "src/server.js"]', 'warn'),
        B('c1', 70, 0, 30, 64, 'Steps 1–4: cached', 'good'),
        B('c2', 70, 68, 30, 30, 'Steps 5–6: rebuilt', 'bad'),
      ], edges: [] },
      side: { head: 'After you edit a .js file', items: ['Layers above the change are reused.', 'npm ci is skipped: seconds, not minutes.', 'Copy package files before the code.', 'Change package.json: deps rebuild.'] },
    },
    {
      type: 'code', title: 'A better Dockerfile', lang: 'docker', file: 'api/Dockerfile',
      code: `FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

# 1. dependencies: only rebuilt when package files change
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# 2. source code: changes often, so it comes last
COPY src ./src

# 3. do not run as root
USER node
EXPOSE 4000
HEALTHCHECK CMD wget -qO- http://localhost:4000/health || exit 1
CMD ["node", "src/server.js"]`,
      points: ['alpine: a much smaller base.', 'npm ci: exact lockfile versions.', 'USER node limits damage if hacked.'],
    },
    {
      type: 'code', title: 'Keep junk out with .dockerignore', lang: 'bash', file: 'api/.dockerignore',
      code: `node_modules
npm-debug.log
.env
.env.*
.git
coverage
tests
Dockerfile
docker-compose*.yml
*.md`,
      points: ['node_modules is rebuilt inside.', 'Secrets never enter the image.', 'Smaller context: faster builds.'],
    },
    {
      type: 'stat', title: 'The base image decides most of the size',
      lead: 'Approximate size of the same API image with different bases:',
      stats: [
        { value: '~1.1 GB', label: 'node:20 (full Debian)' },
        { value: '~250 MB', label: 'node:20-slim' },
        { value: '~150 MB', label: 'node:20-alpine' },
      ],
    },
    {
      type: 'code', title: 'Multi-stage build for the React client', lang: 'docker', file: 'client/Dockerfile',
      code: `# stage 1: build the static files with Node
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=/api
RUN npm run build                 # creates /app/dist

# stage 2: serve them with nginx; Node is left behind
FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80`,
      points: ['Only stage 2 ships.', 'The final image is ~50 MB.', 'nginx.conf proxies /api to the API.'],
    },
    {
      type: 'mistakes', title: 'Dockerfile mistakes',
      items: [
        { bad: 'COPY . . before npm install.', fix: 'Every code edit reinstalls all packages. Copy package files first.' },
        { bad: 'Baking .env with real secrets into the image.', fix: 'Anyone who pulls the image can read them. Pass env at run time.' },
        { bad: 'Saving uploads inside the container’s file system.', fix: 'They vanish when the container is replaced. Use a volume or S3.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'You change one line in src/routes/tasks.js. Which step reruns?', options: ['FROM', 'npm ci', 'COPY src and later steps', 'Every step'], answer: 2, why: 'Layers before the changed one stay cached.' },
      { q: 'What is the difference between an image and a container?', options: ['None', 'An image is a template; a container is a running instance', 'Containers are larger', 'Images need a VM'], answer: 1, why: 'Like a class and its objects.' },
    ] },
    {
      type: 'keyidea', icon: 'LuListTodo',
      statement: 'Lab 13 continues: the “task assigned” e-mail and the weekly report must not slow the request. The API only adds a job to a BullMQ queue and replies at once; a separate worker process sends the mail, with retries. In Docker, the worker is the same image started with a different command.',
      sub: 'One image, two containers: node src/server.js for the API, node src/worker.js for the worker.',
    },
    {
      type: 'code', title: 'Lab 13: the API adds the job', lang: 'js', file: 'src/routes/tasks.js',
      code: `import { Queue } from "bullmq";
import { redisConnection } from "../redis.js";

const connection = redisConnection;
const emailQueue = new Queue("email", { connection });

router.patch("/:id/assign", auth, async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id,
      { assignee: req.body.userId }, { new: true });

    await emailQueue.add("task-assigned",
      { taskId: task.id, userId: req.body.userId },
      { attempts: 5,
        backoff: { type: "exponential", delay: 2000 },
        jobId: \`assign:\${task.id}:\${req.body.userId}\` });

    res.json(task);                  // reply without waiting
  } catch (err) { next(err); }
});`,
      points: ['jobId stops duplicate e-mails.', 'Five tries with back-off.', 'The reply comes in milliseconds.'],
    },
    {
      type: 'code', title: 'Lab 13: the worker sends it', lang: 'js', file: 'src/worker.js',
      code: `import { Worker } from "bullmq";
import { redisConnection } from "./redis.js";
import { sendMail } from "./mailer.js";
import { logger } from "./logger.js";

const worker = new Worker("email", async (job) => {
  const { taskId, userId } = job.data;
  const [task, user] = await Promise.all([
    Task.findById(taskId), User.findById(userId)]);
  if (!task || !user) return "skipped";      // nothing to send
  await sendMail(user.email, "New task", task.title);
  return "sent";
}, { connection: redisConnection, concurrency: 5 });

worker.on("failed", (job, err) =>
  logger.warn("email job failed",
    { id: job.id, err: err.message }));

process.on("SIGTERM", async () => { await worker.close(); });`,
      codeW: 8.4,
      points: ['Separate process, same code base.', 'SIGTERM: finish jobs, then stop.', 'Log the job ID, not the address.'],
    },
    {
      type: 'lab', title: 'Lab 13: e-mail and reports through a queue', ref: 'T39 (moved) · Lab 13', time: '2 hours',
      goal: 'Move the “task assigned” e-mail and the weekly report off the request path into BullMQ jobs handled by a separate worker, with retries and no duplicates.',
      steps: [
        'Write the API Dockerfile and .dockerignore.',
        'Queue the e-mail job from the assign route.',
        'Write worker.js; run it as its own process.',
        'Kill the mail server: watch retries, then success.',
      ],
      deliver: 'Branch with the Dockerfile, queue, worker and a short note on the retry test; trainer sign-off.',
      visual: { kind: 'terminal', title: 'worker', lines: ['info  worker ready  queue=email', 'info  job 41 task-assigned', 'warn  job 41 failed  ECONNREFUSED', 'info  job 41 retry 2 in 4s', 'info  job 41 sent'] },
    },

    // ---------------- Session 39 ----------------
    { type: 'divider', n: 39, icon: 'LuBoxes', topics: ['Why Compose', 'Services, networks and volumes', 'Environment files', 'Health checks and start order', 'Lab 13: structured logging in containers'] },
    {
      type: 'keyidea', icon: 'LuBoxes',
      statement: 'Docker Compose describes a whole multi-container app in one YAML file: which images to run, their settings, how they talk and where their data lives. A new teammate clones the repo and runs docker compose up; the API, worker, MongoDB and Redis all start together, wired correctly.',
      sub: 'The file is part of the repository, so the set-up is reviewed and versioned like the code.',
    },
    {
      type: 'diagram', title: 'The task app as five services',
      visual: { kind: 'boxes', nodes: [
        B('web', 0, 38, 18, 22, 'web (nginx)', 'acc'),
        B('api', 30, 10, 18, 22, 'api', 'acc'),
        B('wrk', 30, 66, 18, 22, 'worker', 'acc'),
        B('mongo', 62, 10, 18, 22, 'mongo'),
        B('redis', 62, 66, 18, 22, 'redis'),
        B('vol', 86, 10, 14, 22, 'volume', 'ghost'),
      ], edges: [
        { a: 'web', b: 'api', t: '/api' },
        { a: 'api', b: 'mongo' },
        { a: 'api', b: 'redis' },
        { a: 'wrk', b: 'redis' },
        { a: 'wrk', b: 'mongo' },
        { a: 'mongo', b: 'vol', dash: true, noHead: true },
      ] },
      side: { head: 'One network, one command', items: ['Only web is published (port 8080).', 'Services find each other by name.', 'mongo keeps data in a volume.', 'api and worker share one image.'] },
    },
    {
      type: 'code', title: 'docker-compose.yml', lang: 'yaml', file: 'docker-compose.yml',
      code: `services:
  web:
    build: ./client
    ports: ["8080:80"]
    depends_on: [api]
  api:
    build: ./api
    env_file: .env
    environment:
      MONGO_URL: mongodb://mongo:27017/taskapp
      REDIS_URL: redis://redis:6379
    depends_on: [mongo, redis]
  worker:
    build: ./api
    command: ["node", "src/worker.js"]
    env_file: .env
  mongo:
    image: mongo:7
    volumes: [mongo-data:/data/db]
  redis: { image: redis:7-alpine }
volumes: { mongo-data: {} }`,
      codeW: 8.4,
      points: ['Host names: mongo, redis.', 'Same build, different command.', 'Named volume keeps the data.'],
    },
    {
      type: 'table', title: 'The Compose keys that matter',
      head: ['Key', 'Meaning'],
      widths: [0.22, 0.78],
      rows: [
        ['build / image', 'Build from a Dockerfile, or pull a ready image'],
        ['ports', 'host:container: publish a port to your machine (only what users need)'],
        ['environment / env_file', 'Settings and secrets, given at run time, not baked into the image'],
        ['volumes', 'Named volumes for data; bind mounts to share code in development'],
        ['depends_on', 'Start order; with a health check, wait until the service is ready'],
        ['command', 'Override the image’s CMD, e.g. to run the worker'],
      ],
      note: 'Every service joins a default network automatically; the service name is its host name.',
    },
    {
      type: 'keyidea', icon: 'LuNetwork',
      statement: 'Inside the Compose network, localhost means “this container”, not your laptop. The API reaches MongoDB at mongo:27017 because Compose runs a small DNS server that turns each service name into that container’s address. From your laptop you only reach what is published with ports.',
      sub: 'The commonest first error: MONGO_URL=mongodb://localhost:27017 inside the api container, and ECONNREFUSED in the logs.',
    },
    {
      type: 'compare', title: 'Named volume or bind mount?', vs: true,
      cols: [
        { head: 'Named volume', icon: 'LuDatabase', tone: 'acc', items: ['Managed by Docker', 'mongo-data:/data/db', 'For databases and uploads', 'Survives docker compose down'] },
        { head: 'Bind mount', icon: 'LuFolderSync', tone: 'good', items: ['A folder from your laptop', './api/src:/app/src', 'For live code reload in development', 'Never in production'] },
      ],
      verdict: 'Data goes in named volumes; source code goes in bind mounts during development only. down -v deletes volumes: careful.',
    },
    {
      type: 'code', title: 'Environment files and config', lang: 'js', file: 'api/src/config.js',
      code: `// .env (never committed; .env.example is)
// JWT_SECRET=change-me
// SMTP_URL=smtp://mailhog:1025
// LOG_LEVEL=info

const required = ["MONGO_URL", "REDIS_URL", "JWT_SECRET"];
for (const key of required) {
  if (!process.env[key]) {
    console.error(\`Missing env var \${key}\`);
    process.exit(1);                 // fail fast at start-up
  }
}

export const config = {
  mongoUrl: process.env.MONGO_URL,
  redisUrl: process.env.REDIS_URL,
  jwtSecret: process.env.JWT_SECRET,
  logLevel: process.env.LOG_LEVEL ?? "info",
  port: Number(process.env.PORT ?? 4000),
};`,
      points: ['One place reads process.env.', 'Missing secret: stop at once.', '.env.example lists the keys.'],
    },
    {
      type: 'code', title: 'Wait until the database is ready', lang: 'yaml', file: 'docker-compose.yml (part)',
      code: `  api:
    build: ./api
    depends_on:
      mongo: { condition: service_healthy }
      redis: { condition: service_healthy }
  mongo:
    image: mongo:7
    healthcheck:
      test: ["CMD", "mongosh", "--quiet", "--eval",
             "db.adminCommand('ping')"]
      interval: 5s
      retries: 10
  redis:
    image: redis:7-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s`,
      points: ['Started is not the same as ready.', 'api waits for healthy, not just started.', 'The app should still retry connects.'],
    },
    {
      type: 'diagram', title: 'Running the whole stack',
      visual: { kind: 'terminal', title: 'terminal', lines: ['$ docker compose up -d --build', '✔ mongo   Healthy', '✔ redis   Healthy', '✔ api     Started', '✔ worker  Started', '✔ web     Started'] },
      side: { head: 'Then', items: ['docker compose ps: status of each.', 'logs -f api: follow one service.', 'exec api sh: look inside.', 'down: stop and remove (data kept).'] },
    },
    {
      type: 'code', title: 'A development override with live reload', lang: 'yaml', file: 'docker-compose.override.yml',
      code: `# picked up automatically by "docker compose up" on your laptop
services:
  api:
    command: ["npx", "nodemon", "src/server.js"]
    volumes:
      - ./api/src:/app/src          # live reload
    ports: ["4000:4000"]            # call the API directly
    environment:
      LOG_LEVEL: debug
  mongo:
    ports: ["27017:27017"]          # open in Compass
  mailhog:
    image: mailhog/mailhog          # catches mail; UI 8025
    ports: ["8025:8025"]`,
      codeW: 8.4,
      points: ['Base file: like production.', 'Override: dev-only extras.', 'MailHog: test e-mails safely.'],
    },
    {
      type: 'mistakes', title: 'Compose mistakes',
      items: [
        { bad: 'Using localhost for MongoDB inside a container.', fix: 'localhost is the container itself. Use the service name: mongo.' },
        { bad: 'Publishing MongoDB and Redis ports in production.', fix: 'Anyone can try to connect. Only publish what users need.' },
        { bad: 'Running docker compose down -v to “clean up”.', fix: '-v deletes the volumes and all the data. Use plain down.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Inside the api container, which MONGO_URL works?', options: ['mongodb://localhost:27017', 'mongodb://mongo:27017', 'mongodb://127.0.0.1:27017', 'mongodb://host:27017'], answer: 1, why: 'The service name is the host name on the Compose network.' },
      { q: 'What does depends_on with service_healthy add?', options: ['Nothing', 'Waits until the health check passes', 'Restarts on crash', 'Publishes a port'], answer: 1, why: 'Plain depends_on only waits for the container to start.' },
    ] },
    {
      type: 'keyidea', icon: 'LuScrollText',
      statement: 'Lab 13 ends with logging. In containers, an app should write logs to standard output, one JSON object per line, and let Docker collect them. No log files inside the container: they fill the disk and vanish when it is replaced. docker compose logs, and later a log platform, read stdout.',
      sub: 'Add a service name to every line so logs from api and worker can be told apart.',
    },
    {
      type: 'code', title: 'Lab 13: JSON logs to stdout', lang: 'js', file: 'api/src/logger.js',
      code: `import winston from "winston";
import morgan from "morgan";
import { config } from "./config.js";

export const logger = winston.createLogger({
  level: config.logLevel,
  defaultMeta: { service: process.env.SERVICE_NAME ?? "api" },
  format: winston.format.combine(
    winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()], // stdout
});

// one line per request, with the request ID from week 13
morgan.token("rid", (req) => req.id);
export const httpLog = morgan(
  ":rid :method :url :status :response-time ms",
  { stream: { write: (msg) => logger.http(msg.trim()) } });`,
      points: ['Console transport only.', 'service tells api from worker.', 'Morgan feeds Winston.'],
    },
    {
      type: 'lab', title: 'Lab 13: structured logging with Winston and Morgan', ref: 'T40 (moved) · Lab 13', time: '2 hours',
      goal: 'Run the task app with Docker Compose and give every service structured JSON logs with levels, a service name and request IDs, readable through docker compose logs.',
      steps: [
        'Write docker-compose.yml for all five services.',
        'Winston to stdout; Morgan through Winston.',
        'SERVICE_NAME per service; request ID on each line.',
        'Find one request’s lines across api and worker.',
      ],
      deliver: 'Compose file, logger and a screenshot of one request traced through the logs; trainer sign-off.',
      visual: { kind: 'terminal', title: 'docker compose logs', lines: ['api    {"level":"http","rid":"a9f"', '        "msg":"PATCH /tasks/7 200"}', 'worker {"level":"info","rid":"a9f"', '        "msg":"email job sent"}', 'api    {"level":"warn",...}'] },
    },

    // ---------------- Session 40 ----------------
    { type: 'divider', n: 40, icon: 'LuNetwork', topics: ['Monolith vs microservices', 'API gateway', 'Service discovery', 'When not to split', 'Lab 14: Dockerfiles and Compose'] },
    {
      type: 'keyidea', icon: 'LuNetwork',
      statement: 'A monolith is one deployable app that does everything. Microservices split the app into small services that each own one business area and their own data, and talk over the network. You gain independent deploys and scaling; you pay with network failures, harder debugging and more moving parts.',
      sub: 'Most successful systems start as a well-organised monolith and split only where a real pain shows up.',
    },
    {
      type: 'compare', title: 'Monolith or microservices?', vs: true,
      cols: [
        { head: 'Modular monolith', icon: 'LuBox', tone: 'acc', items: ['One codebase, one deploy', 'Function calls, one database', 'Simple to run and debug', 'Scales as one unit'] },
        { head: 'Microservices', icon: 'LuBoxes', tone: 'warn', items: ['Many services, many deploys', 'Network calls, a database each', 'Needs tracing, gateways, CI per service', 'Scale and release each part alone'] },
      ],
      verdict: 'For a student team or a young product, a modular monolith wins. Split when teams or load clearly need it.',
    },
    {
      type: 'diagram', title: 'The task app split into services',
      visual: { kind: 'boxes', nodes: [
        B('cl', 0, 38, 14, 22, 'client', 'ghost'),
        B('gw', 22, 38, 18, 22, 'gateway', 'acc'),
        B('us', 50, 0, 20, 22, 'users-svc', 'acc'),
        B('ts', 50, 38, 20, 22, 'tasks-svc', 'acc'),
        B('ns', 50, 76, 20, 22, 'notify-svc', 'acc'),
        B('udb', 82, 0, 18, 22, 'users DB'),
        B('tdb', 82, 38, 18, 22, 'tasks DB'),
        B('q', 82, 76, 18, 22, 'queue', 'warn'),
      ], edges: [
        { a: 'cl', b: 'gw' },
        { a: 'gw', b: 'us', t: '/users' },
        { a: 'gw', b: 'ts', t: '/tasks' },
        { a: 'us', b: 'udb' },
        { a: 'ts', b: 'tdb' },
        { a: 'ts', b: 'q', t: 'event', dash: true },
        { a: 'q', b: 'ns', dash: true },
      ] },
      side: { head: 'Rules of the split', items: ['Clients only talk to the gateway.', 'Each service owns its data.', 'No reading another service’s DB.', 'Slow side effects go through a queue.'] },
    },
    {
      type: 'table', title: 'What an API gateway does',
      head: ['Job', 'Example'],
      widths: [0.3, 0.7],
      rows: [
        ['Routing', '/api/users/* → users-svc, /api/tasks/* → tasks-svc'],
        ['Authentication', 'Check the JWT once; pass the user ID on in a header'],
        ['Rate limiting', '100 requests per minute per user, in one place'],
        ['CORS and TLS', 'One public address with HTTPS; services stay private'],
        ['Request IDs and logs', 'Add X-Request-Id so one call can be traced through services'],
      ],
      note: 'In production this is often nginx, Kong or a cloud gateway. For learning, a small Express proxy shows the idea.',
    },
    {
      type: 'code', title: 'A tiny gateway in Express', lang: 'js', file: 'gateway/src/server.js',
      code: `import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { randomUUID } from "node:crypto";
import { verifyJwt } from "./auth.js";

const app = express();
const proxy = (target) => createProxyMiddleware({ target,
  changeOrigin: true,
  on: { proxyReq: (p, req) => {
    p.setHeader("x-request-id", req.id);
    if (req.user) p.setHeader("x-user-id", req.user.id);
  } } });

app.use((req, res, next) => { req.id = randomUUID(); next(); });
app.use("/api/users", proxy("http://users-svc:4001")); // public
app.use("/api/tasks", verifyJwt, proxy("http://tasks-svc:4002"));
app.get("/health", (req, res) => res.send("ok"));
app.listen(4000);`,
      codeW: 8.4,
      points: ['Service names come from Compose.', 'JWT checked once at the edge.', 'Request ID travels with the call.'],
    },
    {
      type: 'keyidea', icon: 'LuCompass',
      statement: 'Service discovery answers “where is tasks-svc right now?”. Addresses change whenever a container restarts or scales, so services must never hard-code IP addresses. In Compose, the built-in DNS does it: http://tasks-svc:4002. Kubernetes does the same with Services; larger setups use tools such as Consul.',
      sub: 'Scale tasks-svc to three copies and the name still works: requests are spread across them.',
    },
    {
      type: 'diagram', title: 'One request through the services',
      visual: { kind: 'seq', actors: ['Client', 'Gateway', 'tasks-svc', 'Queue', 'notify-svc'], msgs: [
        { a: 0, b: 1, t: 'PATCH /api/tasks/7/assign' },
        { a: 1, b: 2, t: 'JWT ok, x-user-id: 12' },
        { a: 2, b: 3, t: 'add task.assigned event' },
        { a: 2, b: 1, t: '200 task', dash: true },
        { a: 1, b: 0, t: '200 task', dash: true },
        { a: 3, b: 4, t: 'job: send e-mail' },
      ] },
      side: { head: 'Sync and async', items: ['The user waits only for tasks-svc.', 'notify-svc can be down for a minute.', 'The queue holds the job until then.', 'Same request ID in all three logs.'] },
    },
    {
      type: 'table', title: 'Split or not? Questions to ask first',
      head: ['Question', 'If yes', 'If no'],
      widths: [0.44, 0.28, 0.28],
      rows: [
        ['Do separate teams own this part and keep blocking each other?', 'Consider a service', 'Keep it a module'],
        ['Does it need very different scaling (e.g. image processing)?', 'Consider a service', 'Keep it a module'],
        ['Can it work with its own data, without joins to others?', 'Good boundary', 'Wrong boundary'],
        ['Do you have CI, logs and tracing for many services?', 'You can afford it', 'Not yet'],
      ],
      note: 'A “distributed monolith”, services that must always deploy together, has the costs of both and the benefits of neither.',
    },
    {
      type: 'code', title: 'Compose for the gateway and two services', lang: 'yaml', file: 'docker-compose.services.yml',
      code: `services:
  gateway:
    build: ./gateway
    ports: ["8080:4000"]           # the only public port
    env_file: .env
    depends_on: [users-svc, tasks-svc]
  users-svc:
    build: ./services/users
    environment:
      MONGO_URL: mongodb://users-db:27017/users
  tasks-svc:
    build: ./services/tasks
    environment:
      MONGO_URL: mongodb://tasks-db:27017/tasks
      REDIS_URL: redis://redis:6379
    deploy: { replicas: 2 }        # two copies behind one name
  users-db: { image: mongo:7, volumes: [users-data:/data/db] }
  tasks-db: { image: mongo:7, volumes: [tasks-data:/data/db] }
  redis:    { image: redis:7-alpine }
volumes: { users-data: {}, tasks-data: {} }`,
      codeW: 8.4,
      points: ['A database per service.', 'Only the gateway is published.', 'replicas: same name, two containers.'],
    },
    {
      type: 'mistakes', title: 'Microservice mistakes',
      items: [
        { bad: 'Splitting a three-person project into eight services.', fix: 'You spend the semester on plumbing. Start with a modular monolith.' },
        { bad: 'tasks-svc reading the users collection directly.', fix: 'Services become locked together. Ask users-svc over its API.' },
        { bad: 'A chain of five synchronous calls for one page.', fix: 'One slow service stalls them all. Use queues or combine data.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why should each microservice own its own database?', options: ['It is faster', 'So services can change and deploy independently', 'MongoDB requires it', 'To save money'], answer: 1, why: 'A shared schema couples every service that uses it.' },
      { q: 'Where is the JWT best checked in the diagram?', options: ['In every service only', 'Once at the gateway', 'In the database', 'In the queue'], answer: 1, why: 'The gateway checks once and passes the user ID on.' },
    ] },
    {
      type: 'steps', title: 'Lab 14: containerise the whole app',
      steps: [
        { icon: 'LuFileCode', head: 'Dockerfiles', text: 'API (alpine, npm ci, USER node) and client (multi-stage nginx).' },
        { icon: 'LuBoxes', head: 'Compose', text: 'web, api, worker, mongo, redis; volume; health checks.' },
        { icon: 'LuSettings', head: 'Config', text: '.env.example, override file for dev, no secrets in images.' },
        { icon: 'LuCircleCheck', head: 'Prove it', text: 'Fresh clone → docker compose up → the app works.' },
      ],
    },
    {
      type: 'table', title: 'Lab 14 checklist',
      head: ['Check', 'How to prove it'],
      widths: [0.42, 0.58],
      rows: [
        ['Images are small', 'docker images: API under 200 MB, client under 60 MB'],
        ['Rebuild after a code edit is fast', 'Time two builds; npm ci shows CACHED'],
        ['No secrets in images', 'docker history and a search for .env show nothing'],
        ['Data survives a restart', 'down, up: tasks are still there'],
        ['Works from a fresh clone', 'A teammate runs it on their laptop'],
      ],
      note: 'Bonus: split notifications into its own service behind the queue, as in today’s diagram.',
    },
    {
      type: 'lab', title: 'Lab 14: Dockerfiles and Compose for the app', ref: 'T38 (moved) · Lab 14', time: '2 hours',
      goal: 'Package the task app’s API, worker and React client as images and run the full stack, with MongoDB and Redis, from one docker compose up.',
      steps: [
        'API and client Dockerfiles plus .dockerignore.',
        'docker-compose.yml with health checks and a volume.',
        'Override file for live reload and MailHog.',
        'Fresh-clone test and the checklist table.',
      ],
      deliver: 'Branch with Dockerfiles, Compose files, .env.example and a README “Run with Docker” section; trainer sign-off.',
      visual: { kind: 'terminal', title: 'docker images', lines: ['$ docker images', 'taskapp-api     148MB', 'taskapp-client   47MB', '$ docker compose ps', 'api  Up (healthy)', 'web  Up  0.0.0.0:8080'] },
    },
  ],
  recap: [
    'An image is a template; a container is a running instance; a registry stores images; volumes keep data.',
    'Order the Dockerfile for caching: package files, npm ci, then code; use alpine, USER node and .dockerignore.',
    'Compose runs api, worker, web, MongoDB and Redis together; services find each other by name.',
    'Secrets come from env at run time; health checks plus depends_on fix start order; logs go to stdout as JSON.',
    'Microservices own their data behind a gateway; split only when teams or scaling clearly need it.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Run MongoDB in a container with a named volume; restart it and check the data is there.', 'Compare the image size of node:20 and node:20-alpine for your API.'] },
    { level: 'Core', items: ['Add Redis Commander to the override file to browse the cache.', 'Make the worker log its queue depth every 30 seconds.'] },
    { level: 'Stretch', items: ['Split notifications into its own service that consumes the queue.', 'Scale the worker to three copies and show jobs spread across them.'] },
  ],
  next: {
    cards: [
      { icon: 'LuRocket', k: 'Next week', t: 'CI/CD with GitHub Actions, then cloud deployment: build images in CI and run the app on a server.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 13 queue and logging merged; Lab 14 Compose runs from a fresh clone.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'You push to main on Friday evening. What should happen automatically before anything reaches real users?' },
    ],
  },
};
