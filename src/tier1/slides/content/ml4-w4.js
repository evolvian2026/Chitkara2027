// Tier 1 · Machine Learning, week 4: ML workflow; linear regression. Lectures 10–12.
module.exports = {
  weekTitle: 'ML workflow and linear regression',
  outcomes: [
    { icon: 'LuTarget', t: 'Frame a problem for ML: target, features, labels, and regression or classification.' },
    { icon: 'LuScissors', t: 'Split data into training and test sets and explain why the test set stays untouched.' },
    { icon: 'LuRuler', t: 'Build a baseline and judge every model against it.' },
    { icon: 'LuTrendingDown', t: 'Explain linear regression, its cost function and gradient descent, and run one step by hand.' },
    { icon: 'LuCode', t: 'Fit, predict and evaluate a linear model in scikit-learn with MAE, RMSE and R².' },
  ],
  roadmap: [
    { icon: 'LuDatabase', k: 'Week 3', t: 'Statistics and SQL', s: 'Summaries, tests, queries, quiz.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Workflow and regression', s: 'Framing, splits, baselines, gradient descent.' },
    { icon: 'LuLayers', k: 'Week 5', t: 'Regression in depth', s: 'More features, ridge, lasso, mini-project 1.' },
    { icon: 'LuBrain', k: 'Weeks 6–16', t: 'Classification onwards', s: 'Logistic regression, trees, ensembles, neural nets.' },
  ],
  body: [
    // ---------------- Lecture 10 ----------------
    { type: 'divider', n: 10, icon: 'LuTarget', topics: ['Framing a problem for ML', 'Features and labels', 'Train and test splits', 'Baselines first'] },
    {
      type: 'diagram', title: 'The ML workflow',
      visual: { kind: 'cycle', items: [
        { t: 'Frame', s: 'target and metric' },
        { t: 'Data', s: 'collect and clean' },
        { t: 'Split', s: 'train / test' },
        { t: 'Baseline', s: 'simplest guess' },
        { t: 'Model', s: 'fit and tune' },
        { t: 'Evaluate', s: 'on the test set' },
      ], center: 'iterate' },
      side: { head: 'Most time goes on the first steps', items: ['A clear target and metric beat a clever model.', 'Cleaning and features often take most of the work.', 'Every step can send you back to an earlier one.', 'Week 2’s EDA is the data step.'] },
    },
    {
      type: 'table', title: 'Framing: what are we predicting?',
      head: ['Problem', 'Target (label)', 'Type', 'Possible features'],
      widths: [0.27, 0.23, 0.18, 0.32],
      rows: [
        ['Price of a used phone', 'Price in ₹', 'Regression', 'Brand, age, storage, condition'],
        ['Will a student pass DSA?', 'Pass / fail', 'Classification', 'Attendance, quiz scores, contest ranks'],
        ['Canteen orders tomorrow', 'Number of meals', 'Regression', 'Day, exams, weather, holidays'],
        ['Is this email spam?', 'Spam / not spam', 'Classification', 'Words, sender, links'],
      ],
      note: 'Regression predicts a number. Classification predicts a category.',
    },
    {
      type: 'diagram', title: 'Features and labels in a table',
      visual: { kind: 'grid', rows: [
        ['area_sqft', 'rooms', 'age_yrs', 'metro_km', 'rent'],
        ['650', '1', '8', '1.2', '14,000'],
        ['900', '2', '3', '0.6', '22,000'],
        ['1,200', '3', '12', '3.5', '19,500'],
        ['780', '2', '5', '2.0', '16,500'],
      ], hot: [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4]] },
      side: { head: 'X and y', items: ['Each row is one example (one flat).', 'Feature columns form X.', 'The highlighted column is the label y.', 'Rents are illustrative.'] },
    },
    {
      type: 'compare', title: 'Why we hold out a test set', vs: true,
      cols: [
        { head: 'Testing on training data', icon: 'LuX', tone: 'warn', items: ['The model has seen the answers', 'Scores look great', 'Memorising is rewarded', 'Fails on new data'] },
        { head: 'Testing on held-out data', icon: 'LuCheck', tone: 'good', items: ['The model has never seen these rows', 'Scores are honest', 'Shows how it will do in real use', 'Touch the test set once, at the end'] },
      ],
      verdict: 'Like an exam: practising on the paper you will be marked on tells you nothing about what you learned.',
    },
    {
      type: 'code', title: 'Splitting the data', lang: 'python', file: 'split.py',
      code: `import pandas as pd
from sklearn.model_selection import train_test_split

df = pd.read_csv("rent.csv")
X = df[["area_sqft", "rooms", "age_yrs", "metro_km"]]
y = df["rent"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)
print(len(X_train), len(X_test))    # 800 200`,
      points: ['80/20 is a common split for a few thousand rows.', 'random_state makes the split repeatable.', 'Shuffle unless the data is a time series.', 'Explore and clean using training rows only.'],
    },
    {
      type: 'code', title: 'A baseline: predict the average', lang: 'python', file: 'baseline.py',
      code: `from sklearn.dummy import DummyRegressor
from sklearn.metrics import mean_absolute_error

base = DummyRegressor(strategy="mean")
base.fit(X_train, y_train)
pred = base.predict(X_test)

print(mean_absolute_error(y_test, pred))   # about 4,100
# every real model must beat this number`,
      points: ['A baseline ignores the features entirely.', 'If a model cannot beat it, the features add nothing.', 'For classification: always predict the most common class.', 'The score here is illustrative.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'Predicting tomorrow’s number of canteen meals is:', options: ['Classification', 'Regression', 'Clustering', 'Not ML'], answer: 1, why: 'The target is a number, so it is regression.' },
        { q: 'You check test accuracy after every change and pick the best. The problem:', options: ['None', 'The test set is now part of training decisions', 'Too slow', 'Wrong metric'], answer: 1, why: 'Choosing by test score leaks it into the model; use a validation set.' },
      ],
    },
    // ---------------- Lecture 11 ----------------
    { type: 'divider', n: 11, icon: 'LuTrendingDown', topics: ['A line through the data', 'The cost function', 'Gradient descent', 'One step by hand'] },
    {
      type: 'diagram', title: 'Linear regression: the best straight line',
      visual: { kind: 'chart', type: 'scatter', data: [
        { name: 'x', values: [500, 650, 700, 800, 900, 1000, 1100, 1200, 1350, 1500] },
        { name: 'rent', values: [11, 14, 13.5, 16.5, 22, 20, 23, 19.5, 26, 29] },
      ], xTitle: 'Area (sq ft)', yTitle: 'Rent (₹ thousand)' },
      side: { head: 'The model', items: ['ŷ = w·x + b', 'w: how much rent rises per extra sq ft.', 'b: the starting value (intercept).', 'With more features: ŷ = w₁x₁ + w₂x₂ + … + b.'] },
    },
    {
      type: 'keyidea', icon: 'LuSigma', title: 'The cost function',
      statement: 'Mean squared error: the average of (prediction − actual)² over all training rows.',
      sub: 'Squaring makes every error positive and punishes big misses most. Training means finding the w and b that make this number as small as possible.',
    },
    {
      type: 'diagram', title: 'Gradient descent: walk downhill on the cost',
      visual: { kind: 'chart', type: 'line', data: [
        { name: 'cost', labels: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], values: [100, 64, 41, 27, 18, 12, 8.5, 6.4, 5.2, 4.6, 4.3] },
      ], xTitle: 'Iteration', yTitle: 'Cost (MSE)' },
      side: { head: 'Each step', items: ['Measure the slope (gradient) of the cost.', 'Move w and b a little in the downhill direction.', 'Step size = learning rate α.', 'Stop when the cost stops falling.'] },
    },
    {
      type: 'steps', title: 'One gradient-descent step by hand',
      steps: [
        { icon: 'LuDatabase', head: 'Data', text: 'Points (1, 2) and (2, 4). Start w = 0, b = 0, α = 0.1.' },
        { icon: 'LuCalculator', head: 'Errors', text: 'Predictions 0 and 0, so errors are −2 and −4.' },
        { icon: 'LuTrendingDown', head: 'Gradients', text: 'dw = mean(2·err·x) = −10; db = mean(2·err) = −6.' },
        { icon: 'LuRefreshCw', head: 'Update', text: 'w = 0 − 0.1(−10) = 1.0; b = 0 − 0.1(−6) = 0.6.' },
      ],
    },
    {
      type: 'code', title: 'Gradient descent in NumPy', lang: 'python', file: 'gd.py',
      code: `import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([2.0, 4.0, 6.0, 8.0])     # true line: y = 2x
w, b, lr = 0.0, 0.0, 0.05

for step in range(500):
    err = (w * x + b) - y
    dw = 2 * np.mean(err * x)
    db = 2 * np.mean(err)
    w, b = w - lr * dw, b - lr * db

print(round(w, 3), round(b, 3))        # 2.0 0.0`,
      points: ['Four lines inside the loop are the whole algorithm.', 'The answer approaches w = 2, b = 0.', 'Try lr = 0.2: the cost explodes. Too small: very slow.', 'scikit-learn solves the same problem directly.'],
    },
    {
      type: 'cards', title: 'Choosing the learning rate',
      cards: [
        { icon: 'LuTurtle', head: 'Too small', text: 'Thousands of steps, still not there.', tone: 'sky' },
        { icon: 'LuCircleCheck', head: 'About right', text: 'Cost drops quickly, then levels off.', tone: 'good' },
        { icon: 'LuZap', head: 'Too large', text: 'Overshoots the bottom; cost bounces or grows.', tone: 'warn' },
        { icon: 'LuScaling', head: 'Scale features', text: 'Features on very different scales make one rate fit badly.' },
      ],
    },
    // ---------------- Lecture 12 ----------------
    { type: 'divider', n: 12, icon: 'LuCode', topics: ['LinearRegression in scikit-learn', 'Reading coefficients', 'MAE, RMSE and R²', 'Your first regression model'] },
    {
      type: 'code', title: 'Fit and predict with scikit-learn', lang: 'python', file: 'model.py',
      code: `from sklearn.linear_model import LinearRegression

model = LinearRegression()
model.fit(X_train, y_train)          # learn w and b

pred = model.predict(X_test)

for name, w in zip(X.columns, model.coef_):
    print(f"{name:10s} {w:8.1f}")
print("intercept ", round(model.intercept_, 1))`,
      points: ['fit, predict: the same two calls for every model.', 'coef_ holds one weight per feature.', 'intercept_ is b.', 'Only ever call fit on training data.'],
    },
    {
      type: 'table', title: 'Reading the coefficients (illustrative)',
      head: ['Feature', 'Weight', 'Meaning, other features held fixed'],
      widths: [0.2, 0.16, 0.64],
      rows: [
        ['area_sqft', '+14.2', 'Each extra square foot adds about ₹14 a month'],
        ['rooms', '+1,850', 'Each extra room adds about ₹1,850'],
        ['age_yrs', '−210', 'Each year of age takes off about ₹210'],
        ['metro_km', '−1,400', 'Each km further from the metro takes off about ₹1,400'],
      ],
      note: 'Weights are comparable only when features are on the same scale. A big weight is not proof of a cause.',
    },
    {
      type: 'table', title: 'Regression metrics',
      head: ['Metric', 'Formula idea', 'Read it as'],
      widths: [0.16, 0.38, 0.46],
      rows: [
        ['MAE', 'Average of |error|', '“Off by about ₹2,300 on average”'],
        ['RMSE', 'Square root of the mean squared error', 'Like MAE but punishes big misses more'],
        ['R²', '1 − (model error / baseline error)', 'Share of the variation explained: 1 is perfect, 0 is the baseline'],
      ],
      note: 'MAE and RMSE are in the target’s units (₹). R² has no units.',
    },
    {
      type: 'code', title: 'Evaluate against the baseline', lang: 'python', file: 'evaluate.py',
      code: `from sklearn.metrics import (mean_absolute_error,
                             mean_squared_error, r2_score)

mae = mean_absolute_error(y_test, pred)
rmse = mean_squared_error(y_test, pred) ** 0.5
r2 = r2_score(y_test, pred)

print(f"MAE  {mae:,.0f}")     # MAE  2,310
print(f"RMSE {rmse:,.0f}")    # RMSE 3,050
print(f"R2   {r2:.2f}")       # R2   0.68`,
      points: ['Baseline MAE was about 4,100; the model about 2,310.', 'R² = 0.68: the features explain about two thirds of the variation.', 'Numbers are illustrative.', 'Report the metric your framing chose.'],
    },
    {
      type: 'stat', title: 'Did the model help?',
      lead: 'Same test set, two predictors (illustrative figures).',
      stats: [
        { value: '₹4,100', label: 'baseline MAE: always guess the mean' },
        { value: '₹2,310', label: 'linear regression MAE' },
        { value: '44%', label: 'smaller average error' },
      ],
      note: 'Always show the comparison: a number on its own does not tell anyone whether the model is useful.',
    },
    {
      type: 'mistakes', title: 'First-model mistakes',
      items: [
        { bad: 'Fitting a scaler or imputer on the whole dataset.', fix: 'Fit them on training data only, then transform the test data.' },
        { bad: 'Including a column that reveals the answer (data leakage).', fix: 'Ask: would I know this value at prediction time?' },
        { bad: 'Reporting R² without a baseline.', fix: 'Compare MAE with the DummyRegressor every time.' },
        { bad: 'Reading a large weight as “this feature causes rent”.', fix: 'Weights describe the data, not causes.' },
      ],
    },
    {
      type: 'lab', title: 'Lab: your first regression model', ref: 'L12 lab', time: '60 min',
      goal: 'Predict a numeric column in your own dataset and beat the baseline.',
      steps: [
        'Choose a numeric target and 3–6 features; write down why each feature could help.',
        'Split 80/20 and fit a DummyRegressor baseline.',
        'Fit LinearRegression; print the coefficients.',
        'Report MAE, RMSE and R² for both, and one sentence on what you learned.',
      ],
      deliver: 'Lab sign-off: a notebook with the baseline, the model and the comparison table.',
      visual: { kind: 'terminal', title: 'notebook', lines: ['model      MAE    RMSE   R2', 'baseline   4,100  5,300  0.00', 'linear     2,310  3,050  0.68', '(illustrative)'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'R² = 0 on the test set means the model:', options: ['Is perfect', 'Does no better than predicting the mean', 'Has no errors', 'Failed to train'], answer: 1, why: 'R² compares the model with the mean baseline; 0 means no improvement.' },
        { q: 'Which metric is in rupees?', options: ['R²', 'MAE', 'Both', 'Neither'], answer: 1, why: 'MAE (and RMSE) use the target’s units; R² has none.' },
      ],
    },
  ],
  recap: [
    'Frame first: a clear target, a type (regression or classification) and a metric.',
    'Split before you explore; the test set is touched once, at the end.',
    'A baseline sets the bar every model must beat.',
    'Linear regression fits ŷ = w·x + b by minimising mean squared error, for example with gradient descent.',
    'In scikit-learn: fit, predict, then report MAE, RMSE and R² against the baseline.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Frame three problems: target, type and features.', 'One gradient-descent step by hand.'] },
    { level: 'Core', items: ['Baseline model.', 'First regression model with the comparison table.'] },
    { level: 'Stretch', items: ['Plot the cost against iterations for three learning rates.', 'Scale the features and compare the coefficients.'] },
  ],
  next: {
    cards: [
      { icon: 'LuLayers', k: 'Next week', t: 'Regression in depth: multiple and polynomial features, overfitting, ridge and lasso, mini-project 1.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Lab sign-off: first regression model beats its baseline.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Pick two more features for your model and say why they might help.' },
    ],
  },
};
