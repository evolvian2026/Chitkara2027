// Machine Learning, week 8: Naive Bayes and SVM. Sessions: Lab 9, Naive Bayes and SVM, Lab 10.
module.exports = {
  weekTitle: 'Naive Bayes and SVM',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Complete lab 9: KNN for classification and regression with K chosen by cross-validation.' },
    { icon: 'LuPercent', t: 'Apply Bayes’ theorem and explain the “naive” independence assumption.' },
    { icon: 'LuMail', t: 'Build a spam classifier with TF-IDF features and multinomial Naive Bayes.' },
    { icon: 'LuSeparatorVertical', t: 'Explain maximum margin, support vectors and what C controls in an SVM.' },
    { icon: 'LuSlidersHorizontal', t: 'Tune C and gamma with GridSearchCV and read the result.' },
  ],
  roadmap: [
    { icon: 'LuCircleDot', k: 'Week 7', t: 'Cross-validation and KNN', s: 'K-fold, stratified and time splits; nearest neighbours.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Naive Bayes and SVM', s: 'Labs 9 and 10, text classification, margins.' },
    { icon: 'LuGitBranch', k: 'Week 9', t: 'Kernels and decision trees', s: 'Soft margin, kernels, trees, random forest lab.' },
    { icon: 'LuFlaskConical', k: 'Labs 9–10', t: 'KNN, Naive Bayes, SVM', s: 'Two notebooks pushed to GitHub.' },
  ],
  body: [
    // ---------------- Lab 9 ----------------
    { type: 'divider', n: 23, icon: 'LuClipboardCheck', topics: ['Lab 9 brief', 'KNN classification and regression', 'Choosing K by cross-validation', 'Naive Bayes for text'] },
    {
      type: 'steps', title: 'Lab 9 in four parts',
      steps: [
        { icon: 'LuCircleDot', head: 'KNN classifier', text: 'Scaled pipeline; choose K from 1–25 with 5-fold stratified cross-validation.' },
        { icon: 'LuChartLine', head: 'KNN regressor', text: 'Same idea for a numeric target; choose K by cross-validated RMSE.' },
        { icon: 'LuMail', head: 'Naive Bayes', text: 'TF-IDF and MultinomialNB on an SMS spam dataset.' },
        { icon: 'LuTable', head: 'Compare', text: 'One table: model, CV score ± std, test score, training time.' },
      ],
    },
    {
      type: 'code', title: 'KNN regression with cross-validated RMSE', lang: 'py', file: 'lab9.ipynb',
      code: `from sklearn.neighbors import KNeighborsRegressor
from sklearn.model_selection import KFold, cross_val_score

cv = KFold(n_splits=5, shuffle=True, random_state=42)
rmse = {}
for k in range(1, 26, 2):
    model = make_pipeline(StandardScaler(),
                          KNeighborsRegressor(n_neighbors=k,
                                              weights="distance"))
    s = cross_val_score(model, X_train, y_train, cv=cv,
                        scoring="neg_root_mean_squared_error")
    rmse[k] = -s.mean()

best_k = min(rmse, key=rmse.get)
print(best_k, round(rmse[best_k], 2))`,
      points: ['scikit-learn maximises scores, so RMSE comes back negative.', 'weights="distance": nearer neighbours count more.', 'KFold, not stratified: the target is numeric.'],
    },
    {
      type: 'table', title: 'Lab 9: what the marker looks for',
      head: ['Part', 'Evidence', 'Marks'],
      widths: [0.24, 0.58, 0.18],
      rows: [
        ['KNN classifier', 'K chosen by CV, with the K-vs-accuracy plot', '3'],
        ['KNN regressor', 'K chosen by CV RMSE; test RMSE reported once', '2'],
        ['Naive Bayes', 'TF-IDF pipeline; precision and recall for spam', '3'],
        ['Comparison', 'One table and three sentences of conclusion', '2'],
      ],
    },

    // ---------------- Naive Bayes and SVM ----------------
    { type: 'divider', n: 24, icon: 'LuPercent', topics: ['Bayes’ theorem', 'Gaussian and multinomial Naive Bayes', 'TF-IDF text features', 'SVM: maximum margin'] },
    {
      type: 'keyidea', icon: 'LuPercent',
      statement: 'Bayes’ theorem turns “how often does the word ‘free’ appear in spam?” into “how likely is this message to be spam, given that it says ‘free’?” Naive Bayes does this for every word at once.',
      sub: 'It is “naive” because it assumes words are independent given the class. That is false, and the classifier still works remarkably well on text.',
    },
    {
      type: 'diagram', title: 'Bayes’ theorem with last week’s numbers',
      visual: { kind: 'boxes', nodes: [
        { id: 'f', x: 0, y: 0, w: 100, h: 24, t: 'P(spam | “free”) = P(“free” | spam) × P(spam) / P(“free”)', tone: 'acc' },
        { id: 'a', x: 0, y: 38, w: 30, h: 26, t: 'P(spam) = 0.20', s: 'prior' },
        { id: 'b', x: 35, y: 38, w: 30, h: 26, t: 'P(“free” | spam) = 0.60', s: 'likelihood', tone: 'sky' },
        { id: 'c', x: 70, y: 38, w: 30, h: 26, t: 'P(“free” | ham) = 0.05', s: 'likelihood' },
        { id: 'r', x: 18, y: 76, w: 64, h: 22, t: '0.12 / (0.12 + 0.04) = 0.75', s: 'posterior', tone: 'good' },
      ], edges: [{ a: 'a', b: 'r' }, { a: 'b', b: 'r' }, { a: 'c', b: 'r' }] },
      side: { head: 'Working', items: ['Spam and “free”: 0.20 × 0.60 = 0.12.', 'Ham and “free”: 0.80 × 0.05 = 0.04.', 'P(“free”) = 0.12 + 0.04 = 0.16.', 'So 75% of “free” messages are spam.'] },
    },
    {
      type: 'table', title: 'Which Naive Bayes?',
      head: ['Variant', 'Features', 'Example'],
      widths: [0.24, 0.4, 0.36],
      rows: [
        ['GaussianNB', 'Continuous values, assumed bell-shaped per class', 'Iris measurements, sensor readings'],
        ['MultinomialNB', 'Counts or TF-IDF weights', 'Spam, news topics, reviews'],
        ['BernoulliNB', 'Binary: word present or absent', 'Short texts, yes/no features'],
        ['ComplementNB', 'Like multinomial, better on imbalanced classes', 'Rare-category text'],
      ],
      note: 'All variants train in one pass over the data: very fast, even on millions of documents.',
    },
    {
      type: 'diagram', title: 'From text to TF-IDF features',
      visual: { kind: 'flow', steps: [
        { t: 'Raw SMS', s: '“WIN a FREE prize”' },
        { t: 'Tokenise', s: 'win, a, free, prize' },
        { t: 'Count (TF)', s: 'how often in this text' },
        { t: '× IDF', s: 'rarer words weigh more' },
        { t: 'Sparse vector', s: '8,000 columns, mostly 0' },
      ] },
      side: { head: 'Why IDF', items: ['“the” appears everywhere: low weight.', '“prize” is rare overall but common in spam: high weight.', 'IDF = log(N / documents containing the word), smoothed.', 'TfidfVectorizer does every step.'] },
    },
    {
      type: 'code', title: 'Spam classifier: TF-IDF + Naive Bayes', lang: 'py', file: 'spam.py',
      code: `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import classification_report

spam = make_pipeline(
    TfidfVectorizer(lowercase=True, stop_words="english",
                    ngram_range=(1, 2), min_df=2),
    MultinomialNB(alpha=0.1),
)
spam.fit(texts_train, y_train)
print(classification_report(y_test, spam.predict(texts_test)))

spam.predict(["Congratulations! Claim your FREE reward now",
              "Are we still meeting at 6?"])
# -> array([1, 0])`,
      points: ['The vectoriser is fitted inside the pipeline: no leakage.', 'ngram_range=(1, 2) adds pairs such as “claim your”.', 'alpha smooths words never seen in one class.'],
    },
    {
      type: 'compare', title: 'Naive Bayes: strengths and limits', vs: true,
      cols: [
        { head: 'Strengths', icon: 'LuZap', tone: 'good', items: ['Trains in seconds on huge text corpora', 'Works with little data', 'Handles thousands of sparse features', 'A strong, hard-to-beat text baseline'] },
        { head: 'Limits', icon: 'LuTriangleAlert', tone: 'warn', items: ['Independence assumption ignores word order', 'Probabilities are poorly calibrated, often near 0 or 1', 'Correlated features get counted twice', 'Usually beaten by linear SVM or logistic regression'] },
      ],
      verdict: 'Start every text problem with TF-IDF + Naive Bayes; keep it if nothing beats it by much.',
    },
    {
      type: 'keyidea', icon: 'LuSeparatorVertical',
      statement: 'Many lines separate two classes. A support vector machine picks the one with the widest gap, the margin, to the nearest points on each side. Those nearest points are the support vectors.',
      sub: 'A wide margin is a safety buffer: a new point has to be far off before it lands on the wrong side.',
    },
    {
      type: 'diagram', title: 'Maximum margin and support vectors',
      visual: { kind: 'boxes', nodes: [
        { id: 'a1', x: 2, y: 8, w: 14, h: 16, t: 'Ham', tone: 'good' },
        { id: 'a2', x: 8, y: 52, w: 14, h: 16, t: 'Ham', tone: 'good' },
        { id: 'sa', x: 26, y: 30, w: 16, h: 18, t: 'SV', s: 'ham', tone: 'good' },
        { id: 'm', x: 45, y: 0, w: 10, h: 100, t: 'margin', tone: 'acc' },
        { id: 'sb', x: 58, y: 52, w: 16, h: 18, t: 'SV', s: 'spam', tone: 'bad' },
        { id: 'b1', x: 80, y: 16, w: 14, h: 16, t: 'Spam', tone: 'bad' },
        { id: 'b2', x: 84, y: 74, w: 14, h: 16, t: 'Spam', tone: 'bad' },
      ], edges: [] },
      side: { head: 'What decides the line', items: ['Only the support vectors (SV) touch the margin.', 'Move any other point and the line stays put.', 'The decision boundary runs through the middle.', 'Scaling matters: the margin is a distance.'] },
    },
    { type: 'quiz', questions: [
      { q: 'Why is Naive Bayes called “naive”?', options: ['It is simple to code', 'It assumes features are independent given the class', 'It ignores the prior', 'It only works on two classes'], answer: 1, why: 'Words in a message are clearly related, but the model treats them as independent.' },
      { q: 'Which points define an SVM’s boundary?', options: ['All training points', 'The points nearest the boundary: support vectors', 'The class means', 'Random points'], answer: 1, why: 'The margin is set by the closest points; the rest do not matter.' },
    ] },

    // ---------------- Lab 10 ----------------
    { type: 'divider', n: 25, icon: 'LuSlidersHorizontal', topics: ['Lab 10 brief', 'Linear and kernel SVM', 'The effect of C and gamma', 'Grid search with cross-validation'] },
    {
      type: 'compare', title: 'Small C or large C?', vs: true,
      cols: [
        { head: 'Small C (e.g. 0.01)', icon: 'LuMoveHorizontal', tone: 'sky', items: ['Wide margin, some points allowed inside', 'Simpler boundary, more bias', 'Ignores a few noisy points', 'Underfits if too small'] },
        { head: 'Large C (e.g. 100)', icon: 'LuMinimize2', tone: 'warn', items: ['Narrow margin, few violations allowed', 'Bends to fit every training point', 'Sensitive to noise and outliers', 'Overfits if too large'] },
      ],
      verdict: 'C trades margin width against training errors. Choose it by cross-validation, on a log scale.',
    },
    {
      type: 'table', title: 'Kernels at a glance (more in week 9)',
      head: ['Kernel', 'Boundary shape', 'Key parameters', 'Use when'],
      widths: [0.16, 0.28, 0.24, 0.32],
      rows: [
        ['linear', 'A straight line or flat plane', 'C', 'Text, many features, roughly separable data'],
        ['rbf', 'Smooth curved regions', 'C, gamma', 'The default for small, dense datasets'],
        ['poly', 'Polynomial curves', 'C, degree, coef0', 'Known polynomial interactions (rare)'],
      ],
      note: 'gamma controls reach: large gamma means each point influences only its close neighbourhood, so boundaries become wiggly.',
    },
    {
      type: 'code', title: 'Lab 10: tune C and gamma', lang: 'py', file: 'lab10.ipynb',
      code: `from sklearn.svm import SVC
from sklearn.model_selection import GridSearchCV

pipe = make_pipeline(StandardScaler(), SVC())
grid = {
    "svc__kernel": ["linear", "rbf"],
    "svc__C":      [0.01, 0.1, 1, 10, 100],
    "svc__gamma":  ["scale", 0.01, 0.1, 1],
}
search = GridSearchCV(pipe, grid, cv=cv, scoring="f1",
                      n_jobs=-1)
search.fit(X_train, y_train)

print(search.best_params_)
print(round(search.best_score_, 3))
print("test F1", search.score(X_test, y_test))`,
      points: ['step__param names reach inside the pipeline.', '2 × 5 × 4 = 40 settings × 5 folds = 200 fits.', 'gamma is ignored by the linear kernel.'],
    },
    {
      type: 'diagram', title: 'Cross-validated F1 as C grows (RBF kernel)',
      visual: { kind: 'chart', type: 'line', title: 'F1 against C', xTitle: 'C (log scale)', legend: true, data: [
        { name: 'Training', labels: ['0.01', '0.1', '1', '10', '100', '1000'], values: [0.62, 0.78, 0.88, 0.95, 0.99, 1.0] },
        { name: 'Cross-validation', labels: ['0.01', '0.1', '1', '10', '100', '1000'], values: [0.6, 0.76, 0.85, 0.86, 0.81, 0.77] },
      ] },
      side: { head: 'Reading it', items: ['Small C: both low, so underfitting.', 'C = 1 to 10: best validation F1.', 'Large C: training near 1.0, validation falls.', 'Illustrative curve; your lab shows the real one.'] },
    },
    {
      type: 'table', title: 'KNN, Naive Bayes or SVM?',
      head: ['', 'KNN', 'Naive Bayes', 'SVM'],
      widths: [0.25, 0.25, 0.25, 0.25],
      rows: [
        ['Training cost', 'None (stores data)', 'One pass: very fast', 'O(n²) or more: slow beyond ~100k rows'],
        ['Prediction cost', 'High: all distances', 'Very low', 'Low (support vectors only)'],
        ['Needs scaling', 'Yes', 'No', 'Yes'],
        ['Best on', 'Small, low-dimensional data', 'Text and counts', 'Medium data, clear margins, text'],
        ['Probabilities', 'Vote shares', 'Poorly calibrated', 'Only with probability=True (slower)'],
      ],
    },
    {
      type: 'mistakes', title: 'SVM and Naive Bayes mistakes',
      items: [
        { bad: 'Running SVC on unscaled features.', fix: 'The margin is a distance, so one large feature dominates. Scale in the pipeline.' },
        { bad: 'Trying C values 1, 2, 3, 4, 5.', fix: 'C matters on a log scale: try 0.01, 0.1, 1, 10, 100.' },
        { bad: 'Fitting TfidfVectorizer on all texts before splitting.', fix: 'The IDF weights saw the test set. Fit it inside the pipeline.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Training F1 is 0.99 and CV F1 is 0.78. What should you try?', options: ['Increase C', 'Decrease C or gamma', 'Remove scaling', 'Use more folds'], answer: 1, why: 'The model is overfitting; a smaller C or gamma gives a smoother boundary.' },
      { q: 'Which model would you try first for 2 million product reviews?', options: ['RBF SVM', 'KNN', 'TF-IDF + Naive Bayes or a linear model', 'A 50-degree polynomial'], answer: 2, why: 'Fast, strong on sparse text, and scales to millions of rows.' },
    ] },
    {
      type: 'lab', title: 'Lab 10: support vector machines', ref: 'Lab 10 · T27–28', time: '2 hours',
      goal: 'Compare linear and RBF SVMs, map the effect of C and gamma, and tune both with GridSearchCV.',
      steps: [
        'Fit a scaled linear SVM; report CV F1 and the number of support vectors.',
        'Plot CV F1 against C for the RBF kernel, from 0.01 to 1,000.',
        'Run GridSearchCV over kernel, C and gamma; report best_params_.',
        'Test the winner once and compare it with lab 9’s best model.',
      ],
      deliver: 'lab10.ipynb pushed to GitHub with the plot and a four-row comparison table; trainer sign-off.',
      visual: { kind: 'chart', type: 'bar', title: 'Test F1 by model', data: [{ name: 'Test F1', labels: ['KNN', 'Naive Bayes', 'Linear SVM', 'RBF SVM'], values: [0.81, 0.88, 0.91, 0.9] }] },
    },
  ],
  recap: [
    'Lab 9: KNN with K chosen by cross-validation, for both classification and regression.',
    'Bayes’ theorem combines a prior and a likelihood into a posterior; Naive Bayes assumes independence.',
    'TF-IDF + MultinomialNB is a fast, strong baseline for text classification.',
    'An SVM maximises the margin; only the support vectors decide the boundary.',
    'C trades margin width for training errors; tune C and gamma on a log scale with GridSearchCV.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Recompute the spam posterior if 40% of messages are spam.', 'List the 10 words with the highest spam weight in your Naive Bayes model.'] },
    { level: 'Core', items: ['Replace MultinomialNB with LinearSVC in the spam pipeline and compare F1.', 'Count support vectors as C changes from 0.01 to 100.'] },
    { level: 'Stretch', items: ['Classify news headlines into four topics with ComplementNB.', 'Plot an RBF SVM boundary on a 2-feature dataset for three gamma values.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGitBranch', k: 'Next week', t: 'Soft margin and kernels in depth, then decision trees, and lab 11 with a random forest.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 9 and 10 pushed to GitHub and signed off.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'How would you decide whether to approve a loan with a short list of yes/no questions?' },
    ],
  },
};
