// Tier 1 · Advanced System Design, week 2: Observability; load testing. Lectures 4–6.
module.exports = {
  weekTitle: 'Observability and load testing',
  outcomes: [
    { icon: 'LuGauge', t: 'Choose the right metrics with RED and USE, and read percentiles from a Prometheus histogram.' },
    { icon: 'LuScrollText', t: 'Write structured logs with correlation IDs that let you follow one request across services.' },
    { icon: 'LuWaypoints', t: 'Explain distributed tracing with OpenTelemetry and how context is propagated.' },
    { icon: 'LuBellRing', t: 'Design SLO-based burn-rate alerts and run a blameless incident review.' },
    { icon: 'LuActivity', t: 'Load-test a service with k6, find the bottleneck and write a capacity plan using Little’s law.' },
  ],
  roadmap: [
    { icon: 'LuRuler', k: 'Week 1', t: 'Foundations and estimation', s: 'Requirements, SLIs and SLOs, back-of-envelope maths.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Observability and load testing', s: 'Metrics, logs, traces, alerts, k6, capacity.' },
    { icon: 'LuDatabase', k: 'Week 3', t: 'Caching and data stores', s: 'Cache patterns, Redis, choosing a database.' },
    { icon: 'LuNetwork', k: 'Weeks 4–16', t: 'Distributed systems in practice', s: 'Queues, sharding, consistency, case studies, mocks.' },
  ],
  body: [
    // ---------------- Lecture 4 ----------------
    { type: 'divider', n: 4, icon: 'LuGauge', topics: ['Monitoring vs observability', 'RED and USE methods', 'Histograms and percentiles', 'Structured logs and correlation IDs'] },
    {
      type: 'concept', title: 'Three signals, three questions',
      lead: 'Monitoring tells you something is wrong. Observability lets you ask why, without shipping new code.',
      bullets: [
        '**Metrics**: cheap numbers over time. Is it broken? How badly?',
        '**Logs**: detailed events. What exactly happened in this request?',
        '**Traces**: one request across services. Where did the time go?',
        'Link them with a shared **trace ID** so you can jump between them.',
      ],
      visual: { kind: 'boxes', nodes: [
        { id: 'm', x: 0, y: 0, w: 30, h: 30, t: 'Metrics', s: 'Prometheus', tone: 'acc' },
        { id: 'l', x: 35, y: 0, w: 30, h: 30, t: 'Logs', s: 'Loki / ELK', tone: 'soft' },
        { id: 't', x: 70, y: 0, w: 30, h: 30, t: 'Traces', s: 'Tempo / Jaeger' },
        { id: 'g', x: 20, y: 68, w: 60, h: 30, t: 'Grafana', s: 'one place to look', tone: 'dark' },
      ], edges: [{ a: 'm', b: 'g' }, { a: 'l', b: 'g' }, { a: 't', b: 'g' }] },
    },
    {
      type: 'compare', title: 'RED for services, USE for resources', vs: true,
      cols: [
        { head: 'RED (per endpoint)', icon: 'LuServer', tone: 'acc', items: ['Rate: requests per second', 'Errors: failed requests per second', 'Duration: latency distribution', 'What users feel'] },
        { head: 'USE (per resource)', icon: 'LuCpu', tone: 'good', items: ['Utilisation: % busy', 'Saturation: queue length, waiting work', 'Errors: device or resource errors', 'Why the service is slow'] },
      ],
      verdict: 'Alert on RED (symptoms users see); debug with USE (causes inside the machine).',
    },
    {
      type: 'diagram', title: 'Why averages lie: look at percentiles',
      visual: { kind: 'chart', type: 'bar', title: 'Latency of one endpoint, ms (illustrative)', data: [{ name: 'ms', labels: ['mean', 'p50', 'p95', 'p99', 'max'], values: [120, 80, 310, 920, 2400] }], yTitle: 'ms' },
      side: { head: 'Read it', items: ['The mean of 120 ms hides a slow tail.', 'p99 = 920 ms: 1 request in 100 waits almost a second.', 'A page with 20 API calls hits the p99 often.', 'Set SLOs on p95 or p99, never the mean.'] },
    },
    {
      type: 'code', title: 'Prometheus histogram and the queries that use it', lang: 'js', file: 'metrics.js + PromQL',
      code: `// Node: prom-client
const latency = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Request latency",
  labelNames: ["route", "method", "status"],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2.5],
});
// middleware: end = latency.startTimer(); end(labels)

# PromQL: p95 latency per route over 5 minutes
histogram_quantile(0.95,
  sum by (le, route) (
    rate(http_request_duration_seconds_bucket[5m])))

# error rate
sum(rate(http_requests_total{status=~"5.."}[5m]))
  / sum(rate(http_requests_total[5m]))`,
      points: ['A histogram counts requests per latency bucket.', 'histogram_quantile estimates percentiles from buckets.', 'Choose buckets around your SLO, e.g. 0.25 s.', 'Avoid labels with many values, like user ID: cardinality explodes.'],
    },
    {
      type: 'code', title: 'Structured logs with a correlation ID', lang: 'js', file: 'logger.js',
      code: `import pino from "pino";
import { randomUUID } from "node:crypto";
const log = pino();

app.use((req, res, next) => {
  req.id = req.get("x-request-id") ?? randomUUID();
  res.set("x-request-id", req.id);
  req.log = log.child({ requestId: req.id, route: req.path });
  next();
});

req.log.info({ orderId, amount }, "payment authorised");
// {"level":30,"requestId":"9f2c…","route":"/pay",
//  "orderId":"A-17","amount":499,"msg":"payment authorised"}`,
      points: ['JSON logs can be searched and filtered by field.', 'Reuse an incoming request ID; otherwise create one.', 'Pass the ID to every downstream call in a header.', 'Never log passwords, tokens or full card numbers.'],
    },
    {
      type: 'mistakes', title: 'Metrics and logging mistakes',
      items: [
        { bad: 'Alerting on average latency.', fix: 'Alert on p95 or p99 against the SLO.' },
        { bad: 'A label per user ID or request ID.', fix: 'Keep labels low-cardinality; put IDs in logs and traces.' },
        { bad: 'console.log("error!") with no context.', fix: 'Structured JSON with request ID, route and error fields.' },
        { bad: 'Logging request bodies with secrets.', fix: 'Redact sensitive fields in the logger configuration.' },
      ],
    },
    // ---------------- Lecture 5 ----------------
    { type: 'divider', n: 5, icon: 'LuWaypoints', topics: ['Distributed tracing', 'OpenTelemetry and context propagation', 'SLO burn-rate alerts', 'On-call and blameless reviews'] },
    {
      type: 'diagram', title: 'One trace, many spans',
      visual: { kind: 'gantt', unit: 'ms', bars: [
        { t: 'GET /checkout (gateway)', start: 0, dur: 480, tone: 'acc' },
        { t: 'auth service', start: 10, dur: 40, tone: 'good' },
        { t: 'cart service', start: 55, dur: 70, tone: 'good' },
        { t: 'pricing service', start: 130, dur: 60, tone: 'good' },
        { t: 'payment service', start: 195, dur: 270, tone: 'bad' },
        { t: 'payment DB query', start: 210, dur: 230, tone: 'warn' },
      ] },
      side: { head: 'Read it', items: ['Each bar is a span; nesting shows who called whom.', 'Payment takes 270 of 480 ms.', 'Inside it, one DB query takes 230 ms: start there.', 'Timings are illustrative.'] },
    },
    {
      type: 'diagram', title: 'Context propagation across services',
      visual: { kind: 'seq', actors: ['Browser', 'Gateway', 'Orders', 'Payments'], msgs: [
        { a: 0, b: 1, t: 'POST /checkout' },
        { a: 1, b: 2, t: 'traceparent: 00-4bf9…-01' },
        { a: 2, b: 3, t: 'traceparent: same trace ID' },
        { a: 3, b: 2, t: '200 OK', dash: true },
        { a: 2, b: 1, t: '201 Created', dash: true },
      ] },
      side: { head: 'How it works', items: ['W3C traceparent header carries trace and span IDs.', 'OpenTelemetry SDKs add and read it automatically.', 'Queues need the ID in message headers too.', 'Logs include the trace ID to link both views.'] },
    },
    {
      type: 'code', title: 'OpenTelemetry in a Node service', lang: 'js', file: 'tracing.js',
      code: `import { NodeSDK } from "@opentelemetry/sdk-node";
import { getNodeAutoInstrumentations }
  from "@opentelemetry/auto-instrumentations-node";
import { OTLPTraceExporter }
  from "@opentelemetry/exporter-trace-otlp-http";

const sdk = new NodeSDK({
  serviceName: "orders",
  traceExporter: new OTLPTraceExporter(),   // to the collector
  instrumentations: [getNodeAutoInstrumentations()],
});
sdk.start();

// a custom span around important work
const span = tracer.startSpan("price-basket");
try { /* ... */ } finally { span.end(); }`,
      points: ['Load this file before the app starts (node --import).', 'Auto-instrumentation covers HTTP, Express, MongoDB, Redis.', 'Send to an OpenTelemetry Collector, then to any back end.', 'Sample in production: e.g. 10% plus every error.'],
    },
    {
      type: 'stat', title: 'Error budgets turn SLOs into numbers',
      lead: 'An SLO of 99.9% successful requests over 30 days allows a fixed amount of failure.',
      stats: [
        { value: '0.1%', label: 'error budget: the share of requests allowed to fail' },
        { value: '43 min', label: 'of full downtime in 30 days uses the whole budget' },
        { value: '14.4×', label: 'burn rate that spends 2% of the budget in one hour: page someone' },
      ],
      note: 'Burn rate = observed error rate ÷ budget rate. A burn rate of 1 spends the budget exactly over 30 days.',
    },
    {
      type: 'table', title: 'Burn-rate alerts: fast and slow',
      head: ['Alert', 'Condition', 'Action'],
      widths: [0.22, 0.48, 0.3],
      firstBold: true,
      rows: [
        ['Fast burn', 'Burn rate > 14.4 over 1 h and over 5 min', 'Page the on-call engineer'],
        ['Medium burn', 'Burn rate > 6 over 6 h and over 30 min', 'Page during working hours'],
        ['Slow burn', 'Burn rate > 1 over 3 days', 'Ticket for the team'],
        ['Not an alert', 'CPU at 85% with users unaffected', 'Dashboard only'],
      ],
      note: 'Two windows per alert: the long one proves it matters, the short one proves it is still happening.',
    },
    {
      type: 'steps', title: 'A blameless incident review',
      steps: [
        { icon: 'LuClock', head: 'Timeline', text: 'What happened, minute by minute, from detection to recovery.' },
        { icon: 'LuSearch', head: 'Causes', text: 'Ask why repeatedly; look for system gaps, not people.' },
        { icon: 'LuTrendingUp', head: 'Impact', text: 'Users affected, error budget used, data at risk.' },
        { icon: 'LuListChecks', head: 'Actions', text: 'Owned, dated fixes: alerts, tests, runbooks, limits.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Which belongs in a trace, not a metric label?', options: ['HTTP status class', 'Route', 'The request ID', 'Service name'], answer: 2, why: 'Request IDs are unique per request: as labels they would explode cardinality.' },
        { q: 'SLO 99.9%. The error rate is 1.44% for an hour. The burn rate is:', options: ['1.44', '14.4', '144', '0.144'], answer: 1, why: '1.44% ÷ 0.1% = 14.4: fast enough to page.' },
      ],
    },
    // ---------------- Lecture 6 ----------------
    { type: 'divider', n: 6, icon: 'LuActivity', topics: ['Types of load test', 'Writing a k6 test', 'Little’s law', 'Finding the bottleneck and planning capacity'] },
    {
      type: 'cards', title: 'Four kinds of load test',
      cards: [
        { icon: 'LuActivity', head: 'Load', text: 'Expected peak traffic for 15–30 minutes. Do we meet the SLO?' },
        { icon: 'LuFlame', head: 'Stress', text: 'Ramp up until it breaks. Where, and how gracefully?', tone: 'warn' },
        { icon: 'LuZap', head: 'Spike', text: 'Sudden 10× jump, like results day. Does autoscaling keep up?', tone: 'sky' },
        { icon: 'LuHourglass', head: 'Soak', text: 'Normal load for hours. Memory leaks, connection exhaustion?', tone: 'good' },
      ],
    },
    {
      type: 'code', title: 'A k6 load test with thresholds', lang: 'js', file: 'checkout.k6.js',
      code: `import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "2m", target: 100 },   // ramp up
    { duration: "10m", target: 100 },  // hold at peak
    { duration: "1m", target: 0 },     // ramp down
  ],
  thresholds: {
    http_req_duration: ["p(95)<300", "p(99)<800"],
    http_req_failed: ["rate<0.001"],
  },
};

export default function () {
  const res = http.get(\`\${__ENV.BASE}/api/rooms?city=Rajpura\`);
  check(res, { "status 200": r => r.status === 200 });
  sleep(1);                           // think time
}`,
      codeW: 8.2,
      points: ['target is the number of virtual users.', 'Thresholds make the run fail if the SLO is missed.', 'sleep models think time between user actions.', 'Run against staging, never production without approval.'],
    },
    {
      type: 'keyidea', icon: 'LuSigma', title: 'Little’s law',
      statement: 'Requests in the system = arrival rate × time each request spends inside.',
      sub: 'L = λ × W. At 500 requests per second and 200 ms each, about 100 requests are in flight at any moment.',
    },
    {
      type: 'diagram', title: 'Finding the knee: throughput vs latency',
      visual: { kind: 'chart', type: 'line', title: 'k6 ramp on staging (illustrative)', data: [
        { name: 'p95 latency, ms', labels: ['100', '200', '300', '400', '500', '600', '700'], values: [90, 95, 105, 130, 210, 520, 1400] },
      ], xTitle: 'requests per second', yTitle: 'ms' },
      side: { head: 'Read it', items: ['Flat until about 400 requests/s, then latency climbs.', 'The knee is where a resource saturates.', 'Check USE metrics there: DB pool, CPU, threads.', 'Plan to run below the knee with headroom.'] },
    },
    {
      type: 'table', title: 'A capacity plan on one page',
      head: ['Item', 'Value', 'How we got it'],
      widths: [0.32, 0.2, 0.48],
      firstBold: true,
      rows: [
        ['Peak demand next term', '900 req/s', 'Last term peak 600 × growth 1.5'],
        ['Safe throughput per pod', '300 req/s', 'Knee at 400, keep 25% headroom'],
        ['Pods needed at peak', '3 + 1 spare', '900 ÷ 300, plus one for failures'],
        ['DB connections', '4 pods × 20', 'Pool size; check the DB limit'],
        ['Bottleneck to fix next', 'Payment query', 'Trace shows 230 ms; add an index'],
      ],
      note: 'All figures are illustrative. Show your working: reviewers check the method, not just the number.',
    },
    {
      type: 'lab', title: 'Practice: observe, load, plan', ref: 'L4–L6 practice', time: '3 lectures',
      goal: 'Instrument a small service, load-test it and write a capacity plan.',
      steps: [
        'Add RED metrics and a latency histogram; build a Grafana panel for p95.',
        'Add JSON logs with request IDs and OpenTelemetry tracing.',
        'Write a k6 test with thresholds; ramp until you find the knee.',
        'Use the trace and USE metrics to name the bottleneck; write a capacity plan.',
      ],
      deliver: 'Load-test report: k6 results, the bottleneck with evidence, and the capacity plan.',
      visual: { kind: 'terminal', title: 'k6 run', lines: ['$ k6 run checkout.k6.js', 'p(95)=284ms  p(99)=731ms', 'http_req_failed 0.04%', 'thresholds: passed'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'At 200 req/s with 0.5 s per request, how many are in flight?', options: ['40', '100', '400', '0.0025'], answer: 1, why: 'Little’s law: 200 × 0.5 = 100.' },
        { q: 'Which test finds a memory leak?', options: ['Spike', 'Stress', 'Soak', 'Smoke'], answer: 2, why: 'A soak test runs normal load for hours, so slow leaks show up.' },
      ],
    },
  ],
  recap: [
    'Metrics say something is wrong, logs say what happened, traces say where the time went.',
    'RED for services, USE for resources; set SLOs on p95 or p99, never the mean.',
    'Structured logs and trace context carry one ID across every service.',
    'Alert on error-budget burn rate with two windows; review incidents without blame.',
    'k6 with thresholds finds the knee; Little’s law and headroom turn it into a capacity plan.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Write 3 PromQL queries: rate, error ratio, p95.', 'Add request IDs to a service.'] },
    { level: 'Core', items: ['k6 test with thresholds.', 'Load-test report with a capacity plan.'] },
    { level: 'Stretch', items: ['Add fast and slow burn-rate alert rules.', 'Write a blameless review of a staged failure.'] },
  ],
  next: {
    cards: [
      { icon: 'LuDatabase', k: 'Next week', t: 'Caching and data stores: cache-aside, write-through, Redis and choosing a database.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Load-test report submitted.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'From your trace, list the three slowest calls and guess which could be cached.' },
    ],
  },
};
