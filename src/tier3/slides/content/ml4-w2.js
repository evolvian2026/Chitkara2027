// Machine Learning, week 2: EDA and preprocessing. Sessions 4–7.
module.exports = {
  weekTitle: 'EDA and preprocessing',
  outcomes: [
    { icon: 'LuSearch', t: 'Run a structured exploratory data analysis: shape, types, missing values, distributions and relationships.' },
    { icon: 'LuChartBar', t: 'Pick the right plot for each kind of variable, and read skew, spread and outliers from it.' },
    { icon: 'LuPuzzle', t: 'Handle missing values by deletion or by mean, median, mode or KNN imputation, and justify the choice.' },
    { icon: 'LuSlidersHorizontal', t: 'Treat outliers, encode categories and scale numbers with the right method for the model.' },
    { icon: 'LuWorkflow', t: 'Build a scikit-learn Pipeline with a ColumnTransformer that is fitted on training data only.' },
  ],
  roadmap: [
    { icon: 'LuBrain', k: 'Week 1', t: 'ML basics and Python', s: 'Vocabulary, the lifecycle, train/validation/test, NumPy and pandas.' },
    { icon: 'LuMapPin', k: 'This week', t: 'EDA and preprocessing', s: 'Explore data, fix quality problems, and build a leak-free pipeline.' },
    { icon: 'LuTrendingUp', k: 'Week 3', t: 'Linear regression', s: 'Best-fit lines, least squares, metrics and gradient descent.' },
    { icon: 'LuTrendingDown', k: 'Week 4', t: 'Gradient descent', s: 'SGD, multiple and polynomial regression, bias and variance.' },
  ],
  body: [
    // ---------------- Session 4 ----------------
    { type: 'divider', n: 4, icon: 'LuSearch', topics: ['An EDA checklist', 'Summary statistics and distributions', 'Choosing a plot for each variable type', 'Missing values: delete or impute'] },
    {
      type: 'steps', title: 'An EDA checklist you can repeat on any dataset', tint: true,
      steps: [
        { head: 'Shape and types', text: 'Rows, columns, dtypes. Are numbers stored as text?' },
        { head: 'Quality', text: 'Missing values, duplicates, impossible values such as age 240.' },
        { head: 'One variable', text: 'Distribution of each column: centre, spread, skew, outliers.' },
        { head: 'Two variables', text: 'Correlations and plots between features and with the target.' },
        { head: 'Write it down', text: 'Note every issue and what you plan to do about it.' },
      ],
    },
    {
      type: 'code', title: 'First look with pandas', lang: 'py', file: 'eda.ipynb',
      code: `import pandas as pd
df = pd.read_csv("customers.csv")

df.shape                  # (7043, 21)
df.info()                 # dtypes and non-null counts
df.describe()             # five-number summary
df.isna().sum().sort_values(ascending=False)
df.duplicated().sum()     # exact duplicate rows
df["contract"].value_counts(normalize=True)`,
      points: ['`info()` shows numbers read as object (text): fix them first.', '`describe()` gives a five-number summary for every numeric column.', '`value_counts(normalize=True)` shows class balance as fractions.', 'Look before you change anything: EDA is about finding problems.'],
    },
    {
      type: 'concept', title: 'Skew moves the mean, not the median', textW: 5.2,
      lead: 'Monthly income in a sample of 1,000 people: most earn modest amounts, a few earn a lot.',
      bullets: ['The long right tail pulls the mean above the median.', 'For skewed data, report the median and the interquartile range.', 'A log transform often makes such a column look roughly normal.'],
      visual: { kind: 'chart', type: 'bar', title: 'People per income band (₹ thousand / month)', data: [
        { name: 'People', labels: ['0–20', '20–40', '40–60', '60–80', '80–100', '100–150', '150+'], values: [310, 280, 170, 100, 60, 50, 30] },
      ], hideVal: false },
    },
    {
      type: 'diagram', title: 'Read spread and outliers from a box plot',
      visual: { kind: 'boxplot', lo: 0, hi: 270, min: 10, q1: 40, med: 70, q3: 110, max: 170, outliers: [225, 250],
        notes: ['Box: the middle 50% of values, from Q1 to Q3.', 'IQR = Q3 − Q1 = 70. Whiskers reach the furthest points within 1.5 × IQR.', 'Dots beyond 110 + 1.5 × 70 = 215 are flagged as outliers.'] },
      side: { head: 'When to use it', items: ['Comparing a numeric column across groups.', 'Spotting outliers before modelling.', 'It hides the shape inside the box: pair it with a histogram.'] },
    },
    {
      type: 'table', title: 'Pick the plot from the variable types',
      head: ['You are looking at', 'Plot', 'seaborn'],
      widths: [0.36, 0.34, 0.30],
      rows: [
        ['One numeric column', 'Histogram or box plot', '`histplot`, `boxplot`'],
        ['One categorical column', 'Bar chart of counts', '`countplot`'],
        ['Numeric vs numeric', 'Scatter plot', '`scatterplot`'],
        ['Categorical vs numeric', 'Box or violin per group', '`boxplot(x=, y=)`'],
        ['Many numeric columns', 'Correlation heat map', '`heatmap(df.corr())`'],
      ],
    },
    {
      type: 'diagram', title: 'A correlation heat map',
      visual: { kind: 'grid', heat: true, colHead: ['tenure', 'monthly', 'total', 'tickets'], rowHead: ['tenure', 'monthly', 'total', 'tickets'], rows: [
        [1.0, 0.25, 0.83, -0.32], [0.25, 1.0, 0.65, 0.12], [0.83, 0.65, 1.0, -0.18], [-0.32, 0.12, -0.18, 1.0],
      ], caption: 'Pearson correlation, illustrative values' },
      side: { head: 'How to read it', items: ['+1: rise together; −1: one rises as the other falls; 0: no linear link.', 'tenure and total charges (0.83) carry overlapping information.', 'Correlation is not causation, and it misses curved relationships.'] },
    },
    {
      type: 'table', title: 'Missing values: four honest options',
      head: ['Strategy', 'When it fits', 'Watch out for'],
      widths: [0.24, 0.40, 0.36],
      rows: [
        ['Drop rows', 'Few rows affected, missing at random', 'Losing data and biasing the sample'],
        ['Drop the column', 'Most values missing and little signal', 'Throwing away a useful feature'],
        ['Mean / median / mode', 'Quick baseline; median for skewed data', 'Shrinks variance; hides that it was missing'],
        ['KNN imputation', 'Value relates to other features', 'Slower; needs scaled features'],
      ],
      note: 'Add a “was_missing” flag column when the fact of being missing may itself be informative.',
    },
    {
      type: 'code', title: 'Imputation with scikit-learn', lang: 'py', codeW: 8.4, file: 'impute.ipynb',
      code: `from sklearn.impute import SimpleImputer, KNNImputer

num_imp = SimpleImputer(strategy="median")
cat_imp = SimpleImputer(strategy="most_frequent")
knn_imp = KNNImputer(n_neighbors=5)

num_imp.fit(X_train[["income"]])       # learn the median
X_train[["income"]] = num_imp.transform(X_train[["income"]])
X_test[["income"]]  = num_imp.transform(X_test[["income"]])`,
      points: ['Fit on the training set, then apply the same numbers to the test set.', '`add_indicator=True` adds the was-missing flag for you.', 'Next session wraps all of this in a pipeline so it happens automatically.'],
    },
    {
      type: 'mistakes', title: 'EDA mistakes',
      items: [
        { bad: 'Computing the mean for imputation on the whole dataset before splitting.', fix: 'That leaks test information. Split first, then fit on training data only.' },
        { bad: 'Filling skewed incomes with the mean.', fix: 'Use the median: it is not dragged by extreme values.' },
        { bad: 'Deleting every outlier automatically.', fix: 'Check first: a ₹10 lakh salary may be real, a negative age is not.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Income data has a long right tail. Which statistic best describes a typical value?', options: ['Mean', 'Median', 'Maximum', 'Standard deviation'], answer: 1, why: 'The median is not pulled upwards by a few very large values.' },
      { q: 'Best plot to compare monthly charges across contract types?', options: ['Histogram', 'Scatter plot', 'Box plot per contract type', 'Pie chart'], answer: 2, why: 'Categorical vs numeric: one box per category shows centre and spread side by side.' },
    ] },

    // ---------------- Session 5 ----------------
    { type: 'divider', n: 5, icon: 'LuDatabase', topics: ['Loading data from CSV files', 'Loading data from a SQL database', 'Cleaning, summarising and visualising', 'Lab 2 deliverable'] },
    {
      type: 'code', title: 'Loading data from CSV and from SQL', lang: 'py', file: 'lab2.ipynb',
      code: `import pandas as pd
import sqlite3

orders = pd.read_csv("orders.csv", parse_dates=["order_date"])

con = sqlite3.connect("shop.db")
q = "SELECT id, city, signup_date FROM customers"
customers = pd.read_sql(q, con)

df = orders.merge(customers,
                  left_on="customer_id", right_on="id")
df.groupby("city")["amount"].agg(["count", "median", "sum"])`,
      points: ['`parse_dates` turns text dates into datetime objects.', '`read_sql` runs a query and returns a DataFrame.', '`merge` joins the two sources, like a SQL JOIN.', 'Select only the columns you need in the SQL query.'],
    },
    {
      type: 'lab', title: 'Lab 2: exploratory data analysis', ref: 'Lab 2', time: '2 hours',
      goal: 'Load a dataset from two sources, clean it, summarise it and visualise it.',
      steps: [
        'Load the CSV and the SQL table; merge them and check the row count.',
        'Run the EDA checklist; list every quality issue in a markdown cell.',
        'Fix types, duplicates and missing values; explain each choice.',
        'Make four plots of different kinds and write one finding under each.',
      ],
      deliver: 'Notebook for lab 2 pushed to GitHub; trainer sign-off.',
      visual: { kind: 'image', spot: 'laptop' },
    },

    // ---------------- Session 6 ----------------
    { type: 'divider', n: 6, icon: 'LuSlidersHorizontal', topics: ['Outliers: IQR and z-score', 'Encoding categories', 'Standardisation vs min-max scaling', 'Pipeline and ColumnTransformer'] },
    {
      type: 'code', title: 'Detecting outliers with IQR and z-scores', lang: 'py', file: 'outliers.ipynb',
      code: `q1, q3 = df["income"].quantile([0.25, 0.75])
iqr = q3 - q1
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
iqr_out = df[(df["income"] < low) | (df["income"] > high)]

z = (df["income"] - df["income"].mean()) / df["income"].std()
z_out = df[z.abs() > 3]

# cap (winsorise) instead of deleting
df["income_capped"] = df["income"].clip(low, high)`,
      points: ['IQR works for skewed data; z-scores assume a roughly normal shape.', 'Options: keep, cap (clip), transform (log), or remove.', 'Remove only values you can show are errors.'],
    },
    {
      type: 'table', title: 'Turning categories into numbers',
      head: ['Encoding', 'How it works', 'Use it for', 'Risk'],
      widths: [0.16, 0.32, 0.27, 0.25],
      rows: [
        ['One-hot', 'One 0/1 column per category', 'Unordered: city, payment method', 'Many columns if many categories'],
        ['Ordinal', 'Map to ordered integers', 'Ordered: small < medium < large', 'Implies order where none exists'],
        ['Target', 'Replace with mean target per category', 'High-cardinality: pincode', 'Leakage unless fitted on training folds'],
      ],
    },
    {
      type: 'compare', title: 'Standardisation or min-max scaling?', vs: true,
      cols: [
        { head: 'Standardisation', icon: 'LuSigma', tone: 'acc', items: ['z = (x − mean) / std', 'Result has mean 0, std 1', 'Not bounded; copes with outliers better', 'Default for linear models, SVM, KNN'] },
        { head: 'Min-max scaling', icon: 'LuRuler', tone: 'sky', items: ['x′ = (x − min) / (max − min)', 'Result lies between 0 and 1', 'One outlier squashes everything else', 'Good for neural nets and image pixels'] },
      ],
      verdict: 'Trees do not need scaling. Distance- and gradient-based models do.',
    },
    {
      type: 'diagram', title: 'A ColumnTransformer sends each column to the right steps',
      visual: { kind: 'boxes', nodes: [
        { id: 'x', x: 0, y: 38, w: 16, h: 24, t: 'X_train', tone: 'dark' },
        { id: 'n1', x: 24, y: 6, w: 20, h: 22, t: 'Median imputer', s: 'tenure, income' },
        { id: 'n2', x: 52, y: 6, w: 20, h: 22, t: 'StandardScaler' },
        { id: 'c1', x: 24, y: 72, w: 20, h: 22, t: 'Mode imputer', s: 'city, contract' },
        { id: 'c2', x: 52, y: 72, w: 20, h: 22, t: 'OneHotEncoder' },
        { id: 'm', x: 82, y: 36, w: 18, h: 28, t: 'Model', s: 'LogisticRegression', tone: 'acc' },
      ], edges: [{ a: 'x', b: 'n1', t: 'numeric' }, { a: 'n1', b: 'n2' }, { a: 'x', b: 'c1', t: 'categorical' }, { a: 'c1', b: 'c2' }, { a: 'n2', b: 'm' }, { a: 'c2', b: 'm' }] },
      caption: 'The whole thing is one Pipeline object: fit it once, and it applies the same steps to new data.',
    },
    {
      type: 'code', title: 'The pipeline in code', lang: 'py', codeW: 8.2, file: 'pipeline.ipynb',
      code: `from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import (StandardScaler,
                                   OneHotEncoder)
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression

num = Pipeline([("imp", SimpleImputer(strategy="median")),
                ("sc", StandardScaler())])
cat = Pipeline([("imp", SimpleImputer(strategy="most_frequent")),
                ("oh", OneHotEncoder(handle_unknown="ignore"))])
prep = ColumnTransformer([("num", num, ["tenure", "income"]),
                          ("cat", cat, ["city", "contract"])])
model = Pipeline([("prep", prep), ("clf", LogisticRegression())])

model.fit(X_train, y_train)
model.score(X_test, y_test)`,
      points: ['One `fit` learns medians, means, stds and categories from training data only.', '`handle_unknown="ignore"` survives a city seen only in the test set.', 'The same object predicts on new data with no extra code.'],
    },
    {
      type: 'keyidea', title: 'The one rule of preprocessing', icon: 'LuShieldAlert',
      statement: 'Every statistic used to transform data (mean, median, std, min, max, category list) is learned from the training set only.',
      sub: 'Fitting a scaler on all the data lets the test set influence training. Scores look better than they will be in real use.',
    },
    {
      type: 'mistakes', title: 'Preprocessing mistakes',
      items: [
        { bad: '`scaler.fit_transform(X)` before `train_test_split`.', fix: 'Split first, or put the scaler inside a Pipeline.' },
        { bad: 'Ordinal-encoding city names as 0, 1, 2, 3.', fix: 'Cities have no order: use one-hot encoding.' },
        { bad: 'Scaling features before a decision tree “just in case”.', fix: 'Harmless but useless: trees split on thresholds, not distances.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which encoding suits the column “payment method” (UPI, card, cash)?', options: ['Ordinal', 'One-hot', 'Min-max', 'Target encoding without folds'], answer: 1, why: 'The categories have no natural order and there are only a few of them.' },
      { q: 'Where must StandardScaler be fitted?', options: ['On the full dataset', 'On the test set', 'On the training set only', 'Separately on train and test'], answer: 2, why: 'Learn the mean and std from training data, then apply them unchanged to test data.' },
    ] },

    // ---------------- Session 7 ----------------
    { type: 'divider', n: 7, icon: 'LuWorkflow', topics: ['Missing values and outliers in a pipeline', 'Encoding and scaling together', 'Checking for leakage', 'Lab 3 deliverable'] },
    {
      type: 'lab', title: 'Lab 3: preprocessing pipeline', ref: 'Lab 3', time: '2 hours',
      goal: 'Build one leak-free pipeline that takes raw data to a trained baseline model.',
      steps: [
        'Split the churn data into train and test before any preprocessing.',
        'Cap outliers in two numeric columns; decide imputation for each column.',
        'Build the ColumnTransformer and Pipeline; fit on train, score on test.',
        'Compare with a deliberately leaky version and explain the score gap.',
      ],
      deliver: 'Notebook for lab 3 pushed to GitHub; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Scores', lines: ['baseline (majority)  0.735', 'pipeline (no leak)   0.802', 'leaky version        0.829', '', '# leaky looks better,', '# but is not honest'] },
    },
  ],
  recap: [
    'Follow the EDA checklist: shape and types, quality, one variable, two variables, notes.',
    'Use the median and IQR for skewed data; pick the plot from the variable types.',
    'Missing values: drop, impute with mean, median or mode, or use KNN; add a missing flag when useful.',
    'One-hot for unordered categories, ordinal for ordered ones; scale for distance- and gradient-based models.',
    'Put every transform in a Pipeline fitted on training data only.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Run df.info() and df.describe() on a Kaggle dataset; list three issues.', 'Draw a box plot by hand from a five-number summary.'] },
    { level: 'Core', items: ['Compare mean, median and KNN imputation on one column with the true values hidden.', 'Build a pipeline for the Titanic dataset.'] },
    { level: 'Stretch', items: ['Use cross_val_score on your pipeline and explain why it is leak-free.', 'Try target encoding with sklearn’s TargetEncoder.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTrendingUp', k: 'Next week', t: 'Linear regression: least squares, the normal equation, metrics (MAE, MSE, RMSE, R²) and gradient descent.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 2 and lab 3 notebooks on GitHub, signed off.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Revise the equation of a straight line, y = mx + c, and what slope means.' },
    ],
  },
};
