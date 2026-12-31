// Tier 1 · AI Literacy (all programmes), week 7: AI-assisted coding II. Session S5 (one 2-hour session).
module.exports = {
  weekTitle: 'AI-assisted coding II',
  outcomes: [
    { icon: 'LuBookOpen', t: 'Ask an assistant to explain unfamiliar code, then check its explanation with a trace.' },
    { icon: 'LuTerminal', t: 'Read a Python traceback yourself: the error type, the message and the line that failed.' },
    { icon: 'LuBug', t: 'Debug with AI help by giving full context and asking for causes, not just a patch.' },
    { icon: 'LuRefreshCw', t: 'Refactor with AI behind tests, and catch the behaviour it quietly changes.' },
    { icon: 'LuNotebookPen', t: 'Keep a prompt log that shows what you asked, what you kept and what you checked.' },
  ],
  roadmap: [
    { icon: 'LuCode', k: 'Week 6', t: 'AI-assisted coding I', s: 'Assistants set up; code from a clear spec.' },
    { icon: 'LuMapPin', k: 'This week', t: 'AI-assisted coding II', s: 'Explain, debug and refactor; prompt log.' },
    { icon: 'LuFlaskConical', k: 'Week 8', t: 'AI-assisted coding III', s: 'Tests, edge cases and docs with AI.' },
    { icon: 'LuClipboardCheck', k: 'Weeks 9–12', t: 'Checking to the task', s: 'Review, responsible use, assessment.' },
  ],
  body: [
    { type: 'divider', n: 5, icon: 'LuBug', topics: ['Explaining unfamiliar code', 'Reading error messages', 'Finding bugs with AI help', 'Refactoring safely; the prompt log'] },
    {
      type: 'keyidea', icon: 'LuBookOpen', title: 'Understand it before you change it',
      statement: 'Most of a developer’s time goes on reading code, not writing it. An assistant can explain code quickly, but an explanation is a claim. You check it the same way you check code: by running it.',
      sub: 'If you cannot explain a line in your own words, you are not ready to change it.',
    },
    {
      type: 'code', title: 'Unfamiliar code from a teammate', lang: 'py', file: 'summary.py',
      code: `from collections import defaultdict

def summarise(rows):
    out = defaultdict(lambda: [0, 0])
    for r in rows:
        out[r["course"]][0] += r["score"]
        out[r["course"]][1] += 1
    return {c: round(t / n, 1) for c, (t, n) in sorted(out.items())}`,
      codeW: 8.4,
      points: ['What is the lambda for?', 'What does each pair hold?', 'Why sorted?', 'What happens with an empty list?'],
    },
    {
      type: 'compare', title: 'Asking for an explanation',
      cols: [
        { head: 'Weak prompt', icon: 'LuCircleX', tone: 'bad', items: ['“Explain this.”', 'No level, no purpose', 'A long, generic answer', 'Nothing you can check'] },
        { head: 'Strong prompt', icon: 'LuCircleCheck', tone: 'good', items: ['“Explain line by line for a 2nd-year student.”', '“What are the inputs and the output?”', '“What happens if rows is empty?”', '“Give a small example and its result.”'] },
      ],
      verdict: 'Ask for an example you can run. A worked example is an explanation you can test.',
    },
    {
      type: 'table', title: 'Check the explanation with a trace',
      head: ['Step', 'Row', 'out after the step'],
      widths: [0.14, 0.36, 0.5],
      firstBold: true,
      rows: [
        ['1', 'DSA, 80', 'DSA: [80, 1]'],
        ['2', 'ML, 70', 'DSA: [80, 1] · ML: [70, 1]'],
        ['3', 'DSA, 65', 'DSA: [145, 2] · ML: [70, 1]'],
        ['Return', '—', '{"DSA": 72.5, "ML": 70.0}: average per course'],
        ['Empty list', '—', '{}: no division happens, so no error'],
      ],
      note: 'We ran it: the output matches. Each pair is [total, count]; the lambda makes a new [0, 0] for each new course.',
    },
    {
      type: 'quiz', questions: [
        { q: 'The assistant says summarise([]) raises ZeroDivisionError. What do you do?', options: ['Believe it', 'Run summarise([]) and see', 'Add try/except', 'Ask again until it agrees'], answer: 1, why: 'It returns {}; no division runs. One run settles the claim.' },
        { q: 'Which prompt gives you something you can check?', options: ['“Explain this code”', '“Is this good code?”', '“Explain it and give one input with its exact output”', '“Rewrite it better”'], answer: 2, why: 'A concrete input and output can be run and compared.' },
      ],
    },
    {
      type: 'code', title: 'A real traceback', lang: 'text', file: 'terminal',
      code: `$ python report.py
Traceback (most recent call last):
  File "report.py", line 13, in <module>
    print(flag_low(students))
  File "report.py", line 6, in flag_low
    if attendance_pct(s["present"], s["total"]) < limit]
  File "report.py", line 2, in attendance_pct
    return round(present / total * 100, 1)
                 ~~~~~~~~^~~~~~~
ZeroDivisionError: division by zero`,
      codeW: 8.4,
      points: ['Read the last line first: type and message.', 'The frame just above it is where it broke.', 'Read upwards to see who called it.', 'Here: Neel has total = 0.'],
    },
    {
      type: 'table', title: 'Python errors and their usual causes',
      head: ['Error', 'Usual cause', 'First check'],
      widths: [0.26, 0.4, 0.34],
      firstBold: true,
      rows: [
        ['KeyError: \'total\'', 'A dictionary has no such key', 'Print the keys; check spelling'],
        ['TypeError', 'Wrong type: str + int, None called', 'print(type(x)) just before'],
        ['IndexError', 'Index past the end of a list', 'Length of the list; loop range'],
        ['AttributeError: NoneType', 'A function returned None', 'Which call returned nothing?'],
        ['ModuleNotFoundError', 'Package missing, or wrong environment', 'Which python and which venv?'],
        ['ZeroDivisionError', 'A count or total is 0', 'What should happen for zero?'],
      ],
    },
    {
      type: 'code', title: 'A debugging prompt that works', lang: 'text', file: 'debug_prompt.txt',
      code: `I am a 2nd-year student. My Python script fails.

Goal: list students with attendance below 75%.
Expected: ['Ravi', 'Neel']   Actual: the error below.

Code (report.py, 13 lines):
<paste the code>

Full error:
<paste the whole traceback>

What I tried: printed students; Neel has total = 0.

1. List the likely causes, most likely first.
2. For the top cause, explain why, then suggest a fix.
3. Do not rewrite the whole file. Ask if a rule is unclear.`,
      codeW: 8.4,
      points: ['Goal, expected and actual.', 'The whole traceback, not a summary.', 'What you already tried.', 'Causes first, then a small fix.'],
    },
    {
      type: 'steps', title: 'The debugging loop',
      steps: [
        { icon: 'LuRepeat', head: 'Reproduce', text: 'Make it fail on purpose, every time.' },
        { icon: 'LuScissors', head: 'Shrink', text: 'Smallest input that still fails.' },
        { icon: 'LuLightbulb', head: 'Hypothesise', text: 'Name a cause; ask AI for others.' },
        { icon: 'LuFlaskConical', head: 'Fix and test', text: 'Change one thing; add a test.' },
      ],
    },
    {
      type: 'compare', title: 'A fix that hides the bug vs one that fixes it',
      cols: [
        { head: 'Hides it', icon: 'LuEyeOff', tone: 'bad', items: ['try: … except: pass', 'Neel silently disappears from the report', 'The next bug is hidden too', 'Often what a quick AI patch does'] },
        { head: 'Fixes it', icon: 'LuCircleCheck', tone: 'good', items: ['Decide the rule: total 0 → 0%, and flag it', 'if total == 0: return 0', 'A test for the zero case', 'Matches what the teacher expects'] },
      ],
      verdict: 'A bug fix is a decision about behaviour. Make the decision yourself; let AI help type it.',
    },
    {
      type: 'code', title: 'Seeded bug: the list that remembers', lang: 'py', file: 'marks.py',
      code: `def add_mark(mark, marks=[]):        # the default is made once
    marks.append(mark)
    return marks

print(add_mark(80))    # [80]
print(add_mark(65))    # [80, 65]   <- expected [65]

def add_mark(mark, marks=None):      # fixed
    if marks is None:
        marks = []
    marks.append(mark)
    return marks`,
      codeW: 8.4,
      points: ['No error message at all: only wrong output.', 'A default list is shared across calls.', 'Use None, then make a new list.', 'Assistants often spot this pattern fast.'],
    },
    {
      type: 'code', title: 'Seeded bug: the first mark goes missing', lang: 'py', file: 'stats.py',
      code: `def average(marks):
    total = 0
    for i in range(1, len(marks)):     # starts at 1: skips marks[0]
        total += marks[i]
    return total / len(marks)

print(average([80, 70, 90]))           # 53.3   <- expected 80.0

def average(marks):                    # fixed, and shorter
    return sum(marks) / len(marks) if marks else 0.0`,
      codeW: 8.4,
      points: ['Wrong output, no error.', 'Check by hand: (80 + 70 + 90) / 3 = 80.', 'A test with three marks catches it.', 'Ask AI: “why is this not 80?”'],
    },
    {
      type: 'mistakes', title: 'Debugging-with-AI mistakes',
      items: [
        { bad: 'Pasting only “it doesn’t work”.', fix: 'Goal, expected, actual, full traceback.' },
        { bad: 'Accepting a whole-file rewrite.', fix: 'Ask for the smallest change; read the diff.' },
        { bad: 'Pasting API keys or student data.', fix: 'Remove secrets; use made-up rows.' },
        { bad: 'Not re-running after the fix.', fix: 'Run it, plus a test for that bug.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'In a traceback, where do you look first?', options: ['The first line', 'The last line: error type and message', 'The middle frame', 'The file name only'], answer: 1, why: 'The last line names the error; the frame above it shows where.' },
        { q: 'The assistant suggests wrapping the loop in try/except: pass. Good fix?', options: ['Yes, the error is gone', 'No: it hides the bug and drops data silently', 'Yes, if it is fast', 'Only on Fridays'], answer: 1, why: 'The cause is still there; a student vanishes from the report without warning.' },
      ],
    },
    {
      type: 'keyidea', icon: 'LuRefreshCw', title: 'Refactoring: same behaviour, better shape',
      statement: 'A refactor changes how code is written, never what it does. So write tests that pin today’s behaviour first, ask for the refactor, then run the tests. Any failure is a behaviour change.',
      sub: 'Tests first. Without them you cannot tell a refactor from a rewrite.',
    },
    {
      type: 'code', title: 'Before: one long function', lang: 'py', file: 'report_v1.py',
      code: `def report(rows):
    s = ""
    for r in rows:
        if r["total"] > 0:
            p = r["present"] / r["total"] * 100
        else:
            p = 0
        if p < 75:
            s = s + r["name"] + ": " + str(round(p, 1)) + "% LOW\\n"
        else:
            s = s + r["name"] + ": " + str(round(p, 1)) + "%\\n"
    return s`,
      codeW: 8.4,
      points: ['Works, but repeats itself.', 'The 75 is a magic number.', 'Hard to test one line of output.', 'We asked: “refactor, keep behaviour”.'],
    },
    {
      type: 'code', title: 'After: what the assistant gave back', lang: 'py', file: 'report_v2.py',
      code: `LIMIT = 75

def attendance_pct(present: int, total: int) -> float:
    return round(present / total * 100, 1) if total else 0.0

def report_line(row: dict) -> str:
    pct = attendance_pct(row["present"], row["total"])
    flag = " LOW" if pct < LIMIT else ""
    return f"{row['name']}: {pct}%{flag}"

def report(rows: list[dict]) -> str:
    return "".join(report_line(r) + "\\n" for r in rows)`,
      codeW: 8.4,
      points: ['Cleaner and easier to test.', 'Looks the same. Is it?', 'We ran the old tests on it.', 'Two of them failed.'],
    },
    {
      type: 'table', title: 'The tests caught two behaviour changes',
      head: ['Input', 'Before (v1)', 'After (v2)', 'Why'],
      widths: [0.28, 0.22, 0.2, 0.3],
      firstBold: true,
      rows: [
        ['Neel: 0 of 0', 'Neel: 0% LOW', 'Neel: 0.0% LOW', '0 became 0.0'],
        ['2,999 of 4,000 (74.975%)', '75.0% LOW', '75.0%', 'v2 rounds before comparing'],
        ['Asha: 38 of 40', 'Asha: 95.0%', 'Asha: 95.0%', 'Same'],
      ],
      note: 'Fix: compare the unrounded value and round only for display; return 0 not 0.0. Then all tests pass. We ran both versions to get these rows.',
    },
    {
      type: 'table', title: 'Refactor requests: safe and risky',
      head: ['Request', 'Risk', 'Why'],
      widths: [0.42, 0.14, 0.44],
      firstBold: true,
      rows: [
        ['Rename variables for clarity', 'Low', 'Easy to review in a diff'],
        ['Extract a function, same behaviour', 'Low', 'Small, testable step'],
        ['Replace a magic number with a constant', 'Low', 'Check every use changed'],
        ['Make it faster', 'Medium', 'Often changes edge cases'],
        ['Rewrite in a different style or library', 'High', 'Many changes at once; hard to review'],
      ],
      note: 'One kind of change per request, then run the tests and commit.',
    },
    {
      type: 'code', title: 'A prompt log entry', lang: 'text', file: 'prompt-log.md',
      code: `## 2027-03-03  report.py crashes on Neel
Tool: chat assistant (school account)
Prompt: goal, expected, actual, full traceback, what I tried.
         Asked for causes first.
Answer: total = 0 for students who joined late (correct).
         Suggested try/except (rejected: hides the bug).
Kept:   if total == 0: return 0, plus a test for it.
Checked: ran report.py and pytest; 4 passed.
Learned: read the last traceback line first.`,
      codeW: 8.4,
      points: ['Short: five or six lines.', 'Record what you rejected, too.', 'Show how you checked it.', 'This is your evidence of your own work.'],
    },
    {
      type: 'cards', title: 'Why keep a prompt log',
      cards: [
        { icon: 'LuShieldCheck', head: 'Honesty', text: 'Shows exactly where AI helped.' },
        { icon: 'LuRepeat', head: 'Reuse', text: 'Good prompts become templates.', tone: 'sky' },
        { icon: 'LuGraduationCap', head: 'Learning', text: 'You see your own mistakes repeat.', tone: 'good' },
        { icon: 'LuMessageSquare', head: 'Viva-ready', text: 'Answers “how did you build this?”', tone: 'warn' },
      ],
    },
    {
      type: 'lab', title: 'Debug a seeded-bug codebase', ref: 'S5 practice', time: '50 min',
      goal: 'A small attendance project has four planted bugs. Find and fix them with AI help, and log every prompt.',
      steps: [
        'Run the tests; read each failure and traceback yourself first.',
        'For each bug, write a full debugging prompt; ask for causes.',
        'Apply the smallest fix; add a test that would have caught it.',
        'Refactor one function behind tests; note any behaviour change.',
      ],
      deliver: 'All tests passing, one new test per bug, and a prompt log with an entry per bug.',
      visual: { kind: 'terminal', title: 'pytest', lines: ['before: 4 failed, 6 passed', 'bug 1: total = 0', 'bug 2: mutable default', 'bug 3: off-by-one loop', 'bug 4: string vs int', 'after: 14 passed'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'You ask for a refactor and every test still passes. What does that tell you?', options: ['The code is perfect', 'Behaviour is unchanged for what the tests cover', 'No tests are needed now', 'The assistant is always right'], answer: 1, why: 'Tests only pin what they check; untested edge cases may still have changed.' },
        { q: 'What belongs in a prompt log entry?', options: ['Only the final code', 'Prompt, what you kept and rejected, and how you checked', 'Your password', 'Nothing if the fix worked'], answer: 1, why: 'The log is evidence of your judgement, not just the tool’s output.' },
      ],
    },
  ],
  recap: [
    'Ask for line-by-line explanations with an example, then run the example to check the claim.',
    'Read a traceback from the bottom: error type and message, then the line that failed.',
    'Debugging prompts need goal, expected, actual, full error and what you tried; ask for causes first.',
    'Refactor behind tests; a failing test means behaviour changed, even if the code looks the same.',
    'Keep a prompt log: what you asked, what you kept or rejected, and how you checked.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Explain a function; trace it.', 'Read three tracebacks.'] },
    { level: 'Core', items: ['Fix the four seeded bugs.', 'A prompt log entry per bug.'] },
    { level: 'Stretch', items: ['Refactor one module behind tests.', 'Use a debugger with an assistant.'] },
  ],
  next: {
    cards: [
      { icon: 'LuFlaskConical', k: 'Next week', t: 'AI-assisted coding III: unit tests, edge cases and documentation with AI help.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Lab sign-off: seeded bugs fixed with tests, and a prompt log.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Pick one function from your project that has no tests yet.' },
    ],
  },
};
