// Tier 1 · Machine Learning, week 5: Regression in depth. Lectures 13–15.
module.exports = {
  weekTitle: 'Regression in depth',
  outcomes: [
    { icon: 'LuLayers', t: 'Fit a multiple regression model and read what each coefficient means.' },
    { icon: 'LuSpline', t: 'Add polynomial features inside a pipeline, and spot overfitting on a learning curve.' },
    { icon: 'LuShrink', t: 'Use ridge and lasso to control overfitting, and pick alpha with cross-validation.' },
    { icon: 'LuRuler', t: 'Compute and explain MAE, RMSE and R², and choose the right one for the problem.' },
    { icon: 'LuRocket', t: 'Deliver mini-project 1: a regression model that clearly beats its baseline.' },
  ],
  roadmap: [
    { icon: 'LuTrendingDown', k: 'Week 4', t: 'ML workflow, linear regression', s: 'Splits, baselines, cost, gradient descent.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Regression in depth', s: 'Many features, regularisation, metrics.' },
    { icon: 'LuSplit', k: 'Week 6', t: 'Classification', s: 'Logistic regression, precision, recall, ROC.' },
    { icon: 'LuTrees', k: 'Weeks 7–16', t: 'Models to deployment', s: 'Trees, ensembles, clustering, deep learning.' },
  ],
  body: [
    // ---------------- Lecture 13 ----------------
    { type: 'divider', n: 13, icon: 'LuLayers', topics: ['From one feature to many', 'Reading coefficients', 'Scaling and categorical features', 'Polynomial features'] },
    {
      type: 'keyidea', icon: 'LuLayers', title: 'Multiple regression: one weight per feature',
      statement: 'rent = w₁·area + w₂·rooms + w₃·age + w₄·metro_km + b. The model learns all weights at once to minimise the squared error.',
      sub: 'Each weight says how much the prediction changes when that feature rises by one, with the others held fixed.',
    },
    {
      type: 'code', title: 'Fitting with four features', lang: 'python', file: 'multi.py',
      code: `from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error

features = ["area_sqft", "rooms", "age_yrs", "metro_km"]
model = LinearRegression().fit(X_train[features], y_train)

for name, w in zip(features, model.coef_):
    print(f"{name:10s} {w:8.1f}")
print("intercept", round(model.intercept_))
pred = model.predict(X_test[features])
print("MAE", mean_absolute_error(y_test, pred))`,
      codeW: 8.4,
      points: ['Same rent.csv and split as week 4.', 'coef_ holds one weight per feature.', 'Compare MAE with the week 4 baseline.', 'Your numbers will differ with your data.'],
    },
    {
      type: 'table', title: 'Reading the coefficients (illustrative)',
      head: ['Feature', 'Weight', 'Meaning, others held fixed'],
      widths: [0.22, 0.16, 0.62],
      firstBold: true,
      rows: [
        ['area_sqft', '+11.2', 'Each extra square foot adds about ₹11 a month'],
        ['rooms', '+1,850', 'One more room adds about ₹1,850'],
        ['age_yrs', '−95', 'Each year older takes off about ₹95'],
        ['metro_km', '−620', 'Each km further from the metro takes off about ₹620'],
      ],
      note: 'Weights are only comparable with each other after scaling, and correlated features can share or swap credit.',
    },
    {
      type: 'code', title: 'Scaling and one-hot encoding in one pipeline', lang: 'python', file: 'pipeline.py',
      code: `from sklearn.compose import ColumnTransformer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder

num = ["area_sqft", "rooms", "age_yrs", "metro_km"]
cat = ["locality"]

prep = ColumnTransformer([
    ("num", StandardScaler(), num),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cat),
])
model = make_pipeline(prep, LinearRegression())
model.fit(X_train, y_train)`,
      codeW: 8.2,
      points: ['A pipeline fits the scaler on training rows only.', 'One-hot turns “locality” into 0/1 columns.', 'handle_unknown: a new locality in test data does not crash.', 'After scaling, bigger |weight| = bigger effect.'],
    },
    {
      type: 'diagram', title: 'Polynomial features bend the line',
      visual: { kind: 'chart', type: 'line', data: [
        { name: 'degree 1', labels: ['1', '2', '3', '4', '5', '6', '7', '8'], values: [10, 14, 18, 22, 26, 30, 34, 38] },
        { name: 'degree 2', labels: ['1', '2', '3', '4', '5', '6', '7', '8'], values: [8, 15, 21, 25, 28, 30, 31, 31] },
      ], yTitle: 'Predicted rent (₹ thousand, illustrative)' },
      side: { head: 'When straight is not enough', items: ['Rent may rise fast at first, then flatten.', 'PolynomialFeatures adds x², x³ and products like area × rooms.', 'Still linear regression: linear in the weights.', 'Degree 2 or 3 is usually enough.'] },
    },
    {
      type: 'code', title: 'Polynomial regression in a pipeline', lang: 'python', file: 'poly.py',
      code: `from sklearn.preprocessing import PolynomialFeatures

poly = make_pipeline(
    PolynomialFeatures(degree=2, include_bias=False),
    StandardScaler(),
    LinearRegression(),
)
poly.fit(X_train[num], y_train)
print(poly.named_steps["polynomialfeatures"]
          .get_feature_names_out(num)[:6])
# ['area_sqft' 'rooms' 'age_yrs' 'metro_km'
#  'area_sqft^2' 'area_sqft rooms']`,
      points: ['4 features become 14 at degree 2.', 'Scale after expanding: x² gets huge.', 'More features = more chance to overfit.', 'Next lecture: how to control that.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'The weight for metro_km is −620. What does it mean?', options: ['Rent falls ₹620 per km from the metro, other features fixed', 'Metro distance is unimportant', 'Rent is ₹620', 'The model failed'], answer: 0, why: 'A weight is the change in prediction per unit of that feature, others held fixed.' },
        { q: 'Why put the scaler inside the pipeline?', options: ['It runs faster', 'So it is fitted on training data only, with no test leakage', 'sklearn requires it', 'To add features'], answer: 1, why: 'The pipeline fits every step on the training rows it receives.' },
      ],
    },
    // ---------------- Lecture 14 ----------------
    { type: 'divider', n: 14, icon: 'LuShrink', topics: ['Underfitting and overfitting', 'Learning curves', 'Ridge (L2)', 'Lasso (L1) and choosing alpha'] },
    {
      type: 'compare', title: 'Underfitting vs overfitting',
      cols: [
        { head: 'Underfitting (high bias)', icon: 'LuMinus', tone: 'sky', items: ['Too simple for the pattern', 'Training error high', 'Validation error high, close to training', 'Fix: more features, higher degree'] },
        { head: 'Overfitting (high variance)', icon: 'LuSpline', tone: 'bad', items: ['Memorises noise in training data', 'Training error very low', 'Validation error much higher', 'Fix: more data, fewer features, regularise'] },
      ],
      verdict: 'The goal is the lowest validation error, not the lowest training error.',
    },
    {
      type: 'diagram', title: 'Error as model complexity grows (illustrative)',
      visual: { kind: 'chart', type: 'line', data: [
        { name: 'training error', labels: ['1', '2', '3', '4', '5', '6', '8', '10'], values: [52, 38, 30, 26, 22, 18, 12, 7] },
        { name: 'validation error', labels: ['1', '2', '3', '4', '5', '6', '8', '10'], values: [55, 41, 34, 33, 36, 42, 55, 70] },
      ], yTitle: 'RMSE (₹ hundred)' },
      side: { head: 'Reading the curve', items: ['x-axis: polynomial degree.', 'Training error keeps falling.', 'Validation error falls, then rises.', 'Best degree here: about 3 or 4.'] },
    },
    {
      type: 'keyidea', icon: 'LuShrink', title: 'Regularisation: pay a price for big weights',
      statement: 'Ridge and lasso add a penalty to the cost: error + α × (size of the weights). Large weights must earn their place by cutting the error a lot.',
      sub: 'α = 0 is plain linear regression. Larger α means simpler, smoother models.',
    },
    {
      type: 'compare', title: 'Ridge vs lasso',
      cols: [
        { head: 'Ridge (L2)', icon: 'LuCircle', tone: 'acc', items: ['Penalty: α × Σ w²', 'Shrinks all weights towards 0', 'Rarely makes any exactly 0', 'Good when many features each help a little'] },
        { head: 'Lasso (L1)', icon: 'LuScissors', tone: 'sky', items: ['Penalty: α × Σ |w|', 'Pushes weak weights to exactly 0', 'Selects features for you', 'Good when only a few features matter'] },
      ],
      verdict: 'Always scale features before ridge or lasso, or the penalty hits large-unit features unfairly.',
    },
    {
      type: 'code', title: 'Choosing alpha with cross-validation', lang: 'python', file: 'regularise.py',
      code: `from sklearn.linear_model import RidgeCV, LassoCV

alphas = [0.01, 0.1, 1, 10, 100]
ridge = make_pipeline(PolynomialFeatures(2, include_bias=False),
                      StandardScaler(), RidgeCV(alphas=alphas, cv=5))
lasso = make_pipeline(PolynomialFeatures(2, include_bias=False),
                      StandardScaler(), LassoCV(alphas=alphas, cv=5))

for name, m in [("ridge", ridge), ("lasso", lasso)]:
    m.fit(X_train[num], y_train)
    mae = mean_absolute_error(y_test, m.predict(X_test[num]))
    print(name, m[-1].alpha_, round(mae))

print((lasso[-1].coef_ == 0).sum(), "features dropped by lasso")`,
      codeW: 8.6,
      points: ['cv=5: each alpha is scored on 5 folds of training data.', 'The test set is still untouched until the end.', 'alpha_ holds the winner.', 'Lasso tells you which features it dropped.'],
    },
    {
      type: 'diagram', title: 'K-fold cross-validation',
      visual: { kind: 'grid', rows: [['val', 'train', 'train', 'train', 'train'], ['train', 'val', 'train', 'train', 'train'], ['train', 'train', 'val', 'train', 'train'], ['train', 'train', 'train', 'val', 'train'], ['train', 'train', 'train', 'train', 'val']], hot: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]], rowHead: ['Fold 1', 'Fold 2', 'Fold 3', 'Fold 4', 'Fold 5'], caption: 'Every training row is used for validation exactly once.' },
      side: { head: 'Why use it', items: ['One split can be lucky or unlucky.', 'Five scores give an average and a spread.', 'Use it to choose alpha, degree, features.', 'Report the final score on the test set once.'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Training RMSE 300, validation RMSE 2,400. The model is most likely:', options: ['Underfitting', 'Overfitting', 'Perfect', 'Unscaled'], answer: 1, why: 'A large gap between training and validation error is overfitting.' },
        { q: 'You want the model to drop useless features automatically. Choose:', options: ['Ridge', 'Lasso', 'Plain linear regression', 'Polynomial degree 5'], answer: 1, why: 'The L1 penalty pushes weak weights to exactly zero.' },
      ],
    },
    // ---------------- Lecture 15 ----------------
    { type: 'divider', n: 15, icon: 'LuRuler', topics: ['MAE', 'RMSE', 'R²', 'Mini-project 1'] },
    {
      type: 'table', title: 'Five predictions, scored by hand',
      head: ['Flat', 'Actual rent (₹k)', 'Predicted (₹k)', 'Error', 'Error²'],
      widths: [0.12, 0.24, 0.24, 0.18, 0.22],
      rows: [
        ['A', '20', '22', '+2', '4'],
        ['B', '25', '24', '−1', '1'],
        ['C', '30', '33', '+3', '9'],
        ['D', '35', '33', '−2', '4'],
        ['E', '40', '38', '−2', '4'],
      ],
      note: 'MAE = (2+1+3+2+2) / 5 = 2.0 · RMSE = √(22 / 5) ≈ 2.10 · R² = 1 − 22 / 250 = 0.912 (mean = 30, total squares = 250).',
    },
    {
      type: 'cards', title: 'Which metric, and what it tells you',
      cards: [
        { icon: 'LuRuler', head: 'MAE', text: 'Average miss in rupees. Easy to explain; treats all errors equally.' },
        { icon: 'LuTriangleAlert', head: 'RMSE', text: 'Punishes big misses more. Same units; always ≥ MAE.', tone: 'warn' },
        { icon: 'LuPercent', head: 'R²', text: 'Share of variation explained. 1 is perfect; 0 = as good as the mean.', tone: 'sky' },
        { icon: 'LuScale', head: 'Baseline first', text: 'Every metric means more next to the baseline’s score.', tone: 'good' },
      ],
    },
    {
      type: 'code', title: 'All three in scikit-learn', lang: 'python', file: 'metrics.py',
      code: `from sklearn.metrics import (mean_absolute_error,
    root_mean_squared_error, r2_score)

y_true = [20, 25, 30, 35, 40]
y_pred = [22, 24, 33, 33, 38]

print(mean_absolute_error(y_true, y_pred))      # 2.0
print(root_mean_squared_error(y_true, y_pred))  # 2.098
print(r2_score(y_true, y_pred))                 # 0.912`,
      codeW: 8.6,
      points: ['Matches the hand calculation.', 'root_mean_squared_error: scikit-learn 1.4 and later.', 'R² can be negative: worse than predicting the mean.', 'Report MAE or RMSE with R², not R² alone.'],
    },
    {
      type: 'mistakes', title: 'Metric mistakes we see most',
      items: [
        { bad: 'Reporting training error as the result.', fix: 'Report the test score, once, at the end.' },
        { bad: 'R² = 0.9, so the model is good.', fix: 'Check the error in rupees too; compare with the baseline.' },
        { bad: 'Comparing RMSE across different targets.', fix: 'Only compare models on the same target and test set.' },
        { bad: 'Tuning alpha on the test set.', fix: 'Tune with cross-validation on training data.' },
      ],
    },
    {
      type: 'steps', title: 'Mini-project 1: the plan',
      steps: [
        { icon: 'LuDatabase', head: 'Data and baseline', text: 'Your dataset, a clean split, DummyRegressor score.' },
        { icon: 'LuLayers', head: 'Models', text: 'Linear, polynomial, ridge, lasso in pipelines.' },
        { icon: 'LuChartColumn', head: 'Compare', text: 'Cross-validated MAE and RMSE for each; pick one.' },
        { icon: 'LuFileText', head: 'Report', text: 'Test score once, top features, one honest limitation.' },
      ],
    },
    {
      type: 'lab', title: 'Mini-project 1: regression', ref: 'L15 practice', time: '75 min',
      goal: 'A regression model on your own data that clearly beats the baseline, with an honest one-page report.',
      steps: [
        'Split once; score the mean baseline on the test set and write it down.',
        'Build four pipelines: linear, polynomial (degree 2), ridge and lasso with CV.',
        'Compare cross-validated MAE; choose the best; then score it on the test set once.',
        'Write a one-page report: metrics table, three key features, one limitation.',
      ],
      deliver: 'Mini-project 1: notebook plus a one-page report, pushed to the repo.',
      visual: { kind: 'terminal', title: 'results.md', lines: ['model       CV MAE   test MAE', 'baseline    4,100    4,120', 'linear      1,950', 'poly-2      1,710', 'ridge-2     1,640    1,690', '(illustrative numbers)'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Actual [10, 20], predicted [12, 16]. What is the MAE?', options: ['2', '3', '6', '10'], answer: 1, why: '(|−2| + |4|) / 2 = 3.' },
        { q: 'R² of −0.2 on the test set means:', options: ['A great model', 'Worse than always predicting the mean', 'A bug in sklearn', '20% accuracy'], answer: 1, why: 'Below 0, the model explains less than the simple average.' },
      ],
    },
  ],
  recap: [
    'Multiple regression learns one weight per feature; read each with the others held fixed.',
    'Pipelines keep scaling, encoding and polynomial features free of test leakage.',
    'Overfitting shows as a gap: low training error, high validation error.',
    'Ridge shrinks every weight; lasso drops weak features; choose alpha with cross-validation.',
    'MAE is the average miss, RMSE punishes big misses, R² compares with the mean.',
  ],
  practice: [
    { level: 'Warm-up', items: ['MAE, RMSE, R² by hand for 4 rows.', 'Read 3 coefficients aloud.'] },
    { level: 'Core', items: ['Ridge and lasso with RidgeCV, LassoCV.', 'Mini-project 1.'] },
    { level: 'Stretch', items: ['Plot a learning curve.', 'ElasticNet: mix L1 and L2.'] },
  ],
  next: {
    cards: [
      { icon: 'LuSplit', k: 'Next week', t: 'Classification: logistic regression, confusion matrix, precision, recall, F1, ROC-AUC.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Mini-project 1 submitted: model, metrics table and one-page report.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Find a yes/no column in a dataset you like: churn, spam, pass or fail.' },
    ],
  },
};
