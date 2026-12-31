// Tier 3 · Advanced System Design (CSE 6th). Source: university course handout "Advanced System Design", 2-0-4, 60 h
// (45 theory lectures + 15 labs, counted as 60 h). Here: 30 sessions of 2 h; each pair of sessions covers three handout
// lectures and one lab (lectures 3k-2 and 3k-1, then lecture 3k plus lab k).
const S = (t, cov, prac, ref) => [t, cov, prac, ref];

const sessions = [
  S('How a request travels; HTTP versions', 'DNS resolution and caching; TCP three-way handshake; TLS 1.3 handshake. HTTP/1.1 vs HTTP/2 (multiplexing) vs HTTP/3 (QUIC); CDNs and reverse proxies.', 'Draw the full path of one request with timings.', 'T1–2'),
  S('Scaling; Lab 1', 'Vertical vs horizontal scaling; stateless services; externalising sessions to Redis or a database.', 'Lab 1: trace one request with curl -v, dig and the DevTools waterfall; time every hop.', 'T3 · Lab 1'),
  S('12-factor and Docker; load balancing', 'Twelve-factor basics (config, logs, disposability); Docker images and containers. Load balancing algorithms: round robin, least connections, IP hash, weighted; L4 vs L7.', 'Pick an algorithm for three scenarios and justify it.', 'T4–5'),
  S('Health checks and SSL termination; Lab 2', 'Active and passive health checks; sticky sessions and their cost; SSL termination at the load balancer.', 'Lab 2: Dockerise the Express app; run 3 replicas with Compose; kill one and observe.', 'T6 · Lab 2'),
  S('Caching I and II', 'Caching layers (browser, CDN, application, database); cache-aside, write-through, write-back; TTL; LRU and LFU eviction. Cache stampede, penetration, avalanche, hot keys; invalidation; HTTP cache headers (Cache-Control, ETag).', 'Choose a caching strategy for a product page and a wallet balance.', 'T7–8'),
  S('SQL vs NoSQL and indexing; Lab 3', 'Relational vs document, key-value, column and graph stores; B-tree indexes and composite indexes (left-prefix rule); normalisation vs denormalisation.', 'Lab 3: Nginx (and HAProxy) in front of 3 replicas; compare algorithms under k6 load; failover drill.', 'T9 · Lab 3'),
  S('ACID, isolation and locking', 'ACID; transactions; isolation levels and the anomalies each prevents (dirty read, non-repeatable read, phantom, lost update); row locks, optimistic vs pessimistic locking; deadlocks and how databases resolve them.', 'Predict the anomaly for four interleavings.', 'T10–11'),
  S('Schema design for booking and wallets; Lab 4', 'Schema design for booking and wallet systems; double-entry ledger; idempotency keys; connection pooling. ST1 covers lectures 1–20.', 'Lab 4: add Redis (ioredis) to the URL shortener; measure latency before and after.', 'T12 · Lab 4'),
  S('Node.js event loop and async', 'Event loop phases; call stack; microtasks vs macrotasks; libuv thread pool. Callbacks to promises to async/await; Promise.all for parallel I/O; worker_threads and the cluster module. Case study 1: Instagram, synchronous handling to async concurrency.', 'Order-of-output quiz on promises and timers.', 'T13–14'),
  S('OOP and TypeScript for LLD; Lab 5', 'OOP pillars in practice; composition over inheritance; TypeScript interfaces, abstract classes and generics.', 'Lab 5: reproduce a dirty read, phantom read, lost update and deadlock in two database terminals, then fix each.', 'T15 · Lab 5'),
  S('SOLID principles', 'Single responsibility, open-closed, Liskov substitution, interface segregation and dependency inversion, each with a before-and-after refactor in TypeScript.', 'Refactor a god class step by step.', 'T16–17'),
  S('UML and unit testing; Lab 6', 'UML class and sequence diagrams; from requirements to entities; unit testing with Jest.', 'Lab 6: fire 500 concurrent booking requests; prove no double booking; add pg pool / PgBouncer.', 'T18 · Lab 6'),
  S('Design patterns: creational, plus key structural and behavioural', 'Creational: Singleton, Factory, Abstract Factory, Builder, Prototype. Added: Strategy, Observer and State (behavioural) and Adapter and Decorator (structural), because the machine-coding problems in lectures 33–35 use them. ST1 syllabus (lectures 1–20) is complete.', 'Payment gateway factory and order builder in TypeScript.', 'T19–20'),
  S('Read replicas and consistency; Lab 7', 'Read replicas; replication lag; strong, eventual and read-your-writes consistency; routing reads after writes.', 'Lab 7: block the event loop and watch lag and p99; parallelise calls with Promise.all; offload CPU work to a worker.', 'T21 · Lab 7'),
  S('Partitioning, sharding and CAP', 'Partitioning vs sharding; choosing a shard key; hot shards; consistent hashing. CAP theorem and what it really constrains; leader election.', 'Pick a shard key for an orders table and justify it.', 'T22–23'),
  S('API design; Lab 8', 'REST resource design; versioning; offset vs cursor pagination.', 'Lab 8: refactor a god class; payment gateway factory and order builder; add a gateway without changing old code; Jest tests.', 'T24 · Lab 8'),
  S('gRPC, GraphQL and rate limiting', 'gRPC with protocol buffers; GraphQL queries and the N+1 problem; when to use each. Rate limiting: token bucket, leaky bucket and sliding window; where to enforce it.', 'Design the rate limits for a public API.', 'T25–26'),
  S('Real-time communication; Lab 9', 'WebSockets vs SSE vs long polling; scaling connections. Case study 5: WhatsApp, handling millions of connections.', 'Lab 9: PostgreSQL primary and replica in Docker; add delay; demonstrate a stale read and fix it.', 'T27 · Lab 9'),
  S('Queues, streams and microservices', 'Queues vs streams (Kafka); pub/sub; retries with backoff; dead-letter queues; at-least-once delivery and idempotent consumers. Monolith vs microservices and when not to split; service discovery; API gateway.', 'Draw an order flow with a queue and a DLQ.', 'T28–29'),
  S('Resilience patterns; Lab 10', 'Timeouts; retries with jitter; circuit breaker states; bulkheads.', 'Lab 10: Redis-backed token bucket; burst of 1000 requests per second; show the 429s.', 'T30 · Lab 10'),
  S('Authentication and web security', 'Sessions vs JWT; refresh token rotation and reuse detection. CORS, CSRF, XSS and SQL injection: how each attack works and its defence.', 'Threat checklist for the capstone system.', 'T31–32'),
  S('Machine coding method; Lab 11', 'Requirements, entities, class diagram, code, tests and the extension round. Parking Lot and Elevator.', 'Lab 11: BullMQ queue with backoff and a DLQ; opossum circuit breaker opening, half-opening and closing.', 'T33 · Lab 11'),
  S('Machine coding: state and concurrency', 'Vending Machine and ATM with the State pattern; Tic-Tac-Toe. BookMyShow seat locking; hotel and cab booking with concurrency control. ST2 syllabus (lectures 21–35) is complete.', 'Vending Machine in TypeScript with Jest tests.', 'T34–35'),
  S('Frontend system design; Lab 12', 'Rendering strategies: CSR, SSR, SSG and ISR (Next.js); Core Web Vitals; code splitting.', 'Lab 12: JWT login with refresh token rotation; replay a used refresh token and block it.', 'T36 · Lab 12'),
  S('Deployment, reliability and DevOps', 'CI/CD with GitHub Actions; blue-green and canary releases; feature flags; Kubernetes basics (pods, services, HPA); backups; RPO and RTO.', 'Plan a canary release with rollback criteria.', 'T37–38'),
  S('LLM apps, RAG and vector databases; Lab 13', 'LLM application architecture; embeddings; the RAG pipeline (chunking, retrieval, generation); vector databases; evaluation and cost.', 'Lab 13: machine-coding round: Parking Lot or Vending Machine with Jest tests and an extension round.', 'T39 · Lab 13'),
  S('Case studies: Twitter and Uber', 'Twitter timeline: fan-out on write vs read; hybrid approach for celebrity accounts. Uber: geo-indexing (grid, hex); surge pricing; long-running trip workflows; Ola-style real-time tracking and the driver-allocation race.', 'Back-of-the-envelope estimate for location pings.', 'T40–41'),
  S('Case study: Swiggy peak hours; Lab 14', 'Event-driven order state machine; DLQ; ETA service; load shedding at peak hour.', 'Lab 14: GitHub Actions pipeline; deploy to kind; trigger the HPA; canary release and rollback.', 'T42 · Lab 14'),
  S('Case studies: traffic spikes and outages', 'Disney+ Hotstar traffic spikes; flash-sale and IRCTC-style inventory races: pre-scaling, autoscaling limits, virtual waiting room, inventory locking. Adobe-style multi-tenant event ingestion and generative-AI job queues; S3 and Facebook outages and blast radius.', 'Design a virtual waiting room.', 'T43–44'),
  S('Capstone design review; Lab 15 defence', 'Case-scale system (Uber-lite, Instagram-lite or BookMyShow-lite) with load balancer, cache, database with replica, queue, two or more services and monitoring; mock HLD and LLD interview with a rubric.', 'Lab 15: capstone defence: load test, dashboards, 15-minute design defence and a failure injected by the panel.', 'T45 · Lab 15'),
];

module.exports = {
  id: 'asd6',
  name: 'Advanced System Design',
  short: 'System Design',
  programs: 'CSE 6th · 30 sessions of 2 h (60 h)',
  outcome: 'Explain how a request is served at scale; design databases, caches, APIs, queues and microservices with resilience and security; write low-level designs in TypeScript with SOLID and design patterns; analyse real-world architectures and defend a design.',
  rhythm: [
    'Follows the handout’s order: request lifecycle, scaling and caching, databases, Node concurrency, OOP and patterns, distributed data, APIs, messaging, microservices, security, machine coding, then modern topics and case studies.',
    'Each pair of sessions covers three handout lectures and one lab: two lectures in the first session, then the third lecture plus the lab.',
    'ST1 covers lectures 1–20 and ST2 lectures 21–35; the end-term examination covers all 45, as the handout sets. Lab 15 is the capstone defence.',
  ],
  handouts: [{ title: 'Advanced System Design', ltp: '2-0-4', credits: 4, hours: 60, theory: '45 lectures', lab: '15 labs (1 h each in the handout’s count)', lang: 'Node.js, TypeScript, Docker, Redis, PostgreSQL, Kafka, k6', assess: 'ST1 (lectures 1–20) 20% · ST2 (21–35) 20% · ETE (full course) 60%' }],
  perWeek: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1],
  weekTitles: ['Request lifecycle; scaling', 'Docker; load balancing', 'Caching; databases', 'Transactions; schemas', 'Event loop; OOP', 'SOLID; UML', 'Patterns; replicas', 'Sharding, CAP; APIs', 'gRPC, rate limits; real-time', 'Queues; resilience', 'Security; machine coding', 'Machine coding; frontend', 'Deployment; LLM apps', 'Case studies I', 'Case studies II', 'Capstone defence'],
  checks: { 7: 'ST1 syllabus complete (L1–20)', 12: 'ST2 syllabus complete (L21–35)', 13: 'Lab 13: machine-coding round', 16: 'Capstone defence' },
  sessions,
  changes: [
    { kind: 'Expansion', text: 'Design patterns (lectures 19–20) list only creational patterns, but the machine-coding problems in lectures 33–35 use the State pattern and need Strategy and Observer. Added Strategy, Observer and State (behavioural) and Adapter and Decorator (structural) to lectures 19–20.' },
    { kind: 'Expansion', text: 'Added the anomalies each isolation level prevents (L10–11), the double-entry ledger and idempotency keys (L12), consistent hashing (L22–23), the GraphQL N+1 problem (L25), at-least-once delivery and idempotent consumers (L28), retries with jitter (L30) and RAG evaluation and cost (L39).' },
    { kind: 'Note', text: 'Scaling databases (lectures 21–23) would sit better right after databases (lectures 9–12), but that would move them from the ST2 window into ST1, changing the university’s sessional-test syllabus. They stay in place and open with a recap of lectures 9–12.' },
  ],
};
