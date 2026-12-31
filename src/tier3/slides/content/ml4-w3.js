// Machine Learning, week 3: Linear regression. Sessions 8–10.
module.exports = {
  weekTitle: 'Linear regression',
  outcomes: [
    { icon: 'LuTrendingUp', t: 'Explain the best-fit line, the hypothesis, and the difference between a loss function and a cost function.' },
    { icon: 'LuCalculator', t: 'Fit a line by least squares by hand and with the normal equation, and check it against scikit-learn.' },
    { icon: 'LuListChecks', t: 'State the four assumptions of linear regression and check them with residual plots.' },
    { icon: 'LuGauge', t: 'Compute MAE, MSE, RMSE and R², and say when each one misleads.' },
    { icon: 'LuTrendingDown', t: 'Describe gradient descent: the cost surface, the update rule and the effect of the learning rate.' },
  ],
  roadmap: [
    { icon: 'LuSearch', k: 'Week 2', t: 'EDA and preprocessing', s: 'Explore data, fix quality problems, build a leak-free pipeline.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Linear regression', s: 'Least squares, assumptions, metrics, gradient descent and lab 4.' },
    { icon: 'LuTrendingDown', k: 'Week 4', t: 'Gradient descent', s: 'SGD, multiple and polynomial regression, bias and variance.' },
    { icon: 'LuShield', k: 'Week 5', t: 'Regularisation', s: 'Ridge, lasso and elastic net.' },
  ],
  body: [
    // ---------------- Session 8 ----------------
    { type: 'divider', n: 8, icon: 'LuTrendingUp', topics: ['The best-fit line and the hypothesis', 'Loss function vs cost function', 'Least squares and the normal equation', 'Four assumptions of linear regression'] },
    {
      type: 'concept', title: 'Linear regression draws the line that fits best',
      lead: 'We predict a number y from an input x with a straight line, and choose the line that makes the prediction errors smallest.',
      bullets: [
        'Hypothesis: ŷ = θ₀ + θ₁x (intercept and slope).',
        'Residual for one point: y − ŷ, the vertical gap to the line.',
        '“Best” means the smallest sum of squared residuals.',
        'Here: ad spend (₹ lakh) predicting sales (₹ lakh).',
      ],
      visual: { kind: 'chart', type: 'scatter', title: 'Sales vs ad spend', xTitle: 'ad spend', yTitle: 'sales', legend: true, data: [
        { name: 'x', values: [1, 2, 3, 4, 5] },
        { name: 'Actual', values: [3, 5, 4, 7, 8] },
        { name: 'Line ŷ = 1.8 + 1.2x', values: [3.0, 4.2, 5.4, 6.6, 7.8] },
      ] },
    },
    {
      type: 'compare', title: 'Loss function and cost function', vs: false,
      cols: [
        { head: 'Loss: one example', icon: 'LuCrosshair', tone: 'sky', items: ['Error for a single data point', 'Squared loss: (yᵢ − ŷᵢ)²', 'Tells you how wrong one prediction is', 'Big errors count much more than small ones'] },
        { head: 'Cost: the whole dataset', icon: 'LuSigma', tone: 'acc', items: ['Average loss over all n examples', 'J(θ) = (1/2n) Σ (yᵢ − ŷᵢ)²', 'The single number training minimises', 'The ½ only makes the derivative tidier'] },
      ],
      verdict: 'Training means searching for the θ₀ and θ₁ that give the lowest cost J.',
    },
    {
      type: 'stat', title: 'Least squares by hand: five points',
      lead: 'x = 1, 2, 3, 4, 5 and y = 3, 5, 4, 7, 8. Mean of x is 3, mean of y is 5.4.',
      stats: [
        { value: '12', label: 'Σ(x − x̄)(y − ȳ): how x and y move together.' },
        { value: '10', label: 'Σ(x − x̄)²: the spread of x.' },
        { value: '1.2', label: 'Slope θ₁ = 12 / 10.' },
        { value: '1.8', label: 'Intercept θ₀ = 5.4 − 1.2 × 3.' },
      ],
      note: 'The line always passes through the point of means (x̄, ȳ) = (3, 5.4).',
    },
    {
      type: 'code', title: 'The normal equation and scikit-learn agree', lang: 'py', file: 'fit_line.ipynb',
      code: `import numpy as np
from sklearn.linear_model import LinearRegression

x = np.array([1, 2, 3, 4, 5], dtype=float)
y = np.array([3, 5, 4, 7, 8], dtype=float)

X = np.c_[np.ones_like(x), x]          # add a column of 1s
theta = np.linalg.solve(X.T @ X, X.T @ y)
print(theta)                           # [1.8 1.2]

model = LinearRegression().fit(x.reshape(-1, 1), y)
print(model.intercept_, model.coef_)   # 1.8 [1.2]`,
      points: ['Normal equation: θ = (XᵀX)⁻¹Xᵀy, solved in one step.', 'solve() is more stable than computing the inverse.', 'It costs about O(d³) for d features: fine for tens of features, slow for thousands.'],
    },
    {
      type: 'table', title: 'Four assumptions, and how to check them',
      head: ['Assumption', 'Meaning', 'Check'],
      widths: [0.22, 0.42, 0.36],
      rows: [
        ['Linearity', 'y changes in a straight-line way with x', 'Scatter plot; residuals show no curve'],
        ['Independence', 'Errors do not depend on each other', 'Know how data was collected; Durbin–Watson for time series'],
        ['Homoscedasticity', 'Errors have the same spread everywhere', 'Residual plot has no funnel shape'],
        ['Normal residuals', 'Errors follow a bell curve', 'Histogram or Q–Q plot of residuals'],
      ],
      note: 'Broken assumptions make the coefficients and their confidence intervals untrustworthy, even when predictions look fine.',
    },
    { type: 'quiz', questions: [
      { q: 'A fitted line is ŷ = 1.8 + 1.2x. What does it predict for x = 6?', options: ['7.2', '9.0', '8.4', '10.2'], answer: 1, why: '1.8 + 1.2 × 6 = 9.0.' },
      { q: 'What is the difference between a loss function and a cost function?', options: ['They are the same', 'Loss is for one example; cost averages over the dataset', 'Cost is for one example; loss is for the dataset', 'Loss is only for classification'], answer: 1, why: 'The cost J averages the loss over all training examples.' },
    ] },

    // ---------------- Session 9 ----------------
    { type: 'divider', n: 9, icon: 'LuGauge', topics: ['MAE, MSE, RMSE and R²', 'When each metric misleads', 'Residual analysis', 'Gradient descent and the learning rate'] },
    {
      type: 'table', title: 'Four regression metrics',
      head: ['Metric', 'Formula', 'Read it as', 'Watch out'],
      widths: [0.12, 0.26, 0.3, 0.32],
      rows: [
        ['MAE', 'mean |y − ŷ|', 'Typical error, in the units of y', 'Treats one huge miss like several small ones'],
        ['MSE', 'mean (y − ŷ)²', 'Penalises large errors heavily', 'Units are squared: hard to explain'],
        ['RMSE', '√MSE', 'Error size in the units of y', 'Pulled up a lot by a few outliers'],
        ['R²', '1 − SSE / SST', 'Share of the variation explained', 'Rises with every feature added, even useless ones'],
      ],
      note: 'Report RMSE or MAE in real units for stakeholders, and R² to compare models on the same data.',
    },
    {
      type: 'stat', title: 'The metrics for our five points',
      lead: 'Residuals are 0, 0.8, −1.4, 0.4 and 0.2. SSE = 2.8 and SST = 17.2.',
      stats: [
        { value: '0.56', label: 'MAE: (0 + 0.8 + 1.4 + 0.4 + 0.2) / 5' },
        { value: '0.56', label: 'MSE: 2.8 / 5' },
        { value: '0.75', label: 'RMSE: √0.56, in ₹ lakh' },
        { value: '0.84', label: 'R²: 1 − 2.8 / 17.2' },
      ],
      note: 'MAE and MSE happen to match here. With one large residual, MSE and RMSE would jump while MAE moves much less.',
    },
    {
      type: 'diagram', title: 'Residual plots tell you what the metrics hide',
      visual: { kind: 'split', titles: ['Random band around 0: good', 'Funnel: spread grows with ŷ'], tones: ['good', 'bad'], items: [
        { kind: 'chart', type: 'scatter', xTitle: 'predicted', yTitle: 'residual', data: [
          { name: 'x', values: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
          { name: 'r', values: [0.4, -0.6, 0.2, 0.7, -0.3, -0.8, 0.5, -0.2, 0.6, -0.5, 0.3, -0.4] },
        ] },
        { kind: 'chart', type: 'scatter', xTitle: 'predicted', yTitle: 'residual', data: [
          { name: 'x', values: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
          { name: 'r', values: [0.1, -0.2, 0.4, -0.5, 0.8, -0.9, 1.3, -1.4, 1.9, -2.1, 2.6, -2.8] },
        ] },
      ] },
      caption: 'A curve in the residuals means the relationship is not linear; a funnel means unequal error spread. Try a log of y or extra features.',
    },
    {
      type: 'concept', title: 'Gradient descent: walk downhill on the cost',
      lead: 'Instead of solving the equation, start anywhere and repeatedly step in the direction that lowers the cost fastest.',
      bullets: [
        'Gradient: the slope of J at the current θ.',
        'Update: θ ← θ − α · ∂J/∂θ, for every parameter at once.',
        'α is the learning rate: the size of each step.',
        'Stop when the cost stops falling.',
      ],
      visual: { kind: 'chart', type: 'line', title: 'Cost J(θ) for one parameter', xTitle: 'θ', yTitle: 'J', data: [
        { name: 'J', labels: ['0', '1', '2', '3', '4', '5', '6'], values: [10, 5, 2, 1, 2, 5, 10] },
      ] },
    },
    {
      type: 'code', title: 'Batch gradient descent in NumPy', lang: 'py', file: 'gd.ipynb',
      code: `def gradient_descent(X, y, alpha=0.05, epochs=1000):
    n, d = X.shape
    theta = np.zeros(d)
    history = []
    for _ in range(epochs):
        error = X @ theta - y        # predicted - actual
        grad = (X.T @ error) / n     # dJ/dtheta
        theta -= alpha * grad
        history.append((error ** 2).mean() / 2)
    return theta, history

theta, hist = gradient_descent(X, y)
print(theta.round(3))            # [1.8 1.2]`,
      points: ['Each step uses every example: that is “batch” gradient descent.', 'Plot `history` to see the cost fall and flatten.', 'Same answer as the normal equation, reached step by step.'],
    },
    {
      type: 'cards', title: 'Choosing the learning rate',
      cards: [
        { icon: 'LuTurtle', head: 'Too small', text: 'Tiny steps: the cost falls, but it takes thousands of extra epochs.', tone: 'sky' },
        { icon: 'LuTarget', head: 'About right', text: 'The cost drops fast at first, then levels off at the minimum.', tone: 'good' },
        { icon: 'LuZap', head: 'Too large', text: 'Steps overshoot the valley; the cost jumps around or grows to infinity.', tone: 'bad' },
        { icon: 'LuRuler', head: 'Scale first', text: 'Features on very different scales make the valley narrow. Standardise them.', tone: 'warn' },
      ],
    },
    {
      type: 'mistakes', title: 'Regression mistakes',
      items: [
        { bad: 'Reporting only R² = 0.95 and calling the model good.', fix: 'Also give RMSE in real units and look at the residual plot.' },
        { bad: 'Computing metrics on the training data.', fix: 'Score on a held-out test set; training scores are always too optimistic.' },
        { bad: 'Running gradient descent on unscaled features and blaming α.', fix: 'Standardise features first, then tune the learning rate.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'One prediction is off by 50 units; the rest are close. Which metric rises most?', options: ['MAE', 'RMSE', 'Both equally', 'Neither'], answer: 1, why: 'Squaring makes one large error dominate RMSE.' },
      { q: 'The cost grows with every epoch of gradient descent. What is the likely cause?', options: ['Too few epochs', 'Learning rate too large', 'Too much data', 'The normal equation was used'], answer: 1, why: 'Steps overshoot the minimum and diverge.' },
    ] },

    // ---------------- Session 10 ----------------
    { type: 'divider', n: 10, icon: 'LuFlaskConical', topics: ['Lab 4 case study', 'Simple and multiple regression', 'Metrics on a test set', 'Residual analysis and assumption checks'] },
    {
      type: 'steps', title: 'A regression study in five steps', tint: true,
      steps: [
        { head: 'Question', text: 'What number are we predicting, and for whom? Pick the error that matters.' },
        { head: 'Explore', text: 'Scatter plots against the target; look for curves, outliers and leaks.' },
        { head: 'Split and fit', text: 'Train/test split first, then fit simple and multiple models.' },
        { head: 'Evaluate', text: 'MAE, RMSE and R² on the test set; compare with a mean-only baseline.' },
        { head: 'Diagnose', text: 'Residual plots and assumption checks; write what you would try next.' },
      ],
    },
    {
      type: 'lab', title: 'Lab 4: simple and multiple linear regression', ref: 'Lab 4', time: '2 hours',
      goal: 'Predict house prices from size and other features, and judge the model honestly.',
      steps: [
        'Explore the data; scatter price against each numeric feature and note the shapes.',
        'Fit a simple model on area only; report the line, MAE, RMSE and R² on the test set.',
        'Fit a multiple model on four features; compare it with the simple model and a baseline.',
        'Plot residuals; check the four assumptions and write two improvements.',
      ],
      deliver: 'Notebook for lab 4 pushed to GitHub; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Test-set results', lines: ['model          MAE    RMSE   R2', 'mean baseline  21.4   27.9   0.00', 'area only      12.8   17.1   0.62', '4 features      9.6   12.9   0.79', '', '# price in lakh'] },
    },
    {
      type: 'code', title: 'Lab 4 starter: fit and score', lang: 'py', file: 'lab4.ipynb',
      code: `from sklearn.model_selection import train_test_split
from sklearn.metrics import (mean_absolute_error,
                             mean_squared_error, r2_score)

feats = ["area", "bedrooms", "age", "dist_metro"]
X_tr, X_te, y_tr, y_te = train_test_split(
    df[feats], df["price"], test_size=0.2, random_state=42)

model = LinearRegression().fit(X_tr, y_tr)
pred = model.predict(X_te)

print("MAE ", mean_absolute_error(y_te, pred))
print("RMSE", mean_squared_error(y_te, pred) ** 0.5)
print("R2  ", r2_score(y_te, pred))
print(dict(zip(feats, model.coef_.round(2))))`,
      points: ['Fix random_state so your numbers can be reproduced.', 'Each coefficient: change in price for one unit of that feature, others held fixed.', 'Coefficients are only comparable if features are on the same scale.'],
    },
    {
      type: 'code', title: 'Checking residuals', lang: 'py', file: 'lab4.ipynb',
      code: `import matplotlib.pyplot as plt
from scipy import stats

resid = y_te - pred

fig, ax = plt.subplots(1, 3, figsize=(13, 4))
ax[0].scatter(pred, resid, alpha=0.6)
ax[0].axhline(0, color="grey")
ax[0].set(title="Residuals vs predicted")
ax[1].hist(resid, bins=30)
ax[1].set(title="Residual histogram")
stats.probplot(resid, plot=ax[2])
plt.tight_layout()`,
      points: ['Left: look for curves and funnels.', 'Middle and right: roughly bell-shaped and on the Q–Q line means near-normal errors.', 'Write one sentence under each plot saying what it shows.'],
    },
  ],
  recap: [
    'Linear regression fits ŷ = θ₀ + θ₁x by minimising the sum of squared residuals.',
    'Loss is the error for one example; cost J averages it over the dataset.',
    'The normal equation solves it in one step; gradient descent reaches the same answer step by step.',
    'MAE and RMSE are in real units, R² is the share explained; RMSE is most sensitive to outliers.',
    'Residual plots check linearity and equal spread; a funnel or curve means the model needs work.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Fit a line by hand to x = 2, 4, 6, 8 and y = 5, 9, 12, 16.', 'Compute MAE, RMSE and R² for five predictions on paper.'] },
    { level: 'Core', items: ['Run gradient descent with α = 0.001, 0.05 and 0.5; plot the three cost curves.', 'Add an outlier to the lab data and see which metric moves most.'] },
    { level: 'Stretch', items: ['Derive the normal equation from ∂J/∂θ = 0.', 'Compare the speed of the normal equation and gradient descent as features grow to 2,000.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTrendingDown', k: 'Next week', t: 'Stochastic and mini-batch gradient descent, multiple regression in matrix form, polynomial regression, bias and variance.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 4 notebook signed off; lab 5 builds gradient descent from scratch.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Revise matrix multiplication and the transpose; try X.T @ X on a small array.' },
    ],
  },
};
