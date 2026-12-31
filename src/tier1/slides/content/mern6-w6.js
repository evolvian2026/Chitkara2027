// Tier 1 · Full Stack MERN (6th semester), week 6: Backend, types and AWS. Lectures 16–18.
module.exports = {
  weekTitle: 'Backend, types and AWS',
  outcomes: [
    { icon: 'LuServer', t: 'Structure an Express API in TypeScript with routes, services and typed errors.' },
    { icon: 'LuDatabase', t: 'Design the capstone’s data: Mongoose schemas, and PostgreSQL where relations matter.' },
    { icon: 'LuWaypoints', t: 'Write a GraphQL schema with queries, mutations and resolvers, and know when to choose it.' },
    { icon: 'LuShieldCheck', t: 'Share one Zod schema between client and server, with tRPC or OpenAPI-generated clients.' },
    { icon: 'LuCloud', t: 'Call AWS from TypeScript with SDK v3, using IAM roles and Parameter Store, never keys in code.' },
  ],
  roadmap: [
    { icon: 'LuLayers', k: 'Week 5', t: 'Next.js', s: 'App router, server components, Server Actions.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Backend, types and AWS', s: 'Express + TS, GraphQL, tRPC, AWS SDK.' },
    { icon: 'LuLock', k: 'Week 7', t: 'Auth and security', s: 'JWT, OAuth, Cognito, OWASP basics.' },
    { icon: 'LuRocket', k: 'Weeks 8–16', t: 'Data on AWS to launch', s: 'DynamoDB, testing, CI/CD, deployment.' },
  ],
  body: [
    // ---------------- Lecture 16 ----------------
    { type: 'divider', n: 16, icon: 'LuServer', topics: ['Express in TypeScript', 'REST design that lasts', 'Mongoose schemas for the capstone', 'PostgreSQL where it fits'] },
    {
      type: 'diagram', title: 'The capstone API, layer by layer',
      visual: { kind: 'filetree', items: [
        { t: 'api/src/', d: 0 },
        { t: 'app.ts', d: 1, s: 'Express app, middleware' },
        { t: 'routes/products.ts', d: 1, s: 'URL → controller' },
        { t: 'controllers/products.ts', d: 1, s: 'HTTP in, HTTP out' },
        { t: 'services/products.ts', d: 1, s: 'business rules' },
        { t: 'models/Product.ts', d: 1, s: 'Mongoose schema' },
        { t: 'lib/errors.ts', d: 1, s: 'AppError, error handler' },
        { t: 'shared/schemas.ts', d: 1, s: 'Zod, used by the web app too' },
      ], nameW: 3.6 },
      side: { head: 'Why layers', items: ['Controllers never touch the database.', 'Services hold rules and can be unit-tested.', 'One error handler gives one error format.', 'shared/ is the contract with the frontend.'] },
    },
    {
      type: 'code', title: 'Typed routes and a typed error', lang: 'js', file: 'controllers/products.ts',
      code: `import type { Request, Response, NextFunction } from "express";
import { createProductSchema, type CreateProduct }
  from "@shared/schemas";

export class AppError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function create(req: Request, res: Response) {
  const input: CreateProduct = createProductSchema.parse(req.body);
  const product = await productService.create(input);
  res.status(201)
     .location(\`/api/products/\${product.id}\`).json(product);
}
// Express 5 forwards rejected promises to the error handler`,
      codeW: 8.6,
      points: ['The type comes from the Zod schema: z.infer.', 'parse throws on bad input → 400 in the handler.', 'Express 5: no try/catch wrapper needed.', 'Location header points at the new resource.'],
    },
    {
      type: 'table', title: 'REST design checklist for the capstone',
      head: ['Rule', 'Good', 'Avoid'],
      widths: [0.3, 0.36, 0.34],
      firstBold: true,
      rows: [
        ['Nouns, plural', 'GET /api/orders/17', 'GET /api/getOrder?id=17'],
        ['Nest one level', 'GET /api/orders/17/items', '/users/3/orders/17/items/2'],
        ['Filter in the query', '?status=paid&page=2&limit=20', 'A new route per filter'],
        ['Version the API', '/api/v1/…', 'Breaking clients silently'],
        ['One error shape', '{ error: { code, message } }', 'Different shapes per route'],
      ],
    },
    {
      type: 'code', title: 'Mongoose schemas for the capstone', lang: 'js', file: 'models/Order.ts',
      code: `const orderItem = new Schema({
  product: { type: Types.ObjectId, ref: "Product", required: true },
  name: String,                 // copied: the order keeps its history
  price: { type: Number, min: 0 },
  qty: { type: Number, min: 1 },
}, { _id: false });

const orderSchema = new Schema({
  user: { type: Types.ObjectId, ref: "User", index: true },
  items: [orderItem],           // embedded: always read together
  status: { type: String, enum: ["pending", "paid", "shipped"] },
}, { timestamps: true });

export type Order = InferSchemaType<typeof orderSchema>;
export const OrderModel = model("Order", orderSchema);`,
      codeW: 8.6,
      points: ['Embed items; reference user and product.', 'Copy name and price: later edits must not change old orders.', 'Index fields you filter by.', 'InferSchemaType gives the TS type.'],
    },
    {
      type: 'compare', title: 'MongoDB or PostgreSQL for each part?',
      cols: [
        { head: 'MongoDB (Mongoose)', icon: 'LuFileJson', tone: 'good', items: ['Documents read as a whole: product, order', 'Flexible attributes per category', 'Fast to change early on', 'Our default for the capstone'] },
        { head: 'PostgreSQL', icon: 'LuTable', tone: 'sky', items: ['Many joins and strict relations', 'Money, stock counts, ledgers', 'Constraints and transactions built in', 'Add it where those needs are real'] },
      ],
      verdict: 'Pick per part, write down why, and keep it to two stores at most.',
    },
    {
      type: 'steps', title: 'Connecting the Next.js app to the API',
      steps: [
        { icon: 'LuSettings', head: 'Base URL', text: 'API_URL from config, not hard-coded per environment.' },
        { icon: 'LuShieldCheck', head: 'CORS', text: 'Allow only the web app’s origin, with credentials.' },
        { icon: 'LuServer', head: 'Server first', text: 'Fetch from server components and Server Actions.' },
        { icon: 'LuCircleAlert', head: 'Errors', text: 'Map the API’s error shape to form and page errors.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Why copy the product name and price into each order item?', options: ['To save a query', 'So old orders stay correct when the product changes', 'Mongoose requires it', 'For indexing'], answer: 1, why: 'An order records what was bought, at that price, at that time.' },
        { q: 'Which URL follows the REST rules best?', options: ['/api/getProducts', '/api/products?category=books', '/api/products/books/list', '/api/productList'], answer: 1, why: 'Plural noun, with filtering in the query string.' },
      ],
    },
    // ---------------- Lecture 17 ----------------
    { type: 'divider', n: 17, icon: 'LuWaypoints', topics: ['GraphQL schema and queries', 'Resolvers with Apollo Server', 'GraphQL or REST?', 'End-to-end types: tRPC or OpenAPI'] },
    {
      type: 'compare', title: 'REST vs GraphQL for one screen',
      cols: [
        { head: 'REST', icon: 'LuServer', tone: 'sky', items: ['GET /orders/17, then /users/3, then /products/…', 'Fixed shape per endpoint', 'HTTP caching just works', 'Simple to secure and monitor'] },
        { head: 'GraphQL', icon: 'LuWaypoints', tone: 'acc', items: ['One POST /graphql with the exact fields', 'Client chooses the shape', 'One typed schema for many clients', 'Needs care: query cost, N+1, caching'] },
      ],
      verdict: 'Use GraphQL when many clients need different shapes of linked data; otherwise REST is simpler.',
    },
    {
      type: 'code', title: 'A schema and resolvers with Apollo Server', lang: 'js', file: 'graphql/server.ts',
      code: `const typeDefs = \`#graphql
  type Product { id: ID!  name: String!  price: Float! }
  type Order { id: ID!  status: String!  items: [Product!]! }
  type Query {
    order(id: ID!): Order
    products(q: String): [Product!]!
  }
  type Mutation { addProduct(name: String!, price: Float!): Product! }
\`;

const resolvers = {
  Query: {
    order: (_, { id }, ctx) => ctx.services.orders.byId(id),
    products: (_, { q }) => productService.list(q ?? ""),
  },
  Mutation: {
    addProduct: (_, args, ctx) => ctx.services.products.create(args),
  },
};
const server = new ApolloServer({ typeDefs, resolvers });`,
      codeW: 8.6,
      points: ['! means the field is never null.', 'Resolvers reuse the same services as REST.', 'ctx carries the user and services.', 'DataLoader batches lookups to avoid N+1.'],
    },
    {
      type: 'code', title: 'Asking for exactly what the screen needs', lang: 'js', file: 'OrderPage.graphql',
      code: `query OrderPage($id: ID!) {
  order(id: $id) {
    status
    items { name price }
  }
}

mutation AddBook {
  addProduct(name: "Clean Code", price: 499) { id name }
}`,
      points: ['No over-fetching: only status, name, price.', 'Variables keep queries reusable.', 'codegen turns queries into TS types.', 'Mutations return the fields to refresh.'],
    },
    {
      type: 'diagram', title: 'One Zod schema, typed from database to button',
      visual: { kind: 'boxes', nodes: [
        { id: 's', x: 32, y: 2, w: 36, h: 24, t: 'shared/schemas.ts', s: 'createProductSchema (Zod)', tone: 'acc' },
        { id: 'c', x: 0, y: 66, w: 30, h: 30, t: 'Next.js form', s: 'React Hook Form + zodResolver' },
        { id: 't', x: 35, y: 66, w: 30, h: 30, t: 'tRPC / REST', s: 'input validated on the server', tone: 'dark' },
        { id: 'o', x: 70, y: 66, w: 30, h: 30, t: 'OpenAPI', s: 'docs + generated client' },
      ], edges: [{ a: 's', b: 'c', t: 'types + rules' }, { a: 's', b: 't', t: 'parse' }, { a: 's', b: 'o', t: 'zod-to-openapi' }] },
      side: { head: 'Change it once', items: ['Rename a field: TypeScript flags every broken caller.', 'Same rules in the form and the API.', 'tRPC: TS on both ends, same repo.', 'OpenAPI: any client, any language.'] },
    },
    {
      type: 'code', title: 'A tRPC procedure', lang: 'js', file: 'server/routers/products.ts',
      code: `export const productRouter = router({
  byId: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(({ input }) => productService.byId(input.id)),

  create: protectedProcedure
    .input(createProductSchema)
    .mutation(({ input, ctx }) =>
      productService.create(input, ctx.user)),
});

// in a client component, fully typed, no codegen:
const { data } = trpc.products.byId.useQuery({ id: "42" });
//      ^? Product | undefined`,
      codeW: 8.6,
      points: ['Input is validated by Zod at runtime.', 'Return types flow to the client automatically.', 'Built on TanStack Query from week 4.', 'Best when one team owns both ends in TS.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'A mobile app and a web app need different fields from the same linked data. A good fit is:', options: ['GraphQL', 'FTP', 'A new REST route per screen', 'Cron jobs'], answer: 0, why: 'GraphQL lets each client ask for its own shape from one schema.' },
        { q: 'What does sharing one Zod schema give you?', options: ['Faster queries', 'The same types and validation rules on client and server', 'Free hosting', 'Automatic caching'], answer: 1, why: 'Types are inferred from the schema; both ends validate with it.' },
      ],
    },
    // ---------------- Lecture 18 ----------------
    { type: 'divider', n: 18, icon: 'LuCloud', topics: ['AWS SDK v3 in TypeScript', 'Credentials from IAM roles', 'Secrets Manager and Parameter Store', 'A first DynamoDB table'] },
    {
      type: 'keyidea', icon: 'LuKeyRound', title: 'No access keys in code, ever',
      statement: 'The SDK finds credentials on its own: an IAM role on Lambda, ECS or EC2; SSO or a profile on your laptop. Your code just creates a client.',
      sub: 'Keys pushed to a public repo are found and abused within minutes.',
    },
    {
      type: 'diagram', title: 'How the SDK finds credentials',
      visual: { kind: 'flow', steps: [{ t: 'Environment', s: 'AWS_* variables (CI only)' }, { t: 'SSO / profile', s: 'aws sso login on laptops' }, { t: 'Container role', s: 'ECS task role' }, { t: 'Instance role', s: 'EC2 or Lambda role' }] },
      side: { head: 'The default provider chain', items: ['Checks each source in order; first match wins.', 'Locally: aws sso login --profile dev.', 'In AWS: attach a role with only needed permissions.', 'Least privilege: one table, one parameter path.'] },
    },
    {
      type: 'code', title: 'Reading config from Parameter Store', lang: 'js', file: 'lib/config.ts',
      code: `import { SSMClient, GetParametersByPathCommand }
  from "@aws-sdk/client-ssm";

const ssm = new SSMClient({ region: "ap-south-1" });   // no keys

export async function loadConfig(env: string) {
  const out = await ssm.send(new GetParametersByPathCommand({
    Path: \`/campus-shop/\${env}/\`,
    WithDecryption: true,              // SecureString values
  }));
  const cfg = Object.fromEntries(
    (out.Parameters ?? [])
      .map(p => [p.Name!.split("/").pop(), p.Value]));
  return configSchema.parse(cfg);       // fail fast if missing
}`,
      codeW: 8.6,
      points: ['v3: import only the client you use.', 'client.send(new XCommand(...)) everywhere.', 'Validate config with Zod at start-up.', 'Load once and cache; do not call per request.'],
    },
    {
      type: 'table', title: 'Where each kind of setting belongs',
      head: ['Setting', 'Store in', 'Why'],
      widths: [0.3, 0.32, 0.38],
      firstBold: true,
      rows: [
        ['Feature flags, URLs, limits', 'Parameter Store (String)', 'Free tier, versioned, per environment'],
        ['DB password, API tokens', 'Secrets Manager', 'Automatic rotation, audit trail'],
        ['Small secrets on a budget', 'Parameter Store (SecureString)', 'Encrypted with KMS'],
        ['Local development only', '.env (git-ignored)', 'Never committed, never in production'],
      ],
    },
    {
      type: 'code', title: 'A first DynamoDB table', lang: 'js', file: 'lib/carts.ts',
      code: `import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, GetCommand }
  from "@aws-sdk/lib-dynamodb";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

await ddb.send(new PutCommand({
  TableName: "Carts",
  Item: { userId: "u_3", items: [{ id: "42", qty: 2 }], ttl: expiry },
}));
const { Item } = await ddb.send(new GetCommand({
  TableName: "Carts", Key: { userId: "u_3" } }));`,
      codeW: 8.6,
      points: ['Key-value by userId: fast at any scale.', 'DocumentClient converts plain JS objects.', 'ttl removes abandoned carts automatically.', 'Week 8: single-table design and access patterns.'],
    },
    {
      type: 'mistakes', title: 'Backend and cloud mistakes we see most',
      items: [
        { bad: 'AWS keys in .env committed to Git.', fix: 'IAM roles in AWS; SSO locally; scan with git-secrets.' },
        { bad: 'An IAM policy with "Action": "*".', fix: 'Only the actions and resources the app uses.' },
        { bad: 'Types written twice, drifting apart.', fix: 'Infer from one Zod schema in shared/.' },
        { bad: 'GraphQL resolver per item hitting the DB.', fix: 'DataLoader to batch lookups.' },
      ],
    },
    {
      type: 'lab', title: 'Connect the capstone end to end', ref: 'L16–18 practice', time: '75 min',
      goal: 'The Next.js app talks to a typed API, and the API reads its config from Parameter Store.',
      steps: [
        'Convert the API to TypeScript with routes, services and one error handler.',
        'Move the product schema to shared/; use it in the form and the API.',
        'Add one tRPC (or OpenAPI) endpoint and one GraphQL query.',
        'Store DB_URL and FEATURE_FLAGS in Parameter Store; load them at start-up.',
      ],
      deliver: 'Capstone API connected; one typed endpoint and one GraphQL query; config from Parameter Store.',
      visual: { kind: 'terminal', title: 'api', lines: ['$ npm run dev', 'config: 4 params loaded', '  /campus-shop/dev/*', 'REST    :4000/api/v1', 'GraphQL :4000/graphql', 'tRPC    :4000/trpc'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Your API runs on ECS. How should it get AWS credentials?', options: ['Access keys in the code', 'Keys in a committed .env', 'An ECS task role with least privilege', 'Ask the user'], answer: 2, why: 'The SDK picks up the task role automatically; no keys to leak.' },
        { q: 'A database password that should rotate automatically belongs in:', options: ['Parameter Store String', 'Secrets Manager', 'The README', 'A cookie'], answer: 1, why: 'Secrets Manager supports rotation and auditing.' },
      ],
    },
  ],
  recap: [
    'Layer the API: routes, controllers, services, models, one error handler.',
    'Embed what is read together, reference the rest; add PostgreSQL only where relations demand it.',
    'GraphQL lets clients pick fields from one schema; REST stays simpler for most CRUD.',
    'One Zod schema in shared/ types the form, the API, tRPC and OpenAPI.',
    'AWS SDK v3 with IAM roles; config in Parameter Store, secrets in Secrets Manager.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Draw the capstone’s data model.', 'Write 3 GraphQL queries.'] },
    { level: 'Core', items: ['One typed endpoint, one GraphQL query.', 'Config from Parameter Store.'] },
    { level: 'Stretch', items: ['DataLoader for order items.', 'OpenAPI docs from Zod.'] },
  ],
  next: {
    cards: [
      { icon: 'LuLock', k: 'Next week', t: 'Auth and security: JWT and sessions, OAuth sign-in, Amazon Cognito, OWASP basics.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Capstone API connected; config read from Parameter Store.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'List every page and API route that should need a signed-in user.' },
    ],
  },
};
