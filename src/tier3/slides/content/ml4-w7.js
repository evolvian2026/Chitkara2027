// Machine Learning, week 7: Validation and KNN. Sessions: Lab 8, model validation, KNN.
module.exports = {
  weekTitle: 'Cross-validation and KNN',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Complete lab 8: confusion matrix, precision, recall, F1, ROC-AUC and a chosen threshold.' },
    { icon: 'LuLayers', t: 'Explain why one train/test split is not enough and use K-fold, stratified and time-based splits.' },
    { icon: 'LuScale', t: 'Compare models fairly with cross_val_score and report a mean with its spread.' },
    { icon: 'LuCircleDot', t: 'Explain how K-nearest neighbours predicts, for classification and regression.' },
    { icon: 'LuRuler', t: 'Choose a distance and K by cross-validation, and explain why scaling matters.' },
  ],
  roadmap: [
    { icon: 'LuTarget', k: 'Week 6', t: 'Classification metrics', s: 'Confusion matrix, ROC, PR, thresholds.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Cross-validation and KNN', s: 'Lab 8, K-fold validation, nearest neighbours.' },
    { icon: 'LuMail', k: 'Week 8', t: 'Naive Bayes and SVM', s: 'Labs 9 and 10, spam filter, maximum margin.' },
    { icon: 'LuFlaskConical', k: 'Lab 8', t: 'Classification metrics', s: 'Notebook pushed to GitHub, trainer sign-off.' },
  ],
  body: [
    // ---------------- Lab 8 ----------------
    { type: 'divider', n: 20, icon: 'LuClipboardCheck', topics: ['Lab 8 brief', 'Confusion matrix and the four metrics', 'ROC-AUC and the PR curve', 'Picking and defending a threshold'] },
    {
      type: 'steps', title: 'Lab 8 in four parts',
      steps: [
        { icon: 'LuDatabase', head: 'Train', text: 'Fit the scaled logistic regression pipeline from lab 7 on the training split.' },
        { icon: 'LuTable', head: 'Measure', text: 'Confusion matrix, then precision, recall and F1 for the positive class.' },
        { icon: 'LuChartLine', head: 'Curves', text: 'Plot ROC and precision-recall curves; report ROC-AUC and average precision.' },
        { icon: 'LuSlidersHorizontal', head: 'Decide', text: 'Pick a threshold from a cost or a recall target, and justify it in one paragraph.' },
      ],
    },
    {
      type: 'code', title: 'Lab 8 skeleton', lang: 'py', file: 'lab8.ipynb',
      code: `from sklearn.metrics import (confusion_matrix,
    classification_report, roc_auc_score,
    average_precision_score, RocCurveDisplay,
    PrecisionRecallDisplay)

pipe.fit(X_train, y_train)
proba = pipe.predict_proba(X_test)[:, 1]
pred = (proba >= 0.5).astype(int)

print(confusion_matrix(y_test, pred))
print(classification_report(y_test, pred, digits=3))
print("ROC-AUC", roc_auc_score(y_test, proba))
print("AP     ", average_precision_score(y_test, proba))

RocCurveDisplay.from_predictions(y_test, proba)
PrecisionRecallDisplay.from_predictions(y_test, proba)`,
      points: ['Work from probabilities, not just predict().', 'AUC and AP need scores, not hard labels.', 'digits=3 keeps the report readable.'],
    },
    {
      type: 'table', title: 'What the marker looks for',
      head: ['Part', 'Evidence', 'Marks'],
      widths: [0.24, 0.58, 0.18],
      rows: [
        ['Confusion matrix', 'Labelled cells, with TP, FP, FN and TN named', '2'],
        ['Metrics', 'Precision, recall and F1 worked out by hand once, then checked', '2'],
        ['Curves', 'ROC and PR plots with AUC and AP in the legend', '2'],
        ['Threshold', 'A threshold chosen from a stated cost or target', '3'],
        ['Hygiene', 'Test set used once; notebook runs top to bottom', '1'],
      ],
    },

    // ---------------- Model validation ----------------
    { type: 'divider', n: 21, icon: 'LuLayers', topics: ['One split is one noisy sample', 'K-fold and stratified K-fold', 'Time-based splits', 'cross_val_score and fair comparisons'] },
    {
      type: 'keyidea', icon: 'LuLayers',
      statement: 'One train/test split gives one noisy number. Cross-validation trains and tests K times on different folds, so you see the average and how much it moves.',
      sub: 'We teach this before KNN, SVM and trees on purpose: from now on, every K, C, gamma and depth is chosen by cross-validation.',
    },
    {
      type: 'diagram', title: 'Same model, ten different random splits',
      visual: { kind: 'chart', type: 'bar', title: 'Test accuracy on each random split', data: [{ name: 'Test accuracy', labels: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10'], values: [0.81, 0.86, 0.78, 0.84, 0.88, 0.8, 0.83, 0.85, 0.79, 0.87] }] },
      side: { head: 'Which number is “the” accuracy?', items: ['From 0.78 to 0.88 on the same data and model.', 'Report one lucky split and you overstate the model.', 'The mean, 0.83, with its spread is the honest answer.', 'Illustrative numbers for a 300-row dataset.'] },
    },
    {
      type: 'diagram', title: '5-fold cross-validation',
      visual: { kind: 'boxes', nodes: [
        { id: 'r1', x: 0, y: 0, w: 100, h: 16, t: 'Run 1:  [TEST] train train train train', tone: 'acc' },
        { id: 'r2', x: 0, y: 21, w: 100, h: 16, t: 'Run 2:  train [TEST] train train train' },
        { id: 'r3', x: 0, y: 42, w: 100, h: 16, t: 'Run 3:  train train [TEST] train train' },
        { id: 'r4', x: 0, y: 63, w: 100, h: 16, t: 'Run 4:  train train train [TEST] train' },
        { id: 'r5', x: 0, y: 84, w: 100, h: 16, t: 'Run 5:  train train train train [TEST]' },
      ], edges: [] },
      side: { head: 'How it works', items: ['Split the training data into 5 folds.', 'Each fold is the test fold exactly once.', 'You get 5 scores: report mean ± std.', 'The final test set stays untouched.'] },
    },
    {
      type: 'table', title: 'Which splitter, when?',
      head: ['Splitter', 'Use when', 'Watch out'],
      widths: [0.24, 0.4, 0.36],
      rows: [
        ['KFold(shuffle=True)', 'Regression, balanced rows, no time order', 'Set random_state so runs repeat'],
        ['StratifiedKFold', 'Classification, especially imbalanced', 'The default for classifiers in cross_val_score'],
        ['TimeSeriesSplit', 'Rows ordered in time (sales, sensors)', 'Never shuffle: no training on the future'],
        ['GroupKFold', 'Several rows per patient, user or store', 'Keeps one group in a single fold'],
      ],
      note: 'Leakage check: could the model see anything at training time that it would not have in production?',
    },
    {
      type: 'diagram', title: 'Time-based splits: train on the past only',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 4, w: 40, h: 22, t: 'Jan–Apr: train', tone: 'sky' },
        { id: 'a2', x: 42, y: 4, w: 14, h: 22, t: 'May: test', tone: 'acc' },
        { id: 'b', x: 0, y: 38, w: 56, h: 22, t: 'Jan–May: train', tone: 'sky' },
        { id: 'b2', x: 58, y: 38, w: 14, h: 22, t: 'Jun: test', tone: 'acc' },
        { id: 'c', x: 0, y: 72, w: 72, h: 22, t: 'Jan–Jun: train', tone: 'sky' },
        { id: 'c2', x: 74, y: 72, w: 14, h: 22, t: 'Jul: test', tone: 'acc' },
      ], edges: [] },
      side: { head: 'TimeSeriesSplit', items: ['The training window grows forward.', 'The test fold is always later than training.', 'Shuffled K-fold here leaks the future.', 'Scores are often lower, and more honest.'] },
    },
    {
      type: 'code', title: 'cross_val_score: compare models fairly', lang: 'py', file: 'validate.py',
      code: `from sklearn.model_selection import (StratifiedKFold,
    cross_val_score)
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.dummy import DummyClassifier

cv = StratifiedKFold(n_splits=5, shuffle=True,
                     random_state=42)
models = {
    "baseline": DummyClassifier(strategy="most_frequent"),
    "logreg":   make_pipeline(StandardScaler(),
                              LogisticRegression(C=1.0)),
}
for name, m in models.items():
    s = cross_val_score(m, X_train, y_train, cv=cv,
                        scoring="f1")
    print(f"{name:9} F1 = {s.mean():.3f} ± {s.std():.3f}")`,
      points: ['Same folds for every model: a fair race.', 'Put the scaler inside the pipeline, so each fold fits its own scaler.', 'Always include a dummy baseline.'],
    },
    {
      type: 'mistakes', title: 'Validation mistakes',
      items: [
        { bad: 'Scaling the whole dataset, then cross-validating.', fix: 'The scaler saw the test folds. Put it in a pipeline so it is fitted per fold.' },
        { bad: 'Tuning on the test set until the number looks good.', fix: 'Tune with cross-validation on training data; use the test set once at the end.' },
        { bad: 'Shuffled K-fold on time-ordered data.', fix: 'Use TimeSeriesSplit, so the model never trains on the future.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why use StratifiedKFold for a dataset that is 5% positive?', options: ['It is faster', 'Each fold keeps about 5% positives', 'It removes outliers', 'It balances classes to 50/50'], answer: 1, why: 'Without stratification, some folds might have almost no positives.' },
      { q: 'Where should StandardScaler go when cross-validating?', options: ['Before the split, on all data', 'Inside the pipeline', 'After predicting', 'Only on the test fold'], answer: 1, why: 'Inside a pipeline it is fitted on each training fold only, so nothing leaks.' },
    ] },

    // ---------------- KNN ----------------
    { type: 'divider', n: 22, icon: 'LuCircleDot', topics: ['Predict from the nearest examples', 'Distances: Euclidean, Manhattan, cosine', 'Choosing K with cross-validation', 'Scaling, cost and dimensionality'] },
    {
      type: 'keyidea', icon: 'LuCircleDot',
      statement: 'K-nearest neighbours does not learn a formula. To predict a new point, it finds the K most similar training points and lets them vote, or averages their values.',
      sub: 'Training is just storing the data. All the work happens at prediction time.',
    },
    {
      type: 'diagram', title: 'K = 3: the new point joins the majority',
      visual: { kind: 'boxes', nodes: [
        { id: 'q', x: 42, y: 40, w: 16, h: 18, t: '?', s: 'new point', tone: 'warn' },
        { id: 'a', x: 18, y: 14, w: 14, h: 16, t: 'Spam', tone: 'bad' },
        { id: 'b', x: 66, y: 12, w: 14, h: 16, t: 'Spam', tone: 'bad' },
        { id: 'c', x: 22, y: 72, w: 14, h: 16, t: 'Ham', tone: 'good' },
        { id: 'd', x: 86, y: 70, w: 14, h: 16, t: 'Ham', tone: 'good' },
        { id: 'e', x: 0, y: 44, w: 14, h: 16, t: 'Ham', tone: 'good' },
      ], edges: [{ a: 'q', b: 'a', t: 'd=1.2' }, { a: 'q', b: 'b', t: 'd=1.5' }, { a: 'q', b: 'c', t: 'd=1.9' }] },
      side: { head: 'The vote', items: ['Three nearest: Spam, Spam, Ham.', 'Prediction: Spam, with probability 2/3.', 'Regression: average the 3 neighbours’ values.', 'Odd K avoids ties in two-class problems.'] },
    },
    {
      type: 'table', title: 'Three ways to measure distance',
      head: ['Distance', 'Formula (2 features)', 'Good for'],
      widths: [0.2, 0.4, 0.4],
      rows: [
        ['Euclidean', '√((x₁−y₁)² + (x₂−y₂)²)', 'Continuous features on the same scale; the default'],
        ['Manhattan', '|x₁−y₁| + |x₂−y₂|', 'Grid-like data; less pulled by one large difference'],
        ['Cosine', '1 − (x·y) / (‖x‖‖y‖)', 'Text and embeddings, where direction matters, not length'],
      ],
      note: 'In scikit-learn: KNeighborsClassifier(metric="euclidean" | "manhattan" | "cosine").',
    },
    {
      type: 'compare', title: 'Why scaling matters for KNN', vs: true,
      cols: [
        { head: 'Unscaled', icon: 'LuTriangleAlert', tone: 'bad', items: ['Income in rupees: 20,000 to 2,00,000', 'Age in years: 18 to 70', 'Distance is almost all income', 'Age is effectively ignored'] },
        { head: 'Standardised', icon: 'LuScale', tone: 'good', items: ['Both features have mean 0, std 1', 'Each contributes fairly to distance', 'Scaler fitted inside the pipeline', 'Accuracy often jumps sharply'] },
      ],
      verdict: 'Distance-based models need scaling. Always use make_pipeline(StandardScaler(), KNeighborsClassifier()).',
    },
    {
      type: 'diagram', title: 'Choosing K: accuracy against K',
      visual: { kind: 'chart', type: 'line', title: 'Accuracy against K', xTitle: 'K (number of neighbours)', legend: true, data: [
        { name: 'Training', labels: ['1', '3', '5', '7', '9', '11', '15', '21', '31'], values: [1.0, 0.93, 0.9, 0.89, 0.88, 0.87, 0.86, 0.84, 0.81] },
        { name: 'Cross-validation', labels: ['1', '3', '5', '7', '9', '11', '15', '21', '31'], values: [0.79, 0.83, 0.85, 0.86, 0.86, 0.85, 0.84, 0.82, 0.79] },
      ] },
      side: { head: 'Reading the curve', items: ['K = 1 memorises: training 1.0, validation low.', 'Large K over-smooths: both fall.', 'Pick the best validation score: K = 7 or 9.', 'Illustrative curve; your data will differ.'] },
    },
    {
      type: 'code', title: 'Choose K with cross_val_score', lang: 'py', file: 'knn.py',
      code: `from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import cross_val_score

scores = {}
for k in [1, 3, 5, 7, 9, 11, 15, 21]:
    knn = make_pipeline(StandardScaler(),
                        KNeighborsClassifier(n_neighbors=k))
    s = cross_val_score(knn, X_train, y_train, cv=cv)
    scores[k] = s.mean()
    print(f"K={k:2}  acc={s.mean():.3f} ± {s.std():.3f}")

best_k = max(scores, key=scores.get)
final = make_pipeline(StandardScaler(),
                      KNeighborsClassifier(n_neighbors=best_k))
final.fit(X_train, y_train)
print("test acc", final.score(X_test, y_test))`,
      points: ['Odd K values avoid two-class ties.', 'Refit the best K on all training data.', 'Next week GridSearchCV does this loop for you.'],
    },
    {
      type: 'stat', title: 'The cost of KNN at prediction time',
      lead: 'KNN moves the work from training to prediction:',
      stats: [
        { value: '≈ 0', label: 'Training time: fit() only stores the data' },
        { value: 'O(n·d)', label: 'Per prediction: distance to every one of n rows in d features' },
        { value: '5 × 10⁷', label: 'Operations for one prediction with 1 million rows and 50 features' },
      ],
      note: 'Trees such as KD-tree and ball tree (algorithm="auto") speed this up in low dimensions.',
    },
    {
      type: 'cards', title: 'The curse of dimensionality',
      cards: [
        { icon: 'LuBox', head: 'Space grows fast', text: 'With 100 features, most of the space is empty, so “nearest” neighbours are far away.' },
        { icon: 'LuEqual', head: 'Distances look alike', text: 'In high dimensions the nearest and farthest points end up at similar distances.', tone: 'warn' },
        { icon: 'LuFilter', head: 'Fix: fewer features', text: 'Select useful features or reduce dimensions (PCA, in week 13) before KNN.', tone: 'good' },
        { icon: 'LuShuffle', head: 'Or another model', text: 'Linear models and trees cope with many features far better.', tone: 'sky' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'With K = 1, training accuracy is 100%. Why is that not good news?', options: ['K = 1 is invalid', 'Each point is its own nearest neighbour: memorising', 'Scaling failed', 'The test set leaked'], answer: 1, why: 'The model memorises the training set; check the cross-validation score instead.' },
      { q: 'Which distance suits TF-IDF text vectors best?', options: ['Euclidean', 'Manhattan', 'Cosine', 'Hamming'], answer: 2, why: 'Cosine compares direction, so document length matters less.' },
    ] },
    {
      type: 'lab', title: 'Practice: cross-validate, then choose K', ref: 'T38–39 · T25–26', time: '2 hours',
      goal: 'Cross-validate the logistic model from lab 7, then choose K for KNN on the same data and compare.',
      steps: [
        'Run 5-fold stratified cross-validation on the lab 7 pipeline; report F1 mean ± std.',
        'Add a DummyClassifier baseline with the same folds.',
        'Loop K over 1–21 with a scaled KNN pipeline and plot validation accuracy against K.',
        'Compare the best KNN with logistic regression, then test the winner once.',
      ],
      deliver: 'One notebook with the plot, a three-row comparison table and two sentences on the result.',
      visual: { kind: 'chart', type: 'bar', title: 'F1, 5-fold mean', data: [{ name: 'F1 (5-fold mean)', labels: ['Baseline', 'KNN, K=7', 'LogReg'], values: [0.0, 0.71, 0.76] }] },
    },
  ],
  recap: [
    'Lab 8: confusion matrix, precision, recall, F1, ROC-AUC, AP and a defended threshold.',
    'One split is one noisy sample; K-fold gives a mean and a spread.',
    'Stratify for classification, split by time for ordered data, group by entity when rows repeat.',
    'KNN predicts from the K nearest training points; it needs scaling and suffers in high dimensions.',
    'Choose K, and every hyperparameter from now on, by cross-validation on training data only.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Rerun cross_val_score with three different random_state values. How much does the mean move?', 'Compute a Euclidean and a Manhattan distance by hand for two points.'] },
    { level: 'Core', items: ['KNN regression on a house-price dataset; choose K by cross-validated RMSE.', 'Show the effect of removing StandardScaler from the KNN pipeline.'] },
    { level: 'Stretch', items: ['Use TimeSeriesSplit on a sales dataset and compare it with shuffled K-fold.', 'Time KNN prediction as rows grow from 10,000 to 200,000.'] },
  ],
  next: {
    cards: [
      { icon: 'LuMail', k: 'Next week', t: 'Lab 9 (KNN and Naive Bayes), Naive Bayes for text with TF-IDF, SVM, and lab 10.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 8 notebook pushed to GitHub and signed off.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'If 20% of e-mails are spam and “free” appears in 60% of spam but 5% of ham, how likely is an e-mail with “free” to be spam?' },
    ],
  },
};
