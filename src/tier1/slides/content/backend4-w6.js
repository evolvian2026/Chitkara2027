// Tier 1 · Backend Engineering, week 6: MongoDB and Mongoose. Lectures 16–18.
module.exports = {
  weekTitle: 'MongoDB and Mongoose',
  outcomes: [
    { icon: 'LuDatabase', t: 'Explain documents, collections and BSON, and when a document database fits.' },
    { icon: 'LuTerminal', t: 'Run CRUD queries with filters, projections and sorting in the Mongo shell.' },
    { icon: 'LuFileCode', t: 'Define Mongoose schemas and models with validation, defaults and timestamps.' },
    { icon: 'LuLink', t: 'Choose between embedding and referencing, and use populate() to join data.' },
    { icon: 'LuArrowRightLeft', t: 'Move the project’s in-memory data into MongoDB without changing the controllers.' },
  ],
  roadmap: [
    { icon: 'LuFolderTree', k: 'Week 5', t: 'REST API design', s: 'CRUD, MVC, Zod validation, Postman.' },
    { icon: 'LuMapPin', k: 'This week', t: 'MongoDB and Mongoose', s: 'Documents, schemas, CRUD, references.' },
    { icon: 'LuTable', k: 'Week 7', t: 'SQL with PostgreSQL', s: 'Tables, keys, joins, pg from Node.' },
    { icon: 'LuRocket', k: 'Weeks 8–16', t: 'Auth to deployment', s: 'Auth, tests, Docker, the project.' },
  ],
  body: [
    // ---------------- Lecture 16 ----------------
    { type: 'divider', n: 16, icon: 'LuDatabase', topics: ['Documents and collections', 'Atlas or a local server', 'The Mongo shell', 'CRUD queries'] },
    {
      type: 'compare', title: 'A table row vs a document',
      cols: [
        { head: 'SQL row', icon: 'LuTable', tone: 'sky', items: ['Fixed columns for every row', 'Tags go in a separate table', 'Join to rebuild one note', 'Schema changes need a migration'] },
        { head: 'MongoDB document', icon: 'LuBraces', tone: 'acc', items: ['JSON-like object (stored as BSON)', 'Arrays and nested objects inside', 'One read returns the whole note', 'Flexible shape; Mongoose adds rules'] },
      ],
      verdict: 'Documents fit data that is read together as one object; week 7 shows where SQL tables are the better fit.',
    },
    {
      type: 'code', title: 'One note as a document', lang: 'js', file: 'notes collection',
      code: `{
  _id: ObjectId("6650f1c2a9e4b21d8c3e7a10"),
  title: "Heaps and greedy",
  body: "Two-heap median, exchange argument...",
  tag: "exam",
  tags: ["dsa", "week7"],
  author: { name: "Asha", batch: "CSE-A" },
  views: 42,
  createdAt: ISODate("2027-02-22T09:30:00Z")
}`,
      points: ['_id is added for you: an ObjectId, unique and time-ordered.', 'Arrays and sub-objects live inside the document.', 'Documents in one collection can differ in shape.', 'Max document size: 16 MB.'],
    },
    {
      type: 'diagram', title: 'How MongoDB organises data',
      visual: { kind: 'nested', items: [
        { t: 'Cluster', s: 'Atlas or a local mongod' },
        { t: 'Database', s: 'notesapp' },
        { t: 'Collection', s: 'notes, users' },
        { t: 'Document', s: '{ _id, title, ... }' },
      ] },
      side: { head: 'Mapping from SQL words', items: ['Database → database.', 'Table → collection.', 'Row → document.', 'Column → field (can be nested).'] },
    },
    {
      type: 'steps', title: 'Getting a database to work with',
      steps: [
        { icon: 'LuCloud', head: 'Atlas free tier', text: 'Create an M0 cluster; add a database user.' },
        { icon: 'LuShieldCheck', head: 'Network access', text: 'Allow your IP; never 0.0.0.0/0 for real data.' },
        { icon: 'LuKeyRound', head: 'Connection string', text: 'Put MONGODB_URI in .env; add .env to .gitignore.' },
        { icon: 'LuTerminal', head: 'Connect', text: 'mongosh "$MONGODB_URI", or Compass for a GUI.' },
      ],
    },
    {
      type: 'code', title: 'CRUD in the Mongo shell', lang: 'js', file: 'mongosh',
      code: `use notesapp
db.notes.insertOne({ title: "Heaps", tag: "exam", views: 0 })
db.notes.insertMany([{ title: "Graphs", tag: "lab" },
                     { title: "Tries", tag: "exam" }])

db.notes.find({ tag: "exam" })                      // filter
db.notes.find({ views: { $gte: 10 } }, { title: 1 }) // projection
db.notes.find().sort({ createdAt: -1 }).limit(5)

db.notes.updateOne({ title: "Heaps" }, { $inc: { views: 1 } })
db.notes.updateMany({ tag: "lab" }, { $set: { tag: "practical" } })
db.notes.deleteOne({ title: "Tries" })`,
      codeW: 8.6,
      points: ['find(filter, projection).', '$gte, $in, $regex are query operators.', '$set and $inc change fields without replacing the document.', 'Forgetting $set replaces the whole document.'],
    },
    {
      type: 'table', title: 'Query operators you will use every week',
      head: ['Operator', 'Example', 'Meaning'],
      widths: [0.16, 0.48, 0.36],
      firstBold: true,
      rows: [
        ['$eq / $ne', '{ tag: { $ne: "other" } }', 'Equal / not equal'],
        ['$gt, $gte, $lt', '{ views: { $gt: 100 } }', 'Comparisons'],
        ['$in', '{ tag: { $in: ["exam", "lab"] } }', 'Any of these values'],
        ['$regex', '{ title: { $regex: "^Hea", $options: "i" } }', 'Pattern match'],
        ['$and / $or', '{ $or: [{ tag: "exam" }, { views: 0 }] }', 'Combine conditions'],
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'db.notes.updateOne({ title: "Heaps" }, { views: 5 }) in mongosh will:', options: ['Set views to 5', 'Fail: update needs operators like $set', 'Delete the note', 'Add a new note'], answer: 1, why: 'mongosh’s updateOne requires an operator such as $set; replaceOne swaps the whole document.' },
        { q: 'In SQL terms, a MongoDB collection is most like a:', options: ['Database', 'Table', 'Row', 'Column'], answer: 1, why: 'A collection holds documents the way a table holds rows.' },
      ],
    },
    // ---------------- Lecture 17 ----------------
    { type: 'divider', n: 17, icon: 'LuFileCode', topics: ['Connecting from Node', 'Schemas and models', 'Validation and defaults', 'CRUD through Mongoose'] },
    {
      type: 'code', title: 'Connect once, at start-up', lang: 'js', file: 'server.js',
      code: `require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./src/app");

async function start() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");
  app.listen(process.env.PORT || 3000);
}
start().catch(err => {
  console.error("Start-up failed:", err.message);
  process.exit(1);
});`,
      points: ['Connect before you listen.', 'The URI comes from .env, never from code.', 'Mongoose keeps a connection pool for you.', 'Exit with an error so failures are visible.'],
    },
    {
      type: 'code', title: 'A schema and a model', lang: 'js', file: 'models/note.model.js',
      code: `const { Schema, model } = require("mongoose");

const noteSchema = new Schema({
  title: { type: String, required: true, trim: true,
           minlength: 3, maxlength: 100, unique: true },
  body:  { type: String, default: "" },
  tag:   { type: String, enum: ["exam", "lab", "project", "other"],
           default: "other" },
  views: { type: Number, default: 0, min: 0 },
}, { timestamps: true });            // adds createdAt, updatedAt

noteSchema.index({ tag: 1, createdAt: -1 });

module.exports = model("Note", noteSchema);   // collection "notes"`,
      codeW: 8.4,
      points: ['The schema adds the rules MongoDB itself does not enforce.', 'unique creates a unique index; it is not a validator.', 'timestamps: true fills createdAt and updatedAt.', 'Model “Note” uses the collection “notes”.'],
    },
    {
      type: 'code', title: 'The service, now on Mongoose', lang: 'js', file: 'services/notes.service.js',
      code: `const Note = require("../models/note.model");

exports.list = ({ tag, page = 1, limit = 20 }) =>
  Note.find(tag ? { tag } : {})
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(limit)
      .lean();                                   // plain objects, faster

exports.findById = (id) => Note.findById(id).lean();

exports.create = (data) => Note.create(data);

exports.update = (id, data) =>
  Note.findByIdAndUpdate(id, data, { new: true, runValidators: true });

exports.remove = (id) => Note.findByIdAndDelete(id);`,
      codeW: 8.4,
      points: ['Same function names as week 5: controllers do not change.', 'lean() skips Mongoose documents when you only read.', 'new: true returns the updated note.', 'runValidators: updates are not validated by default.'],
    },
    {
      type: 'table', title: 'Mongoose methods and what they return',
      head: ['Method', 'Returns', 'If nothing matches'],
      widths: [0.38, 0.34, 0.28],
      firstBold: true,
      rows: [
        ['Model.find(filter)', 'Array of documents', '[]'],
        ['Model.findById(id)', 'One document', 'null'],
        ['Model.create(data)', 'The saved document', 'Throws ValidationError'],
        ['findByIdAndUpdate(id, data, { new: true })', 'The updated document', 'null'],
        ['findByIdAndDelete(id)', 'The deleted document', 'null'],
      ],
      note: 'null means 404 in the controller. A malformed id throws a CastError: treat it as 400 or 404.',
    },
    {
      type: 'code', title: 'Turning Mongoose errors into HTTP errors', lang: 'js', file: 'app.js',
      code: `app.use((err, req, res, next) => {
  if (err.name === "ValidationError")
    return res.status(400).json({ error: "Validation failed",
      details: Object.values(err.errors).map(e => e.message) });
  if (err.name === "CastError")
    return res.status(400).json({ error: "Invalid id" });
  if (err.code === 11000)
    return res.status(409).json({ error: "Already exists" });
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});`,
      codeW: 8.4,
      points: ['ValidationError: a schema rule failed.', 'CastError: "abc" is not an ObjectId.', '11000: duplicate key on a unique index.', 'Keep the same { error, details } shape as week 5.'],
    },
    {
      type: 'mistakes', title: 'Mongoose mistakes we see most',
      items: [
        { bad: 'Connection string in the code.', fix: 'MONGODB_URI in .env, .env in .gitignore.' },
        { bad: 'Updates that skip validation.', fix: 'Pass runValidators: true.' },
        { bad: 'Treating unique as validation.', fix: 'Catch error code 11000 and return 409.' },
        { bad: 'Returning every document.', fix: 'Paginate with skip and limit; add indexes.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'GET /api/notes/abc with Note.findById("abc") throws:', options: ['ValidationError', 'CastError', 'Error 11000', 'Nothing; returns null'], answer: 1, why: '"abc" cannot be cast to an ObjectId.' },
        { q: 'findByIdAndUpdate without { new: true } returns:', options: ['The updated document', 'The document as it was before the update', 'A count', 'Nothing'], answer: 1, why: 'By default Mongoose returns the original document.' },
      ],
    },
    // ---------------- Lecture 18 ----------------
    { type: 'divider', n: 18, icon: 'LuLink', topics: ['Embedding', 'Referencing', 'populate()', 'Choosing a model; MongoDB quiz'] },
    {
      type: 'compare', title: 'Embed or reference?',
      cols: [
        { head: 'Embed', icon: 'LuLayers', tone: 'acc', items: ['Child lives inside the parent', 'One read gets everything', 'Good for few, owned items: a note’s checklist', 'Bad if the list grows without limit'] },
        { head: 'Reference', icon: 'LuLink', tone: 'sky', items: ['Store the other document’s _id', 'Needs a second query or populate()', 'Good for shared or many items: authors, comments', 'Each side can be updated on its own'] },
      ],
      verdict: 'Ask: is it read with the parent, owned by it, and small? Embed. Otherwise reference.',
    },
    {
      type: 'diagram', title: 'Users, notes and comments',
      visual: { kind: 'boxes', nodes: [
        { id: 'u', x: 0, y: 30, w: 26, h: 40, t: 'users', s: '_id, name, email', tone: 'dark' },
        { id: 'n', x: 37, y: 30, w: 26, h: 40, t: 'notes', s: 'author: userId, checklist: [ ... ] (embedded)', tone: 'acc' },
        { id: 'c', x: 74, y: 30, w: 26, h: 40, t: 'comments', s: 'note: noteId, author: userId, text' },
      ], edges: [{ a: 'n', b: 'u', t: 'author' }, { a: 'c', b: 'n', t: 'note' }] },
      side: { head: 'Why this shape', items: ['A user writes many notes: reference.', 'A checklist belongs to one note and stays small: embed.', 'Comments can grow to thousands: own collection.', 'Each comment points to its note.'] },
    },
    {
      type: 'code', title: 'References and populate()', lang: 'js', file: 'note.model.js',
      code: `const noteSchema = new Schema({
  title: String,
  author: { type: Schema.Types.ObjectId, ref: "User", required: true },
  checklist: [{ text: String, done: { type: Boolean, default: false } }],
}, { timestamps: true });

// in the service
const notes = await Note.find({ tag: "exam" })
  .populate("author", "name batch")     // only these fields
  .lean();
// notes[0].author -> { _id, name: "Asha", batch: "CSE-A" }`,
      codeW: 8.4,
      points: ['ref names the model to look in.', 'populate() runs a second query and fills in the object.', 'Pick fields so you never send passwords.', 'An embedded array gets its own _id per item.'],
    },
    {
      type: 'code', title: 'Comments that point to their note', lang: 'js', file: 'comment.service.js',
      code: `// GET /api/notes/:id/comments?page=1
exports.forNote = (noteId, page = 1) =>
  Comment.find({ note: noteId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * 20).limit(20)
    .populate("author", "name")
    .lean();

// index so this query stays fast as comments grow
commentSchema.index({ note: 1, createdAt: -1 });`,
      points: ['The child stores the parent’s id.', 'Nested route: /notes/:id/comments.', 'Paginate: there may be thousands.', 'The index matches the filter and the sort.'],
    },
    {
      type: 'table', title: 'Common modelling choices',
      head: ['Relationship', 'Example', 'Model it as'],
      widths: [0.22, 0.4, 0.38],
      firstBold: true,
      rows: [
        ['One-to-few', 'Note → checklist items', 'Embedded array'],
        ['One-to-many', 'User → notes', 'Reference in the child (note.author)'],
        ['One-to-squillions', 'Note → comments, logs', 'Child collection with an index'],
        ['Many-to-many', 'Students ↔ courses', 'Arrays of ids, or a join collection'],
      ],
    },
    {
      type: 'lab', title: 'Move the project to MongoDB', ref: 'L17–18 practice', time: '75 min',
      goal: 'Your project’s data lives in MongoDB; every Postman test from week 5 still passes.',
      steps: [
        'Create the cluster, put MONGODB_URI in .env, and connect in server.js.',
        'Write a Mongoose model for each resource, with validation and timestamps.',
        'Replace the in-memory service functions; keep their names and arguments.',
        'Add one reference with populate(); re-run the Postman collection with newman.',
      ],
      deliver: 'Project data moved to MongoDB; newman run passing; MongoDB quiz taken.',
      visual: { kind: 'terminal', title: 'terminal', lines: ['$ npm run dev', 'MongoDB connected', 'Listening on 3000', '$ npx newman run notes.json', '  ✓ 201 Created', '  ✓ 409 duplicate title', '16 tests, 0 failed'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'A post can get 50,000 comments. Where should comments live?', options: ['Embedded array in the post', 'Their own collection, each with a post id', 'In the user document', 'In a single string'], answer: 1, why: 'Unbounded arrays hit the 16 MB limit and slow every read of the post.' },
        { q: 'What does populate("author", "name") add?', options: ['A new field called name', 'Replaces the author id with { _id, name } from the users collection', 'A database join in MongoDB itself', 'An index'], answer: 1, why: 'Mongoose runs a second query and fills in the referenced document.' },
      ],
    },
  ],
  recap: [
    'MongoDB stores JSON-like documents in collections; one read can return a whole object.',
    'Filters, projections, $set and $inc cover most shell queries.',
    'Mongoose schemas add types, validation, defaults and timestamps.',
    'Embed small, owned data; reference shared or unbounded data and use populate().',
    'Swap the service internals and keep its interface: controllers and tests stay the same.',
  ],
  practice: [
    { level: 'Warm-up', items: ['10 shell CRUD queries.', 'Model a note with a checklist.'] },
    { level: 'Core', items: ['Move project data to MongoDB.', 'Add one populate() reference.'] },
    { level: 'Stretch', items: ['Aggregation: notes per tag.', 'Text index for search.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTable', k: 'Next week', t: 'SQL with PostgreSQL: tables, keys, joins, pg from Node, and SQL vs NoSQL.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Contest-style quiz: MongoDB, plus project data moved to MongoDB.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Install PostgreSQL locally, or create a free hosted database.' },
    ],
  },
};
