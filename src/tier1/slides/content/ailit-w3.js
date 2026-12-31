// Tier 1 · AI Literacy (all programmes), week 3: How LLMs work and fail. Session S1, taught in two 1-hour parts.
module.exports = {
  weekTitle: 'How LLMs work and fail',
  outcomes: [
    { icon: 'LuPuzzle', t: 'Explain tokens, context windows and next-token prediction in plain words.' },
    { icon: 'LuMessageSquare', t: 'Say what chat and coding assistants can and cannot do reliably.' },
    { icon: 'LuTriangleAlert', t: 'Recognise hallucinations and confident errors, and check outputs before using them.' },
    { icon: 'LuLock', t: 'Decide what is safe to paste into an assistant and what never is.' },
    { icon: 'LuScale', t: 'Apply this programme’s academic integrity rules for AI use, including where AI is not allowed.' },
  ],
  roadmap: [
    { icon: 'LuFlag', k: 'Weeks 1–2', t: 'Core courses start', s: 'AI Literacy begins once your projects are under way.' },
    { icon: 'LuMapPin', k: 'This week', t: 'How LLMs work and fail', s: 'Tokens, context, hallucination, privacy, rules.' },
    { icon: 'LuPenLine', k: 'Week 4', t: 'Prompt engineering I', s: 'Prompt anatomy; zero-shot and few-shot.' },
    { icon: 'LuCode', k: 'Weeks 5–12', t: 'Prompts to AI-assisted coding', s: 'Templates, coding assistants, testing, a capstone.' },
  ],
  body: [
    // ---------------- Part 1 ----------------
    { type: 'divider', n: 1, icon: 'LuBrain', topics: ['Tokens, not words', 'Predicting the next token', 'The context window', 'What assistants can and cannot do'] },
    {
      type: 'keyidea', icon: 'LuBrain', title: 'An LLM predicts the next token',
      statement: 'A large language model reads text as tokens and repeatedly predicts a likely next token. A reply is many predictions in a row.',
      sub: 'It learned patterns from huge amounts of text. It does not look facts up unless a tool gives it search or your files.',
    },
    {
      type: 'diagram', title: 'Text becomes tokens',
      visual: { kind: 'array', values: ['Sort', ' the', ' list', ' in', ' Py', 'thon', ' using', ' sorted', '()'], hot: [4, 5], caption: 'An illustrative split: common words are one token; rarer words break into pieces. Each tokenizer splits differently.' },
      side: { head: 'Why tokens matter', items: ['Limits and prices are counted in tokens.', 'Models can miscount letters: they see pieces, not characters.', 'Code, Hindi and rare names often take more tokens.'] },
    },
    {
      type: 'stat', title: 'Rules of thumb for English text',
      lead: 'Approximate: the exact numbers depend on the model’s tokenizer.',
      stats: [
        { value: '≈ 4', label: 'characters per token on average' },
        { value: '≈ 0.75', label: 'words per token: 100 tokens ≈ 75 words' },
        { value: '≈ 1,300', label: 'tokens for a 1,000-word essay' },
      ],
    },
    {
      type: 'diagram', title: 'Choosing the next token',
      visual: { kind: 'chart', type: 'bar', data: [
        { name: 'probability', labels: [' New', ' Delhi', ' a', ' the', ' Mumbai'], values: [86, 6, 3, 2, 1] },
      ], yTitle: 'Probability (%)' },
      side: { head: '“The capital of India is …” (illustrative)', items: ['The model scores every possible next token.', 'It picks one, adds it, and repeats.', 'Usually the likely answer wins, but not always.', 'Likely is not the same as true.'] },
    },
    {
      type: 'steps', title: 'How one reply is generated',
      steps: [
        { icon: 'LuScissors', head: 'Tokenise', text: 'Your prompt and the conversation become tokens.' },
        { icon: 'LuChartBar', head: 'Score', text: 'The model scores every possible next token.' },
        { icon: 'LuDices', head: 'Sample', text: 'It picks one; temperature controls how adventurous.' },
        { icon: 'LuRepeat', head: 'Repeat', text: 'Append it and go again until the reply ends.' },
      ],
    },
    {
      type: 'compare', title: 'Temperature: steady or creative',
      cols: [
        { head: 'Low temperature', icon: 'LuThermometerSnowflake', tone: 'sky', items: ['Picks the most likely tokens', 'Similar answer each time', 'Better for code, facts, formats'] },
        { head: 'High temperature', icon: 'LuThermometerSun', tone: 'warn', items: ['Takes less likely tokens more often', 'Different answer each time', 'Better for brainstorming names or ideas'] },
      ],
      verdict: 'Same question, different answers is normal. Ask twice when a result matters, and compare.',
    },
    {
      type: 'diagram', title: 'The context window: what the model can see',
      visual: { kind: 'layers', items: [
        { t: 'Instructions', s: 'The tool’s system prompt and any custom instructions.', tone: 'dark' },
        { t: 'Conversation', s: 'Earlier messages in this chat.' },
        { t: 'Attachments', s: 'Files, code or pages you add.' },
        { t: 'Your question', s: 'The latest message.', tone: 'acc' },
        { t: 'The reply', s: 'Generated tokens also use the window.' },
      ] },
      side: { head: 'Remember', items: ['Everything must fit in a fixed number of tokens.', 'Very long chats push old messages out or blur them.', 'It remembers nothing outside the window unless a memory feature is on.', 'Start a new chat for a new task.'] },
    },
    {
      type: 'cards', title: 'Where an answer’s knowledge comes from',
      cards: [
        { icon: 'LuLibrary', head: 'Training data', text: 'Patterns learned up to a cut-off date.' },
        { icon: 'LuGlobe', head: 'Tools and search', text: 'Live pages, if the tool has them turned on.', tone: 'sky' },
        { icon: 'LuFileText', head: 'Your files', text: 'Whatever you paste or attach to this chat.', tone: 'good' },
        { icon: 'LuBookmark', head: 'Memory', text: 'Saved notes about you, only if that is enabled.', tone: 'warn' },
      ],
    },
    {
      type: 'compare', title: 'Chat assistant vs coding assistant',
      cols: [
        { head: 'Chat assistant', icon: 'LuMessageSquare', tone: 'acc', items: ['A separate window you paste into', 'Good for explanations and planning', 'Sees only what you paste', 'You copy results back by hand'] },
        { head: 'Coding assistant', icon: 'LuCode', tone: 'sky', items: ['Inside the editor or terminal', 'Sees open files, sometimes the whole repository', 'Suggests and edits code in place', 'Covered in weeks 6–8'] },
      ],
      verdict: 'Both predict tokens. The difference is how much of your project they can see.',
    },
    {
      type: 'table', title: 'What assistants do well, and where they slip',
      head: ['Usually good at', 'Often unreliable at'],
      widths: [0.5, 0.5],
      rows: [
        ['Explaining code and concepts in simple words', 'Exact facts, dates, citations and statistics'],
        ['First drafts of code, tests and documentation', 'Long arithmetic and counting'],
        ['Spotting likely bugs and suggesting fixes', 'Library APIs newer than their training data'],
        ['Rewriting, summarising and reformatting', 'Knowing when they do not know'],
      ],
      note: 'Treat every answer as a draft from a fast, confident junior: useful, but checked before use.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Why can an assistant miscount the letters in a word?', options: ['It is lazy', 'It reads tokens, not characters', 'The word is too long', 'Counting is banned'], answer: 1, why: 'A word may be one or several tokens, so letters are not seen one by one.' },
        { q: 'You ask the same question twice and get different answers. This is:', options: ['A bug', 'Normal: replies are sampled', 'Proof one is wrong', 'Caused by your Wi-Fi'], answer: 1, why: 'Sampling means wording, and sometimes content, varies; compare and check.' },
      ],
    },
    // ---------------- Part 2 ----------------
    { type: 'divider', n: 2, icon: 'LuTriangleAlert', topics: ['Hallucinations and confident errors', 'Checking every output', 'Data privacy', 'Academic integrity rules'] },
    {
      type: 'keyidea', icon: 'LuTriangleAlert', title: 'Fluent is not the same as correct',
      statement: 'A hallucination is a confident, plausible answer that is false: an invented function, a fake citation, a wrong number.',
      sub: 'The model is built to produce likely text, not to say “I am not sure”. You are the one who checks.',
    },
    {
      type: 'cards', title: 'Four failures you will meet in coding',
      cards: [
        { icon: 'LuPackageX', head: 'Invented APIs', text: 'Functions or flags that do not exist.' },
        { icon: 'LuHistory', head: 'Outdated code', text: 'Old library versions and deprecated calls.', tone: 'sky' },
        { icon: 'LuBug', head: 'Subtle bugs', text: 'Off-by-one, edge cases, wrong complexity.', tone: 'warn' },
        { icon: 'LuShieldAlert', head: 'Unsafe code', text: 'SQL injection, secrets in code, no validation.', tone: 'bad' },
      ],
    },
    {
      type: 'code', title: 'A typical hallucination, and the fix', lang: 'py', file: 'dedupe.py',
      code: `import pandas as pd

df = pd.read_csv("orders.csv")

# Assistant's answer (looks right, does not exist):
# df = df.drop_duplicates_by("email")    # AttributeError

# Checked against the pandas documentation:
df = df.drop_duplicates(subset="email", keep="first")
print(len(df))`,
      points: ['The invented name sounds exactly like real pandas.', 'Running the code exposes it immediately.', 'The documentation gives the real signature.', 'Log it: tool, prompt, error, fix.'],
    },
    {
      type: 'steps', title: 'Check every output before you use it',
      steps: [
        { icon: 'LuPlay', head: 'Run it', text: 'Execute the code; read the error, do not guess.' },
        { icon: 'LuFlaskConical', head: 'Test it', text: 'Try edge cases: empty, one item, huge, invalid.' },
        { icon: 'LuBookOpen', head: 'Verify it', text: 'Check APIs and facts in official docs.' },
        { icon: 'LuMessageCircle', head: 'Explain it', text: 'If you cannot explain a line, do not submit it.' },
      ],
    },
    {
      type: 'table', title: 'Data privacy: what you may paste',
      head: ['Safe to paste', 'Never paste'],
      widths: [0.5, 0.5],
      rows: [
        ['Your own practice code and error messages', 'Passwords, API keys, tokens and .env files'],
        ['Public documentation and open-source code', 'Other people’s personal data: names, phones, marks'],
        ['Made-up sample data', 'Code or data under an NDA from an internship'],
        ['Your own notes and questions', 'Exam, contest or assessment questions'],
      ],
      note: 'Assume anything you paste may be stored. Check the tool’s data settings, and when in doubt, leave it out.',
    },
    {
      type: 'table', title: 'Academic integrity: this programme’s rules',
      head: ['Situation', 'AI use', 'What to do'],
      widths: [0.34, 0.22, 0.44],
      firstBold: true,
      rows: [
        ['Learning a concept, debugging practice', 'Allowed', 'Use it freely; understand every line'],
        ['Project and assignment work', 'Allowed with disclosure', 'Say which tool and for what in your README'],
        ['DSA contests, mock OAs, the diagnostic', 'Not allowed', 'Work alone; AI use is a violation'],
        ['Faculty assessments and exams', 'As the faculty states', 'Ask if unsure; never assume'],
      ],
      note: 'Recruiter tests are proctored and AI-free. Contests here train the skill those tests measure.',
    },
    {
      type: 'compare', title: 'Using AI to learn vs to avoid learning',
      cols: [
        { head: 'Builds skill', icon: 'LuSprout', tone: 'good', items: ['“Explain why my loop is O(n²)”', 'Ask for a hint, then solve it yourself', 'Compare its solution with yours after', 'Ask it to quiz you on a topic'] },
        { head: 'Skips skill', icon: 'LuBan', tone: 'bad', items: ['Paste the problem, copy the answer', 'Submit code you cannot explain', 'Let it write every test', 'Use it where it is not allowed'] },
      ],
      verdict: 'The test: could you do it again tomorrow without the assistant?',
    },
    {
      type: 'lab', title: 'Compare two assistants and log their errors', ref: 'Part 2 practice', time: '30 min',
      goal: 'See for yourself where assistants agree, differ and fail.',
      steps: [
        'Ask two assistants the same five questions: two code tasks from your project, one fact, one calculation, one niche library question.',
        'Run or verify every answer; mark each correct, partly correct or wrong.',
        'For each error, log the tool, the prompt, what was wrong and how you found out.',
        'Write three sentences: which tool did better, on what, and what you will check every time.',
      ],
      deliver: 'Error log: five questions, two tools, every error and how it was caught. Finish it after class if needed.',
      visual: { kind: 'terminal', title: 'error-log.md', lines: ['Q3  tool A  wrong', '  used drop_duplicates_by()', '  caught: AttributeError', 'Q4  tool B  wrong', '  17 × 23 = 381 (is 391)', '  caught: calculator'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'A config bug in your internship project. Safe to paste:', options: ['The full .env file', 'The error message with secrets replaced by placeholders', 'The client’s customer table', 'The company’s private repository'], answer: 1, why: 'Strip secrets and confidential data first; share only what is needed.' },
        { q: 'In your project, an assistant wrote your test helpers. You should:', options: ['Hide it', 'Disclose the tool and its use in the README', 'Delete the tests', 'Nothing: tests do not count'], answer: 1, why: 'Project work allows AI with disclosure.' },
      ],
    },
    {
      type: 'mistakes', title: 'Mistakes students make in their first month',
      items: [
        { bad: 'Trusting an answer because it sounds sure.', fix: 'Run, test and verify before you use it.' },
        { bad: 'Pasting a .env file to debug a config.', fix: 'Replace secrets with placeholders first.' },
        { bad: 'Asking for the whole assignment.', fix: 'Ask for explanations and hints on one step.' },
        { bad: 'Not disclosing AI help in a project.', fix: 'Note the tool and its use in the README.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'An assistant suggests a library function you have never seen. First step:', options: ['Use it', 'Check the official docs or run it', 'Ask the same assistant if it is sure', 'Rename it'], answer: 1, why: 'The model may confirm its own invention; the docs or the interpreter will not.' },
        { q: 'AI use during a DSA contest in this programme is:', options: ['Allowed', 'Allowed with disclosure', 'Not allowed', 'Allowed for hints'], answer: 2, why: 'Contests, mock OAs and the diagnostic are AI-free, like recruiter tests.' },
      ],
    },
  ],
  recap: [
    'LLMs turn text into tokens and predict the next token again and again; likely is not the same as true.',
    'Everything the model uses must fit in its context window; start a new chat for a new task.',
    'Hallucinations are fluent and confident: run, test, verify and explain before you use any output.',
    'Never paste secrets, other people’s personal data, NDA material or assessment questions.',
    'AI is allowed for learning, allowed with disclosure in projects, and not allowed in contests, mock OAs or the diagnostic.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Estimate tokens for a page of your notes.', 'List what is safe to paste from your project.'] },
    { level: 'Core', items: ['Compare two assistants on five questions.', 'Submit the error log.'] },
    { level: 'Stretch', items: ['Find one hallucinated API and its real fix.', 'Add an AI-use note to your README.'] },
  ],
  next: {
    cards: [
      { icon: 'LuPenLine', k: 'Next week', t: 'Prompt engineering I: role, context, task, constraints and examples; zero-shot and few-shot prompting.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Error log: two assistants, five questions, every error and how you caught it.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Save five prompts you actually used this week, good or bad.' },
    ],
  },
};
