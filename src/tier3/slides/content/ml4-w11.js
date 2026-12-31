// Machine Learning, week 11: tuning ensembles, Optuna and feature engineering. Sessions 32–34.
module.exports = {
  weekTitle: 'Tuning models and engineering features',
  outcomes: [
    { icon: 'LuScale', t: 'Decide when boosting is likely to beat a random forest on tabular data.' },
    { icon: 'LuLayers', t: 'Estimate performance honestly with K-fold and stratified K-fold cross-validation.' },
    { icon: 'LuSlidersHorizontal', t: 'Tune hyperparameters with grid search, random search and nested cross-validation.' },
    { icon: 'LuSparkles', t: 'Run an Optuna study with a TPE sampler and pruning.' },
    { icon: 'LuWrench', t: 'Engineer interaction, binned, date and text features without leaking information.' },
  ],
  roadmap: [
    { icon: 'LuTrees', k: 'Week 10', t: 'Ensembles', s: 'Bagging, random forests, boosting.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Tuning and features', s: 'CV, grid, random, Optuna, feature engineering.' },
    { icon: 'LuFilter', k: 'Week 12', t: 'Selection and imbalance', s: 'Feature selection, SMOTE, class weights, PCA.' },
    { icon: 'LuFlaskConical', k: 'Lab 13', t: 'CV and tuning', s: 'Stratified K-fold, grid, random, Optuna.' },
  ],
  body: [
    // ---------------- Session 32 ----------------
    { type: 'divider', n: 32, icon: 'LuSlidersHorizontal', topics: ['When boosting beats a forest', 'Parameters vs hyperparameters', 'K-fold cross-validation', 'Grid search and random search', 'Nested cross-validation'] },
    {
      type: 'table', title: 'Forest or boosting? A decision guide',
      head: ['Situation', 'Usually wins', 'Why'],
      widths: [0.38, 0.2, 0.42],
      rows: [
        ['Little time to tune; need a solid baseline', 'Forest', 'Good results with default settings'],
        ['Large tabular data, accuracy matters most', 'Boosting', 'Lower bias; tuned GBMs top most leaderboards'],
        ['Very noisy labels', 'Forest', 'Averaging is robust; boosting chases noise'],
        ['Many weak, interacting signals', 'Boosting', 'Each round adds a small correction'],
        ['Need fast, parallel training', 'Forest', 'Trees train independently'],
        ['Strict latency at prediction time', 'Boosting', 'Fewer, shallower trees once tuned'],
      ],
      note: 'These are tendencies, not laws. The only reliable answer is a fair comparison with cross-validation.',
    },
    {
      type: 'keyidea', icon: 'LuSlidersHorizontal',
      statement: 'Parameters are learned from data: split thresholds, leaf values, weights. Hyperparameters are chosen before training: max_depth, learning_rate, n_estimators. Tuning means trying hyperparameters and scoring each choice on data the model did not train on.',
      sub: 'Scoring those choices on the test set leaks it. The test set is opened once, at the very end.',
    },
    {
      type: 'diagram', title: '5-fold cross-validation',
      visual: { kind: 'array', rows: [
        { label: 'Run 1', values: ['V', 'T', 'T', 'T', 'T'], hot: [0] },
        { label: 'Run 2', values: ['T', 'V', 'T', 'T', 'T'], hot: [1] },
        { label: 'Run 3', values: ['T', 'T', 'V', 'T', 'T'], hot: [2] },
        { label: 'Run 4', values: ['T', 'T', 'T', 'V', 'T'], hot: [3] },
        { label: 'Run 5', values: ['T', 'T', 'T', 'T', 'V'], hot: [4] },
      ] },
      side: { head: 'Which splitter?', items: ['V = validation fold, T = training folds.', 'Report the mean ± spread of 5 scores.', 'KFold: regression.', 'StratifiedKFold: keeps class ratios.', ] },
    },
    {
      type: 'code', title: 'Cross-validation in scikit-learn', lang: 'py', file: 'cv.py',
      code: `from sklearn.model_selection import (StratifiedKFold,
                                     cross_validate)
from sklearn.ensemble import RandomForestClassifier

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
forest = RandomForestClassifier(n_estimators=300, n_jobs=-1,
                                random_state=42)

scores = cross_validate(forest, X_train, y_train, cv=cv,
                        scoring=["accuracy", "f1"])
for name in ["test_accuracy", "test_f1"]:
    s = scores[name]
    print(f"{name:14} {s.mean():.3f} ± {s.std():.3f}")
# test_accuracy  0.868 ± 0.011
# test_f1        0.792 ± 0.019`,
      points: ['“test_” here means the validation fold.', 'shuffle=True with a fixed seed.', 'The spread tells you how stable it is.'],
    },
    {
      type: 'compare', title: 'Grid search or random search?', vs: true,
      cols: [
        { head: 'Grid search', icon: 'LuTable2', tone: 'sky', items: ['Tries every combination', '4 × 4 × 4 = 64 combinations, each fitted per fold', 'Wastes fits on knobs that do not matter', 'Fine for 2–3 knobs with few values'] },
        { head: 'Random search', icon: 'LuShuffle', tone: 'good', items: ['Samples n combinations at random', 'Budget fixed by n_iter, not grid size', 'Tries more values of the knobs that matter', 'Usually as good in far fewer fits'] },
      ],
      verdict: 'With more than three hyperparameters, start with random search and continuous distributions.',
    },
    {
      type: 'code', title: 'Grid search for a random forest', lang: 'py', file: 'grid.py',
      code: `from sklearn.model_selection import GridSearchCV

grid = {
    "max_features": ["sqrt", 0.3, 0.5],
    "min_samples_leaf": [1, 2, 5],
    "max_depth": [None, 12, 24],
}
search = GridSearchCV(
    RandomForestClassifier(n_estimators=300, n_jobs=-1,
                           random_state=42),
    grid, cv=cv, scoring="f1", n_jobs=-1, verbose=1)
search.fit(X_train, y_train)

print(search.best_params_)
print(f"best CV f1 {search.best_score_:.3f}")
# Fitting 5 folds for each of 27 candidates, 135 fits
# {'max_depth': None, 'max_features': 0.3,
#  'min_samples_leaf': 2}
# best CV f1 0.806`,
      points: ['27 combinations × 5 folds = 135 fits.', 'best_estimator_ is refit on all of X_train.', 'Session 32 lab task.'],
    },
    {
      type: 'code', title: 'Random search with distributions', lang: 'py', file: 'random_search.py',
      code: `from scipy.stats import loguniform, randint, uniform
from sklearn.model_selection import RandomizedSearchCV
from sklearn.ensemble import HistGradientBoostingClassifier

space = {
    "learning_rate": loguniform(0.01, 0.3),
    "max_leaf_nodes": randint(15, 128),
    "min_samples_leaf": randint(10, 100),
    "l2_regularization": uniform(0, 5),
}
search = RandomizedSearchCV(
    HistGradientBoostingClassifier(max_iter=500,
                                   random_state=42),
    space, n_iter=40, cv=cv, scoring="f1",
    n_jobs=-1, random_state=42)
search.fit(X_train, y_train)
print(f"best CV f1 {search.best_score_:.3f}")  # 0.824`,
      points: ['loguniform for rates spanning decades.', 'n_iter sets the budget: 200 fits here.', 'Same cv object: fair comparison.'],
    },
    {
      type: 'diagram', title: 'Nested cross-validation',
      visual: { kind: 'boxes', nodes: [
        { id: 'd', x: 0, y: 34, w: 18, h: 30, t: 'All training data', tone: 'acc' },
        { id: 'o', x: 26, y: 0, w: 32, h: 34, t: 'Outer loop: 5 folds', s: 'estimates final performance' },
        { id: 'i', x: 26, y: 56, w: 32, h: 40, t: 'Inner loop: 3 folds', s: 'search picks hyperparameters on the outer training part only' },
        { id: 'r', x: 70, y: 0, w: 30, h: 34, t: 'Outer score', s: 'unbiased: tuning never saw it', tone: 'good' },
        { id: 'b', x: 70, y: 56, w: 30, h: 40, t: 'Cost', s: '5 × 3 × candidates fits', tone: 'warn' },
      ], edges: [{ a: 'd', b: 'o' }, { a: 'o', b: 'i', t: 'each fold' }, { a: 'o', b: 'r' }, { a: 'i', b: 'b', dash: true }] },
      side: { head: 'Why bother', items: ['best_score_ is optimistic: it chose the max.', 'Nested CV scores the whole tuning process.', 'Use it to compare model families.', 'cross_val_score(search, X, y).'] },
    },
    {
      type: 'mistakes', title: 'Tuning mistakes',
      items: [
        { bad: 'Reporting best_score_ as the expected accuracy.', fix: 'It is the best of many tries: optimistic. Check on the test set once, or use nested CV.' },
        { bad: 'Scaling or encoding the whole dataset before CV.', fix: 'Put preprocessing in a Pipeline so each fold fits it on its own training part.' },
        { bad: 'A grid with 6 knobs × 5 values.', fix: '15,625 combinations. Use random search or Optuna instead.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which splitter keeps the class ratio the same in every fold?', options: ['KFold', 'StratifiedKFold', 'TimeSeriesSplit', 'ShuffleSplit'], answer: 1, why: 'It stratifies on y.' },
      { q: 'A grid has 3 × 4 × 5 values with cv=5. How many fits?', options: ['60', '12', '300', '65'], answer: 2, why: '60 candidates × 5 folds = 300 (plus one refit).' },
    ] },

    // ---------------- Session 33 ----------------
    { type: 'divider', n: 33, icon: 'LuSparkles', topics: ['Bayesian optimisation', 'Optuna: studies, trials and samplers', 'Pruning bad trials early', 'Feature engineering'] },
    {
      type: 'keyidea', icon: 'LuSparkles',
      statement: 'Grid and random search ignore what they have already learned. Bayesian optimisation keeps a model of which settings scored well and proposes the next trial where improvement looks most likely.',
      sub: 'Optuna’s default sampler, TPE, does this with two density estimates: one for good trials and one for the rest.',
    },
    {
      type: 'table', title: 'Three ways to search',
      head: ['', 'Grid', 'Random', 'Bayesian (Optuna TPE)'],
      widths: [0.22, 0.24, 0.24, 0.3],
      rows: [
        ['Uses past results', 'No', 'No', 'Yes'],
        ['Budget control', 'Size of the grid', 'n_iter', 'n_trials or timeout'],
        ['Fully parallel', 'Yes', 'Yes', 'Partly'],
        ['Stops bad trials early', 'No', 'No', 'Yes, with a pruner'],
        ['Best for', '2–3 knobs, few values', 'Quick broad search', 'Expensive models, many knobs'],
      ],
    },
    {
      type: 'code', title: 'An Optuna study for gradient boosting', lang: 'py', file: 'tune_optuna.py',
      code: `import optuna
from lightgbm import LGBMClassifier

def objective(trial):
    f, i = trial.suggest_float, trial.suggest_int
    params = dict(
        learning_rate=f("learning_rate", 0.01, 0.3, log=True),
        num_leaves=i("num_leaves", 15, 255, log=True),
        min_child_samples=i("min_child_samples", 5, 100),
        subsample=f("subsample", 0.6, 1.0), subsample_freq=1,
        colsample_bytree=f("colsample_bytree", 0.5, 1.0),
        reg_lambda=f("reg_lambda", 1e-3, 10, log=True),
    )
    model = LGBMClassifier(n_estimators=400, verbose=-1,
                           **params)
    return cross_val_score(model, X_train, y_train, cv=cv,
                           scoring="f1").mean()

sampler = optuna.samplers.TPESampler(seed=42)
study = optuna.create_study(direction="maximize", sampler=sampler)
study.optimize(objective, n_trials=60)
print(study.best_value, study.best_params)`,
      codeW: 8.4,
      points: ['suggest_* defines the search space.', 'The objective returns one number.', 'Session 33 lab task.'],
    },
    {
      type: 'diagram', title: 'What an Optuna history looks like',
      visual: { kind: 'chart', type: 'line', title: 'Best CV F1 so far against trial number', xTitle: 'Trial', legend: true, data: [
        { name: 'Optuna TPE', labels: ['1', '5', '10', '20', '30', '40', '60'], values: [0.781, 0.802, 0.815, 0.826, 0.829, 0.831, 0.832] },
        { name: 'Random search', labels: ['1', '5', '10', '20', '30', '40', '60'], values: [0.781, 0.796, 0.806, 0.815, 0.819, 0.823, 0.825] },
      ] },
      side: { head: 'Reading it', items: ['The first ~10 trials are random in both.', 'TPE then focuses on good regions.', 'Gains flatten: stop when they do.', 'Illustrative curves.'] },
    },
    {
      type: 'code', title: 'Pruning: stop hopeless trials early', lang: 'py', file: 'prune.py',
      code: `def objective(trial):
    params = dict(
        learning_rate=trial.suggest_float("lr", 0.01, 0.3, log=True),
        num_leaves=trial.suggest_int("leaves", 15, 255, log=True),
    )
    scores = []
    for step, (tr, va) in enumerate(cv.split(X_train, y_train)):
        m = LGBMClassifier(n_estimators=400, verbose=-1,
                           **params)
        m.fit(X_train.iloc[tr], y_train.iloc[tr])
        pred = m.predict(X_train.iloc[va])
        scores.append(f1_score(y_train.iloc[va], pred))
        trial.report(np.mean(scores), step)     # after each fold
        if trial.should_prune():
            raise optuna.TrialPruned()
    return np.mean(scores)

pruner = optuna.pruners.MedianPruner(n_warmup_steps=1)
study = optuna.create_study(direction="maximize", pruner=pruner)
study.optimize(objective, n_trials=100, timeout=600)`,
      codeW: 8.4,
      points: ['Report an intermediate score per step.', 'MedianPruner stops below-median trials.', 'timeout caps the wall-clock time.'],
    },
    {
      type: 'keyidea', icon: 'LuWrench',
      statement: 'A model can only use the signal you give it. Feature engineering turns raw columns into forms that expose the pattern: a ratio instead of two totals, the day of the week instead of a timestamp, word counts instead of free text.',
      sub: 'Trees handle many interactions alone, but good features still help them, and linear models depend on them.',
    },
    {
      type: 'table', title: 'Feature engineering toolkit',
      head: ['Kind', 'Example', 'Helps when'],
      widths: [0.18, 0.46, 0.36],
      rows: [
        ['Ratio', 'loan_amount / income', 'The relationship, not the size, matters'],
        ['Interaction', 'is_student × is_weekend', 'An effect depends on another feature'],
        ['Binning', 'age → 18–25, 26–40, 41–60, 60+', 'The effect jumps at thresholds'],
        ['Date parts', 'hour, weekday, month, is_holiday', 'Behaviour follows the calendar'],
        ['Elapsed time', 'days_since_last_order', 'Recency drives the target'],
        ['Text', 'TF-IDF of a review, word count', 'Free text carries signal'],
      ],
    },
    {
      type: 'code', title: 'New features with pandas', lang: 'py', file: 'features.py',
      code: `def add_features(df):
    out = df.copy()
    out["loan_to_income"] = out["loan_amount"] / out["income"]
    out["age_band"] = pd.cut(out["age"], [17, 25, 40, 60, 120],
                     labels=["18-25", "26-40", "41-60", "60+"])
    ts = pd.to_datetime(out["applied_at"])
    out["apply_hour"] = ts.dt.hour
    out["apply_weekday"] = ts.dt.dayofweek
    out["is_weekend"] = out["apply_weekday"] >= 5
    gap = ts - pd.to_datetime(out["last_loan"])
    out["days_since_last"] = gap.dt.days.fillna(-1)
    out["student_wknd"] = out["is_student"] & out["is_weekend"]
    return out.drop(columns=["applied_at", "last_loan"])

X_train = add_features(X_train)
X_test = add_features(X_test)  # same function, no fitting`,
      codeW: 8.4,
      points: ['Row-wise features are leak-free.', 'Anything that learns (means, bins from data) goes in a Pipeline.', 'Drop the raw timestamp.'],
    },
    {
      type: 'code', title: 'Text and numbers in one pipeline', lang: 'py', file: 'pipeline.py',
      code: `from sklearn.compose import ColumnTransformer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

prep = ColumnTransformer([
    ("text", TfidfVectorizer(min_df=3, ngram_range=(1, 2)),
     "review"),
    ("cat", OneHotEncoder(handle_unknown="ignore"),
     ["age_band", "city"]),
    ("num", StandardScaler(),
     ["loan_to_income", "days_since_last"]),
])
model = make_pipeline(prep, LogisticRegression(max_iter=2000))
print(cross_val_score(model, X_train, y_train, cv=cv,
                      scoring="f1").mean())`,
      points: ['TF-IDF is fitted inside each fold.', 'One object to tune, save and deploy.', 'Unknown categories are ignored, not crashed.'],
    },
    {
      type: 'mistakes', title: 'Feature engineering mistakes',
      items: [
        { bad: 'A feature computed from the target, such as mean default rate per city over all rows.', fix: 'That leaks the label. Compute it inside CV folds (TargetEncoder) or not at all.' },
        { bad: 'Using information from after the prediction time.', fix: 'Ask “would I know this when predicting?” for every column.' },
        { bad: 'Fitting the vectoriser on train and test together.', fix: 'Fit on training data only; transform test. A Pipeline does this.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What does an Optuna pruner do?', options: ['Removes features', 'Stops unpromising trials early', 'Prunes tree branches', 'Deletes old studies'], answer: 1, why: 'It compares intermediate scores and stops weak trials.' },
      { q: 'Which feature is most likely to leak?', options: ['Hour of application', 'Loan-to-income ratio', 'Whether the loan was later repaid late', 'Age band'], answer: 2, why: 'It is only known after the outcome.' },
    ] },

    // ---------------- Session 34 ----------------
    { type: 'divider', n: 34, icon: 'LuFlaskConical', topics: ['Lab 13 brief', 'K-fold and stratified K-fold', 'Grid, random and Optuna', 'A fair comparison table'] },
    {
      type: 'steps', title: 'Lab 13 in four parts',
      steps: [
        { icon: 'LuLayers', head: 'Folds', text: 'Compare KFold and StratifiedKFold scores and spread on the same model.' },
        { icon: 'LuTable2', head: 'Grid', text: 'GridSearchCV over 3 random forest knobs; record fits and time.' },
        { icon: 'LuShuffle', head: 'Random', text: 'RandomizedSearchCV for a GBM with the same fit budget.' },
        { icon: 'LuSparkles', head: 'Optuna', text: '60 trials with pruning; then one final test-set score per method.' },
      ],
    },
    {
      type: 'code', title: 'Lab 13: plain vs stratified folds', lang: 'py', file: 'lab13.ipynb',
      code: `from sklearn.model_selection import KFold, StratifiedKFold

model = RandomForestClassifier(n_estimators=300, n_jobs=-1,
                               random_state=42)
for name, splitter in [
        ("KFold", KFold(5, shuffle=True, random_state=0)),
        ("Stratified", StratifiedKFold(5, shuffle=True,
                                       random_state=0))]:
    s = cross_val_score(model, X_train, y_train,
                        cv=splitter, scoring="f1")
    print(f"{name:10} {s.mean():.3f} ± {s.std():.3f} {s.round(3)}")

# positive class is 18% of rows
# KFold      0.789 ± 0.031 [0.75  0.82  0.77  0.8   0.81 ]
# Stratified 0.792 ± 0.014 [0.78  0.8   0.79  0.81  0.78 ]`,
      codeW: 8.4,
      points: ['Similar mean, half the spread.', 'Stable folds make comparisons trustworthy.', 'Use stratified for every classifier.'],
    },
    {
      type: 'diagram', title: 'A typical lab 13 result',
      visual: { kind: 'chart', type: 'bar', title: 'CV F1 by tuning method (illustrative)', data: [{ name: 'CV F1', labels: ['RF default', 'RF grid', 'GBM default', 'GBM random', 'GBM Optuna'], values: [0.792, 0.806, 0.81, 0.824, 0.832] }] },
      side: { head: 'What to write', items: ['Tuning added 1–2 points.', 'Optuna matched random search in fewer fits.', 'Report fits and minutes too.', 'Confirm the winner on test once.'] },
    },
    {
      type: 'table', title: 'The comparison table to submit',
      head: ['Method', 'Fits', 'Minutes', 'CV F1', 'Test F1'],
      widths: [0.3, 0.14, 0.16, 0.2, 0.2],
      rows: [
        ['RF default', '5', '0.3', '0.792 ± 0.014', '0.788'],
        ['RF grid (27 combos)', '135', '6.1', '0.806 ± 0.012', '0.801'],
        ['GBM random (40 iters)', '200', '4.8', '0.824 ± 0.010', '0.819'],
        ['GBM Optuna (60 trials)', '≈ 210', '4.2', '0.832 ± 0.009', '0.826'],
      ],
      note: 'Illustrative numbers. Optuna’s fit count is lower than 300 because pruned trials stop after one or two folds.',
    },
    {
      type: 'table', title: 'Lab 13: what the marker looks for',
      head: ['Part', 'Evidence', 'Marks'],
      widths: [0.24, 0.58, 0.18],
      rows: [
        ['Folds', 'KFold vs StratifiedKFold with mean and spread', '2'],
        ['Grid and random', 'Both searches with the same cv object; fits counted', '3'],
        ['Optuna', 'Study with a sampler seed, pruner and history plot', '3'],
        ['Conclusion', 'Table above, test set used once, a clear recommendation', '2'],
      ],
    },
    {
      type: 'lab', title: 'Lab 13: cross-validation and tuning', ref: 'Lab 13', time: '2 hours',
      goal: 'Compare fold strategies, then tune a forest and a boosting model with grid search, random search and Optuna under a fair budget.',
      steps: [
        'Score one model with KFold and StratifiedKFold; compare spread.',
        'GridSearchCV on a random forest; count fits and time.',
        'RandomizedSearchCV and an Optuna study for a GBM.',
        'Score each winner on the test set once; tabulate.',
      ],
      deliver: 'lab13.ipynb pushed to GitHub with the comparison table, the Optuna history plot and a short recommendation; trainer sign-off.',
      visual: { kind: 'terminal', title: 'lab13.ipynb', lines: ['[I] Trial 41 pruned.', '[I] Trial 42 finished: 0.829', '[I] Trial 57 finished: 0.832', 'Best: lr=0.041 leaves=63', 'test F1 0.826 (RF 0.801)'] },
    },
  ],
  recap: [
    'Forests are robust baselines; tuned boosting usually wins on large, clean tabular data.',
    'Hyperparameters are chosen, not learned; score them with cross-validation, never the test set.',
    'Grid search for a few knobs, random search for many, Optuna when each fit is expensive.',
    'best_score_ is optimistic; nested CV or one final test score gives the honest number.',
    'Engineer ratios, bins, date parts and text features, and fit anything learnable inside a Pipeline.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Count the fits for a 4 × 3 × 3 grid with cv=5.', 'List three features you could build from a timestamp.'] },
    { level: 'Core', items: ['Wrap your preprocessing and model in one Pipeline and grid-search it.', 'Run nested CV for a forest vs a GBM and compare.'] },
    { level: 'Stretch', items: ['Plot Optuna parameter importances and a contour plot.', 'Add TargetEncoder for a high-cardinality column inside CV.'] },
  ],
  next: {
    cards: [
      { icon: 'LuFilter', k: 'Next week', t: 'Feature selection, imbalanced data with SMOTE and class weights, and the start of PCA.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 13 notebook pushed with the comparison table.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Only 2% of transactions are fraud. Why is 98% accuracy a useless score?' },
    ],
  },
};
