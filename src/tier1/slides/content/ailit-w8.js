// Tier 1 · AI Literacy (all programmes), week 8: AI-assisted coding III. Session S6 (one 2-hour session).
module.exports = {
  weekTitle: 'AI-assisted coding III',
  outcomes: [
    { icon: 'LuFlaskConical', t: 'Ask an assistant for unit tests from a spec, and run them with pytest.' },
    { icon: 'LuScanSearch', t: 'Find edge cases with a checklist and with AI help: boundaries, empty, invalid and odd inputs.' },
    { icon: 'LuShieldAlert', t: 'Spot tests that lock in a bug, and write expected values from the spec instead.' },
    { icon: 'LuBug', t: 'Check a test suite by breaking the code on purpose and seeing a test fail.' },
    { icon: 'LuFileText', t: 'Write docstrings and a README with AI help, and check every claim and command.' },
  ],
  roadmap: [
    { icon: 'LuBug', k: 'Week 7', t: 'AI-assisted coding II', s: 'Explain, debug, refactor; prompt log.' },
    { icon: 'LuMapPin', k: 'This week', t: 'AI-assisted coding III', s: 'Tests, edge cases and docs with AI.' },
    { icon: 'LuSearchCheck', k: 'Week 9', t: 'Checking AI output I', s: 'Correctness, complexity, made-up APIs.' },
    { icon: 'LuClipboardCheck', k: 'Weeks 10–12', t: 'Responsible use', s: 'Privacy, integrity, assessed task.' },
  ],
  body: [
    { type: 'divider', n: 6, icon: 'LuFlaskConical', topics: ['Unit tests with AI help', 'Finding edge cases', 'Tests that really test', 'Docstrings and a README'] },
    {
      type: 'keyidea', icon: 'LuFlaskConical', title: 'A test is a claim you can run',
      statement: 'An assistant can write twenty tests in a minute. That is useful only if each test checks what the code should do. Tests copied from what the code does today will happily pass on a bug.',
      sub: 'Expected values come from the spec, not from running the code.',
    },
    {
      type: 'code', title: 'The function we want to test', lang: 'py', file: 'grade.py',
      code: `def grade(score: float) -> str:
    """Return a letter grade for a score from 0 to 100."""
    if not 0 <= score <= 100:
        raise ValueError(f"score out of range: {score}")
    if score >= 90:
        return "A"
    if score >= 75:
        return "B"
    if score >= 60:
        return "C"
    return "F"`,
      codeW: 8.4,
      points: ['Spec: 90+ A, 75+ B, 60+ C, else F.', 'Scores outside 0–100 are errors.', 'Boundaries: 90, 75, 60, 0, 100.', 'Small, pure, easy to test.'],
    },
    {
      type: 'code', title: 'A prompt that gets useful tests', lang: 'text', file: 'test_prompt.txt',
      code: `Write pytest unit tests for grade(score) in grade.py.

Spec (the source of truth, not the code):
- 90 to 100 -> "A", 75 to <90 -> "B", 60 to <75 -> "C", 0 to <60 -> "F"
- outside 0..100 -> raise ValueError

Cover: normal values, every boundary on both sides,
invalid input. Use @pytest.mark.parametrize.
Take expected values from the spec only.
Do not change grade.py. List any assumption you make.`,
      codeW: 8.4,
      points: ['Give the spec, not only the code.', 'Name the kinds of case you want.', 'Ask for parametrize: short and clear.', '“Do not change the code.”'],
    },
    {
      type: 'code', title: 'The tests, after review', lang: 'py', file: 'test_grade.py',
      code: `import pytest
from grade import grade

@pytest.mark.parametrize("score, expected", [
    (95, "A"), (90, "A"),            # boundary: 90 is an A
    (89.9, "B"), (75, "B"),
    (74.9, "C"), (60, "C"),
    (59.9, "F"), (0, "F"), (100, "A"),
])
def test_grade_bands(score, expected):
    assert grade(score) == expected

@pytest.mark.parametrize("bad", [-1, 100.1, 250])
def test_out_of_range_raises(bad):
    with pytest.raises(ValueError):
        grade(bad)`,
      codeW: 8.4,
      points: ['Both sides of every boundary.', 'pytest.raises for the error case.', 'One test function, many cases.', 'We ran it: 12 passed.'],
    },
    {
      type: 'table', title: 'An edge-case checklist to give the assistant',
      head: ['Kind', 'Ask about', 'Example for grade()'],
      widths: [0.2, 0.42, 0.38],
      firstBold: true,
      rows: [
        ['Boundaries', 'Exactly on, just below, just above each limit', '59.9, 60, 89.9, 90'],
        ['Ends of the range', 'Smallest and largest valid values', '0 and 100'],
        ['Invalid values', 'Out of range, wrong sign', '−1, 100.1'],
        ['Wrong type', 'None, a string, a list', 'grade("90")'],
        ['Empty or many', 'Empty list, one item, a huge list', 'For list inputs'],
        ['Special floats', 'nan, inf', 'grade(float("nan"))'],
      ],
      note: 'Prompt: “Using this checklist, list edge cases I have not tested yet. Do not write code.”',
    },
    {
      type: 'compare', title: 'The assistant found a gap: nan',
      cols: [
        { head: 'What happens', icon: 'LuTriangleAlert', tone: 'warn', items: ['0 <= nan <= 100 is False', 'So grade(nan) raises ValueError', 'Good, but was it on purpose?', 'No test says so yet'] },
        { head: 'What you do', icon: 'LuCircleCheck', tone: 'good', items: ['Decide: nan is invalid', 'Add nan to the “bad” list', 'Note the rule in the docstring', 'You decide; AI only asked'] },
      ],
      verdict: 'Edge cases are questions about the spec. The assistant raises them; you answer them.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Which pair of tests checks the 60 boundary properly?', options: ['60 and 65', '59.9 and 60', '0 and 100', '50 and 70'], answer: 1, why: 'Test just below and exactly on the limit, where off-by-one bugs live.' },
        { q: 'Best source for expected values in a test?', options: ['Run the code and copy its output', 'The spec or requirement', 'Whatever the assistant suggests', 'A classmate’s output'], answer: 1, why: 'Copying the code’s output makes the test agree with any bug.' },
      ],
    },
    {
      type: 'code', title: 'The trap: a test that locks in the bug', lang: 'py', file: 'test_stats.py',
      code: `def average(marks):                  # week 7's seeded bug
    total = 0
    for i in range(1, len(marks)):     # skips marks[0]
        total += marks[i]
    return total / len(marks)

# Prompt: "Write tests for average()"  ->  the assistant ran the code:
def test_average():
    assert round(average([80, 70, 90]), 1) == 53.3     # PASSES

# From the spec: the mean of 80, 70, 90 is 80
def test_average_spec():
    assert average([80, 70, 90]) == 80                  # FAILS`,
      codeW: 8.6,
      points: ['A green test is not a correct test.', 'The first test now protects the bug.', 'The spec test finds it at once.', 'We ran both: 1 passed, 1 failed.'],
    },
    {
      type: 'steps', title: 'Spec-first testing with an assistant',
      steps: [
        { icon: 'LuFileText', head: 'Write the spec', text: 'Rules in plain words first.' },
        { icon: 'LuListChecks', head: 'List the cases', text: 'You and the AI, from the spec.' },
        { icon: 'LuFlaskConical', head: 'Generate tests', text: 'Expected values from the spec.' },
        { icon: 'LuEye', head: 'Read every test', text: 'Delete what you cannot explain.' },
      ],
    },
    {
      type: 'code', title: 'Spec tests for week 7’s attendance rule', lang: 'py', file: 'test_report.py',
      code: `from report import attendance_pct, LIMIT

def test_normal_case():
    assert attendance_pct(38, 40) == 95.0

def test_zero_total_is_zero_percent():       # the rule chosen in week 7
    assert attendance_pct(0, 0) == 0

def test_just_below_limit_is_low():
    assert attendance_pct(2999, 4000) < LIMIT  # 74.975: not rounded up

def test_exactly_on_limit_is_not_low():
    assert attendance_pct(30, 40) == LIMIT`,
      codeW: 8.4,
      points: ['Each name states a rule.', 'The zero rule was our decision.', 'These would have caught week 7’s refactor bug.', 'We ran them: 4 passed.'],
    },
    {
      type: 'table', title: 'Check the tests: break the code on purpose',
      head: ['Change made to grade.py', 'Should a test fail?', 'What we saw'],
      widths: [0.4, 0.24, 0.36],
      firstBold: true,
      rows: [
        ['score >= 90 becomes score > 90', 'Yes', '1 failed: grade(90) gave “B”'],
        ['score >= 60 becomes score >= 59', 'Yes', 'Fails on 59.9'],
        ['Remove the range check', 'Yes', 'Fails on −1, 100.1, 250'],
        ['Rename a local variable', 'No', 'All pass: behaviour unchanged'],
      ],
      note: 'This is mutation testing by hand. We ran the first row; the other rows follow from the cases in test_grade.py. A change that no test notices shows a missing test.',
    },
    {
      type: 'diagram', title: 'One mutation, one failing test',
      visual: { kind: 'terminal', title: 'pytest -q', lines: ['$ pytest -q', '12 passed in 0.02s', '# change >= 90 to > 90', '$ pytest -q', 'FAILED test_grade_bands[90-A]', "  assert 'B' == 'A'", '1 failed, 11 passed', '# undo the change'] },
      side: { head: 'Reading it', items: ['The test name shows the case: 90 → A.', 'The suite caught the off-by-one.', 'Undo the mutation afterwards.', 'Tools like mutmut automate this.'] },
    },
    {
      type: 'cards', title: 'What a good unit test looks like',
      cards: [
        { icon: 'LuTarget', head: 'One behaviour', text: 'A name that says which.' },
        { icon: 'LuZap', head: 'Fast', text: 'Milliseconds; no network.', tone: 'sky' },
        { icon: 'LuUnlink', head: 'Independent', text: 'Any order; no shared state.', tone: 'good' },
        { icon: 'LuEye', head: 'Readable', text: 'Input, call, expected value.', tone: 'warn' },
      ],
    },
    {
      type: 'compare', title: 'Where AI-written tests help, and where to slow down',
      cols: [
        { head: 'Helps a lot', icon: 'LuZap', tone: 'good', items: ['Boilerplate: imports, fixtures, structure', 'Turning cases into a parametrize table', 'Brainstorming edge cases', 'Explaining a failing test’s output'] },
        { head: 'Slow down', icon: 'LuTriangleAlert', tone: 'warn', items: ['Expected values and business rules', 'Tests that use time or random numbers', 'Mocks that hide the real behaviour', 'Any test you cannot explain'] },
      ],
      verdict: 'Let the assistant type; you own what each test claims.',
    },
    {
      type: 'table', title: 'pytest features the assistant will use',
      head: ['Feature', 'What it does', 'Example'],
      widths: [0.26, 0.38, 0.36],
      firstBold: true,
      rows: [
        ['assert', 'Plain Python check; pytest shows both sides', 'assert grade(90) == "A"'],
        ['parametrize', 'Runs one test over many inputs', '@pytest.mark.parametrize(...)'],
        ['raises', 'Passes only if the error is raised', 'with pytest.raises(ValueError):'],
        ['approx', 'Compares floats with a tolerance', 'assert x == pytest.approx(0.3)'],
        ['tmp_path', 'A fresh temporary folder per test', 'def test_save(tmp_path):'],
      ],
    },
    {
      type: 'mistakes', title: 'Testing-with-AI mistakes',
      items: [
        { bad: 'Expected values copied from a run.', fix: 'Work them out from the spec.' },
        { bad: 'Tests with no real assertion.', fix: 'Every test asserts one clear result.' },
        { bad: 'Letting AI edit the code to pass.', fix: '“Do not change the code” in the prompt.' },
        { bad: '40 near-identical tests.', fix: 'Parametrize; keep the cases that differ.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'You change >= 90 to > 90 and every test still passes. What does that tell you?', options: ['The change is safe', 'No test checks a score of exactly 90', 'pytest is broken', 'The code is correct'], answer: 1, why: 'A mutation nobody notices points to a missing boundary test.' },
        { q: 'The assistant’s test says assert round(average([80, 70, 90]), 1) == 53.3. Keep it?', options: ['Yes, it passes', 'No: the mean is 80, so the test protects a bug', 'Yes, rounding is fine', 'Only if it is fast'], answer: 1, why: 'Check expected values by hand against the spec.' },
      ],
    },
    {
      type: 'code', title: 'Docstrings with AI help, then checked', lang: 'py', file: 'grade.py',
      code: `def grade(score: float) -> str:
    """Return the letter grade for a score.

    Bands: 90-100 "A", 75 to under 90 "B", 60 to under 75 "C",
    0 to under 60 "F".

    Raises:
        ValueError: if score is below 0, above 100, or nan.

    >>> grade(90)
    'A'
    """`,
      codeW: 8.4,
      points: ['Ask: “docstring from this code and spec”.', 'Check every band against the tests.', 'The example can run: python -m doctest.', 'It said “rounds to 1 dp”: false, deleted.'],
    },
    {
      type: 'code', title: 'A README the team can trust', lang: 'text', file: 'README.md',
      code: `# Attendance Tracker
Flags students below 75% attendance and prints a report.

## Setup
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

## Run
python report.py data/sample.csv

## Test
pytest -q

## How AI was used
Tests and this README drafted with an assistant; every
command run in a fresh clone. Prompt log: docs/prompts.md

## Limits
CSV input only. No login.`,
      codeW: 8.4,
      points: ['What it does, in one line.', 'Commands you have actually run.', 'An honest “How AI was used”.', 'Limits stop over-claiming.'],
    },
    {
      type: 'compare', title: 'AI-written docs: the risks and the checks',
      cols: [
        { head: 'Common problems', icon: 'LuTriangleAlert', tone: 'bad', items: ['Features that do not exist', 'Commands that do not run', 'Made-up options and flags', 'Confident, generic filler'] },
        { head: 'Your checks', icon: 'LuCircleCheck', tone: 'good', items: ['Run every command in a fresh clone', 'Match every feature to real code', 'Delete what you cannot verify', 'Keep it short and specific'] },
      ],
      verdict: 'A README is a promise to the next reader. Only promise what you have checked.',
    },
    {
      type: 'table', title: 'Prompt log entries for tests and docs',
      head: ['Date', 'Asked for', 'Kept', 'Changed or rejected'],
      widths: [0.14, 0.28, 0.28, 0.3],
      firstBold: true,
      rows: [
        ['10 Mar', 'Tests for grade() from spec', '12 parametrized cases', 'Removed 6 duplicates'],
        ['10 Mar', 'Edge cases I missed', 'nan as invalid', 'Rejected “accept strings”'],
        ['10 Mar', 'Tests for average()', 'None', 'Test locked in the bug'],
        ['11 Mar', 'README draft', 'Setup, run, test', 'Deleted a fake --verbose flag'],
      ],
      note: 'Invented example entries. The rejected column is the best evidence of your judgement.',
    },
    {
      type: 'lab', title: 'Tests and README for your project', ref: 'S6 practice', time: '50 min',
      goal: 'Add a spec-based test suite and an honest README to your own project, with AI help and a prompt log.',
      steps: [
        'Pick two untested functions; write a short spec for each.',
        'Generate tests from the spec; review and trim them; run pytest.',
        'Break each function once on purpose; a test must fail.',
        'Draft the README with AI; run every command in a fresh clone.',
      ],
      deliver: 'Tests passing, one mutation caught per function, a checked README, and a prompt log.',
      visual: { kind: 'terminal', title: 'project', lines: ['$ pytest -q', '23 passed in 0.08s', '# mutation: < 75 -> <= 75', '1 failed  (caught)', '$ git clone … && follow README', 'all commands ran'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'The AI-drafted README lists a --verbose flag. What do you do?', options: ['Keep it; it sounds useful', 'Run it; if it does not exist, delete it', 'Ask the AI if it exists', 'Leave it for later'], answer: 1, why: 'Only document what you have run. Asking the AI again is not a check.' },
        { q: 'What should “How AI was used” in a README say?', options: ['Nothing', 'Which parts AI drafted and how you checked them', 'The assistant’s name only', 'That AI wrote all of it'], answer: 1, why: 'Honest disclosure plus checks matches the course’s responsible-use rules.' },
      ],
    },
  ],
  recap: [
    'Give the assistant the spec and the kinds of case; take expected values from the spec only.',
    'Test both sides of every boundary, the ends of the range, invalid input and odd values like nan.',
    'A passing test can protect a bug; check every expected value by hand.',
    'Break the code on purpose: if no test fails, a test is missing.',
    'AI-drafted docs and READMEs are claims: run every command and match every feature to code.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Edge cases for grade().', 'Read pytest output.'] },
    { level: 'Core', items: ['Spec tests for two functions.', 'Checked README.'] },
    { level: 'Stretch', items: ['Run mutmut on one module.', 'Doctest examples that run.'] },
  ],
  next: {
    cards: [
      { icon: 'LuSearchCheck', k: 'Next week', t: 'Checking AI output I: correctness and complexity, spotting made-up APIs, and testing before trusting.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Lab sign-off: tests and a README for your project, with a prompt log.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Save one AI answer from this week that turned out to be wrong.' },
    ],
  },
};
