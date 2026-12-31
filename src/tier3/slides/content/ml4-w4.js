// Machine Learning, week 4: Gradient descent and model complexity. Sessions 11–13.
module.exports = {
  weekTitle: 'Gradient descent and model complexity',
  outcomes: [
    { icon: 'LuTrendingDown', t: 'Compare batch, stochastic and mini-batch gradient descent, and pick a learning-rate schedule.' },
    { icon: 'LuRuler', t: 'Explain why features must be scaled before gradient descent, and scale them without leakage.' },
    { icon: 'LuGrid3X3', t: 'Write multiple linear regression in matrix form and interpret each coefficient.' },
    { icon: 'LuSpline', t: 'Fit polynomial regression, and detect collinearity with the variance inflation factor (VIF).' },
    { icon: 'LuScale', t: 'Diagnose underfitting and overfitting with the bias–variance trade-off and learning curves.' },
  ],
  roadmap: [
    { icon: 'LuTrendingUp', k: 'Week 3', t: 'Linear regression', s: 'Least squares, assumptions, metrics and gradient descent.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Gradient descent and model complexity', s: 'SGD, multiple and polynomial regression, bias and variance, lab 5.' },
    { icon: 'LuShield', k: 'Week 5', t: 'Regularisation', s: 'Ridge, lasso and elastic net; logistic regression begins.' },
    { icon: 'LuTarget', k: 'Weeks 5–6', t: 'Classification', s: 'Logistic regression, the sigmoid and decision boundaries.' },
  ],
  body: [
    // ---------------- Session 11 ----------------
    { type: 'divider', n: 11, icon: 'LuTrendingDown', topics: ['Batch, stochastic and mini-batch', 'Convergence and learning-rate schedules', 'Feature scaling for gradient descent', 'Multiple regression in matrix form'] },
    {
      type: 'table', title: 'Three ways to compute the gradient',
      head: ['', 'Batch', 'Stochastic (SGD)', 'Mini-batch'],
      widths: [0.22, 0.26, 0.26, 0.26],
      rows: [
        ['Rows per update', 'All m', '1', 'b, often 32–256'],
        ['Updates per epoch', '1', 'm', 'm / b'],
        ['Path to the minimum', 'Smooth', 'Very noisy', 'Slightly noisy'],
        ['Memory', 'Whole dataset', 'One row', 'One batch'],
        ['Good for', 'Small data', 'Streaming data', 'Almost everything, incl. deep learning'],
      ],
      note: 'An epoch is one full pass over the training data.',
    },
    {
      type: 'code', title: 'Mini-batch gradient descent in NumPy', lang: 'py', file: 'minibatch.ipynb',
      code: `def minibatch_gd(X, y, alpha=0.05, epochs=50, b=32,
                 seed=0):
    rng = np.random.default_rng(seed)
    m, n = X.shape
    w, bias = np.zeros(n), 0.0
    history = []
    for epoch in range(epochs):
        idx = rng.permutation(m)          # shuffle each epoch
        for start in range(0, m, b):
            batch = idx[start:start + b]
            Xb, yb = X[batch], y[batch]
            err = Xb @ w + bias - yb
            w    -= alpha * (Xb.T @ err) / len(batch)
            bias -= alpha * err.mean()
        history.append(np.mean((X @ w + bias - y) ** 2))
    return w, bias, history`,
      codeW: 8.2,
      points: ['b = m gives batch GD; b = 1 gives SGD.', 'Shuffle every epoch so batches differ.', 'Record the full cost once per epoch to plot convergence.'],
    },
    {
      type: 'diagram', title: 'Cost against iterations for three learning rates',
      visual: { kind: 'chart', type: 'line', title: 'Training cost J', xTitle: 'iteration', yTitle: 'J', legend: true, data: [
        { name: 'α = 0.001 (too small)', labels: ['0', '20', '40', '60', '80', '100'], values: [10, 9.1, 8.3, 7.6, 7.0, 6.4] },
        { name: 'α = 0.05 (good)', labels: ['0', '20', '40', '60', '80', '100'], values: [10, 3.2, 1.4, 1.05, 1.0, 1.0] },
        { name: 'α = 0.9 (too large)', labels: ['0', '20', '40', '60', '80', '100'], values: [10, 12, 15, 19, 24, 30] },
      ] },
      side: { head: 'Reading the curves', items: ['Too small: still falling after 100 steps.', 'Good: falls fast, then flattens at the minimum.', 'Too large: rises; the steps overshoot and diverge.', 'If J ever goes up with batch GD, lower α.'] },
    },
    {
      type: 'cards', title: 'Learning-rate schedules',
      cards: [
        { icon: 'LuMinus', head: 'Constant', text: 'One α throughout. Simple; SGD keeps bouncing near the minimum.' },
        { icon: 'LuStepForward', head: 'Step decay', text: 'Halve α every k epochs: big steps early, fine steps late.', tone: 'sky' },
        { icon: 'LuTrendingDown', head: 'Inverse scaling', text: 'α_t = α₀ / (1 + t / T). Used by scikit-learn’s SGDRegressor (invscaling).', tone: 'good' },
        { icon: 'LuCircleStop', head: 'Early stopping', text: 'Stop when the validation error stops improving for a few epochs.', tone: 'warn' },
      ],
    },
    {
      type: 'diagram', title: 'Why scaling matters for gradient descent',
      visual: { kind: 'split', titles: ['Unscaled: area 500–3000, rooms 1–5', 'Standardised: both mean 0, std 1'], tones: ['bad', 'good'], items: [
        { kind: 'chart', type: 'line', xTitle: 'iteration', yTitle: 'J', data: [
          { name: 'J', labels: ['0', '200', '400', '600', '800', '1000'], values: [10, 7.5, 5.9, 4.8, 4.0, 3.4] },
        ] },
        { kind: 'chart', type: 'line', xTitle: 'iteration', yTitle: 'J', data: [
          { name: 'J', labels: ['0', '200', '400', '600', '800', '1000'], values: [10, 1.6, 1.0, 1.0, 1.0, 1.0] },
        ] },
      ] },
      caption: 'With one feature in thousands and another in units, the cost surface is a long narrow valley: GD zig-zags. Scaling makes it round, so one α suits every weight.',
    },
    {
      type: 'diagram', title: 'Multiple regression in matrix form',
      visual: { kind: 'grid', colHead: ['x₀ = 1', 'area', 'rooms', 'age'], rowHead: ['House 1', 'House 2', 'House 3', '⋮'], rows: [
        ['1', '1200', '3', '10'],
        ['1', '850', '2', '25'],
        ['1', '2100', '4', '3'],
        ['⋮', '⋮', '⋮', '⋮'],
      ], hot: [[0, 0], [1, 0], [2, 0]], caption: 'X is m × (n + 1); the column of 1s carries the intercept θ₀.' },
      side: { head: 'The equations', items: ['Prediction: ŷ = Xθ', 'Cost: J(θ) = (1 / 2m) ‖Xθ − y‖²', 'Gradient: (1 / m) Xᵀ(Xθ − y)', 'Normal equation: θ = (XᵀX)⁻¹Xᵀy'] },
    },
    {
      type: 'code', title: 'Fitting and interpreting coefficients', lang: 'py', file: 'multiple.ipynb',
      code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression

model = make_pipeline(StandardScaler(), LinearRegression())
model.fit(X_train, y_train)

coef = model[-1].coef_
for name, c in zip(X_train.columns, coef):
    print(f"{name:>6}: {c:8.2f}")
#   area:    41.30   (lakh per +1 std of area)
#  rooms:     3.10
#    age:    -6.75

print(model.score(X_test, y_test))    # R² on test data`,
      points: ['Each coefficient is the change in y for +1 in that feature, others held fixed.', 'After scaling, coefficients are comparable in size.', 'The scaler is fitted on training data only, inside the pipeline.'],
    },
    { type: 'quiz', questions: [
      { q: 'With 10,000 rows and batch size 100, how many updates happen in one epoch?', options: ['1', '100', '10,000', '1,000,000'], answer: 1, why: 'm / b = 10,000 / 100 = 100 updates.' },
      { q: 'The cost rises every iteration of batch gradient descent. What should you try first?', options: ['More epochs', 'A smaller learning rate', 'More features', 'A larger learning rate'], answer: 1, why: 'Rising cost means the steps overshoot the minimum.' },
    ] },

    // ---------------- Session 12 ----------------
    { type: 'divider', n: 12, icon: 'LuFlaskConical', topics: ['Lab 5 goals and data', 'Batch, stochastic and mini-batch from scratch', 'Comparing convergence', 'Checking against scikit-learn'] },
    {
      type: 'steps', title: 'Lab 5 plan: gradient descent from scratch',
      steps: [
        { head: 'Prepare', text: 'Load the housing data, split train and test, standardise with training statistics.' },
        { head: 'Implement', text: 'One function with a batch_size argument covers batch, SGD and mini-batch.' },
        { head: 'Compare', text: 'Plot cost per epoch for the three variants on one chart; record time to converge.' },
        { head: 'Verify', text: 'Compare your weights and test R² with LinearRegression and SGDRegressor.' },
      ],
    },
    {
      type: 'code', title: 'Checking your answer against scikit-learn', lang: 'py', file: 'lab5.ipynb',
      code: `from sklearn.linear_model import LinearRegression, SGDRegressor

w_bgd, b_bgd, h_bgd = minibatch_gd(Xs, y, b=len(y))
w_sgd, b_sgd, h_sgd = minibatch_gd(Xs, y, b=1, alpha=0.01)
w_mb,  b_mb,  h_mb  = minibatch_gd(Xs, y, b=32)

ref = LinearRegression().fit(Xs, y)
print(np.round(w_bgd, 3))        # should match ...
print(np.round(ref.coef_, 3))    # ... these

sgd = SGDRegressor(learning_rate="invscaling", eta0=0.01,
                   max_iter=50, random_state=0).fit(Xs, y)

for name, h in [("batch", h_bgd), ("sgd", h_sgd), ("mini", h_mb)]:
    plt.plot(h, label=name)
plt.yscale("log"); plt.xlabel("epoch"); plt.legend()`,
      codeW: 8.4,
      points: ['Batch GD should reach the normal-equation answer to 3 decimals.', 'SGD needs a smaller α because each step uses one noisy row.', 'A log scale shows the late part of the curves clearly.'],
    },
    {
      type: 'diagram', title: 'What a typical result looks like',
      visual: { kind: 'chart', type: 'line', title: 'Cost per epoch (log scale in the notebook)', xTitle: 'epoch', yTitle: 'J', legend: true, data: [
        { name: 'Batch', labels: ['1', '5', '10', '20', '30', '50'], values: [8.0, 5.1, 3.2, 1.6, 1.15, 1.0] },
        { name: 'Mini-batch (32)', labels: ['1', '5', '10', '20', '30', '50'], values: [2.4, 1.1, 1.02, 1.0, 1.0, 1.0] },
        { name: 'SGD', labels: ['1', '5', '10', '20', '30', '50'], values: [1.9, 1.3, 1.2, 1.15, 1.12, 1.1] },
      ] },
      side: { head: 'What to write up', items: ['Mini-batch reaches the minimum in the fewest epochs.', 'SGD drops fastest at first, then hovers above the minimum.', 'Batch is smooth but slow per epoch on large data.', 'Report the epochs and seconds each variant needed.'] },
    },
    {
      type: 'mistakes', title: 'Lab 5 mistakes',
      items: [
        { bad: 'Running gradient descent on unscaled features and blaming the code.', fix: 'Standardise first; then one α works for every weight.' },
        { bad: 'Not shuffling, so every mini-batch holds similar rows.', fix: 'Shuffle the indices at the start of every epoch.' },
        { bad: 'Comparing variants with different random splits.', fix: 'Fix the split and the seed so only the method changes.' },
      ],
    },
    {
      type: 'lab', title: 'Lab 5: gradient descent from scratch', ref: 'Lab 5', time: '2 hours',
      goal: 'Implement batch, stochastic and mini-batch gradient descent and compare how they converge.',
      steps: [
        'Standardise the features with statistics from the training split only.',
        'Write minibatch_gd(X, y, alpha, epochs, b) and use it for b = m, b = 1 and b = 32.',
        'Plot cost against epochs for all three, and for three learning rates with mini-batch.',
        'Check the weights and test R² against LinearRegression and SGDRegressor.',
      ],
      deliver: 'Notebook for lab 5 pushed to GitHub, with plots and a short comparison; trainer sign-off.',
      visual: { kind: 'chart', type: 'bar', title: 'Epochs to reach J < 1.05 (SGD: not within 50)', data: [
        { name: 'Epochs', labels: ['Batch', 'Mini-batch', 'SGD'], values: [34, 9, 50] },
      ] },
    },

    // ---------------- Session 13 ----------------
    { type: 'divider', n: 13, icon: 'LuSpline', topics: ['Polynomial features', 'Collinearity and VIF', 'Overfitting vs underfitting', 'Bias–variance and learning curves'] },
    {
      type: 'concept', title: 'Polynomial regression is still linear regression',
      lead: 'Add powers of x as new features, then fit an ordinary linear model on them.',
      bullets: [
        'Degree 2: ŷ = θ₀ + θ₁x + θ₂x². The model is linear in θ, so least squares still works.',
        'With several features, degree 2 also adds products such as x₁x₂ (interactions).',
        'Features grow fast: 10 inputs at degree 3 give 286 columns.',
        'Scale after creating the powers: x¹⁰ can be enormous.',
      ],
      visual: { kind: 'chart', type: 'line', title: 'Fits to curved data', xTitle: 'x', yTitle: 'y', legend: true, data: [
        { name: 'Data trend', labels: ['0', '1', '2', '3', '4', '5'], values: [1, 2.2, 5.1, 9.8, 17.2, 26.0] },
        { name: 'Degree 1', labels: ['0', '1', '2', '3', '4', '5'], values: [-2.4, 2.6, 7.6, 12.6, 17.6, 22.6] },
        { name: 'Degree 2', labels: ['0', '1', '2', '3', '4', '5'], values: [1.1, 2.1, 5.0, 9.9, 17.0, 26.1] },
      ] },
    },
    {
      type: 'code', title: 'Polynomial regression with a pipeline', lang: 'py', file: 'poly.ipynb',
      code: `from sklearn.preprocessing import PolynomialFeatures

for d in [1, 3, 10]:
    model = make_pipeline(PolynomialFeatures(degree=d,
                                             include_bias=False),
                          StandardScaler(),
                          LinearRegression())
    model.fit(X_train, y_train)
    tr = mean_squared_error(y_train, model.predict(X_train))
    te = mean_squared_error(y_test, model.predict(X_test))
    print(f"degree {d:2}: train {tr:6.2f} test {te:6.2f}")

# degree  1: train  18.40 test  19.10  underfits
# degree  3: train   4.20 test   4.90  good
# degree 10: train   1.10 test  27.80  overfits`,
      points: ['The degree is a hyperparameter: choose it on validation data.', 'Training error always falls as the degree rises.', 'Test error falls, then rises again.'],
    },
    {
      type: 'table', title: 'Collinearity and the variance inflation factor',
      lead: 'When features are strongly correlated, coefficients become unstable: small data changes swing them widely.',
      head: ['Feature', 'VIF', 'Reading'],
      widths: [0.34, 0.16, 0.5],
      rows: [
        ['area (sq ft)', '12.4', 'Severe: almost a copy of area (sq m)'],
        ['area (sq m)', '12.1', 'Severe: drop one of the two'],
        ['rooms', '4.8', 'Moderate: watch it'],
        ['age', '1.3', 'Fine'],
      ],
      note: 'VIF_j = 1 / (1 − R²_j), where R²_j comes from predicting feature j from the others. Above 5 is a warning; above 10 is serious.',
    },
    {
      type: 'code', title: 'Computing VIF with statsmodels', lang: 'py', file: 'vif.ipynb',
      code: `from statsmodels.stats.outliers_influence import (
    variance_inflation_factor)
from statsmodels.tools import add_constant

Xc = add_constant(X_train)        # VIF needs a constant
vif = pd.Series(
    [variance_inflation_factor(Xc.values, i)
     for i in range(1, Xc.shape[1])],
    index=X_train.columns).sort_values(ascending=False)
print(vif.round(1))`,
      points: ['Skip index 0: that is the constant column.', 'Fixes: drop a feature, combine features, or use ridge (week 5).', 'Collinearity hurts interpretation more than prediction.'],
    },
    {
      type: 'cards', title: 'Bias and variance',
      cards: [
        { icon: 'LuArrowDownToLine', head: 'High bias', text: 'Too simple: misses the pattern. Training and test errors are both high. Underfitting.', tone: 'warn' },
        { icon: 'LuActivity', head: 'High variance', text: 'Too flexible: learns the noise. Training error low, test error high. Overfitting.', tone: 'bad' },
        { icon: 'LuTarget', head: 'The sweet spot', text: 'Complex enough for the pattern, simple enough to ignore noise.', tone: 'good' },
        { icon: 'LuSigma', head: 'The decomposition', text: 'Expected test error = bias² + variance + irreducible noise.', tone: 'sky' },
      ],
    },
    {
      type: 'diagram', title: 'Error against model complexity',
      visual: { kind: 'chart', type: 'line', title: 'MSE by polynomial degree', xTitle: 'degree', yTitle: 'MSE', legend: true, data: [
        { name: 'Training error', labels: ['1', '2', '3', '4', '6', '8', '10'], values: [18.4, 7.9, 4.2, 3.6, 2.5, 1.7, 1.1] },
        { name: 'Validation error', labels: ['1', '2', '3', '4', '6', '8', '10'], values: [19.1, 8.6, 4.9, 5.3, 8.8, 15.2, 27.8] },
      ] },
      side: { head: 'How to read it', items: ['Left side: both errors high: high bias.', 'Right side: a widening gap: high variance.', 'Pick the degree with the lowest validation error: 3 here.', 'Never pick it with the test set: keep that for the end.'] },
    },
    {
      type: 'diagram', title: 'Learning curves: does more data help?',
      visual: { kind: 'split', titles: ['High bias: curves meet high up', 'High variance: a gap that narrows'], tones: ['bad', 'warn'], items: [
        { kind: 'chart', type: 'line', xTitle: 'training size', yTitle: 'MSE', legend: true, data: [
          { name: 'train', labels: ['50', '100', '200', '400', '800'], values: [12, 15, 17, 17.8, 18.2] },
          { name: 'validation', labels: ['50', '100', '200', '400', '800'], values: [26, 22, 20, 19.3, 19.0] },
        ] },
        { kind: 'chart', type: 'line', xTitle: 'training size', yTitle: 'MSE', legend: true, data: [
          { name: 'train', labels: ['50', '100', '200', '400', '800'], values: [0.3, 0.6, 1.0, 1.5, 2.0] },
          { name: 'validation', labels: ['50', '100', '200', '400', '800'], values: [40, 28, 17, 10, 6.5] },
        ] },
      ] },
      caption: 'High bias: more data will not help; use a richer model. High variance: more data, fewer features or regularisation will help.',
    },
    {
      type: 'code', title: 'Plotting learning curves', lang: 'py', file: 'curves.ipynb',
      code: `from sklearn.model_selection import learning_curve

sizes, tr, va = learning_curve(
    model, X_train, y_train, cv=5,
    train_sizes=np.linspace(0.1, 1.0, 8),
    scoring="neg_mean_squared_error")

plt.plot(sizes, -tr.mean(axis=1), "o-", label="train")
plt.plot(sizes, -va.mean(axis=1), "o-", label="validation")
plt.xlabel("training examples"); plt.ylabel("MSE")
plt.legend()`,
      points: ['scikit-learn returns negative MSE, so flip the sign.', 'cv = 5 averages over five folds for a smoother curve.', 'Draw one plot each for degree 1, 3 and 10.'],
    },
    {
      type: 'mistakes', title: 'Model complexity mistakes',
      items: [
        { bad: 'Choosing degree 10 because its training error is lowest.', fix: 'Compare validation error, never training error.' },
        { bad: 'Reading a large coefficient as “the most important feature” with collinear inputs.', fix: 'Check VIF first; scale features before comparing coefficients.' },
        { bad: 'Collecting more data to fix a high-bias model.', fix: 'The curves have already met; add features or model flexibility.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Training MSE 1.1 and test MSE 27.8. What is the diagnosis?', options: ['High bias', 'High variance', 'A good fit', 'Data leakage'], answer: 1, why: 'A large gap between training and test error means overfitting.' },
      { q: 'A feature has VIF = 15. What does that mean?', options: ['It is the most important feature', 'It is almost fully explained by the other features', 'It has 15 missing values', 'It should be squared'], answer: 1, why: 'VIF 15 means R² ≈ 0.93 when predicting it from the others.' },
    ] },
  ],
  recap: [
    'Batch uses every row per step, SGD one row, mini-batch b rows; mini-batch is the usual choice.',
    'Plot cost against iterations: falling slowly means α is too small, rising means it is too large.',
    'Standardise features before gradient descent, fitting the scaler on training data only.',
    'Polynomial regression adds powers as features; VIF above 10 signals harmful collinearity.',
    'High bias: both errors high. High variance: a large train–test gap. Choose complexity on validation error.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Run mini-batch GD with b = 1, 8, 64 and m; time each one.', 'Compute VIF for every feature in your lab 4 dataset.'] },
    { level: 'Core', items: ['Plot learning curves for degree 1, 3 and 10 models and label each as bias or variance.', 'Add step decay to your mini-batch function and compare it with a constant α.'] },
    { level: 'Stretch', items: ['Derive the gradient of J(θ) = (1/2m)‖Xθ − y‖² in matrix form.', 'Show by simulation that variance grows with degree: refit on 50 bootstrap samples.'] },
  ],
  next: {
    cards: [
      { icon: 'LuShield', k: 'Next week', t: 'Regularisation with ridge, lasso and elastic net; coefficient paths; logistic regression begins.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 5 notebook pushed to GitHub and signed off; lab 6 is polynomial regression with regularisation.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Look at your degree-10 coefficients. How large are they compared with degree 3?' },
    ],
  },
};
