// Machine Learning, week 10: bagging, random forests and boosting. Sessions 29–31.
module.exports = {
  weekTitle: 'Ensembles: forests and boosting',
  outcomes: [
    { icon: 'LuShuffle', t: 'Explain bootstrap aggregating and why averaging many trees lowers variance.' },
    { icon: 'LuTrees', t: 'Train a random forest, read its out-of-bag score and compare importance measures.' },
    { icon: 'LuTrendingUp', t: 'Describe how AdaBoost and gradient boosting build trees one after another.' },
    { icon: 'LuTimer', t: 'Tune learning rate and tree count, and stop training early on a validation set.' },
    { icon: 'LuFlaskConical', t: 'Compare XGBoost or LightGBM with a random forest on tabular data in lab 12.' },
  ],
  roadmap: [
    { icon: 'LuGitBranch', k: 'Week 9', t: 'Kernels and decision trees', s: 'Soft margin, RBF, entropy, Gini, pruning.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Ensembles', s: 'Bagging, random forests, boosting, lab 12.' },
    { icon: 'LuSlidersHorizontal', k: 'Week 11', t: 'Tuning ensembles', s: 'Cross-validation, grid, random and Bayesian search.' },
    { icon: 'LuFlaskConical', k: 'Lab 12', t: 'Boosting', s: 'XGBoost or LightGBM with early stopping.' },
  ],
  body: [
    // ---------------- Session 29 ----------------
    { type: 'divider', n: 29, icon: 'LuTrees', topics: ['Why ensembles work', 'Bootstrap aggregating', 'Random forests and feature subsampling', 'Out-of-bag error and importance'] },
    {
      type: 'keyidea', icon: 'LuShuffle',
      statement: 'One deep tree overfits: it changes a lot when the data changes a little. Train many trees on slightly different data and average them, and their individual mistakes cancel out while the shared signal remains.',
      sub: 'Averaging cuts variance without adding much bias. It works best when the trees are accurate and make different mistakes.',
    },
    {
      type: 'diagram', title: 'Bagging in one picture',
      visual: { kind: 'flow', steps: [
        { t: 'Training set', s: 'n rows' },
        { t: 'Bootstrap', s: 'draw n rows with replacement, B times' },
        { t: 'Grow B trees', s: 'deep, unpruned, one per sample' },
        { t: 'Combine', s: 'vote (classes) or average (numbers)' },
      ] },
      side: { head: 'Why with replacement', items: ['Each sample has repeats and gaps.', 'So each tree sees different data.', 'About 63% of rows appear in each sample.', 'The other 37% are “out of bag”.'] },
    },
    {
      type: 'table', title: 'A bootstrap sample, by hand',
      head: ['Sample', 'Rows drawn (from rows 1–8)', 'Unique rows', 'Out of bag'],
      widths: [0.18, 0.38, 0.18, 0.26],
      rows: [
        ['Original', '1 2 3 4 5 6 7 8', '8', '–'],
        ['Bootstrap 1', '2 2 3 5 5 6 8 8', '5', '1, 4, 7'],
        ['Bootstrap 2', '1 1 3 4 4 6 7 7', '5', '2, 5, 8'],
        ['Bootstrap 3', '1 2 2 3 6 6 7 8', '6', '4, 5'],
      ],
      note: 'Chance a given row is never drawn in n tries: (1 − 1/n)ⁿ ≈ 1/e ≈ 0.368. Those rows give a free validation set for that tree.',
    },
    {
      type: 'compare', title: 'Bagged trees or a random forest?', vs: true,
      cols: [
        { head: 'Bagging', icon: 'LuCopy', tone: 'sky', items: ['Bootstrap rows only', 'Every split considers all features', 'One strong feature tops every tree', 'Trees end up similar: less gain from averaging'] },
        { head: 'Random forest', icon: 'LuTrees', tone: 'good', items: ['Bootstrap rows', 'Each split tries a random subset of features', 'max_features="sqrt" for classification', 'Trees differ more: averaging helps more'] },
      ],
      verdict: 'Feature subsampling decorrelates the trees. That is the one idea that turns bagging into a random forest.',
    },
    {
      type: 'code', title: 'A random forest with out-of-bag scoring', lang: 'py', file: 'forest.py',
      code: `from sklearn.ensemble import RandomForestClassifier

forest = RandomForestClassifier(
    n_estimators=500,
    max_features="sqrt",  # features tried per split
    min_samples_leaf=2,
    oob_score=True,  # score each row on trees that never saw it
    n_jobs=-1,
    random_state=42,
)
forest.fit(X_train, y_train)

print("OOB accuracy ", round(forest.oob_score_, 3))
print("test accuracy", round(forest.score(X_test, y_test), 3))
# OOB accuracy  0.874
# test accuracy 0.869   <- OOB was a fair, free estimate`,
      points: ['No separate validation split needed.', 'n_jobs=-1 trains trees in parallel.', 'More trees never overfit; they just cost time.'],
    },
    {
      type: 'diagram', title: 'How many trees?',
      visual: { kind: 'chart', type: 'line', title: 'Out-of-bag error against number of trees', xTitle: 'n_estimators', legend: true, data: [
        { name: 'Random forest', labels: ['1', '10', '25', '50', '100', '200', '500'], values: [0.27, 0.17, 0.145, 0.135, 0.129, 0.127, 0.126] },
        { name: 'Bagged trees', labels: ['1', '10', '25', '50', '100', '200', '500'], values: [0.27, 0.19, 0.17, 0.162, 0.158, 0.157, 0.157] },
      ] },
      side: { head: 'Reading it', items: ['Error drops fast, then flattens.', 'The forest settles lower than bagging.', 'Past ~200 trees: little gain.', 'Illustrative curves.'] },
    },
    {
      type: 'table', title: 'Random forest knobs',
      head: ['Parameter', 'Effect', 'Typical start'],
      widths: [0.24, 0.48, 0.28],
      rows: [
        ['n_estimators', 'More trees: steadier, slower; never overfits', '300–500'],
        ['max_features', 'Fewer features per split: more diverse trees', '"sqrt" (class), 1.0 or 0.33 (regression)'],
        ['max_depth / min_samples_leaf', 'Limits each tree; small effect on forests', 'None / 1–5'],
        ['class_weight', 'Balances rare classes', '"balanced" if skewed'],
      ],
      note: 'Forests work well with defaults. Tune max_features and min_samples_leaf first if you tune at all.',
    },
    {
      type: 'code', title: 'Two kinds of feature importance', lang: 'py', file: 'importance.py',
      code: `from sklearn.inspection import permutation_importance

cols = X.columns
impurity = pd.Series(forest.feature_importances_, index=cols)

perm = permutation_importance(forest, X_test, y_test,
                              n_repeats=10, random_state=42)
permuted = pd.Series(perm.importances_mean, index=cols)

t = pd.DataFrame({"impurity": impurity, "perm": permuted})
print(t.sort_values("perm", ascending=False).round(3))
#              impurity   perm
# income          0.31     0.120
# credit_score    0.24     0.094
# customer_id     0.11     0.001  <- unique IDs, no signal`,
      points: ['Impurity: free, but favours high-cardinality columns.', 'Permutation: shuffle a column, measure the drop.', 'Use test data for permutation importance.'],
    },
    { type: 'quiz', questions: [
      { q: 'What fraction of rows is out of bag for one tree, roughly?', options: ['10%', '25%', '37%', '50%'], answer: 2, why: '(1 − 1/n)ⁿ ≈ 1/e ≈ 0.368.' },
      { q: 'What makes a random forest different from plain bagging?', options: ['Shallower trees', 'A random subset of features at each split', 'Boosting the errors', 'No bootstrap'], answer: 1, why: 'Feature subsampling decorrelates the trees.' },
    ] },

    // ---------------- Session 30 ----------------
    { type: 'divider', n: 30, icon: 'LuTrendingUp', topics: ['Boosting: learn from mistakes', 'AdaBoost', 'Gradient boosting', 'XGBoost and LightGBM', 'Learning rate and early stopping'] },
    {
      type: 'keyidea', icon: 'LuTrendingUp',
      statement: 'Bagging grows trees independently and averages them. Boosting grows small trees one after another, each one focusing on what the previous ones still get wrong.',
      sub: 'Bagging mainly reduces variance; boosting mainly reduces bias. Boosting is often the most accurate choice on tabular data.',
    },
    {
      type: 'diagram', title: 'AdaBoost: reweight the hard cases',
      visual: { kind: 'flow', steps: [
        { t: 'Equal weights', s: 'every row counts 1/n' },
        { t: 'Fit a stump', s: 'one split; some rows wrong' },
        { t: 'Reweight', s: 'wrong rows heavier, right rows lighter' },
        { t: 'Repeat', s: 'next stump chases the heavy rows' },
        { t: 'Weighted vote', s: 'better stumps get a bigger say' },
      ] },
      side: { head: 'Key facts', items: ['Weak learners: barely better than chance.', 'Each stump’s vote α grows with its accuracy.', 'Sensitive to noisy labels and outliers.', 'Historically the first practical booster.'] },
    },
    {
      type: 'table', title: 'Gradient boosting: fit the residuals',
      head: ['Step', 'Prediction for a ₹14k rent', 'Residual (actual − prediction)'],
      widths: [0.3, 0.36, 0.34],
      rows: [
        ['Start: mean of all rents', '₹10.0k', '+4.0k'],
        ['Tree 1 fits residuals; add 0.5 × its output', '10.0 + 0.5 × 4.0 = ₹12.0k', '+2.0k'],
        ['Tree 2 fits the new residuals', '12.0 + 0.5 × 2.0 = ₹13.0k', '+1.0k'],
        ['Tree 3', '13.0 + 0.5 × 1.0 = ₹13.5k', '+0.5k'],
      ],
      note: 'Each tree corrects part of what is left. The 0.5 is the learning rate: smaller steps need more trees but generalise better.',
    },
    {
      type: 'diagram', title: 'Learning rate and early stopping',
      visual: { kind: 'chart', type: 'line', title: 'Validation log loss against boosting rounds', xTitle: 'Rounds', legend: true, data: [
        { name: 'lr = 0.3', labels: ['50', '100', '200', '400', '800', '1600'], values: [0.36, 0.33, 0.34, 0.37, 0.41, 0.46] },
        { name: 'lr = 0.05', labels: ['50', '100', '200', '400', '800', '1600'], values: [0.48, 0.39, 0.33, 0.31, 0.305, 0.31] },
      ] },
      side: { head: 'Reading it', items: ['High rate: fast, then overfits early.', 'Low rate: slower, reaches a lower minimum.', 'Early stopping halts at the lowest point.', 'Illustrative curves.'] },
    },
    {
      type: 'code', title: 'Gradient boosting in scikit-learn', lang: 'py', file: 'boost.py',
      code: `from sklearn.ensemble import HistGradientBoostingClassifier

gbm = HistGradientBoostingClassifier(
    learning_rate=0.05,
    max_iter=2000,        # upper bound on trees
    max_leaf_nodes=31,
    l2_regularization=1.0,
    early_stopping=True,  # holds out validation_fraction
    validation_fraction=0.15,
    n_iter_no_change=50,  # stop after 50 rounds without gain
    random_state=42,
)
gbm.fit(X_train, y_train)
print("trees used   ", gbm.n_iter_)
print("test accuracy", round(gbm.score(X_test, y_test), 3))
# trees used    412
# test accuracy 0.892`,
      points: ['Histogram binning makes it fast on big data.', 'Handles missing values natively.', 'Set max_iter high; let early stopping choose.'],
    },
    {
      type: 'table', title: 'Popular boosting libraries',
      head: ['', 'XGBoost', 'LightGBM', 'scikit-learn HistGB'],
      widths: [0.2, 0.27, 0.27, 0.26],
      rows: [
        ['Tree growth', 'Level by level (depth-wise)', 'Leaf-wise: splits the best leaf', 'Leaf-wise'],
        ['Main size knob', 'max_depth', 'num_leaves', 'max_leaf_nodes'],
        ['Categoricals', 'Supported (enable_categorical)', 'Native', 'Native (categorical_features)'],
        ['Strengths', 'Mature, many options, GPU', 'Very fast on large data', 'No extra install'],
      ],
      note: 'On most tabular problems the three land within a point or two of each other once tuned.',
    },
    {
      type: 'table', title: 'Boosting knobs that matter',
      head: ['Parameter', 'How to adjust', 'Typical range'],
      widths: [0.28, 0.42, 0.3],
      rows: [
        ['learning_rate (eta)', 'Lower: generalises better, needs more trees', '0.01–0.1'],
        ['n_estimators', 'Set high; early stopping picks the count', '1,000–5,000'],
        ['max_depth / num_leaves', 'Lower: simpler trees, less overfitting', '3–8 / 15–63'],
        ['subsample', 'Below 1: each tree sees a random share of rows', '0.7–0.9'],
        ['colsample_bytree', 'Below 1: each tree sees a random share of features', '0.6–0.9'],
        ['reg_lambda', 'Higher: shrinks leaf values, steadier model', '1–10'],
      ],
    },
    {
      type: 'compare', title: 'Bagging or boosting?', vs: true,
      cols: [
        { head: 'Random forest', icon: 'LuTrees', tone: 'good', items: ['Deep trees in parallel', 'Reduces variance', 'Great with defaults; hard to overfit', 'Built-in OOB estimate'] },
        { head: 'Gradient boosting', icon: 'LuTrendingUp', tone: 'warn', items: ['Shallow trees in sequence', 'Reduces bias', 'Usually more accurate once tuned', 'Overfits without early stopping'] },
      ],
      verdict: 'Start with a forest as a strong baseline, then try boosting with early stopping and keep whichever wins on validation.',
    },
    {
      type: 'mistakes', title: 'Ensemble mistakes',
      items: [
        { bad: 'Early stopping on the test set.', fix: 'Then the test score is optimistic. Use a separate validation split.' },
        { bad: 'High learning rate with 5,000 trees and no stopping.', fix: 'It memorises the training data. Lower eta and stop early.' },
        { bad: 'Trusting impurity importance for an ID column.', fix: 'Check with permutation importance; drop meaningless IDs.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What does each new tree fit in gradient boosting?', options: ['The original labels', 'The residuals (gradients) of the current model', 'A bootstrap sample', 'Random noise'], answer: 1, why: 'It corrects what the ensemble still gets wrong.' },
      { q: 'Lowering the learning rate usually means…', options: ['Fewer trees needed', 'More trees needed, often better accuracy', 'No change', 'Deeper trees needed'], answer: 1, why: 'Smaller steps take more rounds but generalise better.' },
    ] },

    // ---------------- Session 31 ----------------
    { type: 'divider', n: 31, icon: 'LuFlaskConical', topics: ['Lab 12 brief', 'XGBoost with early stopping', 'LightGBM with callbacks', 'Comparing with the random forest'] },
    {
      type: 'steps', title: 'Lab 12 in four parts',
      steps: [
        { icon: 'LuScissors', head: 'Three splits', text: 'Train 70%, validation 15%, test 15%, stratified, fixed seed.' },
        { icon: 'LuTrees', head: 'Baseline', text: 'Random forest with 500 trees; record OOB and validation scores.' },
        { icon: 'LuTrendingUp', head: 'Boost', text: 'XGBoost or LightGBM with early stopping on validation.' },
        { icon: 'LuTable2', head: 'Compare', text: 'One table: accuracy, F1, training time and trees used, on test.' },
      ],
    },
    {
      type: 'code', title: 'XGBoost with early stopping', lang: 'py', file: 'lab12.ipynb',
      code: `from xgboost import XGBClassifier

xgb = XGBClassifier(
    n_estimators=3000,
    learning_rate=0.03,
    max_depth=5,
    subsample=0.8,
    colsample_bytree=0.8,
    reg_lambda=2.0,
    eval_metric="logloss",
    early_stopping_rounds=100,   # stop when val loss stalls
    n_jobs=-1,
    random_state=42,
)
xgb.fit(X_tr, y_tr, eval_set=[(X_val, y_val)], verbose=200)
print("best round", xgb.best_iteration)
print("test acc  ", round(xgb.score(X_test, y_test), 3))`,
      points: ['eval_set must be validation, never test.', 'Predictions use the best round automatically.', 'verbose=200 prints progress every 200 rounds.'],
    },
    {
      type: 'code', title: 'LightGBM with callbacks', lang: 'py', file: 'lab12.ipynb',
      code: `import lightgbm as lgb

lgbm = lgb.LGBMClassifier(
    n_estimators=3000,
    learning_rate=0.03,
    num_leaves=31,
    subsample=0.8, subsample_freq=1,
    colsample_bytree=0.8,
    reg_lambda=2.0,
    random_state=42,
)
lgbm.fit(
    X_tr, y_tr,
    eval_set=[(X_val, y_val)],
    callbacks=[lgb.early_stopping(100),
               lgb.log_evaluation(200)],
)
print("best round", lgbm.best_iteration_)
print("test acc  ", round(lgbm.score(X_test, y_test), 3))`,
      points: ['subsample needs subsample_freq to take effect.', 'num_leaves is the main complexity knob.', 'Same splits as XGBoost for a fair comparison.'],
    },
    {
      type: 'diagram', title: 'A typical lab 12 result',
      visual: { kind: 'chart', type: 'bar', title: 'Test accuracy (illustrative)', data: [{ name: 'Test accuracy', labels: ['Single tree', 'Random forest', 'HistGB', 'XGBoost', 'LightGBM'], values: [0.82, 0.869, 0.888, 0.892, 0.891] }] },
      side: { head: 'What to write', items: ['Boosting edges the forest by about 2 points.', 'Forest needed no tuning.', 'Compare training time too.', 'Is 2 points worth the complexity?'] },
    },
    {
      type: 'table', title: 'Lab 12: what the marker looks for',
      head: ['Part', 'Evidence', 'Marks'],
      widths: [0.24, 0.58, 0.18],
      rows: [
        ['Splits', 'Train, validation and test, stratified, with a fixed seed', '2'],
        ['Baseline forest', 'OOB and validation scores reported', '2'],
        ['Boosting', 'Early stopping on validation; best round shown; one tuned knob', '4'],
        ['Comparison', 'Test table with accuracy, F1 and time, plus a short conclusion', '2'],
      ],
    },
    {
      type: 'lab', title: 'Lab 12: boosting with XGBoost or LightGBM', ref: 'Lab 12', time: '2 hours',
      goal: 'Train a gradient-boosted model with early stopping and compare it fairly with a random forest on the same tabular data.',
      steps: [
        'Make stratified train, validation and test splits.',
        'Fit a 500-tree random forest; record OOB and validation.',
        'Fit XGBoost or LightGBM with early stopping on validation.',
        'Tabulate test accuracy, F1, time and trees; conclude.',
      ],
      deliver: 'lab12.ipynb pushed to GitHub with the comparison table and a short conclusion; trainer sign-off.',
      visual: { kind: 'terminal', title: 'lab12.ipynb', lines: ['[0]    val-logloss 0.684', '[200]  val-logloss 0.322', '[400]  val-logloss 0.305', '[500]  val-logloss 0.306', 'Stopped. Best round 412', 'test acc 0.892 (RF 0.869)'] },
    },
  ],
  recap: [
    'Bagging trains trees on bootstrap samples and averages them to cut variance.',
    'Random forests add feature subsampling; OOB error is a free validation score.',
    'Boosting adds shallow trees in sequence, each fixing the remaining errors.',
    'Lower learning rate plus early stopping on validation is the key boosting recipe.',
    'Use a forest as the baseline; keep boosting only if it wins on validation.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Draw three bootstrap samples of 10 rows and list each OOB set.', 'Work two more gradient boosting steps for the rent example with lr = 0.3.'] },
    { level: 'Core', items: ['Plot OOB error for 1 to 500 trees on your lab 11 data.', 'Train AdaBoost with stumps and compare it with the forest.'] },
    { level: 'Stretch', items: ['Tune learning_rate and num_leaves with Optuna or a small grid.', 'Plot SHAP values for your best boosted model.'] },
  ],
  next: {
    cards: [
      { icon: 'LuSlidersHorizontal', k: 'Next week', t: 'Boosting vs forests in depth, hyperparameter tuning, Bayesian search and feature engineering.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 12 notebook pushed with the comparison table.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'A grid of 5 values for each of 6 knobs is 15,625 fits. How could you search smarter?' },
    ],
  },
};
