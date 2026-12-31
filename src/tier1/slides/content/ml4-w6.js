// Tier 1 · Machine Learning, week 6: Classification. Lectures 16–18.
module.exports = {
  weekTitle: 'Classification',
  outcomes: [
    { icon: 'LuSplit', t: 'Explain how logistic regression turns a score into a probability with the sigmoid.' },
    { icon: 'LuCode', t: 'Train a logistic regression pipeline and read its probabilities and decision boundary.' },
    { icon: 'LuGrid2X2', t: 'Build a confusion matrix and compute accuracy, precision, recall and F1 by hand.' },
    { icon: 'LuChartSpline', t: 'Read a ROC curve and AUC, and choose a threshold that fits the cost of each mistake.' },
    { icon: 'LuScale', t: 'Handle imbalanced classes without being fooled by accuracy.' },
  ],
  roadmap: [
    { icon: 'LuLayers', k: 'Week 5', t: 'Regression in depth', s: 'Many features, ridge, lasso, MAE, RMSE, R².' },
    { icon: 'LuMapPin', k: 'This week', t: 'Classification', s: 'Logistic regression, metrics, ROC-AUC.' },
    { icon: 'LuTrees', k: 'Week 7', t: 'KNN, Naive Bayes, trees', s: 'Three more classifiers, compared fairly.' },
    { icon: 'LuBrain', k: 'Weeks 8–16', t: 'Ensembles to deployment', s: 'Forests, boosting, clustering, deep learning.' },
  ],
  body: [
    // ---------------- Lecture 16 ----------------
    { type: 'divider', n: 16, icon: 'LuSplit', topics: ['From numbers to classes', 'The sigmoid', 'Decision boundary', 'Training with log loss'] },
    {
      type: 'compare', title: 'Regression vs classification',
      cols: [
        { head: 'Regression', icon: 'LuTrendingUp', tone: 'sky', items: ['Target is a number', 'Rent, marks, temperature', 'Metrics: MAE, RMSE, R²', 'Week 5'] },
        { head: 'Classification', icon: 'LuSplit', tone: 'acc', items: ['Target is a class', 'Churn yes/no, spam, pass/fail', 'Metrics: precision, recall, F1, AUC', 'This week'] },
      ],
      verdict: 'Our running example: will a student drop the course (yes = 1) from attendance, quiz average and assignments submitted?',
    },
    {
      type: 'diagram', title: 'The sigmoid squashes any score into 0 to 1',
      visual: { kind: 'chart', type: 'line', data: [
        { name: 'σ(z)', labels: ['−6', '−4', '−2', '0', '2', '4', '6'], values: [0.0025, 0.018, 0.119, 0.5, 0.881, 0.982, 0.9975] },
      ], yTitle: 'Probability' },
      side: { head: 'σ(z) = 1 / (1 + e⁻ᶻ)', items: ['z = w·x + b, the same linear score as week 5.', 'z = 0 gives 0.5; z = 2 gives 0.88; z = −2 gives 0.12.', 'Output reads as P(class = 1).', 'Predict 1 if P ≥ threshold (0.5 by default).'] },
    },
    {
      type: 'diagram', title: 'The decision boundary is where P = 0.5',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 10, w: 38, h: 80, t: 'Predict “stays” (0)', s: 'high attendance, good quiz average: z < 0', tone: 'soft' },
        { id: 'l', x: 41, y: 10, w: 18, h: 80, t: 'z = 0', s: 'P = 0.5', tone: 'dark' },
        { id: 'b', x: 62, y: 10, w: 38, h: 80, t: 'Predict “drops” (1)', s: 'low attendance, few submissions: z > 0', tone: 'acc' },
      ], edges: [] },
      side: { head: 'What it looks like', items: ['With two features, the boundary is a straight line.', 'Points far from it get confident probabilities.', 'Points near it are close to 0.5: uncertain.', 'Polynomial features can bend it, as in week 5.'] },
    },
    {
      type: 'keyidea', icon: 'LuTarget', title: 'Log loss: punish confident mistakes hardest',
      statement: 'Predicting 0.99 for a student who stays costs far more than predicting 0.6. Training finds the weights that minimise this loss over all rows.',
      sub: 'Loss for one row = −[y·log(p) + (1 − y)·log(1 − p)]. Same idea as gradient descent in week 4, with a different cost.',
    },
    {
      type: 'code', title: 'Logistic regression in a pipeline', lang: 'python', file: 'logreg.py',
      code: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

df = pd.read_csv("students.csv")
X = df[["attendance_pct", "quiz_avg", "assignments_done"]]
y = df["dropped"]                       # 1 = dropped, 0 = stayed

X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42)

clf = make_pipeline(StandardScaler(), LogisticRegression())
clf.fit(X_tr, y_tr)
proba = clf.predict_proba(X_te)[:, 1]   # P(dropped)`,
      codeW: 8.4,
      points: ['stratify=y keeps the same share of 1s in both sets.', 'predict_proba gives probabilities; predict applies 0.5.', 'Scaling helps the solver and makes weights comparable.', 'C is the regularisation knob: smaller C = stronger.'],
    },
    {
      type: 'table', title: 'From score to decision, four students (illustrative)',
      head: ['Student', 'Attendance', 'Score z', 'P(drops) = σ(z)', 'Prediction at 0.5'],
      widths: [0.16, 0.18, 0.16, 0.25, 0.25],
      firstBold: true,
      rows: [
        ['Asha', '92%', '−2.0', '0.12', 'Stays'],
        ['Ravi', '75%', '0.0', '0.50', 'Drops (on the line)'],
        ['Neel', '61%', '1.0', '0.73', 'Drops'],
        ['Meera', '40%', '3.0', '0.95', 'Drops, very confident'],
      ],
      note: 'The probability is more useful than the label: a mentor can call the 0.95 student first.',
    },
    {
      type: 'quiz', questions: [
        { q: 'The model’s score z for a student is 0. What probability does it give?', options: ['0', '0.5', '1', 'It depends on the data'], answer: 1, why: 'σ(0) = 1 / (1 + 1) = 0.5.' },
        { q: 'Why use stratify=y when splitting?', options: ['It is faster', 'To keep the same share of each class in train and test', 'To remove outliers', 'It scales the data'], answer: 1, why: 'Rare classes can otherwise end up mostly in one set.' },
      ],
    },
    // ---------------- Lecture 17 ----------------
    { type: 'divider', n: 17, icon: 'LuGrid2X2', topics: ['The confusion matrix', 'Accuracy and its trap', 'Precision and recall', 'F1'] },
    {
      type: 'table', title: 'The confusion matrix for 200 test students',
      head: ['', 'Predicted: drops', 'Predicted: stays', 'Total'],
      widths: [0.28, 0.24, 0.24, 0.24],
      firstBold: true,
      rows: [
        ['Actually dropped', 'TP = 40', 'FN = 10', '50'],
        ['Actually stayed', 'FP = 20', 'TN = 130', '150'],
        ['Total', '60', '140', '200'],
      ],
      note: 'TP: caught a real dropout. FN: missed one. FP: false alarm. TN: correctly left alone.',
    },
    {
      type: 'cards', title: 'Four numbers from one matrix',
      cards: [
        { icon: 'LuCircleCheck', head: 'Accuracy 0.85', text: '(TP + TN) / all = 170 / 200. How often right overall.' },
        { icon: 'LuCrosshair', head: 'Precision 0.67', text: 'TP / (TP + FP) = 40 / 60. Of those flagged, how many were real.', tone: 'sky' },
        { icon: 'LuSearch', head: 'Recall 0.80', text: 'TP / (TP + FN) = 40 / 50. Of real dropouts, how many we caught.', tone: 'good' },
        { icon: 'LuScale', head: 'F1 0.73', text: '2PR / (P + R). One number that needs both to be high.', tone: 'warn' },
      ],
    },
    {
      type: 'keyidea', icon: 'LuTriangleAlert', title: 'The accuracy trap',
      statement: 'If 5% of students drop, a model that always says “stays” is 95% accurate and catches nobody.',
      sub: 'With imbalanced classes, read precision and recall for the class you care about, never accuracy alone.',
    },
    {
      type: 'compare', title: 'When precision matters, when recall matters',
      cols: [
        { head: 'Favour precision', icon: 'LuCrosshair', tone: 'sky', items: ['False alarms are costly', 'Spam filter: never bin a real email', 'Fraud blocks that annoy honest customers', 'Ask: “of the flagged, how many are right?”'] },
        { head: 'Favour recall', icon: 'LuSearch', tone: 'good', items: ['Misses are costly', 'Disease screening, dropout warnings', 'A mentor call is cheap; a lost student is not', 'Ask: “of the real cases, how many did we catch?”'] },
      ],
      verdict: 'For the dropout model, missing a student costs more than an extra mentor call: favour recall.',
    },
    {
      type: 'code', title: 'Metrics in scikit-learn', lang: 'python', file: 'metrics.py',
      code: `from sklearn.metrics import (confusion_matrix, classification_report,
                             precision_score, recall_score, f1_score)

pred = clf.predict(X_te)                 # threshold 0.5
print(confusion_matrix(y_te, pred))
# [[TN FP]
#  [FN TP]]     sklearn puts class 0 first

print(precision_score(y_te, pred), recall_score(y_te, pred))
print(f1_score(y_te, pred))
print(classification_report(y_te, pred,
                            target_names=["stayed", "dropped"]))`,
      codeW: 8.6,
      points: ['sklearn’s matrix has class 0 in the first row.', 'Scores default to the positive class 1.', 'classification_report shows all of them per class.', 'Macro average treats both classes equally.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'TP = 30, FP = 10, FN = 20. What is the precision?', options: ['0.60', '0.75', '0.30', '0.50'], answer: 1, why: '30 / (30 + 10) = 0.75.' },
        { q: 'Same numbers: what is the recall?', options: ['0.60', '0.75', '0.40', '0.50'], answer: 0, why: '30 / (30 + 20) = 0.60.' },
      ],
    },
    // ---------------- Lecture 18 ----------------
    { type: 'divider', n: 18, icon: 'LuChartSpline', topics: ['Moving the threshold', 'The ROC curve', 'AUC', 'Imbalanced classes'] },
    {
      type: 'table', title: 'One model, three thresholds (illustrative)',
      head: ['Threshold', 'Flagged', 'Precision', 'Recall', 'Effect'],
      widths: [0.16, 0.14, 0.16, 0.14, 0.4],
      firstBold: true,
      rows: [
        ['0.7', '35', '0.80', '0.56', 'Few false alarms, many missed'],
        ['0.5', '60', '0.67', '0.80', 'The default'],
        ['0.3', '90', '0.51', '0.92', 'Catches almost all; more mentor calls'],
      ],
      note: 'Lower threshold: recall up, precision down. The model is the same; only the cut-off moved.',
    },
    {
      type: 'diagram', title: 'The ROC curve (illustrative)',
      visual: { kind: 'chart', type: 'line', data: [
        { name: 'our model', labels: ['0', '0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8', '0.9', '1'], values: [0, 0.55, 0.72, 0.82, 0.88, 0.92, 0.95, 0.97, 0.98, 0.99, 1] },
        { name: 'random guess', labels: ['0', '0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8', '0.9', '1'], values: [0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0] },
      ], yTitle: 'True positive rate (recall)' },
      side: { head: 'Reading it', items: ['x-axis: false positive rate, FP / (FP + TN).', 'Each point is one threshold.', 'Top-left is perfect; the diagonal is a coin toss.', 'AUC = area under the curve: here about 0.83.'] },
    },
    {
      type: 'cards', title: 'What AUC tells you',
      cards: [
        { icon: 'LuShuffle', head: '0.5', text: 'No better than random ranking.', tone: 'warn' },
        { icon: 'LuThumbsUp', head: '0.7 to 0.8', text: 'Useful; often good enough to act on.', tone: 'sky' },
        { icon: 'LuTrophy', head: '0.9 +', text: 'Strong ranking; check for leakage if it looks too good.', tone: 'good' },
        { icon: 'LuInfo', head: 'Meaning', text: 'Chance a random dropout scores higher than a random stayer.' },
      ],
    },
    {
      type: 'code', title: 'ROC-AUC and choosing a threshold', lang: 'python', file: 'threshold.py',
      code: `from sklearn.metrics import roc_auc_score, precision_recall_curve
import numpy as np

print("AUC", roc_auc_score(y_te, proba))       # uses probabilities

# smallest threshold that keeps precision at least 0.6
prec, rec, thr = precision_recall_curve(y_te, proba)
ok = np.where(prec[:-1] >= 0.6)[0]
t = thr[ok[0]]
pred = (proba >= t).astype(int)
print(f"threshold {t:.2f}  recall {rec[ok[0]]:.2f}")`,
      codeW: 8.4,
      points: ['AUC needs probabilities, not 0/1 predictions.', 'Pick the threshold from the costs of each mistake.', 'In a real project, choose it on validation data.', 'Save the threshold with the model.'],
    },
    {
      type: 'steps', title: 'Imbalanced classes: what to do',
      steps: [
        { icon: 'LuSplit', head: 'Stratify', text: 'Keep the class ratio in every split and fold.' },
        { icon: 'LuScale', head: 'Weight', text: 'class_weight="balanced" makes rare-class errors cost more.' },
        { icon: 'LuChartSpline', head: 'Right metrics', text: 'Recall, precision, F1, PR curve; not accuracy.' },
        { icon: 'LuSlidersHorizontal', head: 'Threshold', text: 'Move it to match the cost of each mistake.' },
      ],
    },
    {
      type: 'mistakes', title: 'Classification mistakes we see most',
      items: [
        { bad: 'Reporting 95% accuracy on 95/5 data.', fix: 'Report recall and precision for the rare class.' },
        { bad: 'AUC from predict() labels.', fix: 'Pass predict_proba(X)[:, 1].' },
        { bad: 'Choosing the threshold on the test set.', fix: 'Choose on validation data; test once.' },
        { bad: 'Reading sklearn’s matrix upside down.', fix: 'Rows = actual, columns = predicted, class 0 first.' },
      ],
    },
    {
      type: 'lab', title: 'Classification lab', ref: 'L18 practice', time: '75 min',
      goal: 'A logistic regression model whose threshold is chosen for the problem, with every metric explained.',
      steps: [
        'Pick a yes/no target; split with stratify; score a most-frequent-class baseline.',
        'Train a scaled logistic regression; print the confusion matrix and report.',
        'Plot the ROC curve; report AUC; try class_weight="balanced".',
        'Choose a threshold from the cost of each mistake; justify it in two lines.',
      ],
      deliver: 'Lab sign-off: notebook with matrix, report, ROC-AUC and a justified threshold.',
      visual: { kind: 'terminal', title: 'report', lines: ['          precision recall  f1', 'stayed       0.93   0.87  0.90', 'dropped      0.67   0.80  0.73', 'AUC 0.83, threshold 0.40', '(illustrative numbers)'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Lowering the threshold from 0.5 to 0.3 usually:', options: ['Raises precision and recall', 'Raises recall, lowers precision', 'Lowers recall, raises precision', 'Changes the AUC'], answer: 1, why: 'More students are flagged: more caught, more false alarms. AUC does not depend on the threshold.' },
        { q: 'An AUC of 0.5 means the model:', options: ['Is perfect', 'Ranks no better than random', 'Is 50% accurate', 'Has recall 0.5'], answer: 1, why: 'AUC measures ranking quality; 0.5 is chance.' },
      ],
    },
  ],
  recap: [
    'Logistic regression passes a linear score through the sigmoid to get a probability.',
    'The confusion matrix gives TP, FP, FN, TN; every other metric comes from it.',
    'Precision: of those flagged, how many were right. Recall: of real cases, how many were caught.',
    'Accuracy misleads on imbalanced data; use recall, precision, F1 and class weights.',
    'ROC-AUC scores the ranking; the threshold is a separate choice based on costs.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Precision, recall, F1 by hand for 2 matrices.', 'σ(z) for z = −1, 0, 1.'] },
    { level: 'Core', items: ['Classification lab.', 'Justify a threshold in two lines.'] },
    { level: 'Stretch', items: ['Precision-recall curve and average precision.', 'Multiclass with 3 labels.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTrees', k: 'Next week', t: 'KNN, Naive Bayes and decision trees, compared with the same metrics.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Lab sign-off: classification lab with a justified threshold.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Think of a yes/no decision you make with a flowchart: that is a decision tree.' },
    ],
  },
};
