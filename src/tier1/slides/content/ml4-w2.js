// Tier 1 · Machine Learning, week 2: pandas and EDA. Lectures 4–6.
module.exports = {
  weekTitle: 'pandas and EDA',
  outcomes: [
    { icon: 'LuTable', t: 'Load CSV and Excel files into pandas and select rows and columns with loc, iloc and filters.' },
    { icon: 'LuEraser', t: 'Find and fix missing values, wrong types and duplicate rows, explaining each choice.' },
    { icon: 'LuLayers', t: 'Summarise data with groupby and combine tables with merge.' },
    { icon: 'LuChartColumn', t: 'Explore a dataset with histograms, box plots, scatter plots and a correlation heatmap.' },
    { icon: 'LuNotebookPen', t: 'Choose a portfolio dataset and submit a first EDA notebook.' },
  ],
  roadmap: [
    { icon: 'LuSigma', k: 'Week 1', t: 'Python and NumPy for ML', s: 'Arrays, vectorisation, the ML workflow.' },
    { icon: 'LuMapPin', k: 'This week', t: 'pandas and EDA', s: 'DataFrames, cleaning, groupby, plots.' },
    { icon: 'LuTrendingUp', k: 'Week 3', t: 'Linear regression', s: 'Fitting a line, loss, gradient descent.' },
    { icon: 'LuBrain', k: 'Weeks 4–16', t: 'Models to deployment', s: 'Classification, trees, ensembles, neural nets, the portfolio.' },
  ],
  body: [
    // ---------------- Lecture 4 ----------------
    { type: 'divider', n: 4, icon: 'LuTable', topics: ['Series and DataFrames', 'Reading CSV and Excel', 'First look at a dataset', 'Selecting rows and columns'] },
    {
      type: 'concept', title: 'A DataFrame is a spreadsheet you can program',
      lead: 'pandas adds labelled rows and columns on top of NumPy arrays.',
      bullets: [
        '**Series**: one labelled column, all one type.',
        '**DataFrame**: a table of Series that share the same row index.',
        'Each column can have its own type: numbers, text, dates.',
        'Operations work on whole columns at once, like NumPy.',
      ],
      visual: { kind: 'grid', rows: [['', 'name', 'city', 'marks'], ['0', 'Asha', 'Rajpura', '82'], ['1', 'Ravi', 'Patiala', '74'], ['2', 'Meera', 'Mohali', '91']], hot: [[0, 3], [1, 3], [2, 3], [3, 3]], caption: 'The highlighted column is one Series.' },
    },
    {
      type: 'code', title: 'Loading data and taking a first look', lang: 'python', file: 'load.py',
      code: `import pandas as pd

df = pd.read_csv("placements.csv")
# also: pd.read_excel("file.xlsx", sheet_name="2027")

df.shape          # (1200, 9): rows, columns
df.head()         # first 5 rows
df.info()         # column types and non-null counts
df.describe()     # count, mean, std, min, quartiles, max
df["branch"].value_counts()   # how many of each category
df.isna().sum()   # missing values per column`,
      points: ['shape, head, info and describe: run them on every new dataset.', 'info shows wrong types, such as numbers stored as text.', 'value_counts reveals typos like “CSE” and “cse”.', 'The dataset is illustrative; use your own in practice.'],
    },
    {
      type: 'table', title: 'Selecting data: four ways to ask',
      head: ['You want', 'Write', 'Returns'],
      widths: [0.34, 0.42, 0.24],
      rows: [
        ['One column', '`df["cgpa"]`', 'Series'],
        ['Several columns', '`df[["name", "cgpa"]]`', 'DataFrame'],
        ['Rows by label', '`df.loc[10:20, "cgpa"]`', 'Includes 20'],
        ['Rows by position', '`df.iloc[0:5, 2]`', 'Excludes 5'],
        ['Rows that match', '`df[df["cgpa"] >= 8]`', 'Filtered DataFrame'],
        ['Two conditions', '`df[(df.cgpa >= 8) & (df.branch == "CSE")]`', 'Use & and |, with brackets'],
      ],
      note: 'loc uses labels and includes the end; iloc uses positions and excludes it, like Python slices.',
    },
    {
      type: 'code', title: 'New columns, sorting and quick questions', lang: 'python', file: 'explore.py',
      code: `df["package_lpa"] = df["package"] / 100_000  # new column
df["placed"] = df["package"] > 0

df.sort_values("package", ascending=False).head(10)

df["cgpa"].mean(), df["cgpa"].median()
df.query("branch == 'CSE' and cgpa > 8.5").shape[0]

# percentage placed, by branch
(df.groupby("branch")["placed"].mean() * 100).round(1)`,
      points: ['Column maths is vectorised: no loops.', 'sort_values + head answers “top 10” questions.', 'query reads like English for simple filters.', 'mean of a True/False column gives a proportion.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'df.iloc[0:3] returns how many rows?', options: ['2', '3', '4', 'Depends on the index'], answer: 1, why: 'iloc uses positions and excludes the end: rows 0, 1, 2.' },
        { q: 'Which line filters CSE students with CGPA above 8?', options: ['df[df.cgpa > 8 and df.branch == "CSE"]', 'df[(df.cgpa > 8) & (df.branch == "CSE")]', 'df.loc[cgpa > 8, CSE]', 'df.filter(cgpa > 8)'], answer: 1, why: 'pandas needs & with brackets round each condition; and does not work.' },
      ],
    },
    // ---------------- Lecture 5 ----------------
    { type: 'divider', n: 5, icon: 'LuEraser', topics: ['Missing values', 'Fixing types', 'Duplicates and inconsistent labels', 'groupby and merge'] },
    {
      type: 'stat', title: 'Why cleaning matters',
      lead: 'Real datasets are messy. Typical problems in a raw college placement file (illustrative):',
      stats: [
        { value: '7%', label: 'rows missing CGPA or package' },
        { value: '4', label: 'spellings of the same branch: CSE, cse, C.S.E., Computer Sc.' },
        { value: '23', label: 'duplicate students entered twice' },
      ],
      note: 'Data scientists often say most of their time goes on cleaning. A model trained on dirty data learns the dirt.',
    },
    {
      type: 'compare', title: 'Missing values: drop or fill?', vs: true,
      cols: [
        { head: 'Drop', icon: 'LuTrash2', tone: 'warn', items: ['df.dropna(subset=["cgpa"])', 'Fine when few rows are missing', 'Loses information', 'Can bias the data if missing is not random'] },
        { head: 'Fill (impute)', icon: 'LuPaintBucket', tone: 'good', items: ['Median for skewed numbers', 'Mode or “Unknown” for categories', 'Add a was_missing flag column', 'Keeps every row'] },
      ],
      verdict: 'Look at why values are missing before deciding. Write the reason in the notebook.',
    },
    {
      type: 'code', title: 'Cleaning step by step', lang: 'python', file: 'clean.py',
      code: `# 1. standardise labels
fix = {"C.S.E.": "CSE", "COMPUTER SC.": "CSE"}
df["branch"] = df["branch"].str.strip().str.upper()
df["branch"] = df["branch"].replace(fix)

# 2. fix types
df["package"] = pd.to_numeric(df["package"],
                              errors="coerce")
df["drive_date"] = pd.to_datetime(df["drive_date"])

# 3. missing values
df["cgpa_missing"] = df["cgpa"].isna()
df["cgpa"] = df["cgpa"].fillna(df["cgpa"].median())

# 4. duplicates
df = df.drop_duplicates(subset=["roll_no"])`,
      points: ['Fix labels before counting or grouping.', 'errors="coerce" turns bad text into NaN instead of crashing.', 'Keep a flag so the model knows a value was filled.', 'Drop duplicates on the real key, here roll_no.'],
    },
    {
      type: 'diagram', title: 'groupby: split, apply, combine',
      visual: { kind: 'flow', steps: [
        { t: 'Split', s: 'rows by branch' },
        { t: 'Apply', s: 'mean package in each' },
        { t: 'Combine', s: 'one row per branch' },
      ] },
      side: { head: 'In code', items: ['df.groupby("branch")["package"].mean()', 'Several at once: .agg(["mean", "max", "count"])', 'Two keys: groupby(["branch", "year"])', 'Result is indexed by the group.'] },
    },
    {
      type: 'code', title: 'groupby and merge in practice', lang: 'python', file: 'combine.py',
      code: `summary = (df.groupby("branch")
             .agg(students=("roll_no", "count"),
                  avg_cgpa=("cgpa", "mean"),
                  placed_pct=("placed", "mean"))
             .sort_values("placed_pct", ascending=False))

companies = pd.read_csv("companies.csv")    # company, sector
full = df.merge(companies, on="company", how="left")

full.groupby("sector")["package_lpa"].median()`,
      points: ['Named aggregation gives clean column names.', 'merge joins tables on a shared key, like SQL JOIN.', 'how="left" keeps every student, even with no company.', 'Check row counts before and after a merge.'],
    },
    {
      type: 'table', title: 'merge: which rows survive?',
      head: ['how=', 'Keeps', 'Use when'],
      widths: [0.16, 0.42, 0.42],
      firstBold: true,
      rows: [
        ['inner', 'Only keys found in both tables', 'You need complete records only'],
        ['left', 'Every row of the left table', 'Adding details to your main table'],
        ['right', 'Every row of the right table', 'Rare; swap the tables and use left'],
        ['outer', 'Every key from either table', 'Finding what is missing on each side'],
      ],
      note: 'If the row count grows after a left merge, the right table has duplicate keys.',
    },
    {
      type: 'mistakes', title: 'Cleaning mistakes',
      items: [
        { bad: 'Filling missing values with the mean of skewed data.', fix: 'Use the median; one large package drags the mean up.' },
        { bad: 'Dropping every row with any missing value.', fix: 'Drop by column with subset=, after checking how many you lose.' },
        { bad: 'Grouping before standardising labels.', fix: 'Clean text first, or CSE and cse become two groups.' },
        { bad: 'Changing df in one cell and forgetting.', fix: 'Run the notebook top to bottom before you submit.' },
      ],
    },
    // ---------------- Lecture 6 ----------------
    { type: 'divider', n: 6, icon: 'LuChartColumn', topics: ['What EDA is for', 'One variable: distributions', 'Two variables: relationships', 'Choosing your portfolio dataset'] },
    {
      type: 'steps', title: 'An EDA routine you can repeat',
      steps: [
        { icon: 'LuScanSearch', head: 'Shape and types', text: 'shape, info, head: what is each column?' },
        { icon: 'LuChartColumn', head: 'One at a time', text: 'Histogram or counts for each important column.' },
        { icon: 'LuChartScatter', head: 'Pairs', text: 'Scatter, box plots and correlation with the target.' },
        { icon: 'LuNotebookPen', head: 'Write it down', text: 'Three findings and three questions per dataset.' },
      ],
    },
    {
      type: 'diagram', title: 'One variable: what does the distribution look like?',
      visual: { kind: 'chart', type: 'bar', title: 'Students by package band, LPA (illustrative)', data: [{ name: 'students', labels: ['0', '3–5', '5–7', '7–10', '10–15', '15+'], values: [180, 420, 310, 170, 80, 40] }], yTitle: 'students' },
      side: { head: 'Read it', items: ['Right-skewed: a long tail of high packages.', 'The mean sits above the median here.', 'A bar at 0 is the unplaced group: treat it separately.', 'Code: df["package_lpa"].plot.hist(bins=20)'] },
    },
    {
      type: 'diagram', title: 'Two variables: does CGPA relate to package?',
      visual: { kind: 'chart', type: 'scatter', title: 'CGPA vs package, LPA (illustrative)', data: [
        { name: 'x', values: [6.2, 6.8, 7.0, 7.4, 7.6, 7.9, 8.1, 8.3, 8.5, 8.8, 9.0, 9.2, 9.5] },
        { name: 'package', values: [3.5, 4.0, 3.8, 5.2, 4.6, 6.0, 5.5, 7.2, 6.4, 9.0, 8.1, 11.5, 12.0] },
      ], xTitle: 'CGPA', yTitle: 'LPA' },
      side: { head: 'Read it', items: ['Upward trend: higher CGPA, higher package on average.', 'Wide spread: CGPA is not the whole story.', 'Correlation is not causation: skills drive both.', 'Code: sns.scatterplot(data=df, x="cgpa", y="package_lpa")'] },
    },
    {
      type: 'code', title: 'The plots you will use most', lang: 'python', file: 'eda.py',
      code: `import matplotlib.pyplot as plt
import seaborn as sns

fig, ax = plt.subplots(1, 3, figsize=(15, 4))
sns.histplot(df["cgpa"], bins=20, ax=ax[0])
sns.boxplot(data=df, x="branch", y="package_lpa", ax=ax[1])
sns.scatterplot(data=df, x="cgpa", y="package_lpa",
                hue="branch", ax=ax[2])
plt.tight_layout()

num = df.select_dtypes("number")
sns.heatmap(num.corr(), annot=True, fmt=".2f",
            cmap="RdBu_r", vmin=-1, vmax=1)`,
      points: ['Histogram: shape of one number column.', 'Box plot: compare groups and spot outliers.', 'Scatter with hue: two numbers plus a category.', 'Heatmap: correlations between all numeric columns at a glance.'],
    },
    {
      type: 'diagram', title: 'Reading a box plot',
      visual: { kind: 'boxes', nodes: [
        { id: 'o', x: 0, y: 36, w: 14, h: 28, t: 'outlier', s: 'beyond whisker', tone: 'warn' },
        { id: 'w1', x: 20, y: 36, w: 14, h: 28, t: 'min', s: 'whisker end' },
        { id: 'q1', x: 40, y: 20, w: 12, h: 60, t: 'Q1', s: '25%', tone: 'soft' },
        { id: 'md', x: 52, y: 20, w: 12, h: 60, t: 'median', s: '50%', tone: 'acc' },
        { id: 'q3', x: 64, y: 20, w: 12, h: 60, t: 'Q3', s: '75%', tone: 'soft' },
        { id: 'w2', x: 84, y: 36, w: 16, h: 28, t: 'max', s: 'whisker end' },
      ], edges: [{ a: 'w1', b: 'q1' }, { a: 'q3', b: 'w2' }] },
      side: { head: 'Notice', items: ['The box holds the middle 50% of values.', 'Whiskers reach 1.5 × the box width (IQR).', 'Points beyond are flagged as outliers.', 'Check outliers before deleting: some are real.'] },
    },
    {
      type: 'cards', title: 'Choosing your portfolio dataset',
      lead: 'You will use this dataset for several weeks, so choose with care.',
      cards: [
        { icon: 'LuRuler', head: 'Big enough', text: 'At least 1,000 rows and 8 columns.' },
        { icon: 'LuTarget', head: 'Clear target', text: 'Something to predict: a price, a yes/no, a category.', tone: 'sky' },
        { icon: 'LuScale', head: 'Licensed', text: 'Public data you may share, with its source cited.', tone: 'good' },
        { icon: 'LuHeart', head: 'You care', text: 'A topic you can explain in an interview.', tone: 'warn' },
      ],
    },
    {
      type: 'lab', title: 'Practice: your first EDA notebook', ref: 'L4–L6 practice', time: '3 lectures',
      goal: 'Turn a raw CSV into a clean dataset and a short story with plots.',
      steps: [
        'Load your chosen dataset; record shape, types and missing counts.',
        'Clean labels, types, missing values and duplicates, with a reason for each.',
        'Answer three questions with groupby and at least one merge.',
        'Add five plots, each with a one-line finding underneath.',
      ],
      deliver: 'EDA notebook that runs top to bottom, pushed to your portfolio repository.',
      visual: { kind: 'terminal', title: 'notebook', lines: ['df.shape', '(1180, 10)', 'df.isna().sum().sum()', '0', 'findings: 3, plots: 5'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'A package column has a few huge values. To fill its gaps, use:', options: ['The mean', 'The median', 'Zero', 'The maximum'], answer: 1, why: 'The median ignores the extreme values that pull the mean up.' },
        { q: 'Which plot best compares package across branches?', options: ['Histogram', 'Box plot by branch', 'Pie chart', 'Line chart'], answer: 1, why: 'Side-by-side box plots show the centre, spread and outliers of each group.' },
      ],
    },
  ],
  recap: [
    'A DataFrame is a table of labelled Series; start every dataset with shape, info, head and describe.',
    'Select with [ ], loc (labels, includes end), iloc (positions, excludes end) and boolean filters.',
    'Clean in order: labels, types, missing values (with a flag), then duplicates on the real key.',
    'groupby = split, apply, combine; merge joins tables on a key; check row counts after.',
    'EDA: one variable at a time, then pairs; write a finding under every plot.',
  ],
  practice: [
    { level: 'Warm-up', items: ['10 selection exercises with loc, iloc and filters.', 'Clean a messy sample CSV.'] },
    { level: 'Core', items: ['EDA notebook on your portfolio dataset.', 'Three groupby questions and one merge.'] },
    { level: 'Stretch', items: ['Add a correlation heatmap and explain two cells.', 'Write a README for the dataset with its source.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTrendingUp', k: 'Next week', t: 'Linear regression: fitting a line, loss functions, gradient descent and scikit-learn.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'EDA notebook submitted.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'From your scatter plot, guess the slope of a line through the points.' },
    ],
  },
};
