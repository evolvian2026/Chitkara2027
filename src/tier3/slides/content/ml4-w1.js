// Machine Learning (CSE AI), week 1: ML basics and Python. Sessions 1–3.
module.exports = {
  weekTitle: 'ML basics and Python',
  outcomes: [
    { icon: 'LuBrain', t: 'Explain what it means for a program to learn from data, using the words feature, label, model, training and inference.' },
    { icon: 'LuShapes', t: 'Classify a problem as supervised, unsupervised, semi-supervised, self-supervised or reinforcement learning.' },
    { icon: 'LuRefreshCw', t: 'Walk through the ML lifecycle and say why we keep separate training, validation and test sets.' },
    { icon: 'LuShieldAlert', t: 'Spot data leakage before it inflates your results, and set a baseline every model must beat.' },
    { icon: 'LuGitBranch', t: 'Use NumPy, pandas and Matplotlib confidently and keep every lab notebook in a GitHub repository.' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'This week', t: 'ML basics and Python', s: 'Vocabulary, learning types, the lifecycle, and the Python and Git toolkit.' },
    { icon: 'LuChartBar', k: 'Week 2', t: 'EDA and preprocessing', s: 'Explore data, handle missing values and outliers, build leak-free pipelines.' },
    { icon: 'LuTrendingUp', k: 'Weeks 3–4', t: 'Regression', s: 'Linear regression, metrics, and gradient descent from the ground up.' },
    { icon: 'LuClipboardCheck', k: 'Week 6', t: 'ST1', s: 'ST1 syllabus (L1–24) is complete by week 6.' },
  ],
  body: [
    // ---------------- Session 1 ----------------
    { type: 'divider', n: 1, icon: 'LuBrain', topics: ['Features, labels, models, training and inference', 'Five kinds of learning', 'Where ML is used in industry', 'ML vs deep learning vs generative AI'] },
    {
      type: 'diagram', title: 'Programming vs machine learning',
      lead: 'In ordinary programming you write the rules. In machine learning the computer finds them from examples.',
      visual: { kind: 'split', titles: ['Traditional program', 'Machine learning'], tones: ['muted', 'acc'], items: [
        { kind: 'boxes', nodes: [
          { id: 'd', x: 0, y: 8, w: 40, h: 24, t: 'Data', s: 'an email' },
          { id: 'r', x: 0, y: 60, w: 40, h: 24, t: 'Rules', s: 'if “free money” then spam' },
          { id: 'p', x: 58, y: 34, w: 42, h: 24, t: 'Answers', s: 'spam / not spam', tone: 'dark' },
        ], edges: [{ a: 'd', b: 'p' }, { a: 'r', b: 'p' }] },
        { kind: 'boxes', nodes: [
          { id: 'd', x: 0, y: 8, w: 40, h: 24, t: 'Data', s: '10,000 emails' },
          { id: 'a', x: 0, y: 60, w: 40, h: 24, t: 'Answers', s: 'labelled spam / not' },
          { id: 'm', x: 58, y: 34, w: 42, h: 24, t: 'Rules', s: 'a trained model', tone: 'acc' },
        ], edges: [{ a: 'd', b: 'm' }, { a: 'a', b: 'm' }] },
      ] },
      side: { head: 'Why it matters', items: ['Hand-written rules break when spammers change wording.', 'A model retrained on new emails adapts.', 'ML suits problems where rules are too many or keep changing.'] },
    },
    {
      type: 'cards', title: 'Five words you will use every class',
      cards: [
        { icon: 'LuColumns3', head: 'Feature', text: 'An input column the model sees: area, bedrooms, city.' },
        { icon: 'LuTag', head: 'Label', text: 'The answer we want to predict: the house price.', tone: 'sky' },
        { icon: 'LuBox', head: 'Model', text: 'A function with learnable parameters that maps features to a label.', tone: 'good' },
        { icon: 'LuDumbbell', head: 'Training', text: 'Adjusting the parameters so predictions match known labels.', tone: 'warn' },
        { icon: 'LuZap', head: 'Inference', text: 'Using the trained model on new data it has never seen.', tone: 'bad' },
      ],
    },
    {
      type: 'table', title: 'Five kinds of learning',
      head: ['Kind', 'What the data looks like', 'Example'],
      widths: [0.2, 0.42, 0.38],
      rows: [
        ['Supervised', 'Every example has a label', 'Predict loan default from past loans'],
        ['Unsupervised', 'No labels; find structure', 'Group shoppers into segments'],
        ['Semi-supervised', 'A few labels, many unlabelled examples', 'Tag 500 of 50,000 medical images, learn from all'],
        ['Self-supervised', 'Labels made from the data itself', 'Predict the next word of a sentence'],
        ['Reinforcement', 'Rewards for actions over time', 'A robot learning to balance'],
      ],
    },
    {
      type: 'compare', title: 'Supervised learning has two shapes', vs: true,
      cols: [
        { head: 'Regression', icon: 'LuTrendingUp', tone: 'acc', items: ['Predicts a number', 'House price, delivery time, demand', 'Measured by error: MAE, RMSE', 'Weeks 3–4 of this course'] },
        { head: 'Classification', icon: 'LuSplit', tone: 'sky', items: ['Predicts a category', 'Spam or not, disease A/B/C', 'Measured by accuracy, precision, recall', 'Weeks 5–7 of this course'] },
      ],
      verdict: 'Ask “is the answer a number or a category?” before choosing a model.',
    },
    {
      type: 'concept', title: 'AI, ML, deep learning and generative AI',
      lead: 'Each is a subset of the one around it.',
      bullets: [
        '**ML** learns patterns from data; strong on tables of numbers and categories.',
        '**Deep learning** uses many-layered neural networks; strong on images, audio and text.',
        '**Generative AI** produces new text, images or code from a prompt.',
        'For a 5,000-row spreadsheet, classical ML is usually faster, cheaper and easier to explain.',
      ],
      visual: { kind: 'nested', items: [{ t: 'Artificial intelligence', s: 'any machine behaviour we call intelligent' }, { t: 'Machine learning', s: 'learns from data' }, { t: 'Deep learning', s: 'neural networks' }, { t: 'Generative AI', s: 'creates content' }] },
    },
    {
      type: 'cards', title: 'Where ML earns its keep', tint: true,
      cards: [
        { icon: 'LuLandmark', head: 'Banking', text: 'Fraud alerts within seconds of a card swipe; credit scoring.' },
        { icon: 'LuShoppingCart', head: 'Retail', text: 'Recommendations, demand forecasting and dynamic pricing.', tone: 'sky' },
        { icon: 'LuHeartPulse', head: 'Healthcare', text: 'Reading scans, predicting readmission risk.', tone: 'bad' },
        { icon: 'LuTruck', head: 'Logistics', text: 'Delivery-time estimates and route planning.', tone: 'good' },
        { icon: 'LuFactory', head: 'Manufacturing', text: 'Spotting defects on the line and predicting machine failure.', tone: 'warn' },
        { icon: 'LuMessageSquare', head: 'Support', text: 'Routing tickets and drafting replies with language models.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A model predicts tomorrow’s rainfall in millimetres. What kind of task is this?', options: ['Classification', 'Regression', 'Clustering', 'Reinforcement learning'], answer: 1, why: 'The answer is a number, so it is regression.' },
      { q: 'Grouping customers with no labels is:', options: ['Supervised learning', 'Self-supervised learning', 'Unsupervised learning', 'Regression'], answer: 2, why: 'There are no labels to learn from; the algorithm finds structure on its own.' },
    ] },

    // ---------------- Session 2 ----------------
    { type: 'divider', n: 2, icon: 'LuRefreshCw', topics: ['Framing the problem', 'Collecting data and splitting it', 'Data leakage and baselines', 'Revision: NumPy, pandas, Matplotlib'] },
    {
      type: 'diagram', title: 'The ML lifecycle is a loop, not a line',
      visual: { kind: 'cycle', hot: 0, center: 'Feedback from users', items: ['Frame the problem', 'Collect data', 'Prepare data', 'Train', 'Evaluate', 'Deploy', 'Monitor'] },
      side: { head: 'Where time goes', items: ['Most project time goes into collecting and preparing data, not training.', 'Monitoring catches drift: data in production slowly stops looking like training data.', 'Drift sends you back round the loop.'] },
    },
    {
      type: 'compare', title: 'Frame the problem before touching data', vs: true,
      cols: [
        { head: 'Vague', icon: 'LuCloudFog', tone: 'bad', items: ['“Use AI to improve sales”', 'No label, no metric', 'Nobody knows when it is done'] },
        { head: 'Well framed', icon: 'LuTarget', tone: 'good', items: ['“Predict which customers will cancel next month”', 'Label: cancelled yes/no', 'Metric: recall on cancellers', 'Action: call the top 200 each week'] },
      ],
      verdict: 'A framed problem names the label, the metric and the decision the prediction will drive.',
    },
    {
      type: 'diagram', title: 'Three sets, three jobs',
      visual: { kind: 'boxes', nodes: [
        { id: 'all', x: 0, y: 0, w: 100, h: 22, t: 'All labelled data: 10,000 rows', tone: 'dark' },
        { id: 'tr', x: 0, y: 44, w: 68, h: 26, t: 'Training: 7,000', s: 'the model learns here', tone: 'acc' },
        { id: 'va', x: 70, y: 44, w: 14, h: 26, t: 'Val', s: '1,500', tone: 'soft' },
        { id: 'te', x: 86, y: 44, w: 14, h: 26, t: 'Test', s: '1,500', tone: 'warn' },
        { id: 'n1', x: 0, y: 82, w: 68, h: 18, t: 'fit the parameters', tone: 'ghost' },
        { id: 'n2', x: 66, y: 82, w: 34, h: 18, t: 'tune / final check', tone: 'ghost' },
      ], edges: [{ a: 'all', b: 'tr' }, { a: 'all', b: 'va' }, { a: 'all', b: 'te' }] },
      side: { head: 'Rules', items: ['Tune choices on validation, never on test.', 'Open the test set once, at the end.', 'If you tune on test, your score is an overestimate.'] },
    },
    {
      type: 'keyidea', title: 'Data leakage', icon: 'LuShieldAlert',
      statement: 'Leakage is when information from outside the training data sneaks into training. The score looks great and the model fails in real use.',
      sub: 'Example: a “days since account closed” column in a churn dataset. It is only known after the customer has already left.',
    },
    {
      type: 'mistakes', title: 'Common ways leakage gets in',
      items: [
        { bad: 'Scaling or imputing on the full dataset, then splitting.', fix: 'Split first. Fit the scaler or imputer on training data only.' },
        { bad: 'Keeping a feature that is recorded after the outcome.', fix: 'For each column ask: would I know this at prediction time?' },
        { bad: 'Random split of time-ordered data such as daily sales.', fix: 'Split by time: train on the past, test on the future.' },
        { bad: 'The same customer appears in both training and test.', fix: 'Split by customer ID so each person is in one set only.' },
      ],
    },
    {
      type: 'stat', title: 'Always beat a baseline first',
      lead: 'A baseline is the simplest possible prediction. A model that cannot beat it is not learning anything useful.',
      stats: [
        { value: '82%', label: 'Accuracy of always predicting “will not churn” when 82% of customers stay.' },
        { value: '84%', label: 'A model scoring 84% beats the baseline by only 2 points.' },
        { value: 'mean', label: 'For regression, predict the training mean and record its error.' },
      ],
      note: 'Report every model next to its baseline. scikit-learn has DummyClassifier and DummyRegressor for this.',
    },
    {
      type: 'code', title: 'NumPy revision: think in whole arrays', lang: 'py', file: 'numpy_warmup.py',
      code: `import numpy as np

marks = np.array([72, 85, 90, 64, 58])
print(marks.mean(), marks.std())   # 73.8 11.9

# vectorised: no loop needed
scaled = (marks - marks.mean()) / marks.std()

passed = marks[marks >= 60]       # boolean mask
print(passed)                     # [72 85 90 64]

grid = np.arange(12).reshape(3, 4)
print(grid.sum(axis=0))           # column sums`,
      points: ['Operations apply to every element at once and run in fast compiled code.', 'A boolean mask selects rows without a loop.', '`axis=0` works down the columns; `axis=1` across the rows.'],
    },
    {
      type: 'code', title: 'pandas revision: tables with labels', lang: 'py', file: 'pandas_warmup.py',
      code: `import pandas as pd

df = pd.read_csv("students.csv")
df.head()          # first 5 rows
df.info()          # types and missing counts
df.describe()      # summary statistics

df["total"] = df["theory"] + df["lab"]
top = df[df["total"] > 150].sort_values("total")

df.groupby("section")["total"].mean()`,
      points: ['A DataFrame is a set of named columns, each a typed array.', '`info()` is the fastest way to spot missing values and wrong types.', '`groupby` answers “per section” and “per city” questions in one line.'],
    },
    {
      type: 'code', title: 'Matplotlib revision: one chart, labelled', lang: 'py', file: 'plot_warmup.py',
      code: `import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6, 4))
ax.hist(df["total"], bins=20, color="#BE185D")
ax.set_xlabel("Total marks")
ax.set_ylabel("Students")
ax.set_title("Distribution of total marks")
fig.tight_layout()
fig.savefig("totals.png", dpi=150)`,
      points: ['Use the `fig, ax` style: it scales to several charts per figure.', 'Every chart needs axis labels and a title.', 'Save at 150 dpi or more for reports.'],
    },
    { type: 'quiz', questions: [
      { q: 'Which set is used to choose between two model settings?', options: ['Training set', 'Validation set', 'Test set', 'The full dataset'], answer: 1, why: 'Tuning happens on validation; the test set is kept for one final, unbiased check.' },
      { q: 'You scale all 10,000 rows, then split. What is wrong?', options: ['Nothing', 'Scaling is too slow', 'Test statistics leaked into training', 'The labels are scaled too'], answer: 2, why: 'The scaler saw the test rows’ mean and spread, so information leaked from test into training.' },
    ] },

    // ---------------- Session 3 ----------------
    { type: 'divider', n: 3, icon: 'LuGitBranch', topics: ['NumPy, pandas, Matplotlib and Seaborn exercises', 'Git and GitHub for every lab', 'Repository layout for the course'] },
    {
      type: 'steps', title: 'The Git loop you will repeat every lab', tint: true,
      steps: [
        { head: 'Clone once', text: 'git clone your course repository to your laptop.' },
        { head: 'Work', text: 'Edit the notebook for today’s lab and run all cells.' },
        { head: 'Stage and commit', text: 'git add the notebook; git commit with a clear message.' },
        { head: 'Push', text: 'git push so the trainer can see and sign off your work.' },
      ],
    },
    {
      type: 'code', title: 'First-time Git set-up', lang: 'bash', file: 'terminal',
      code: `git config --global user.name "Your Name"
git config --global user.email "you@example.com"

git clone https://github.com/<you>/ml-labs.git
cd ml-labs
git add lab01/lab01.ipynb
git commit -m "Lab 1: NumPy and pandas exercises"
git push origin main`,
      points: ['Set your name and email once per machine.', 'Write commit messages that say what changed.', 'Use a personal access token when GitHub asks for a password.'],
    },
    {
      type: 'diagram', title: 'One repository for the whole course',
      visual: { kind: 'filetree', nameW: 3.4, items: [
        { t: 'ml-labs/', s: 'your GitHub repository', hot: true },
        { t: 'README.md', d: 1, s: 'name, roll number, lab index' },
        { t: 'data/', d: 1, s: 'small sample files only' },
        { t: 'lab01/', d: 1, s: 'one folder per lab' },
        { t: 'lab01.ipynb', d: 2, s: 'the notebook you submit' },
        { t: 'lab02/', d: 1, s: 'EDA, next week' },
        { t: 'requirements.txt', d: 1, s: 'numpy, pandas, matplotlib, seaborn' },
        { t: '.gitignore', d: 1, s: 'keeps large files and checkpoints out' },
      ] },
      side: { head: 'Keep it clean', items: ['Never commit large datasets; link to them in the README.', 'Clear outputs that print secrets or long logs.', 'Lab 1 is the template for labs 2 to 18.'] },
    },
    {
      type: 'table', title: 'Pick the plot from the data type',
      head: ['Question', 'Data', 'Seaborn call'],
      widths: [0.34, 0.22, 0.44],
      rows: [
        ['How is one number spread?', 'Numeric', '`sns.histplot(x=...)`'],
        ['How often does each category occur?', 'Categorical', '`sns.countplot(x=...)`'],
        ['How do two numbers relate?', 'Numeric × numeric', '`sns.scatterplot(x=..., y=...)`'],
        ['How does a number vary by group?', 'Numeric × categorical', '`sns.boxplot(x=..., y=...)`'],
        ['Which columns move together?', 'Many numeric', '`sns.heatmap(df.corr(numeric_only=True))`'],
      ],
    },
    {
      type: 'lab', title: 'Lab 1: Python libraries and Git', ref: 'Lab 1', time: '2 hours',
      goal: 'A tidy notebook of library exercises, pushed to your own GitHub repository.',
      steps: [
        'Create the ml-labs repository with a README and .gitignore; clone it.',
        'NumPy: create, slice, reshape and mask arrays; compare a loop with a vectorised version.',
        'pandas: load a CSV, inspect it, add a column, filter, sort and group.',
        'Matplotlib and Seaborn: one histogram, one bar chart and one scatter plot, all labelled.',
      ],
      deliver: 'lab01.ipynb pushed to GitHub with all outputs visible; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Terminal', lines: ['$ git status', 'On branch main', 'Changes to be committed:', '  new file: lab01/lab01.ipynb', '$ git commit -m "Lab 1"', '[main 3f2a9c1] Lab 1', '$ git push origin main', 'To github.com:you/ml-labs.git'] },
    },
  ],
  recap: [
    'ML finds the rules from labelled or unlabelled examples instead of us writing them.',
    'Ask first: is the answer a number (regression), a category (classification), or is there no label at all?',
    'The lifecycle loops: frame, collect, prepare, train, evaluate, deploy, monitor.',
    'Split before you transform. Tune on validation; open the test set once.',
    'Every model is reported next to a simple baseline.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Classify ten real applications by learning type.', 'Name the features and label for a house-price dataset.'] },
    { level: 'Core', items: ['Finish the NumPy and pandas warm-up sheet without loops.', 'List two possible leaks in a hospital readmission dataset.'] },
    { level: 'Stretch', items: ['Compute a DummyClassifier baseline on any Kaggle dataset.', 'Write a README template you will reuse for all labs.'] },
  ],
  next: {
    cards: [
      { icon: 'LuChartBar', k: 'Next week', t: 'Exploratory data analysis, missing values, outliers, encoding and scaling, and scikit-learn pipelines.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 1: Git and Python set-up signed off this week.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Install seaborn and scikit-learn, and download the sample CSV shared on the class page.' },
    ],
  },
};
