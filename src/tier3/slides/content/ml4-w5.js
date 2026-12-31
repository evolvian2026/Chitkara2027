// Machine Learning, week 5: Regularisation and logistic regression. Sessions 14–16.
module.exports = {
  weekTitle: 'Regularisation and logistic regression',
  outcomes: [
    { icon: 'LuShield', t: 'Explain how Ridge (L2), Lasso (L1) and Elastic Net penalties fight overfitting.' },
    { icon: 'LuSlidersHorizontal', t: 'Choose alpha with cross-validation, and use Lasso to select features.' },
    { icon: 'LuSpline', t: 'Explain why a step function fails for classification and how the sigmoid turns scores into probabilities.' },
    { icon: 'LuTrendingDown', t: 'Derive why logistic regression uses log loss, and train it with gradient descent.' },
    { icon: 'LuSplit', t: 'Draw a decision boundary and extend to many classes with one-vs-rest and softmax.' },
  ],
  roadmap: [
    { icon: 'LuSpline', k: 'Week 4', t: 'Gradient descent and model complexity', s: 'SGD, polynomial regression, bias and variance.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Regularisation and logistic regression', s: 'Ridge, Lasso, Elastic Net, lab 6, sigmoid and log loss.' },
    { icon: 'LuTarget', k: 'Week 6', t: 'Classification metrics', s: 'Lab 7, confusion matrix, ROC, thresholds and a case study.' },
    { icon: 'LuClipboardCheck', k: 'Week 7', t: 'ST1', s: 'Covers lectures 1–24; the syllabus finishes next week.' },
  ],
  body: [
    // ---------------- Session 14 ----------------
    { type: 'divider', n: 14, icon: 'LuShield', topics: ['Penalising large coefficients', 'Ridge, Lasso and Elastic Net', 'Choosing alpha', 'Why classification needs a new model'] },
    {
      type: 'keyidea', icon: 'LuShield',
      statement: 'Regularisation adds a price for large coefficients, so the model prefers simpler fits.',
      sub: 'Cost = error on the training data + α × size of the weights. A larger α means a stronger push towards zero, more bias and less variance.',
    },
    {
      type: 'table', title: 'Three penalties',
      head: ['Model', 'Penalty added to MSE', 'Effect on coefficients', 'Use it when'],
      widths: [0.16, 0.24, 0.3, 0.3],
      rows: [
        ['Ridge (L2)', 'α × Σ wⱼ²', 'Shrinks all of them smoothly; none reach exactly 0', 'Many small, correlated effects'],
        ['Lasso (L1)', 'α × Σ |wⱼ|', 'Sets some exactly to 0: feature selection', 'You suspect few features matter'],
        ['Elastic Net', 'α × (r Σ |wⱼ| + (1 − r) Σ wⱼ² / 2)', 'Mix of both; l1_ratio = r', 'Correlated groups of useful features'],
      ],
      note: 'The intercept is never penalised. Always scale features first: the penalty treats every coefficient on the same scale.',
    },
    {
      type: 'diagram', title: 'Coefficient paths as alpha grows',
      visual: { kind: 'split', titles: ['Ridge: everything shrinks', 'Lasso: weak features drop to 0'], items: [
        { kind: 'chart', type: 'line', title: 'Coefficient', xTitle: 'alpha', legend: true, data: [
          { name: 'area', labels: ['0.01', '0.1', '1', '10', '100'], values: [42, 41, 37, 26, 9] },
          { name: 'rooms', labels: ['0.01', '0.1', '1', '10', '100'], values: [18, 18, 16, 11, 4] },
          { name: 'age', labels: ['0.01', '0.1', '1', '10', '100'], values: [-9, -9, -8, -5, -2] },
        ] },
        { kind: 'chart', type: 'line', title: 'Coefficient', xTitle: 'alpha', legend: true, data: [
          { name: 'area', labels: ['0.01', '0.1', '1', '10', '100'], values: [42, 41, 38, 30, 12] },
          { name: 'rooms', labels: ['0.01', '0.1', '1', '10', '100'], values: [18, 16, 9, 0, 0] },
          { name: 'age', labels: ['0.01', '0.1', '1', '10', '100'], values: [-9, -7, -2, 0, 0] },
        ] },
      ] },
      caption: 'Illustrative house-price model on scaled features: Lasso keeps only area once alpha reaches 10.',
    },
    {
      type: 'code', title: 'Ridge, Lasso and Elastic Net in scikit-learn', lang: 'py', file: 'regularise.ipynb',
      code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import RidgeCV, LassoCV, ElasticNetCV

alphas = [0.01, 0.1, 1, 10, 100]

ridge = make_pipeline(StandardScaler(), RidgeCV(alphas=alphas))
lasso = make_pipeline(StandardScaler(), LassoCV(alphas=alphas, cv=5))
enet  = make_pipeline(StandardScaler(),
                      ElasticNetCV(l1_ratio=[.2, .5, .8], cv=5))

for name, m in [("ridge", ridge), ("lasso", lasso), ("enet", enet)]:
    m.fit(X_train, y_train)
    print(name, m[-1].alpha_, round(m.score(X_test, y_test), 3))

kept = X.columns[lasso[-1].coef_ != 0]    # features Lasso keeps`,
      codeW: 8.4,
      points: ['The *CV classes try every alpha with cross-validation.', 'The scaler inside the pipeline is fitted on training folds only.', 'coef_ == 0 marks the features Lasso dropped.'],
    },
    {
      type: 'compare', title: 'Regression cannot do classification', vs: true,
      cols: [
        { head: 'Linear regression on 0/1 labels', icon: 'LuCircleX', tone: 'bad', items: ['Predicts 1.4 or −0.3: not probabilities', 'One extreme point tilts the whole line', 'A step at 0.5 has no useful gradient', 'Squared error punishes confident right answers'] },
        { head: 'What we want', icon: 'LuCircleCheck', tone: 'good', items: ['An output between 0 and 1', 'A smooth curve so gradients exist', 'Near 0.5 only for uncertain cases', 'A loss that punishes confident mistakes hard'] },
      ],
      verdict: 'Keep the linear score z = w·x + b, but pass it through the sigmoid.',
    },
    {
      type: 'diagram', title: 'The sigmoid turns any score into a probability',
      visual: { kind: 'chart', type: 'line', title: 'σ(z) = 1 / (1 + e⁻ᶻ)', xTitle: 'z = w·x + b', data: [
        { name: 'σ(z)', labels: ['−6', '−4', '−2', '0', '2', '4', '6'], values: [0.00, 0.02, 0.12, 0.50, 0.88, 0.98, 1.00] },
      ] },
      side: { head: 'Properties', items: ['σ(0) = 0.5: the model is unsure.', 'Large positive z: close to 1; large negative: close to 0.', 'Smooth everywhere, with derivative σ(z)(1 − σ(z)).', 'Predict class 1 when σ(z) ≥ 0.5, that is when z ≥ 0.'] },
    },
    { type: 'quiz', questions: [
      { q: 'You need a model that keeps only the important features. Which penalty?', options: ['Ridge', 'Lasso', 'No penalty', 'A larger learning rate'], answer: 1, why: 'The L1 penalty drives weak coefficients exactly to zero.' },
      { q: 'What happens to bias and variance as alpha grows?', options: ['Both fall', 'Bias rises, variance falls', 'Bias falls, variance rises', 'Neither changes'], answer: 1, why: 'Stronger shrinkage makes the model simpler: more bias, less variance.' },
    ] },

    // ---------------- Session 15 ----------------
    { type: 'divider', n: 15, icon: 'LuFlaskConical', topics: ['Lab 6 goals and data', 'Overfitting with high-degree polynomials', 'Taming it with Ridge, Lasso and Elastic Net', 'Reading the validation curve'] },
    {
      type: 'steps', title: 'Lab 6 in four stages',
      steps: [
        { head: 'Overfit', text: 'Fit degree 1, 3 and 12 polynomials to noisy data; compare train and test RMSE.' },
        { head: 'Ridge', text: 'Keep degree 12; add Ridge and sweep alpha from 0.001 to 1000.' },
        { head: 'Lasso and Elastic Net', text: 'Repeat; count coefficients that become exactly zero.' },
        { head: 'Report', text: 'Plot the validation curve; pick alpha; explain the bias–variance trade-off.' },
      ],
    },
    {
      type: 'code', title: 'Degree 12, with and without Ridge', lang: 'py', file: 'lab6.ipynb',
      code: `import numpy as np
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.pipeline import make_pipeline
from sklearn.metrics import root_mean_squared_error as rmse

rng = np.random.default_rng(7)
X = np.sort(rng.uniform(0, 1, 40)).reshape(-1, 1)
y = np.sin(2 * np.pi * X).ravel() + rng.normal(0, 0.2, 40)
X_tr, X_te, y_tr, y_te = X[::2], X[1::2], y[::2], y[1::2]

def poly(model):
    return make_pipeline(PolynomialFeatures(12),
                         StandardScaler(), model)

for name, m in [("plain", poly(LinearRegression())),
                ("ridge", poly(Ridge(alpha=1.0)))]:
    m.fit(X_tr, y_tr)
    print(name, rmse(y_tr, m.predict(X_tr)),
          rmse(y_te, m.predict(X_te)))`,
      codeW: 8.4,
      points: ['Plain degree 12: tiny train error, large test error.', 'Ridge keeps the flexible features but limits their weights.', 'Scaling after PolynomialFeatures matters: x¹² is tiny next to x.'],
    },
    {
      type: 'diagram', title: 'The validation curve for alpha',
      visual: { kind: 'chart', type: 'line', title: 'RMSE', xTitle: 'alpha (Ridge, degree 12)', legend: true, data: [
        { name: 'Train', labels: ['0.001', '0.01', '0.1', '1', '10', '100'], values: [0.12, 0.14, 0.17, 0.19, 0.27, 0.45] },
        { name: 'Test', labels: ['0.001', '0.01', '0.1', '1', '10', '100'], values: [0.61, 0.38, 0.24, 0.21, 0.29, 0.46] },
      ] },
      side: { head: 'Reading it', items: ['Left: overfitting. Train error is low, test error high.', 'Right: underfitting. Both errors are high.', 'Pick the alpha where test error is lowest: here about 1.', 'Use validation folds to choose; touch the test set once.'] },
    },
    {
      type: 'stat', title: 'Lab 6: typical results',
      lead: 'Degree-12 polynomial, 20 training points, noise σ = 0.2:',
      stats: [
        { value: '0.61', label: 'Test RMSE with no penalty' },
        { value: '0.21', label: 'Test RMSE with Ridge, alpha = 1' },
        { value: '9 of 12', label: 'Coefficients Lasso sets to zero at alpha = 0.01' },
        { value: '0.20', label: 'The noise level: no model can beat it' },
      ],
      note: 'Your numbers will differ with the random seed. What matters is the shape of the curve and your explanation.',
    },
    {
      type: 'mistakes', title: 'Lab 6 mistakes',
      items: [
        { bad: 'Regularising unscaled polynomial features.', fix: 'Put StandardScaler after PolynomialFeatures inside the pipeline.' },
        { bad: 'Choosing alpha by the best test score.', fix: 'Use cross-validation on training data; report test once at the end.' },
        { bad: 'Expecting Ridge to set coefficients to zero.', fix: 'Only L1 does that. Ridge shrinks; Lasso selects.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Train RMSE 0.05, test RMSE 0.70. What is happening?', options: ['Underfitting', 'Overfitting', 'Perfect fit', 'Data leakage'], answer: 1, why: 'A large gap between train and test error means high variance.' },
      { q: 'On the validation curve, both errors are high at alpha = 100. Why?', options: ['Too little regularisation', 'Too much regularisation: underfitting', 'The data is wrong', 'The learning rate'], answer: 1, why: 'A huge penalty flattens the model towards a constant.' },
    ] },

    // ---------------- Session 16 ----------------
    { type: 'divider', n: 16, icon: 'LuSplit', topics: ['Log loss and why not squared error', 'Training by gradient descent', 'The decision boundary', 'Many classes: one-vs-rest and softmax'] },
    {
      type: 'table', title: 'Log loss punishes confident mistakes',
      lead: 'For one example with true label y and predicted probability p: loss = −[y log p + (1 − y) log(1 − p)]',
      head: ['True label', 'Predicted p', 'Log loss', 'Squared error'],
      widths: [0.22, 0.24, 0.27, 0.27],
      rows: [
        ['1', '0.95', '0.05', '0.0025'],
        ['1', '0.60', '0.51', '0.16'],
        ['1', '0.10', '2.30', '0.81'],
        ['1', '0.01', '4.61', '0.98'],
      ],
      note: 'Squared error barely distinguishes p = 0.10 from p = 0.01. Log loss grows without limit, and with the sigmoid it is convex: gradient descent finds the single minimum.',
    },
    {
      type: 'code', title: 'Logistic regression from scratch', lang: 'py', file: 'logistic.ipynb',
      code: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def fit(X, y, lr=0.1, epochs=2000):
    X = np.c_[np.ones(len(X)), X]          # bias column
    w = np.zeros(X.shape[1])
    for _ in range(epochs):
        p = sigmoid(X @ w)
        grad = X.T @ (p - y) / len(y)       # same form as linear!
        w -= lr * grad
    return w

def log_loss(X, y, w):
    p = sigmoid(np.c_[np.ones(len(X)), X] @ w)
    p = np.clip(p, 1e-12, 1 - 1e-12)        # avoid log(0)
    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))`,
      points: ['The gradient is Xᵀ(p − y)/n: the same shape as linear regression.', 'clip keeps log away from 0 and 1.', 'Scale features first so one learning rate suits all weights.'],
    },
    {
      type: 'diagram', title: 'The decision boundary is where z = 0',
      visual: { kind: 'boxes', frame: 'Two features: exam score x₁, attendance x₂', nodes: [
        { id: 'a', x: 2, y: 8, w: 40, h: 34, t: 'Predict fail', s: 'z < 0, p < 0.5', tone: 'bad' },
        { id: 'line', x: 30, y: 46, w: 40, h: 14, t: 'w₁x₁ + w₂x₂ + b = 0', s: 'the boundary: p = 0.5', tone: 'acc' },
        { id: 'b', x: 58, y: 64, w: 40, h: 34, t: 'Predict pass', s: 'z > 0, p > 0.5', tone: 'good' },
      ], edges: [] },
      side: { head: 'Facts', items: ['With raw features the boundary is a straight line (a plane in 3-D).', 'Add polynomial features to get curved boundaries.', 'The weights set the line’s direction; b shifts it.', 'Distance from the line shows confidence.'] },
    },
    {
      type: 'compare', title: 'More than two classes', vs: true,
      cols: [
        { head: 'One-vs-rest (OvR)', icon: 'LuLayers', tone: 'sky', items: ['Train k binary models: class i versus the rest', 'Pick the class with the highest probability', 'Probabilities need not add up to 1', 'Simple; works with any binary classifier'] },
        { head: 'Softmax (multinomial)', icon: 'LuChartPie', tone: 'acc', items: ['One model with k score outputs', 'pᵢ = eᶻⁱ / Σ eᶻʲ: probabilities add up to 1', 'Trained with cross-entropy loss', 'The default in scikit-learn for k > 2'] },
      ],
      verdict: 'Softmax with k = 2 is exactly the sigmoid. Both give linear boundaries between classes.',
    },
    {
      type: 'code', title: 'Logistic regression in scikit-learn', lang: 'py', file: 'iris.ipynb',
      code: `from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

X, y = load_iris(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, stratify=y, random_state=0)

clf = make_pipeline(StandardScaler(),
                    LogisticRegression(C=1.0, max_iter=500))
clf.fit(X_tr, y_tr)

print(clf.score(X_te, y_te))          # accuracy
print(clf.predict_proba(X_te[:3]).round(2))   # rows sum to 1`,
      points: ['C is the inverse of regularisation strength: smaller C, stronger L2.', 'stratify keeps class proportions equal in both splits.', 'predict_proba gives softmax probabilities per class.'],
    },
    { type: 'quiz', questions: [
      { q: 'True label 1, predicted p = 0.01. Which loss punishes this more?', options: ['Squared error', 'Log loss', 'They are equal', 'Neither'], answer: 1, why: '−log 0.01 = 4.6, against a squared error of 0.98.' },
      { q: 'In scikit-learn, what does a smaller C mean?', options: ['Weaker regularisation', 'Stronger regularisation', 'More classes', 'A higher threshold'], answer: 1, why: 'C = 1/λ, so a smaller C means a larger penalty.' },
    ] },
    {
      type: 'lab', title: 'Lab 6: polynomial regression and regularisation', ref: 'Lab 6', time: '2 hours',
      goal: 'Show overfitting and underfitting on noisy data, then fix them with Ridge, Lasso and Elastic Net.',
      steps: [
        'Generate noisy sine data; fit degree 1, 3 and 12; record train and test RMSE.',
        'Sweep Ridge alpha from 0.001 to 100 at degree 12; plot the validation curve.',
        'Repeat with Lasso and Elastic Net; count the zero coefficients at each alpha.',
        'Choose alpha by 5-fold CV; write three sentences on bias and variance.',
      ],
      deliver: 'Notebook pushed to GitHub with the plots, a results table and your explanation; trainer sign-off.',
      visual: { kind: 'chart', type: 'bar', title: 'Test RMSE at degree 12', data: [
        { name: 'Test RMSE', labels: ['None', 'Ridge', 'Lasso', 'E-Net'], values: [0.61, 0.21, 0.23, 0.22] },
      ] },
    },
  ],
  recap: [
    'Regularisation adds α × (size of weights) to the loss: more bias, less variance.',
    'Ridge (L2) shrinks every coefficient; Lasso (L1) sets some to zero; Elastic Net mixes both.',
    'Scale features before regularising, and choose alpha with cross-validation.',
    'Logistic regression passes a linear score through the sigmoid and is trained on log loss.',
    'The decision boundary is where z = 0; softmax extends logistic regression to many classes.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Compute σ(−1), σ(0) and σ(3) by hand.', 'Compute the log loss for p = 0.8 when y = 1 and when y = 0.'] },
    { level: 'Core', items: ['Plot Lasso coefficient paths for the California housing data.', 'Train your from-scratch logistic model and compare with scikit-learn.'] },
    { level: 'Stretch', items: ['Derive ∂J/∂w for log loss with the sigmoid.', 'Plot the decision boundary of a degree-2 logistic model on make_moons.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTarget', k: 'Next week', t: 'Lab 7 on logistic regression, classification metrics (precision, recall, F1, ROC), thresholds and an end-to-end case study.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 6 signed off. The ST1 syllabus (lectures 1–24) finishes next week.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'A test flags 1 in 100 people. Is 99% accuracy good? Write down why or why not.' },
    ],
  },
};
