// Advanced System Design, week 14: case studies (timeline fan-out, ride-hailing geo-matching and trips, food delivery at peak hour); Lab 14 pipeline, kind, HPA and canary. Sessions 27–28.
const B = (id, x, y, w, h, t, tone) => ({ id, x, y, w, h, t, tone: tone || 'soft' });

module.exports = {
  weekTitle: 'Case studies: timelines, rides and peak-hour orders',
  outcomes: [
    { icon: 'LuNewspaper', t: 'Design a social timeline with fan-out on write, fan-out on read and a hybrid for celebrities.' },
    { icon: 'LuMapPin', t: 'Index moving drivers by geography (grid, geohash, hexagons) and estimate location-ping load.' },
    { icon: 'LuLock', t: 'Model long-running trips as workflows and prevent two riders from getting the same driver.' },
    { icon: 'LuUtensils', t: 'Run food orders through an event-driven state machine with retries, a DLQ and ETAs.' },
    { icon: 'LuFlaskConical', t: 'Complete Lab 14: a pipeline that deploys to kind, triggers the HPA and runs a canary with rollback.' },
  ],
  roadmap: [
    { icon: 'LuRocket', k: 'Week 13', t: 'Deployment and LLM apps', s: 'CI/CD, canary, Kubernetes, RAG.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Case studies', s: 'Timelines, rides, peak-hour orders.' },
    { icon: 'LuTriangleAlert', k: 'Week 15', t: 'More case studies', s: 'Live streaming, waiting rooms, outages.' },
    { icon: 'LuFlaskConical', k: 'Lab 14', t: 'Ship it on Kubernetes', s: 'Actions, kind, HPA, canary.' },
  ],
  body: [
    // ---------------- Session 27 ----------------
    { type: 'divider', n: 27, icon: 'LuNewspaper', topics: ['Timeline: fan-out on write vs read', 'Hybrid for celebrity accounts', 'Geo-indexing moving drivers', 'Surge pricing and trip workflows', 'Live tracking and the allocation race'] },
    {
      type: 'keyidea', icon: 'LuNewspaper',
      statement: 'A home timeline shows recent posts from everyone you follow, newest first, in well under a second. Reads outnumber writes by far: people scroll many times for every post they write. The core choice is when to do the work of merging posts: when a post is written, or when a timeline is read.',
      sub: 'Answer to last week’s question: no. Writing one post into 50 million timelines takes minutes and burns resources for people who may never open the app. Celebrities are handled differently.',
    },
    {
      type: 'compare', title: 'Fan-out on write or on read?', vs: true,
      cols: [
        { head: 'Fan-out on write (push)', icon: 'LuSend', tone: 'acc', items: ['On post: add its ID to every follower’s timeline cache', 'Reads are one cache lookup: very fast', 'Writes multiply by follower count', 'Wasted work for inactive followers'] },
        { head: 'Fan-out on read (pull)', icon: 'LuDownload', tone: 'warn', items: ['On read: fetch recent posts of everyone you follow', 'Writes are cheap: store the post once', 'Reads merge hundreds of lists', 'Slow for users who follow many'] },
      ],
      verdict: 'Push suits the many normal accounts; pull suits the few huge ones. Real systems mix the two.',
    },
    {
      type: 'diagram', title: 'Fan-out on write, step by step',
      visual: { kind: 'boxes', nodes: [
        B('u', 0, 38, 14, 22, 'author', 'ghost'),
        B('ps', 20, 38, 18, 22, 'post service', 'acc'),
        B('db', 20, 78, 18, 20, 'posts DB'),
        B('q', 44, 38, 16, 22, 'queue', 'warn'),
        B('fw', 66, 38, 16, 22, 'fan-out workers', 'acc'),
        B('tc', 86, 4, 14, 26, 'timeline cache', 'good'),
        B('g', 86, 70, 14, 22, 'follow graph'),
      ], edges: [
        { a: 'u', b: 'ps' },
        { a: 'ps', b: 'db' },
        { a: 'ps', b: 'q' },
        { a: 'q', b: 'fw' },
        { a: 'fw', b: 'g', t: 'followers' },
        { a: 'fw', b: 'tc', t: 'push ID' },
      ] },
      side: { head: 'What happens', items: ['Save the post once.', 'An event goes on the queue.', 'Workers look up the followers.', 'Prepend the post ID to each list.'] },
    },
    {
      type: 'table', title: 'Back-of-the-envelope: timeline load',
      head: ['Quantity', 'Assumption', 'Result'],
      widths: [0.3, 0.4, 0.3],
      rows: [
        ['Posts per day', '100 M', '≈ 1,200 per second'],
        ['Average followers', '200', '20 B timeline inserts a day'],
        ['Insert rate', '20 B ÷ 86,400 s', '≈ 230,000 per second'],
        ['Timeline reads', '200 M users × 20 opens', '≈ 46,000 per second'],
        ['Cache size', '200 M users × 800 IDs × 8 B', '≈ 1.3 TB of Redis'],
      ],
      note: 'Illustrative numbers. Keep only the latest ~800 IDs per user, and only for users active in the last month.',
    },
    {
      type: 'stat', title: 'Why celebrities break fan-out on write',
      lead: 'One post by an account with 50 million followers:',
      stats: [
        { value: '50 M', label: 'timeline inserts for one post' },
        { value: '~50 s', label: 'at 1 M inserts per second' },
        { value: '0.1%', label: 'of accounts cause most of the load' },
      ],
    },
    {
      type: 'keyidea', icon: 'LuShuffle',
      statement: 'The hybrid: push posts from ordinary accounts into followers’ timeline caches, but do not fan out posts from accounts above a threshold, say 100,000 followers. When a user opens the app, read their cached timeline, fetch recent posts from the few celebrities they follow, and merge the two by time.',
      sub: 'Most users follow only a handful of celebrities, so the read-time merge stays small.',
    },
    {
      type: 'code', title: 'Reading a hybrid timeline', lang: 'js', file: 'timeline.ts',
      code: `async function homeTimeline(userId: string, limit = 50) {
  // 1. pushed IDs from ordinary accounts (newest first)
  const pushed = await redis.lrange(\`tl:\${userId}\`, 0, limit - 1);

  // 2. pull recent posts from followed celebrities
  const celebs = await graph.followedCelebrities(userId);
  const pulled = await Promise.all(
    celebs.map((c) => posts.recentIds(c, limit)));

  // 3. merge by time; IDs are time-ordered (snowflake)
  const ids = [...pushed, ...pulled.flat()]
    .sort((a, b) => (BigInt(b) > BigInt(a) ? 1 : -1))
    .slice(0, limit);

  return posts.hydrate(ids);   // batch-load bodies from cache
}`,
      points: ['Snowflake IDs sort by time.', 'Bodies loaded in one batch.', 'Celebrity posts cached hot.'],
    },
    {
      type: 'table', title: 'Details that make or break the timeline',
      head: ['Issue', 'Approach'],
      widths: [0.3, 0.7],
      rows: [
        ['Inactive users', 'Skip fan-out for them; rebuild their timeline on next login'],
        ['Deleted posts', 'Leave the ID; filter at hydrate time when the body is gone'],
        ['Unfollow', 'Filter at read time; clean the cache lazily'],
        ['Ranking', 'Fetch more candidates than shown, then score them'],
        ['Hot posts', 'Cache post bodies and counters separately from timelines'],
      ],
      note: 'The timeline cache stores IDs, not posts: an edit or delete changes one record, not millions.',
    },
    {
      type: 'mistakes', title: 'Timeline mistakes',
      items: [
        { bad: 'Fanning out every post to every follower synchronously.', fix: 'The author waits minutes. Save, enqueue and fan out in workers.' },
        { bad: 'Storing full post bodies in every timeline.', fix: 'Edits touch millions of copies. Store IDs; hydrate on read.' },
        { bad: 'One threshold for everyone, chosen once.', fix: 'Follower counts change. Re-check and move accounts between modes.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which part of the hybrid is done at read time?', options: ['Posts from ordinary accounts', 'Posts from celebrity accounts', 'All posts', 'None'], answer: 1, why: 'Celebrity posts are pulled and merged when you open the app.' },
      { q: 'Why store post IDs, not bodies, in timeline caches?', options: ['IDs are prettier', 'Edits and deletes change one record, and memory drops', 'Redis cannot store text', 'IDs encrypt the post'], answer: 1, why: 'One body, many references.' },
    ] },
    {
      type: 'keyidea', icon: 'LuMapPin',
      statement: 'A ride-hailing app must answer “which free drivers are within 2 km of this rider?” thousands of times a second, while every driver’s position changes every few seconds. Scanning all drivers is far too slow. Instead, split the map into cells, keep a list of drivers per cell, and search only the rider’s cell and its neighbours.',
      sub: 'The index is mostly in memory and rebuilt continuously from pings; losing a few seconds of it is acceptable.',
    },
    {
      type: 'table', title: 'Ways to index locations',
      head: ['Scheme', 'Idea', 'Good at', 'Watch out'],
      widths: [0.16, 0.34, 0.24, 0.26],
      rows: [
        ['Fixed grid', 'Square cells of, say, 1 km', 'Very simple', 'Dense cities, empty fields'],
        ['Geohash', 'Prefix of a string = area', 'Range queries, Redis GEO', 'Edges between cells'],
        ['Quadtree', 'Split a cell when it gets busy', 'Uneven density', 'Rebalancing as drivers move'],
        ['Hexagons (H3)', 'Hex cells at many sizes', 'Equal-distance neighbours', 'Needs a library'],
      ],
      note: 'Hexagons have six neighbours at the same distance; squares have diagonal neighbours farther away. That makes hexes nicer for surge and demand maps.',
    },
    {
      type: 'diagram', title: 'Search the rider’s cell and its ring',
      visual: { kind: 'grid', rows: [['', 'D', '', '', ''], ['', '', 'D', '', 'D'], ['D', '', 'R', 'D', ''], ['', '', '', '', ''], ['', 'D', '', '', 'D']], hot: [[1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [3, 3]], caption: 'R rider · D free driver · shaded: cells searched first' },
      side: { head: 'Nearest drivers fast', items: ['Look in 9 cells, not the whole city.', 'Two drivers found in the ring.', 'None? Widen to the next ring.', 'Then rank by road ETA, not distance.'] },
    },
    {
      type: 'code', title: 'Driver pings into a geo index', lang: 'js', file: 'locations.ts',
      code: `// each ping: { driverId, lat, lng, status }, every ~4 seconds
async function onPing(p: Ping) {
  if (p.status !== "free") {
    await redis.zrem("drivers:free", p.driverId);
    return;
  }
  await redis.geoadd("drivers:free", p.lng, p.lat, p.driverId);
  await redis.set(\`seen:\${p.driverId}\`, "1", "EX", 15); // alive
}

async function nearbyDrivers(lat: number, lng: number) {
  const ids = await redis.geosearch("drivers:free",
    "FROMLONLAT", lng, lat, "BYRADIUS", 2, "km",
    "ASC", "COUNT", 20);
  // drop drivers whose app went silent
  const alive = await redis.mget(ids.map((id) => \`seen:\${id}\`));
  return ids.filter((_, i) => alive[i] !== null);
}`,
      codeW: 8.4,
      points: ['Redis GEO uses geohashes.', 'Busy drivers leave the index.', 'Silent apps expire in 15 s.'],
    },
    {
      type: 'table', title: 'Estimate: how heavy are location pings?',
      head: ['Quantity', 'Assumption', 'Result'],
      widths: [0.3, 0.4, 0.3],
      rows: [
        ['Online drivers at peak', '1 M', '—'],
        ['Ping interval', 'Every 4 seconds', '250,000 writes per second'],
        ['Size of one ping', '~100 bytes with headers', '≈ 25 MB/s inbound'],
        ['Stored for trip history', '86,400 s × 250 K × 100 B', '≈ 2.2 TB a day raw'],
        ['Rider tracking reads', '300 K riders in trips, every 2 s', '150,000 reads per second'],
      ],
      note: 'Illustrative. Conclusions: shard the index by city, keep only the latest point in memory, batch history to cheap storage.',
    },
    {
      type: 'keyidea', icon: 'LuTrendingUp',
      statement: 'Surge pricing balances supply and demand per area. Every minute, for each hex cell, compare ride requests with free drivers nearby. When demand is far above supply, raise the price multiplier: some riders wait, and drivers move towards the cell. Smooth the changes so prices do not jump every few seconds.',
      sub: 'It is a streaming aggregation: count events per cell per window, then apply a capped, smoothed formula.',
    },
    {
      type: 'table', title: 'Surge per cell, one minute (illustrative)',
      head: ['Cell', 'Requests', 'Free drivers', 'Ratio', 'Multiplier'],
      widths: [0.24, 0.18, 0.2, 0.16, 0.22],
      rows: [
        ['Airport', '120', '80', '1.5', '1.2×'],
        ['Stadium (match ends)', '400', '60', '6.7', '2.5× (cap)'],
        ['Business district', '90', '110', '0.8', '1.0×'],
        ['Railway station', '210', '70', '3.0', '1.8×'],
      ],
      note: 'Caps, smoothing over several minutes and rules for emergencies are business and legal decisions, not just maths.',
    },
    {
      type: 'diagram', title: 'A trip is a long-running workflow',
      visual: { kind: 'boxes', nodes: [
        B('r', 0, 0, 18, 22, 'requested', 'acc'),
        B('m', 27, 0, 18, 22, 'matched', 'acc'),
        B('a', 54, 0, 18, 22, 'arriving', 'acc'),
        B('t', 82, 0, 18, 22, 'in trip', 'acc'),
        B('c', 82, 70, 18, 22, 'completed', 'good'),
        B('p', 54, 70, 18, 22, 'paid', 'good'),
        B('x', 14, 70, 22, 22, 'cancelled', 'bad'),
      ], edges: [
        { a: 'r', b: 'm' },
        { a: 'm', b: 'a' },
        { a: 'a', b: 't' },
        { a: 't', b: 'c', t: 'drop' },
        { a: 'c', b: 'p' },
        { a: 'r', b: 'x', t: 'no driver', dash: true },
        { a: 'a', b: 'x', t: 'rider cancels', dash: true },
      ] },
      side: { head: 'Minutes to an hour', items: ['Each step waits for people.', 'Timers: no driver in 60 s, retry.', 'State saved after every step.', 'A durable workflow engine helps.'] },
    },
    {
      type: 'keyidea', icon: 'LuLock',
      statement: 'The allocation race: the matcher offers driver D to rider A, and a moment later a second matcher instance offers D to rider B. Both accept, and one rider is stranded. The fix is to make “assign this driver” a single atomic claim: only one claim on D can succeed, the other matcher sees failure and tries the next driver.',
      sub: 'Same shape as the seat-booking race from week 12: lock with a TTL, then confirm with a conditional write.',
    },
    {
      type: 'diagram', title: 'Two matchers, one driver',
      visual: { kind: 'seq', actors: ['Matcher 1', 'Matcher 2', 'Redis lock', 'Trips DB'], msgs: [
        { a: 0, b: 2, t: 'SET lock:D NX PX 15000' },
        { a: 2, b: 0, t: 'OK', dash: true },
        { a: 1, b: 2, t: 'SET lock:D NX PX 15000' },
        { a: 2, b: 1, t: 'nil: taken', dash: true },
        { a: 0, b: 3, t: 'assign D if D is free' },
        { a: 1, b: 1, t: 'try next driver' },
      ] },
      side: { head: 'Exactly one winner', items: ['NX: only if not already set.', 'PX: the lock expires if we crash.', 'DB update re-checks D is free.', 'Loser moves on in milliseconds.'] },
    },
    {
      type: 'code', title: 'Claiming a driver safely', lang: 'js', file: 'matcher.ts',
      code: `async function claimDriver(driverId: string, tripId: string) {
  // 1. short lock: only one matcher may offer this driver
  const ok = await redis.set(\`lock:\${driverId}\`, tripId,
    "PX", 15_000, "NX");
  if (ok !== "OK") return false;

  // 2. durable claim: conditional update is the source of truth
  const res = await db.query(
    \`UPDATE drivers SET status = 'offered', trip_id = $1
     WHERE id = $2 AND status = 'free'\`, [tripId, driverId]);
  if (res.rowCount === 1) return true;

  await redis.del(\`lock:\${driverId}\`);   // lost the race in DB
  return false;
}

for (const d of await nearbyDrivers(lat, lng)) {
  if (await claimDriver(d, trip.id)) {
    await offer(d, trip); break;
  }
}`,
      codeW: 8.4,
      points: ['Redis lock: fast filter.', 'SQL WHERE status: the guarantee.', 'Driver declines: release, try next.'],
    },
    {
      type: 'diagram', title: 'Live tracking for the rider',
      visual: { kind: 'boxes', nodes: [
        B('d', 0, 38, 16, 22, 'driver app', 'ghost'),
        B('gw', 24, 38, 18, 22, 'WebSocket gateway', 'acc'),
        B('ls', 50, 38, 18, 22, 'location service', 'acc'),
        B('ps', 50, 78, 18, 20, 'pub/sub', 'warn'),
        B('gw2', 76, 78, 24, 20, 'gateway (rider)', 'acc'),
        B('ri', 82, 30, 18, 22, 'rider app', 'ghost'),
        B('idx', 50, 0, 18, 22, 'geo index'),
      ], edges: [
        { a: 'd', b: 'gw', t: 'ping' },
        { a: 'gw', b: 'ls' },
        { a: 'ls', b: 'idx' },
        { a: 'ls', b: 'ps', t: 'trip:81' },
        { a: 'ps', b: 'gw2' },
        { a: 'gw2', b: 'ri', t: 'push' },
      ] },
      side: { head: 'Only the rider of that trip', items: ['Publish to a channel per trip.', 'Rider’s gateway subscribes to it.', 'No polling: positions are pushed.', 'Smooth the car’s path on the phone.'] },
    },
    {
      type: 'mistakes', title: 'Ride-hailing mistakes',
      items: [
        { bad: 'Writing every ping to the main SQL database.', fix: '250,000 writes a second melts it. Latest point in memory; batch history.' },
        { bad: 'Picking the nearest driver by straight-line distance.', fix: 'A river or one-way street can make it 20 minutes. Rank by road ETA.' },
        { bad: 'Offering one driver to two riders “because it is rare”.', fix: 'At scale rare is every minute. Claim atomically.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: '500 K drivers ping every 5 seconds. Writes per second?', options: ['2,500', '100,000', '2.5 M', '500 K'], answer: 1, why: '500,000 ÷ 5 = 100,000 per second.' },
      { q: 'Why add a conditional DB update after the Redis lock?', options: ['Redis is slow', 'The lock can expire or be lost; the DB is the source of truth', 'SQL is required by law', 'To log the trip'], answer: 1, why: 'Defence in depth: the WHERE status = free check is durable.' },
    ] },
    {
      type: 'lab', title: 'Lab: estimate location-ping load', ref: 'T40–41', time: '45 minutes',
      goal: 'Estimate, on paper and then in a spreadsheet, the write rate, bandwidth, memory and storage needed for live driver locations in one large city, and turn the numbers into design decisions.',
      steps: [
        'State drivers online, ping interval, ping size.',
        'Compute writes/s, MB/s and memory for latest points.',
        'Add riders watching trips and history storage.',
        'Three design decisions the numbers force.',
      ],
      deliver: 'One page of estimates with every assumption written down, and the three decisions; discussed in class.',
      visual: { kind: 'chart', type: 'bar', title: 'Writes per second by ping interval (200 K drivers)', legend: false, data: [
        { name: 'writes/s', labels: ['2 s', '4 s', '8 s', '15 s'], values: [100000, 50000, 25000, 13333] },
      ] },
    },

    // ---------------- Session 28 ----------------
    { type: 'divider', n: 28, icon: 'LuUtensils', topics: ['Food delivery at peak hour', 'Order state machine', 'Events, retries and a DLQ', 'The ETA service', 'Load shedding; Lab 14'] },
    {
      type: 'keyidea', icon: 'LuUtensils',
      statement: 'A food-delivery platform sees most of its day’s orders in two short windows: lunch and dinner. At 8 p.m. on a match day the order rate can be several times the daily average. The design goal is not to survive every spike perfectly, but to keep the core flow, placing, paying and tracking orders, working while extras slow down or switch off.',
      sub: 'Plan for the peak, not the average: capacity, queues and graceful degradation are decided before the evening starts.',
    },
    {
      type: 'diagram', title: 'Orders through the day',
      visual: { kind: 'chart', type: 'line', title: 'Orders per minute in one city (illustrative)', xTitle: 'Hour of day', legend: false, data: [
        { name: 'Orders per minute', labels: ['8', '10', '12', '13', '15', '17', '19', '20', '21', '23'], values: [40, 90, 520, 610, 180, 220, 780, 1150, 840, 210] },
      ] },
      side: { head: 'Reading it', items: ['Lunch peak near 1 p.m.', 'Dinner peak near 8 p.m.: ~1,150/min.', 'About 3× the daily average.', 'Autoscale ahead, not during.'] },
    },
    {
      type: 'diagram', title: 'The order state machine',
      visual: { kind: 'boxes', nodes: [
        B('pl', 0, 0, 18, 22, 'PLACED', 'acc'),
        B('cf', 27, 0, 18, 22, 'CONFIRMED', 'acc'),
        B('pr', 54, 0, 18, 22, 'PREPARING', 'acc'),
        B('pu', 82, 0, 18, 22, 'PICKED_UP', 'acc'),
        B('dl', 82, 70, 18, 22, 'DELIVERED', 'good'),
        B('cx', 27, 70, 22, 22, 'CANCELLED', 'bad'),
      ], edges: [
        { a: 'pl', b: 'cf' },
        { a: 'cf', b: 'pr' },
        { a: 'pr', b: 'pu' },
        { a: 'pu', b: 'dl' },
        { a: 'pl', b: 'cx', t: 'rejected', dash: true },
        { a: 'cf', b: 'cx', t: 'refund', dash: true },
      ] },
      side: { head: 'Rules, not if-statements', items: ['Only listed moves are allowed.', 'Each move emits an event.', 'Cancel after pickup: not allowed.', 'Every service reads the same states.'] },
    },
    {
      type: 'code', title: 'Transitions as data', lang: 'js', file: 'order-state.ts',
      code: `type State = "PLACED" | "CONFIRMED" | "PREPARING"
  | "PICKED_UP" | "DELIVERED" | "CANCELLED";

const allowed: Record<State, State[]> = {
  PLACED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["PICKED_UP"],
  PICKED_UP: ["DELIVERED"],
  DELIVERED: [], CANCELLED: [],
};

async function transition(id: string, from: State, to: State) {
  if (!allowed[from].includes(to)) throw new Error("bad move");
  // optimistic: succeeds only if nobody moved it meanwhile
  const res = await orders.updateOne(
    { _id: id, state: from }, { $set: { state: to } });
  if (res.modifiedCount !== 1) throw new Error("conflict");
  await events.publish("order-events",
    { id, from, to, at: Date.now() });
}`,
      codeW: 8.4,
      points: ['The table is the rulebook.', 'state: from guards races.', 'One event per move.'],
    },
    {
      type: 'diagram', title: 'Event-driven: one event, many reactions',
      visual: { kind: 'boxes', nodes: [
        B('os', 0, 38, 18, 22, 'order service', 'acc'),
        B('t', 28, 38, 18, 22, 'order-events', 'warn'),
        B('rs', 58, 0, 20, 18, 'restaurant app', 'acc'),
        B('da', 58, 26, 20, 18, 'rider assignment', 'acc'),
        B('eta', 58, 52, 20, 18, 'ETA service', 'acc'),
        B('nt', 58, 78, 20, 18, 'notifications', 'acc'),
        B('dlq', 84, 78, 16, 18, 'DLQ', 'bad'),
      ], edges: [
        { a: 'os', b: 't' },
        { a: 't', b: 'rs' },
        { a: 't', b: 'da' },
        { a: 't', b: 'eta' },
        { a: 't', b: 'nt' },
        { a: 'nt', b: 'dlq', dash: true },
      ] },
      side: { head: 'Loosely coupled', items: ['Order service does not call each one.', 'Each consumer has its own offset.', 'A slow consumer only delays itself.', 'Failures park in a dead-letter queue.'] },
    },
    {
      type: 'keyidea', icon: 'LuInbox',
      statement: 'A dead-letter queue (DLQ) holds messages that kept failing after their retries. Without one, a single bad message, a “poison pill”, is retried forever and blocks everything behind it. With one, the consumer moves on, an alert fires, and engineers inspect, fix and replay the parked messages later.',
      sub: 'Retry transient errors with back-off; send permanent errors (bad data) to the DLQ at once.',
    },
    {
      type: 'code', title: 'A consumer with retries and a DLQ', lang: 'js', file: 'notify-consumer.ts',
      code: `const MAX_ATTEMPTS = 5;

async function handle(msg: Message<OrderEvent>) {
  if (await seen.has(msg.id)) return ack(msg);     // idempotent
  try {
    await sendOrderUpdate(msg.body);
    await seen.add(msg.id, { ttlDays: 7 });
    ack(msg);
  } catch (err) {
    const permanent = err instanceof ValidationError;
    if (permanent || msg.attempts >= MAX_ATTEMPTS) {
      await dlq.publish({ ...msg, error: String(err) });
      metrics.increment("notify.dlq");      // alert on this
      ack(msg);
    } else {
      const delay = 2 ** msg.attempts * 1000;   // 2s, 4s...
      await retryLater(msg, delay);
    }
  }
}`,
      codeW: 8.4,
      points: ['Dedup first: retries are safe.', 'Bad data goes straight to DLQ.', 'Alert on DLQ growth.'],
    },
    {
      type: 'table', title: 'What goes into an ETA',
      head: ['Part', 'Estimated from', 'Typical'],
      widths: [0.28, 0.48, 0.24],
      rows: [
        ['Restaurant confirms', 'This restaurant’s recent response times', '1–3 min'],
        ['Food preparation', 'Dish types, kitchen load right now', '10–25 min'],
        ['Rider to restaurant', 'Assigned rider’s road ETA', '3–10 min'],
        ['Restaurant to customer', 'Road ETA with time-of-day traffic', '8–20 min'],
        ['Hand-over and buffer', 'Building, gate, lift; past errors', '2–5 min'],
      ],
      note: 'A model predicts each part; the ETA service recomputes on every order event. Under peak load it can serve slightly stale ETAs from cache.',
    },
    {
      type: 'keyidea', icon: 'LuGauge',
      statement: 'Load shedding means refusing some work early, on purpose, so that the important work still succeeds. When the system is near its limit, answer low-priority requests with 429 or a cached fallback instead of letting every request slow down and time out. Fast failure for some beats slow failure for everyone.',
      sub: 'Decide the priority of every endpoint before the peak, not during the incident.',
    },
    {
      type: 'table', title: 'Who gets served first at 8 p.m.',
      head: ['Priority', 'Examples', 'Under overload'],
      widths: [0.18, 0.48, 0.34],
      rows: [
        ['Critical', 'Checkout, payment, order status, rider location', 'Always served'],
        ['Important', 'Restaurant menu, search, ETA', 'Served from cache if needed'],
        ['Deferrable', 'Ratings, reviews, order history', 'Queued or delayed'],
        ['Optional', 'Recommendations, banners, analytics events', 'Switched off (feature flag)'],
      ],
      note: 'Shedding the bottom two rows can free a large share of capacity without customers noticing much.',
    },
    {
      type: 'code', title: 'A priority-aware load shedder', lang: 'js', file: 'shed.ts',
      code: `const LIMIT = 800;                     // tuned by load tests
let inFlight = 0;

// share of capacity each tier may use before it is refused
const share = { critical: 1.0, important: 0.85,
                deferrable: 0.6, optional: 0.4 } as const;

export const shed = (tier: keyof typeof share) =>
  (req: Request, res: Response, next: NextFunction) => {
    if (inFlight >= LIMIT * share[tier]) {
      metrics.increment(\`shed.\${tier}\`);
      return res.status(429).set("Retry-After", "5")
        .json({ error: "busy, try again shortly" });
    }
    inFlight++;
    res.on("finish", () => inFlight--);
    next();
  };

app.post("/checkout", shed("critical"), checkout);
app.get("/recommendations", shed("optional"), recommend);`,
      codeW: 8.4,
      points: ['Optional work stops first.', 'Checkout keeps full capacity.', 'Retry-After guides clients.'],
    },
    {
      type: 'mistakes', title: 'Peak-hour mistakes',
      items: [
        { bad: 'Autoscaling only when CPU is already at 90%.', fix: 'New pods arrive after the spike. Scale ahead on a schedule too.' },
        { bad: 'Retrying failed calls immediately in a tight loop.', fix: 'Retries multiply the overload. Back off with jitter; cap attempts.' },
        { bad: 'No DLQ: one malformed event blocks the consumer.', fix: 'Everything behind it waits. Park it in a DLQ and alert.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'An order is PICKED_UP. A cancel request arrives. What happens?', options: ['It is cancelled', 'Rejected: not an allowed transition', 'Goes to PLACED', 'DLQ'], answer: 1, why: 'PICKED_UP only allows DELIVERED.' },
      { q: 'Which request should be shed first at peak?', options: ['Payment', 'Order status', 'Recommendations', 'Checkout'], answer: 2, why: 'Optional features go first to protect the core flow.' },
    ] },
    {
      type: 'steps', title: 'Lab 14: ship it on Kubernetes',
      steps: [
        { icon: 'LuWorkflow', head: 'Pipeline', text: 'GitHub Actions: test, build the image, tag it with the commit SHA.' },
        { icon: 'LuBoxes', head: 'Deploy to kind', text: 'Create a kind cluster, load the image, apply Deployment and Service.' },
        { icon: 'LuTrendingUp', head: 'Trigger the HPA', text: 'Generate load; watch replicas grow and shrink.' },
        { icon: 'LuSplit', head: 'Canary', text: 'Send 10% to v2; break it; roll back on the error metric.' },
      ],
    },
    {
      type: 'code', title: 'Lab 14: deploy to kind in Actions', lang: 'yaml', file: '.github/workflows/kind.yml',
      code: `name: deploy-kind
on: [push]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm test
      - run: docker build -t orders-api:\${{ github.sha }} .
      - uses: helm/kind-action@v1          # creates a cluster
      - run: kind load docker-image orders-api:\${{ github.sha }}
          --name chart-testing
      - run: |
          kubectl apply -f k8s/
          kubectl set image deploy/orders-api \\
            api=orders-api:\${{ github.sha }}
          kubectl rollout status deploy/orders-api --timeout=120s
      - run: kubectl get pods -o wide`,
      codeW: 8.4,
      points: ['Image tagged by commit SHA.', 'kind runs inside the CI runner.', 'rollout status fails the job.'],
    },
    {
      type: 'diagram', title: 'Watching the HPA react to load',
      visual: { kind: 'terminal', title: 'kubectl get hpa -w', lines: ['NAME   TARGETS   REPLICAS', 'orders 12%/60%   2', 'orders 140%/60%  2', 'orders 95%/60%   5', 'orders 58%/60%   7', 'orders 20%/60%   3'] },
      side: { head: 'What to record', items: ['Load tool and request rate.', 'Time until new pods were Ready.', 'Peak replicas and CPU.', 'Scale-down delay after load stops.'] },
    },
    {
      type: 'table', title: 'Lab 14: canary and rollback checklist',
      head: ['Step', 'Command or check'],
      widths: [0.3, 0.7],
      rows: [
        ['Deploy v2 beside v1', 'Second Deployment, same labels; 1 of 10 pods is v2'],
        ['Watch the metric', '5xx rate and p95 latency of v2 vs v1 for 5 minutes'],
        ['Break v2 on purpose', 'Env flag makes 20% of v2 requests fail'],
        ['Roll back', 'Scale v2 to 0 or kubectl rollout undo; note the time taken'],
        ['Write it up', 'What triggered the rollback and how long users saw errors'],
      ],
      note: 'Use the rollback criteria table from week 13: decide the thresholds before you start, not after.',
    },
    {
      type: 'lab', title: 'Lab 14: pipeline, kind, HPA and canary', ref: 'T42 · Lab 14', time: '2 hours',
      goal: 'Build a GitHub Actions pipeline that tests and deploys the service to a kind cluster, show the HPA scaling under load, and run a canary release that is rolled back when its error rate crosses the agreed threshold.',
      steps: [
        'Workflow: test, build, load into kind, roll out.',
        'HPA on CPU; load test; record replicas.',
        'Canary v2 at 10%; inject failures.',
        'Roll back; write the timeline and lessons.',
      ],
      deliver: 'Repository with the workflow, k8s manifests, HPA screenshots and a one-page canary report; trainer sign-off.',
      visual: { kind: 'chart', type: 'line', title: 'Error rate during the canary (illustrative)', xTitle: 'Minute', legend: true, data: [
        { name: 'v1 errors %', labels: ['0', '1', '2', '3', '4', '5', '6'], values: [0.3, 0.3, 0.4, 0.3, 0.3, 0.3, 0.3] },
        { name: 'v2 errors %', labels: ['0', '1', '2', '3', '4', '5', '6'], values: [0.3, 0.4, 4.8, 5.2, 0.0, 0.0, 0.0] },
      ] },
    },
  ],
  recap: [
    'Timelines: push for ordinary accounts, pull for celebrities, merge at read; cache IDs, not bodies.',
    'Geo-index drivers in cells (geohash, hexagons); search the rider’s cell and ring; rank by road ETA.',
    'Estimate ping load first: 1 M drivers every 4 s is 250,000 writes a second, so keep only the latest point in memory.',
    'Trips and orders are state machines; claim drivers atomically; guard every transition with the expected state.',
    'Events with retries, idempotency and a DLQ keep consumers moving; at peak, shed optional work to protect checkout.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Estimate timeline inserts per second for 50 M posts a day and 300 average followers.', 'Draw the order state machine with a REFUNDED state added.'] },
    { level: 'Core', items: ['Implement homeTimeline with a fake Redis and test the merge order.', 'Write a consumer that sends a malformed event straight to the DLQ.'] },
    { level: 'Stretch', items: ['Use the H3 library to compute surge per hex from a CSV of requests.', 'Add a scheduled HPA pre-scale before 7 p.m. and measure the difference.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTriangleAlert', k: 'Next week', t: 'More case studies: live streaming to millions, a railway booking waiting room, multi-tenant ingestion, and what big outages teach.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Location-ping estimate discussed; Lab 14 pipeline, HPA and canary report signed off.' },
      { icon: 'LuBookOpen', k: 'Before class', t: '10 million people open a ticket-booking site at exactly 10:00. How do you stop it falling over without turning everyone away?' },
    ],
  },
};
