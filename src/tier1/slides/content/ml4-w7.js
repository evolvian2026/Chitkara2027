// Tier 1 · Machine Learning, week 7: KNN, Naive Bayes and decision trees. Lectures 19–21.
module.exports = {
  weekTitle: 'KNN, Naive Bayes and trees',
  outcomes: [
    { icon: 'LuUsers', t: 'Classify with k-nearest neighbours, choose k, and explain why features must be scaled.' },
    { icon: 'LuRuler', t: 'Compute Euclidean and Manhattan distances by hand and pick a metric that fits the data.' },
    { icon: 'LuPercent', t: 'Apply Bayes’ theorem, and use Gaussian and multinomial Naive Bayes on numbers and text.' },
    { icon: 'LuTrees', t: 'Grow a decision tree from Gini splits, and control overfitting with depth and pruning.' },
    { icon: 'LuScale', t: 'Compare three classifiers fairly with cross-validation and the same metrics.' },
  ],
  roadmap: [
    { icon: 'LuSplit', k: 'Week 6', t: 'Classification', s: 'Logistic regression, metrics, ROC-AUC.' },
    { icon: 'LuMapPin', k: 'This week', t: 'KNN, Naive Bayes, trees', s: 'Three more classifiers, compared fairly.' },
    { icon: 'LuTrees', k: 'Week 8', t: 'Ensembles', s: 'Forests, boosting; mid-semester test.' },
    { icon: 'LuBrain', k: 'Weeks 9–16', t: 'Features to deployment', s: 'Features, clustering, deep learning, MLOps.' },
  ],
  body: [
    // ---------------- Lecture 19 ----------------
    { type: 'divider', n: 19, icon: 'LuUsers', topics: ['The nearest-neighbour idea', 'Distance metrics', 'Why scaling matters', 'Choosing k'] },
    {
      type: 'keyidea', icon: 'LuUsers', title: 'You are probably like your neighbours',
      statement: 'k-nearest neighbours stores the training data and learns nothing up front. To classify a new point it finds the k closest training points and takes a vote.',
      sub: 'Training is instant; prediction does the work, so it slows down as the data grows.',
    },
    {
      type: 'table', title: 'Worked example: will this student drop? (illustrative)',
      head: ['Student', 'Attendance %', 'Quiz avg', 'Dropped?', 'Distance to new (70, 60)'],
      widths: [0.16, 0.18, 0.16, 0.16, 0.34],
      firstBold: true,
      rows: [
        ['Meera', '68', '64', 'Yes', '4.5  · nearest'],
        ['Ravi', '75', '58', 'No', '5.4  · 2nd'],
        ['Neel', '61', '52', 'Yes', '12.0 · 3rd'],
        ['Kabir', '80', '70', 'No', '14.1'],
        ['Isha', '55', '40', 'Yes', '25.0'],
        ['Asha', '92', '85', 'No', '33.3'],
      ],
      note: 'k = 3: Meera, Ravi and Neel vote yes, no, yes. Prediction: likely to drop (2 of 3).',
    },
    {
      type: 'table', title: 'Distance metrics',
      head: ['Metric', 'Formula (2 features)', 'New vs Meera', 'Use when'],
      widths: [0.18, 0.32, 0.18, 0.32],
      firstBold: true,
      rows: [
        ['Euclidean', '√((x₁−x₂)² + (y₁−y₂)²)', '√(4+16) = 4.5', 'Default; straight-line distance'],
        ['Manhattan', '|x₁−x₂| + |y₁−y₂|', '2 + 4 = 6', 'Grid-like data; less hit by one big gap'],
        ['Cosine', '1 − cos(angle)', '—', 'Text and counts: direction matters, not size'],
      ],
      note: 'In scikit-learn: KNeighborsClassifier(metric="euclidean") is the default (minkowski, p=2).',
    },
    {
      type: 'compare', title: 'Why scaling matters: the same three students',
      cols: [
        { head: 'Raw units', icon: 'LuTriangleAlert', tone: 'bad', items: ['New: 71% attendance, ₹3.05 lakh income', 'A: 95%, ₹3.06 lakh → distance ≈ 1,000', 'B: 72%, ₹3.40 lakh → distance ≈ 35,000', 'A wins: income swamps attendance'] },
        { head: 'Standardised', icon: 'LuCircleCheck', tone: 'good', items: ['Each feature: mean 0, std 1', 'A: attendance gap is 1.6 std → 1.6', 'B: gaps of 0.07 and 0.18 std → 0.19', 'B wins: both features count'] },
      ],
      verdict: 'Distance-based models need StandardScaler (or MinMaxScaler) in the pipeline. Illustrative figures.',
    },
    {
      type: 'code', title: 'KNN in a pipeline, k chosen by cross-validation', lang: 'python', file: 'knn.py',
      code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import GridSearchCV

pipe = make_pipeline(StandardScaler(), KNeighborsClassifier())
grid = GridSearchCV(
    pipe,
    {"kneighborsclassifier__n_neighbors": [1, 3, 5, 9, 15, 25, 51],
     "kneighborsclassifier__weights": ["uniform", "distance"]},
    cv=5, scoring="f1")
grid.fit(X_tr, y_tr)
print(grid.best_params_, round(grid.best_score_, 3))`,
      codeW: 8.6,
      points: ['The scaler is fitted inside each fold: no leakage.', 'Odd k avoids ties in two-class votes.', 'weights="distance" lets closer points count more.', 'Score on the test set only once, at the end.'],
    },
    {
      type: 'diagram', title: 'Choosing k: too small memorises, too big blurs',
      visual: { kind: 'chart', type: 'line', data: [
        { name: 'training accuracy', labels: ['1', '3', '5', '9', '15', '25', '51'], values: [100, 94, 93, 91, 91, 90, 89] },
        { name: 'cross-validation accuracy', labels: ['1', '3', '5', '9', '15', '25', '51'], values: [89, 90, 90, 91, 90, 90, 86] },
      ], yTitle: 'Accuracy % (synthetic data)' },
      side: { head: 'Reading the curve', items: ['x-axis: k.', 'k = 1: perfect on training data, a sign of overfitting.', 'Validation is flat from 3 to 25 here.', 'Very large k: every point looks like the majority.'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'In the worked example, with k = 1, what is the prediction for the new student?', options: ['Stays (Ravi)', 'Drops (Meera)', 'A tie', 'Cannot tell'], answer: 1, why: 'Meera is the single nearest point, at 4.5, and she dropped.' },
        { q: 'Why does KNN need feature scaling?', options: ['To train faster', 'Large-unit features dominate the distance', 'scikit-learn requires it', 'It reduces k'], answer: 1, why: 'Distance adds raw gaps; a rupee column would outweigh a percentage column.' },
      ],
    },
    // ---------------- Lecture 20 ----------------
    { type: 'divider', n: 20, icon: 'LuPercent', topics: ['Bayes’ theorem', 'The naive assumption', 'Gaussian and multinomial NB', 'Text classification'] },
    {
      type: 'keyidea', icon: 'LuPercent', title: 'Bayes’ theorem: update a belief with evidence',
      statement: 'P(class | evidence) = P(evidence | class) × P(class) ÷ P(evidence). Start with how common the class is, then scale by how well the evidence fits it.',
      sub: 'The prior P(class) matters: rare classes stay unlikely unless the evidence is strong.',
    },
    {
      type: 'table', title: 'Worked example: is a message spam if it says “free”?',
      head: ['Quantity', 'Value', 'Where it comes from'],
      widths: [0.3, 0.2, 0.5],
      firstBold: true,
      rows: [
        ['P(spam)', '0.20', '20% of past messages were spam'],
        ['P(“free” | spam)', '0.50', 'Half of spam messages contain “free”'],
        ['P(“free” | not spam)', '0.05', '5% of normal messages contain it'],
        ['P(“free”)', '0.2×0.5 + 0.8×0.05 = 0.14', 'All the ways to see “free”'],
        ['P(spam | “free”)', '0.10 ÷ 0.14 ≈ 0.71', 'The answer: 71%'],
      ],
      note: 'Illustrative numbers. One word lifts the chance from 20% to 71%; more words push it further.',
    },
    {
      type: 'diagram', title: 'The naive part: features vote independently',
      visual: { kind: 'flow', steps: [{ t: 'Prior', s: 'P(spam) = 0.2' }, { t: '× word 1', s: 'P(“free” | spam)' }, { t: '× word 2', s: 'P(“win” | spam)' }, { t: '× word n', s: '…' }, { t: 'Compare', s: 'largest score wins' }] },
      side: { head: 'Why it still works', items: ['Assumes features are independent given the class.', 'Almost never true, yet the ranking is often right.', 'Fast: one pass to count; works with little data.', 'Probabilities are often over-confident.'] },
    },
    {
      type: 'table', title: 'Which Naive Bayes?',
      head: ['Variant', 'Features', 'Typical data'],
      widths: [0.25, 0.35, 0.4],
      firstBold: true,
      rows: [
        ['GaussianNB', 'Continuous numbers', 'Marks, sensor readings, measurements'],
        ['MultinomialNB', 'Counts', 'Word counts in messages and tickets'],
        ['BernoulliNB', 'Yes / no flags', 'Word present or absent'],
        ['ComplementNB', 'Counts, imbalanced', 'Text where one class dominates'],
      ],
      note: 'MultinomialNB uses alpha=1.0 smoothing by default, so an unseen word does not zero out a class.',
    },
    {
      type: 'code', title: 'Routing helpdesk tickets with MultinomialNB', lang: 'python', file: 'tickets.py',
      code: `from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline

msgs = ["hostel water not working", "fee receipt not received",
        "room fan broken hostel",   "pay fee online error",
        "hostel wifi down",         "late fee waiver request"]
team = ["hostel", "fees", "hostel", "fees", "hostel", "fees"]

clf = make_pipeline(CountVectorizer(), MultinomialNB())
clf.fit(msgs, team)
print(clf.predict(["fee not paid yet", "hostel room light broken"]))
# ['fees' 'hostel']   P(fees) = 0.79 and 0.05`,
      codeW: 8.4,
      points: ['CountVectorizer turns text into word counts.', 'Six examples are enough to see the idea.', 'Real systems need hundreds per class.', 'predict_proba shows how sure it is.'],
    },
    {
      type: 'mistakes', title: 'Naive Bayes mistakes',
      items: [
        { bad: 'GaussianNB on word counts.', fix: 'Counts → MultinomialNB.' },
        { bad: 'Trusting 0.99 probabilities.', fix: 'Rank with them; calibrate before using as risk.' },
        { bad: 'alpha=0 smoothing.', fix: 'Keep alpha > 0 so unseen words are safe.' },
        { bad: 'Fitting the vectorizer on all data.', fix: 'Put it in the pipeline; fit on training only.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'With the spam numbers, P(spam) rises from 0.2 to about 0.71 after seeing “free”. What is 0.2 called?', options: ['Likelihood', 'Prior', 'Posterior', 'Evidence'], answer: 1, why: 'The prior is the belief before the evidence; 0.71 is the posterior.' },
        { q: 'Which variant fits word counts in support tickets?', options: ['GaussianNB', 'MultinomialNB', 'LinearRegression', 'KNN with Euclidean'], answer: 1, why: 'Multinomial NB models counts of each word per class.' },
      ],
    },
    // ---------------- Lecture 21 ----------------
    { type: 'divider', n: 21, icon: 'LuTrees', topics: ['How a tree splits', 'Gini impurity', 'Depth and overfitting', 'Pruning; comparing three classifiers'] },
    {
      type: 'diagram', title: 'A decision tree is a flowchart learned from data',
      visual: { kind: 'boxes', nodes: [
        { id: 'r', x: 32, y: 4, w: 36, h: 20, t: 'Attendance < 70%?', s: '10 students · Gini 0.48', tone: 'acc' },
        { id: 'l', x: 4, y: 42, w: 36, h: 20, t: 'Quiz avg < 50?', s: '4 students · Gini 0.38' },
        { id: 'rl', x: 62, y: 42, w: 34, h: 20, t: 'Leaf: stays', s: '6 · 5 stay, 1 drops', tone: 'good' },
        { id: 'a', x: 0, y: 78, w: 22, h: 18, t: 'Leaf: drops', s: '3 · all drop', tone: 'bad' },
        { id: 'b', x: 26, y: 78, w: 22, h: 18, t: 'Leaf: stays', s: '1 · stays', tone: 'good' },
      ], edges: [{ a: 'r', b: 'l', t: 'yes' }, { a: 'r', b: 'rl', t: 'no' }, { a: 'l', b: 'a', t: 'yes' }, { a: 'l', b: 'b', t: 'no' }] },
      side: { head: 'How to read it', items: ['Each node asks one yes/no question.', 'Leaves hold the prediction.', 'No scaling needed: only order matters.', 'Easy to explain to a non-expert.'] },
    },
    {
      type: 'table', title: 'Choosing the first split with Gini impurity',
      head: ['Node', 'Stay / drop', 'Gini = 1 − Σp²', 'Share of rows'],
      widths: [0.3, 0.2, 0.3, 0.2],
      firstBold: true,
      rows: [
        ['Before the split', '6 / 4', '1 − 0.36 − 0.16 = 0.48', '10 of 10'],
        ['Attendance < 70%: yes', '1 / 3', '1 − 0.0625 − 0.5625 = 0.375', '4 of 10'],
        ['Attendance < 70%: no', '5 / 1', '1 − 0.694 − 0.028 = 0.278', '6 of 10'],
        ['Weighted after', '—', '0.4 × 0.375 + 0.6 × 0.278 = 0.317', '—'],
        ['Gain', '—', '0.48 − 0.317 = 0.163', 'The tree picks the split with the biggest gain'],
      ],
      note: 'Gini 0 means a pure node. criterion="entropy" works the same way with a different formula.',
    },
    {
      type: 'code', title: 'A tree you can read', lang: 'python', file: 'tree.py',
      code: `from sklearn.tree import DecisionTreeClassifier, export_text

tree = DecisionTreeClassifier(max_depth=3, min_samples_leaf=20,
                              random_state=42)
tree.fit(X_tr, y_tr)
print(export_text(tree, feature_names=list(X_tr.columns)))
print(dict(zip(X_tr.columns, tree.feature_importances_.round(2))))

# |--- attendance_pct <= 69.50
# |   |--- quiz_avg <= 48.25
# |   |   |--- class: 1
# ...`,
      codeW: 8.4,
      points: ['export_text prints the rules.', 'feature_importances_ sums to 1.', 'No StandardScaler needed.', 'Set random_state for repeatable trees.'],
    },
    {
      type: 'diagram', title: 'Depth and overfitting',
      visual: { kind: 'chart', type: 'line', data: [
        { name: 'training accuracy', labels: ['1', '2', '3', '4', '5', '6', '8', '10', 'none'], values: [85, 88, 90, 92, 93, 94, 97, 99, 100] },
        { name: 'test accuracy', labels: ['1', '2', '3', '4', '5', '6', '8', '10', 'none'], values: [77, 82, 81, 83, 83, 84, 87, 85, 87] },
      ], yTitle: 'Accuracy % (synthetic data)' },
      side: { head: 'What to see', items: ['x-axis: max_depth.', 'Unlimited depth: 100% on training data.', 'The gap is overfitting.', 'One tree is unstable; week 8 fixes that with forests.'] },
    },
    {
      type: 'table', title: 'Controlling a tree: pre- and post-pruning',
      head: ['Setting', 'What it limits', 'Starting point'],
      widths: [0.3, 0.4, 0.3],
      firstBold: true,
      rows: [
        ['max_depth', 'How many questions deep', '3 to 8'],
        ['min_samples_leaf', 'Smallest leaf allowed', '1–5% of rows'],
        ['min_samples_split', 'Rows needed to split a node', '2 × min_samples_leaf'],
        ['max_features', 'Features tried at each split', 'All (forests use fewer)'],
        ['ccp_alpha', 'Cost-complexity pruning after growing', 'Tune with cv on cost_complexity_pruning_path'],
      ],
    },
    {
      type: 'table', title: 'Comparing three classifiers fairly (synthetic data)',
      head: ['Model', 'CV accuracy', 'CV F1', 'Needs scaling', 'Explain to a dean'],
      widths: [0.24, 0.16, 0.14, 0.18, 0.28],
      firstBold: true,
      rows: [
        ['KNN (k = 15)', '0.90', '0.89', 'Yes', 'Similar past students'],
        ['Gaussian Naive Bayes', '0.86', '0.85', 'No', 'Probabilities per feature'],
        ['Decision tree (depth 5)', '0.86', '0.86', 'No', 'Easiest: a flowchart'],
        ['Logistic regression (week 6)', '0.87', '0.86', 'Yes', 'Weights per feature'],
      ],
      note: '600 synthetic rows, 5-fold cross-validation on the training split, same folds for every model. Your data will rank them differently.',
    },
    {
      type: 'code', title: 'One loop, same folds, same metrics', lang: 'python', file: 'compare.py',
      code: `from sklearn.model_selection import StratifiedKFold, cross_validate

models = {
    "knn":    make_pipeline(StandardScaler(), KNeighborsClassifier(15)),
    "nb":     GaussianNB(),
    "tree":   DecisionTreeClassifier(max_depth=5, random_state=0),
    "logreg": make_pipeline(StandardScaler(), LogisticRegression()),
}
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
for name, model in models.items():
    r = cross_validate(model, X_tr, y_tr, cv=cv,
                       scoring=["accuracy", "f1"])
    print(f"{name:7} acc={r['test_accuracy'].mean():.3f} "
          f"f1={r['test_f1'].mean():.3f}")`,
      codeW: 8.6,
      points: ['One cv object: identical folds.', 'Same metrics for every model.', 'Pick on validation, report on test.', 'Write down why you chose it.'],
    },
    {
      type: 'lab', title: 'Compare three classifiers', ref: 'L21 practice', time: '60 min',
      goal: 'On students.csv, compare KNN, Naive Bayes and a decision tree against week 6’s logistic regression, and recommend one.',
      steps: [
        'Tune k for KNN with GridSearchCV (scaled pipeline).',
        'Fit GaussianNB; tune max_depth and min_samples_leaf for the tree.',
        'Run all four through one StratifiedKFold; record accuracy, F1, recall.',
        'Write five lines: which model, why, and its main risk.',
      ],
      deliver: 'Notebook with one comparison table and a short recommendation.',
      visual: { kind: 'terminal', title: 'compare.py', lines: ['knn     acc=0.898 f1=0.892', 'nb      acc=0.858 f1=0.852', 'tree    acc=0.864 f1=0.862', 'logreg  acc=0.867 f1=0.860', 'pick: knn (recall check next)'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'A node holds 5 stayed and 5 dropped. Its Gini impurity is:', options: ['0', '0.25', '0.5', '1'], answer: 2, why: '1 − 0.5² − 0.5² = 0.5, the worst case for two classes.' },
        { q: 'An unlimited-depth tree scores 100% on training data and 87% on test. Best first fix?', options: ['Add more depth', 'Limit max_depth or raise min_samples_leaf', 'Scale the features', 'Switch to Gini'], answer: 1, why: 'The gap is overfitting; pruning settings limit how far the tree memorises.' },
      ],
    },
  ],
  recap: [
    'KNN votes among the k closest training points; scale features and pick k by cross-validation.',
    'Euclidean is the default distance; Manhattan and cosine suit other kinds of data.',
    'Bayes: posterior ∝ likelihood × prior; Naive Bayes multiplies one likelihood per feature.',
    'Trees split on the feature that cuts Gini impurity most; depth limits and pruning stop memorising.',
    'Compare models on the same folds and metrics, then explain the pick in plain words.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Redo the k = 3 vote by hand.', 'Compute one Gini split.'] },
    { level: 'Core', items: ['Tune k and tree depth with CV.', 'Comparison table of four models.'] },
    { level: 'Stretch', items: ['Prune with ccp_alpha.', 'Plot KNN’s decision boundary.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTrees', k: 'Next week', t: 'Ensembles: bagging and random forests, then gradient boosting with XGBoost or LightGBM; mid-semester test.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Lab sign-off: three classifiers compared, with a written recommendation.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Ask five friends the same question and average their answers. Why is the average often better?' },
    ],
  },
};
