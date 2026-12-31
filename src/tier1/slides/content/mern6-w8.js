// Tier 1 · Full Stack MERN (6th semester), week 8: Payments, Milestone 1 and DynamoDB. Lectures 22–24.
module.exports = {
  weekTitle: 'Payments, Milestone 1 and DynamoDB',
  outcomes: [
    { icon: 'LuGitMerge', t: 'Run an integration session: merge every branch, agree the API contract and fix what breaks.' },
    { icon: 'LuCreditCard', t: 'Take a payment in Razorpay or Stripe test mode, with the amount set on the server.' },
    { icon: 'LuShieldCheck', t: 'Verify payment signatures and webhooks, and process each webhook once.' },
    { icon: 'LuFlag', t: 'Present Milestone 1: core flows working end to end, and act on the review.' },
    { icon: 'LuDatabase', t: 'Model a capstone feature in DynamoDB from its access patterns, and call it from Next.js.' },
  ],
  roadmap: [
    { icon: 'LuKeyRound', k: 'Week 7', t: 'Auth and security', s: 'JWT, OAuth, Firebase, Cognito, OWASP.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Payments and Milestone 1', s: 'Integration, test payments, DynamoDB.' },
    { icon: 'LuFlaskConical', k: 'Week 9', t: 'Testing and serverless', s: 'Jest, Playwright, Actions, Lambda.' },
    { icon: 'LuRocket', k: 'Weeks 10–16', t: 'Deploy to demo day', s: 'CI/CD, performance, Milestone 2, demo.' },
  ],
  body: [
    // ---------------- Lecture 22 ----------------
    { type: 'divider', n: 22, icon: 'LuGitMerge', topics: ['Integration session', 'How a payment flows', 'Orders and signatures', 'Webhooks, once only'] },
    {
      type: 'keyidea', icon: 'LuGitMerge', title: 'Integrate early, while the changes are small',
      statement: 'Four people building for four weeks on separate branches will not fit together by luck. Today every branch merges into main, the app runs end to end, and the team fixes what breaks together.',
      sub: 'A painful merge now is cheaper than a broken demo at Milestone 1.',
    },
    {
      type: 'table', title: 'Integration checklist',
      head: ['Check', 'What “done” looks like'],
      widths: [0.3, 0.7],
      firstBold: true,
      rows: [
        ['API contract', 'Request and response types shared from one package; no guessing field names'],
        ['Error shape', 'Every route returns { error: string } with the right status code'],
        ['Environment', '.env.example lists every variable; nobody’s laptop has a secret extra'],
        ['Seed data', 'One script fills a fresh database with realistic test data'],
        ['Main is green', 'Lint, type-check and build pass on main after the last merge'],
      ],
      note: 'The trainer reviews the merged app at the end of the session.',
    },
    {
      type: 'diagram', title: 'A Razorpay payment, step by step',
      visual: { kind: 'seq', actors: ['Next.js app', 'Your API', 'Razorpay'], msgs: [
        { a: 0, b: 1, t: 'POST /orders { planId }' },
        { a: 1, b: 2, t: 'orders.create(amount from DB)' },
        { a: 1, b: 0, t: 'orderId, amount, keyId' },
        { a: 0, b: 2, t: 'Checkout: user pays (test mode)' },
        { a: 0, b: 1, t: 'verify(order, payment, signature)', tone: 'good' },
        { a: 2, b: 1, t: 'webhook: payment.captured', tone: 'good' },
      ] },
      side: { head: 'What to notice', items: ['The server decides the amount.', 'The browser never sees the secret key.', 'The signature proves Razorpay sent it.', 'The webhook is the final word.'] },
    },
    {
      type: 'code', title: 'Creating an order on the server', lang: 'js', file: 'routes/orders.ts',
      code: `// rzp = new Razorpay({ key_id, key_secret }), both from .env
router.post("/orders", requireAuth, async (req, res) => {
  const plan = await Plans.findById(req.body.planId); // price from the DB
  if (!plan) return res.status(404).json({ error: "plan not found" });
  const order = await rzp.orders.create({
    amount: plan.pricePaise,              // ₹499 is 49900 paise
    currency: "INR",
    receipt: \`rcpt_\${Date.now()}\`,
    notes: { userId: req.user.id, planId: plan.id },
  });
  await Payments.create({ orderId: order.id, userId: req.user.id,
                          amount: order.amount, status: "created" });
  res.json({ orderId: order.id, amount: order.amount,
             keyId: process.env.RZP_KEY_ID });
});`,
      codeW: 8.6,
      points: ['Amounts are in paise, as integers.', 'The client sends a plan ID, never a price.', 'Save the order before the user pays.', 'Type-checked against the razorpay SDK.'],
    },
    {
      type: 'code', title: 'Verifying the payment signature', lang: 'js', file: 'routes/payments.ts',
      code: `function validSignature(orderId: string, paymentId: string, sig: string) {
  const expected = crypto
    .createHmac("sha256", process.env.RZP_KEY_SECRET!)
    .update(\`\${orderId}|\${paymentId}\`)
    .digest("hex");
  return expected.length === sig.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}

router.post("/payments/verify", requireAuth, async (req, res) => {
  const { razorpay_order_id: o, razorpay_payment_id: p,
          razorpay_signature: s } = req.body;
  if (!validSignature(o, p, s))
    return res.status(400).json({ error: "bad signature" });
  await Payments.updateOne({ orderId: o },
                           { status: "verified", paymentId: p });
  res.json({ ok: true });
});`,
      codeW: 8.6,
      points: ['HMAC-SHA256 of “order|payment”.', 'timingSafeEqual avoids timing leaks.', 'We ran it: good true, tampered false.', 'Unlock access after the webhook too.'],
    },
    {
      type: 'code', title: 'The webhook: verify the raw body, act once', lang: 'js', file: 'webhooks/razorpay.ts',
      code: `app.post("/webhooks/razorpay",
  express.raw({ type: "application/json" }),       // keep the raw bytes
  async (req, res) => {
    const expected = crypto
      .createHmac("sha256", process.env.RZP_WEBHOOK_SECRET!)
      .update(req.body).digest("hex");
    if (req.header("x-razorpay-signature") !== expected)
      return res.sendStatus(400);
    const eventId = req.header("x-razorpay-event-id");
    if (await Events.exists({ eventId })) return res.sendStatus(200);
    const event = JSON.parse(req.body.toString());
    if (event.event === "payment.captured") {
      const p = event.payload.payment.entity;
      await Payments.updateOne({orderId: p.order_id}, { status: "paid" });
    }
    await Events.create({ eventId });
    res.sendStatus(200);
  });`,
      codeW: 8.6,
      points: ['Mount it before express.json().', 'Webhooks retry, so the same event can arrive twice.', 'Seen it before? Reply 200 and stop.', 'Reply quickly; do slow work later.'],
    },
    {
      type: 'compare', title: 'Razorpay or Stripe in test mode',
      cols: [
        { head: 'Razorpay', icon: 'LuIndianRupee', tone: 'acc', items: ['Test keys start rzp_test_', 'Orders API + Checkout script', 'UPI, cards, net banking for India', 'Signature: HMAC of order|payment'] },
        { head: 'Stripe', icon: 'LuCreditCard', tone: 'sky', items: ['Test keys start sk_test_', 'Checkout Session; redirect to Stripe', 'Test card 4242 4242 4242 4242', 'stripe.webhooks.constructEvent(raw, sig, secret)'] },
      ],
      verdict: 'Pick one per team. The pattern is the same: server sets the price, a verified webhook marks it paid.',
    },
    {
      type: 'code', title: 'The same flow with Stripe Checkout', lang: 'js', file: 'routes/stripe.ts',
      code: `const session = await stripe.checkout.sessions.create({
  mode: "payment",
  line_items: [{ quantity: 1, price_data: { currency: "inr",
    unit_amount: plan.pricePaise, product_data: { name: plan.name } } }],
  success_url: \`\${APP_URL}/paid?s={CHECKOUT_SESSION_ID}\`,
  cancel_url: \`\${APP_URL}/plans\`,
});
res.json({ url: session.url });          // the browser redirects here

// webhook, with express.raw():
const event = stripe.webhooks.constructEvent(req.body,
  req.header("stripe-signature")!, process.env.STRIPE_WEBHOOK_SECRET!);
if (event.type === "checkout.session.completed") { /* mark paid */ }`,
      codeW: 8.6,
      points: ['Stripe hosts the payment page.', 'constructEvent throws on a bad signature.', 'stripe listen forwards test webhooks locally.', 'Type-checked against the stripe SDK.'],
    },
    {
      type: 'mistakes', title: 'Payment mistakes that fail the review',
      items: [
        { bad: 'Taking the amount from the request body.', fix: 'Look the price up on the server.' },
        { bad: 'Marking paid in the success callback.', fix: 'Verify the signature; trust the webhook.' },
        { bad: 'express.json() before the webhook.', fix: 'express.raw() on that route only.' },
        { bad: 'A live key, or any key, in Git.', fix: 'Test keys in .env; secrets server-side.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'A user edits the request to send amount: 1 for a ₹499 plan. What stops it?', options: ['Razorpay checks prices', 'The server ignores amounts from the client and reads the plan price', 'HTTPS', 'Nothing'], answer: 1, why: 'The client sends only a plan ID; the server sets the order amount.' },
        { q: 'The same payment.captured webhook arrives twice. What should happen?', options: ['Grant access twice', 'The second is seen by event ID, answered 200, and ignored', 'Return 500', 'Refund one'], answer: 1, why: 'Webhooks retry; handlers must be idempotent.' },
      ],
    },
    // ---------------- Lecture 23 ----------------
    { type: 'divider', n: 23, icon: 'LuFlag', topics: ['What Milestone 1 checks', 'The rubric', 'A ten-minute demo', 'Acting on the review'] },
    {
      type: 'table', title: 'Milestone 1: core flows working end to end',
      head: ['Area', 'Evidence the panel looks for'],
      widths: [0.26, 0.74],
      firstBold: true,
      rows: [
        ['Core flows', 'The two or three main user stories work in the deployed app with real data'],
        ['Auth', 'Sign-up, login, logout and one protected route; roles if the app needs them'],
        ['Payments', 'One payment in test mode, confirmed by a verified webhook'],
        ['Code', 'TypeScript, linting and CI green on main; every change through a pull request'],
        ['Team', 'Every member has merged pull requests on both the front end and the back end'],
      ],
    },
    {
      type: 'table', title: 'The Milestone 1 rubric',
      head: ['Criterion', 'Weight', 'Full marks when'],
      widths: [0.28, 0.14, 0.58],
      firstBold: true,
      rows: [
        ['Working software', '35%', 'Stories pass their acceptance criteria live'],
        ['Code quality', '20%', 'Typed, tested where it matters, readable pull requests'],
        ['Security', '15%', 'Week 7 checklist applied; no secrets in the repository'],
        ['Architecture', '15%', 'Clear diagram; each choice explained with a reason'],
        ['Teamwork', '15%', 'Balanced contribution; reviews with real comments'],
      ],
      note: 'Illustrative weights; the course assessment plan in the Training Hub is final.',
    },
    {
      type: 'steps', title: 'A ten-minute demo that works',
      steps: [
        { icon: 'LuTarget', head: 'Problem (1 min)', text: 'Who it is for; what hurts.' },
        { icon: 'LuMonitorPlay', head: 'Live flow (4 min)', text: 'One user story, start to end.' },
        { icon: 'LuNetwork', head: 'Architecture (3 min)', text: 'Diagram and two decisions.' },
        { icon: 'LuListTodo', head: 'Next (2 min)', text: 'What Milestone 2 adds.' },
      ],
    },
    {
      type: 'cards', title: 'Questions the panel will ask',
      cards: [
        { icon: 'LuCreditCard', head: 'Payments', text: 'What if the webhook never arrives?' },
        { icon: 'LuKeyRound', head: 'Auth', text: 'Where is the refresh token kept, and why?', tone: 'sky' },
        { icon: 'LuDatabase', head: 'Data', text: 'Why this database for this feature?', tone: 'good' },
        { icon: 'LuUsers', head: 'Team', text: 'Show a pull request you reviewed.', tone: 'warn' },
      ],
    },
    {
      type: 'diagram', title: 'Contribution, read from Git',
      visual: { kind: 'terminal', title: 'capstone · main', lines: ['$ git shortlog -sn --no-merges', '    41  Meera', '    37  Kabir', '    35  Isha', '    12  Ravi', '$ gh pr list --state merged', '  ... 64 merged pull requests'] },
      side: { head: 'Reading it', items: ['Commit counts are a hint, not a grade.', 'A gap like Ravi’s starts a conversation.', 'Look at pull requests and reviews too.', 'Invented names and numbers.'] },
    },
    {
      type: 'table', title: 'After the review: turn feedback into issues',
      head: ['Feedback', 'Issue', 'Owner, due'],
      widths: [0.38, 0.38, 0.24],
      firstBold: true,
      rows: [
        ['“Checkout breaks on refresh”', 'Persist order ID; resume checkout', 'Kabir, week 9'],
        ['“No tests on the payment route”', 'Supertest for verify and webhook', 'Isha, week 9'],
        ['“Diagram out of date”', 'Redraw with DynamoDB and Cognito', 'Meera, week 9'],
        ['“Front-end only for Ravi”', 'Ravi owns the DynamoDB feature', 'Ravi, week 8'],
      ],
      note: 'Every item becomes a GitHub issue with an owner and a week.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Ten minutes, and the live demo breaks. Best plan?', options: ['Debug live', 'Switch to a short recorded run, then explain the cause', 'Skip to questions', 'Stop the demo'], answer: 1, why: 'Have a backup recording; then show you understand the failure.' },
        { q: 'Which is the best evidence for “teamwork”?', options: ['Commit counts alone', 'Merged pull requests and real review comments from everyone', 'A group photo', 'Lines of code'], answer: 1, why: 'Reviews and owned features show how the team actually worked.' },
      ],
    },
    // ---------------- Lecture 24 ----------------
    { type: 'divider', n: 24, icon: 'LuDatabase', topics: ['Access patterns first', 'Partition and sort keys', 'Single-table design; GSIs', 'SDK, limits and cost'] },
    {
      type: 'keyidea', icon: 'LuDatabase', title: 'In DynamoDB, list the questions before the tables',
      statement: 'A relational or MongoDB schema follows the data, and queries adapt. DynamoDB is the other way round: you list every question the app asks, then shape the keys so each one is a single fast Query.',
      sub: 'No joins and no ad-hoc queries, in exchange for steady speed at any scale.',
    },
    {
      type: 'table', title: 'Step 1: the access patterns of one feature',
      head: ['#', 'Access pattern', 'How often', 'Key design'],
      widths: [0.07, 0.43, 0.16, 0.34],
      firstBold: true,
      rows: [
        ['1', 'Get a user’s profile', 'Every page', 'PK = USER#id, SK = PROFILE'],
        ['2', 'List a user’s orders, newest first', 'Often', 'PK = USER#id, SK begins ORDER#'],
        ['3', 'Get one order by its ID', 'Webhooks', 'GSI1: GSI1PK = ORDER#id'],
        ['4', 'Mark an order paid', 'Per payment', 'Update by its full key'],
      ],
      note: 'The capstone’s orders feature. Write this table before any code.',
    },
    {
      type: 'table', title: 'Step 2: one table, many item types',
      head: ['PK', 'SK', 'GSI1PK', 'Attributes'],
      widths: [0.16, 0.34, 0.17, 0.33],
      firstBold: true,
      rows: [
        ['USER#u7', 'PROFILE', '—', 'name: Asha, plan: pro'],
        ['USER#u7', 'ORDER#2027-03-10#o42', 'ORDER#o42', 'total: 49900, status: paid'],
        ['USER#u7', 'ORDER#2027-03-02#o31', 'ORDER#o31', 'total: 19900, status: paid'],
        ['USER#u9', 'PROFILE', '—', 'name: Neel, plan: free'],
      ],
      note: 'Query PK = USER#u7 with SK begins_with ORDER# returns both of Asha’s orders, sorted by date (ISO dates sort as text). GSI1 finds an order by its ID.',
    },
    {
      type: 'table', title: 'The vocabulary',
      head: ['Term', 'Meaning'],
      widths: [0.28, 0.72],
      firstBold: true,
      rows: [
        ['Partition key (PK)', 'Picks the partition; Query needs an exact value'],
        ['Sort key (SK)', 'Orders items within a partition; supports begins_with, between, < and >'],
        ['Query', 'Reads one partition by key: fast and cheap'],
        ['Scan', 'Reads the whole table: slow and costly; avoid in app code'],
        ['GSI', 'A second set of keys, kept in sync for you, for another access pattern'],
        ['On-demand', 'Pay per request; no capacity to plan'],
      ],
    },
    {
      type: 'code', title: 'Querying from the Next.js API', lang: 'js', file: 'lib/orders.ts',
      code: `import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand } from "@aws-sdk/lib-dynamodb";
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.TABLE_NAME!;
type Key = Record<string, any>;

export async function listOrders(userId: string, cursor?: Key) {
  const out = await ddb.send(new QueryCommand({
    TableName: TABLE,
    KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
    ExpressionAttributeValues: { ":pk": \`USER#\${userId}\`, ":sk": "ORDER#" },
    ScanIndexForward: false,               // newest first
    Limit: 20,
    ExclusiveStartKey: cursor,             // from the last page
  }));
  return { items: out.Items ?? [], next: out.LastEvaluatedKey };
}`,
      codeW: 8.8,
      points: ['Document client: plain JS objects.', 'One Query answers pattern 2.', 'Pages: pass LastEvaluatedKey back.', 'Type-checked against AWS SDK v3.'],
    },
    {
      type: 'code', title: 'Writing safely: never overwrite by accident', lang: 'js', file: 'lib/orders.ts',
      code: `export async function createOrder(user: string, id: string, total: number) {
  const at = new Date().toISOString();
  await ddb.send(new PutCommand({
    TableName: TABLE,
    Item: { PK: \`USER#\${user}\`, SK: \`ORDER#\${at}#\${id}\`, type: "order",
            orderId: id, total, status: "created",
            GSI1PK: \`ORDER#\${id}\`, GSI1SK: "ORDER" },
    ConditionExpression: "attribute_not_exists(PK)",   // never overwrite
  }));
}
// app/api/orders/route.ts
export async function GET(req: Request) {
  const user = await requireUser(req);                 // Cognito, week 7
  return Response.json(await listOrders(user.id));
}`,
      codeW: 8.8,
      points: ['Put replaces silently without a condition.', 'GSI1 keys make pattern 3 a Query.', 'The route handler stays thin.', 'Credentials come from the IAM role.'],
    },
    {
      type: 'compare', title: 'DynamoDB or MongoDB Atlas for a feature',
      cols: [
        { head: 'DynamoDB', icon: 'LuZap', tone: 'acc', items: ['Known, stable access patterns', 'Steady latency at any size', 'Pay per request on-demand; idle costs little', 'Items up to 400 KB; 1 MB per Query page'] },
        { head: 'MongoDB Atlas', icon: 'LuLeaf', tone: 'good', items: ['Changing or ad-hoc queries', 'Aggregations, text search, joins with $lookup', 'Pay for a cluster that runs all the time', 'Free M0 cluster for learning'] },
      ],
      verdict: 'Many capstones keep Atlas for most data and move one high-traffic, simple-pattern feature to DynamoDB.',
    },
    {
      type: 'mistakes', title: 'DynamoDB modelling mistakes',
      items: [
        { bad: 'One table per entity, then “joins” in code.', fix: 'Group what is read together under one PK.' },
        { bad: 'Scan with a filter in a route.', fix: 'Add a key or GSI so it is a Query.' },
        { bad: 'A GSI key everyone shares, like STATUS#paid.', fix: 'Spread hot keys; add a date or shard.' },
        { bad: 'Reading only the first page.', fix: 'Loop on LastEvaluatedKey.' },
      ],
    },
    {
      type: 'lab', title: 'Payments in test mode and one DynamoDB feature', ref: 'L22–L24 practice', time: '75 min',
      goal: 'Finish the capstone payment flow in test mode, then move one feature’s data into DynamoDB.',
      steps: [
        'Create order, verify signature, handle the webhook once.',
        'Test a success and a failed payment; both show the right status.',
        'Write the access-pattern table for one feature; design PK, SK and one GSI.',
        'Implement it with the SDK behind a Next.js route; page through results.',
      ],
      deliver: 'Payments in test mode, plus one capstone feature stored in DynamoDB.',
      visual: { kind: 'terminal', title: 'capstone', lines: ['POST /orders        200', 'POST /payments/verify 200', 'webhook captured    200', 'webhook replay      200 (skip)', 'GET /api/orders     20 items', '  next: {PK, SK}'] },
    },
    {
      type: 'quiz', questions: [
        { q: '“List a user’s orders, newest first.” The best DynamoDB design is:', options: ['Scan and sort in code', 'PK = USER#id, SK = ORDER#date, Query with ScanIndexForward false', 'One table per user', 'A GSI on total'], answer: 1, why: 'One partition holds the user’s orders, already sorted by the sort key.' },
        { q: 'A Query returns 20 items and a LastEvaluatedKey. What does that mean?', options: ['An error', 'More items exist; pass it as ExclusiveStartKey for the next page', 'The table is full', 'The GSI is stale'], answer: 1, why: 'DynamoDB pages results; the key marks where to continue.' },
      ],
    },
  ],
  recap: [
    'Integrate every branch early: shared API types, one error shape, a seed script, main green.',
    'The server sets the amount; the browser sends only an ID and never sees a secret key.',
    'Verify signatures with HMAC; trust a verified webhook, and process each event ID once.',
    'Milestone 1 rewards working stories live, clean code, security and balanced teamwork.',
    'DynamoDB: list access patterns, design PK, SK and GSIs so each is one Query, and page results.',
  ],
  practice: [
    { level: 'Warm-up', items: ['A test payment end to end.', 'Write the access-pattern table.'] },
    { level: 'Core', items: ['Idempotent webhook handler.', 'One feature in DynamoDB.'] },
    { level: 'Stretch', items: ['Refunds in test mode.', 'A transaction with TransactWrite.'] },
  ],
  next: {
    cards: [
      { icon: 'LuFlaskConical', k: 'Next week', t: 'Unit, component and API tests; Playwright and GitHub Actions; serverless APIs with Lambda and API Gateway.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Milestone 1 reviewed; payments in test mode; one feature in DynamoDB.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'List three functions in your capstone that most need a unit test.' },
    ],
  },
};
