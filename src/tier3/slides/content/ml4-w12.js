// Machine Learning, week 12: feature selection, imbalanced data, class weights and the start of PCA. Sessions 35–37.
module.exports = {
  weekTitle: 'Feature selection and imbalanced data',
  outcomes: [
    { icon: 'LuFilter', t: 'Select features with filter, wrapper and embedded methods inside a pipeline.' },
    { icon: 'LuShuffle', t: 'Explain why permutation importance is more honest than impurity importance.' },
    { icon: 'LuScale', t: 'Handle imbalanced classes with oversampling, SMOTE, undersampling and class weights.' },
    { icon: 'LuGauge', t: 'Pick metrics and a decision threshold that suit a rare positive class.' },
    { icon: 'LuGrid3X3', t: 'Explain why we reduce dimensions and compute a covariance matrix.' },
  ],
  roadmap: [
    { icon: 'LuSlidersHorizontal', k: 'Week 11', t: 'Tuning and features', s: 'CV, grid, random, Optuna, engineering.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Selection and imbalance', s: 'Fewer features, rare classes, covariance.' },
    { icon: 'LuMinimize2', k: 'Week 13', t: 'Dimensionality reduction', s: 'PCA, SVD, t-SNE and UMAP.' },
    { icon: 'LuFlaskConical', k: 'Lab 14', t: 'Selection and imbalance', s: 'Permutation importance, SMOTE, weights.' },
  ],
  body: [
    // ---------------- Session 35 ----------------
    { type: 'divider', n: 35, icon: 'LuFilter', topics: ['Why fewer features', 'Filter, wrapper and embedded methods', 'Impurity vs permutation importance', 'Imbalanced datasets', 'Oversampling, SMOTE, undersampling'] },
    {
      type: 'keyidea', icon: 'LuFilter',
      statement: 'More features is not always better. Useless or duplicated columns add noise, slow training and make models harder to explain. Feature selection keeps the columns that carry signal, and it must be learned on training data only, just like scaling.',
      sub: 'Selection drops columns you already have. Week 13’s PCA builds new columns from combinations of the old ones.',
    },
    {
      type: 'table', title: 'Three families of feature selection',
      head: ['Family', 'How it decides', 'Examples', 'Cost'],
      widths: [0.16, 0.36, 0.3, 0.18],
      rows: [
        ['Filter', 'Scores each feature against the target, model-free', 'Variance threshold, mutual information, chi²', 'Cheap'],
        ['Wrapper', 'Trains the model on subsets and keeps the best', 'RFE, RFECV, forward selection', 'Expensive'],
        ['Embedded', 'Selection happens while the model trains', 'L1 (Lasso), tree importances', 'Moderate'],
      ],
      note: 'Filters miss interactions between features; wrappers catch them but can overfit the CV score.',
    },
    {
      type: 'code', title: 'Filter methods in a pipeline', lang: 'python', file: 'filter_select.py',
      code: `from sklearn.pipeline import Pipeline
from sklearn.feature_selection import (
    VarianceThreshold, SelectKBest, mutual_info_classif)
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score

pipe = Pipeline([
    ("drop_const", VarianceThreshold(0.0)),   # constant columns
    ("top_k", SelectKBest(mutual_info_classif, k=15)),
    ("model", RandomForestClassifier(random_state=0)),
])
scores = cross_val_score(pipe, X_train, y_train,
                         cv=5, scoring="f1")
print(f"F1 {scores.mean():.3f} +/- {scores.std():.3f}")

pipe.fit(X_train, y_train)
kept = pipe[:-1].get_feature_names_out(X_train.columns)
print(len(kept), "kept:", list(kept)[:5], "...")`,
      points: ['Inside the pipeline: no leakage.', 'Mutual information catches non-linear links.', 'Tune k like any hyperparameter.'],
    },
    {
      type: 'code', title: 'Wrapper and embedded methods', lang: 'python', file: 'model_select.py',
      code: `from sklearn.feature_selection import RFECV, SelectFromModel
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold

# wrapper: drop the weakest feature, refit, repeat
rfe = RFECV(LogisticRegression(max_iter=2000),
            step=1, cv=StratifiedKFold(5), scoring="f1")
rfe.fit(X_train_scaled, y_train)
print("RFECV keeps", rfe.n_features_, "features")

# embedded: L1 pushes useless weights to exactly zero
l1 = LogisticRegression(penalty="l1", C=0.1,
                        solver="liblinear")
sfm = SelectFromModel(l1).fit(X_train_scaled, y_train)
print("L1 keeps", sfm.get_support().sum(), "features")`,
      points: ['RFECV picks the count by CV.', 'Smaller C means more zeros.', 'Scale first: L1 is scale-sensitive.'],
    },
    {
      type: 'compare', title: 'Impurity importance vs permutation importance', vs: true,
      cols: [
        { head: 'Impurity (feature_importances_)', icon: 'LuTrees', tone: 'warn', items: ['Free: computed during training', 'Measured on training data', 'Inflates high-cardinality columns', 'Splits credit oddly between correlated features'] },
        { head: 'Permutation importance', icon: 'LuShuffle', tone: 'good', items: ['Shuffle one column, measure the drop', 'Measured on held-out data', 'Works for any fitted model', 'Costs n_features × n_repeats scorings'] },
      ],
      verdict: 'Use impurity importance for a quick look; report permutation importance on the test set.',
    },
    {
      type: 'code', title: 'Permutation importance on the test set', lang: 'python', file: 'perm_importance.py',
      code: `import pandas as pd
from sklearn.inspection import permutation_importance

model = best_gbm.fit(X_train, y_train)      # tuned in week 11
r = permutation_importance(model, X_test, y_test,
                           scoring="f1", n_repeats=10,
                           random_state=0, n_jobs=-1)

imp = (pd.DataFrame({"mean": r.importances_mean,
                     "std": r.importances_std},
                    index=X_test.columns)
         .sort_values("mean", ascending=False))
print(imp.head(8).round(3))

# a drop near 0, or within one std of 0: candidate to remove
weak = imp.index[imp["mean"] <= imp["std"]]
print("weak:", list(weak))`,
      points: ['Score drop when a column is shuffled.', 'n_repeats gives an error bar.', 'Correlated twins can both look weak.'],
    },
    {
      type: 'diagram', title: 'A random ID column fools impurity importance',
      visual: { kind: 'chart', type: 'bar', title: 'Importance on the fraud data (illustrative, scaled 0–1)', legend: true, data: [
        { name: 'Impurity', labels: ['merchant_risk', 'amount', 'txn_id', 'hour', 'device_age'], values: [0.31, 0.24, 0.21, 0.14, 0.1] },
        { name: 'Permutation', labels: ['merchant_risk', 'amount', 'txn_id', 'hour', 'device_age'], values: [0.42, 0.3, 0.01, 0.16, 0.11] },
      ] },
      side: { head: 'Reading it', items: ['txn_id is a random number per row.', 'Trees split on it to memorise rows.', 'Shuffling it on test data changes nothing.', 'Permutation importance shows the truth: drop it.'] },
    },
    {
      type: 'stat', title: 'Imbalanced data: when accuracy lies',
      lead: 'A card-fraud set with 10,000 transactions, of which 200 are fraud.',
      stats: [
        { value: '2%', label: 'positive (fraud) class' },
        { value: '98%', label: 'accuracy of “never fraud”' },
        { value: '0', label: 'frauds that model catches' },
      ],
      note: 'Answer to last week’s “before class” question: a model can score 98% while being useless. Measure the rare class directly.',
    },
    {
      type: 'compare', title: 'Resampling the training set', vs: true,
      cols: [
        { head: 'Oversampling the minority', icon: 'LuCopyPlus', tone: 'sky', items: ['Random: repeat fraud rows', 'SMOTE: create new, synthetic fraud rows', 'Keeps every legitimate row', 'Risk: overfitting to copies'] },
        { head: 'Undersampling the majority', icon: 'LuScissors', tone: 'warn', items: ['Random: drop legitimate rows', 'Fast: smaller training set', 'Good when data is plentiful', 'Risk: throwing away information'] },
      ],
      verdict: 'Resample the training folds only. Validation and test sets keep the real class ratio.',
    },
    {
      type: 'steps', title: 'How SMOTE makes a synthetic sample',
      steps: [
        { icon: 'LuMousePointerClick', head: 'Pick', text: 'Choose a minority-class point x, for example one fraud row.' },
        { icon: 'LuNetwork', head: 'Neighbours', text: 'Find its k nearest minority neighbours (k = 5 by default).' },
        { icon: 'LuShuffle', head: 'Choose', text: 'Pick one neighbour n at random.' },
        { icon: 'LuSpline', head: 'Interpolate', text: 'New point = x + λ·(n − x), with λ random in [0, 1]: on the line between them.' },
      ],
    },
    {
      type: 'code', title: 'SMOTE without leakage: imblearn Pipeline', lang: 'python', file: 'smote_cv.py',
      code: `from imblearn.pipeline import Pipeline       # not sklearn's
from imblearn.over_sampling import SMOTE
from imblearn.under_sampling import RandomUnderSampler
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score

pipe = Pipeline([
    ("scale", StandardScaler()),
    ("smote", SMOTE(sampling_strategy=0.2, random_state=0)),
    ("under", RandomUnderSampler(sampling_strategy=0.5,
                                 random_state=0)),
    ("model", LogisticRegression(max_iter=2000)),
])
# resampling runs on each training fold only, never on
# the validation fold or at predict() time
ap = cross_val_score(pipe, X_train, y_train, cv=5,
                     scoring="average_precision")
print(f"PR-AUC {ap.mean():.3f}")`,
      points: ['Samplers only run during fit.', '0.2: minority grows to 20% of majority.', 'Then undersample to 1 : 2.'],
    },
    {
      type: 'mistakes', title: 'Selection and resampling mistakes',
      items: [
        { bad: 'Running SMOTE on the whole dataset, then splitting.', fix: 'Synthetic points leak into validation. Resample inside an imblearn Pipeline.' },
        { bad: 'Selecting features on all data before cross-validation.', fix: 'The CV score is then optimistic. Put the selector inside the pipeline.' },
        { bad: 'Dropping a feature because impurity importance is low.', fix: 'Check permutation importance on held-out data, and watch for correlated twins.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which method trains the model repeatedly on feature subsets?', options: ['Filter', 'Wrapper', 'Embedded', 'PCA'], answer: 1, why: 'RFE and forward selection wrap the model.' },
      { q: 'Where does SMOTE place a synthetic point?', options: ['At a random location', 'On a line between two minority points', 'At the class mean', 'On a majority point'], answer: 1, why: 'It interpolates between a point and a minority neighbour.' },
    ] },

    // ---------------- Session 36 ----------------
    { type: 'divider', n: 36, icon: 'LuScale', topics: ['Class weights', 'Data augmentation overview', 'Metrics for imbalance', 'Choosing a threshold', 'Why reduce dimensions; covariance'] },
    {
      type: 'keyidea', icon: 'LuScale',
      statement: 'Class weights change the loss instead of the data. A mistake on a rare fraud row costs more than a mistake on a common legitimate row, so the model cannot win by ignoring the minority. No rows are copied or thrown away.',
      sub: '“balanced” weight for class c = n_samples / (n_classes × count of c). Fraud: 10,000 / (2 × 200) = 25; legitimate: 10,000 / (2 × 9,800) ≈ 0.51.',
    },
    {
      type: 'code', title: 'Class weights in scikit-learn', lang: 'python', file: 'class_weights.py',
      code: `import numpy as np
from sklearn.utils.class_weight import compute_class_weight
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import (RandomForestClassifier,
                              HistGradientBoostingClassifier)

w = compute_class_weight("balanced", classes=np.unique(y_train),
                         y=y_train)
print(dict(zip([0, 1], w.round(2))))  # {0: 0.51, 1: 25.0}

models = {
    "logreg": LogisticRegression(class_weight="balanced",
                                 max_iter=2000),
    "forest": RandomForestClassifier(class_weight="balanced",
                                     random_state=0),
    "hgb": HistGradientBoostingClassifier(
        class_weight="balanced"),
}
# custom: class_weight={0: 1, 1: 10}; XGBoost and LightGBM use
# scale_pos_weight = negatives / positives (here 49)`,
      points: ['One argument, no extra rows.', 'Treat the weight as a hyperparameter.', 'Works with any CV setup.'],
    },
    {
      type: 'table', title: 'Imbalance remedies side by side',
      head: ['Remedy', 'Changes', 'Strength', 'Watch out for'],
      widths: [0.22, 0.2, 0.3, 0.28],
      rows: [
        ['Random oversampling', 'Data', 'Simple; keeps all rows', 'Overfitting to repeats'],
        ['SMOTE', 'Data', 'New, varied minority rows', 'Noise near class overlap'],
        ['Random undersampling', 'Data', 'Fast on big data', 'Lost information'],
        ['Class weights', 'Loss', 'No new rows; easy to tune', 'Probabilities shift'],
        ['Threshold tuning', 'Decision', 'Free; works after training', 'Needs a validation set'],
      ],
      note: 'Often the best results come from class weights or no resampling at all, plus a tuned threshold. Always compare.',
    },
    {
      type: 'table', title: 'Data augmentation: an overview',
      head: ['Data type', 'Typical augmentations', 'Purpose'],
      widths: [0.18, 0.5, 0.32],
      rows: [
        ['Images', 'Flip, rotate, crop, colour jitter, noise', 'More varied training images'],
        ['Text', 'Synonym swap, back-translation, word drop', 'More phrasings of rare labels'],
        ['Audio', 'Time shift, pitch shift, background noise', 'Robust to recording conditions'],
        ['Tabular', 'SMOTE and its variants; small jitter', 'Grow the minority class'],
      ],
      note: 'Augment the training set only, and keep the label true: a flipped “6” is a “9”.',
    },
    {
      type: 'table', title: 'Choosing a metric for a rare class',
      head: ['Metric', 'Answers', 'On “never fraud”'],
      widths: [0.24, 0.5, 0.26],
      rows: [
        ['Accuracy', 'Share of all predictions that are right', '0.98: misleading'],
        ['Precision', 'Of the rows flagged, how many are fraud?', 'Undefined (no flags)'],
        ['Recall', 'Of the frauds, how many did we catch?', '0.00'],
        ['F1', 'Balance of precision and recall', '0.00'],
        ['PR-AUC (avg. precision)', 'Precision–recall over all thresholds', '0.02 (the base rate)'],
        ['Balanced accuracy', 'Mean of recall on each class', '0.50'],
        ['MCC', 'Correlation of predictions with truth', '0.00'],
      ],
      note: 'ROC-AUC can look high on very imbalanced data; PR-AUC is usually more informative for the rare class.',
    },
    {
      type: 'code', title: 'Metrics and a tuned threshold', lang: 'python', file: 'threshold.py',
      code: `import numpy as np
from sklearn.metrics import (average_precision_score, f1_score,
    balanced_accuracy_score, precision_recall_curve)

p = model.predict_proba(X_val)[:, 1]
print("PR-AUC", round(average_precision_score(y_val, p), 3))

prec, rec, thr = precision_recall_curve(y_val, p)
f1 = 2 * prec * rec / (prec + rec + 1e-12)
best = thr[np.argmax(f1[:-1])]  # last point has no thr
print(f"best threshold {best:.2f} (default 0.50)")

# or: highest threshold that still catches 80% of fraud
ok = thr[rec[:-1] >= 0.80]
t80 = ok.max() if ok.size else 0.0

pred = (model.predict_proba(X_test)[:, 1] >= best).astype(int)
print("test F1", round(f1_score(y_test, pred), 3))
print("bal-acc", round(balanced_accuracy_score(y_test, pred), 3))`,
      points: ['Pick the threshold on validation data.', 'Then apply it once to test.', 'Business rules can set a recall floor.'],
    },
    {
      type: 'diagram', title: 'Precision and recall trade off with the threshold',
      visual: { kind: 'chart', type: 'line', title: 'Validation precision and recall by threshold (illustrative)', xTitle: 'Threshold', legend: true, data: [
        { name: 'Precision', labels: ['0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8'], values: [0.22, 0.38, 0.52, 0.63, 0.71, 0.78, 0.84, 0.9] },
        { name: 'Recall', labels: ['0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8'], values: [0.93, 0.88, 0.83, 0.76, 0.66, 0.55, 0.43, 0.3] },
      ] },
      side: { head: 'Reading it', items: ['Lower threshold: more flags, more recall.', 'Higher threshold: fewer, surer flags.', 'Best F1 here sits near 0.4.', 'Cost of a missed fraud decides the point.'] },
    },
    {
      type: 'cards', title: 'Why reduce dimensions?',
      cards: [
        { icon: 'LuBoxes', head: 'Curse of dimensionality', text: 'In many dimensions points are far apart, so distance-based models (k-NN, k-means) weaken.' },
        { icon: 'LuCopy', head: 'Redundancy', text: 'Correlated columns repeat the same information and make linear models unstable.' },
        { icon: 'LuZap', head: 'Speed and memory', text: 'Fewer columns train faster and need less storage.' },
        { icon: 'LuEye', head: 'Visualisation', text: 'Two or three components let you plot and inspect the data.' },
      ],
    },
    {
      type: 'code', title: 'The covariance matrix with NumPy', lang: 'python', file: 'covariance.py',
      code: `import numpy as np

hours = np.array([2, 4, 6, 8, 10])        # study hours
score = np.array([50, 60, 65, 80, 95])    # exam score
X = np.column_stack([hours, score])       # 5 rows x 2 features

Xc = X - X.mean(axis=0)                   # centre each column
C = Xc.T @ Xc / (len(X) - 1)              # sample covariance
print(C)              # [[ 10.   55. ]
                      #  [ 55.  312.5]]
print(np.allclose(C, np.cov(X, rowvar=False)))   # True

corr = C[0, 1] / np.sqrt(C[0, 0] * C[1, 1])
print(round(corr, 3))                     # 0.984`,
      points: ['Diagonal: each feature’s variance.', 'Off-diagonal: how pairs move together.', 'Symmetric: C[i, j] = C[j, i].'],
    },
    {
      type: 'table', title: 'Reading the covariance matrix',
      head: ['Entry', 'Value', 'Meaning'],
      widths: [0.22, 0.16, 0.62],
      rows: [
        ['var(hours)', '10', 'Hours spread around their mean of 6'],
        ['var(score)', '312.5', 'Scores spread much more: units differ, so scale first'],
        ['cov(hours, score)', '55', 'Positive: more hours go with higher scores'],
        ['corr(hours, score)', '0.984', 'Covariance scaled to −1 … 1: almost a straight line'],
      ],
      note: 'PCA (week 13) finds the directions of greatest variance: the eigenvectors of this matrix.',
    },
    {
      type: 'mistakes', title: 'Imbalance and covariance mistakes',
      items: [
        { bad: 'Reporting accuracy on a 2% positive class.', fix: 'Report PR-AUC, recall and precision, or F1, for the rare class.' },
        { bad: 'Tuning the threshold on the test set.', fix: 'Choose it on validation data, then score test once.' },
        { bad: 'Comparing covariances of features in different units.', fix: 'Standardise first, or compare correlations instead.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'With class_weight="balanced", 200 frauds in 10,000 rows get weight…', options: ['0.51', '2', '25', '50'], answer: 2, why: '10,000 / (2 × 200) = 25.' },
      { q: 'What sits on the diagonal of a covariance matrix?', options: ['Correlations', 'Each feature’s variance', 'Means', 'Zeros'], answer: 1, why: 'cov(x, x) is the variance of x.' },
    ] },

    // ---------------- Session 37 ----------------
    { type: 'divider', n: 37, icon: 'LuFlaskConical', topics: ['Lab 14 brief', 'Collinearity and VIF', 'Permutation importance and selection', 'Five imbalance strategies compared', 'Writing the recommendation'] },
    {
      type: 'steps', title: 'Lab 14 plan: two hours',
      steps: [
        { icon: 'LuGrid3X3', head: 'Collinearity', text: 'Correlation heatmap and VIF; remove one of each near-duplicate pair.' },
        { icon: 'LuShuffle', head: 'Importance', text: 'Permutation importance for the tuned model; drop weak features and re-score.' },
        { icon: 'LuScale', head: 'Imbalance', text: 'Compare none, oversampling, SMOTE, undersampling and class weights.' },
        { icon: 'LuFileText', head: 'Report', text: 'Table, plots and a three-line recommendation in the notebook.' },
      ],
    },
    {
      type: 'code', title: 'Collinearity: correlation and VIF', lang: 'python', file: 'collinearity.py',
      code: `import numpy as np
import pandas as pd
from statsmodels.stats.outliers_influence import (
    variance_inflation_factor)

num = X_train.select_dtypes("number")
corr = num.corr().abs()
upper = corr.where(np.triu(np.ones(corr.shape), k=1) > 0)
pairs = upper.stack().loc[lambda s: s > 0.9]
print(pairs.sort_values(ascending=False))   # near-duplicates

Z = (num - num.mean()) / num.std()
vif = pd.Series(
    [variance_inflation_factor(Z.values, i)
     for i in range(Z.shape[1])], index=Z.columns)
print(vif.sort_values(ascending=False).head())
# VIF > 10: the column is explained by the others`,
      points: ['|r| > 0.9: keep the clearer one.', 'VIF catches combinations, not just pairs.', 'Matters most for linear models.'],
    },
    {
      type: 'code', title: 'Comparing five imbalance strategies', lang: 'python', file: 'compare_imbalance.py',
      code: `from imblearn.pipeline import make_pipeline
from imblearn.over_sampling import RandomOverSampler, SMOTE
from imblearn.under_sampling import RandomUnderSampler
from sklearn.model_selection import cross_validate
from sklearn.ensemble import (
    HistGradientBoostingClassifier as HGB)

steps = {
    "none":      [],
    "oversample": [RandomOverSampler(random_state=0)],
    "smote":     [SMOTE(random_state=0)],
    "undersample": [RandomUnderSampler(random_state=0)],
}
rows = [(n, make_pipeline(*s, HGB(random_state=0)))
        for n, s in steps.items()]
rows.append(("weights", HGB(class_weight="balanced")))

for name, pipe in rows:
    cv = cross_validate(pipe, X_train, y_train, cv=5,
                        scoring=["average_precision", "recall"])
    ap = cv["test_average_precision"].mean()
    print(f"{name:12} PR-AUC {ap:.3f}")`,
      codeW: 8.4,
      points: ['Same model, same folds for all.', 'Score PR-AUC and recall.', 'Then tune the threshold for the winner.'],
    },
    {
      type: 'table', title: 'The results table to submit',
      head: ['Strategy', 'Train rows', 'CV PR-AUC', 'Recall @ 0.5', 'Fit time'],
      widths: [0.24, 0.18, 0.2, 0.2, 0.18],
      rows: [
        ['None', '8,000', '0.61', '0.48', '4 s'],
        ['Random oversampling', '15,680', '0.63', '0.69', '7 s'],
        ['SMOTE', '15,680', '0.64', '0.72', '8 s'],
        ['Random undersampling', '320', '0.52', '0.83', '1 s'],
        ['Class weights', '8,000', '0.66', '0.74', '4 s'],
      ],
      note: 'Illustrative numbers. Undersampling catches more fraud at 0.5 but its PR-AUC is lowest: it raises recall by flagging much more.',
    },
    {
      type: 'diagram', title: 'PR-AUC by strategy',
      visual: { kind: 'chart', type: 'bar', title: 'Cross-validated PR-AUC (illustrative)', data: [{ name: 'PR-AUC', labels: ['None', 'Oversample', 'SMOTE', 'Undersample', 'Weights'], values: [0.61, 0.63, 0.64, 0.52, 0.66] }] },
      side: { head: 'What to write', items: ['Class weights won with no extra rows.', 'SMOTE beat plain copying slightly.', 'Undersampling lost information.', 'Next: tune the threshold, score test once.'] },
    },
    {
      type: 'mistakes', title: 'Where lab 14 goes wrong',
      items: [
        { bad: 'Using sklearn’s Pipeline with SMOTE.', fix: 'It raises an error or resamples at the wrong time. Import Pipeline from imblearn.pipeline.' },
        { bad: 'Comparing strategies on different folds.', fix: 'Fix the CV splitter and random_state so every strategy sees the same folds.' },
        { bad: 'Dropping both features in a correlated pair.', fix: 'Drop one, keep the clearer or cheaper one, and re-score.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A VIF of 25 for a column means…', options: ['It is the target', 'Other columns predict it well', 'It has no variance', 'It is categorical'], answer: 1, why: 'High VIF: the column is nearly a combination of others.' },
      { q: 'Which strategy keeps the training set size unchanged?', options: ['SMOTE', 'Oversampling', 'Undersampling', 'Class weights'], answer: 3, why: 'Weights change the loss, not the rows.' },
    ] },
    {
      type: 'lab', title: 'Lab 14: feature selection and imbalance', ref: 'Lab 14', time: '2 hours',
      goal: 'Remove collinear and weak features using VIF and permutation importance, then compare five imbalance strategies under the same cross-validation.',
      steps: [
        'Heatmap and VIF; drop one of each near-duplicate pair.',
        'Permutation importance on test; drop weak features, re-score.',
        'Run none, oversample, SMOTE, undersample, weights.',
        'Tune the winner’s threshold; score test once; write up.',
      ],
      deliver: 'lab14.ipynb pushed to GitHub with the importance plot, the results table and a three-line recommendation; trainer sign-off.',
      visual: { kind: 'terminal', title: 'lab14.ipynb', lines: ['dropped: txn_id, amount_usd', 'none        PR-AUC 0.612', 'smote       PR-AUC 0.641', 'weights     PR-AUC 0.663', 'threshold 0.38 -> test F1 0.71'] },
    },
  ],
  recap: [
    'Filter, wrapper and embedded methods select features; keep the selector inside the pipeline.',
    'Permutation importance on held-out data is the honest measure; impurity importance can be fooled.',
    'Resample training folds only: oversampling, SMOTE and undersampling each trade off differently.',
    'Class weights change the loss; pick PR-AUC, recall or F1, and tune the threshold on validation data.',
    'High dimensions hurt distance-based models; the covariance matrix shows variance and how features move together.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Compute balanced class weights by hand for 50 positives in 1,000 rows.', 'Build the covariance matrix of three columns with np.cov.'] },
    { level: 'Core', items: ['Add a random column to your data and compare its impurity and permutation importance.', 'Plot precision and recall against threshold for your lab model.'] },
    { level: 'Stretch', items: ['Try SMOTE variants (BorderlineSMOTE, SMOTEENN) and compare PR-AUC.', 'Use RFECV with a forest and explain how many features it keeps.'] },
  ],
  next: {
    cards: [
      { icon: 'LuMinimize2', k: 'Next week', t: 'PCA from the covariance matrix and SVD, then t-SNE and UMAP; ST2 syllabus (lectures 25–50) complete; Lab 15.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 14 notebook pushed with the importance plot and results table.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Your 2-D data lies almost on a line. If you could keep only one direction, which would you keep, and why?' },
    ],
  },
};
