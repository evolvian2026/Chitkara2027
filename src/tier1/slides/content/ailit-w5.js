// Tier 1 · AI Literacy (all programmes), week 5: Prompt engineering II. Session S3 (one 2-hour session).
module.exports = {
  weekTitle: 'Prompt engineering II',
  outcomes: [
    { icon: 'LuListOrdered', t: 'Break a hard task into steps the model works through one at a time.' },
    { icon: 'LuBraces', t: 'Ask for structured output, JSON or a table, that a program or a reader can check.' },
    { icon: 'LuFlaskConical', t: 'Test a prompt on several inputs and fix it based on what fails.' },
    { icon: 'LuFileStack', t: 'Turn a prompt that works into a reusable template with clear placeholders.' },
    { icon: 'LuShieldCheck', t: 'Check structured output before you trust it or paste it into your work.' },
  ],
  roadmap: [
    { icon: 'LuLayers', k: 'Week 4', t: 'Prompt engineering I', s: 'Prompt anatomy; zero-shot and few-shot.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Prompt engineering II', s: 'Step by step, JSON output, testing, templates.' },
    { icon: 'LuCode', k: 'Week 6', t: 'AI-assisted coding I', s: 'Assistants set up; code from a clear spec.' },
    { icon: 'LuClipboardCheck', k: 'Weeks 7–12', t: 'Coding II to the task', s: 'Debug, refactor, review, assessment.' },
  ],
  body: [
    { type: 'divider', n: 3, icon: 'LuBraces', topics: ['Step-by-step prompting', 'Structured output: JSON and tables', 'Testing and iterating on prompts', 'Reusable prompt templates'] },
    {
      type: 'keyidea', icon: 'LuListOrdered', title: 'Hard tasks go better in small, visible steps',
      statement: 'Asking for everything at once hides where the model went wrong. Ask it to work in steps, or run the steps as separate prompts, and you can check each one.',
      sub: 'You stay in control: a wrong step is caught before it spoils the rest.',
    },
    {
      type: 'compare', title: 'One big prompt vs a chain of steps',
      cols: [
        { head: 'One big prompt', icon: 'LuBox', tone: 'bad', items: ['“Read my project brief and write the whole README”', 'Long answer, hard to check', 'One wrong guess spreads everywhere', 'Fixing it means starting again'] },
        { head: 'A chain of steps', icon: 'LuListOrdered', tone: 'good', items: ['1. List the features from the brief', '2. You check and correct the list', '3. Draft each README section from it', '4. Review the result against the brief'] },
      ],
      verdict: 'Each step’s output becomes the next step’s input, after you have checked it.',
    },
    {
      type: 'code', title: 'Step-by-step in a single prompt', lang: 'text', file: 'steps.txt',
      code: `Task: decide which of these two libraries our student
project should use for charts: Chart.js or Recharts.

Work in this order and label each step:
1. List our requirements from the notes below.
2. For each library, say which requirements it meets.
3. Name anything you are unsure about.
4. Then give one recommendation in two sentences.

Notes: React app, 3 simple bar and line charts,
must work offline, team knows React well.`,
      points: ['Numbered steps make the reasoning visible.', 'Step 3 invites honest uncertainty.', 'The answer comes last, after the evidence.', 'Check step 2 yourself before you accept step 4.'],
    },
    {
      type: 'diagram', title: 'Prompt chaining: one task, three prompts',
      visual: { kind: 'flow', steps: [{ t: 'Prompt 1', s: 'extract features' }, { t: 'You check', s: 'fix the list' }, { t: 'Prompt 2', s: 'draft sections' }, { t: 'You check', s: 'facts and tone' }, { t: 'Prompt 3', s: 'review against brief' }] },
      side: { head: 'When to chain', items: ['The task has clear stages.', 'A mistake early would be costly later.', 'You want to reuse one stage alone.', 'The answer is too long for one reply.'] },
    },
    {
      type: 'compare', title: 'Free text vs structured output',
      cols: [
        { head: 'Free text', icon: 'LuAlignLeft', tone: 'sky', items: ['Easy to read once', 'Different shape every time', 'Hard to compare or sort', 'Cannot be loaded by a program'] },
        { head: 'JSON or a table', icon: 'LuBraces', tone: 'acc', items: ['Same fields every time', 'Easy to scan and compare', 'A program can check and use it', 'Missing fields are easy to spot'] },
      ],
      verdict: 'If you will reuse, compare or process the answer, ask for a structure.',
    },
    {
      type: 'code', title: 'Asking for JSON', lang: 'text', file: 'json_prompt.txt',
      code: `Read the bug report below. Reply with JSON only, no other
text, in exactly this shape:

{
  "summary": "one sentence",
  "severity": "low" | "medium" | "high",
  "steps_to_reproduce": ["step", "..."],
  "missing_information": ["question", "..."]
}

If something is not in the report, put it in
missing_information. Do not invent steps.

Bug report: """ <paste report here> """`,
      points: ['Show the exact shape, with allowed values.', '“JSON only” stops chatty extra text.', 'Say what to do when information is missing.', 'Triple quotes mark where the input starts and ends.'],
    },
    {
      type: 'code', title: 'What comes back, and how to check it', lang: 'js', file: 'reply.json',
      code: `{
  "summary": "Login button does nothing on mobile Safari.",
  "severity": "high",
  "steps_to_reproduce": [
    "Open the site on an iPhone in Safari",
    "Enter a valid email and password",
    "Tap Log in"
  ],
  "missing_information": ["iOS version", "Any console error?"]
}`,
      points: ['Does it parse? Paste it into a JSON checker.', 'Are all four fields present, with allowed values?', 'Is every step really in the original report?', 'Some tools have a JSON mode that enforces the shape.'],
    },
    {
      type: 'table', title: 'Asking for a table: compare options at a glance',
      head: ['Ask for', 'Columns to name', 'Good for'],
      widths: [0.26, 0.42, 0.32],
      firstBold: true,
      rows: [
        ['Comparison table', 'Option, pros, cons, cost, verdict', 'Choosing a library or tool'],
        ['Checklist table', 'Item, done (yes/no), evidence', 'Reviewing your own work'],
        ['Glossary table', 'Term, plain meaning, example', 'Revising a new topic'],
        ['Plan table', 'Task, owner, due date, risk', 'Team project planning'],
      ],
      note: 'Name the columns yourself; otherwise the model picks different ones every time.',
    },
    {
      type: 'code', title: 'Asking for a table, and what comes back', lang: 'text', file: 'table_prompt.txt',
      code: `Compare SQLite, PostgreSQL and MongoDB for our hostel
complaints app. Reply as a Markdown table with exactly
these columns: Option | Setup effort | Fits our data? | Verdict

| Option     | Setup effort | Fits our data?     | Verdict  |
|------------|--------------|--------------------|----------|
| SQLite     | Very low     | Yes, small and flat| Start here |
| PostgreSQL | Medium       | Yes, with relations| Later    |
| MongoDB    | Medium       | Partly             | Skip     |`,
      codeW: 8.4,
      points: ['You named the columns, so the shape is fixed.', 'The verdicts are the model’s opinion: check them.', 'Paste tables straight into notes or a report.', 'Ask for a CSV instead if a spreadsheet will read it.'],
    },
    {
      type: 'cards', title: 'How structured output goes wrong',
      cards: [
        { icon: 'LuScissors', head: 'Cut off', text: 'Long JSON stops mid-way and will not parse.' },
        { icon: 'LuMessageSquare', head: 'Extra chat', text: '“Sure! Here is your JSON:” before the braces.', tone: 'warn' },
        { icon: 'LuHash', head: 'Wrong types', text: '"3" instead of 3, or a new severity like "urgent".', tone: 'sky' },
        { icon: 'LuSparkles', head: 'Invented values', text: 'Valid shape, but facts not in the source.', tone: 'bad' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Why put “If something is not in the report, list it under missing_information”?', options: ['To make the answer longer', 'So the model does not invent details to fill the gaps', 'JSON needs it', 'To change the severity'], answer: 1, why: 'Giving the model a place for unknowns reduces made-up content.' },
        { q: 'You need to compare five tools on the same four points. Best output format?', options: ['A long paragraph', 'A table with the four points as columns', 'A poem', 'One sentence per tool'], answer: 1, why: 'A table keeps the same fields for every tool, so they are easy to compare.' },
      ],
    },
    {
      type: 'keyidea', icon: 'LuFlaskConical', title: 'A prompt is only good if it works on many inputs',
      statement: 'One great answer proves little. Test the prompt on five or more different inputs, including awkward ones, and write down what goes wrong.',
      sub: 'Treat a prompt like code: test it, fix it, test it again.',
    },
    {
      type: 'steps', title: 'Testing a prompt in four steps',
      steps: [
        { icon: 'LuList', head: 'Pick inputs', text: 'Five or more: normal, very short, messy, edge cases.' },
        { icon: 'LuClipboardCheck', head: 'Define checks', text: 'What makes an answer pass? Write it before you run.' },
        { icon: 'LuPlay', head: 'Run and record', text: 'Same prompt, every input; note pass or fail and why.' },
        { icon: 'LuWrench', head: 'Fix one thing', text: 'Change one part of the prompt, then rerun all inputs.' },
      ],
    },
    {
      type: 'table', title: 'A test log for the bug-report prompt (illustrative)',
      head: ['Input', 'Valid JSON?', 'Invented steps?', 'Result', 'Fix'],
      widths: [0.24, 0.15, 0.17, 0.12, 0.32],
      firstBold: true,
      rows: [
        ['Clear report', 'Yes', 'No', 'Pass', '–'],
        ['One-line report', 'Yes', 'Yes', 'Fail', 'Add “Do not invent steps”'],
        ['Report in Hindi', 'Yes', 'No', 'Pass', '–'],
        ['Two bugs in one', 'Yes', 'No', 'Fail', 'Allow a list of bugs'],
        ['Report with a screenshot link', 'No: extra text', 'No', 'Fail', 'Repeat “JSON only” at the end'],
      ],
      note: 'Version 2 of the prompt passed all five. Keep the log with the prompt.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Your prompt fails on 2 of 5 inputs. You change the wording, the format rule and the example at once. The problem:', options: ['Nothing', 'You cannot tell which change helped or hurt', 'It is too slow', 'Models forbid it'], answer: 1, why: 'Change one thing at a time so each result can be explained.' },
        { q: 'Which is the best set of test inputs?', options: ['Five copies of the easiest input', 'Normal, very short, messy and edge-case inputs', 'Only the input from the lecture', 'Whatever the model suggests'], answer: 1, why: 'Varied inputs show where the prompt breaks.' },
      ],
    },
    {
      type: 'cards', title: 'Common fixes when a prompt fails a test',
      cards: [
        { icon: 'LuTarget', head: 'Be more specific', text: 'Replace “short” with “under 50 words”.' },
        { icon: 'LuListOrdered', head: 'Add an example', text: 'One few-shot example of a tricky input.', tone: 'sky' },
        { icon: 'LuBan', head: 'Say what not to do', text: '“Do not add steps that are not in the report.”', tone: 'warn' },
        { icon: 'LuRepeat', head: 'Repeat key rules', text: 'Put the format rule at the end as well.', tone: 'good' },
      ],
    },
    {
      type: 'keyidea', icon: 'LuFileStack', title: 'A template: a tested prompt with blanks to fill',
      statement: 'Keep the parts that never change, the role, rules and output format, and replace the parts that do with clearly marked placeholders.',
      sub: 'A good template lets a classmate get the same quality of answer without your help.',
    },
    {
      type: 'code', title: 'A reusable template', lang: 'text', file: 'code_explainer_template.txt',
      code: `ROLE: You are a patient tutor for second-year students.

TASK: Explain the code below to a student who knows
{{LANGUAGE}} basics but has not seen {{TOPIC}} before.

RULES:
- Explain in {{N}} numbered steps, one idea per step.
- Quote the line you are explaining in each step.
- End with one question that checks understanding.
- If the code has a bug, say so; do not fix it silently.

FORMAT: a numbered list, then "Check question:" on its own line.

CODE: """ {{CODE}} """`,
      codeW: 8.4,
      points: ['{{PLACEHOLDERS}} are obvious and easy to find.', 'Fixed rules live in the template, not your memory.', 'Store it with its test log and version.', 'Never put passwords or private data in a placeholder.'],
    },
    {
      type: 'compare', title: 'A weak template vs a strong one',
      cols: [
        { head: 'Weak', icon: 'LuCircleX', tone: 'bad', items: ['“Explain this code: [paste]”', 'No audience, no length, no format', 'Different answer shape every time', 'Only works when you are there to fix it'] },
        { head: 'Strong', icon: 'LuCircleCheck', tone: 'good', items: ['Role, task, rules and format fixed', '{{LANGUAGE}}, {{TOPIC}}, {{N}}, {{CODE}} to fill', 'Tested on five inputs, with a log', 'A classmate gets the same quality'] },
      ],
      verdict: 'If someone else cannot use it without asking you, it is not a template yet.',
    },
    {
      type: 'diagram', title: 'What a good template file holds',
      visual: { kind: 'filetree', items: [
        { t: 'prompts/', d: 0 },
        { t: 'code-explainer/', d: 1 },
        { t: 'template.txt', d: 2, s: 'the prompt with {{placeholders}}' },
        { t: 'README.md', d: 2, s: 'what it is for, how to fill it' },
        { t: 'test-inputs/', d: 2, s: 'five or more inputs' },
        { t: 'test-log.md', d: 2, s: 'pass/fail per input, per version' },
        { t: 'CHANGELOG.md', d: 2, s: 'v1 → v2: what changed and why' },
      ], nameW: 3.2 },
      side: { head: 'Why keep all of this', items: ['You can show the prompt really works.', 'Others can reuse and improve it.', 'Changes are explained, not guessed.', 'Good evidence for the end-of-course task.'] },
    },
    {
      type: 'mistakes', title: 'Prompt engineering II mistakes we see most',
      items: [
        { bad: 'Trusting JSON because it looks right.', fix: 'Parse it and check every field against the source.' },
        { bad: 'Testing on one easy input.', fix: 'Five or more inputs, including awkward ones.' },
        { bad: 'Changing three things at once.', fix: 'Change one thing, rerun every test.' },
        { bad: 'Placeholders like “your code here” mid-sentence.', fix: 'Clear {{NAMES}} the user cannot miss.' },
      ],
    },
    {
      type: 'lab', title: 'Build a reusable prompt template', ref: 'S3 practice', time: '40 min',
      goal: 'A tested prompt template for a task you repeat in your project, that a classmate can use without help.',
      steps: [
        'Choose a task you do often: explain code, write test cases, summarise notes.',
        'Write the prompt with a fixed format (JSON or a table) and {{placeholders}}.',
        'Test it on five inputs; log pass or fail; fix one thing at a time.',
        'Swap with a classmate: they fill the template and report any confusion.',
      ],
      deliver: 'Template submitted: template, five test inputs and the test log.',
      visual: { kind: 'terminal', title: 'test-log.md', lines: ['template v1: 3/5 pass', '  fix: add "JSON only" at end', 'template v2: 4/5 pass', '  fix: example for 2 bugs', 'template v3: 5/5 pass', 'peer test: no questions'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Your prompt passed on one input. What next?', options: ['Submit it', 'Test it on several varied inputs and record the results', 'Make it longer', 'Ask the model if it is good'], answer: 1, why: 'One success proves little; testing on varied inputs shows where it breaks.' },
        { q: 'Which belongs in a {{placeholder}} rather than the fixed part of a template?', options: ['The output format', 'The rules', 'The code to explain', 'The role'], answer: 2, why: 'The code changes each time; format, rules and role stay fixed.' },
      ],
    },
  ],
  recap: [
    'Break hard tasks into steps, or chain prompts, and check each step.',
    'Ask for JSON or a table with named fields when you will reuse or compare the answer.',
    'Always check structured output: does it parse, and is every field true to the source?',
    'Test a prompt on five or more varied inputs; change one thing at a time.',
    'Save a working prompt as a template with clear placeholders and a test log.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Rewrite one prompt as numbered steps.', 'Ask for a 4-column comparison table.'] },
    { level: 'Core', items: ['A JSON prompt with a missing-info field.', 'Template with five tests and a log.'] },
    { level: 'Stretch', items: ['A three-prompt chain for a README.', 'Use a JSON mode or schema option.'] },
  ],
  next: {
    cards: [
      { icon: 'LuCode', k: 'Next week', t: 'AI-assisted coding I: set up coding assistants and generate code from a clear spec in small steps.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Template submitted: template, five test inputs and the test log.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Install VS Code and sign in to the GitHub Student Developer Pack if you have not yet.' },
    ],
  },
};
