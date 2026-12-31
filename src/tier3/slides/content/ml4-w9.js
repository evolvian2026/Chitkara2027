// Machine Learning, week 9: soft margins, kernels and decision trees. Sessions 26–28.
module.exports = {
  weekTitle: 'Kernels and decision trees',
  outcomes: [
    { icon: 'LuSeparatorVertical', t: 'Explain the soft margin and how C trades margin width against errors.' },
    { icon: 'LuSparkles', t: 'Describe the kernel trick and what gamma does to an RBF boundary.' },
    { icon: 'LuGitBranch', t: 'Grow a decision tree by hand using entropy and information gain.' },
    { icon: 'LuScissors', t: 'Control a tree with depth, leaf size and cost-complexity pruning, chosen by cross-validation.' },
    { icon: 'LuTrees', t: 'Train, visualise and compare a decision tree and a random forest in lab 11.' },
  ],
  roadmap: [
    { icon: 'LuPercent', k: 'Week 8', t: 'Naive Bayes and SVM', s: 'Labs 9 and 10, text classification, margins.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Kernels and decision trees', s: 'Soft margin, RBF, entropy, Gini, pruning.' },
    { icon: 'LuTrees', k: 'Week 10', t: 'Ensembles', s: 'Bagging, random forests, boosting, lab 12.' },
    { icon: 'LuFlaskConical', k: 'Lab 11', t: 'Tree and forest', s: 'Pruning, visualisation, feature importance.' },
  ],
  body: [
    // ---------------- Session 26 ----------------
    { type: 'divider', n: 26, icon: 'LuSparkles', topics: ['Soft margin and C', 'The kernel trick', 'RBF and gamma', 'Decision trees: entropy and information gain'] },
    {
      type: 'compare', title: 'Hard margin or soft margin?', vs: true,
      cols: [
        { head: 'Hard margin', icon: 'LuLock', tone: 'warn', items: ['No point may sit inside the margin', 'Only possible if the classes separate perfectly', 'One outlier can drag the line badly', 'Rare on real data'] },
        { head: 'Soft margin', icon: 'LuSlidersHorizontal', tone: 'good', items: ['Points may cross the margin, at a cost', 'C sets the price of each violation', 'Ignores a few noisy points', 'What SVC actually solves'] },
      ],
      verdict: 'Large C: violations are expensive, so the margin narrows. Small C: violations are cheap, so the margin widens.',
    },
    {
      type: 'keyidea', icon: 'LuSparkles',
      statement: 'Some data cannot be split by a straight line. Add a feature, such as x², and a line in the bigger space becomes a curve in the original one. A kernel does this without ever building the new features.',
      sub: 'The SVM only needs similarities between pairs of points. A kernel computes those similarities as if the data lived in a higher dimension.',
    },
    {
      type: 'diagram', title: 'The kernel trick in one picture',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 0, w: 44, h: 30, t: '1 feature: x', s: 'ham at −3, spam at −1 … 1, ham at 3: no single cut works', tone: 'bad' },
        { id: 'k', x: 56, y: 0, w: 44, h: 30, t: 'Kernel', s: 'k(x, z) = (xz + 1)² gives the same result without building x²', tone: 'sky' },
        { id: 'm', x: 0, y: 42, w: 44, h: 26, t: 'Add x² as a feature', s: 'φ(x) = (x, x²)', tone: 'acc' },
        { id: 'b', x: 56, y: 42, w: 44, h: 26, t: '2 features: (x, x²)', s: 'spam low, ham high: x² = 4 splits them', tone: 'good' },
        { id: 'r', x: 20, y: 80, w: 60, h: 18, t: 'Back in 1D the line becomes two cuts: |x| < 2', tone: 'good' },
      ], edges: [{ a: 'a', b: 'm' }, { a: 'm', b: 'b' }, { a: 'k', b: 'b', dash: true }, { a: 'b', b: 'r' }] },
      side: { head: 'Why it matters', items: ['Curved boundaries, linear maths.', 'RBF acts like infinitely many features.', 'Cost grows with rows, not features.', 'Scaling is essential: kernels use distances.'] },
    },
    {
      type: 'table', title: 'Kernels and their knobs',
      head: ['Kernel', 'Similarity k(x, z)', 'Knobs', 'Boundary'],
      widths: [0.14, 0.34, 0.2, 0.32],
      rows: [
        ['linear', 'x · z', 'C', 'A flat line or plane'],
        ['poly', '(γ x · z + r)ᵈ', 'C, degree d, γ, r', 'Polynomial curves'],
        ['rbf', 'exp(−γ ‖x − z‖²)', 'C, γ', 'Smooth blobs around points'],
      ],
      note: 'RBF similarity is 1 for identical points and falls towards 0 with distance. γ sets how fast it falls.',
    },
    {
      type: 'diagram', title: 'What gamma does (RBF, C = 1)',
      visual: { kind: 'chart', type: 'line', title: 'Accuracy against gamma', xTitle: 'gamma (log scale)', legend: true, data: [
        { name: 'Training', labels: ['0.001', '0.01', '0.1', '1', '10', '100'], values: [0.71, 0.84, 0.91, 0.97, 1.0, 1.0] },
        { name: 'Cross-validation', labels: ['0.001', '0.01', '0.1', '1', '10', '100'], values: [0.7, 0.82, 0.88, 0.86, 0.74, 0.62] },
      ] },
      side: { head: 'Reading it', items: ['Small γ: each point reaches far; boundary nearly linear.', 'Large γ: each point is an island; memorises training data.', 'Tune C and γ together on a log grid.', 'Illustrative curve.'] },
    },
    {
      type: 'keyidea', icon: 'LuGitBranch',
      statement: 'A decision tree asks one yes/no question at a time, such as “income > ₹50,000?”, and splits the data. It picks the question that makes each side as pure as possible, then repeats on each side.',
      sub: 'Trees need no scaling, handle mixed features and can be read by people. They also overfit easily.',
    },
    {
      type: 'diagram', title: 'A small loan-approval tree',
      visual: { kind: 'tree', nodes: ['income > 50k?', 'credit ok?', 'debt < 30%?', 'Reject', 'Approve', 'Reject', 'Approve'], hot: [0], soft: [4, 6] },
      side: { head: 'How to read it', items: ['Left branch: no. Right branch: yes.', 'Internal nodes ask; leaves answer.', 'A path from root to leaf is a rule.', 'Depth 2 here: at most two questions.'] },
    },
    {
      type: 'table', title: 'Information gain by hand',
      head: ['Node', 'Yes / No', 'Entropy', 'Working'],
      widths: [0.22, 0.14, 0.14, 0.5],
      rows: [
        ['Parent (10 applicants)', '6 / 4', '0.971', '−0.6 log₂ 0.6 − 0.4 log₂ 0.4'],
        ['income > 50k: yes (5)', '5 / 0', '0', 'Pure: everyone approved'],
        ['income > 50k: no (5)', '1 / 4', '0.722', '−0.2 log₂ 0.2 − 0.8 log₂ 0.8'],
        ['After the split', '', '0.361', '0.5 × 0 + 0.5 × 0.722 (weighted by size)'],
        ['Information gain', '', '0.610', '0.971 − 0.361: the tree picks the largest gain'],
      ],
      note: 'Entropy is 0 for a pure node and 1 for a 50/50 split of two classes.',
    },
    {
      type: 'code', title: 'Entropy and information gain in Python', lang: 'py', file: 'gain.py',
      code: `import numpy as np

def entropy(labels):
    _, counts = np.unique(labels, return_counts=True)
    p = counts / counts.sum()
    return -(p * np.log2(p)).sum()

def info_gain(y, mask):
    """mask is True where the split question says yes."""
    left, right = y[mask], y[~mask]
    w = len(left) / len(y)
    after = w * entropy(left) + (1 - w) * entropy(right)
    return entropy(y) - after

y      = np.array([1, 1, 1, 1, 1, 1, 0, 0, 0, 0])  # 6 yes
income = np.array([1, 1, 1, 1, 1, 0, 0, 0, 0, 0], dtype=bool)

print(round(entropy(y), 3))             # 0.971
print(round(info_gain(y, income), 3))   # 0.61`,
      points: ['The same numbers as the hand calculation.', 'A tree tries every feature and threshold.', 'It keeps the split with the highest gain.'],
    },
    { type: 'quiz', questions: [
      { q: 'An RBF SVM scores 1.00 on training and 0.62 on CV. What next?', options: ['Increase gamma', 'Decrease gamma or C', 'Remove scaling', 'Switch to a hard margin'], answer: 1, why: 'The boundary is memorising points; a smaller gamma or C smooths it.' },
      { q: 'What is the entropy of a node with 5 yes and 5 no?', options: ['0', '0.5', '1', '2'], answer: 2, why: 'A 50/50 split of two classes is maximally impure: entropy 1.' },
    ] },

    // ---------------- Session 27 ----------------
    { type: 'divider', n: 27, icon: 'LuScissors', topics: ['Gini index', 'Regression trees', 'Depth, leaf size and pruning', 'Visualising trees; instability'] },
    {
      type: 'compare', title: 'Entropy or Gini?', vs: true,
      cols: [
        { head: 'Entropy', icon: 'LuSigma', tone: 'sky', items: ['−Σ p log₂ p', 'From information theory', '6/4 node: 0.971', 'Slightly slower (logarithms)'] },
        { head: 'Gini impurity', icon: 'LuPercent', tone: 'good', items: ['1 − Σ p²', 'Chance two random picks differ in class', '6/4 node: 1 − 0.36 − 0.16 = 0.48', 'scikit-learn’s default'] },
      ],
      verdict: 'They choose the same split almost every time. Use the default (Gini) and tune depth instead.',
    },
    {
      type: 'table', title: 'The knobs that stop a tree overfitting',
      head: ['Parameter', 'What it limits', 'Typical values'],
      widths: [0.26, 0.44, 0.3],
      rows: [
        ['max_depth', 'How many questions in a row', '3 to 10'],
        ['min_samples_split', 'Smallest node that may be split', '10 to 50'],
        ['min_samples_leaf', 'Smallest allowed leaf', '5 to 20'],
        ['max_leaf_nodes', 'Total number of leaves', '10 to 100'],
        ['ccp_alpha', 'Cost-complexity pruning: removes weak branches after growing', 'Chosen from the pruning path'],
      ],
      note: 'With no limits, a tree grows until every leaf is pure: 100% training accuracy and poor generalisation.',
    },
    {
      type: 'diagram', title: 'Depth against accuracy',
      visual: { kind: 'chart', type: 'line', title: 'Decision tree accuracy by max_depth', xTitle: 'max_depth', legend: true, data: [
        { name: 'Training', labels: ['1', '2', '3', '4', '6', '8', '12', 'None'], values: [0.72, 0.8, 0.85, 0.88, 0.93, 0.97, 0.99, 1.0] },
        { name: 'Cross-validation', labels: ['1', '2', '3', '4', '6', '8', '12', 'None'], values: [0.71, 0.79, 0.83, 0.85, 0.84, 0.81, 0.78, 0.76] },
      ] },
      side: { head: 'The pattern', items: ['Shallow: both scores low (underfit).', 'Depth 4: best validation score here.', 'Deeper: training climbs to 1.0, CV falls.', 'Illustrative; your data sets the peak.'] },
    },
    {
      type: 'code', title: 'Pruning with cost-complexity alpha', lang: 'py', file: 'prune.py',
      code: `from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import cross_val_score

full = DecisionTreeClassifier(random_state=42)
path = full.cost_complexity_pruning_path(X_train, y_train)
alphas = path.ccp_alphas[:-1]     # the last prunes to a stump

scores = []
for a in alphas:
    tree = DecisionTreeClassifier(ccp_alpha=a, random_state=42)
    scores.append(cross_val_score(tree, X_train, y_train,
                                  cv=cv).mean())

best_alpha = alphas[int(np.argmax(scores))]
pruned = DecisionTreeClassifier(ccp_alpha=best_alpha,
                                random_state=42)
pruned.fit(X_train, y_train)
print(f"alpha={best_alpha:.4f}  leaves={pruned.get_n_leaves()}")
print("CV accuracy", round(max(scores), 3))`,
      points: ['Grow fully, then cut back the weakest branches.', 'Each alpha gives a smaller tree.', 'Pick alpha by cross-validation, not training score.'],
    },
    {
      type: 'code', title: 'Read a tree, and grow one for numbers', lang: 'py', file: 'inspect.py',
      code: `from sklearn.tree import (export_text, plot_tree,
                          DecisionTreeRegressor)
import matplotlib.pyplot as plt

print(export_text(pruned, feature_names=list(X.columns)))
# |--- income <= 50.50
# |   |--- credit_score <= 640.00
# |   |   |--- class: reject
# ...

plt.figure(figsize=(12, 6))
plot_tree(pruned, feature_names=X.columns,
          class_names=["reject", "approve"],
          filled=True, max_depth=3)
plt.show()

# regression tree: each leaf predicts the mean of its rows
reg = DecisionTreeRegressor(max_depth=3, min_samples_leaf=10)
reg.fit(Xr_train, yr_train)
rmse = root_mean_squared_error(yr_test, reg.predict(Xr_test))
print("test RMSE", round(rmse, 2))`,
      points: ['export_text prints the rules as text.', 'filled=True colours nodes by class.', 'Regression splits minimise squared error.'],
    },
    {
      type: 'diagram', title: 'A regression tree predicts in steps',
      visual: { kind: 'chart', type: 'line', title: 'Rent against area (illustrative)', xTitle: 'Area (sq ft)', legend: true, data: [
        { name: 'Actual rent (₹k)', labels: ['400', '500', '600', '700', '800', '900', '1000', '1100'], values: [9, 11, 12, 15, 17, 18, 22, 24] },
        { name: 'Tree, depth 2', labels: ['400', '500', '600', '700', '800', '900', '1000', '1100'], values: [10.7, 10.7, 10.7, 16.7, 16.7, 16.7, 23, 23] },
      ] },
      side: { head: 'What you see', items: ['Each leaf is one flat step: the mean of its rows.', 'More depth: more, smaller steps.', 'Cannot predict beyond the training range.', 'Ensembles smooth the steps (week 10).'] },
    },
    {
      type: 'cards', title: 'Trees: strengths and weaknesses',
      cards: [
        { icon: 'LuEye', head: 'Readable', text: 'Rules a manager can follow; good for explaining decisions.' },
        { icon: 'LuRuler', head: 'No scaling', text: 'Splits compare one feature to a threshold; units do not matter.' },
        { icon: 'LuShuffle', head: 'Unstable', text: 'Change a few rows and the whole tree can change.' },
        { icon: 'LuTable2', head: 'Boxy', text: 'Axis-aligned splits approximate diagonal boundaries poorly.' },
      ],
    },
    {
      type: 'mistakes', title: 'Decision tree mistakes',
      items: [
        { bad: 'Reporting 100% training accuracy as success.', fix: 'An unlimited tree memorises. Report cross-validated scores.' },
        { bad: 'Choosing max_depth by test-set score.', fix: 'That leaks the test set. Tune with cross-validation on training data.' },
        { bad: 'Trusting one tree’s structure as “the truth”.', fix: 'Trees are unstable. Check with resampling or use a forest.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What is the Gini impurity of a node with 8 yes and 2 no?', options: ['0.20', '0.32', '0.50', '0.72'], answer: 1, why: '1 − 0.8² − 0.2² = 1 − 0.64 − 0.04 = 0.32.' },
      { q: 'Which change makes a tree simpler?', options: ['Larger max_depth', 'Smaller min_samples_leaf', 'Larger ccp_alpha', 'ccp_alpha = 0'], answer: 2, why: 'A larger alpha prunes more branches.' },
    ] },

    // ---------------- Session 28 ----------------
    { type: 'divider', n: 28, icon: 'LuTrees', topics: ['Lab 11 brief', 'Train, prune and visualise a tree', 'A first random forest', 'Feature importance'] },
    {
      type: 'steps', title: 'Lab 11 in four parts',
      steps: [
        { icon: 'LuGitBranch', head: 'Baseline tree', text: 'Unlimited tree: record training and CV accuracy and the number of leaves.' },
        { icon: 'LuScissors', head: 'Prune', text: 'Tune max_depth and ccp_alpha with 5-fold CV; plot both curves.' },
        { icon: 'LuTrees', head: 'Forest', text: 'RandomForestClassifier with 300 trees on the same split.' },
        { icon: 'LuChartColumn', head: 'Explain', text: 'Plot feature importances; write three sentences on what drives predictions.' },
      ],
    },
    {
      type: 'code', title: 'A first random forest', lang: 'py', file: 'lab11.ipynb',
      code: `from sklearn.ensemble import RandomForestClassifier

forest = RandomForestClassifier(
    n_estimators=300,        # number of trees
    max_features="sqrt",     # features tried at each split
    min_samples_leaf=2,
    n_jobs=-1,
    random_state=42,
)
for name, model in [("tree", pruned), ("forest", forest)]:
    s = cross_val_score(model, X_train, y_train, cv=cv)
    print(f"{name:7s} {s.mean():.3f} ± {s.std():.3f}")

forest.fit(X_train, y_train)
imp = pd.Series(forest.feature_importances_, index=X.columns)
imp.sort_values().plot.barh(title="Feature importance")`,
      points: ['Many deep trees, each on a bootstrap sample.', 'Averaging cancels each tree’s errors.', 'Note the smaller ± std: more stable.'],
    },
    {
      type: 'diagram', title: 'Feature importance from the forest',
      visual: { kind: 'chart', type: 'bar', title: 'Importance (illustrative loan data)', data: [{ name: 'Importance', labels: ['income', 'credit', 'debt %', 'age', 'tenure', 'city'], values: [0.34, 0.27, 0.19, 0.09, 0.07, 0.04] }] },
      side: { head: 'Read with care', items: ['Impurity importance sums to 1.', 'It favours features with many distinct values.', 'Correlated features share credit.', 'Permutation importance is a fairer check.'] },
    },
    {
      type: 'table', title: 'Lab 11: what the marker looks for',
      head: ['Part', 'Evidence', 'Marks'],
      widths: [0.24, 0.58, 0.18],
      rows: [
        ['Baseline tree', 'Training vs CV accuracy and leaf count', '2'],
        ['Pruning', 'Depth and alpha curves; chosen values justified', '3'],
        ['Visualisation', 'plot_tree to depth 3 and export_text rules', '2'],
        ['Forest and importance', 'CV comparison table and importance plot with comments', '3'],
      ],
    },
    {
      type: 'lab', title: 'Lab 11: decision tree and random forest', ref: 'Lab 11', time: '2 hours',
      goal: 'Train, prune and visualise a decision tree, then compare it with a random forest and explain the feature importances.',
      steps: [
        'Fit an unlimited tree; report training and CV accuracy.',
        'Tune max_depth and ccp_alpha by 5-fold CV; plot the curves.',
        'Visualise the pruned tree to depth 3 and print its rules.',
        'Fit a 300-tree forest; compare scores and plot importances.',
      ],
      deliver: 'lab11.ipynb pushed to GitHub with plots and a comparison table; trainer sign-off.',
      visual: { kind: 'chart', type: 'bar', title: 'CV accuracy', data: [{ name: 'CV accuracy', labels: ['Full tree', 'Pruned tree', 'Forest'], values: [0.76, 0.85, 0.89] }] },
    },
  ],
  recap: [
    'The soft margin lets points cross at a price set by C.',
    'Kernels give curved boundaries; RBF’s gamma sets how far each point reaches.',
    'Trees split to maximise information gain (entropy) or reduce Gini impurity.',
    'Limit depth or leaf size, or prune with ccp_alpha, chosen by cross-validation.',
    'Single trees are readable but unstable; forests average many trees for accuracy.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Compute entropy and Gini for a 7/3 node by hand.', 'Draw the tree that export_text prints for your lab 11 model.'] },
    { level: 'Core', items: ['Find the best split on a 12-row table by hand; check with scikit-learn.', 'Grid-search C and gamma for an RBF SVM; plot a heatmap.'] },
    { level: 'Stretch', items: ['Write a depth-2 decision tree from scratch with NumPy.', 'Compare impurity and permutation importance on your data.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTrees', k: 'Next week', t: 'Bagging, random forests and out-of-bag error, then boosting with XGBoost and LightGBM in lab 12.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 11 pushed to GitHub and signed off.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Why might 300 slightly different trees vote better than one carefully tuned tree?' },
    ],
  },
};
