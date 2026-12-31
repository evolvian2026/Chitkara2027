// Machine Learning, week 16: monitoring and drift, embeddings and foundation models, classical ML vs LLMs; Lab 18 end-to-end project; Lab 19 Power BI (PL-300 topics) and the lab evaluation. Sessions 47–49.
const B = (id, x, y, w, h, t, tone) => ({ id, x, y, w, h, t, tone: tone || 'soft' });

module.exports = {
  weekTitle: 'Monitoring, LLMs, Lab 18 and Power BI',
  outcomes: [
    { icon: 'LuActivity', t: 'Tell data drift from concept drift, and measure drift with PSI and the KS test.' },
    { icon: 'LuRefreshCw', t: 'Choose a retraining strategy and promote a new model only when it beats the current one.' },
    { icon: 'LuSparkles', t: 'Use text embeddings as features, and decide when an LLM beats a classical model.' },
    { icon: 'LuRocket', t: 'Deliver Lab 18: train, track, serve and drift-check a model end to end, then present it.' },
    { icon: 'LuChartColumn', t: 'Build a Power BI report covering the PL-300 areas: prepare, model, visualise, secure.' },
  ],
  roadmap: [
    { icon: 'LuScale', k: 'Week 15', t: 'Responsible ML and MLOps', s: 'SHAP, fairness; MLflow, FastAPI.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Monitoring and wrap-up', s: 'Drift, embeddings, LLMs vs classical.' },
    { icon: 'LuFlaskConical', k: 'Labs 18–19', t: 'Project and Power BI', s: 'End-to-end model; PL-300 report.' },
    { icon: 'LuGraduationCap', k: 'Evaluation', t: 'Labs 1–18 and end-term', s: 'Lab evaluation; final exam.' },
  ],
  body: [
    // ---------------- Session 47 ----------------
    { type: 'divider', n: 47, icon: 'LuActivity', topics: ['Data drift and concept drift', 'Measuring drift: PSI and KS', 'Monitoring and retraining', 'Embeddings and foundation models', 'Classical ML or an LLM?'] },
    {
      type: 'keyidea', icon: 'LuActivity',
      statement: 'A model is trained on a snapshot of the past, but the world keeps moving. Once deployed, its accuracy decays as customers, prices and competitors change. Monitoring watches the inputs, the predictions and, once true labels arrive, the real performance, so you notice decay before the business does.',
      sub: 'Answer to last week’s question: the customer mix may have shifted (data drift), what drives churn may have changed (concept drift), or a pipeline bug may be feeding bad inputs.',
    },
    {
      type: 'diagram', title: 'The churn model, month by month',
      visual: { kind: 'chart', type: 'line', title: 'AUC on each month’s customers (illustrative)', xTitle: 'Month (2027)', data: [
        { name: 'AUC', labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], values: [0.87, 0.86, 0.85, 0.81, 0.77, 0.74] },
      ] },
      side: { head: 'What happened in April', items: ['A new rival launched cheap 5G plans.', 'Monthly charges were revised.', 'The model never saw either.', 'AUC fell 0.13 in three months.'] },
    },
    {
      type: 'compare', title: 'Data drift or concept drift?', vs: true,
      cols: [
        { head: 'Data drift', icon: 'LuChartBar', tone: 'acc', items: ['The inputs change: P(X)', 'More young, prepaid customers', 'Detect without labels', 'Compare feature distributions'] },
        { head: 'Concept drift', icon: 'LuShuffle', tone: 'warn', items: ['The relationship changes: P(y | X)', 'Same customers, new reasons to leave', 'Needs labels to see', 'Watch real performance'] },
      ],
      verdict: 'Data drift is an early warning you can see at once; concept drift only shows when outcomes arrive. Monitor both.',
    },
    {
      type: 'table', title: 'What to monitor in production',
      head: ['Layer', 'Signal', 'Needs labels?', 'Example alert'],
      widths: [0.18, 0.34, 0.16, 0.32],
      rows: [
        ['Inputs', 'Feature distributions, missing values', 'No', 'PSI > 0.25 on any feature'],
        ['Predictions', 'Share predicted to churn', 'No', 'Jumps from 18% to 35%'],
        ['Performance', 'AUC, recall on real outcomes', 'Yes', 'AUC below 0.80'],
        ['System', 'Latency, errors, request volume', 'No', 'p95 above 200 ms'],
      ],
      note: 'Churn labels arrive a month late, so input and prediction drift are the signals you can act on quickly. Thresholds are illustrative.',
    },
    {
      type: 'keyidea', icon: 'LuRuler',
      statement: 'The population stability index (PSI) compares a feature’s distribution now with its distribution in the training data. Split the training values into bins, find the share of rows in each bin then and now, and add (now − then) × ln(now / then) across the bins. Zero means identical; bigger means more drift.',
      sub: 'A common rule of thumb: below 0.1 stable, 0.1 to 0.25 worth watching, above 0.25 a significant shift.',
    },
    {
      type: 'code', title: 'PSI in a dozen lines', lang: 'python', file: 'drift.py',
      code: `import numpy as np

def psi(expected, actual, bins=10):
    # bin edges from the training data (deciles)
    edges = np.quantile(expected, np.linspace(0, 1, bins + 1))
    edges[0], edges[-1] = -np.inf, np.inf
    e = np.histogram(expected, edges)[0] / len(expected)
    a = np.histogram(actual, edges)[0] / len(actual)
    e, a = np.clip(e, 1e-4, None), np.clip(a, 1e-4, None)
    return float(np.sum((a - e) * np.log(a / e)))

num_cols = ["tenure_months", "monthly_charge", "support_tickets"]
for col in num_cols:
    print(f"{col:16s} PSI = {psi(train[col], june[col]):.2f}")`,
      points: ['Bins come from training data.', 'clip avoids log(0).', 'One number per feature.'],
    },
    {
      type: 'table', title: 'June versus training: drift report',
      head: ['Feature', 'PSI', 'KS p-value', 'Verdict'],
      widths: [0.3, 0.16, 0.2, 0.34],
      rows: [
        ['tenure_months', '0.04', '0.41', 'Stable'],
        ['monthly_charge', '0.31', '< 0.001', 'Major shift: price revision'],
        ['support_tickets', '0.12', '0.02', 'Watch: more complaints'],
        ['contract (categorical)', '0.08', '–', 'Stable (use chi-square)'],
      ],
      note: 'Illustrative numbers. With large samples the KS test flags tiny, harmless differences, so read p-values next to an effect size such as PSI.',
    },
    {
      type: 'code', title: 'The KS test for numeric features', lang: 'python', file: 'drift.py (continued)',
      code: `from scipy.stats import ks_2samp

def drift_report(train, live, cols, psi_alarm=0.25):
    rows = []
    for c in cols:
        ks = ks_2samp(train[c], live[c])
        p = psi(train[c], live[c])
        rows.append({"feature": c, "psi": round(p, 2),
                     "ks_p": round(ks.pvalue, 3),
                     "drift": p > psi_alarm})
    return pd.DataFrame(rows)

report = drift_report(train, june, num_cols)
print(report)
if report["drift"].any():
    print("ALERT: drift found, review before trusting scores")`,
      points: ['Two tests, one table.', 'Alarm on effect size, not p alone.', 'Libraries such as Evidently do this.'],
    },
    {
      type: 'steps', title: 'When and how to retrain',
      steps: [
        { icon: 'LuCalendar', head: 'Trigger', text: 'A schedule (monthly), a drift alarm, or a performance drop.' },
        { icon: 'LuDatabase', head: 'Data', text: 'Recent labelled data, often weighted towards the newest months.' },
        { icon: 'LuSwords', head: 'Challenge', text: 'Score the new model and the current one on the same holdout.' },
        { icon: 'LuRocket', head: 'Promote', text: 'Only if it wins; register the version in MLflow and keep the old one.' },
      ],
    },
    {
      type: 'keyidea', icon: 'LuSparkles',
      statement: 'An embedding turns text, images or other items into a list of numbers, a vector, so that similar items get nearby vectors. A pretrained model has already learned these vectors from huge amounts of data. You can feed embeddings into ordinary classifiers, so classical ML can use free text such as support-ticket messages.',
      sub: '“Cancel my plan, the network is terrible” and “I want to port out, no signal” get vectors close together, even with no words in common.',
    },
    {
      type: 'code', title: 'Ticket text as features', lang: 'python', file: 'ticket_features.py',
      code: `from sentence_transformers import SentenceTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
import numpy as np

enc = SentenceTransformer("all-MiniLM-L6-v2")   # small, fast
E = enc.encode(tickets["text"].tolist())   # shape (n, 384)

# text-only model: does the last ticket predict churn?
clf = LogisticRegression(max_iter=1000)
print(cross_val_score(clf, E, tickets["churned"],
                      cv=5, scoring="roc_auc").mean())

# or join with tabular features for the main model
X_all = np.hstack([X_tabular, E])`,
      points: ['384 numbers per ticket.', 'Pretrained: no text training needed.', 'Any sklearn model can use them.'],
    },
    {
      type: 'keyidea', icon: 'LuBrain',
      statement: 'A foundation model is a very large model pretrained on broad data that can be adapted to many tasks. Large language models (LLMs) are the best-known kind. You adapt them by prompting (zero- or few-shot), by retrieval-augmented generation (RAG) that adds your documents to the prompt, or by fine-tuning on your own examples.',
      sub: 'Prompting needs no training data at all, which is why LLMs are so quick to try.',
    },
    {
      type: 'table', title: 'Classical ML or an LLM?',
      head: ['Task', 'Better choice', 'Why'],
      widths: [0.34, 0.24, 0.42],
      rows: [
        ['Churn from 20 tabular columns', 'Gradient boosting', 'Fast, cheap, accurate, explainable with SHAP'],
        ['Sort tickets into 5 topics, 0 labels', 'LLM, zero-shot', 'No training data needed to start'],
        ['Same, with 5,000 labelled tickets', 'Embeddings + classifier', 'Cheaper per prediction, stable, testable'],
        ['Summarise a long complaint', 'LLM', 'Generation is what LLMs are built for'],
        ['Fraud check in 10 ms, audited', 'Classical model', 'Latency, cost and explainability limits'],
      ],
      note: 'LLM answers can vary between runs and occasionally be wrong with confidence. Evaluate them on a labelled sample, just like any model.',
    },
    {
      type: 'diagram', title: 'A hybrid: the LLM feeds the classical model',
      visual: { kind: 'boxes', nodes: [
        B('t', 0, 0, 20, 24, 'Ticket text', 'dark'),
        B('llm', 30, 0, 26, 24, 'LLM: reason, sentiment', 'acc'),
        B('tab', 0, 76, 20, 24, 'Usage, billing', 'dark'),
        B('gb', 64, 38, 22, 24, 'Churn model (GBM)', 'good'),
        B('out', 90, 38, 10, 24, 'Score', 'soft'),
      ], edges: [
        { a: 't', b: 'llm' }, { a: 'llm', b: 'gb', t: 'new columns' }, { a: 'tab', b: 'gb' }, { a: 'gb', b: 'out' },
      ] },
      side: { head: 'Best of both', items: ['LLM turns text into categories.', 'GBM makes the final call.', 'SHAP still explains the score.', 'LLM runs once per ticket.'] },
    },
    {
      type: 'cards', title: 'Project review: four questions',
      cards: [
        { icon: 'LuTarget', head: 'Right metric?', text: 'Does the metric match the business cost of each kind of error?' },
        { icon: 'LuShieldCheck', head: 'No leakage?', text: 'Is every feature known at prediction time, and was the split done first?' },
        { icon: 'LuScale', head: 'Fair and explained?', text: 'Checked across groups, with SHAP and a model card?' },
        { icon: 'LuActivity', head: 'Ready to run?', text: 'Tracked, served, drift-checked, with a retraining plan?' },
      ],
    },
    {
      type: 'mistakes', title: 'Monitoring and LLM mistakes',
      items: [
        { bad: 'Waiting for labels before checking anything.', fix: 'Months lost. Watch input and prediction drift every day.' },
        { bad: 'Retraining automatically and deploying the result.', fix: 'A bad batch ships. Compare with the current model first.' },
        { bad: 'Using an LLM for every problem because it is new.', fix: 'Tabular tasks: boosting is cheaper, faster and explainable.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Same customers, but a rival’s offer changes why they leave. This is…', options: ['Data drift', 'Concept drift', 'Label leakage', 'Overfitting'], answer: 1, why: 'The relationship between inputs and outcome, P(y | X), has changed.' },
      { q: 'monthly_charge has PSI = 0.31 against training. What does it suggest?', options: ['No change', 'A significant shift worth investigating', 'The model is unfair', 'The feature is useless'], answer: 1, why: 'Above 0.25 is usually read as a significant distribution shift.' },
    ] },
    {
      type: 'lab', title: 'Task: drift check on a shifted dataset', ref: 'T59–60', time: '30 minutes',
      goal: 'Compare the training data with a shifted “June” sample, compute PSI and KS for each numeric feature, and decide whether the model needs attention.',
      steps: [
        'Load train.csv and june.csv; list numeric features.',
        'Write psi() and drift_report().',
        'Plot training vs June histograms for the worst feature.',
        'Write a three-line verdict: retrain, watch or ignore.',
      ],
      deliver: 'Notebook with the drift table, one plot and your verdict, ready to reuse in Lab 18.',
      visual: { kind: 'terminal', title: 'drift_report', lines: ['feature          psi  drift', 'tenure_months    0.04 False', 'monthly_charge   0.31 True', 'support_tickets  0.12 False', 'ALERT: drift found'] },
    },

    // ---------------- Session 48 ----------------
    { type: 'divider', n: 48, icon: 'LuRocket', topics: ['Lab 18 brief', 'Train and track with MLflow', 'Save and serve with FastAPI', 'Drift check', 'Present the results'] },
    {
      type: 'keyidea', icon: 'LuRocket',
      statement: 'Lab 18 pulls the whole course into one small project: take a dataset, train and compare models, track every run in MLflow, save the best pipeline, serve it through a FastAPI endpoint, check a newer sample for drift and present what you found in five minutes.',
      sub: 'Use the churn data from the course or your own capstone dataset, if the trainer approves it.',
    },
    {
      type: 'diagram', title: 'Lab 18 from start to finish',
      visual: { kind: 'boxes', nodes: [
        B('d', 0, 38, 14, 24, 'Data', 'dark'),
        B('tr', 20, 38, 16, 24, 'Train 3 models', 'acc'),
        B('ml', 42, 0, 16, 24, 'MLflow runs', 'soft'),
        B('sv', 42, 76, 16, 24, 'joblib', 'soft'),
        B('api', 64, 76, 16, 24, 'FastAPI', 'acc'),
        B('dr', 64, 0, 16, 24, 'Drift check', 'warn'),
        B('p', 86, 38, 14, 24, 'Present', 'good'),
      ], edges: [
        { a: 'd', b: 'tr' }, { a: 'tr', b: 'ml' }, { a: 'tr', b: 'sv' }, { a: 'sv', b: 'api' },
        { a: 'ml', b: 'dr' }, { a: 'dr', b: 'p' }, { a: 'api', b: 'p' },
      ] },
      side: { head: 'Two hours, five parts', items: ['Train and track: 40 min.', 'Save and serve: 30 min.', 'Drift check: 20 min.', 'Slides and talk: 30 min.'] },
    },
    {
      type: 'code', title: 'Part 1: train and track', lang: 'python', file: 'train.py',
      code: `import mlflow, mlflow.sklearn, joblib
from sklearn.metrics import roc_auc_score

mlflow.set_experiment("lab18-churn")
candidates = {
    "logreg": make_pipe(LogisticRegression(max_iter=1000)),
    "forest": make_pipe(RandomForestClassifier(300,
                                               random_state=42)),
    "gboost": make_pipe(GradientBoostingClassifier()),
}
best, best_auc = None, 0
for name, pipe in candidates.items():
    with mlflow.start_run(run_name=name):
        pipe.fit(X_train, y_train)
        p = pipe.predict_proba(X_test)[:, 1]
        auc = roc_auc_score(y_test, p)
        mlflow.log_metric("test_auc", auc)
        mlflow.sklearn.log_model(pipe, "model")
        if auc > best_auc: best, best_auc = pipe, auc
joblib.dump(best, "churn_model.joblib")`,
      codeW: 8.4,
      points: ['make_pipe: preprocessing + model.', 'Every run logged with its AUC.', 'The best pipeline is saved.'],
    },
    {
      type: 'code', title: 'Part 2: test the API before you demo it', lang: 'python', file: 'test_app.py',
      code: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)

def test_health():
    assert client.get("/health").json() == {"status": "ok"}

def test_predict_returns_probability():
    body = {"tenure_months": 3, "monthly_charge": 899.0,
            "support_tickets": 4, "contract": "monthly",
            "autopay": False}
    r = client.post("/predict", json=body)
    assert r.status_code == 200
    assert 0 <= r.json()["churn_probability"] <= 1

def test_bad_input_is_rejected():
    r = client.post("/predict", json={"tenure_months": "x"})
    assert r.status_code == 422          # pydantic validation`,
      points: ['Run with pytest.', 'Valid and invalid requests.', '422 comes free from pydantic.'],
    },
    {
      type: 'table', title: 'Part 3: what the drift section must show',
      head: ['Item', 'Minimum'],
      widths: [0.34, 0.66],
      rows: [
        ['Reference data', 'The training set the saved model learned from'],
        ['Current data', 'A newer or deliberately shifted sample (provided)'],
        ['Per-feature table', 'PSI and KS p-value for every numeric feature'],
        ['One plot', 'Histogram of training vs current for the most drifted feature'],
        ['Decision', 'Retrain, watch or ignore, with one sentence of reasoning'],
      ],
      note: 'Bonus: score the current sample with the saved model and compare the predicted churn share with training.',
    },
    {
      type: 'table', title: 'Part 4: a five-minute presentation',
      head: ['Minute', 'Slide', 'Content'],
      widths: [0.14, 0.26, 0.6],
      rows: [
        ['0–1', 'Problem', 'Who uses the model, and what a wrong answer costs'],
        ['1–2', 'Models', 'MLflow comparison table; why the winner won'],
        ['2–3', 'Explain', 'Top SHAP features and one fairness check'],
        ['3–4', 'Serve', 'Live curl or /docs call to the API'],
        ['4–5', 'Monitor', 'Drift table and your retraining decision'],
      ],
      note: 'Rehearse once with a timer. A live demo that fails is fine if you calmly explain what you would check.',
    },
    {
      type: 'table', title: 'How Lab 18 is marked',
      head: ['Part', 'Marks', 'Evidence'],
      widths: [0.28, 0.12, 0.6],
      rows: [
        ['Training and tracking', '3', 'Three or more MLflow runs, sound split, no leakage'],
        ['Saved and served', '3', 'joblib pipeline, FastAPI endpoint, tests pass'],
        ['Drift check', '2', 'PSI/KS table, plot and a reasoned decision'],
        ['Presentation', '2', 'Clear five-minute story; answers questions'],
      ],
      note: 'Total 10, illustrative split. Push the notebook and code to GitHub before you present.',
    },
    {
      type: 'mistakes', title: 'Lab 18 mistakes',
      items: [
        { bad: 'Saving only the model, not the preprocessing.', fix: 'The API gets raw input. Save the whole Pipeline.' },
        { bad: 'Fitting the scaler on all the data before splitting.', fix: 'Test scores are inflated. Split first, fit inside the pipeline.' },
        { bad: 'Comparing runs by memory.', fix: 'Log every run to MLflow and show the table.' },
      ],
    },
    {
      type: 'lab', title: 'Lab 18: end-to-end mini project', ref: 'Lab 18', time: '2 hours',
      goal: 'Train, track (MLflow), save and serve a model through a FastAPI endpoint, run a data drift check and present the results.',
      steps: [
        'Train three pipelines; log each run in MLflow.',
        'Save the best with joblib; serve it with FastAPI.',
        'Pass test_app.py; run the drift report on new data.',
        'Present for five minutes, then take questions.',
      ],
      deliver: 'Notebook for Lab 18 pushed to GitHub with train.py, app.py, tests and drift report; trainer sign-off.',
      visual: { kind: 'terminal', title: 'pytest', lines: ['test_app.py ...      [100%]', '3 passed in 1.42s', '$ mlflow ui', 'lab18-churn: 3 runs', 'best: gboost auc 0.874'] },
    },

    // ---------------- Session 49 ----------------
    { type: 'divider', n: 49, icon: 'LuChartColumn', topics: ['Power BI and PL-300', 'Prepare data with Power Query', 'Model data: star schema and DAX', 'Visualise, analyse, secure', 'Lab evaluation of labs 1–18'] },
    {
      type: 'keyidea', icon: 'LuChartColumn',
      statement: 'Models create value only when people act on them. Power BI turns data, including your model’s predictions, into interactive reports that managers use every day. You build reports in Power BI Desktop and share them through the Power BI service. Microsoft’s PL-300 exam groups the skills into four areas.',
      sub: 'Today’s lab puts the churn scores from Lab 18 in front of a retention manager.',
    },
    {
      type: 'table', title: 'The four PL-300 skill areas',
      head: ['Area', 'Skills', 'In today’s lab'],
      widths: [0.24, 0.42, 0.34],
      rows: [
        ['Prepare the data', 'Connect, profile, clean and transform in Power Query', 'Import scores and customers; fix types'],
        ['Model the data', 'Tables, relationships, DAX measures', 'Star schema; churn-rate measures'],
        ['Visualise and analyse', 'Visuals, slicers, drill-down, insights', 'Risk dashboard by plan and region'],
        ['Manage and secure', 'Workspaces, sharing, refresh, row-level security', 'Role that shows one region only'],
      ],
      note: 'Check Microsoft Learn for the current PL-300 skills outline before you book the exam.',
    },
    {
      type: 'steps', title: 'Prepare the data in Power Query',
      steps: [
        { icon: 'LuPlug', head: 'Connect', text: 'Get data: customers.csv and scores.csv from Lab 18.' },
        { icon: 'LuScanSearch', head: 'Profile', text: 'Column quality and distribution: find blanks and odd values.' },
        { icon: 'LuWand', head: 'Transform', text: 'Set types, trim text, replace blanks, merge on customer_id.' },
        { icon: 'LuCheck', head: 'Load', text: 'Close and apply; every step is recorded and repeatable.' },
      ],
    },
    {
      type: 'diagram', title: 'Model the data: a star schema',
      visual: { kind: 'boxes', nodes: [
        B('f', 36, 38, 28, 24, 'Fact: Scores (customer, month, probability)', 'acc'),
        B('c', 0, 0, 24, 22, 'Dim: Customer', 'soft'),
        B('p', 76, 0, 24, 22, 'Dim: Plan', 'soft'),
        B('r', 0, 78, 24, 22, 'Dim: Region', 'soft'),
        B('d', 76, 78, 24, 22, 'Dim: Date', 'soft'),
      ], edges: [
        { a: 'c', b: 'f', t: '1 : *' }, { a: 'p', b: 'f', t: '1 : *' }, { a: 'r', b: 'f', t: '1 : *' }, { a: 'd', b: 'f', t: '1 : *' },
      ] },
      side: { head: 'Why a star', items: ['One fact table of events.', 'Dimensions describe them.', 'Filters flow dimension → fact.', 'Simple, fast DAX.'] },
    },
    {
      type: 'table', title: 'DAX measures for the churn report',
      head: ['Measure', 'DAX', 'Meaning'],
      widths: [0.2, 0.5, 0.3],
      rows: [
        ['Customers', 'COUNTROWS(Scores)', 'Rows in the current filter'],
        ['High risk', 'CALCULATE([Customers], Scores[probability] >= 0.5)', 'Scored 0.5 or above'],
        ['Risk rate', 'DIVIDE([High risk], [Customers])', 'Share at risk; safe if 0'],
        ['Avg score', 'AVERAGE(Scores[probability])', 'Mean predicted churn'],
        ['Risk rate LM', 'CALCULATE([Risk rate], DATEADD(Dates[Date], -1, MONTH))', 'Same, last month'],
      ],
      note: 'Measures are evaluated in the filter context of each visual, so one measure works for every plan, region and month.',
    },
    {
      type: 'table', title: 'Visualise and analyse: the dashboard',
      head: ['Visual', 'Shows', 'Why'],
      widths: [0.22, 0.4, 0.38],
      rows: [
        ['Cards', 'Customers, High risk, Risk rate', 'Headline numbers at a glance'],
        ['Line chart', 'Risk rate by month vs last month', 'Is it getting worse?'],
        ['Bar chart', 'Risk rate by plan', 'Where to focus offers'],
        ['Table', 'Top 20 customers by probability', 'Who to call today'],
        ['Slicers', 'Region, contract type', 'Each manager filters their view'],
      ],
      note: 'Keep one question per page. Use the Analyze feature or a decomposition tree to explain a spike.',
    },
    {
      type: 'keyidea', icon: 'LuLock',
      statement: 'Row-level security (RLS) shows each user only the rows they may see. You define a role with a DAX filter such as [Region] = "North", test it with “View as”, publish the report to a workspace, and assign people to the role in the Power BI service. The data stays in one report; the view changes by user.',
      sub: 'Customer-level churn scores are personal data: share them only with people who need them, as the DPDP Act expects.',
    },
    {
      type: 'table', title: 'Manage and secure: before you share',
      head: ['Task', 'Where', 'Good practice'],
      widths: [0.26, 0.3, 0.44],
      rows: [
        ['Publish', 'Desktop → workspace', 'A team workspace, not “My workspace”'],
        ['Refresh', 'Semantic model settings', 'Scheduled refresh after the monthly scoring run'],
        ['Row-level security', 'Manage roles; assign in service', 'Test every role with View as'],
        ['Share', 'App or workspace access', 'Viewer rights for managers, not Admin'],
        ['Sensitivity', 'Sensitivity labels, if enabled', 'Mark customer-level data Confidential'],
      ],
      note: 'Sharing and some security features depend on licences and tenant settings; your trainer will use the lab tenant.',
    },
    {
      type: 'cards', title: 'Lab evaluation: labs 1–18',
      cards: [
        { icon: 'LuGithub', head: 'All in GitHub', text: 'One notebook or folder per lab, named Lab01 to Lab18, pushed before the evaluation.' },
        { icon: 'LuPlay', head: 'Runs top to bottom', text: 'Restart and run all with no errors; fixed random_state for repeatable results.' },
        { icon: 'LuNotebookPen', head: 'Explained', text: 'A short markdown conclusion under each result: what it shows and why.' },
        { icon: 'LuMessageCircle', head: 'Viva-ready', text: 'Be ready to explain any cell, change a parameter and predict what happens.' },
      ],
    },
    {
      type: 'diagram', title: 'Sixteen weeks of machine learning',
      visual: { kind: 'cycle', center: 'The ML workflow', hot: 4, items: ['Data: EDA, cleaning (wk 1–2)', 'Models: regression to boosting (wk 3–10)', 'Better models: tuning, features (wk 11–13)', 'Unsupervised: clusters (wk 14)', 'Responsible, deployed (wk 15–16)'] },
      side: { head: 'You can now', items: ['Frame and clean a problem.', 'Train, tune and compare models.', 'Explain and check fairness.', 'Ship and monitor a model.'] },
    },
    {
      type: 'mistakes', title: 'Power BI mistakes',
      items: [
        { bad: 'One flat table with everything repeated on every row.', fix: 'Slow and confusing. Build a star schema.' },
        { bad: 'Summing a calculated column instead of a measure.', fix: 'Wrong totals under filters. Write DAX measures.' },
        { bad: 'Sharing a report of personal data with the whole company.', fix: 'Use RLS and least-privilege viewer access.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In a star schema, filters normally flow…', options: ['From the fact table to dimensions', 'From dimensions to the fact table', 'Both ways always', 'Only within one table'], answer: 1, why: 'One-to-many relationships filter from the dimension (one) side to the fact (many) side.' },
      { q: 'Which feature shows a North manager only North customers?', options: ['A slicer', 'Row-level security', 'A bookmark', 'A calculated column'], answer: 1, why: 'RLS enforces the filter per user; a slicer can simply be changed.' },
    ] },
    {
      type: 'lab', title: 'Lab 19: Power BI and the lab evaluation', ref: 'Lab 19', time: '2 hours',
      goal: 'Build a churn-risk report in Power BI covering all four PL-300 areas, then complete the evaluation of labs 1–18.',
      steps: [
        'Prepare customers and scores in Power Query.',
        'Star schema plus the five DAX measures.',
        'Dashboard page with cards, trend, bars and slicers.',
        'Add an RLS role; then the labs 1–18 evaluation.',
      ],
      deliver: 'Notebook for Lab 19 (with the .pbix file or screenshots) pushed to GitHub; lab evaluation recorded; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Power BI report', lines: ['Customers     12,480', 'High risk      2,246', 'Risk rate      18.0%', 'vs last month  +2.4 pts', 'Role: North ✓'] },
    },
  ],
  recap: [
    'Deployed models decay: data drift changes the inputs, concept drift changes the relationship; monitor inputs, predictions and outcomes.',
    'PSI and the KS test quantify drift per feature; retrain on a trigger and promote only a model that beats the current one.',
    'Embeddings let classical models use text; foundation models are adapted by prompting, RAG or fine-tuning.',
    'Use boosting for tabular problems and LLMs for language tasks, or combine them; evaluate both on labelled data.',
    'Lab 18 ships a model end to end; Lab 19 puts its scores in a secure Power BI report across the four PL-300 areas.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Compute PSI by hand for two bins: training 50%/50%, now 70%/30%.', 'Write a DAX measure for the number of customers with autopay switched off.'] },
    { level: 'Core', items: ['Simulate concept drift by flipping 20% of labels in a later sample, and show AUC falling while PSI stays low.', 'Add a /drift endpoint to your FastAPI app that returns the latest drift report.'] },
    { level: 'Stretch', items: ['Classify 200 support tickets with an LLM zero-shot and with embeddings + logistic regression; compare accuracy and cost.', 'Schedule the drift check as a GitHub Actions workflow that runs every Monday.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGraduationCap', k: 'After this week', t: 'The course is complete. Revise weeks 1–16 for the end-term exam, and consider the PL-300 certification next.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 18 and 19 signed off; labs 1–18 evaluated; all notebooks in GitHub.' },
      { icon: 'LuBookOpen', k: 'Keep going', t: 'Pick a public dataset you care about and take it from EDA to a monitored API, using this course as your checklist.' },
    ],
  },
};
