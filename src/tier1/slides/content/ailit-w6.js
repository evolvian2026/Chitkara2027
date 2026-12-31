// Tier 1 · AI Literacy (all programmes), week 6: AI-assisted coding I. Session S4 (one 2-hour session).
module.exports = {
  weekTitle: 'AI-assisted coding I',
  outcomes: [
    { icon: 'LuSettings', t: 'Set up a coding assistant in your editor, with privacy settings you have chosen on purpose.' },
    { icon: 'LuLayoutGrid', t: 'Know when to use inline completion, a chat assistant or an AI editor.' },
    { icon: 'LuFileText', t: 'Write a clear spec, with inputs, outputs, rules and edge cases, before asking for code.' },
    { icon: 'LuListOrdered', t: 'Generate code in small steps: one function, read it, test it, commit it.' },
    { icon: 'LuSearchCheck', t: 'Review generated code line by line and catch bugs before they reach your project.' },
  ],
  roadmap: [
    { icon: 'LuBraces', k: 'Week 5', t: 'Prompt engineering II', s: 'Step by step, JSON output, testing, templates.' },
    { icon: 'LuMapPin', k: 'This week', t: 'AI-assisted coding I', s: 'Assistants set up; code from a clear spec.' },
    { icon: 'LuBug', k: 'Week 7', t: 'AI-assisted coding II', s: 'Explain, debug and refactor; prompt log.' },
    { icon: 'LuClipboardCheck', k: 'Weeks 8–12', t: 'Checking to the task', s: 'Review, responsible use, assessment.' },
  ],
  body: [
    { type: 'divider', n: 4, icon: 'LuCode', topics: ['Choosing and setting up an assistant', 'Privacy settings that matter', 'Writing a clear spec', 'Small steps, read and test every line'] },
    {
      type: 'keyidea', icon: 'LuUsers', title: 'The assistant types fast; you stay responsible',
      statement: 'Treat a coding assistant like a quick, confident junior who has never seen your project. It saves typing. You decide what is correct, safe and allowed.',
      sub: 'If you cannot explain a line, it does not go into your project.',
    },
    {
      type: 'cards', title: 'Four kinds of coding assistant',
      cards: [
        { icon: 'LuGithub', head: 'GitHub Copilot', text: 'Ghost-text suggestions and chat inside VS Code.' },
        { icon: 'LuMessageSquare', head: 'ChatGPT', text: 'Chat in the browser: explain, plan, draft code.', tone: 'sky' },
        { icon: 'LuMessageCircle', head: 'Claude', text: 'Chat for longer files, specs and careful review.', tone: 'good' },
        { icon: 'LuMousePointer2', head: 'Cursor', text: 'A VS Code-based editor with AI edits across files.', tone: 'warn' },
      ],
    },
    {
      type: 'table', title: 'Which tool for which job?',
      head: ['Job', 'Good fit', 'Why'],
      widths: [0.3, 0.28, 0.42],
      firstBold: true,
      rows: [
        ['Finish the line you are typing', 'Inline completion', 'Fast; sees the file you are in'],
        ['Plan a module or explain an error', 'Chat assistant', 'Room to give context and ask back'],
        ['Draft one function from a spec', 'Chat or editor chat', 'You paste the spec; it answers in one block'],
        ['Change several files at once', 'AI editor (later weeks)', 'Powerful, so review every diff'],
      ],
      note: 'Plans and free tiers change: check each tool’s current student terms before you sign up.',
    },
    {
      type: 'diagram', title: 'How an inline suggestion happens',
      visual: { kind: 'seq', actors: ['You', 'VS Code', 'Assistant service'], msgs: [
        { a: 0, b: 1, t: 'type: def average(marks):' },
        { a: 1, b: 2, t: 'nearby code + open files as context' },
        { a: 2, b: 1, t: 'suggested lines' },
        { a: 1, b: 0, t: 'grey ghost text' },
        { a: 0, b: 1, t: 'Tab to accept, Esc to reject', tone: 'good' },
      ] },
      side: { head: 'What this means', items: ['Your code is sent to a server.', 'It guesses from patterns, not your spec.', 'A suggestion is a draft, not an answer.', 'Esc is a perfectly good choice.'] },
    },
    {
      type: 'steps', title: 'Setting up Copilot in VS Code',
      steps: [
        { icon: 'LuGraduationCap', head: 'Student access', text: 'Verify via the GitHub Student Developer Pack.' },
        { icon: 'LuPuzzle', head: 'Install', text: 'Add the GitHub Copilot extension in VS Code.' },
        { icon: 'LuLogIn', head: 'Sign in', text: 'Sign in with GitHub; check the status icon.' },
        { icon: 'LuSettings', head: 'Settings', text: 'Review the privacy options before first use.' },
      ],
    },
    {
      type: 'cards', title: 'Settings to check on day one',
      cards: [
        { icon: 'LuDatabase', head: 'Data use', text: 'Can your prompts be used to train models? Choose.' },
        { icon: 'LuFileX', head: 'Excluded files', text: 'Turn suggestions off for .env and secrets files.', tone: 'warn' },
        { icon: 'LuCopy', head: 'Public code match', text: 'Block suggestions that copy public code.', tone: 'sky' },
        { icon: 'LuToggleRight', head: 'Quick off switch', text: 'Know how to pause it during an exam.', tone: 'good' },
      ],
    },
    {
      type: 'compare', title: 'Never paste these into any assistant',
      cols: [
        { head: 'Keep out', icon: 'LuShieldAlert', tone: 'bad', items: ['Passwords, API keys, tokens', 'Real student or customer data', 'Code your employer or client owns', 'Exam questions during an exam'] },
        { head: 'Do this instead', icon: 'LuShieldCheck', tone: 'good', items: ['Placeholders: API_KEY = "<redacted>"', 'Invented sample data (Asha, Ravi…)', 'A small made-up example of the problem', 'Follow your course’s AI-use rules'] },
      ],
      verdict: 'Assume anything you paste could be stored. If it would be a problem on a public page, keep it out.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Your project has a .env file with a database password. Best setting?', options: ['Leave suggestions on everywhere', 'Exclude .env and secret files from the assistant', 'Paste the password so it learns', 'Rename it to .txt'], answer: 1, why: 'Secrets should never be sent to an assistant as context.' },
        { q: 'You need help planning a whole module and explaining trade-offs. Best fit?', options: ['Inline completion', 'A chat assistant', 'Neither', 'Autocomplete in the terminal'], answer: 1, why: 'Chat gives room for context and follow-up questions.' },
      ],
    },
    {
      type: 'keyidea', icon: 'LuFileText', title: 'Spec first, code second',
      statement: 'A spec says what the code must do: its inputs, outputs, rules and edge cases. With a clear spec the assistant guesses less, and you know exactly what to check.',
      sub: 'Writing the spec is the part that needs your thinking. Do not hand it to the assistant.',
    },
    {
      type: 'compare', title: 'A vague request vs a spec',
      cols: [
        { head: 'Vague', icon: 'LuCircleX', tone: 'bad', items: ['“Write a grade calculator in Python”', 'Which grade bands? 0–100 or 0–10?', 'What about 89.5, −3 or "abc"?', 'You cannot tell if the answer is right'] },
        { head: 'Spec', icon: 'LuCircleCheck', tone: 'good', items: ['Bands: A 90–100, B 75–89, C 60–74…', 'Input: a number from 0 to 100', 'Errors: outside 0–100 or not a number', 'Examples you can turn into tests'] },
      ],
      verdict: 'The examples in a spec become your tests. That is how you check the code.',
    },
    {
      type: 'code', title: 'A spec you can paste', lang: 'text', file: 'grade_spec.txt',
      code: `Write one Python function, grade(score), and nothing else.

Input: score, an int or float from 0 to 100.
Output: a letter, using these bands (both ends included):
  A 90-100 | B 75-89.99 | C 60-74.99 | D 40-59.99 | F below 40

Errors:
- not a number (including True/False) -> TypeError
- below 0 or above 100 -> ValueError

Examples: 90 -> "A", 89.5 -> "B", 40 -> "D", 39.9 -> "F"
Style: a docstring, no imports, no printing.`,
      codeW: 8.4,
      points: ['“Nothing else” keeps the answer small.', 'Both ends of each band are stated.', 'The tricky input (True) is named.', 'Examples sit right next to the rules.'],
    },
    {
      type: 'diagram', title: 'Small steps: one function at a time',
      visual: { kind: 'cycle', items: [{ t: 'Spec', s: 'one function' }, { t: 'Generate', s: 'ask for that only' }, { t: 'Read', s: 'every line' }, { t: 'Test', s: 'spec examples' }, { t: 'Commit', s: 'then the next step' }], center: 'Small, checked steps' },
      side: { head: 'Why small', items: ['Short answers are easy to read.', 'A bug is found while it is fresh.', 'Each commit is a safe point to return to.', 'You learn the code as it grows.'] },
    },
    {
      type: 'code', title: 'What the assistant gave back', lang: 'py', file: 'grades.py',
      code: `def grade(score):
    """Return the letter grade for a score from 0 to 100."""
    if not isinstance(score, (int, float)):
        raise TypeError("score must be a number")
    if score < 0 or score > 100:
        raise ValueError("score must be 0-100")
    if score > 90:
        return "A"
    elif score >= 75:
        return "B"
    elif score >= 60:
        return "C"
    elif score >= 40:
        return "D"
    return "F"`,
      codeW: 8.4,
      points: ['Looks tidy and confident.', 'It even has a docstring and error checks.', 'It contains two bugs against our spec.', 'Can you find them before the next slide?'],
    },
    {
      type: 'steps', title: 'Reading generated code in four passes',
      steps: [
        { icon: 'LuScanLine', head: 'Shape', text: 'Name, inputs and return match the spec?' },
        { icon: 'LuPencil', head: 'Trace', text: 'Run one example through by hand.' },
        { icon: 'LuRuler', head: 'Edges', text: 'Check each boundary: 90, 75, 60, 40, 0, 100.' },
        { icon: 'LuEraser', head: 'Extras', text: 'Unasked imports, prints or dead code?' },
      ],
    },
    {
      type: 'table', title: 'Reviewing it line by line',
      head: ['Line', 'What it does', 'Matches the spec?'],
      widths: [0.3, 0.4, 0.3],
      rows: [
        ['isinstance(score, (int, float))', 'Rejects strings and None', 'No: True is an int, so it passes'],
        ['score < 0 or score > 100', 'Range check', 'Yes'],
        ['score > 90', 'Band A', 'No: 90 should be A, this gives B'],
        ['score >= 75 … >= 40', 'Bands B, C, D', 'Yes'],
        ['return "F"', 'Everything below 40', 'Yes'],
      ],
      note: 'Two bugs, both at the edges. Edge cases are where generated code most often goes wrong.',
    },
    {
      type: 'code', title: 'Turn the spec examples into tests', lang: 'py', file: 'test_grades.py',
      code: `import pytest
from grades import grade

@pytest.mark.parametrize("score, letter", [
    (100, "A"), (90, "A"), (89.5, "B"), (75, "B"),
    (74.9, "C"), (60, "C"), (40, "D"), (39.9, "F"), (0, "F"),
])
def test_bands(score, letter):
    assert grade(score) == letter

@pytest.mark.parametrize("bad", ["90", None, True])
def test_type_errors(bad):
    with pytest.raises(TypeError):
        grade(bad)`,
      codeW: 8.4,
      points: ['Every band edge is tested.', 'Write tests from the spec, not from the code.', 'Run: python -m pytest -q', 'You can ask the assistant for tests too, then check them.'],
    },
    {
      type: 'diagram', title: 'Run the tests, fix, run again',
      visual: { kind: 'terminal', title: 'python -m pytest -q', lines: ['FAILED test_bands[90-A]', "  assert 'B' == 'A'", 'FAILED test_type_errors[True]', '2 failed, 10 passed', '# fix: >= 90, reject bool', '12 passed'] },
      side: { head: 'The fixes', items: ['score > 90 becomes score >= 90.', 'Add: if isinstance(score, bool): raise TypeError.', 'Rerun every test, not just the failing ones.', 'Then commit: “grade(): bands and type checks”.'] },
    },
    {
      type: 'cards', title: 'What to check in any generated code',
      cards: [
        { icon: 'LuTarget', head: 'Does it meet the spec?', text: 'Every rule, every edge, every error case.' },
        { icon: 'LuBug', head: 'Edge cases', text: 'Zero, empty, negative, very large, wrong type.', tone: 'warn' },
        { icon: 'LuShield', head: 'Safety', text: 'No secrets, no unsafe input handling, no eval.', tone: 'bad' },
        { icon: 'LuPackage', head: 'New packages?', text: 'Does it import something that does not exist?', tone: 'sky' },
      ],
    },
    {
      type: 'mistakes', title: 'AI-assisted coding mistakes we see most',
      items: [
        { bad: 'Asking for the whole project in one prompt.', fix: 'One function per step, from a short spec.' },
        { bad: 'Accepting code because it runs once.', fix: 'Test every rule and edge in the spec.' },
        { bad: 'Installing a package it suggested blindly.', fix: 'Check it exists and is the real one first.' },
        { bad: 'Pressing Tab without reading.', fix: 'Read each suggestion; Esc is fine.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'The generated grade() returns "B" for 90. Which spec line does it break?', options: ['The error rules', 'Band A includes 90', 'The docstring rule', 'None, 90 is B'], answer: 1, why: 'The spec says A is 90–100, both ends included.' },
        { q: 'Where should your tests come from?', options: ['The generated code', 'The spec and its examples', 'Whatever passes', 'Random numbers only'], answer: 1, why: 'Tests from the code just confirm its bugs; tests from the spec check it.' },
      ],
    },
    {
      type: 'table', title: 'Being honest about AI use',
      head: ['Situation', 'What to do'],
      widths: [0.4, 0.6],
      firstBold: true,
      rows: [
        ['Lab or project work', 'Allowed in this course; note which tool you used and for what'],
        ['Code you submit', 'You must be able to explain every line if asked'],
        ['Assessed exam or test', 'Only if the instructions say so; otherwise switch it off'],
        ['Other courses', 'Follow that course’s own rules; ask if unsure'],
      ],
      note: 'From next week you will keep a prompt log: what you asked, what you kept, what you changed.',
    },
    {
      type: 'lab', title: 'Generate a module and review it', ref: 'S4 practice', time: '50 min',
      goal: 'One small module for your project, built function by function from a spec, with every line reviewed and tested.',
      steps: [
        'Set up an assistant in VS Code and check the privacy settings.',
        'Write a spec for a 2–3 function module from your project.',
        'Generate one function at a time; review it in a table like ours.',
        'Write tests from the spec; fix failures; commit after each function.',
      ],
      deliver: 'Lab sign-off: spec, review notes, passing tests, and you explain any line the instructor picks.',
      visual: { kind: 'terminal', title: 'git log --oneline', lines: ['a41c2e9 parse_row(): tests pass', '7b0d913 validate(): reject bool', '3fe81aa summary(): edge cases', '$ python -m pytest -q', '14 passed in 0.08s'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'At sign-off the instructor points at a line you cannot explain. What does that show?', options: ['Nothing, it passes tests', 'You have not reviewed the code properly yet', 'The assistant was wrong', 'The spec was too long'], answer: 1, why: 'Every line you submit is yours to explain.' },
        { q: 'Best size for each generation step?', options: ['The whole app', 'One function from a short spec', 'One character', 'Ten files'], answer: 1, why: 'Small steps are easy to read, test and commit.' },
      ],
    },
  ],
  recap: [
    'A coding assistant is a fast draft-writer; you stay responsible for every line.',
    'Pick the tool for the job, and set privacy options before you start: no secrets, ever.',
    'Write a spec first: inputs, outputs, rules, errors and examples.',
    'Generate one function at a time; read it, test it from the spec, then commit.',
    'Generated code fails most at the edges: test them all.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Set up an assistant; check settings.', 'Turn a vague request into a spec.'] },
    { level: 'Core', items: ['Generate and review one module.', 'Tests from the spec; all passing.'] },
    { level: 'Stretch', items: ['Same spec in two tools; compare.', 'Ask for tests, then find their gaps.'] },
  ],
  next: {
    cards: [
      { icon: 'LuBug', k: 'Next week', t: 'AI-assisted coding II: explain unfamiliar code, debug with an assistant, refactor safely, and keep a prompt log.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Lab sign-off: spec, line-by-line review, passing tests.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Find one bug or error message in your project to debug together next week.' },
    ],
  },
};
