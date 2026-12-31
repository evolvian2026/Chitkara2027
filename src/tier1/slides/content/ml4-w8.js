// Tier 1 · Machine Learning, week 8: Ensembles and the mid-semester test. Lectures 22–24.
module.exports = {
  weekTitle: 'Ensembles',
  outcomes: [
    { icon: 'LuShuffle', t: 'Explain bootstrap sampling and why averaging many trees cuts variance.' },
    { icon: 'LuTrees', t: 'Train and tune a random forest, and read its out-of-bag score and feature importances.' },
    { icon: 'LuTrendingUp', t: 'Explain how gradient boosting fits each new tree to the errors of the last.' },
    { icon: 'LuGauge', t: 'Tune XGBoost or LightGBM with a learning rate and early stopping on a validation set.' },
    { icon: 'LuClipboardCheck', t: 'Sit the mid-semester test on weeks 1 to 8 with a time plan.' },
  ],
  roadmap: [
    { icon: 'LuUsers', k: 'Week 7', t: 'KNN, Naive Bayes, trees', s: 'Three more classifiers, compared fairly.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Ensembles', s: 'Forests, boosting; mid-semester test.' },
    { icon: 'LuWand', k: 'Week 9', t: 'Feature engineering', s: 'Encoding, new features, selection.' },
    { icon: 'LuBrain', k: 'Weeks 10–16', t: 'Clustering to deployment', s: 'Unsupervised, deep learning, MLOps.' },
  ],
  body: [
    // ---------------- Lecture 22 ----------------
    { type: 'divider', n: 22, icon: 'LuTrees', topics: ['Why one tree is unstable', 'Bootstrap samples', 'Bagging and random forests', 'Out-of-bag score; importances'] },
    {
      type: 'keyidea', icon: 'LuUsers', title: 'Many noisy models, averaged, are steadier',
      statement: 'A single deep tree changes a lot if the data changes a little: high variance. Train many trees on slightly different data and let them vote. Their individual mistakes partly cancel out.',
      sub: 'It works best when the trees disagree in different ways, so we make them different on purpose.',
    },
    {
      type: 'table', title: 'A bootstrap sample: draw with replacement',
      head: ['', 'Rows'],
      widths: [0.3, 0.7],
      firstBold: true,
      rows: [
        ['Original data', '1  2  3  4  5  6  7  8'],
        ['Bootstrap sample', '2  5  5  1  8  3  5  7   (same size, repeats allowed)'],
        ['Rows used', '1, 2, 3, 5, 7, 8   (6 of 8)'],
        ['Out-of-bag rows', '4 and 6: never seen by this tree'],
        ['On large data', 'About 63% of rows appear; about 37% are out-of-bag'],
      ],
      note: 'Illustrative sample. 63% comes from 1 − (1 − 1/n)ⁿ → 1 − 1/e; we checked it by simulation.',
    },
    {
      type: 'diagram', title: 'Bagging: bootstrap, train, vote',
      visual: { kind: 'flow', steps: [{ t: 'Training data', s: 'n rows' }, { t: 'B bootstrap samples', s: 'with replacement' }, { t: 'B deep trees', s: 'one per sample' }, { t: 'Vote or average', s: 'majority class' }, { t: 'Prediction', s: 'lower variance' }] },
      side: { head: 'Random forest adds one thing', items: ['At every split, try only a random subset of features.', 'max_features="sqrt" by default.', 'Trees become less alike.', 'So the vote improves further.'] },
    },
    {
      type: 'code', title: 'Bagging and a random forest', lang: 'python', file: 'forest.py',
      code: `from sklearn.ensemble import BaggingClassifier, RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier

bag = BaggingClassifier(DecisionTreeClassifier(), n_estimators=200,
                        random_state=0)
rf = RandomForestClassifier(n_estimators=300, max_features="sqrt",
                            min_samples_leaf=1, oob_score=True,
                            n_jobs=-1, random_state=0)
rf.fit(X_tr, y_tr)
print(round(rf.oob_score_, 3))     # 0.907: a free validation score
print(dict(zip(cols, rf.feature_importances_.round(2))))`,
      codeW: 8.6,
      points: ['No scaling needed: still trees.', 'n_jobs=-1 uses every CPU core.', 'oob_score uses each tree’s unseen rows.', 'Numbers: synthetic data from week 7.'],
    },
    {
      type: 'diagram', title: 'How many trees?',
      visual: { kind: 'chart', type: 'line', data: [
        { name: 'random forest, CV accuracy', labels: ['1', '5', '10', '25', '50', '100', '300'], values: [82.9, 87.8, 89.1, 89.6, 90.2, 89.1, 89.8] },
      ], yTitle: 'Accuracy % (synthetic data)' },
      side: { head: 'Reading it', items: ['One tree: 82.9%.', 'Big gains up to about 25 trees.', 'Then flat, with small noise.', 'More trees never overfit; they only cost time.'] },
    },
    {
      type: 'table', title: 'Random forest settings worth tuning',
      head: ['Setting', 'Effect', 'Try'],
      widths: [0.26, 0.46, 0.28],
      firstBold: true,
      rows: [
        ['n_estimators', 'More trees: steadier, slower', '200–500'],
        ['max_features', 'Fewer features per split: trees differ more', '"sqrt", 0.3, 0.5'],
        ['min_samples_leaf', 'Bigger leaves: smoother, less overfitting', '1, 5, 20'],
        ['max_depth', 'Cap depth when data is noisy', 'None, 10, 20'],
        ['class_weight', 'Pay more attention to the rare class', '"balanced"'],
      ],
    },
    {
      type: 'compare', title: 'Reading feature importances carefully',
      cols: [
        { head: 'Impurity importance', icon: 'LuTriangleAlert', tone: 'warn', items: ['feature_importances_, free after fit', 'Computed on training data', 'Favours numeric, many-valued features', 'Splits credit between correlated features'] },
        { head: 'Permutation importance', icon: 'LuCircleCheck', tone: 'good', items: ['Shuffle one column, measure the drop', 'Computed on validation data', 'Fairer across feature types', 'sklearn.inspection.permutation_importance'] },
      ],
      verdict: 'Importance says what the model uses, not what causes the outcome.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Roughly what share of rows does one bootstrap sample leave out on large data?', options: ['0%', 'About 10%', 'About 37%', '50%'], answer: 2, why: 'About 63% of rows appear at least once, so about 37% are out-of-bag.' },
        { q: 'What does a random forest add to plain bagging?', options: ['Boosting', 'A random subset of features at each split', 'Feature scaling', 'Pruning'], answer: 1, why: 'Feature subsampling makes the trees less alike, so averaging helps more.' },
      ],
    },
    // ---------------- Lecture 23 ----------------
    { type: 'divider', n: 23, icon: 'LuTrendingUp', topics: ['Boosting: learn from mistakes', 'Gradient boosting step by step', 'XGBoost and LightGBM', 'Learning rate and early stopping'] },
    {
      type: 'compare', title: 'Bagging and boosting',
      cols: [
        { head: 'Bagging / forest', icon: 'LuTrees', tone: 'sky', items: ['Trees built in parallel, independently', 'Each tree is deep', 'Reduces variance', 'Hard to overfit by adding trees'] },
        { head: 'Boosting', icon: 'LuTrendingUp', tone: 'acc', items: ['Trees built one after another', 'Each tree is shallow (depth 3–8)', 'Reduces bias: fixes what is still wrong', 'Can overfit: needs early stopping'] },
      ],
      verdict: 'On tabular data, tuned boosting is often the strongest baseline; forests are the safest one.',
    },
    {
      type: 'table', title: 'Gradient boosting by hand: predicting rent (₹ thousand)',
      head: ['Flat', 'Actual', 'Start: mean', 'Residual', 'Tree 1 predicts', 'After (rate 0.1)'],
      widths: [0.12, 0.14, 0.16, 0.16, 0.2, 0.22],
      firstBold: true,
      rows: [
        ['A', '12', '22.5', '−10.5', '−7.5', '22.5 − 0.75 = 21.75'],
        ['B', '18', '22.5', '−4.5', '−7.5', '21.75'],
        ['C', '25', '22.5', '2.5', '+7.5', '22.5 + 0.75 = 23.25'],
        ['D', '35', '22.5', '12.5', '+7.5', '23.25'],
      ],
      note: 'Tree 1 is one split: {A, B} vs {C, D}, each predicting its mean residual. New residuals: −9.75, −3.75, 1.75, 11.75. Tree 2 fits those. Illustrative.',
    },
    {
      type: 'diagram', title: 'Boosting rounds: training keeps rising, test levels off',
      visual: { kind: 'chart', type: 'line', data: [
        { name: 'training accuracy', labels: ['1', '10', '25', '50', '100', '200', '300', '500'], values: [90, 90, 94, 96, 99, 100, 100, 100] },
        { name: 'test accuracy', labels: ['1', '10', '25', '50', '100', '200', '300', '500'], values: [81, 81, 84, 84, 85, 87, 87, 87] },
      ], yTitle: 'Accuracy % (synthetic data)' },
      side: { head: 'What to see', items: ['x-axis: number of trees.', 'Training hits 100% by 200 trees.', 'Test stops improving around 200.', 'Early stopping finds that point for you.'] },
    },
    {
      type: 'code', title: 'XGBoost with early stopping', lang: 'python', file: 'xgb.py',
      code: `from xgboost import XGBClassifier

X_fit, X_val, y_fit, y_val = train_test_split(
    X_tr, y_tr, test_size=0.2, stratify=y_tr, random_state=42)

xgb = XGBClassifier(n_estimators=2000, learning_rate=0.05, max_depth=4,
                    subsample=0.8, colsample_bytree=0.8,
                    early_stopping_rounds=50, eval_metric="logloss")
xgb.fit(X_fit, y_fit, eval_set=[(X_val, y_val)], verbose=False)
print(xgb.best_iteration)      # 178: stopped long before 2000`,
      codeW: 8.6,
      points: ['A big n_estimators; early stopping picks the real number.', 'Validation set comes from training data only.', 'Lower learning rate → more trees, often better.', 'Test set stays untouched until the end.'],
    },
    {
      type: 'code', title: 'The same idea in LightGBM', lang: 'python', file: 'lgbm.py',
      code: `import lightgbm as lgb

m = lgb.LGBMClassifier(n_estimators=2000, learning_rate=0.05,
                       num_leaves=15, subsample=0.8, subsample_freq=1,
                       colsample_bytree=0.8, verbose=-1)
m.fit(X_fit, y_fit, eval_set=[(X_val, y_val)],
      callbacks=[lgb.early_stopping(50, verbose=False)])
print(m.best_iteration_)       # 124`,
      codeW: 8.4,
      points: ['Grows trees leaf by leaf: num_leaves is the main knob.', 'Very fast on large tables.', 'Handles categorical columns natively.', 'sklearn’s HistGradientBoosting is similar, no install.'],
    },
    {
      type: 'table', title: 'Boosting settings that matter most',
      head: ['Setting', 'What it does', 'Start at'],
      widths: [0.3, 0.44, 0.26],
      firstBold: true,
      rows: [
        ['learning_rate', 'How much each tree corrects', '0.05–0.1'],
        ['n_estimators + early stopping', 'How many trees; stop when validation stalls', '2000, patience 50'],
        ['max_depth / num_leaves', 'How complex each tree is', '3–6 / 15–63'],
        ['subsample, colsample_bytree', 'Random rows and columns per tree', '0.8'],
        ['reg_lambda, min_child_weight', 'Penalties that stop tiny, overfit leaves', 'Defaults, then tune'],
      ],
    },
    {
      type: 'table', title: 'All the models on one set of folds (synthetic data)',
      head: ['Model', 'Train acc.', 'CV acc.', 'CV F1', 'Test acc.'],
      widths: [0.32, 0.17, 0.17, 0.17, 0.17],
      firstBold: true,
      rows: [
        ['Decision tree (unlimited)', '1.000', '0.847', '0.844', '0.867'],
        ['Bagging, 200 trees', '1.000', '0.900', '0.898', '0.873'],
        ['Random forest, 300 trees', '1.000', '0.898', '0.895', '0.860'],
        ['Gradient boosting (sklearn)', '0.994', '0.873', '0.872', '0.847'],
        ['XGBoost', '0.999', '0.896', '0.894', '0.867'],
        ['LightGBM', '1.000', '0.896', '0.894', '0.893'],
      ],
      note: '600 synthetic rows, 5-fold CV. Ensembles beat one tree by about 5 points; the top four are within noise of each other.',
    },
    {
      type: 'mistakes', title: 'Ensemble mistakes',
      items: [
        { bad: 'Early stopping on the test set.', fix: 'A validation split from training data.' },
        { bad: 'Tuning 10 knobs at once.', fix: 'Learning rate and depth first; then the rest.' },
        { bad: 'Reading importance as cause.', fix: 'It shows what the model uses, nothing more.' },
        { bad: 'Picking 0.896 over 0.893.', fix: 'Differences inside CV noise are ties.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'In the rent example, what does tree 2 try to predict?', options: ['The rents', 'The new residuals: −9.75, −3.75, 1.75, 11.75', 'The mean rent', 'The learning rate'], answer: 1, why: 'Each boosting tree fits what the ensemble still gets wrong.' },
        { q: 'Validation loss stops improving at tree 178 of 2,000. With early stopping, the model:', options: ['Uses all 2,000 trees', 'Keeps about 178 trees', 'Restarts', 'Lowers the learning rate'], answer: 1, why: 'It stops after the patience window and keeps the best iteration.' },
      ],
    },
    // ---------------- Lecture 24 ----------------
    { type: 'divider', n: 24, icon: 'LuClipboardCheck', topics: ['Test format', 'What is covered, weeks 1–8', 'A time plan', 'After the test'] },
    {
      type: 'table', title: 'Mid-semester test: the format',
      head: ['Item', 'Detail'],
      widths: [0.26, 0.74],
      firstBold: true,
      rows: [
        ['Time', '2 hours, in the lab'],
        ['Part A', 'Short questions: concepts, metrics, reading code and plots'],
        ['Part B', 'A notebook task: clean, model, evaluate, and explain a small dataset'],
        ['Allowed', 'Python docs and scikit-learn docs; no notes, no AI tools'],
        ['Marked on', 'Correct method and honest evaluation, then the score'],
      ],
    },
    {
      type: 'table', title: 'What the test covers',
      head: ['Weeks', 'Topics', 'Be ready to'],
      widths: [0.12, 0.4, 0.48],
      firstBold: true,
      rows: [
        ['1–2', 'Python, NumPy, pandas, cleaning, EDA', 'Load, clean and plot a table'],
        ['3', 'Statistics, probability, testing, SQL', 'Interpret a p-value; write a GROUP BY'],
        ['4–5', 'Workflow, linear regression, regularisation', 'Split, fit a pipeline, read RMSE and R²'],
        ['6', 'Logistic regression, metrics, ROC-AUC', 'Confusion matrix by hand; pick a threshold'],
        ['7', 'KNN, Naive Bayes, decision trees', 'Gini by hand; explain scaling'],
        ['8', 'Bagging, forests, boosting', 'Explain variance vs bias; early stopping'],
      ],
    },
    {
      type: 'steps', title: 'A time plan for two hours',
      steps: [
        { icon: 'LuBookOpen', head: 'Part A (40 min)', text: 'Answer what you know; mark the rest.' },
        { icon: 'LuDatabase', head: 'Data (25 min)', text: 'Load, check, clean, split first.' },
        { icon: 'LuTrees', head: 'Models (35 min)', text: 'Baseline, then one ensemble.' },
        { icon: 'LuPencil', head: 'Explain (20 min)', text: 'Metrics, choice, limits.' },
      ],
    },
    {
      type: 'cards', title: 'What earns marks in Part B',
      cards: [
        { icon: 'LuSplit', head: 'Split first', text: 'Before any fitting or scaling.' },
        { icon: 'LuGauge', head: 'A baseline', text: 'Majority class or a simple model.', tone: 'sky' },
        { icon: 'LuScale', head: 'Right metric', text: 'F1 or recall when classes are uneven.', tone: 'good' },
        { icon: 'LuMessageSquare', head: 'Plain words', text: 'What the model does and where it fails.', tone: 'warn' },
      ],
    },
    {
      type: 'lab', title: 'Ensemble lab and test warm-up', ref: 'L22–L24 practice', time: '60 min',
      goal: 'On students.csv, beat week 7’s best model with an ensemble, using honest validation.',
      steps: [
        'Random forest: tune max_features and min_samples_leaf; note the OOB score.',
        'LightGBM or XGBoost with early stopping on a validation split.',
        'Compare with week 7’s models on the same folds; report F1 and recall.',
        'Permutation importance for the best model; three lines on what it shows.',
      ],
      deliver: 'Ensemble lab: one comparison table, best model chosen with reasons.',
      visual: { kind: 'terminal', title: 'results.md', lines: ['tree    cv_f1 0.844', 'forest  cv_f1 0.895', 'lgbm    cv_f1 0.894', 'pick: forest (simpler, tie)', 'top feature: attendance'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'In Part B, you scale the whole dataset, then split. What is wrong?', options: ['Nothing', 'Test data leaked into the scaler', 'Scaling is not allowed', 'Trees need scaling'], answer: 1, why: 'Fit every preprocessing step on training data only: split first, or use a pipeline.' },
        { q: 'Classes are 90% / 10%. Which number should lead your write-up?', options: ['Accuracy', 'Recall and F1 for the rare class', 'Training accuracy', 'Number of trees'], answer: 1, why: 'A model that always says “majority” already gets 90% accuracy.' },
      ],
    },
  ],
  recap: [
    'Bootstrap samples are drawn with replacement; about 37% of rows are out-of-bag for each tree.',
    'Bagging averages deep trees to cut variance; random forests also sample features at each split.',
    'Boosting adds shallow trees one at a time, each fitted to the remaining errors.',
    'Use a small learning rate with early stopping on a validation split, never on the test set.',
    'The mid-semester test rewards method: split first, a baseline, the right metric, plain explanations.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Redo the boosting table by hand.', 'OOB score of one forest.'] },
    { level: 'Core', items: ['Tune a forest and LightGBM.', 'Permutation importance.'] },
    { level: 'Stretch', items: ['Stacking with a meta-model.', 'Calibrate boosted probabilities.'] },
  ],
  next: {
    cards: [
      { icon: 'LuWand', k: 'Next week', t: 'Feature engineering and selection: encoding, new features from domain knowledge, and choosing what to keep.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Mid-semester test on weeks 1 to 8; ensemble lab signed off.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'List three features you would add to students.csv if you could collect anything.' },
    ],
  },
};
