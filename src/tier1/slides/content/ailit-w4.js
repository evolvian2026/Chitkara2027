// Tier 1 · AI Literacy (all programmes), week 4: Prompt engineering I. Session S2, taught in two 1-hour parts.
module.exports = {
  weekTitle: 'Prompt engineering I',
  outcomes: [
    { icon: 'LuLayers', t: 'Name the five parts of a strong prompt: role, context, task, constraints and examples.' },
    { icon: 'LuPenLine', t: 'Turn a vague request into a specific prompt for your own project.' },
    { icon: 'LuTarget', t: 'Write zero-shot prompts that state the output format and the success criteria.' },
    { icon: 'LuListOrdered', t: 'Use few-shot examples to fix a style or format the model keeps getting wrong.' },
    { icon: 'LuChartColumn', t: 'Compare prompts fairly: same task, same checks, results recorded.' },
  ],
  roadmap: [
    { icon: 'LuBrain', k: 'Week 3', t: 'How LLMs work and fail', s: 'Tokens, context, hallucination, privacy, rules.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Prompt engineering I', s: 'Prompt anatomy; zero-shot and few-shot.' },
    { icon: 'LuBraces', k: 'Week 5', t: 'Prompt engineering II', s: 'Step by step, JSON output, testing, templates.' },
    { icon: 'LuCode', k: 'Weeks 6–12', t: 'AI-assisted coding to the task', s: 'Coding assistants, checking output, assessment.' },
  ],
  body: [
    // ---------------- Part 1 ----------------
    { type: 'divider', n: 1, icon: 'LuLayers', topics: ['Why prompts fail', 'The five parts of a prompt', 'Context the model cannot guess', 'Constraints and output format'] },
    {
      type: 'keyidea', icon: 'LuMessageSquare', title: 'The model only knows what you tell it',
      statement: 'A vague prompt gets a generic answer. The model cannot see your project, your level, your deadline or what “good” means to you.',
      sub: 'Prompting is not a trick. It is writing a clear brief, the same skill as explaining a task to a new teammate.',
    },
    {
      type: 'diagram', title: 'The anatomy of a prompt',
      visual: { kind: 'layers', items: [
        { t: 'Role', s: 'Who should answer: “You are a senior Java reviewer.”', tone: 'dark' },
        { t: 'Context', s: 'What it needs to know: stack, versions, your code, who it is for.' },
        { t: 'Task', s: 'One clear verb: explain, write, review, fix, compare.', tone: 'acc' },
        { t: 'Constraints', s: 'Limits and format: length, libraries, style, “bullet list”.' },
        { t: 'Examples', s: 'One or two samples of the output you want (optional).' },
      ] },
      side: { head: 'Not every prompt needs all five', items: ['Task is always needed.', 'Context fixes most generic answers.', 'Constraints fix most format problems.', 'Examples fix style the model keeps missing.'] },
    },
    {
      type: 'compare', title: 'A weak prompt, rewritten',
      cols: [
        { head: 'Weak', icon: 'LuX', tone: 'bad', items: ['“Fix my code.”', 'Which code? Which error?', 'What does fixed mean?', 'Result: a guess, rewritten in a new style'] },
        { head: 'Strong', icon: 'LuCheck', tone: 'good', items: ['“This Express route returns 500 when the body is empty.”', 'Pastes the route and the stack trace', '“Find the cause, change as little as possible, explain why.”', 'Result: a targeted fix you can check'] },
      ],
      verdict: 'Most of the improvement came from context and a clear success condition, not clever wording.',
    },
    {
      type: 'code', title: 'A five-part prompt in full', lang: 'text', file: 'prompt.txt',
      code: `ROLE
You are a patient tutor for a 2nd-year CSE student.

CONTEXT
I am learning Java collections. Here is my method:
<paste countWords() here>

TASK
Explain why it runs slowly on a 1 MB text file.

CONSTRAINTS
- Under 150 words, then one improved version of the method.
- Use only java.util; no streams yet.
- Point to the exact line that causes the slowdown.

EXAMPLE OF THE STYLE I WANT
"Line 7 copies the whole list on every loop, so ..."`,
      points: ['Labels make the parts easy to see and change.', 'Context says the level and the limits on tools.', 'Constraints set length, libraries and format.', 'Never paste secrets or personal data: week 3 rules apply.'],
    },
    {
      type: 'cards', title: 'Does the role line help?',
      cards: [
        { icon: 'LuGraduationCap', head: 'Sets the level', text: '“Tutor for a 2nd-year student” changes depth and tone.' },
        { icon: 'LuSearchCheck', head: 'Sets the lens', text: '“Security reviewer” looks for different problems.', tone: 'sky' },
        { icon: 'LuCircleOff', head: 'Adds no facts', text: '“You are an expert” does not make answers true.', tone: 'warn' },
        { icon: 'LuScale', head: 'Keep it short', text: 'One line; spend the words on context instead.', tone: 'good' },
      ],
    },
    {
      type: 'table', title: 'Constraints that change the answer',
      head: ['Constraint', 'Example', 'Effect'],
      widths: [0.22, 0.44, 0.34],
      firstBold: true,
      rows: [
        ['Length', '“In 5 bullet points, under 80 words.”', 'Stops long, padded replies'],
        ['Audience', '“For a first-year student.”', 'Sets vocabulary and depth'],
        ['Tools', '“Python 3.12, pandas only, no loops.”', 'Avoids unusable code'],
        ['Format', '“A table with columns: bug, line, fix.”', 'Easy to read and compare'],
        ['Honesty', '“If unsure, say so and say how to check.”', 'Fewer confident guesses'],
      ],
    },
    {
      type: 'steps', title: 'Rewriting a weak prompt in four moves',
      steps: [
        { icon: 'LuTarget', head: 'Name the task', text: 'One verb and one object: “review this SQL query”.' },
        { icon: 'LuFileText', head: 'Add context', text: 'Code, error, versions, your level, the goal.' },
        { icon: 'LuRuler', head: 'Set limits', text: 'Length, format, tools, what not to change.' },
        { icon: 'LuCircleCheck', head: 'Define done', text: 'How you will judge the answer.' },
      ],
    },
    {
      type: 'code', title: 'Iterate: the follow-up is part of the prompt', lang: 'text', file: 'follow_up.txt',
      code: `You:  Write a Python function that checks if a string
      is a valid Indian mobile number.

AI:   def is_valid(s): return len(s) == 10 and s.isdigit()

You:  It accepts "0123456789". Indian mobile numbers start
      with 6, 7, 8 or 9, and may have a +91 prefix.
      Fix it and add 5 test cases, including both edge cases.

AI:   ...  (a corrected version with tests)

You:  Does it accept "+91 98765 43210" with spaces?`,
      codeW: 8.4,
      points: ['The first answer is a draft.', 'Point at the exact failure with a concrete input.', 'Ask for tests that prove the fix.', 'Then run them yourself: week 3’s rule.'],
    },
    {
      type: 'mistakes', title: 'Prompt mistakes we see most',
      items: [
        { bad: 'Five tasks in one prompt.', fix: 'One task per prompt; chain them.' },
        { bad: '“Make it better.”', fix: 'Say better how: faster, shorter, more readable.' },
        { bad: 'No code or error pasted.', fix: 'Paste the smallest piece that shows the problem.' },
        { bad: 'Accepting the first reply.', fix: 'Follow up: “That fails on empty input; fix it.”' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'The assistant’s answer uses a library your project does not allow. Which part of the prompt was missing?', options: ['Role', 'Constraints', 'Examples', 'Nothing'], answer: 1, why: 'State tool limits as constraints: “Use only the standard library.”' },
        { q: 'The single biggest improvement to “fix my code” is usually:', options: ['Adding “please”', 'Adding context: the code, the error and the goal', 'Writing in capitals', 'A longer role'], answer: 1, why: 'The model cannot fix what it cannot see.' },
      ],
    },
    // ---------------- Part 2 ----------------
    { type: 'divider', n: 2, icon: 'LuListOrdered', topics: ['Zero-shot prompting', 'Few-shot prompting', 'Choosing good examples', 'Comparing prompts fairly'] },
    {
      type: 'compare', title: 'Zero-shot vs few-shot',
      cols: [
        { head: 'Zero-shot', icon: 'LuZap', tone: 'acc', items: ['Instructions only, no examples', 'Fast to write', 'Works for common tasks', 'Format may drift between runs'] },
        { head: 'Few-shot', icon: 'LuListOrdered', tone: 'sky', items: ['Instructions plus 2–5 worked examples', 'The model copies the pattern', 'Best for a fixed format or a house style', 'Uses more tokens'] },
      ],
      verdict: 'Start zero-shot. Add examples only when the output keeps missing the format or style you need.',
    },
    {
      type: 'code', title: 'Zero-shot: clear instructions, no examples', lang: 'text', file: 'zero_shot.txt',
      code: `Write a commit message for the diff below.

Rules:
- First line: imperative, under 60 characters.
- Blank line, then 1-3 bullet points on what changed and why.
- No emojis, no ticket numbers.

<paste git diff here>`,
      points: ['Rules describe the output exactly.', 'Often enough for common formats.', 'Run it on 3 diffs and check each rule.', 'If one rule keeps failing, try few-shot.'],
    },
    {
      type: 'code', title: 'Few-shot: show the pattern', lang: 'text', file: 'few_shot.txt',
      code: `Turn each bug report into a test case name.

Report: Login crashes when the password is empty
Test: login_rejects_empty_password

Report: Cart total is wrong when a coupon is removed
Test: cart_total_updates_after_coupon_removed

Report: Search returns nothing for uppercase queries
Test: search_is_case_insensitive

Report: Profile photo upload fails above 2 MB
Test:`,
      points: ['Three examples fix the naming style.', 'The last line leaves a gap for the model to fill.', 'Examples beat long descriptions of a style.', 'Likely reply: photo_upload_accepts_large_files.'],
    },
    {
      type: 'cards', title: 'Choosing good examples',
      cards: [
        { icon: 'LuShuffle', head: 'Varied', text: 'Cover different cases, not three near copies.' },
        { icon: 'LuCircleCheck', head: 'Correct', text: 'The model copies mistakes too.', tone: 'good' },
        { icon: 'LuRuler', head: 'Consistent', text: 'Same format and labels every time.', tone: 'sky' },
        { icon: 'LuMinimize2', head: 'Short', text: 'Two or three are usually enough.', tone: 'warn' },
      ],
    },
    {
      type: 'keyidea', icon: 'LuListOrdered', title: 'Examples are instructions too',
      statement: 'The model copies everything about your examples: length, tone, format and mistakes.',
      sub: 'If every example is about login, answers may drift towards login. If one example has a typo, expect typos.',
    },
    {
      type: 'table', title: 'Which approach for which task?',
      head: ['Task', 'Start with', 'Why'],
      widths: [0.36, 0.2, 0.44],
      firstBold: true,
      rows: [
        ['Explain a concept', 'Zero-shot', 'Common task; set the level and length'],
        ['Write a function from a spec', 'Zero-shot', 'Spec plus constraints is the key'],
        ['Match your team’s naming style', 'Few-shot', 'Style is easier shown than described'],
        ['Turn notes into a fixed table', 'Few-shot', 'Examples lock the columns and format'],
        ['Classify feedback into your labels', 'Few-shot', 'Examples define each label'],
      ],
    },
    {
      type: 'steps', title: 'Comparing prompts fairly',
      steps: [
        { icon: 'LuCopy', head: 'Same input', text: 'Use the same code, question or data each time.' },
        { icon: 'LuListChecks', head: 'Same checks', text: 'Decide what “correct” means before you run.' },
        { icon: 'LuRepeat', head: 'Run more than once', text: 'Try each prompt 2–3 times; replies vary.' },
        { icon: 'LuTable', head: 'Record it', text: 'Prompt, output, pass or fail, notes.' },
      ],
    },
    {
      type: 'diagram', title: 'One rewrite exercise, scored (illustrative)',
      visual: { kind: 'chart', type: 'bar', data: [
        { name: 'checks passed (of 5)', labels: ['Weak', '+ context', '+ constraints', '+ examples'], values: [1, 3, 4, 5] },
      ], yTitle: 'Checks passed' },
      side: { head: 'What the student found', items: ['Context gave the biggest jump.', 'Constraints fixed length and libraries.', 'Two examples fixed the naming style.', 'Your numbers will differ: record your own.'] },
    },
    {
      type: 'table', title: 'The class list: five weak prompts to rewrite',
      head: ['#', 'Weak prompt', 'What is missing'],
      widths: [0.06, 0.4, 0.54],
      rows: [
        ['1', '“Explain recursion.”', 'Level, length, an example from your language'],
        ['2', '“Why is my code not working?”', 'The code, the error, what you expected'],
        ['3', '“Write a login page.”', 'Stack, fields, validation, what not to include'],
        ['4', '“Make this SQL faster.”', 'Table sizes, indexes, the database, the query plan'],
        ['5', '“Write test cases.”', 'The function, the framework, edge cases to cover'],
      ],
      note: 'Use your own saved prompts if you have them; these are the fallback.',
    },
    {
      type: 'mistakes', title: 'Few-shot mistakes',
      items: [
        { bad: 'Three examples that are nearly identical.', fix: 'Vary them so the pattern, not the topic, is clear.' },
        { bad: 'An example with an error in it.', fix: 'Check every example: the model will copy it.' },
        { bad: 'Ten long examples for a simple format.', fix: 'Two or three short ones; save the tokens.' },
        { bad: 'Examples and instructions that disagree.', fix: 'Make the examples follow every rule you state.' },
      ],
    },
    {
      type: 'lab', title: 'Rewrite five weak prompts', ref: 'Part 2 practice', time: '30 min',
      goal: 'Prove, with your own results, what each part of a prompt adds.',
      steps: [
        'Take five weak prompts: the ones you saved last week, or from the class list.',
        'Rewrite each with role, context, task and constraints; use few-shot for at least one.',
        'Run the weak and the strong version on the same input; score both against checks you set first.',
        'Record prompt, output summary and score in a table; write two lines on what helped most.',
      ],
      deliver: 'Prompt rewrite exercise: five before-and-after prompts with scores and notes.',
      visual: { kind: 'terminal', title: 'rewrites.md', lines: ['#  weak  strong  key change', '1  1/5   4/5     pasted the error', '2  2/5   5/5     few-shot names', '3  3/5   4/5     word limit', '4  0/5   3/5     stated Python 3.12', '5  2/5   5/5     defined done'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'The model keeps formatting dates differently from your project. Best next step:', options: ['Repeat the rule in capitals', 'Add two or three examples (few-shot)', 'Use a longer role', 'Raise the temperature'], answer: 1, why: 'Examples lock a format faster than more instructions.' },
        { q: 'To compare two prompts fairly you should:', options: ['Use different inputs', 'Use the same input and the same checks', 'Run each once', 'Judge by length'], answer: 1, why: 'Only the prompt should change; checks decided in advance keep it honest.' },
      ],
    },
  ],
  recap: [
    'A prompt is a brief: role, context, task, constraints and, when needed, examples.',
    'Context fixes most generic answers; constraints fix most format problems.',
    'Zero-shot first; few-shot when the format or style keeps drifting.',
    'Good examples are correct, varied, consistent and few.',
    'Compare prompts on the same input with checks decided first, and record the results.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Label the five parts in two good prompts.', 'Rewrite “explain recursion”.'] },
    { level: 'Core', items: ['Rewrite five weak prompts.', 'Score and record before and after.'] },
    { level: 'Stretch', items: ['A few-shot prompt for your project’s naming style.', 'Test it on five new inputs.'] },
  ],
  next: {
    cards: [
      { icon: 'LuBraces', k: 'Next week', t: 'Prompt engineering II: step-by-step prompting, JSON and table output, testing prompts, reusable templates.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Prompt rewrite exercise: five prompts, before and after, with scores.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Pick one coding task you do often in your project; next week it becomes a template.' },
    ],
  },
};
