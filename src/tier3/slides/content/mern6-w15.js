// Full Stack Engineering, week 15: CI/CD with GitHub Actions, cloud deployment I and II, Labs 14–15. Sessions 41–43.
const B = (id, x, y, w, h, t, tone) => ({ id, x, y, w, h, t, tone: tone || 'soft' });

module.exports = {
  weekTitle: 'CI/CD and cloud deployment',
  outcomes: [
    { icon: 'LuWorkflow', t: 'Write a GitHub Actions workflow that lints and tests the app on every push and pull request.' },
    { icon: 'LuContainer', t: 'Build and push Docker images from CI, keeping credentials in secrets.' },
    { icon: 'LuCloud', t: 'Deploy the API and worker to a cloud platform with environment configuration and managed MongoDB.' },
    { icon: 'LuGlobe', t: 'Host the React client, connect a custom domain and serve everything over HTTPS.' },
    { icon: 'LuLifeBuoy', t: 'Add health checks and production logs, and roll back a bad release quickly.' },
  ],
  roadmap: [
    { icon: 'LuContainer', k: 'Week 14', t: 'Docker and services', s: 'Dockerfile, Compose, microservices.' },
    { icon: 'LuMapPin', k: 'This week', t: 'CI/CD and the cloud', s: 'Actions, deployment I and II.' },
    { icon: 'LuTrophy', k: 'Week 16', t: 'Capstone and interviews', s: 'Review, demo and viva.' },
    { icon: 'LuFlaskConical', k: 'Labs 14–15', t: 'Pipeline, deploy, project', s: 'Actions, cloud, tests.' },
  ],
  body: [
    // ---------------- Session 41 ----------------
    { type: 'divider', n: 41, icon: 'LuWorkflow', topics: ['CI and CD', 'Workflows, jobs and steps', 'Tests on every push', 'Building images in CI', 'Secrets'] },
    {
      type: 'keyidea', icon: 'LuWorkflow',
      statement: 'Continuous integration (CI) means every push is automatically built and tested, so a broken change is caught in minutes, not on the day of the demo. Continuous delivery (CD) goes further: every change that passes is packaged and ready to deploy, and with continuous deployment it goes live automatically.',
      sub: 'Answer to last week’s question: on a Friday push, CI lints, tests and builds the image; only a green pipeline is allowed to deploy, and a health check confirms it.',
    },
    {
      type: 'diagram', title: 'The pipeline for the task app',
      visual: { kind: 'boxes', nodes: [
        B('push', 0, 38, 14, 24, 'git push', 'dark'),
        B('test', 22, 38, 16, 24, 'Lint + test', 'acc'),
        B('build', 46, 38, 16, 24, 'Build image', 'acc'),
        B('reg', 70, 0, 14, 24, 'GHCR', 'soft'),
        B('deploy', 70, 76, 14, 24, 'Deploy', 'acc'),
        B('check', 90, 38, 10, 24, 'Health', 'good'),
      ], edges: [
        { a: 'push', b: 'test' }, { a: 'test', b: 'build' }, { a: 'build', b: 'reg' },
        { a: 'build', b: 'deploy' }, { a: 'deploy', b: 'check' },
      ] },
      side: { head: 'Each stage is a gate', items: ['Red test: nothing is built.', 'Image tagged with the commit SHA.', 'Deploy only from main.', 'Health check confirms the release.'] },
    },
    {
      type: 'table', title: 'GitHub Actions vocabulary',
      head: ['Term', 'Meaning', 'Example'],
      widths: [0.16, 0.46, 0.38],
      rows: [
        ['Workflow', 'A YAML file in .github/workflows/', 'ci.yml'],
        ['Event', 'What starts the workflow', 'push to main, pull_request'],
        ['Job', 'A group of steps on one runner; jobs run in parallel', 'test, build, deploy'],
        ['Step', 'One command (run) or a reusable action (uses)', 'npm ci; actions/checkout'],
        ['Runner', 'The machine that runs a job', 'ubuntu-latest (GitHub-hosted)'],
        ['needs', 'Makes one job wait for another', 'build needs: test'],
      ],
      note: 'Public repositories get GitHub-hosted runner minutes free; private ones have a monthly allowance.',
    },
    {
      type: 'code', title: 'ci.yml: lint and test on every push', lang: 'yaml', file: '.github/workflows/ci.yml',
      code: `name: CI
on:
  push: { branches: [main] }
  pull_request:
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      mongo:
        image: mongo:7
        ports: ['27017:27017']
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm test -- --ci --coverage
        env:
          MONGO_URL: mongodb://localhost:27017/taskapp_test
          JWT_SECRET: test-only-secret`,
      points: ['A real MongoDB as a service.', 'npm cache speeds up runs.', 'Test secrets are fake values.'],
    },
    {
      type: 'code', title: 'The npm scripts CI calls', lang: 'js', file: 'server/package.json',
      code: `{
  "scripts": {
    "dev": "nodemon src/index.js",
    "start": "node src/index.js",
    "worker": "node src/worker.js",
    "lint": "eslint src tests",
    "test": "jest --runInBand",
    "test:watch": "jest --watch"
  },
  "jest": {
    "testEnvironment": "node",
    "coverageThreshold": {
      "global": { "lines": 70, "branches": 60 }
    }
  }
}`,
      points: ['CI runs the same scripts as you.', '--runInBand: one test DB, no clashes.', 'Coverage below 70% fails the run.'],
    },
    {
      type: 'code', title: 'Building and pushing the image', lang: 'yaml', file: '.github/workflows/ci.yml (continued)',
      code: `  build:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions: { contents: read, packages: write }
    env:
      IMAGE: ghcr.io/\${{ github.repository_owner }}/taskapp-api
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          context: ./server
          push: true
          tags: |
            \${{ env.IMAGE }}:\${{ github.sha }}
            \${{ env.IMAGE }}:latest`,
      points: ['Runs only after tests pass.', 'Only on main, not on PRs.', 'SHA tag = exact version to roll back to.'],
    },
    {
      type: 'keyidea', icon: 'LuKeyRound',
      statement: 'Secrets such as database passwords, API keys and deploy hooks never go in the repository, not even in a private one. Store them in GitHub under Settings → Secrets and variables → Actions, and read them in a workflow as secrets.NAME. GitHub masks them in logs and does not pass them to workflows triggered from forks.',
      sub: 'If a secret is ever committed, treat it as leaked: rotate it immediately. Deleting the commit is not enough.',
    },
    {
      type: 'table', title: 'Where each kind of setting lives',
      head: ['Setting', 'Example', 'Store it in'],
      widths: [0.26, 0.36, 0.38],
      rows: [
        ['Secret for CI', 'RENDER_DEPLOY_HOOK', 'GitHub Actions secret'],
        ['Non-secret CI value', 'NODE_VERSION=20', 'GitHub Actions variable'],
        ['Runtime secret', 'MONGO_URL, JWT_SECRET', 'Cloud platform env vars'],
        ['Per-environment gate', 'production needs approval', 'GitHub environment'],
        ['Local development', 'All of the above, fake', '.env (git-ignored) + .env.example'],
      ],
      note: '.env.example lists every variable name with a dummy value, so a new team member knows exactly what to set.',
    },
    {
      type: 'compare', title: 'Continuous delivery or continuous deployment?', vs: true,
      cols: [
        { head: 'Continuous delivery', icon: 'LuHand', tone: 'acc', items: ['Every green build is deployable', 'A person clicks “deploy”', 'GitHub environment with approval', 'Good while tests are still thin'] },
        { head: 'Continuous deployment', icon: 'LuRocket', tone: 'good', items: ['Every green build goes live', 'No human step', 'Needs strong tests and monitoring', 'Small, frequent, low-risk releases'] },
      ],
      verdict: 'For your end-term project, deliver continuously and deploy with one click; aim for automatic deployment once your tests are trustworthy.',
    },
    {
      type: 'mistakes', title: 'CI mistakes',
      items: [
        { bad: 'Tests that pass locally but need your laptop’s database.', fix: 'They fail in CI. Use a service container and env vars.' },
        { bad: 'Printing secrets with echo to debug a workflow.', fix: 'Masking can miss parts. Never echo secrets; rotate if exposed.' },
        { bad: 'Tagging every image only as latest.', fix: 'You cannot tell versions apart. Tag with the commit SHA too.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which key makes the build job wait until test has passed?', options: ['runs-on', 'needs: test', 'uses: test', 'if: success'], answer: 1, why: 'needs declares a dependency between jobs.' },
      { q: 'Where should the production MONGO_URL live?', options: ['In ci.yml', 'In .env committed to Git', 'In the platform’s environment variables', 'In the React code'], answer: 2, why: 'Runtime secrets belong in the platform’s settings, never in the repository.' },
    ] },
    {
      type: 'lab', title: 'Lab 14: GitHub Actions pipeline', ref: 'T41 · Lab 14', time: '2 hours',
      goal: 'Add a workflow that lints and tests the task app on every push and pull request, then builds and pushes the API image to GHCR from main.',
      steps: [
        'ci.yml with checkout, setup-node, npm ci, lint, test.',
        'MongoDB service container; fake test secrets.',
        'build job: needs test, main only, push to GHCR.',
        'Open a PR with a failing test; watch it go red.',
      ],
      deliver: 'Green pipeline on main, a red run on a test PR, and the image visible in GitHub Packages; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Actions · CI', lines: ['test   ✓ 1m 42s', '  lint ok, 48 tests passed', '  coverage 76% lines', 'build  ✓ 2m 05s', '  pushed taskapp-api:3f9c2e1'] },
    },

    // ---------------- Session 42 ----------------
    { type: 'divider', n: 42, icon: 'LuCloud', topics: ['What deployment needs', 'Render, Railway, AWS, Azure', 'Environment configuration', 'Managed MongoDB', 'Deploying from CI'] },
    {
      type: 'keyidea', icon: 'LuCloud',
      statement: 'To deploy, the app needs four things: somewhere to run the containers, its configuration as environment variables, a database that survives restarts, and a public HTTPS address. A platform-as-a-service gives you most of this with a few clicks; raw cloud servers give you full control and make you do the rest.',
      sub: 'The same Docker image runs on every platform; only the configuration changes.',
    },
    {
      type: 'table', title: 'Where to deploy the task app',
      head: ['Platform', 'Kind', 'Good for', 'Watch out'],
      widths: [0.18, 0.16, 0.36, 0.3],
      rows: [
        ['Render', 'PaaS', 'Docker web services, workers, static sites', 'Free tier sleeps when idle'],
        ['Railway', 'PaaS', 'Quick setup, databases as plugins', 'Usage-based billing'],
        ['AWS', 'IaaS + PaaS', 'App Runner or ECS; EC2 for full control', 'Many services to learn'],
        ['Azure', 'IaaS + PaaS', 'App Service, Container Apps', 'Student credits; region choice'],
      ],
      note: 'For the end-term project any of these is fine. Pick one, write down why, and keep the image portable.',
    },
    {
      type: 'compare', title: 'PaaS or a virtual machine?', vs: true,
      cols: [
        { head: 'PaaS (Render, App Service)', icon: 'LuPackageCheck', tone: 'good', items: ['Give it an image or a repo', 'HTTPS, logs and restarts built in', 'Scales with a slider', 'Less control, higher unit cost'] },
        { head: 'VM (EC2, Azure VM)', icon: 'LuServer', tone: 'acc', items: ['You get a Linux server', 'Install Docker, Nginx, certificates', 'Patch and monitor it yourself', 'Full control, more work'] },
      ],
      verdict: 'Use a PaaS for the project so your time goes into the app. Running it on a VM once is a great way to see what the PaaS does for you.',
    },
    {
      type: 'code', title: 'config.js: one place for every setting', lang: 'js', file: 'server/src/config.js',
      code: `// read every setting from the environment and fail fast
const required = ['MONGO_URL', 'JWT_SECRET', 'REDIS_URL',
                  'CLIENT_ORIGIN'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(\`Missing env vars: \${missing.join(', ')}\`);
  process.exit(1);
}

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4000,
  mongoUrl: process.env.MONGO_URL,
  redisUrl: process.env.REDIS_URL,
  jwtSecret: process.env.JWT_SECRET,
  clientOrigin: process.env.CLIENT_ORIGIN,
};`,
      points: ['Crash at start, not mid-request.', 'PORT is set by the platform.', 'No other file reads process.env.'],
    },
    {
      type: 'table', title: 'The same app, three environments',
      head: ['Variable', 'Development', 'Staging', 'Production'],
      widths: [0.2, 0.26, 0.27, 0.27],
      rows: [
        ['NODE_ENV', 'development', 'production', 'production'],
        ['MONGO_URL', 'local Docker Mongo', 'Atlas: taskapp_staging', 'Atlas: taskapp'],
        ['CLIENT_ORIGIN', 'http://localhost:5173', 'staging.taskapp…', 'https://app.taskapp…'],
        ['LOG_LEVEL', 'debug', 'info', 'info'],
        ['JWT_SECRET', 'dev-only value', 'random, 32+ bytes', 'different random value'],
      ],
      note: 'Never share secrets or databases between staging and production. A test in staging must not touch real users’ data.',
    },
    {
      type: 'keyidea', icon: 'LuDatabase',
      statement: 'A managed database such as MongoDB Atlas runs, patches, backs up and replicates MongoDB for you. You get a connection string; the provider handles disks and failover. Never run the production database as a container with no volume on a PaaS: a redeploy would wipe every task your users created.',
      sub: 'Atlas has a free shared tier, enough for the end-term project.',
    },
    {
      type: 'steps', title: 'Setting up MongoDB Atlas',
      steps: [
        { icon: 'LuDatabase', head: 'Cluster', text: 'Create a free cluster in a region near your API, such as Mumbai.' },
        { icon: 'LuUserPlus', head: 'User', text: 'Add a database user with a strong password and readWrite only.' },
        { icon: 'LuShield', head: 'Network', text: 'Allow the platform’s outbound IPs; avoid 0.0.0.0/0 if you can.' },
        { icon: 'LuLink', head: 'Connect', text: 'Copy the mongodb+srv:// string into MONGO_URL on the platform.' },
      ],
    },
    {
      type: 'code', title: 'A Render blueprint for the API and worker', lang: 'yaml', file: 'render.yaml',
      code: `# simplified: check the current Render docs for every field
services:
  - type: web
    name: taskapp-api
    runtime: docker
    rootDir: server
    healthCheckPath: /healthz
    envVars:
      - key: NODE_ENV
        value: production
      - key: MONGO_URL
        sync: false          # set in the dashboard
      - key: REDIS_URL
        sync: false
      - key: JWT_SECRET
        generateValue: true  # random value created by Render
  - type: worker
    name: taskapp-worker
    runtime: docker
    rootDir: server
    dockerCommand: node src/worker.js`,
      points: ['Infrastructure as code in Git.', 'Same image, two commands.', 'Secrets stay out of the file.'],
    },
    {
      type: 'diagram', title: 'The deployed task app',
      visual: { kind: 'boxes', nodes: [
        B('u', 0, 38, 14, 24, 'Browser', 'dark'),
        B('fe', 24, 0, 20, 24, 'React on CDN', 'acc'),
        B('api', 24, 76, 20, 24, 'API (Render)', 'acc'),
        B('w', 56, 0, 18, 24, 'Worker', 'acc'),
        B('db', 82, 76, 18, 24, 'Atlas', 'good'),
        B('r', 82, 38, 18, 24, 'Redis', 'good'),
      ], edges: [
        { a: 'u', b: 'fe' }, { a: 'u', b: 'api' }, { a: 'api', b: 'r' }, { a: 'w', b: 'r' }, { a: 'api', b: 'db', dash: true },
      ] },
      side: { head: 'What talks to what', items: ['Static files come from the CDN.', 'API calls go to the API host.', 'Jobs flow through Redis to the worker.', 'Data lives in Atlas (the worker too).'] },
    },
    {
      type: 'code', title: 'Deploying from the pipeline', lang: 'yaml', file: '.github/workflows/ci.yml (continued)',
      code: `  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: production        # can require an approval
    steps:
      - name: Trigger the platform deploy
        run: curl -fsS -X POST "$DEPLOY_HOOK"
        env:
          DEPLOY_HOOK: \${{ secrets.RENDER_DEPLOY_HOOK }}

      - name: Smoke test the new release
        run: |
          for i in $(seq 1 20); do
            curl -fsS https://api.taskapp.example.com/healthz \\
              && exit 0
            sleep 15
          done
          exit 1`,
      points: ['Deploy hook URL is a secret.', 'Wait up to 5 minutes for health.', 'Red smoke test = investigate.'],
    },
    {
      type: 'mistakes', title: 'Deployment mistakes',
      items: [
        { bad: 'Hard-coding http://localhost:4000 in the React build.', fix: 'The live site calls the user’s own laptop. Use VITE_API_URL.' },
        { bad: 'Running MongoDB in a container without a volume in production.', fix: 'Data vanishes on redeploy. Use Atlas or a persistent volume.' },
        { bad: 'Allowing 0.0.0.0/0 on Atlas with a weak password.', fix: 'Bots find it. Strong password, least privilege, IP list.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'The API starts but crashes on the first request: “MONGO_URL undefined”. Best fix?', options: ['Add a try/catch', 'Validate config at start and set the env var on the platform', 'Hard-code the URL', 'Restart the service'], answer: 1, why: 'Fail fast at start-up and configure the variable where the app runs.' },
      { q: 'Why use a managed database rather than a MongoDB container on a PaaS?', options: ['It is always free', 'Backups, replication and persistent storage are handled', 'It is faster to type', 'Containers cannot run MongoDB'], answer: 1, why: 'Managed databases keep data safe across restarts and failures.' },
    ] },
    {
      type: 'lab', title: 'Lab 14: deploy the task app to the cloud', ref: 'T42 · Lab 14', time: '2 hours',
      goal: 'Run the API and worker on a cloud platform with Atlas and managed Redis, configured only through environment variables, and deploy from the pipeline.',
      steps: [
        'Atlas cluster, user and network access; copy the URL.',
        'Create API and worker services from the image.',
        'Set env vars per the table; add .env.example to Git.',
        'Add the deploy job and smoke test; push to main.',
      ],
      deliver: 'Live API URL whose /healthz returns ok, deploy job green in Actions, and a README “Deployment” section; trainer sign-off.',
      visual: { kind: 'terminal', title: 'curl', lines: ['$ curl -s https://api.taskapp', '  .example.com/healthz', '{"status":"ok"}', '$ curl -s .../api/tasks', '{"error":"Unauthorized"}'] },
    },

    // ---------------- Session 43 ----------------
    { type: 'divider', n: 43, icon: 'LuGlobe', topics: ['Hosting the React client', 'Custom domains and DNS', 'HTTPS', 'Health checks and logs in production', 'Rollback; Lab 15'] },
    {
      type: 'keyidea', icon: 'LuGlobe',
      statement: 'A built React app is just static files: index.html, JavaScript and CSS. Host them on a CDN (Vercel, Netlify, Render static sites, or S3 with CloudFront) so they load fast everywhere. Two details matter: the API URL is baked in at build time, and every unknown path must return index.html so client-side routes work on refresh.',
      sub: 'No Node server is needed for the front end in production.',
    },
    {
      type: 'code', title: 'The client reads the API URL at build time', lang: 'js', file: 'client/src/api.js',
      code: `// Vite replaces import.meta.env.VITE_* when you run the build
const API = import.meta.env.VITE_API_URL
  ?? 'http://localhost:4000';

export async function getTasks(token) {
  const res = await fetch(\`\${API}/api/tasks\`, {
    headers: { Authorization: \`Bearer \${token}\` },
    credentials: 'include',       // send the refresh cookie
  });
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}

// build for production:
//   VITE_API_URL=https://api.taskapp.example.com npm run build
// SPA fallback on the host: rewrite /* to /index.html`,
      points: ['One build per environment.', 'VITE_ values are public: no secrets.', 'Rewrite rule fixes refresh 404s.'],
    },
    {
      type: 'table', title: 'Connecting a custom domain',
      head: ['Record', 'Name', 'Points to', 'Use'],
      widths: [0.14, 0.2, 0.36, 0.3],
      rows: [
        ['A', 'taskapp.example.com', 'An IP address from the host', 'The bare (apex) domain'],
        ['CNAME', 'app', 'your-site.netlify.app', 'The React client'],
        ['CNAME', 'api', 'taskapp-api.onrender.com', 'The API'],
        ['TXT', '_verify', 'A token from the host', 'Proves you own the domain'],
      ],
      note: 'DNS changes can take minutes to hours to spread, depending on the TTL. Lower the TTL a day before a planned move.',
    },
    {
      type: 'keyidea', icon: 'LuLock',
      statement: 'HTTPS encrypts traffic between the browser and your server and proves the site is really yours. It needs a TLS certificate for each domain; Let’s Encrypt issues them free, and PaaS hosts request and renew them automatically once DNS points at them. Without HTTPS, browsers warn users, block secure cookies and refuse many modern APIs.',
      sub: 'Redirect all HTTP to HTTPS, and send HSTS so browsers never try plain HTTP again.',
    },
    {
      type: 'code', title: 'Express settings for production', lang: 'js', file: 'server/src/app.js',
      code: `const helmet = require('helmet');
const cors = require('cors');
const config = require('./config');

app.set('trust proxy', 1);   // behind the platform's proxy
app.use(helmet());           // secure headers, including HSTS
app.use(cors({ origin: config.clientOrigin,
               credentials: true }));

// refresh-token cookie: HTTPS-only in production.
// app.taskapp… and api.taskapp… are the same site,
// so SameSite=Lax still sends it on API calls.
res.cookie('refresh', token, {
  httpOnly: true,
  secure: config.env === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});`,
      points: ['trust proxy: correct IPs, https.', 'CORS allows only your client.', 'Same site keeps cookies simple.'],
    },
    {
      type: 'keyidea', icon: 'LuHeartPulse',
      statement: 'In production you cannot attach a debugger, so the app must tell you how it is doing. A liveness check says the process is running; a readiness check says it can do real work because its database and Redis answer. Platforms use them to restart broken instances and to hold traffic until a new release is ready.',
      sub: 'Logs explain what happened; health checks and metrics tell you that something is happening now.',
    },
    {
      type: 'code', title: 'Liveness and readiness endpoints', lang: 'js', file: 'server/src/health.js',
      code: `const mongoose = require('mongoose');
const { redis } = require('./redis');

// liveness: is the process up?
app.get('/healthz', (req, res) => res.json({ status: 'ok' }));

// readiness: can it do real work?
app.get('/readyz', async (req, res) => {
  const checks = {
    mongo: mongoose.connection.readyState === 1,
    redis: await redis.ping().then(() => true, () => false),
  };
  const ok = Object.values(checks).every(Boolean);
  res.status(ok ? 200 : 503).json({
    ok, checks, version: process.env.GIT_SHA,
  });
});`,
      points: ['healthz stays cheap.', '503 tells the platform to wait.', 'version shows what is live.'],
    },
    {
      type: 'table', title: 'What to watch after a release',
      head: ['Signal', 'Where', 'Alarm when'],
      widths: [0.26, 0.38, 0.36],
      rows: [
        ['Error rate', 'Platform metrics, Winston error logs', '5xx above 1% for 5 minutes'],
        ['Latency (p95)', 'Morgan response times, platform charts', 'p95 above 800 ms'],
        ['Uptime', 'External monitor calling /healthz', 'Two failed checks in a row'],
        ['Queue depth', 'BullMQ waiting jobs', 'Growing for 10 minutes'],
        ['Logs', 'JSON logs to stdout, platform log view', 'Search by requestId'],
      ],
      note: 'Thresholds are illustrative. Free uptime monitors can call /healthz every few minutes and e-mail the team.',
    },
    {
      type: 'keyidea', icon: 'LuUndo2',
      statement: 'Sometimes a release is bad despite every test. Rolling back means putting the previous good version live again, quickly, then fixing calmly. Because every image is tagged with its commit SHA, rollback is a redeploy of the last good tag. Plan database changes so that the old code still works with the new schema.',
      sub: 'Practise a rollback before you need one: the first time should not be during your demo.',
    },
    {
      type: 'compare', title: 'Roll back or roll forward?', vs: true,
      cols: [
        { head: 'Roll back', icon: 'LuUndo2', tone: 'acc', items: ['Redeploy the last good image', 'Minutes, low risk', 'Best when the cause is unclear', 'Then fix on a branch'] },
        { head: 'Roll forward', icon: 'LuFastForward', tone: 'good', items: ['Ship a quick fix through CI', 'Needs a clear, tiny fix', 'Keeps the new features live', 'Risky under pressure'] },
      ],
      verdict: 'Default to rolling back. Roll forward only when the fix is obvious, small and tested.',
    },
    {
      type: 'steps', title: 'A rollback runbook',
      steps: [
        { icon: 'LuSiren', head: 'Detect', text: 'Alert or smoke test fails; note the time and the version.' },
        { icon: 'LuUndo2', head: 'Revert', text: 'Redeploy the previous SHA from the platform or a workflow.' },
        { icon: 'LuHeartPulse', head: 'Verify', text: '/readyz returns 200; error rate back to normal.' },
        { icon: 'LuNotebookPen', head: 'Learn', text: 'Write what broke, why tests missed it, and add a test.' },
      ],
    },
    {
      type: 'cards', title: 'Lab 15: end-term project checklist',
      cards: [
        { icon: 'LuListChecks', head: 'Features', text: 'All agreed user stories done; roles, real-time and queues working.' },
        { icon: 'LuTestTube', head: 'Tests', text: 'Jest unit tests, Supertest API tests, coverage ≥ 70% in CI.' },
        { icon: 'LuRocket', head: 'Deployment', text: 'Client and API live over HTTPS; health checks; rollback practised.' },
        { icon: 'LuFileText', head: 'Docs', text: 'README, .env.example, API docs (Swagger) and architecture diagram.' },
      ],
    },
    {
      type: 'table', title: 'Tests to finish this week',
      head: ['Layer', 'Tool', 'Minimum for the project'],
      widths: [0.2, 0.24, 0.56],
      rows: [
        ['Unit', 'Jest', 'Services and utilities: validation, permissions, pricing or scoring logic'],
        ['API', 'Supertest', 'Every route: success, validation error, 401 and 403 cases'],
        ['Components', 'React Testing Library', 'Forms and one critical page, if time allows'],
        ['Smoke', 'curl in CI', '/healthz and one public route after each deploy'],
      ],
      note: 'Test what would hurt users most if it broke: login, permissions and the main create/update flow.',
    },
    {
      type: 'mistakes', title: 'Going-live mistakes',
      items: [
        { bad: 'Refreshing /tasks on the live site gives 404.', fix: 'Add the SPA rewrite so every path serves index.html.' },
        { bad: 'Cookies stop working once the site moves to HTTPS.', fix: 'Set trust proxy, secure cookies and the right CORS origin.' },
        { bad: 'No way back after a bad deploy.', fix: 'Tag images by SHA and practise redeploying the previous one.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which DNS record points app.taskapp.example.com at your-site.netlify.app?', options: ['A', 'CNAME', 'TXT', 'MX'], answer: 1, why: 'A CNAME maps one name to another name.' },
      { q: 'The new release returns 500s and you do not know why. First action?', options: ['Debug in production', 'Roll back to the previous image', 'Delete the database', 'Wait an hour'], answer: 1, why: 'Restore service first with the last good version, then investigate.' },
    ] },
    {
      type: 'lab', title: 'Lab 15: end-term project completion and tests', ref: 'T43 · Lab 15', time: '2 hours',
      goal: 'Finish the end-term project features, reach the test targets in CI, host the client on a custom domain over HTTPS, and practise one rollback.',
      steps: [
        'Close remaining stories; freeze the feature list.',
        'Supertest for every route; coverage ≥ 70% in CI.',
        'Client on a CDN with VITE_API_URL and SPA rewrite.',
        'Custom domain, HTTPS; deploy, then roll back once.',
      ],
      deliver: 'Live HTTPS URLs for client and API, green pipeline with coverage report, and a short rollback note in the README; trainer progress check.',
      visual: { kind: 'terminal', title: 'release log', lines: ['v1.4 3f9c2e1  deployed  10:02', '  /readyz 503: redis down', 'v1.3 a71d0b4  rollback  10:06', '  /readyz 200  errors 0.1%'] },
    },
  ],
  recap: [
    'CI lints and tests every push in GitHub Actions; jobs, steps, needs and service containers make it reproducible.',
    'Build images in CI, tag them with the commit SHA, and keep every credential in secrets, never in Git.',
    'Deploy the same image to a PaaS, configure it only through env vars, and use a managed database such as Atlas.',
    'Host the React build on a CDN with VITE_API_URL and an SPA rewrite; add a custom domain and HTTPS.',
    'Liveness and readiness checks, JSON logs and a few alarms show health; roll back to the last good SHA first.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Add a status badge for the CI workflow to your README.', 'Write .env.example with every variable the API and client need.'] },
    { level: 'Core', items: ['Run tests on Node 18 and 20 with a matrix strategy.', 'Add an external uptime monitor that calls /healthz every 5 minutes.'] },
    { level: 'Stretch', items: ['Create a staging environment that deploys from a staging branch.', 'Write a workflow_dispatch job that redeploys any given image SHA.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTrophy', k: 'Next week', t: 'Capstone design and progress review against the rubric; interview preparation; Lab 15 deployment, report, demo and viva.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 14 pipeline and deployment signed off; Lab 15 live on HTTPS with tests in CI.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'You have two minutes to explain your project to an interviewer. What three things would you say, in what order?' },
    ],
  },
};
