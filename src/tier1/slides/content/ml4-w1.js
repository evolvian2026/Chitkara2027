// Tier 1 · Machine Learning, week 1: Diagnostic; NumPy. Lectures 1–3.
module.exports = {
  weekTitle: 'Diagnostic and NumPy',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Take the diagnostic and describe supervised, unsupervised and reinforcement learning.' },
    { icon: 'LuMap', t: 'Explain the steps of an ML project and what the course portfolio project needs.' },
    { icon: 'LuNotebookPen', t: 'Work in Jupyter and use the Python features data work relies on: lists, dicts, comprehensions, functions.' },
    { icon: 'LuGrid3X3', t: 'Create NumPy arrays, read their shape and dtype, and index, slice and filter them.' },
    { icon: 'LuZap', t: 'Replace Python loops with vectorised operations and broadcasting.' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'This week', t: 'Python and NumPy', s: 'The ML landscape, Jupyter, Python refresher, arrays.' },
    { icon: 'LuTable', k: 'Week 2', t: 'pandas and EDA', s: 'DataFrames, cleaning, plots, choosing a dataset.' },
    { icon: 'LuSigma', k: 'Week 3', t: 'Statistics and SQL', s: 'Distributions, testing, SQL for analysis.' },
    { icon: 'LuBrainCircuit', k: 'Weeks 4–16', t: 'Models to portfolio', s: 'Regression, classification, ensembles, neural networks, serving.' },
  ],
  body: [
    // ---------------- Lecture 1 ----------------
    { type: 'divider', n: 1, icon: 'LuClipboardCheck', topics: ['The diagnostic test', 'What machine learning is', 'Three types of learning', 'The course project'] },
    {
      type: 'table', title: 'The diagnostic and how it is used',
      head: ['Part', 'What it checks', 'Why it matters'],
      widths: [0.22, 0.42, 0.36],
      rows: [
        ['Python', 'Lists, loops, functions, dictionaries', 'Every lab is written in Python'],
        ['Maths', 'Averages, percentages, simple algebra, graphs', 'Models are built on these ideas'],
        ['Data sense', 'Read a small table and answer questions', 'Spotting patterns and problems in data'],
        ['ML ideas', 'What a model, a feature and a label are', 'Where your vocabulary starts'],
      ],
      note: 'Not graded for marks. It sets your starting point and stretch exercises.',
    },
    {
      type: 'compare', title: 'Rules written by people, or learned from data?', vs: true,
      cols: [
        { head: 'Traditional program', icon: 'LuCode', tone: 'acc', items: ['A person writes the rules', 'Input + rules → output', 'Breaks when cases change', 'Example: if amount > ₹50,000, flag it'] },
        { head: 'Machine learning', icon: 'LuBrainCircuit', tone: 'good', items: ['The rules are learned from examples', 'Input + past outputs → model', 'Improves with more and better data', 'Example: learn fraud patterns from labelled transactions'] },
      ],
      verdict: 'Use ML when the rules are too many or too fuzzy to write by hand, and you have data.',
    },
    {
      type: 'cards', title: 'Three types of machine learning',
      cards: [
        { icon: 'LuTags', head: 'Supervised', text: 'Learn from examples with answers (labels). Predict a price or a class such as spam or not spam.' },
        { icon: 'LuShapes', head: 'Unsupervised', text: 'No labels. Find groups or structure, such as customer segments.', tone: 'sky' },
        { icon: 'LuGamepad2', head: 'Reinforcement', text: 'An agent learns by trial and reward, as in game-playing or robotics.', tone: 'warn' },
      ],
    },
    {
      type: 'diagram', title: 'Regression or classification?',
      visual: { kind: 'chart', type: 'scatter', title: 'Regression: flat price from area', data: [{ name: 'x', values: [500, 650, 800, 900, 1100, 1250, 1400] }, { name: 'flats', values: [32, 40, 47, 55, 63, 72, 80] }], xTitle: 'area (sq ft)', yTitle: 'price (₹ lakh)' },
      side: { head: 'Both are supervised', items: ['**Regression** predicts a number, such as a price.', '**Classification** predicts one of a fixed set: spam or not spam.', 'Same data could feed both: price, or “above budget?” yes or no.', 'The data shown is illustrative.'] },
    },
    {
      type: 'steps', title: 'The steps of an ML project',
      steps: [
        { icon: 'LuTarget', head: 'Frame', text: 'What to predict, for whom, and how you will measure success.' },
        { icon: 'LuDatabase', head: 'Data', text: 'Collect, clean and explore. Usually most of the time goes here.' },
        { icon: 'LuBrainCircuit', head: 'Model', text: 'Train, evaluate on unseen data, tune and compare.' },
        { icon: 'LuRocket', head: 'Deliver', text: 'Explain results, serve the model and watch how it does.' },
      ],
    },
    {
      type: 'cards', title: 'The portfolio project you will build',
      lead: 'One dataset, carried through the whole semester, ending in a demo.',
      cards: [
        { icon: 'LuTable', head: 'Week 2: choose a dataset', text: 'A real, public dataset with a clear question you care about.' },
        { icon: 'LuChartBar', head: 'Weeks 2–3: explore', text: 'Clean it, plot it and describe it with statistics.', tone: 'sky' },
        { icon: 'LuBrainCircuit', head: 'Weeks 4–13: model', text: 'Apply each new model to your data and compare honestly.', tone: 'good' },
        { icon: 'LuPresentation', head: 'Weeks 14–16: deliver', text: 'Serve the model and present it on demo day.', tone: 'warn' },
      ],
    },
    // ---------------- Lecture 2 ----------------
    { type: 'divider', n: 2, icon: 'LuNotebookPen', topics: ['Jupyter notebooks', 'Lists, dicts and comprehensions', 'Functions and lambda', 'Reading a file of data'] },
    {
      type: 'concept', title: 'Why data work happens in notebooks',
      lead: 'A notebook mixes code, results, charts and notes in one document you can rerun.',
      bullets: [
        '**Cells** run one at a time; results appear right below.',
        '**Markdown cells** explain what you did and why.',
        'Variables stay in memory between cells, so you can explore step by step.',
        'Use JupyterLab, VS Code or Google Colab: the files are the same .ipynb.',
      ],
      visual: { kind: 'flow', vertical: true, steps: [
        { t: 'Markdown cell', s: '## Load the data', tone: 'soft' },
        { t: 'Code cell', s: 'import numpy as np' },
        { t: 'Code cell', s: 'scores = np.array([...])' },
        { t: 'Output', s: 'array([72, 85, 64])', tone: 'acc' },
      ] },
    },
    {
      type: 'table', title: 'Notebook habits that save hours',
      head: ['Habit', 'Why'],
      widths: [0.42, 0.58],
      rows: [
        ['Restart and run all before you submit', 'Proves the cells work in order, not only in your session'],
        ['Imports in the first cell', 'Anyone can see what the notebook needs'],
        ['One idea per cell, with a heading', 'Easy to read, rerun and debug'],
        ['Shift+Enter to run; A and B to add cells', 'Keeps your hands on the keyboard'],
        ['Keep data files in a data/ folder', 'Paths stay short and the same for everyone'],
      ],
    },
    {
      type: 'code', title: 'Python you will use every day', lang: 'python', file: 'refresher.ipynb',
      code: `marks = [72, 85, 64, 91, 58]
names = ["Ravi", "Asha", "Neel", "Meera", "Kiran"]

# list comprehension: build a list in one line
passed = [m for m in marks if m >= 60]      # [72, 85, 64, 91]

# zip pairs items; dict comprehension builds a dict
report = {n: m for n, m in zip(names, marks)}
report["Asha"]                              # 85

# sort by value with a key function
top = sorted(report.items(), key=lambda kv: kv[1],
             reverse=True)[:2]
# [('Meera', 91), ('Asha', 85)]

print(f"Average: {sum(marks) / len(marks):.1f}")   # 74.0`,
      points: ['Comprehensions replace most short for-loops.', 'zip walks two lists side by side.', 'lambda is a small unnamed function, handy for sort keys.', 'f-strings format numbers: :.1f gives one decimal place.'],
    },
    {
      type: 'code', title: 'Functions and reading a CSV by hand', lang: 'python', file: 'refresher.ipynb',
      code: `import csv

def load_marks(path):
    """Return a list of (name, mark) tuples."""
    rows = []
    with open(path, newline="") as f:
        for row in csv.DictReader(f):
            rows.append((row["name"], int(row["mark"])))
    return rows

data = load_marks("data/marks.csv")
best = max(data, key=lambda r: r[1])
print(best)                 # ('Meera', 91)`,
      points: ['with closes the file even if an error happens.', 'DictReader gives each row as a dict keyed by the header.', 'CSV values arrive as text: convert with int() or float().', 'Next week pandas does all of this in one line.'],
    },
    {
      type: 'mistakes', title: 'Python mistakes in data work',
      items: [
        { bad: 'Treating "85" from a CSV as a number.', fix: 'Convert with int() or float() before you calculate.' },
        { bad: 'Running cells out of order and getting a result nobody can reproduce.', fix: 'Restart the kernel and run all before you trust a result.' },
        { bad: 'b = a for a list, then changing b also changes a.', fix: 'Copy it: b = a.copy() or b = list(a).' },
        { bad: 'Writing a 20-line loop to filter a list.', fix: 'Use a comprehension, and next lecture, a NumPy mask.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Predicting tomorrow’s temperature in °C is:', options: ['Classification', 'Regression', 'Clustering', 'Reinforcement learning'], answer: 1, why: 'The output is a number on a continuous scale.' },
        { q: '[x * 2 for x in [1, 2, 3] if x != 2] gives:', options: ['[2, 4, 6]', '[2, 6]', '[1, 3]', '[4]'], answer: 1, why: 'The filter drops 2; the rest are doubled: 2 and 6.' },
      ],
    },
    // ---------------- Lecture 3 ----------------
    { type: 'divider', n: 3, icon: 'LuGrid3X3', topics: ['Why NumPy is fast', 'Arrays: shape, dtype, axes', 'Indexing, slicing and masks', 'Vectorised operations and broadcasting'] },
    {
      type: 'keyidea', icon: 'LuZap', title: 'Key idea',
      statement: 'A NumPy array stores numbers of one type packed together in memory, so one operation runs on the whole array in fast compiled code.',
      sub: 'Write the maths once for the array, not once per element in a Python loop.',
    },
    {
      type: 'compare', title: 'Python list or NumPy array?', vs: true,
      cols: [
        { head: 'Python list', icon: 'LuList', tone: 'warn', items: ['Any mix of types', 'Each item is a separate object', 'Maths needs a loop', 'list * 2 repeats the list'] },
        { head: 'NumPy array', icon: 'LuGrid3X3', tone: 'good', items: ['One type for all items (dtype)', 'Packed in one block of memory', 'Maths on the whole array at once', 'array * 2 doubles every value'] },
      ],
      verdict: 'For numbers, use arrays. Lists stay useful for mixed or growing collections.',
    },
    {
      type: 'diagram', title: 'How much faster? A quick timing', lead: 'Squaring one million numbers on a typical laptop. Times are illustrative.',
      visual: { kind: 'chart', type: 'bar', data: [{ name: 'milliseconds', labels: ['Python loop', 'List comprehension', 'NumPy a ** 2'], values: [180, 95, 3] }], yTitle: 'time (ms)' },
      side: { head: 'Measure it yourself', items: ['In Jupyter: %timeit [x*x for x in lst]', 'Then: %timeit arr ** 2', 'Typical gap: tens of times faster.'] },
    },
    {
      type: 'code', title: 'Creating arrays and reading their shape', lang: 'python', file: 'numpy.ipynb',
      code: `import numpy as np

a = np.array([72, 85, 64, 91, 58])
a.shape, a.dtype, a.ndim         # (5,) int64 1

m = np.array([[72, 80, 65],      # 3 students x 3 tests
              [85, 90, 88],
              [64, 70, 75]])
m.shape                          # (3, 3)

np.zeros((2, 3))                 # 2 rows, 3 columns of 0.0
np.arange(0, 10, 2)              # [0 2 4 6 8]
np.linspace(0, 1, 5)             # [0. .25 .5 .75 1.]
np.random.default_rng(7).integers(0, 100, size=4)`,
      points: ['shape is (rows, columns) for a 2D array.', 'All values share one dtype; mixing ints and floats gives floats.', 'arange steps by a size; linspace splits into a count.', 'Seed the random generator so results repeat.'],
    },
    {
      type: 'diagram', title: 'Axes: which way does the sum go?',
      visual: { kind: 'array', rows: [
        { label: 'Ravi', values: [72, 80, 65] },
        { label: 'Asha', values: [85, 90, 88] },
        { label: 'Neel', values: [64, 70, 75] },
        { label: 'axis=0', values: [221, 240, 228], hot: [0, 1, 2] },
      ], caption: 'm.sum(axis=0) adds down the rows: one total per test.' },
      side: { head: 'Remember', items: ['axis=0 collapses rows: one result per column.', 'axis=1 collapses columns: one result per row.', 'm.sum(axis=1) → [217, 263, 209], one per student.', 'm.mean(axis=0) gives each test’s average.'] },
    },
    {
      type: 'code', title: 'Indexing, slicing and boolean masks', lang: 'python', file: 'numpy.ipynb',
      code: `a = np.array([72, 85, 64, 91, 58])
a[0], a[-1]               # 72 58
a[1:4]                    # [85 64 91]

m[1, 2]                   # row 1, column 2 → 88
m[:, 0]                   # first column → [72 85 64]
m[0]                      # first row    → [72 80 65]

mask = a >= 70            # [ True  True False  True False]
a[mask]                   # [72 85 91]
a[(a >= 60) & (a < 80)]   # [72 64]   use & and |, not and/or
a[a < 60] = 60            # raise every mark below 60`,
      points: ['m[row, col] reads one cell; : means all.', 'A comparison gives a boolean array: the mask.', 'Indexing with a mask keeps only the True positions.', 'Combine masks with & and |, each part in brackets.'],
    },
    {
      type: 'diagram', title: 'A boolean mask, step by step',
      visual: { kind: 'array', rows: [
        { label: 'a', values: [72, 85, 64, 91, 58] },
        { label: 'a >= 70', values: ['T', 'T', 'F', 'T', 'F'], hot: [0, 1, 3] },
        { label: 'a[mask]', values: [72, 85, 91], hot: [0, 1, 2] },
      ], caption: 'Only the positions marked True survive.' },
      side: { head: 'Why it matters', items: ['Filtering rows is the most common data step.', 'pandas uses the same idea next week.', 'No loop, no if: one line.'] },
    },
    {
      type: 'code', title: 'Vectorised maths and broadcasting', lang: 'python', file: 'numpy.ipynb',
      code: `a = np.array([72, 85, 64, 91, 58])
a + 5                      # [77 90 69 96 63]   every element
a / 100                    # [0.72 0.85 ...]
(a - a.mean()) / a.std()   # z-scores in one line

# 3 students x 3 tests, scaled by per-test weights
w = np.array([0.2, 0.3, 0.5])
m * w                      # (3,3) * (3,) → (3,3)
(m * w).sum(axis=1)        # weighted score per student

np.sqrt(a), np.round(a / 7, 2), a.max(), a.argmax()`,
      points: ['Scalars are applied to every element.', 'Broadcasting stretches the smaller array to fit the larger one.', 'A (3,) row of weights repeats down all 3 rows.', 'argmax gives the position of the largest value.'],
    },
    {
      type: 'diagram', title: 'How broadcasting lines shapes up',
      visual: { kind: 'array', rows: [
        { label: 'm (3, 3)', values: [72, 80, 65] },
        { label: '', values: [85, 90, 88] },
        { label: '', values: [64, 70, 75] },
        { label: 'w (3,)', values: [0.2, 0.3, 0.5], hot: [0, 1, 2] },
      ], caption: 'w is reused for every row of m.' },
      side: { head: 'The rule', items: ['Compare shapes from the right.', 'Sizes must match, or one of them must be 1.', '(3, 3) and (3,) work; (3, 3) and (2,) fail.', 'Use reshape(-1, 1) to make a column.'] },
    },
    {
      type: 'lab', title: 'Practice: NumPy exercises', ref: 'L2–L3 practice', time: '2 lectures',
      goal: 'Solve data questions with arrays instead of loops.',
      steps: [
        'Complete the 10 Python warm-up exercises in a notebook.',
        'Build a 5 × 4 marks array (students × tests) with a seeded random generator.',
        'Find each student’s average, each test’s highest mark and who scored it.',
        'Compute weighted totals with broadcasting; list students above the class mean with a mask.',
      ],
      deliver: 'A notebook that runs top to bottom after Restart and run all.',
      visual: { kind: 'terminal', title: 'Jupyter', lines: ['In [8]: (m * w).sum(axis=1).round(1)', 'Out[8]: array([69.9, 88.5, 70.3])', 'In [9]: names[m.mean(axis=1) > 70]', "Out[9]: array(['Asha'])"] },
    },
    {
      type: 'quiz', questions: [
        { q: 'm has shape (100, 4). What is the shape of m.mean(axis=0)?', options: ['(100,)', '(4,)', '(100, 4)', '()'], answer: 1, why: 'axis=0 collapses the 100 rows, leaving one value per column.' },
        { q: 'Which keeps values between 10 and 20?', options: ['a[a > 10 and a < 20]', 'a[(a > 10) & (a < 20)]', 'a[10:20]', 'a.between(10, 20)'], answer: 1, why: 'Masks combine with &, and each comparison needs brackets.' },
      ],
    },
  ],
  recap: [
    'Machine learning learns rules from examples; supervised learning predicts numbers (regression) or groups (classification).',
    'An ML project goes frame, data, model, deliver; most time goes into the data.',
    'Notebooks mix code and notes: restart and run all before you trust or submit one.',
    'NumPy arrays hold one dtype in packed memory; shape and axis tell you how to read them.',
    'Use masks to filter and vectorised maths with broadcasting instead of loops.',
  ],
  practice: [
    { level: 'Warm-up', items: ['10 Python exercises: comprehensions, dicts, functions.', 'Set up Jupyter or Colab and run a test notebook.'] },
    { level: 'Core', items: ['NumPy exercises: shapes, axes, masks.', 'Weighted scores with broadcasting.'] },
    { level: 'Stretch', items: ['Time a loop against NumPy with %timeit.', 'Normalise each column of a 2D array to z-scores.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTable', k: 'Next week', t: 'pandas and EDA: DataFrames, cleaning, groupby, plots, and choosing your portfolio dataset.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Diagnostic recorded; Python and NumPy notebooks submitted.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Browse public datasets and shortlist two questions you would like to answer.' },
    ],
  },
};
