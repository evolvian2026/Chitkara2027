// Tier 1 · Advanced System Design (6th semester), week 1: Estimation and SLOs. Lectures 1–3.
module.exports = {
  weekTitle: 'Estimation and SLOs',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Take the design diagnostic and know how the capstone design document is assessed.' },
    { icon: 'LuScale', t: 'Explain load balancers, caches, SQL vs NoSQL and CAP as trade-offs, not rules.' },
    { icon: 'LuListOrdered', t: 'Run a design interview in six steps: requirements, estimates, API, data model, design, deep dives.' },
    { icon: 'LuCalculator', t: 'Estimate QPS, storage and bandwidth with peak factors, and sanity-check with latency numbers.' },
    { icon: 'LuTarget', t: 'Define SLIs, SLOs and SLAs, compute an error budget and explain what each extra nine costs.' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'This week', t: 'Estimation and SLOs', s: 'Method, trade-offs, numbers and targets.' },
    { icon: 'LuActivity', k: 'Week 2', t: 'Observability; load testing', s: 'Metrics, logs, traces, k6, capacity.' },
    { icon: 'LuCopy', k: 'Week 3', t: 'Replication', s: 'Leaders, followers, lag and consistency.' },
    { icon: 'LuNetwork', k: 'Weeks 4–16', t: 'Distributed systems to defence', s: 'Partitioning, consensus, streaming, cases, design defence.' },
  ],
  body: [
    // ---------------- Lecture 1 ----------------
    { type: 'divider', n: 1, icon: 'LuClipboardCheck', topics: ['The design diagnostic', 'How the course runs', 'Capstone teams and rules', 'The design-document template'] },
    {
      type: 'table', title: 'The design diagnostic',
      head: ['Part', 'What you do', 'What it shows'],
      widths: [0.22, 0.46, 0.32],
      rows: [
        ['Basics quiz', '15 questions on caching, databases, HTTP, queues and load balancing', 'Vocabulary and core ideas'],
        ['Mini-design', '30 minutes: design a URL shortener on one page', 'Whether you structure a design'],
        ['Estimate', 'Rough storage for one year of links', 'Comfort with numbers'],
      ],
      note: 'Not graded for marks. The mini-design is redone in week 16 so you can compare.',
    },
    {
      type: 'concept', title: 'One capstone design, defended at the end',
      lead: 'Each team designs one real system all semester, then defends it before a panel in week 15.',
      bullets: [
        '**Teams of 3 to 4**, one system, one living design document.',
        'Every week adds a section: SLOs, observability, replication, partitioning and more.',
        'Load tests and labs give measured numbers, not guesses.',
        'Week 15: **design defence**. Week 16: mock interviews.',
      ],
      visual: { kind: 'flow', vertical: true, steps: [
        { t: 'Week 1', s: 'problem, users, SLOs', tone: 'soft' },
        { t: 'Weeks 2–7', s: 'observability, data, transactions, events' },
        { t: 'Weeks 8–12', s: 'caching, resilience, multi-region, security' },
        { t: 'Weeks 13–15', s: 'cases, patterns, design defence', tone: 'acc' },
      ] },
    },
    {
      type: 'table', title: 'The design-document template',
      head: ['Section', 'What goes in it'],
      widths: [0.28, 0.72],
      firstBold: true,
      rows: [
        ['Context and goals', 'Users, problem, what is out of scope'],
        ['Requirements', 'Functional list; non-functional targets as SLOs'],
        ['Estimates', 'QPS, storage, bandwidth, with the arithmetic shown'],
        ['API and data model', 'Endpoints, entities, access patterns'],
        ['Architecture', 'Diagram, components, data flow'],
        ['Trade-offs and risks', 'What you chose, what you gave up, what could fail'],
      ],
      note: 'Keep it in the team repository as Markdown; review it like code.',
    },
    // ---------------- Lecture 2 ----------------
    { type: 'divider', n: 2, icon: 'LuScale', topics: ['Load balancers as a trade-off', 'Caches as a trade-off', 'SQL vs NoSQL and CAP', 'The six-step interview method'] },
    {
      type: 'keyidea', icon: 'LuScale', title: 'Key idea',
      statement: 'There are no best components, only trade-offs. Every choice buys something and pays with something else.',
      sub: 'Interviewers reward the reasoning: what you gain, what you lose, and why that suits these requirements.',
    },
    {
      type: 'table', title: 'The basics, restated as trade-offs',
      head: ['Component', 'You gain', 'You pay with'],
      widths: [0.22, 0.38, 0.4],
      firstBold: true,
      rows: [
        ['Load balancer', 'Horizontal scale; failed servers taken out', 'An extra hop; it must be highly available too'],
        ['Cache', 'Lower latency; less database load', 'Stale data; invalidation logic; cold starts'],
        ['SQL database', 'Joins, constraints, transactions', 'Harder to scale writes across machines'],
        ['NoSQL store', 'Easy horizontal scale; flexible records', 'Weaker transactions; design around queries'],
        ['Message queue', 'Absorbs spikes; decouples services', 'Eventual results; duplicates to handle'],
      ],
    },
    {
      type: 'diagram', title: 'CAP: what happens during a network partition',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 30, w: 30, h: 36, t: 'Node A', s: 'balance = ₹500', icon: 'LuServer' },
        { id: 'b', x: 70, y: 30, w: 30, h: 36, t: 'Node B', s: 'balance = ₹500', icon: 'LuServer' },
        { id: 'x', x: 40, y: 38, w: 20, h: 20, t: 'link down', tone: 'bad' },
      ], caption: 'A write reaches A. B cannot hear about it.' },
      side: { head: 'B must choose', items: ['**CP**: refuse reads until it can confirm. Correct but unavailable.', '**AP**: answer with ₹500. Available but possibly stale.', 'Without a partition, you can have both.', 'PACELC adds: even without one, latency vs consistency.'] },
    },
    {
      type: 'steps', title: 'The six-step design interview method',
      steps: [
        { icon: 'LuListChecks', head: '1 Requirements', text: 'Functional and non-functional; agree scope in 5 minutes.' },
        { icon: 'LuCalculator', head: '2 Estimates', text: 'QPS, storage, bandwidth: just enough to size the design.' },
        { icon: 'LuPlug', head: '3–4 API and data', text: 'Key endpoints; entities and how they are read.' },
        { icon: 'LuSearch', head: '5–6 Design, deep dive', text: 'Simple diagram first, then scale the hardest part.' },
      ],
    },
    {
      type: 'table', title: 'A 45-minute interview, minute by minute',
      head: ['Minutes', 'Step', 'Say out loud'],
      widths: [0.14, 0.26, 0.6],
      rows: [
        ['0–5', 'Requirements', '“Which features matter most? How many users? Read-heavy or write-heavy?”'],
        ['5–10', 'Estimates', '“10 M daily users, 20 reads each: about 2,300 reads per second, 7,000 at peak.”'],
        ['10–15', 'API and data model', '“POST /links returns a code; GET /{code} redirects.”'],
        ['15–30', 'High-level design', '“Client, load balancer, stateless app, cache, database.”'],
        ['30–45', 'Deep dives', '“Hot keys, cache misses, failover, what I would monitor.”'],
      ],
      note: 'Times are a guide. Check with the interviewer before moving on.',
    },
    {
      type: 'mistakes', title: 'Design interview mistakes',
      items: [
        { bad: 'Drawing Kafka and Kubernetes before asking a single question.', fix: 'Spend the first 5 minutes on requirements and scale.' },
        { bad: 'Saying “use NoSQL because it scales” without a reason.', fix: 'Name the access pattern and the trade-off you accept.' },
        { bad: 'Ten minutes of arithmetic to three decimal places.', fix: 'Round hard; an order of magnitude is enough.' },
        { bad: 'Going silent while thinking.', fix: 'Think aloud; the reasoning is what is scored.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'A cache is added in front of a database. What is the main new risk?', options: ['Higher latency', 'Stale data', 'Fewer reads', 'More disk use'], answer: 1, why: 'The cache can serve values that changed in the database.' },
        { q: 'During a partition, a CP system will:', options: ['Answer with possibly stale data', 'Refuse some requests to stay correct', 'Merge both versions later', 'Ignore the partition'], answer: 1, why: 'CP gives up availability to keep consistency while the link is down.' },
      ],
    },
    // ---------------- Lecture 3 ----------------
    { type: 'divider', n: 3, icon: 'LuCalculator', topics: ['QPS from daily users', 'Storage and bandwidth', 'Latency numbers', 'SLI, SLO, SLA and error budgets'] },
    {
      type: 'stat', title: 'Three numbers that make estimates fast',
      lead: 'Memorise these and most estimates become two lines of arithmetic.',
      stats: [
        { value: '≈ 10⁵', label: 'seconds in a day (86,400): divide daily counts by this' },
        { value: '2–3×', label: 'typical peak over average traffic' },
        { value: '2.5 × 10⁶', label: 'seconds in a month: for error budgets' },
      ],
      note: 'Rounded on purpose. Peak factors depend on the product; state your assumption.',
    },
    {
      type: 'code', title: 'Estimate: a link shortener', lang: 'yaml', file: 'estimate.md',
      code: `assumptions:
  daily_active_users: 10 M
  new_links_per_user_per_day: 0.1     # 1 M links/day
  reads_per_link: 100                 # read-heavy
  bytes_per_link: 500                 # URL + code + metadata

write_qps:   1 M / 1e5 s           = ~10 /s   (peak ~30)
read_qps:    100 M / 1e5 s         = ~1,000 /s (peak ~3,000)
storage:     1 M x 500 B x 365     = ~180 GB per year
bandwidth:   3,000 /s x 500 B      = ~1.5 MB/s at peak

conclusion: reads dominate -> cache hot codes;
            one database copes with writes for years`,
      points: ['Write assumptions first so others can challenge them.', 'Divide by about 10⁵ for per second; multiply by a peak factor.', 'Round freely: 86,400 becomes 10⁵.', 'End with what the numbers mean for the design.'],
    },
    {
      type: 'table', title: 'Latency numbers worth knowing',
      head: ['Operation', 'Roughly', 'So what'],
      widths: [0.4, 0.2, 0.4],
      rows: [
        ['Read from memory (1 MB, sequential)', '≈ 10 µs', 'Caches in RAM are very fast'],
        ['Round trip inside a data centre', '≈ 0.5 ms', 'Every service hop costs this'],
        ['Read 1 MB from SSD', '≈ 1 ms', 'Disk is fine for most reads'],
        ['Database query with an index', '≈ 1–10 ms', 'Indexes matter more than hardware'],
        ['Round trip India ↔ US', '≈ 200 ms', 'Put data near users; avoid chatty APIs'],
      ],
      note: 'Orders of magnitude for reasoning, not benchmarks; measure your own system.',
    },
    {
      type: 'diagram', title: 'SLI, SLO and SLA',
      visual: { kind: 'boxes', nodes: [
        { id: 'i', x: 0, y: 30, w: 30, h: 40, t: 'SLI', s: 'what you measure: % of requests < 300 ms', tone: 'soft' },
        { id: 'o', x: 35, y: 30, w: 30, h: 40, t: 'SLO', s: 'your target: 99.9% over 30 days', tone: 'acc' },
        { id: 'a', x: 70, y: 30, w: 30, h: 40, t: 'SLA', s: 'the contract: 99.5% or credits', tone: 'warn' },
      ], edges: [{ a: 'i', b: 'o' }, { a: 'o', b: 'a' }], caption: 'Set the SLO tighter than the SLA so you notice before customers do.' },
      side: { head: 'Good SLIs', items: ['Availability: successful requests ÷ all requests.', 'Latency: share of requests faster than a threshold.', 'Measure where users feel it: at the load balancer.', 'Use percentiles (p95, p99), not averages.'] },
    },
    {
      type: 'table', title: 'The cost of each nine',
      head: ['Availability SLO', 'Downtime allowed per 30 days', 'What it usually takes'],
      widths: [0.24, 0.32, 0.44],
      firstBold: true,
      rows: [
        ['99%', '≈ 7.2 hours', 'One server, manual restarts'],
        ['99.9%', '≈ 43 minutes', 'Redundant servers, health checks, alerts'],
        ['99.99%', '≈ 4.3 minutes', 'Automatic failover, multi-zone, careful deploys'],
        ['99.999%', '≈ 26 seconds', 'Multi-region, chaos testing, large on-call cost'],
      ],
      note: 'Each extra nine cuts allowed downtime by 10× and usually multiplies cost and effort.',
    },
    {
      type: 'diagram', title: 'Error budget: how fast is it burning?',
      visual: { kind: 'chart', type: 'line', title: 'Budget left this month (99.9% SLO, 43 min)', data: [
        { name: 'budget left (min)', labels: ['wk 1', 'wk 2', 'wk 3', 'wk 4'], values: [43, 38, 18, 12] },
      ], yTitle: 'minutes' },
      side: { head: 'Use it to decide', items: ['Budget left: ship features.', 'Budget burning fast (week 3 incident): freeze risky deploys.', 'Budget gone: reliability work first.', 'Numbers are illustrative.'] },
    },
    {
      type: 'code', title: 'Computing an error budget', lang: 'py', file: 'budget.py',
      code: `slo = 0.999
month_s = 30 * 24 * 3600            # 2,592,000 s
budget_s = (1 - slo) * month_s      # 2,592 s = 43.2 min

requests = 50_000_000
allowed_failures = (1 - slo) * requests   # 50,000

failed_so_far = 31_000
used = failed_so_far / allowed_failures   # 0.62
print(f"{used:.0%} of the error budget used")   # 62%`,
      points: ['Budget = (1 − SLO) × the window.', 'Count it in time or in failed requests: same idea.', '62% used by mid-month is a warning sign.', 'Week 2 turns this into burn-rate alerts.'],
    },
    {
      type: 'lab', title: 'Practice: capstone SLOs', ref: 'L2–L3 practice', time: '2 lectures',
      goal: 'Give your capstone measurable targets backed by estimates.',
      steps: [
        'Write your team’s method checklist from the six steps.',
        'Estimate QPS, storage and bandwidth for your capstone, with assumptions.',
        'Choose two SLIs and set an SLO for each; justify the number of nines.',
        'Compute the monthly error budget and add all of it to the design document.',
      ],
      deliver: 'Requirements, estimates and SLO sections of the design document.',
      visual: { kind: 'terminal', title: 'design-doc.md', lines: ['## SLOs', 'availability: 99.9% / 30 days', 'latency: 95% < 300 ms', 'budget: 43 min per month'] },
    },
    {
      type: 'mistakes', title: 'Estimation and SLO mistakes',
      items: [
        { bad: 'Using average traffic to size servers.', fix: 'Size for peak: multiply by 2 to 3, and say so.' },
        { bad: 'Setting a 99.999% SLO for a student project “to be safe”.', fix: 'Pick the lowest target users will accept; nines are expensive.' },
        { bad: 'Measuring latency as an average.', fix: 'Use p95 or p99: averages hide slow users.' },
        { bad: 'SLO equal to the SLA.', fix: 'Keep the SLO tighter so alerts fire before the contract breaks.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: '50 M requests a day. About how many per second on average?', options: ['50', '500', '5,000', '50,000'], answer: 1, why: '50 × 10⁶ ÷ 10⁵ ≈ 500 per second; peak would be 1,000 to 1,500.' },
        { q: 'A 99.9% monthly SLO allows about how much downtime?', options: ['7 hours', '43 minutes', '4 minutes', '26 seconds'], answer: 1, why: '0.1% of about 43,200 minutes is about 43 minutes.' },
      ],
    },
  ],
  recap: [
    'The capstone is one system, one living design document, defended in week 15.',
    'Every component is a trade-off: say what you gain, what you pay and why it fits.',
    'Interviews follow six steps: requirements, estimates, API, data model, design, deep dives.',
    'Estimate with round numbers: divide daily counts by 10⁵ and multiply by a peak factor.',
    'SLIs measure, SLOs target, SLAs promise; the error budget turns reliability into decisions.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Teams formed and template copied.', 'Method checklist written.'] },
    { level: 'Core', items: ['Capstone estimates with assumptions.', 'Two SLIs, SLOs and the error budget.'] },
    { level: 'Stretch', items: ['Estimate a photo-sharing app’s storage for 5 years.', 'Compare the cost of 99.9% and 99.99% for your design.'] },
  ],
  next: {
    cards: [
      { icon: 'LuActivity', k: 'Next week', t: 'Observability and load testing: metrics, logs, traces, alerts, k6 and capacity planning.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Teams formed; capstone SLOs written in the design document.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Install Docker and k6; run the sample service from the course repository.' },
    ],
  },
};
