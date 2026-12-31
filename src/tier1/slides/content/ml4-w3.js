// Tier 1 · Machine Learning, week 3: Statistics and SQL for data. Lectures 7–9.
module.exports = {
  weekTitle: 'Statistics and SQL for data',
  outcomes: [
    { icon: 'LuSigma', t: 'Describe a column with mean, median, variance and standard deviation, and spot outliers.' },
    { icon: 'LuChartArea', t: 'Read distributions: normal, skewed and long-tailed, and choose the right summary for each.' },
    { icon: 'LuDices', t: 'Use basic probability and sampling, and explain what a p-value does and does not mean.' },
    { icon: 'LuFlaskConical', t: 'Run a simple hypothesis test (t-test) in Python and state the conclusion in plain words.' },
    { icon: 'LuDatabase', t: 'Query a dataset with SELECT, WHERE, GROUP BY and JOIN.' },
  ],
  roadmap: [
    { icon: 'LuTable', k: 'Week 2', t: 'pandas and EDA', s: 'DataFrames, cleaning, grouping, plots.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Statistics and SQL', s: 'Summaries, probability, tests, queries, quiz.' },
    { icon: 'LuTrendingUp', k: 'Week 4', t: 'ML workflow; regression', s: 'Framing, splits, baselines, gradient descent.' },
    { icon: 'LuBrain', k: 'Weeks 5–16', t: 'Models to deployment', s: 'Classification, trees, ensembles, neural nets, project.' },
  ],
  body: [
    // ---------------- Lecture 7 ----------------
    { type: 'divider', n: 7, icon: 'LuSigma', topics: ['Mean, median and mode', 'Variance and standard deviation', 'Distributions and skew', 'Outliers with the IQR rule'] },
    {
      type: 'stat', title: 'One column, three “averages”',
      lead: 'Monthly rent paid by 9 students in a shared survey (illustrative, in ₹).',
      stats: [
        { value: '₹9,700', label: 'mean: pulled up by one ₹40,000 flat' },
        { value: '₹6,000', label: 'median: the middle value' },
        { value: '₹5,500', label: 'mode: the most common value' },
      ],
      note: 'Data: 4,500, 5,000, 5,500, 5,500, 6,000, 6,500, 7,000, 7,300, 40,000. One extreme value moves the mean, not the median.',
    },
    {
      type: 'code', title: 'Describing a column in pandas', lang: 'python', file: 'describe.py',
      code: `import pandas as pd

rent = pd.Series([4500, 5000, 5500, 5500, 6000,
                  6500, 7000, 7300, 40000])

rent.mean()      # 9700.0
rent.median()    # 6000.0
rent.mode()[0]   # 5500
rent.std()       # 11398.9  (sample standard deviation)
rent.describe()  # count, mean, std, min, quartiles, max`,
      points: ['describe() gives the five-number summary at once.', 'std() divides by n − 1 (sample) by default.', 'A std larger than the mean is a warning sign: check for outliers.', 'Always look at a plot as well as the numbers.'],
    },
    {
      type: 'diagram', title: 'Variance: how far values spread from the mean',
      visual: { kind: 'chart', type: 'bar', data: [
        { name: 'Section A', labels: ['50', '60', '70', '80', '90'], values: [1, 6, 14, 6, 1] },
        { name: 'Section B', labels: ['50', '60', '70', '80', '90'], values: [5, 5, 6, 6, 6] },
      ], yTitle: 'Students' },
      side: { head: 'Same mean, different spread', items: ['Both sections average about 70 marks.', 'A is tightly packed: small standard deviation.', 'B is spread out: large standard deviation.', 'Variance = average squared distance from the mean.'] },
    },
    {
      type: 'cards', title: 'Shapes of distributions',
      cards: [
        { icon: 'LuChartArea', head: 'Normal (bell)', text: 'Heights, measurement error. Mean ≈ median; about 95% within 2 std.', tone: 'good' },
        { icon: 'LuTrendingUp', head: 'Right-skewed', text: 'Income, rent, page views. Long tail to the right; mean > median.', tone: 'warn' },
        { icon: 'LuTrendingDown', head: 'Left-skewed', text: 'Easy-exam marks. Tail to the left; mean < median.', tone: 'sky' },
        { icon: 'LuChartColumn', head: 'Bimodal', text: 'Two peaks: often two groups mixed together. Split them.' },
      ],
    },
    {
      type: 'code', title: 'Finding outliers with the IQR rule', lang: 'python', file: 'outliers.py',
      code: `q1, q3 = rent.quantile([0.25, 0.75])
iqr = q3 - q1                       # 7000 - 5500 = 1500
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr

outliers = rent[(rent < low) | (rent > high)]
print(outliers)                     # 40000

# box plot: the box is Q1..Q3, dots are outliers
rent.plot(kind="box")`,
      points: ['IQR = Q3 − Q1: the middle 50% of the data.', 'Beyond 1.5 × IQR from the box is flagged.', 'An outlier is a question, not a delete: typo, or real?', 'Use the median and IQR for skewed data.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'Salaries in a startup include the founder’s. The best “typical” value:', options: ['Mean', 'Median', 'Maximum', 'Variance'], answer: 1, why: 'One huge salary pulls the mean up; the median resists outliers.' },
        { q: 'Mean = 50, median = 35. The data is probably:', options: ['Normal', 'Right-skewed', 'Left-skewed', 'Uniform'], answer: 1, why: 'A long right tail drags the mean above the median.' },
      ],
    },
    // ---------------- Lecture 8 ----------------
    { type: 'divider', n: 8, icon: 'LuDices', topics: ['Probability basics', 'Samples and populations', 'Hypothesis testing', 'p-values without myths'] },
    {
      type: 'table', title: 'Probability in five rules',
      head: ['Idea', 'Rule', 'Example'],
      widths: [0.22, 0.3, 0.48],
      rows: [
        ['Range', '0 ≤ P(A) ≤ 1', 'P(rain tomorrow) = 0.3'],
        ['Complement', 'P(not A) = 1 − P(A)', 'P(no rain) = 0.7'],
        ['Or (exclusive)', 'P(A or B) = P(A) + P(B)', 'Roll 1 or 2: 1/6 + 1/6 = 1/3'],
        ['And (independent)', 'P(A and B) = P(A) × P(B)', 'Two heads: 0.5 × 0.5 = 0.25'],
        ['Conditional', 'P(A | B) = P(A and B) / P(B)', 'P(spam | contains “free”)'],
      ],
      note: 'Conditional probability is the idea behind Naive Bayes and most classifiers you will meet.',
    },
    {
      type: 'diagram', title: 'Population and sample',
      visual: { kind: 'boxes', nodes: [
        { id: 'p', x: 0, y: 14, w: 36, h: 72, t: 'Population', s: 'all 4,000 students on campus', tone: 'soft' },
        { id: 's', x: 50, y: 30, w: 22, h: 40, t: 'Sample', s: '200 chosen at random', tone: 'acc' },
        { id: 'e', x: 82, y: 30, w: 18, h: 40, t: 'Estimate', s: 'mean, with a margin', tone: 'dark' },
      ], edges: [{ a: 'p', b: 's', t: 'random' }, { a: 's', b: 'e', t: 'compute' }] },
      side: { head: 'Why sampling works', items: ['A random sample looks like the population.', 'Bigger samples give tighter estimates.', 'Biased samples (only hostel students) give wrong answers, however big.', 'Train and test sets are samples too.'] },
    },
    {
      type: 'steps', title: 'A hypothesis test in four steps',
      steps: [
        { icon: 'LuScale', head: 'Two hypotheses', text: 'H₀: no difference. H₁: there is a difference.' },
        { icon: 'LuRuler', head: 'Pick α', text: 'Usually 0.05: the false-alarm rate you accept.' },
        { icon: 'LuCalculator', head: 'Compute p', text: 'How surprising is the data if H₀ were true?' },
        { icon: 'LuGavel', head: 'Decide', text: 'p < α: reject H₀. Otherwise: not enough evidence.' },
      ],
    },
    {
      type: 'code', title: 'Did the new timetable change marks? A t-test', lang: 'python', file: 'ttest.py',
      code: `from scipy import stats

old = [62, 58, 71, 65, 60, 68, 59, 63, 66, 61]
new = [68, 64, 75, 70, 66, 72, 63, 69, 71, 67]

t, p = stats.ttest_ind(new, old)
print(round(t, 2), round(p, 4))     # 2.96 0.0085

if p < 0.05:
    print("Reject H0: the means differ.")
else:
    print("Not enough evidence of a difference.")`,
      points: ['ttest_ind compares the means of two groups.', 'p ≈ 0.008: data this extreme is unlikely if nothing changed.', 'The marks are illustrative.', 'A difference is not a cause: other things may have changed too.'],
    },
    {
      type: 'compare', title: 'What a p-value means', vs: true,
      cols: [
        { head: 'It is NOT', icon: 'LuX', tone: 'warn', items: ['The chance that H₀ is true', 'The size of the effect', 'Proof that H₁ is true', 'A reason to stop thinking at 0.049'] },
        { head: 'It IS', icon: 'LuCheck', tone: 'good', items: ['How surprising the data is if H₀ were true', 'Smaller p: stronger evidence against H₀', 'Affected by sample size', 'One input to a decision, with the effect size'] },
      ],
      verdict: 'Always report the effect size too: “5.2 marks higher on average, p = 0.008” says far more than “p < 0.05”.',
    },
    {
      type: 'mistakes', title: 'Statistics mistakes in projects',
      items: [
        { bad: 'Reporting only the mean of skewed data.', fix: 'Report the median and IQR, and show a plot.' },
        { bad: 'Deleting every outlier automatically.', fix: 'Check each one: typos go, real extremes stay.' },
        { bad: 'Running 20 tests and reporting the one with p < 0.05.', fix: 'Decide the test before looking; one in 20 is a false alarm by chance.' },
        { bad: 'Saying the timetable “caused” higher marks.', fix: 'Tests show a difference; causes need a controlled experiment.' },
      ],
    },
    // ---------------- Lecture 9 ----------------
    { type: 'divider', n: 9, icon: 'LuDatabase', topics: ['Why SQL for data science', 'SELECT and WHERE', 'GROUP BY and aggregates', 'JOINs across tables'] },
    {
      type: 'diagram', title: 'Two tables in the practice dataset',
      visual: { kind: 'boxes', nodes: [
        { id: 's', x: 0, y: 14, w: 38, h: 72, t: 'students', s: 'id · name · branch · year', tone: 'acc' },
        { id: 'm', x: 62, y: 14, w: 38, h: 72, t: 'marks', s: 'student_id · subject · score', tone: 'soft' },
      ], edges: [{ a: 'm', b: 's', t: 'student_id = id' }] },
      side: { head: 'Why SQL', items: ['Company data lives in databases, not CSV files.', 'SQL filters and summarises before data reaches Python.', 'A standard part of data-science interviews.', 'We use SQLite: no server to install.'] },
    },
    {
      type: 'code', title: 'SELECT, WHERE and ORDER BY', lang: 'sql', file: 'queries.sql',
      code: `-- every column of the first 5 students
SELECT * FROM students LIMIT 5;

-- chosen columns, filtered and sorted
SELECT name, branch, year
FROM students
WHERE branch = 'CSE AIML' AND year = 2
ORDER BY name;

-- scores between 80 and 90 in one subject
SELECT student_id, score
FROM marks
WHERE subject = 'Maths' AND score BETWEEN 80 AND 90;`,
      points: ['SELECT picks columns; WHERE picks rows.', 'Text values go in single quotes.', 'ORDER BY sorts; add DESC for largest first.', 'Write keywords in capitals so queries are easy to read.'],
    },
    {
      type: 'code', title: 'GROUP BY: summaries per group', lang: 'sql', file: 'queries.sql',
      code: `-- average score per subject
SELECT subject, AVG(score) AS avg_score, COUNT(*) AS n
FROM marks
GROUP BY subject
ORDER BY avg_score DESC;

-- only subjects with a low average
SELECT subject, AVG(score) AS avg_score
FROM marks
GROUP BY subject
HAVING AVG(score) < 60;`,
      points: ['GROUP BY makes one row per group.', 'Aggregates: COUNT, SUM, AVG, MIN, MAX.', 'WHERE filters rows before grouping; HAVING filters groups after.', 'Same idea as df.groupby() in pandas.'],
    },
    {
      type: 'code', title: 'JOIN: combine tables on a key', lang: 'sql', file: 'queries.sql',
      code: `-- each score with the student's name and branch
SELECT s.name, s.branch, m.subject, m.score
FROM marks AS m
JOIN students AS s ON m.student_id = s.id;

-- average score per branch
SELECT s.branch, ROUND(AVG(m.score), 1) AS avg_score
FROM marks AS m
JOIN students AS s ON m.student_id = s.id
GROUP BY s.branch;`,
      points: ['JOIN … ON matches rows where the keys are equal.', 'Short aliases (s, m) keep queries readable.', 'INNER JOIN drops rows with no match; LEFT JOIN keeps them.', 'pandas equivalent: pd.merge(marks, students, ...).'],
    },
    {
      type: 'code', title: 'SQL and pandas together', lang: 'python', file: 'sql_pandas.py',
      code: `import sqlite3
import pandas as pd

con = sqlite3.connect("college.db")
query = """
SELECT s.branch, m.subject, m.score
FROM marks m JOIN students s ON m.student_id = s.id
"""
df = pd.read_sql(query, con)

df.groupby("branch")["score"].describe()
con.close()`,
      points: ['read_sql runs a query and returns a DataFrame.', 'Let SQL do the joining and filtering.', 'Let pandas do statistics and plots.', 'The quiz uses this dataset.'],
    },
    {
      type: 'table', title: 'SQL and pandas side by side',
      head: ['Task', 'SQL', 'pandas'],
      widths: [0.22, 0.38, 0.4],
      rows: [
        ['Pick columns', '`SELECT a, b`', '`df[["a", "b"]]`'],
        ['Filter rows', '`WHERE x > 5`', '`df[df.x > 5]`'],
        ['Sort', '`ORDER BY x DESC`', '`df.sort_values("x", ascending=False)`'],
        ['Group and average', '`SELECT g, AVG(x) ... GROUP BY g`', '`df.groupby("g").x.mean()`'],
        ['Join', '`JOIN t ON a.k = t.k`', '`pd.merge(a, t, on="k")`'],
      ],
    },
    {
      type: 'lab', title: 'SQL and statistics quiz', ref: 'L9 quiz', time: '40 min',
      goal: 'Answer questions on the college dataset using SQL, pandas and scipy.',
      steps: [
        'Write a query for the top 5 students by average score.',
        'Find the subject with the widest spread of scores (standard deviation).',
        'Flag outlier scores with the IQR rule.',
        'Test whether two branches differ in Maths and explain the result in one sentence.',
      ],
      deliver: 'SQL and statistics quiz submitted as a notebook with queries and answers.',
      visual: { kind: 'terminal', title: 'sqlite3 college.db', lines: ['sqlite> SELECT subject, AVG(score)', '   ...> FROM marks GROUP BY subject;', 'DSA|71.4', 'Maths|64.9', 'Physics|68.2'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Keep only subjects whose average is below 60. Use:', options: ['WHERE AVG(score) < 60', 'HAVING AVG(score) < 60', 'ORDER BY score', 'LIMIT 60'], answer: 1, why: 'Conditions on aggregates go in HAVING, after GROUP BY.' },
        { q: 'A LEFT JOIN of students to marks keeps:', options: ['Only students with marks', 'Every student, even with no marks', 'Only marks', 'Nothing unmatched on either side'], answer: 1, why: 'LEFT JOIN keeps every row of the left table; missing marks become NULL.' },
      ],
    },
  ],
  recap: [
    'Mean, median and mode summarise a centre; the median resists outliers and skew.',
    'Standard deviation measures spread; the IQR rule flags outliers for a closer look.',
    'Random samples estimate populations; biased samples mislead whatever their size.',
    'A p-value says how surprising the data is if nothing changed: report it with the effect size.',
    'SQL selects, filters, groups and joins; pandas analyses what SQL returns.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Describe three columns of your dataset with describe().', 'Five probability exercises.'] },
    { level: 'Core', items: ['Statistics exercises: outliers and one t-test.', 'SQL and statistics quiz.'] },
    { level: 'Stretch', items: ['Rewrite three pandas group-bys as SQL.', 'Plot a distribution and say which summary suits it.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTrendingUp', k: 'Next week', t: 'The ML workflow and linear regression: features, splits, baselines and gradient descent.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'SQL and statistics quiz submitted.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Revise the equation of a straight line: y = mx + c.' },
    ],
  },
};
