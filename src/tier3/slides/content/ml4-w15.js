// Machine Learning, week 15: explainable and responsible ML, Lab 17 (SHAP, Fairlearn, model card), introduction to MLOps. Sessions 44–46.
module.exports = {
  weekTitle: 'Responsible ML, Lab 17 and MLOps',
  outcomes: [
    { icon: 'LuSearch', t: 'Explain a model globally and for one prediction, with permutation importance, PDP, LIME and SHAP.' },
    { icon: 'LuScale', t: 'Name the sources of bias, measure fairness across groups and choose a mitigation.' },
    { icon: 'LuFileText', t: 'Write a model card, and apply privacy basics and India’s DPDP Act, 2023 to an ML project.' },
    { icon: 'LuGitBranch', t: 'Version code, data and models, and track experiments with MLflow.' },
    { icon: 'LuServer', t: 'Save a model and serve predictions through a FastAPI endpoint packaged with Docker.' },
  ],
  roadmap: [
    { icon: 'LuGroup', k: 'Week 14', t: 'Clustering and anomalies', s: 'K-means, DBSCAN, Isolation Forest.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Responsible ML and MLOps', s: 'SHAP, fairness; Lab 17; MLflow, FastAPI.' },
    { icon: 'LuActivity', k: 'Week 16', t: 'Monitoring and wrap-up', s: 'Drift, LLMs; Labs 18–19; evaluation.' },
    { icon: 'LuFlaskConical', k: 'Lab 17', t: 'Explainability and fairness', s: 'SHAP, Fairlearn, model card.' },
  ],
  body: [
    // ---------------- Session 44 ----------------
    { type: 'divider', n: 44, icon: 'LuScale', topics: ['Global and local explanations', 'PDP, LIME and SHAP', 'Sources of bias', 'Fairness metrics and mitigation', 'Privacy, model cards and the DPDP Act'] },
    {
      type: 'keyidea', icon: 'LuSearch',
      statement: 'A model that is accurate but unexplained is hard to trust, debug or defend. Explainability asks two questions: which features drive the model overall, and why did it give this particular answer for this particular person? Responsible ML adds a third: is it fair, and is the data handled lawfully?',
      sub: 'Answer to last week’s question: the rejected applicant deserves the main reasons in plain words. A local explanation such as SHAP finds them.',
    },
    {
      type: 'compare', title: 'Global or local explanation?', vs: true,
      cols: [
        { head: 'Global', icon: 'LuGlobe', tone: 'acc', items: ['How the model behaves overall', 'Which features matter most', 'Permutation importance, PDP, mean |SHAP|', 'For developers, auditors, managers'] },
        { head: 'Local', icon: 'LuUser', tone: 'good', items: ['Why this one prediction', 'Which features pushed it up or down', 'LIME, SHAP waterfall', 'For the customer and the call centre'] },
      ],
      verdict: 'You need both: global views catch a model that learned the wrong thing; local views let you explain a decision to the person it affects.',
    },
    {
      type: 'table', title: 'Explanation methods at a glance',
      head: ['Method', 'Scope', 'Idea', 'Watch out'],
      widths: [0.2, 0.12, 0.4, 0.28],
      rows: [
        ['Permutation importance', 'Global', 'Shuffle one feature; how much does the score drop?', 'Correlated features share credit'],
        ['Partial dependence (PDP)', 'Global', 'Average prediction as one feature varies', 'Hides different effects per person'],
        ['LIME', 'Local', 'Fit a simple model to nearby perturbed points', 'Results vary run to run'],
        ['SHAP', 'Both', 'Fair split of the prediction among features', 'Slow for big non-tree models'],
      ],
      note: 'All four are model-agnostic in principle: they treat the model as a black box. TreeSHAP is a fast exact version for tree ensembles.',
    },
    {
      type: 'code', title: 'Permutation importance and PDP', lang: 'python', file: 'explain_global.py',
      code: `from sklearn.inspection import (permutation_importance,
                                PartialDependenceDisplay)

# model: the telecom churn GradientBoostingClassifier
r = permutation_importance(model, X_test, y_test,
                           scoring="roc_auc", n_repeats=10,
                           random_state=0)

for i in r.importances_mean.argsort()[::-1]:
    print(f"{X_test.columns[i]:<16} {r.importances_mean[i]:.3f}")
# contract_monthly  0.112
# tenure_months     0.081
# support_tickets   0.044

PartialDependenceDisplay.from_estimator(
    model, X_test, ["tenure_months", "support_tickets"])`,
      points: ['Measured on the test set.', 'Drop in AUC = importance.', 'PDP shows the shape of the effect.'],
    },
    {
      type: 'diagram', title: 'Partial dependence: tenure and churn',
      visual: { kind: 'chart', type: 'line', title: 'Average predicted churn probability (illustrative)', xTitle: 'Tenure (months)', data: [
        { name: 'P(churn)', labels: ['1', '6', '12', '24', '36', '48', '60'], values: [0.42, 0.33, 0.24, 0.15, 0.11, 0.09, 0.08] },
      ] },
      side: { head: 'Reading the PDP', items: ['Risk falls fast in year one.', 'After 3 years it flattens.', 'Target offers at new customers.', 'It is an average: people differ.'] },
    },
    {
      type: 'keyidea', icon: 'LuChartBar',
      statement: 'SHAP (SHapley Additive exPlanations) borrows Shapley values from game theory: features are players sharing the prediction. Each feature gets its average contribution across all orders in which features could be added. The contributions add up exactly: base value + sum of SHAP values = the model’s prediction for that person.',
      sub: 'Because they add up, SHAP values give a local explanation for one person and, averaged as |SHAP|, a global ranking.',
    },
    {
      type: 'table', title: 'One customer’s SHAP waterfall',
      head: ['Feature (value)', 'SHAP', 'Running total'],
      widths: [0.46, 0.2, 0.34],
      rows: [
        ['Base value: average prediction', '—', '0.20'],
        ['Contract = month-to-month', '+0.25', '0.45'],
        ['Tenure = 3 months', '+0.18', '0.63'],
        ['Support tickets = 4', '+0.09', '0.72'],
        ['Autopay = yes', '−0.05', '0.67'],
        ['Monthly charge = ₹899', '+0.03', '0.70 = prediction'],
      ],
      note: 'Illustrative values on the probability scale. TreeExplainer reports log-odds by default; the idea is the same.',
    },
    {
      type: 'code', title: 'SHAP for a tree model', lang: 'python', file: 'explain_shap.py',
      code: `import shap

explainer = shap.TreeExplainer(model)
sv = explainer(X_test)               # one row per customer

# global: which features matter, and in which direction
shap.plots.bar(sv)                   # mean |SHAP| per feature
shap.plots.beeswarm(sv)              # every customer as a dot

# local: why customer 0 got a high score
shap.plots.waterfall(sv[0])

# the additivity check
import numpy as np
print(np.allclose(sv.base_values + sv.values.sum(axis=1),
                  model.decision_function(X_test)))   # True`,
      points: ['TreeExplainer is fast and exact.', 'Beeswarm: spread and direction.', 'Values add up to the output.'],
    },
    {
      type: 'steps', title: 'How LIME explains one prediction',
      steps: [
        { icon: 'LuShuffle', head: 'Perturb', text: 'Make thousands of slightly changed copies of the customer.' },
        { icon: 'LuBrain', head: 'Predict', text: 'Ask the black-box model to score every copy.' },
        { icon: 'LuTarget', head: 'Weight', text: 'Give copies close to the original more weight.' },
        { icon: 'LuChartLine', head: 'Fit', text: 'Fit a small linear model; its weights are the explanation.' },
      ],
    },
    {
      type: 'keyidea', icon: 'LuScale',
      statement: 'Bias in ML is usually not a bug in the algorithm; it comes from the data and the decisions around it. If the past was unfair, a model trained on the past learns the unfairness and applies it at scale, quickly and consistently. Removing the sensitive column is not enough: other features such as pin code can stand in for it.',
      sub: 'Fairness is a choice of definition, made with the people affected, then measured like any other metric.',
    },
    {
      type: 'table', title: 'Where bias comes from',
      head: ['Source', 'What happens', 'Example'],
      widths: [0.2, 0.4, 0.4],
      rows: [
        ['Historical', 'Data records past unfair decisions', 'Old loan approvals favoured one group'],
        ['Representation', 'Some groups have few examples', 'Few rural customers in training data'],
        ['Measurement', 'Labels or features measured unevenly', 'Arrests used as a proxy for crime'],
        ['Aggregation', 'One model for groups that differ', 'One threshold for all age bands'],
        ['Deployment', 'Used for a purpose it was not built for', 'Churn score reused to set prices'],
      ],
      note: 'Each source needs a different fix: better data, separate evaluation per group, or a narrower intended use.',
    },
    {
      type: 'table', title: 'Fairness metrics for a retention offer',
      head: ['Metric', 'Equal across groups…', 'Our churn model (illustrative)'],
      widths: [0.26, 0.38, 0.36],
      rows: [
        ['Demographic parity', 'Share who get an offer (selection rate)', '26% / 21% / 12% by age band'],
        ['Equal opportunity', 'Recall among real churners', '0.68 / 0.63 / 0.41'],
        ['Equalised odds', 'Recall and false positive rate', 'FPR 0.09 / 0.08 / 0.05'],
        ['Predictive parity', 'Precision of an offer', '0.55 / 0.57 / 0.60'],
      ],
      note: 'Groups: under 30, 30–55, over 55. Except in special cases, these metrics cannot all be equal at once, so pick the one that matches the harm.',
    },
    {
      type: 'stat', title: 'The gap that matters here',
      lead: 'An offer is a benefit. Older churners are being missed:',
      stats: [
        { value: '0.41', label: 'recall for customers over 55' },
        { value: '0.27', label: 'equal opportunity difference (0.68 − 0.41)' },
        { value: '0.46', label: 'selection-rate ratio, far below the 0.8 rule of thumb' },
      ],
    },
    {
      type: 'compare', title: 'Three places to mitigate bias', vs: false,
      cols: [
        { head: 'Before and during training', icon: 'LuDatabase', tone: 'acc', items: ['Collect more data for small groups', 'Reweight or resample examples', 'Remove proxies after checking', 'Fairness constraints (ExponentiatedGradient)'] },
        { head: 'After training', icon: 'LuSlidersHorizontal', tone: 'good', items: ['Group-specific thresholds', 'Fairlearn ThresholdOptimizer', 'No retraining needed', 'Needs the group at prediction time'] },
      ],
      verdict: 'Start with the data. Use post-processing when you must fix a trained model quickly, and document the accuracy you traded.',
    },
    {
      type: 'keyidea', icon: 'LuShieldCheck',
      statement: 'India’s Digital Personal Data Protection Act, 2023 governs digital personal data. A data fiduciary (the company) may process a data principal’s (the person’s) data only for a lawful purpose, with clear notice and consent or a listed legitimate use, must keep it secure and accurate, and must erase it when the purpose is served.',
      sub: 'Check the current DPDP Rules and your organisation’s legal team before a real project; this slide is an overview, not legal advice.',
    },
    {
      type: 'table', title: 'DPDP Act ideas an ML team must apply',
      head: ['Idea', 'What it means for your model'],
      widths: [0.3, 0.7],
      rows: [
        ['Purpose limitation', 'Data consented for billing is not automatically fair game for a new model'],
        ['Data minimisation', 'Collect and keep only the features you need; drop raw identifiers'],
        ['Rights of the data principal', 'Access, correction, erasure and grievance redress: plan for deletion'],
        ['Children’s data', 'Verifiable parental consent; no tracking or targeted ads at children'],
        ['Security and breaches', 'Reasonable safeguards; report breaches to the Board and the people affected'],
      ],
      note: 'Good practice beyond the law: pseudonymise IDs, restrict who can see raw data, and log which data trained which model version.',
    },
    {
      type: 'cards', title: 'A model card: the label on the box',
      cards: [
        { icon: 'LuInfo', head: 'Details and use', text: 'Owner, version, model type; intended use and out-of-scope uses.' },
        { icon: 'LuDatabase', head: 'Data', text: 'Where the training data came from, period, features and known gaps.' },
        { icon: 'LuChartBar', head: 'Evaluation', text: 'Metrics overall and per group, with the test set described.' },
        { icon: 'LuTriangleAlert', head: 'Ethics and caveats', text: 'Risks, fairness findings, mitigations and when to retrain.' },
      ],
    },
    {
      type: 'code', title: 'Model card for the churn model', lang: 'yaml', file: 'MODEL_CARD.yaml',
      code: `model_details:
  name: churn-gb
  version: 1.2.0
  type: GradientBoostingClassifier (scikit-learn)
  owners: retention analytics team
intended_use:
  primary: rank customers for monthly retention calls
  out_of_scope: pricing, credit or service-denial decisions
data:
  training: 12 months of accounts (synthetic in class)
  features: tenure, monthly charge, tickets, contract, autopay
evaluation:
  metric: recall in top 20% = 0.61 (illustrative)
  by_group: recall per age band and region
ethics:
  sensitive: age band used only for fairness checks
  finding: over-55 churners under-contacted (recall 0.41)
  mitigation: ThresholdOptimizer, equal opportunity
caveats:
  retrain: quarterly, or when a drift alert fires`,
      points: ['Out-of-scope uses stop misuse.', 'Report metrics per group.', 'Keep it in Git with the code.'],
    },
    {
      type: 'mistakes', title: 'Responsible ML mistakes',
      items: [
        { bad: 'Dropping the sensitive column and calling the model fair.', fix: 'Proxies leak it. Keep it aside and measure metrics per group.' },
        { bad: 'Reading a big SHAP value as “this causes churn”.', fix: 'SHAP explains the model, not the world. Correlation is not cause.' },
        { bad: 'Reusing customer data for a new model without checking consent.', fix: 'Purpose limitation applies. Check notice, consent and retention.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Base value 0.20, SHAP values +0.25, +0.18, −0.05. Prediction?', options: ['0.20', '0.58', '0.68', '0.48'], answer: 1, why: '0.20 + 0.25 + 0.18 − 0.05 = 0.58: SHAP values add up to the prediction.' },
      { q: 'Equal recall among real churners in every group is called…', options: ['Demographic parity', 'Equal opportunity', 'Predictive parity', 'Calibration'], answer: 1, why: 'Equal opportunity compares true positive rates across groups.' },
    ] },
    {
      type: 'lab', title: 'Task: draft a model card for the churn model', ref: 'T55–56', time: '30 minutes',
      goal: 'Write a first model card for the telecom churn model from earlier weeks, covering intended use, data, evaluation per group, ethics and caveats.',
      steps: [
        'Copy the MODEL_CARD.yaml skeleton into your repo.',
        'Fill details, intended use and two out-of-scope uses.',
        'Add metrics overall; leave per-group for Lab 17.',
        'List two risks and one DPDP point for your data.',
      ],
      deliver: 'MODEL_CARD.yaml committed next to your churn notebook; peer review with a neighbour before Lab 17.',
      visual: { kind: 'terminal', title: 'repo', lines: ['$ git add MODEL_CARD.yaml', '$ git commit -m "Draft model card"', '[main 4e1a2c0] Draft model card', ' 1 file changed, 19 insertions(+)'] },
    },

    // ---------------- Session 45 ----------------
    { type: 'divider', n: 45, icon: 'LuFlaskConical', topics: ['Lab 17 plan', 'Part 1: train and explain with SHAP', 'Part 2: fairness with MetricFrame', 'Part 3: mitigate with ThresholdOptimizer', 'Part 4: finish the model card'] },
    {
      type: 'steps', title: 'Lab 17 in four parts',
      steps: [
        { icon: 'LuBrain', head: 'Train and explain', text: 'Gradient boosting on churn; SHAP bar, beeswarm, two waterfalls.' },
        { icon: 'LuScale', head: 'Measure', text: 'MetricFrame: recall, selection rate and FPR by age band.' },
        { icon: 'LuSlidersHorizontal', head: 'Mitigate', text: 'ThresholdOptimizer; compare accuracy and gaps before and after.' },
        { icon: 'LuFileText', head: 'Document', text: 'Complete the model card with per-group results and the trade-off.' },
      ],
    },
    {
      type: 'code', title: 'Part 1: data and model', lang: 'python', file: 'lab17_part1.py',
      code: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.metrics import roc_auc_score, recall_score

df = pd.read_csv("churn.csv")
A = df["age_band"]                  # sensitive: kept aside
X = pd.get_dummies(df.drop(columns=["churn", "age_band",
                                    "customer_id"]))
y = df["churn"]

X_tr, X_te, y_tr, y_te, A_tr, A_te = train_test_split(
    X, y, A, test_size=0.25, stratify=y, random_state=42)

model = GradientBoostingClassifier(random_state=42)
model.fit(X_tr, y_tr)
p = model.predict_proba(X_te)[:, 1]
y_pred = (p >= 0.5).astype(int)
print("AUC", round(roc_auc_score(y_te, p), 3),
      "recall", round(recall_score(y_te, y_pred), 3))`,
      points: ['Age band is not a feature.', 'Split A with the same rows.', 'Drop IDs: no signal, privacy risk.'],
    },
    {
      type: 'diagram', title: 'Part 1 result: what drives the model',
      visual: { kind: 'chart', type: 'bar', title: 'Mean |SHAP| per feature (illustrative)', xTitle: 'Feature', data: [
        { name: 'mean |SHAP|', labels: ['contract', 'tenure', 'tickets', 'charge', 'autopay'], values: [0.21, 0.16, 0.09, 0.06, 0.03] },
      ] },
      side: { head: 'Write in your notebook', items: ['Top two drivers and their direction.', 'Does this match the business?', 'Two waterfalls: high and low risk.', 'One surprise, if any.'] },
    },
    {
      type: 'keyidea', icon: 'LuScale',
      statement: 'Fairlearn’s MetricFrame takes any scikit-learn metric and computes it overall and for each group in one call. Ask it for recall, selection rate and false positive rate by age band; then .difference() gives the largest gap between groups, which is the number you will try to reduce.',
      sub: 'Choose the metric before looking at the numbers, so you do not pick whichever looks best.',
    },
    {
      type: 'code', title: 'Part 2: fairness by group', lang: 'python', file: 'lab17_part2.py',
      code: `from fairlearn.metrics import (MetricFrame, selection_rate,
                               false_positive_rate)
from sklearn.metrics import recall_score, accuracy_score

mf = MetricFrame(
    metrics={"recall": recall_score,
             "selection": selection_rate,
             "fpr": false_positive_rate,
             "accuracy": accuracy_score},
    y_true=y_te, y_pred=y_pred, sensitive_features=A_te)

print(mf.overall.round(3))
print(mf.by_group.round(3))
print("largest gaps:")
print(mf.difference().round(3))   # max minus min per metric`,
      points: ['One call, every group.', 'by_group is a DataFrame.', 'difference() is the gap to report.'],
    },
    {
      type: 'table', title: 'Part 2 result: MetricFrame by age band',
      head: ['Age band', 'Recall', 'Selection rate', 'FPR', 'Accuracy'],
      widths: [0.2, 0.18, 0.22, 0.18, 0.22],
      rows: [
        ['Under 30', '0.68', '0.26', '0.09', '0.84'],
        ['30–55', '0.63', '0.21', '0.08', '0.85'],
        ['Over 55', '0.41', '0.12', '0.05', '0.86'],
        ['Gap (difference)', '0.27', '0.14', '0.04', '0.02'],
      ],
      note: 'Illustrative. Accuracy looks fine for everyone; recall shows older churners are missed. Overall accuracy hides group harm.',
    },
    {
      type: 'code', title: 'Part 3: mitigate with ThresholdOptimizer', lang: 'python', file: 'lab17_part3.py',
      code: `from fairlearn.postprocessing import ThresholdOptimizer

to = ThresholdOptimizer(
    estimator=model,
    constraints="true_positive_rate_parity",  # equal opp.
    objective="balanced_accuracy_score",
    prefit=True,
    predict_method="predict_proba")
to.fit(X_tr, y_tr, sensitive_features=A_tr)

y_fair = to.predict(X_te, sensitive_features=A_te,
                    random_state=0)

mf_after = MetricFrame(metrics={"recall": recall_score,
                                "accuracy": accuracy_score},
                       y_true=y_te, y_pred=y_fair,
                       sensitive_features=A_te)
print(mf_after.by_group.round(3))`,
      points: ['prefit: keep the trained model.', 'One threshold per group.', 'Needs the group at prediction time.'],
    },
    {
      type: 'diagram', title: 'Part 3 result: recall before and after',
      visual: { kind: 'chart', type: 'bar', title: 'Recall among real churners (illustrative)', xTitle: 'Age band', legend: true, data: [
        { name: 'Before', labels: ['Under 30', '30–55', 'Over 55'], values: [0.68, 0.63, 0.41] },
        { name: 'After', labels: ['Under 30', '30–55', 'Over 55'], values: [0.62, 0.61, 0.58] },
      ] },
      side: { head: 'The trade-off', items: ['Gap falls from 0.27 to 0.04.', 'Accuracy 0.85 → 0.83.', 'More offers to older churners.', 'Record both in the model card.'] },
    },
    {
      type: 'compare', title: 'Is the trade worth it?', vs: true,
      cols: [
        { head: 'What we gained', icon: 'LuTrendingUp', tone: 'good', items: ['Older churners now get offers', 'Equal opportunity gap 0.27 → 0.04', 'Easier to defend to customers', 'Matches the intended use'] },
        { head: 'What we paid', icon: 'LuTrendingDown', tone: 'bad', items: ['Two points of accuracy', 'Some offers to non-churners', 'Age band needed when scoring', 'More to document and monitor'] },
      ],
      verdict: 'There is no free fairness. Make the trade explicit, agree it with the business, and write it down.',
    },
    {
      type: 'table', title: 'How Lab 17 is marked',
      head: ['Part', 'Marks', 'Evidence in the notebook'],
      widths: [0.3, 0.12, 0.58],
      rows: [
        ['1. Train and explain', '3', 'AUC, SHAP bar and beeswarm, two waterfalls with comments'],
        ['2. Fairness', '3', 'MetricFrame by group and the gaps, with the chosen metric justified'],
        ['3. Mitigation', '2', 'Before/after table or chart and a sentence on the trade-off'],
        ['4. Model card', '2', 'Per-group results, mitigation, caveats; committed to Git'],
      ],
      note: 'Total 10. Clear written reasoning counts as much as code that runs.',
    },
    {
      type: 'mistakes', title: 'Lab 17 mistakes',
      items: [
        { bad: 'Splitting X and y but not the sensitive column A.', fix: 'Rows no longer line up. Pass A to train_test_split too.' },
        { bad: 'Reporting only overall accuracy after mitigation.', fix: 'The point is the per-group gap. Show by_group before and after.' },
        { bad: 'Explaining SHAP plots with “the model thinks…”.', fix: 'Say which feature raised or lowered the score, and by how much.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Accuracy is 0.84–0.86 in every age band. Is the model fair?', options: ['Yes, accuracy is equal', 'Not necessarily: check recall and selection rate', 'Only if AUC > 0.9', 'Yes, if age is not a feature'], answer: 1, why: 'Equal accuracy can hide very different recall for the group that needs the offer.' },
      { q: 'What does ThresholdOptimizer change?', options: ['The training data', 'The model’s trees', 'The decision threshold per group', 'The features'], answer: 2, why: 'It is post-processing: it picks group-specific thresholds on the existing scores.' },
    ] },
    {
      type: 'lab', title: 'Lab 17: explainability and fairness', ref: 'Lab 17', time: '2 hours',
      goal: 'Explain the churn model with SHAP, measure fairness across age bands with Fairlearn, reduce the largest gap, and finish the model card.',
      steps: [
        'Train; SHAP bar, beeswarm and two waterfalls.',
        'MetricFrame by age band; name the key gap.',
        'ThresholdOptimizer; compare before and after.',
        'Complete MODEL_CARD.yaml with the results.',
      ],
      deliver: 'lab17.ipynb and MODEL_CARD.yaml pushed to GitHub; trainer sign-off.',
      visual: { kind: 'terminal', title: 'lab17.ipynb', lines: ['recall by age band (before)', '<30 0.68  30-55 0.63  55+ 0.41', 'recall by age band (after)', '<30 0.62  30-55 0.61  55+ 0.58', 'accuracy 0.85 -> 0.83'] },
    },

    // ---------------- Session 46 ----------------
    { type: 'divider', n: 46, icon: 'LuGitBranch', topics: ['From notebook to production', 'Versioning code, data and models', 'Experiment tracking with MLflow', 'Serving with FastAPI', 'Docker overview'] },
    {
      type: 'keyidea', icon: 'LuWorkflow',
      statement: 'A model in a notebook helps nobody until it is in use. MLOps is the set of practices that take a model from experiment to a reliable service and keep it healthy: version everything, track every experiment, package the model, serve it behind an API, and monitor it once it is live.',
      sub: 'Most of the work in real ML projects is here, not in model.fit().',
    },
    {
      type: 'diagram', title: 'The ML lifecycle',
      visual: { kind: 'cycle', center: 'MLOps', hot: 2, items: ['Data: collect, version, validate', 'Train: experiments tracked in MLflow', 'Package: save model, Docker image', 'Serve: FastAPI endpoint', 'Monitor: drift and metrics, then retrain'] },
      side: { head: 'This week and next', items: ['Versioning and MLflow: today.', 'FastAPI and Docker: today.', 'Monitoring and drift: week 16.', 'Lab 18 joins it all up.'] },
    },
    {
      type: 'table', title: 'What to version, and with what',
      head: ['Thing', 'Tool', 'Why'],
      widths: [0.2, 0.3, 0.5],
      rows: [
        ['Code', 'Git and GitHub', 'Every change reviewable and reversible'],
        ['Data', 'DVC, or dated snapshots', 'Know exactly which rows trained a model'],
        ['Experiments', 'MLflow tracking', 'Parameters, metrics and artefacts per run'],
        ['Models', 'MLflow model registry', 'Versions with stages: staging, production'],
        ['Environment', 'requirements.txt, Docker', 'Same library versions everywhere'],
      ],
      note: 'The goal is reproducibility: anyone can rebuild model version 1.2.0 from the same code, data and environment.',
    },
    {
      type: 'code', title: 'Versioning data with DVC', lang: 'bash', file: 'dvc.sh',
      code: `pip install dvc
git init && dvc init

# track the data file: DVC stores it, Git stores a small pointer
dvc add data/churn.csv
git add data/churn.csv.dvc data/.gitignore
git commit -m "Track churn data v1"

# later: new monthly data arrives
dvc add data/churn.csv
git commit -am "Churn data v2 (May)"

# go back to the data a model was trained on
git checkout HEAD~1 data/churn.csv.dvc
dvc checkout`,
      points: ['Big files stay out of Git.', 'The .dvc pointer is versioned.', 'Code and data move together.'],
    },
    {
      type: 'keyidea', icon: 'LuChartLine',
      statement: 'Experiment tracking records, for every training run, the parameters you chose, the metrics you got and the files it produced. MLflow does this with a few lines and gives you a web UI to sort and compare runs. No more “which notebook cell gave 0.86 last Tuesday?”',
      sub: 'Start the UI with mlflow ui and open http://127.0.0.1:5000.',
    },
    {
      type: 'code', title: 'Logging three runs to MLflow', lang: 'python', file: 'track.py',
      code: `import mlflow
import mlflow.sklearn
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.metrics import roc_auc_score

mlflow.set_experiment("churn")

for depth in [2, 3, 4]:
    with mlflow.start_run(run_name=f"gb-depth-{depth}"):
        m = GradientBoostingClassifier(max_depth=depth,
                                       random_state=42)
        m.fit(X_tr, y_tr)
        auc = roc_auc_score(y_te, m.predict_proba(X_te)[:, 1])
        mlflow.log_param("max_depth", depth)
        mlflow.log_metric("auc", auc)
        mlflow.sklearn.log_model(m, "model")
        print(depth, round(auc, 3))`,
      points: ['One run per setting.', 'Params, metrics, model saved.', 'Compare runs in the UI.'],
    },
    {
      type: 'table', title: 'Comparing the runs in the MLflow UI',
      head: ['Run', 'max_depth', 'AUC', 'Train time'],
      widths: [0.34, 0.18, 0.18, 0.3],
      rows: [
        ['gb-depth-2', '2', '0.861', '4 s'],
        ['gb-depth-3', '3', '0.874', '6 s'],
        ['gb-depth-4', '4', '0.869', '8 s'],
      ],
      note: 'Illustrative. Depth 3 wins: register that run’s model as churn-gb version 1 and move it to the Staging stage.',
    },
    {
      type: 'code', title: 'Saving and loading a model', lang: 'python', file: 'save_model.py',
      code: `import joblib
from sklearn.pipeline import make_pipeline
from sklearn.compose import make_column_transformer
from sklearn.preprocessing import OneHotEncoder

# save the whole pipeline: preprocessing + model together
pre = make_column_transformer(
    (OneHotEncoder(handle_unknown="ignore"), ["contract"]),
    remainder="passthrough")
pipe = make_pipeline(pre,
                     GradientBoostingClassifier(max_depth=3))
pipe.fit(raw_X_tr, y_tr)
joblib.dump(pipe, "churn_model.joblib")

# anywhere else, with the same library versions
pipe = joblib.load("churn_model.joblib")
pipe.predict_proba(raw_X_te.head(1))`,
      points: ['Save the pipeline, not just the model.', 'Pin library versions.', 'Never load untrusted pickles.'],
    },
    {
      type: 'keyidea', icon: 'LuServer',
      statement: 'Serving means other programs can ask your model for a prediction. The common way is a small REST API: a client sends a customer’s details as JSON in a POST request, the service runs the saved pipeline, and replies with the probability. FastAPI makes this short, validates the input for you and writes interactive docs at /docs.',
      sub: 'The same API can then be called by the CRM, a mobile app or a nightly batch job.',
    },
    {
      type: 'code', title: 'A churn prediction API with FastAPI', lang: 'python', file: 'app.py',
      code: `from fastapi import FastAPI
from pydantic import BaseModel
import joblib, pandas as pd

app = FastAPI(title="Churn API")
model = joblib.load("churn_model.joblib")   # load once

class Customer(BaseModel):
    tenure_months: int
    monthly_charge: float
    support_tickets: int
    contract: str          # "monthly", "1yr" or "2yr"
    autopay: bool

@app.get("/health")
def health():
    return {"status": "ok"}
@app.post("/predict")
def predict(c: Customer):
    X = pd.DataFrame([c.model_dump()])
    p = float(model.predict_proba(X)[0, 1])
    return {"churn_probability": round(p, 3), "call": p >= 0.5}`,
      codeW: 8.4,
      points: ['Pydantic validates the JSON.', '/health for load balancers.', 'Run: uvicorn app:app --reload'],
    },
    {
      type: 'diagram', title: 'One prediction request',
      visual: { kind: 'seq', actors: ['CRM app', 'FastAPI', 'Pipeline'], msgs: [
        { a: 0, b: 1, t: 'POST /predict {tenure: 3, ...}' },
        { a: 1, b: 1, t: 'validate with Pydantic' },
        { a: 1, b: 2, t: 'predict_proba(row)' },
        { a: 2, b: 1, t: '0.70', dash: true },
        { a: 1, b: 0, t: '{"churn_probability": 0.7}', dash: true },
      ] },
      side: { head: 'What can go wrong', items: ['Bad input: 422 error, not a crash.', 'Model file missing: fails at start.', 'Slow model: add caching or batch.', 'Log inputs for drift checks.'] },
    },
    {
      type: 'code', title: 'Packaging the API with Docker', lang: 'docker', file: 'Dockerfile',
      code: `FROM python:3.12-slim
WORKDIR /app

# install pinned libraries first: this layer is cached
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py churn_model.joblib ./
EXPOSE 8000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]

# build and run
#   docker build -t churn-api:1.2.0 .
#   docker run -p 8000:8000 churn-api:1.2.0
#   curl localhost:8000/health`,
      points: ['Same environment everywhere.', 'Tag images with the model version.', 'Full Docker coverage: MERN course.'],
    },
    {
      type: 'compare', title: 'Online or batch prediction?', vs: true,
      cols: [
        { head: 'Online (API)', icon: 'LuZap', tone: 'acc', items: ['One prediction per request', 'Answer in milliseconds', 'Needs a running service', 'Fraud check at payment time'] },
        { head: 'Batch', icon: 'LuCalendarClock', tone: 'good', items: ['Score everyone on a schedule', 'Minutes or hours is fine', 'Simple: a scheduled script', 'Monthly churn call list'] },
      ],
      verdict: 'The churn call list is naturally batch; an API is still useful when the CRM wants a live score while an agent is on the phone.',
    },
    {
      type: 'mistakes', title: 'MLOps mistakes',
      items: [
        { bad: 'Saving the model but not the preprocessing.', fix: 'Predictions break on raw input. Save the whole pipeline.' },
        { bad: 'Training with one library version and serving with another.', fix: 'Loading may fail or change results. Pin versions; use Docker.' },
        { bad: 'Tracking experiments in file names like final_v3_real.pkl.', fix: 'Nobody can reproduce it. Log runs to MLflow.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which tool records each run’s parameters, metrics and model?', options: ['DVC', 'MLflow tracking', 'FastAPI', 'Docker'], answer: 1, why: 'MLflow tracking logs params, metrics and artefacts per run.' },
      { q: 'A client sends {"tenure_months": "abc"} to /predict. What does FastAPI do?', options: ['Crashes', 'Predicts anyway', 'Returns a 422 validation error', 'Returns 0.5'], answer: 2, why: 'Pydantic validation rejects the wrong type before your code runs.' },
    ] },
    {
      type: 'lab', title: 'Task: log three runs to MLflow', ref: 'T57–58', time: '30 minutes',
      goal: 'Track three churn models with different settings in MLflow, compare them in the UI and save the best pipeline for Lab 18.',
      steps: [
        'pip install mlflow; set the experiment “churn”.',
        'Log three runs: params, AUC and the model.',
        'mlflow ui: sort by AUC; screenshot the table.',
        'Save the best pipeline as churn_model.joblib.',
      ],
      deliver: 'track.py, the MLflow screenshot and churn_model.joblib in your repo, ready for Lab 18 next week.',
      visual: { kind: 'terminal', title: 'terminal', lines: ['$ python track.py', '2 0.861', '3 0.874', '4 0.869', '$ mlflow ui', 'Listening at: http://127.0.0.1:5000'] },
    },
  ],
  recap: [
    'Global explanations (permutation importance, PDP, mean |SHAP|) show what drives a model; local ones (SHAP waterfall, LIME) explain one decision.',
    'Bias comes from history, representation, measurement, aggregation and deployment; measure per-group metrics such as recall and selection rate.',
    'Mitigate before, during or after training, and write the trade-off into a model card; follow purpose limitation and minimisation under the DPDP Act.',
    'Version code with Git, data with DVC, experiments and models with MLflow, environments with requirements and Docker.',
    'Save the whole pipeline, serve it with FastAPI (validated JSON in, prediction out) and package it in a Docker image.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Compute a SHAP total by hand from a base value and five contributions.', 'List three out-of-scope uses for a model you have built this term.'] },
    { level: 'Core', items: ['Add a region column and repeat the MetricFrame check for it.', 'Add a /predict_batch endpoint that accepts a list of customers.'] },
    { level: 'Stretch', items: ['Use ExponentiatedGradient instead of ThresholdOptimizer and compare.', 'Register the best MLflow run in the model registry and load it by stage.'] },
  ],
  next: {
    cards: [
      { icon: 'LuActivity', k: 'Next week', t: 'Monitoring and drift, embeddings and LLMs vs classical ML; Lab 18 end-to-end project; Lab 19 Power BI and the lab evaluation.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 17 signed off; model card committed; three MLflow runs and churn_model.joblib saved.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Your churn model scored 0.87 AUC in January. In June the same model scores 0.74. What might have changed?' },
    ],
  },
};
