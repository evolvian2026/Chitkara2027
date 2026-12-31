// Machine Learning, week 6: Classification metrics. Sessions 17–19.
module.exports = {
  weekTitle: 'Classification metrics',
  outcomes: [
    { icon: 'LuFlaskConical', t: 'Complete lab 7: train, tune and explain a logistic regression classifier end to end.' },
    { icon: 'LuTable2', t: 'Read a confusion matrix and compute accuracy, precision, recall and F1 by hand.' },
    { icon: 'LuTrendingUp', t: 'Explain ROC and precision–recall curves, AUC, and when each one is the honest choice.' },
    { icon: 'LuSlidersHorizontal', t: 'Pick a decision threshold from business costs, and check whether probabilities are calibrated.' },
    { icon: 'LuBriefcase', t: 'Plan an end-to-end case study, from the question to the metric, model and report.' },
  ],
  roadmap: [
    { icon: 'LuSigma', k: 'Week 5', t: 'Regularisation and logistic regression', s: 'Ridge, lasso, sigmoid, log loss, softmax.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Classification metrics', s: 'Lab 7, confusion matrix, ROC, thresholds and a case study.' },
    { icon: 'LuShuffle', k: 'Week 7', t: 'Validation and KNN', s: 'Lab 8 on metrics, cross-validation, k-nearest neighbours.' },
    { icon: 'LuClipboardCheck', k: 'ST1', t: 'Syllabus complete', s: 'Lectures 1–24 are all covered by the end of this week.' },
  ],
  body: [
    // ---------------- Session 17 ----------------
    { type: 'divider', n: 17, icon: 'LuFlaskConical', topics: ['Lab 7 goals', 'Pipeline: scale, fit, tune C', 'Reading the coefficients', 'Multiclass with softmax'] },
    {
      type: 'steps', title: 'Lab 7: logistic regression, start to finish',
      steps: [
        { head: 'Split and scale', text: 'Stratified train–test split; StandardScaler inside a Pipeline.' },
        { head: 'Fit and tune', text: 'Search C on a log scale with 5-fold cross-validation.' },
        { head: 'Explain', text: 'Turn coefficients into odds ratios; name the strongest features.' },
        { head: 'Extend', text: 'Train a 3-class softmax model and compare it with one-vs-rest.' },
      ],
    },
    {
      type: 'code', title: 'Lab 7: the pipeline', lang: 'py', file: 'lab7.py',
      code: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

X, y = load_breast_cancer(return_X_y=True, as_frame=True)
X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42)

pipe = make_pipeline(StandardScaler(),
                     LogisticRegression(max_iter=1000))
grid = GridSearchCV(pipe,
    {"logisticregression__C": [0.01, 0.1, 1, 10, 100]},
    cv=5, scoring="roc_auc")
grid.fit(X_tr, y_tr)

print(grid.best_params_, round(grid.best_score_, 3))
print("test AUC:", round(grid.score(X_te, y_te), 3))`,
      codeW: 8.4,
      points: ['stratify keeps the class balance the same in both splits.', 'The scaler sits inside the pipeline, so CV never sees test statistics.', 'Small C means strong regularisation.'],
    },
    {
      type: 'code', title: 'From coefficients to odds ratios', lang: 'py', file: 'lab7.py',
      code: `import numpy as np
import pandas as pd

model = grid.best_estimator_[-1]     # the logistic step
coef = pd.Series(model.coef_[0], index=X.columns)

odds = np.exp(coef).sort_values()
print(odds.head(3))      # strongest push towards class 0
print(odds.tail(3))      # strongest push towards class 1

# scaled inputs: +1 standard deviation of a feature
# multiplies the odds of class 1 by exp(coef)
# odds ratio 0.30 -> odds fall by 70%
# odds ratio 2.10 -> odds more than double`,
      points: ['exp(coefficient) is an odds ratio per standard deviation.', 'Below 1 lowers the odds; above 1 raises them.', 'Correlated features share credit, so read them as a group.'],
    },
    {
      type: 'table', title: 'Lab 7 checklist',
      head: ['Part', 'What to report', 'Done when'],
      widths: [0.22, 0.46, 0.32],
      rows: [
        ['Baseline', 'Accuracy of always predicting the majority class', 'You can beat it clearly'],
        ['Tuned model', 'Best C, CV score and test score', 'Test is close to CV'],
        ['Explanation', 'Top 3 features each way, as odds ratios', 'In plain words'],
        ['Multiclass', 'Iris or wine with softmax and with OvR', 'Both scores compared'],
      ],
      note: 'Save the trained pipeline with joblib.dump: session 18 reuses it for the metrics.',
    },
    { type: 'quiz', questions: [
      { q: 'A feature’s coefficient is 0.69 on scaled data. What does one standard deviation more do to the odds?', options: ['Adds 0.69', 'Roughly doubles them', 'Halves them', 'Nothing'], answer: 1, why: 'exp(0.69) ≈ 2, so the odds are multiplied by about 2.' },
      { q: 'Why put StandardScaler inside the Pipeline?', options: ['It runs faster', 'So each CV fold scales with its own training data only', 'Logistic regression requires it', 'To save memory'], answer: 1, why: 'Fitting the scaler on all data leaks test information into training.' },
    ] },

    // ---------------- Session 18 ----------------
    { type: 'divider', n: 18, icon: 'LuTable2', topics: ['The confusion matrix', 'Why accuracy misleads', 'Precision, recall and F1', 'ROC, AUC and precision–recall curves'] },
    {
      type: 'keyidea', icon: 'LuTable2',
      statement: 'Accuracy asks “how often are we right?” The questions that matter are “when we say yes, how often are we right?” and “of all the real yeses, how many did we catch?”',
      sub: 'Those are precision and recall. Which matters more depends on what a mistake costs.',
    },
    {
      type: 'diagram', title: 'The confusion matrix: 1,000 card transactions',
      visual: { kind: 'boxes', nodes: [
        { id: 'h1', x: 30, y: 0, w: 34, h: 14, t: 'Predicted fraud' },
        { id: 'h2', x: 66, y: 0, w: 34, h: 14, t: 'Predicted normal' },
        { id: 'r1', x: 0, y: 18, w: 28, h: 38, t: 'Actually fraud', s: '50' },
        { id: 'r2', x: 0, y: 60, w: 28, h: 38, t: 'Actually normal', s: '950' },
        { id: 'tp', x: 30, y: 18, w: 34, h: 38, t: 'TP = 40', s: 'caught', tone: 'good' },
        { id: 'fn', x: 66, y: 18, w: 34, h: 38, t: 'FN = 10', s: 'missed fraud', tone: 'bad' },
        { id: 'fp', x: 30, y: 60, w: 34, h: 38, t: 'FP = 30', s: 'false alarm', tone: 'warn' },
        { id: 'tn', x: 66, y: 60, w: 34, h: 38, t: 'TN = 920', s: 'correctly ignored', tone: 'sky' },
      ], edges: [] },
      side: { head: 'From these four numbers', items: ['Accuracy = (40 + 920) / 1000 = 0.96.', 'Precision = 40 / (40 + 30) = 0.57.', 'Recall = 40 / (40 + 10) = 0.80.', 'F1 = 2 × 0.57 × 0.80 / 1.37 = 0.67.'] },
    },
    {
      type: 'stat', title: 'Why accuracy misleads on imbalanced data',
      lead: 'The same 1,000 transactions, 5% fraud, and a “model” that always says normal:',
      stats: [
        { value: '95%', label: 'Accuracy: looks excellent' },
        { value: '0', label: 'Frauds caught out of 50' },
        { value: '0.0', label: 'Recall for the fraud class' },
        { value: '96%', label: 'Accuracy of our real model: only 1 point better' },
      ],
      note: 'Always compare with the majority-class baseline, and report per-class metrics.',
    },
    {
      type: 'table', title: 'Precision, recall and F1',
      head: ['Metric', 'Formula', 'Answers', 'Matters most when'],
      widths: [0.16, 0.22, 0.32, 0.30],
      rows: [
        ['Precision', 'TP / (TP + FP)', 'When we flag, how often is it real?', 'False alarms are costly (spam filter)'],
        ['Recall', 'TP / (TP + FN)', 'Of all real cases, how many did we catch?', 'Misses are costly (cancer screening)'],
        ['F1', '2PR / (P + R)', 'A single balance of the two', 'Both matter; classes are imbalanced'],
        ['Specificity', 'TN / (TN + FP)', 'Of all negatives, how many did we clear?', 'Used with recall in medicine'],
      ],
      note: 'F1 is a harmonic mean: it stays low if either precision or recall is low.',
    },
    {
      type: 'code', title: 'Metrics in scikit-learn', lang: 'py', file: 'metrics.py',
      code: `from sklearn.metrics import (confusion_matrix, classification_report,
                             roc_auc_score, average_precision_score)

proba = grid.predict_proba(X_te)[:, 1]     # probability of class 1
pred = (proba >= 0.5).astype(int)          # the default threshold

print(confusion_matrix(y_te, pred))
# [[TN FP]
#  [FN TP]]   rows are actual, columns are predicted

print(classification_report(y_te, pred, digits=3))
print("ROC AUC:", roc_auc_score(y_te, proba))
print("PR AUC :", average_precision_score(y_te, proba))`,
      codeW: 8.4,
      points: ['Pass probabilities, not labels, to the AUC functions.', 'sklearn puts actual classes in rows.', 'The report shows precision, recall and F1 for every class.'],
    },
    {
      type: 'diagram', title: 'ROC curve: every threshold at once',
      visual: { kind: 'chart', type: 'line', title: 'True positive rate against false positive rate', xTitle: 'False positive rate', legend: true, data: [
        { name: 'Good model (AUC 0.93)', labels: ['0', '0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8', '0.9', '1'], values: [0, 0.62, 0.8, 0.88, 0.92, 0.94, 0.96, 0.975, 0.99, 0.995, 1] },
        { name: 'Random guess (AUC 0.5)', labels: ['0', '0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8', '0.9', '1'], values: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] },
      ] },
      side: { head: 'Reading it', items: ['Each point is one threshold.', 'Top left is perfect: all positives, no false alarms.', 'AUC is the chance a random positive scores above a random negative.', 'The diagonal is guessing.'] },
    },
    {
      type: 'compare', title: 'ROC or precision–recall curve?', vs: true,
      cols: [
        { head: 'ROC curve', icon: 'LuTrendingUp', tone: 'sky', items: ['Recall against false positive rate', 'Barely changes with class balance', 'Good for balanced problems', 'Can look great when positives are rare'] },
        { head: 'Precision–recall curve', icon: 'LuTarget', tone: 'good', items: ['Precision against recall', 'Baseline is the positive rate, not 0.5', 'Honest when positives are rare', 'Use for fraud, disease, defects'] },
      ],
      verdict: 'With 1% positives, a ROC AUC of 0.95 can hide a precision of 0.20. Show the PR curve too.',
    },
    {
      type: 'mistakes', title: 'Metric mistakes',
      items: [
        { bad: 'Reporting 96% accuracy on a 95–5 dataset as a success.', fix: 'Compare with the majority baseline and report recall per class.' },
        { bad: 'Passing predicted labels to roc_auc_score.', fix: 'Pass probabilities or scores; labels give one point, not a curve.' },
        { bad: 'Mixing up the rows and columns of the confusion matrix.', fix: 'In sklearn, rows are actual and columns are predicted. Label the plot.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A cancer screen catches 90 of 100 real cases and raises 300 false alarms. What is its recall?', options: ['0.23', '0.90', '0.30', '0.10'], answer: 1, why: 'Recall = TP / (TP + FN) = 90 / 100.' },
      { q: 'Same screen: what is its precision?', options: ['0.90', '0.23', '0.75', '0.30'], answer: 1, why: 'Precision = 90 / (90 + 300) ≈ 0.23.' },
    ] },

    // ---------------- Session 19 ----------------
    { type: 'divider', n: 19, icon: 'LuSlidersHorizontal', topics: ['Choosing a threshold from costs', 'Calibration', 'An end-to-end case study', 'ST1 syllabus check'] },
    {
      type: 'diagram', title: 'Moving the threshold trades precision for recall',
      visual: { kind: 'chart', type: 'line', title: 'Precision and recall by threshold', xTitle: 'Threshold', legend: true, data: [
        { name: 'Precision', labels: ['0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8', '0.9'], values: [0.31, 0.42, 0.51, 0.57, 0.63, 0.7, 0.78, 0.85, 0.92] },
        { name: 'Recall', labels: ['0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8', '0.9'], values: [0.97, 0.93, 0.88, 0.84, 0.8, 0.72, 0.61, 0.47, 0.3] },
      ] },
      side: { head: 'The trade-off', items: ['Lower threshold: catch more, more false alarms.', 'Higher threshold: fewer alarms, more misses.', '0.5 is only a default, not a rule.', 'Choose it on validation data, never on test data.'] },
    },
    {
      type: 'code', title: 'Pick the threshold that costs least', lang: 'py', file: 'threshold.py',
      code: `import numpy as np
from sklearn.metrics import confusion_matrix

COST_FN = 5000    # a missed fraud: the money is lost
COST_FP = 50      # a false alarm: an agent checks for 10 minutes

def cost(t, y_true, proba):
    tn, fp, fn, tp = confusion_matrix(y_true, proba >= t).ravel()
    return fn * COST_FN + fp * COST_FP

ts = np.linspace(0.05, 0.95, 19)
costs = [cost(t, y_val, proba_val) for t in ts]
best = ts[int(np.argmin(costs))]
print(f"best threshold {best:.2f}, cost Rs {min(costs):,}")
# misses cost 100x more, so the best threshold is far below 0.5`,
      codeW: 8.4,
      points: ['Ask the business what each kind of mistake costs.', 'Search thresholds on validation data.', 'scikit-learn 1.5+ has TunedThresholdClassifierCV for this.'],
    },
    {
      type: 'diagram', title: 'Calibration: does 0.8 mean 80%?',
      visual: { kind: 'chart', type: 'line', title: 'Fraction of positives against predicted probability', xTitle: 'Predicted probability', legend: true, data: [
        { name: 'Perfectly calibrated', labels: ['0.1', '0.3', '0.5', '0.7', '0.9'], values: [0.1, 0.3, 0.5, 0.7, 0.9] },
        { name: 'Over-confident model', labels: ['0.1', '0.3', '0.5', '0.7', '0.9'], values: [0.22, 0.38, 0.5, 0.6, 0.74] },
      ] },
      side: { head: 'Why it matters', items: ['Of all cases scored 0.9, about 90% should be positive.', 'Costs, risk scores and rankings by expected loss need honest probabilities.', 'Logistic regression is usually well calibrated; trees and SVMs often are not.', 'Fix with CalibratedClassifierCV (sigmoid or isotonic).'] },
    },
    {
      type: 'diagram', title: 'The end-to-end case study',
      visual: { kind: 'cycle', center: 'churn', hot: 2, items: ['Question: who will cancel next month?', 'Data: usage, tickets, plan, tenure', 'Metric: recall at 20% contact budget', 'Model: logistic regression, then trees', 'Report: top drivers and expected savings'] },
      side: { head: 'Telecom churn example', items: ['8% of customers leave each month.', 'The retention team can call 1 in 5 customers.', 'So rank by probability and measure recall in the top 20%.', 'The metric comes from the decision, not from habit.'] },
    },
    {
      type: 'table', title: 'Two case studies side by side',
      head: ['', 'House prices', 'Customer churn'],
      widths: [0.22, 0.39, 0.39],
      rows: [
        ['Task', 'Regression: predict a price', 'Classification: will they leave?'],
        ['Metric', 'MAE in rupees; RMSE for big misses', 'PR AUC; recall in the top 20%'],
        ['Baseline', 'Median price per locality', 'Everyone stays (92% accuracy)'],
        ['Model path', 'Linear → ridge → trees', 'Logistic → calibrated trees'],
        ['Report', 'Typical error, worst areas, drivers', 'Threshold, savings, top drivers'],
      ],
      note: 'The case-study notebook outline in today’s lab follows the same headings.',
    },
    {
      type: 'mistakes', title: 'Threshold and case-study mistakes',
      items: [
        { bad: 'Tuning the threshold on the test set, then reporting the test score.', fix: 'Tune on validation data; touch the test set once at the end.' },
        { bad: 'Reading a raw score of 0.9 as a 90% risk without checking.', fix: 'Plot a calibration curve; calibrate if the curve bends away.' },
        { bad: 'Choosing the metric after seeing which one looks best.', fix: 'Fix the metric from the business decision before modelling.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A missed fraud costs 100 times more than a false alarm. Where should the threshold move?', options: ['Above 0.5', 'Below 0.5', 'Stay at 0.5', 'To exactly 0.99'], answer: 1, why: 'A lower threshold flags more cases, trading cheap false alarms for fewer costly misses.' },
      { q: 'Of all cases a model scores near 0.9, only 70% are positive. The model is…', options: ['Well calibrated', 'Over-confident', 'Under-confident', 'Overfitting for sure'], answer: 1, why: 'Its probabilities are higher than the real frequencies.' },
    ] },
    {
      type: 'lab', title: 'Lab 7 and the metrics lab', ref: 'Lab 7 · T21–T24', time: '2 hours',
      goal: 'Finish lab 7, then compute every metric by hand and check it against scikit-learn.',
      steps: [
        'Lab 7: tuned pipeline, odds ratios for the top features, softmax on a 3-class dataset.',
        'Metrics by hand: from a confusion matrix, compute accuracy, precision, recall and F1.',
        'Plot the ROC and PR curves; find the cheapest threshold for the given costs.',
        'Write a case-study notebook outline: question, data, metric, baseline, model, report.',
      ],
      deliver: 'lab7.ipynb with all four parts and a one-page outline; trainer sign-off.',
      visual: { kind: 'chart', type: 'bar', title: 'Total cost by threshold (Rs thousand)', legend: false, data: [
        { name: 'Cost', labels: ['0.1', '0.2', '0.3', '0.5', '0.7'], values: [68, 54, 61, 92, 150] },
      ] },
    },
  ],
  recap: [
    'Lab 7: scale inside a pipeline, tune C with CV, and explain coefficients as odds ratios.',
    'Read the confusion matrix first; accuracy hides failure when classes are imbalanced.',
    'Precision counts false alarms, recall counts misses, F1 balances both.',
    'ROC AUC summarises every threshold; use the PR curve when positives are rare.',
    'Choose the threshold from costs on validation data, and check calibration before trusting probabilities.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Compute precision, recall and F1 for TP 30, FP 10, FN 20.', 'Find the majority baseline for three datasets you know.'] },
    { level: 'Core', items: ['Plot ROC and PR curves for your lab 7 model with RocCurveDisplay.', 'Find the threshold that gives at least 95% recall.'] },
    { level: 'Stretch', items: ['Calibrate a decision tree with CalibratedClassifierCV and compare the curves.', 'Use TunedThresholdClassifierCV with a custom cost scorer.'] },
  ],
  next: {
    cards: [
      { icon: 'LuShuffle', k: 'Next week', t: 'Lab 8 on classification metrics, then model validation (k-fold, stratified, nested CV) and k-nearest neighbours.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 7 signed off. The ST1 syllabus (lectures 1–24) is now complete.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Your test score is much lower than your CV score. List three possible reasons.' },
    ],
  },
};
