// Advanced System Design, week 16: capstone design review, a mock HLD and LLD interview with a rubric, and the Lab 15 capstone defence with a load test, dashboards and an injected failure. Session 30.
const B = (id, x, y, w, h, t, tone) => ({ id, x, y, w, h, t, tone: tone || 'soft' });

module.exports = {
  weekTitle: 'Capstone defence and mock interviews',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Review a case-scale capstone against the rubric: load balancer, cache, replicated database, queue, services and monitoring.' },
    { icon: 'LuGauge', t: 'Load-test the system with k6, find its knee and state its capacity with headroom.' },
    { icon: 'LuActivity', t: 'Build a dashboard on the four golden signals and read it during an incident.' },
    { icon: 'LuZap', t: 'Predict and explain how the system behaves when the panel injects a failure.' },
    { icon: 'LuMessageSquare', t: 'Work through a mock HLD and LLD interview and score it against a rubric.' },
  ],
  roadmap: [
    { icon: 'LuTriangleAlert', k: 'Week 15', t: 'Spikes and outages', s: 'Live sport, flash sales, tenants.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Capstone defence', s: 'Review, mock interview, Lab 15.' },
    { icon: 'LuZap', k: 'Lab 15', t: 'Defence under failure', s: 'Load test, dashboards, 15 minutes.' },
    { icon: 'LuGraduationCap', k: 'After the course', t: 'End-term and interviews', s: 'HLD and LLD rounds.' },
  ],
  body: [
    // ---------------- Session 30 ----------------
    { type: 'divider', n: 30, icon: 'LuTrophy', topics: ['Capstone design review', 'Load testing and capacity', 'Dashboards and failure injection', 'Mock HLD and LLD interview', 'Lab 15 defence'] },
    {
      type: 'keyidea', icon: 'LuZap',
      statement: 'A design that works on a quiet afternoon proves little. The defence shows your system under stress: real load from k6, live dashboards, and a failure the panel chooses. Marks go to teams who predicted what would happen, saw it on the dashboard, and explained the recovery.',
      sub: 'Answer to last week’s question: writes fail for a few seconds, the replica is promoted, the app reconnects with retries; the dashboard shows a short error spike and a p95 jump, then recovery.',
    },
    {
      type: 'cards', title: 'Pick one capstone',
      cards: [
        { icon: 'LuTicket', head: 'BookMyShow-lite', text: 'Seat maps, holds that expire, payments; never double-book under a flash sale.' },
        { icon: 'LuCar', head: 'Uber-lite', text: 'Live driver locations, nearest-driver matching, trip events through a queue.' },
        { icon: 'LuImage', head: 'Instagram-lite', text: 'Posts, follows and a cached timeline; media URLs through a CDN design.' },
        { icon: 'LuListChecks', head: 'Must include', text: 'Load balancer, cache, database with replica, queue, two services, monitoring.' },
      ],
    },
    {
      type: 'table', title: 'Required parts and how to prove each',
      head: ['Part', 'Typical choice', 'Proof in the defence'],
      widths: [0.22, 0.3, 0.48],
      rows: [
        ['Load balancer', 'Nginx in front of 2+ instances', 'Kill one instance: traffic keeps flowing'],
        ['Cache', 'Redis, cache-aside with TTL', 'Hit ratio panel; latency with and without'],
        ['Database + replica', 'PostgreSQL primary and replica', 'Replication lag panel; reads served by replica'],
        ['Queue', 'BullMQ or Kafka', 'Queue depth panel; worker restart loses nothing'],
        ['Two or more services', 'e.g. booking and notification', 'Separate containers, clear API between them'],
        ['Monitoring', 'Prometheus and Grafana', 'Live dashboard during the k6 run'],
      ],
      note: 'If you replaced a part (Kafka for BullMQ, Kubernetes for Compose), say why in the design document.',
    },
    {
      type: 'diagram', title: 'Reference architecture: BookMyShow-lite',
      visual: { kind: 'boxes', nodes: [
        B('c', 0, 40, 14, 20, 'Clients and k6', 'dark'),
        B('lb', 20, 40, 14, 20, 'Nginx', 'acc'),
        B('b1', 40, 22, 18, 16, 'Booking API ×2', 'acc'),
        B('cat', 40, 62, 18, 16, 'Catalogue API', 'acc'),
        B('rd', 66, 0, 16, 16, 'Redis', 'warn'),
        B('pg', 66, 25, 16, 18, 'Postgres primary', 'good'),
        B('rep', 88, 25, 12, 18, 'Replica', 'good'),
        B('q', 66, 62, 16, 16, 'BullMQ', 'soft'),
        B('wk', 88, 62, 12, 16, 'Notifier', 'soft'),
        B('mon', 40, 86, 42, 14, 'Prometheus → Grafana dashboard', 'dark'),
      ], edges: [
        { a: 'c', b: 'lb' }, { a: 'lb', b: 'b1' }, { a: 'lb', b: 'cat' }, { a: 'b1', b: 'rd' }, { a: 'b1', b: 'pg' },
        { a: 'pg', b: 'rep', t: 'WAL', dash: true }, { a: 'b1', b: 'q' }, { a: 'q', b: 'wk' },
      ] },
      side: { head: 'Talk through it', items: ['Seat holds: atomic UPDATE in Postgres.', 'Seat maps cached in Redis.', 'Catalogue reads from the replica.', 'Every service exposes /metrics.'] },
    },
    {
      type: 'table', title: 'The design document',
      head: ['Section', 'What goes in it'],
      widths: [0.3, 0.7],
      rows: [
        ['Requirements', 'Functional, non-functional, and what is out of scope'],
        ['Estimates', 'Users, requests per second, storage; peak vs average'],
        ['High-level design', 'Diagram, data flow for the two main use cases'],
        ['Data model and APIs', 'Tables or collections, indexes, key endpoints'],
        ['Deep dives', 'Consistency, caching and the hardest race condition'],
        ['Operations', 'Load test results, dashboard, failure tests, runbook'],
      ],
      note: 'Every design choice should have a “because” and a rejected alternative.',
    },
    {
      type: 'steps', title: 'How the design review runs',
      steps: [
        { icon: 'LuFileText', head: 'Document', text: 'Panel reads the design document before the session.' },
        { icon: 'LuNetwork', head: 'Walk-through', text: 'Team traces one request through every box.' },
        { icon: 'LuSearch', head: 'Probe', text: 'Panel asks “what if this doubles?” and “what if this dies?”' },
        { icon: 'LuListChecks', head: 'Actions', text: 'Agree the gaps to close before the Lab 15 defence.' },
      ],
    },
    {
      type: 'table', title: 'Review questions and red flags',
      head: ['Panel asks', 'Strong answer', 'Red flag'],
      widths: [0.3, 0.4, 0.3],
      rows: [
        ['Traffic doubles tomorrow?', 'Stateless APIs scale out; the database is the limit, here is why', '“Add more servers”'],
        ['Two users take the last seat?', 'Atomic conditional UPDATE; hold with expiry', 'Check, then write'],
        ['Redis goes down?', 'Fall back to Postgres; slower, still correct', 'Whole site fails'],
        ['Replica lags 5 seconds?', 'Reads that must be fresh go to the primary', 'Never thought about it'],
        ['Worker crashes mid-job?', 'Job retried; handler is idempotent', 'E-mail sent twice'],
      ],
      note: 'The best answers quote a number from your own load test.',
    },
    {
      type: 'code', title: 'Compose file: the parts the panel looks for', lang: 'yaml', file: 'docker-compose.yml',
      code: `services:
  nginx:
    image: nginx:1.27
    ports: ["80:80"]
    depends_on: [booking]
  booking:
    build: ./booking
    deploy: { replicas: 2 }
    environment:
      DB_WRITE_URL: postgres://app@pg-primary/booking
      DB_READ_URL: postgres://app@pg-replica/booking
      REDIS_URL: redis://redis:6379
    healthcheck:
      test: ["CMD", "wget", "-qO-", "localhost:3000/healthz"]
  pg-primary: { image: postgres:16 }
  pg-replica: { image: postgres:16 }   # streaming replica
  redis: { image: redis:7 }
  notifier: { build: ./notifier }
  prometheus: { image: prom/prometheus }
  grafana: { image: grafana/grafana, ports: ["3001:3000"] }`,
      codeW: 8.4,
      points: ['Two booking replicas behind Nginx.', 'Separate write and read URLs.', 'Health checks on every service.'],
    },
    {
      type: 'code', title: 'Metrics every service exposes', lang: 'js', file: 'metrics.ts',
      code: `import client from 'prom-client';

client.collectDefaultMetrics();
const duration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Request latency',
  labelNames: ['route', 'status'],
  buckets: [0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5],
});

export function timed(req, res, next) {
  const end = duration.startTimer();
  res.on('finish', () =>
    end({ route: req.route?.path ?? 'unknown',
          status: String(res.statusCode) }));
  next();
}

app.use(timed);
app.get('/metrics', async (_req, res) =>
  res.type('text/plain').send(await client.register.metrics()));`,
      codeW: 8.4,
      points: ['One histogram gives rate, errors, latency.', 'Route label, not the raw URL.', 'Prometheus scrapes /metrics.'],
    },
    {
      type: 'table', title: 'The four golden signals on one dashboard',
      head: ['Signal', 'Panel', 'PromQL (sketch)'],
      widths: [0.16, 0.3, 0.54],
      rows: [
        ['Traffic', 'Requests per second', 'sum(rate(http_request_duration_seconds_count[1m]))'],
        ['Errors', 'Share of 5xx responses', 'sum(rate(…_count{status=~"5.."}[1m])) / sum(rate(…_count[1m]))'],
        ['Latency', 'p95 by route', 'histogram_quantile(0.95, sum by (le, route) (rate(…_bucket[1m])))'],
        ['Saturation', 'CPU, DB connections, queue depth', 'pg pool in use; BullMQ waiting jobs; container CPU'],
      ],
      note: 'Add two capstone-specific panels: replication lag and cache hit ratio.',
    },
    {
      type: 'code', title: 'Load test: the booking flow in k6', lang: 'js', file: 'load.js',
      code: `import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [{ duration: '1m', target: 100 },   // ramp up
           { duration: '3m', target: 400 },   // towards the knee
           { duration: '1m', target: 0 }],
  thresholds: { http_req_duration: ['p(95)<300'],   // ms
                http_req_failed: ['rate<0.01'] },
};
const H = { headers: { 'Content-Type': 'application/json' } };
const fine = (x) => [201, 409].includes(x.status);

export default function () {
  http.get('http://localhost/api/shows/show-42/seats');
  const seat = \`A\${Math.ceil(Math.random() * 200)}\`;
  const r = http.post('http://localhost/api/holds',
    JSON.stringify({ show: 'show-42', seat }), H);
  check(r, { 'held or taken': fine });
  sleep(1);
}`,
      codeW: 8.4,
      points: ['Thresholds fail the run if broken.', '409 “seat taken” is a correct answer.', 'Ramp to find the knee.'],
    },
    {
      type: 'diagram', title: 'k6 summary at the end of a run',
      visual: { kind: 'terminal', title: 'k6 run load.js', lines: ['✓ held or taken', 'http_req_duration p(95)=212ms', 'http_req_failed   0.21%', 'http_reqs  58,140  193/s', 'vus_max    400', '✓ all thresholds passed'] },
      side: { head: 'Put in the report', items: ['VUs, duration, hardware.', 'p95, error rate, throughput.', 'A dashboard screenshot.', 'Numbers here are illustrative.'] },
    },
    {
      type: 'diagram', title: 'Finding the knee',
      visual: { kind: 'chart', type: 'line', title: 'Hold endpoint p95 (ms, illustrative)', xTitle: 'Virtual users', data: [
        { name: 'p95', labels: ['50', '100', '200', '400', '600', '800'], values: [80, 90, 120, 210, 480, 950] },
      ] },
      side: { head: 'How to read it', items: ['Flat, then a sharp bend: the knee.', 'Here around 400 users.', 'Check which resource saturated.', 'State capacity below the knee.'] },
    },
    {
      type: 'keyidea', icon: 'LuGauge',
      statement: 'Capacity is the load you can carry while meeting your latency target, with headroom left for surprises. If p95 crosses 300 ms at 450 users, plan for about 300: the gap covers retries, slow queries and the next feature. Then name what saturated first and what you would change.',
      sub: 'Typical first bottlenecks: database connections, a missing index, or one hot Redis key.',
    },
    {
      type: 'table', title: 'Failure injection: what the panel may break',
      head: ['Panel kills', 'Expected behaviour', 'Dashboard shows'],
      widths: [0.22, 0.42, 0.36],
      rows: [
        ['One booking instance', 'Nginx routes to the other; brief retries', 'Tiny error blip, traffic steady'],
        ['Postgres primary', 'Writes fail, replica promoted, app reconnects', 'Error spike for seconds, p95 jump'],
        ['Redis', 'Cache misses go to Postgres; holds still safe', 'Hit ratio 0, latency up, no errors'],
        ['Notifier worker', 'Jobs wait in the queue, then drain on restart', 'Queue depth climbs, then falls'],
        ['Network: +300 ms to DB', 'Timeouts and circuit breaker open', 'p95 up; breaker state panel'],
      ],
      note: 'Write your prediction before the failure is injected: the panel compares it with what happens.',
    },
    {
      type: 'diagram', title: 'Primary failure, step by step',
      visual: { kind: 'seq', actors: ['Booking API', 'Primary', 'Replica', 'Failover'], msgs: [
        { a: 0, b: 1, t: 'INSERT → refused' },
        { a: 3, b: 1, t: 'health check ×3 fails' },
        { a: 3, b: 2, t: 'promote to primary' },
        { a: 3, b: 0, t: 'new primary is here' },
        { a: 0, b: 2, t: 'retry INSERT → OK' },
      ] },
      side: { head: 'Explain each step', items: ['Detection takes seconds.', 'Writes in flight may fail.', 'Retries need idempotency keys.', 'Rebuild a new replica after.'] },
    },
    {
      type: 'code', title: 'Surviving a failover: retry with an idempotency key', lang: 'js', file: 'holds.ts',
      code: `async function createHold(req, res) {
  const key = req.header('Idempotency-Key');
  if (!key) return res.status(400).send('missing key');
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const r = await db.write.query(
        \`INSERT INTO holds (key, show_id, seat, expires_at)
         VALUES ($1, $2, $3, now() + interval '10 min')
         ON CONFLICT (key) DO NOTHING RETURNING *\`,
        [key, req.body.show, req.body.seat]);
      return res.status(201).json(r.rows[0] ?? { key });
    } catch (e) {
      if (!isConnectionError(e) || attempt === 4) throw e;
      await sleep(200 * 2 ** attempt);   // 400, 800, 1600 ms
    }
  }
}`,
      codeW: 8.4,
      points: ['Same key, same result: safe to retry.', 'Back off while failover completes.', 'Give up after about 3 seconds.'],
    },
    {
      type: 'table', title: 'A one-page runbook entry',
      head: ['Field', 'Example: database primary down'],
      widths: [0.22, 0.78],
      rows: [
        ['Symptom', '5xx on POST /holds; “connection refused” in booking logs'],
        ['Check', 'Replication panel; failover manager status; which node is primary'],
        ['Act', 'Confirm promotion; if stuck, promote replica by hand; restart booking pods'],
        ['Verify', 'Error rate back under 1%; p95 under 300 ms; holds succeed'],
        ['Follow up', 'Rebuild a replica; write the incident note with a timeline'],
      ],
      note: 'Show one runbook entry in the defence; it tells the panel you planned for failure.',
    },
    {
      type: 'mistakes', title: 'Defence mistakes',
      items: [
        { bad: 'Load-testing only the health endpoint.', fix: 'Numbers mean nothing. Test the real booking flow with writes.' },
        { bad: 'A dashboard with 30 panels and no golden signals.', fix: 'Nobody can read it live. Four signals first, extras below.' },
        { bad: 'Guessing what a failure will do.', fix: 'Panel sees it. Rehearse each failure once before the defence.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'p95 is 90 ms at 100 users, 210 ms at 400, 950 ms at 800. Target is 300 ms. A safe stated capacity is about…', options: ['800 users', '600 users', '300 users', '50 users'], answer: 2, why: 'The knee is near 400; stating about 300 leaves headroom under the 300 ms target.' },
      { q: 'Redis is killed and seat holds keep working, only slower. This shows…', options: ['Redis was unused', 'Cache-aside with Postgres as the source of truth', 'A bug', 'Sharding'], answer: 1, why: 'The cache only speeds reads; correctness lives in the database, so losing Redis costs latency, not data.' },
    ] },
    {
      type: 'keyidea', icon: 'LuMessageSquare',
      statement: 'The mock interview mirrors a real HLD or LLD round: 45 minutes, one open problem, one interviewer with a rubric. You are marked less on the final diagram than on how you got there: clarifying, estimating, choosing with reasons and adapting when the interviewer adds a twist.',
      sub: 'Pairs swap roles: each student interviews once and is interviewed once, using the same rubric.',
    },
    {
      type: 'table', title: 'A 45-minute HLD round',
      head: ['Minutes', 'Phase', 'What good looks like'],
      widths: [0.14, 0.24, 0.62],
      rows: [
        ['0–5', 'Requirements', 'Core features, users, what must never fail, what is out of scope'],
        ['5–10', 'Estimates', 'Requests per second at peak, storage per year, read/write ratio'],
        ['10–20', 'API and data', 'Key endpoints; tables or documents with their keys'],
        ['20–30', 'High-level design', 'Boxes and arrows for the two main flows'],
        ['30–40', 'Deep dive', 'The hardest part: hot keys, consistency, fan-out'],
        ['40–45', 'Wrap-up', 'Bottlenecks, failures, what you would do next'],
      ],
      note: 'Say the time out loud at each phase: running out of time before the deep dive is the most common failure.',
    },
    {
      type: 'stat', title: 'Estimating Instagram-lite in two minutes',
      lead: '10 million daily users, 20 feed views and 0.2 uploads each, 2 MB a photo (illustrative):',
      stats: [
        { value: '≈ 2,300/s', label: 'average feed reads (200M a day ÷ 86,400 s)' },
        { value: '≈ 7,000/s', label: 'peak feed reads at three times the average' },
        { value: '4 TB/day', label: 'new photos (2M uploads × 2 MB): object storage and a CDN' },
      ],
    },
    {
      type: 'table', title: 'HLD rubric used in the mock',
      head: ['Area', 'Strong (2)', 'Weak (0)'],
      widths: [0.22, 0.44, 0.34],
      rows: [
        ['Requirements', 'Asks, writes down, agrees scope', 'Starts drawing at once'],
        ['Estimation', 'Rounded numbers that drive choices', 'Skipped or never used'],
        ['Design', 'Clear flows; each box justified', 'Buzzword boxes'],
        ['Deep dive', 'Finds and solves the hard part', 'Stays at the surface'],
        ['Trade-offs', 'Names what each choice costs', 'One option only'],
        ['Communication', 'Thinks aloud; adapts to hints', 'Silent or defensive'],
      ],
      note: 'Score out of 12; the interviewer writes one strength and one thing to practise.',
    },
    {
      type: 'table', title: 'LLD prompts for the mock',
      head: ['Prompt', 'What it tests'],
      widths: [0.34, 0.66],
      rows: [
        ['Seat booking with holds', 'Entities, state machine for a seat, concurrency'],
        ['Rate limiter library', 'Strategy pattern for token bucket vs sliding window'],
        ['Parking lot', 'Class design, extensibility for new vehicle types'],
        ['Notification service', 'Observer or pub-sub, retries, channel plug-ins'],
      ],
      note: 'LLD rounds are 45–60 minutes and usually end with runnable code for the core classes.',
    },
    {
      type: 'code', title: 'LLD sketch: seat booking', lang: 'js', file: 'booking.ts',
      code: `type SeatState = 'FREE' | 'HELD' | 'BOOKED';

interface SeatLock {           // Redis, Postgres or memory
  hold(show: string, seat: string, ttl: number): Promise<boolean>;
  release(show: string, seat: string): Promise<void>;
}

class BookingService {
  constructor(private lock: SeatLock,
              private pay: PaymentGateway) {}

  async book(show: string, seat: string, user: User) {
    if (!(await this.lock.hold(show, seat, 600)))
      throw new SeatTakenError(seat);
    const ok = await this.pay.charge(user, priceOf(show, seat));
    if (!ok) await this.lock.release(show, seat);
    return ok ? confirm(show, seat, user) : null;
  }
}`,
      codeW: 8.4,
      points: ['Seat states as a union type.', 'Lock behind an interface (DIP).', 'Release the hold if payment fails.'],
    },
    {
      type: 'cards', title: 'Interview habits that score',
      cards: [
        { icon: 'LuMessageCircle', head: 'Clarify first', text: 'Two or three questions before any box. Write the answers down.' },
        { icon: 'LuCalculator', head: 'Use your numbers', text: 'Let the estimate decide: 7,000 reads per second means a cache.' },
        { icon: 'LuScale', head: 'Name trade-offs', text: '“Fan-out on write is fast to read but costly for celebrities.”' },
        { icon: 'LuRefreshCw', head: 'Welcome twists', text: 'When the interviewer changes a requirement, adapt, don’t defend.' },
      ],
    },
    {
      type: 'table', title: 'Lab 15: the 15-minute defence',
      head: ['Minutes', 'Content'],
      widths: [0.16, 0.84],
      rows: [
        ['0–3', 'Problem, requirements and the architecture diagram'],
        ['3–6', 'Live k6 run with the Grafana dashboard on screen'],
        ['6–10', 'Panel injects a failure; team predicts, watches and explains'],
        ['10–13', 'Deep dive: the hardest consistency or scaling problem'],
        ['13–15', 'Capacity statement, known limits, what you would change'],
      ],
      note: 'One member drives the terminal, one the dashboard, one explains; the panel may ask anyone.',
    },
    {
      type: 'table', title: 'How Lab 15 is marked',
      head: ['Part', 'Marks', 'What the panel looks for'],
      widths: [0.26, 0.12, 0.62],
      rows: [
        ['Design and document', '5', 'Required parts present and justified; clear trade-offs'],
        ['Load test and capacity', '4', 'Real flow tested; knee found; capacity with headroom'],
        ['Dashboard', '3', 'Golden signals plus replication lag and cache panels'],
        ['Failure handling', '5', 'Correct prediction, visible on the dashboard, clean recovery'],
        ['Individual questions', '3', 'Each member explains design and code'],
      ],
      note: 'Total 20, illustrative split. Your trainer confirms the final scheme.',
    },
    {
      type: 'diagram', title: 'The course in one loop',
      visual: { kind: 'cycle', center: 'design', hot: 4, items: ['Requirements and estimates', 'Data model and APIs', 'Scale: cache, replicas, queues', 'Measure: load tests, dashboards', 'Break it, then make it resilient'] },
      side: { head: 'Where each week fits', items: ['Weeks 1–4: scaling, caching, data.', 'Weeks 5–7: OOP, SOLID, patterns.', 'Weeks 8–12: APIs, queues, security.', 'Weeks 13–16: shipping and case studies.'] },
    },
    {
      type: 'lab', title: 'Lab 15: capstone defence', ref: 'T45 · Lab 15', time: '2 hours',
      goal: 'Defend the capstone in 15 minutes: live load test, dashboards, a failure injected by the panel, and a deep dive.',
      steps: [
        'Start the stack; open the Grafana dashboard.',
        'Run k6 and talk through the golden signals.',
        'Predict, watch and explain the injected failure.',
        'State capacity and answer individual questions.',
      ],
      deliver: 'Design document, k6 script and results, dashboard JSON and runbook in the repository; panel marks recorded.',
      visual: { kind: 'terminal', title: 'defence', lines: ['$ docker compose up -d', '$ k6 run load.js', 'panel: docker stop pg-primary', 'errors 4.1% for 6 s', 'replica promoted ✓', 'p95 back to 210 ms'] },
    },
  ],
  recap: [
    'The capstone needs a load balancer, cache, replicated database, queue, two services and monitoring, each proved live.',
    'Load-test the real flow with k6, find the knee, and state capacity with headroom.',
    'A dashboard built on traffic, errors, latency and saturation lets you explain an incident as it happens.',
    'Predict every failure before it is injected; retries with idempotency keys make failover safe.',
    'In HLD and LLD rounds, clarify, estimate, justify each choice and adapt to twists; the rubric rewards the process.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Write your predictions for all five failures in the injection table, then test two of them.', 'Estimate a URL shortener for 100M redirects a day in under three minutes.'] },
    { level: 'Core', items: ['Run the mock HLD round on Uber-lite with a classmate, then swap and score each other.', 'Add replication lag and cache hit ratio panels to your dashboard.'] },
    { level: 'Stretch', items: ['Find your capstone’s knee, fix the first bottleneck, and measure the new knee.', 'Write runnable LLD code for a rate limiter with two strategies and tests.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGraduationCap', k: 'After this week', t: 'The course is complete. Revise each week through the design loop for the end-term exam.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 15 capstone defence and mock interview scores recorded.' },
      { icon: 'LuBookOpen', k: 'Keep going', t: 'Placement season: one HLD and one LLD problem a week, timed, with a friend using the rubric.' },
    ],
  },
};
