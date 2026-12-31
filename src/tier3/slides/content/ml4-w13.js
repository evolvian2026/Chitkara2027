// Machine Learning, week 13: PCA and SVD, t-SNE and UMAP, Lab 15. Sessions 38–40.
module.exports = {
  weekTitle: 'Dimensionality reduction: PCA, t-SNE and UMAP',
  outcomes: [
    { icon: 'LuMinimize2', t: 'Compute principal components by hand from a covariance matrix on a 2-D example.' },
    { icon: 'LuChartColumn', t: 'Choose the number of components from explained variance and a scree plot.' },
    { icon: 'LuSigma', t: 'Explain SVD and how it gives the same components as PCA, more stably.' },
    { icon: 'LuChartScatter', t: 'Visualise high-dimensional data with t-SNE and UMAP, and read the plots honestly.' },
    { icon: 'LuFlaskConical', t: 'Complete Lab 15: PCA, reconstruction, a PCA pipeline, and t-SNE vs UMAP on digits.' },
  ],
  roadmap: [
    { icon: 'LuFilter', k: 'Week 12', t: 'Selection and imbalance', s: 'Fewer features, rare classes, covariance.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Dimensionality reduction', s: 'PCA, SVD, t-SNE, UMAP; ST2 complete.' },
    { icon: 'LuGroup', k: 'Week 14', t: 'Clustering and anomalies', s: 'K-means, hierarchical, DBSCAN, Isolation Forest.' },
    { icon: 'LuFlaskConical', k: 'Lab 15', t: 'Dimensionality reduction', s: 'PCA, SVD, t-SNE and UMAP.' },
  ],
  body: [
    // ---------------- Session 38 ----------------
    { type: 'divider', n: 38, icon: 'LuMinimize2', topics: ['What PCA does', 'Eigenvalues and eigenvectors', 'PCA by hand on 2-D data', 'Explained variance and choosing k', 'SVD and its link to PCA'] },
    {
      type: 'keyidea', icon: 'LuMinimize2',
      statement: 'PCA finds new axes for your data. The first axis points in the direction of greatest variance, the second is at right angles to it and captures the most of what is left, and so on. Keep the first few axes and you keep most of the information in far fewer columns.',
      sub: 'Answer to last week’s question: if 2-D data lies almost on a line, keep the direction of that line. That direction is the first principal component.',
    },
    {
      type: 'steps', title: 'PCA in four steps',
      steps: [
        { icon: 'LuCrosshair', head: 'Centre and scale', text: 'Subtract each column’s mean; standardise if units differ.' },
        { icon: 'LuGrid3X3', head: 'Covariance', text: 'C = XᵀX / (n − 1): how every pair of features varies together.' },
        { icon: 'LuSigma', head: 'Eigen-decompose', text: 'Eigenvectors of C are the new axes; eigenvalues are their variances.' },
        { icon: 'LuMoveDiagonal', head: 'Project', text: 'Multiply X by the top k eigenvectors to get k new columns.' },
      ],
    },
    {
      type: 'table', title: 'A 2-D example: five students, standardised marks',
      head: ['Student', 'Maths (x)', 'Physics (y)', 'PC1 score = (x + y) / √2'],
      widths: [0.2, 0.2, 0.2, 0.4],
      rows: [
        ['Aarav', '−2', '−1', '−2.12'],
        ['Bhavna', '−1', '−2', '−2.12'],
        ['Chetan', '0', '0', '0'],
        ['Divya', '1', '2', '2.12'],
        ['Eshan', '2', '1', '2.12'],
      ],
      note: 'Means are already 0. Var(x) = Var(y) = 10 / 4 = 2.5 and Cov(x, y) = 8 / 4 = 2, so C = [[2.5, 2], [2, 2.5]].',
    },
    {
      type: 'stat', title: 'Eigen-decomposition of C = [[2.5, 2], [2, 2.5]]',
      lead: 'Solve det(C − λI) = 0: (2.5 − λ)² − 4 = 0, so λ = 4.5 or λ = 0.5.',
      stats: [
        { value: '4.5', label: 'λ₁: variance along (1, 1) / √2' },
        { value: '0.5', label: 'λ₂: variance along (1, −1) / √2' },
        { value: '90%', label: 'explained by PC1 alone (4.5 / 5)' },
      ],
      note: 'One column, the PC1 score, keeps 90% of the variance of two. The PC1 scores above have variance 18 / 4 = 4.5, as promised.',
    },
    {
      type: 'code', title: 'Lab: PCA by hand with NumPy', lang: 'python', file: 'pca_by_hand.py',
      code: `import numpy as np

X = np.array([[-2, -1], [-1, -2], [0, 0], [1, 2], [2, 1]], float)
Xc = X - X.mean(axis=0)                  # 1. centre

C = np.cov(Xc, rowvar=False)             # 2. covariance (n - 1)
print(C)                                 # [[2.5 2. ] [2.  2.5]]

vals, vecs = np.linalg.eigh(C)           # 3. C is symmetric
order = np.argsort(vals)[::-1]           #    largest first
vals, vecs = vals[order], vecs[:, order]
print(vals)                              # [4.5 0.5]
print(vecs[:, 0])                        # [0.707 0.707], ± sign

ratio = vals / vals.sum()
print(ratio)                             # [0.9 0.1]

Z = Xc @ vecs[:, :1]                     # 4. project onto PC1
print(Z.ravel().round(2))           # [-2.12 -2.12 0. 2.12 2.12]`,
      codeW: 8.4,
      points: ['eigh suits symmetric matrices.', 'Sort eigenvalues largest first.', 'An eigenvector’s sign is arbitrary.'],
    },
    {
      type: 'table', title: 'The words you will see',
      head: ['Term', 'Meaning', 'In scikit-learn'],
      widths: [0.24, 0.46, 0.3],
      rows: [
        ['Principal component', 'A new axis: an eigenvector of the covariance matrix', 'pca.components_ (rows)'],
        ['Eigenvalue', 'Variance of the data along that axis', 'pca.explained_variance_'],
        ['Explained variance ratio', 'Share of total variance on each axis', 'pca.explained_variance_ratio_'],
        ['Loadings', 'How much each original feature contributes to a component', 'components_ scaled by √λ'],
        ['Scores', 'The data expressed in the new axes', 'pca.transform(X)'],
      ],
      note: 'Components are uncorrelated with each other. That is why PCA also removes the collinearity we met last week.',
    },
    {
      type: 'diagram', title: 'How many components? The cumulative curve',
      visual: { kind: 'chart', type: 'line', title: 'Digits (64 pixels): cumulative explained variance (approximate)', xTitle: 'Number of components', legend: false, data: [
        { name: 'Cumulative explained variance', labels: ['1', '2', '5', '10', '20', '30', '40'], values: [0.15, 0.29, 0.55, 0.74, 0.89, 0.95, 0.99] },
      ] },
      side: { head: 'Reading it', items: ['10 of 64 components keep about 74%.', 'About 30 keep 95%.', 'The curve flattens: later axes add little.', 'n_components=0.95 picks k for you.'] },
    },
    {
      type: 'table', title: 'Ways to choose k',
      head: ['Rule', 'How', 'Use when'],
      widths: [0.24, 0.42, 0.34],
      rows: [
        ['Variance threshold', 'Smallest k with cumulative ratio ≥ 0.90 or 0.95', 'Compressing features for a model'],
        ['Scree elbow', 'Where the eigenvalue bars stop dropping sharply', 'Exploring the data'],
        ['Cross-validation', 'Treat k as a hyperparameter in the pipeline', 'You care about the final model score'],
        ['k = 2 or 3', 'For plotting only', 'Visual checks of structure'],
      ],
      note: 'The best k for a model is the one cross-validation picks, not the one that looks neat on a curve.',
    },
    {
      type: 'keyidea', icon: 'LuSigma',
      statement: 'Singular value decomposition writes any matrix as X = U Σ Vᵀ. For centred data, the columns of V are exactly the principal directions, and each singular value squared, divided by n − 1, is an eigenvalue. SVD gets there without ever forming the covariance matrix.',
      sub: 'That is why scikit-learn’s PCA uses SVD: it is more accurate when features are many or nearly collinear, and has fast randomised versions.',
    },
    {
      type: 'code', title: 'SVD gives the same answer', lang: 'python', file: 'pca_svd.py',
      code: `import numpy as np
from sklearn.decomposition import PCA

X = np.array([[-2, -1], [-1, -2], [0, 0], [1, 2], [2, 1]], float)
Xc = X - X.mean(axis=0)

U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
print(S**2 / (len(X) - 1))      # [4.5 0.5]  = the eigenvalues
print(Vt[0])                    # first principal direction

pca = PCA(n_components=2).fit(X)    # centres for you
print(pca.explained_variance_)        # [4.5 0.5]
print(pca.explained_variance_ratio_)  # [0.9 0.1]
print(pca.components_[0])             # same as Vt[0], up to sign

# reconstruct from 1 component: lose the 10% along PC2
pca1 = PCA(n_components=1).fit(X)
X_back = pca1.inverse_transform(pca1.transform(X))
print(X_back.round(2))          # points moved onto the PC1 line`,
      codeW: 8.4,
      points: ['S² / (n − 1) are the eigenvalues.', 'Rows of Vt are the components.', 'inverse_transform shows what is lost.'],
    },
    {
      type: 'compare', title: 'Scale before PCA?', vs: true,
      cols: [
        { head: 'Unscaled', icon: 'LuTriangleAlert', tone: 'warn', items: ['Income in rupees: variance ~10¹⁰', 'Age in years: variance ~10²', 'PC1 ≈ income alone', 'Components reflect units, not structure'] },
        { head: 'Standardised', icon: 'LuScale', tone: 'good', items: ['Every column has variance 1', 'PCA works on correlations', 'Components mix features fairly', 'StandardScaler before PCA in the pipeline'] },
      ],
      verdict: 'Scale when features have different units. Pixels on the same 0–16 scale can stay as they are.',
    },
    {
      type: 'code', title: 'PCA inside a pipeline', lang: 'python', file: 'pca_pipeline.py',
      code: `from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_digits(return_X_y=True)      # 1,797 images, 64 pixels
X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42)

pipe = make_pipeline(StandardScaler(), PCA(),
                     LogisticRegression(max_iter=2000))
grid = {"pca__n_components": [10, 20, 30, 0.95]}
search = GridSearchCV(pipe, grid, cv=5).fit(X_tr, y_tr)

print(search.best_params_)
print(search.best_estimator_.score(X_te, y_te))
print(search.best_estimator_[1].n_components_)   # k actually used`,
      codeW: 8.4,
      points: ['PCA is fitted on training folds only.', 'k is tuned like any hyperparameter.', '0.95 means “keep 95% of variance”.'],
    },
    {
      type: 'mistakes', title: 'PCA mistakes',
      items: [
        { bad: 'Fitting PCA on all the data, then splitting.', fix: 'Test rows leak into the components. Put PCA in the pipeline after the split.' },
        { bad: 'Running PCA on unscaled columns with mixed units.', fix: 'The biggest unit wins PC1. Standardise first.' },
        { bad: 'Explaining PC1 as if it were one original feature.', fix: 'It is a weighted mix. Read the loadings to say what it represents.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Eigenvalues are 6, 3 and 1. What share does PC1 explain?', options: ['6%', '50%', '60%', '90%'], answer: 2, why: '6 / (6 + 3 + 1) = 0.6.' },
      { q: 'In X = UΣVᵀ for centred X, the principal directions are…', options: ['Rows of U', 'Columns of V', 'The singular values', 'Rows of X'], answer: 1, why: 'Columns of V (rows of Vᵀ).' },
    ] },

    // ---------------- Session 39 ----------------
    { type: 'divider', n: 39, icon: 'LuChartScatter', topics: ['Why PCA plots can fail', 'Perplexity and t-SNE', 'UMAP', 'What these plots can and cannot show', 'ST2 syllabus complete'] },
    {
      type: 'keyidea', icon: 'LuChartScatter',
      statement: 'PCA is linear: it can only rotate and drop axes. When the structure is curved, like digits written in many styles, a 2-D PCA plot smears groups together. t-SNE and UMAP are non-linear: they try to keep each point’s nearest neighbours close in 2-D, so clusters show up clearly.',
      sub: 'Use them to look at data. Do not feed their 2-D output into a model as if it were a stable feature transform.',
    },
    {
      type: 'compare', title: 'PCA or t-SNE / UMAP?', vs: true,
      cols: [
        { head: 'PCA', icon: 'LuMinimize2', tone: 'sky', items: ['Linear, deterministic', 'Keeps global distances and variance', 'Fast; transforms new data', 'For compression and pre-processing'] },
        { head: 't-SNE and UMAP', icon: 'LuChartScatter', tone: 'good', items: ['Non-linear, random start', 'Keeps local neighbourhoods', 'Slower; settings change the picture', 'For visual exploration'] },
      ],
      verdict: 'A common recipe: PCA to about 50 dimensions first, then t-SNE or UMAP to 2.',
    },
    {
      type: 'steps', title: 'How t-SNE works, in outline',
      steps: [
        { icon: 'LuShare2', head: 'High-D similarities', text: 'For each point, turn distances to others into probabilities of being neighbours.' },
        { icon: 'LuDices', head: 'Random 2-D start', text: 'Scatter the points randomly in two dimensions.' },
        { icon: 'LuMagnet', head: 'Match neighbours', text: 'Move points so 2-D similarities (a heavy-tailed t curve) match the high-D ones.' },
        { icon: 'LuRepeat', head: 'Iterate', text: 'Gradient descent on the KL divergence for about 1,000 steps.' },
      ],
    },
    {
      type: 'table', title: 'Perplexity: how many neighbours each point considers',
      head: ['Perplexity', 'Effect on the plot', 'When'],
      widths: [0.18, 0.5, 0.32],
      rows: [
        ['5', 'Many tiny, fragmented clumps; noise looks like structure', 'Very small datasets only'],
        ['30 (default)', 'Clear, separated clusters for most data', 'Start here'],
        ['50–100', 'Smoother, more global layout; small groups may merge', 'Large datasets'],
        ['≥ n', 'Meaningless: perplexity must be well below the number of points', 'Never'],
      ],
      note: 'Always try two or three perplexities. Structure that survives all of them is more likely to be real.',
    },
    {
      type: 'code', title: 't-SNE of the digits', lang: 'python', file: 'tsne_digits.py',
      code: `import matplotlib.pyplot as plt
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE

X, y = load_digits(return_X_y=True)
X50 = PCA(n_components=50, random_state=0).fit_transform(X)

fig, axes = plt.subplots(1, 3, figsize=(15, 4))
for ax, perp in zip(axes, [5, 30, 50]):
    Z = TSNE(n_components=2, perplexity=perp, init="pca",
             random_state=0).fit_transform(X50)
    sc = ax.scatter(Z[:, 0], Z[:, 1], c=y, cmap="tab10", s=5)
    ax.set_title(f"perplexity = {perp}")
    ax.set_xticks([]); ax.set_yticks([])   # axes mean nothing
fig.colorbar(sc, ax=axes, label="digit")
plt.show()`,
      points: ['PCA to 50 first: faster, less noise.', 'Fix random_state to compare runs.', 'Hide the axes: they have no units.'],
    },
    {
      type: 'table', title: 'Reading a t-SNE or UMAP plot honestly',
      head: ['You may conclude…', 'You may not conclude…'],
      widths: [0.5, 0.5],
      rows: [
        ['Points close together are similar in the original space', 'Two clusters far apart are very different'],
        ['The data has groups that the labels match (or not)', 'A big cluster has more spread than a small one'],
        ['Some points sit inside the wrong group: check them', 'The x and y axes measure anything'],
        ['Structure seen at several settings is probably real', 'Structure seen at one setting is real'],
      ],
      note: 't-SNE expands dense clusters and shrinks sparse ones, so sizes and gaps are not to scale.',
    },
    {
      type: 'code', title: 'UMAP: faster, with a transform', lang: 'python', file: 'umap_digits.py',
      code: `# pip install umap-learn
import umap
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

X, y = load_digits(return_X_y=True)
X_tr, X_new, y_tr, y_new = train_test_split(X, y, random_state=0)

reducer = umap.UMAP(
    n_neighbors=15,     # local (5) vs global (50+) view
    min_dist=0.1,       # how tightly points pack in clusters
    n_components=2,
    random_state=42,
)
Z_tr = reducer.fit_transform(X_tr)
Z_new = reducer.transform(X_new)     # t-SNE cannot do this

print(Z_tr.shape, Z_new.shape)       # (1347, 2) (450, 2)`,
      codeW: 8.4,
      points: ['n_neighbors plays the role of perplexity.', 'min_dist controls packing.', 'transform() places new points.'],
    },
    {
      type: 'table', title: 't-SNE or UMAP?',
      head: ['', 't-SNE', 'UMAP'],
      widths: [0.3, 0.35, 0.35],
      rows: [
        ['Main setting', 'perplexity (5–50)', 'n_neighbors (5–50), min_dist'],
        ['Speed on 100,000 points', 'Minutes to hours', 'About a minute'],
        ['Global layout', 'Weak: gaps not meaningful', 'Somewhat better, still not to scale'],
        ['New points', 'No transform: refit everything', 'transform() supported'],
        ['Library', 'sklearn.manifold.TSNE', 'umap-learn package'],
      ],
      note: 'Both are random: report the settings and seed with every plot.',
    },
    {
      type: 'cards', title: 'Where these plots are used',
      cards: [
        { icon: 'LuDna', head: 'Biology', text: 'Single-cell RNA data: thousands of genes per cell shown as cell-type clusters.' },
        { icon: 'LuMessageSquareText', head: 'Text', text: 'Word and sentence embeddings: check that similar meanings land together.' },
        { icon: 'LuShieldAlert', head: 'Fraud review', text: 'Spot unusual transactions that sit apart from every cluster.' },
        { icon: 'LuBug', head: 'Model debugging', text: 'Plot a network’s embeddings; mislabelled images sit in the wrong cluster.' },
      ],
    },
    {
      type: 'cards', title: 'ST2 syllabus complete: lectures 25–50',
      cards: [
        { icon: 'LuTarget', head: 'Metrics and KNN', text: 'Classification metrics, validation, KNN, Naive Bayes, SVM and kernels (T25–30, T38–39).' },
        { icon: 'LuTrees', head: 'Trees and ensembles', text: 'Decision trees, bagging, random forests and boosting (T31–37).' },
        { icon: 'LuSlidersHorizontal', head: 'Tuning and features', text: 'Grid, random and Bayesian search; feature engineering and selection (T40–44).' },
        { icon: 'LuMinimize2', head: 'Imbalance and reduction', text: 'Class weights, SMOTE, PCA, SVD, t-SNE and UMAP (T43–50).' },
      ],
    },
    {
      type: 'mistakes', title: 't-SNE and UMAP mistakes',
      items: [
        { bad: '“Cluster A is twice as spread out as cluster B.”', fix: 't-SNE does not keep sizes or densities. Compare spreads in the original space.' },
        { bad: 'Using t-SNE output as features for a classifier.', fix: 'It cannot transform new data and changes run to run. Use PCA or UMAP’s transform.' },
        { bad: 'Showing one plot at one setting as proof.', fix: 'Try several perplexities or n_neighbors and seeds; keep what is stable.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What does t-SNE mainly try to preserve?', options: ['Global distances', 'Each point’s nearest neighbours', 'Total variance', 'Feature scales'], answer: 1, why: 'Local neighbourhoods, not global geometry.' },
      { q: 'Which can place brand-new points into an existing embedding?', options: ['t-SNE', 'UMAP', 'Neither', 'Both equally'], answer: 1, why: 'UMAP has transform(); t-SNE must be refitted.' },
    ] },

    // ---------------- Session 40 ----------------
    { type: 'divider', n: 40, icon: 'LuFlaskConical', topics: ['Lab 15 plan', 'PCA from eigenvalues and SVD', 'Reconstruction with k components', 'Does PCA help a model?', 'Side-by-side t-SNE and UMAP'] },
    {
      type: 'steps', title: 'Lab 15 plan: two hours',
      steps: [
        { icon: 'LuSigma', head: 'Part 1 · 25 min', text: 'PCA on digits three ways: eigh, SVD, sklearn. Check they agree.' },
        { icon: 'LuImage', head: 'Part 2 · 25 min', text: 'Reconstruct digits from 5, 10, 20 and 40 components; measure the error.' },
        { icon: 'LuGauge', head: 'Part 3 · 30 min', text: 'Logistic regression with and without PCA: accuracy and fit time.' },
        { icon: 'LuChartScatter', head: 'Part 4 · 40 min', text: 't-SNE and UMAP plots at two settings each; write what you see.' },
      ],
    },
    {
      type: 'code', title: 'Part 1: three routes to the same components', lang: 'python', file: 'lab15.ipynb',
      code: `import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA

X, y = load_digits(return_X_y=True)
Xc = X - X.mean(axis=0)

# route 1: eigenvectors of the covariance matrix
vals, vecs = np.linalg.eigh(np.cov(Xc, rowvar=False))
vals = vals[::-1]; vecs = vecs[:, ::-1]

# route 2: SVD of the centred data
U, S, Vt = np.linalg.svd(Xc, full_matrices=False)

# route 3: scikit-learn
pca = PCA().fit(X)

print(np.allclose(vals[:10], S[:10]**2 / (len(X) - 1)))   # True
print(np.allclose(vals[:10], pca.explained_variance_[:10]))
print(np.allclose(abs(vecs[:, 0]), abs(pca.components_[0])))`,
      codeW: 8.4,
      points: ['All three agree.', 'Compare with abs(): signs can flip.', 'np.allclose allows rounding error.'],
    },
    {
      type: 'code', title: 'Part 2: reconstruction from k components', lang: 'python', file: 'lab15.ipynb',
      code: `import matplotlib.pyplot as plt

ks = [5, 10, 20, 40]
fig, axes = plt.subplots(len(ks) + 1, 8, figsize=(8, 5))
for j in range(8):
    axes[0, j].imshow(X[j].reshape(8, 8), cmap="gray_r")

for i, k in enumerate(ks, start=1):
    p = PCA(n_components=k).fit(X)
    X_back = p.inverse_transform(p.transform(X))
    err = np.mean((X - X_back) ** 2)
    print(f"k={k:2d}  kept {p.explained_variance_ratio_.sum():.0%}"
          f"  mse {err:.2f}")
    for j in range(8):
        axes[i, j].imshow(X_back[j].reshape(8, 8), cmap="gray_r")

for ax in axes.ravel():
    ax.axis("off")
plt.show()`,
      codeW: 8.4,
      points: ['Row 0 is the original.', 'Error falls as k grows.', 'Ten components already look like digits.'],
    },
    {
      type: 'diagram', title: 'Part 2: what you should see',
      visual: { kind: 'chart', type: 'bar', title: 'Digits: reconstruction error by components kept (approximate)', xTitle: 'Components kept (of 64)', legend: false, data: [
        { name: 'Mean squared error per pixel', labels: ['5', '10', '20', '40'], values: [6.6, 3.8, 1.6, 0.2] },
      ] },
      side: { head: 'Reading it', items: ['5 components: blurry but readable.', '20 components: nearly identical.', 'Error = the variance you dropped.', 'Compression: 64 numbers → 20.'] },
    },
    {
      type: 'code', title: 'Part 3: does PCA help the model?', lang: 'python', file: 'lab15.ipynb',
      code: `import time
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

models = {
    "no PCA":   make_pipeline(StandardScaler(),
                    LogisticRegression(max_iter=3000)),
    "PCA 20":   make_pipeline(StandardScaler(), PCA(20),
                    LogisticRegression(max_iter=3000)),
    "PCA 0.95": make_pipeline(StandardScaler(), PCA(0.95),
                    LogisticRegression(max_iter=3000)),
}
for name, m in models.items():
    t = time.perf_counter()
    acc = cross_val_score(m, X, y, cv=5).mean()
    print(f"{name:9s} acc {acc:.3f}  "
          f"time {time.perf_counter() - t:.1f}s")`,
      points: ['Same CV folds for all three.', 'Report accuracy and time.', 'PCA may help speed more than accuracy.'],
    },
    {
      type: 'table', title: 'Part 3: typical results',
      head: ['Pipeline', 'Columns into the model', '5-fold accuracy', 'Fit time'],
      widths: [0.25, 0.27, 0.24, 0.24],
      rows: [
        ['No PCA', '64', '≈ 0.92', '1.0× (baseline)'],
        ['PCA, 20 components', '20', '≈ 0.91', '≈ 0.5×'],
        ['PCA, 95% variance', '≈ 40', '≈ 0.92', '≈ 0.8×'],
      ],
      note: 'Illustrative: your numbers will differ slightly. On data with many more features, the speed gain is much larger.',
    },
    {
      type: 'lab', title: 'Lab 15: dimensionality reduction', ref: 'Lab 15', time: '2 hours',
      goal: 'Compute PCA with eigenvalues, eigenvectors and SVD, measure what reconstruction loses, test PCA in a model pipeline, and compare t-SNE with UMAP.',
      steps: [
        'eigh, SVD and sklearn PCA agree on the digits.',
        'Reconstruct with 5, 10, 20, 40 components; plot error.',
        'CV accuracy and time with and without PCA.',
        't-SNE and UMAP at two settings each; three findings.',
      ],
      deliver: 'lab15.ipynb pushed to GitHub with the reconstruction grid, results table, four embedding plots and written findings; trainer sign-off.',
      visual: { kind: 'terminal', title: 'lab15.ipynb', lines: ['routes agree: True True True', 'k=10  kept 74%  mse 3.8', 'k=20  kept 89%  mse 1.6', 'no PCA    acc 0.921', 'PCA 0.95  acc 0.923'] },
    },
    {
      type: 'mistakes', title: 'Where Lab 15 goes wrong',
      items: [
        { bad: 'Comparing eigenvectors directly and getting False.', fix: 'Signs are arbitrary. Compare absolute values, or flip to a fixed sign.' },
        { bad: 'Scaling the pixels, then judging the reconstructed images.', fix: 'inverse_transform returns scaled values. Undo the scaler before plotting.' },
        { bad: 'Writing “UMAP found 10 classes”.', fix: 'It showed groups. Say which digits overlap and check them against labels.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Reconstruction error with k components equals roughly…', options: ['The variance kept', 'The variance dropped', 'The number of features', 'Zero always'], answer: 1, why: 'The left-out components’ eigenvalues.' },
      { q: 'Why run PCA to 50 dimensions before t-SNE?', options: ['t-SNE needs exactly 50 inputs', 'Faster and less noisy', 'It makes clusters bigger', 'It removes labels'], answer: 1, why: 'Drops noise dimensions and speeds up neighbour search.' },
    ] },
  ],
  recap: [
    'PCA rotates centred data onto axes of greatest variance: eigenvectors of the covariance matrix.',
    'Eigenvalues are the variance on each axis; choose k from cumulative explained variance or by cross-validation.',
    'SVD gives the same components without forming the covariance matrix; scikit-learn uses it.',
    't-SNE and UMAP keep local neighbours for 2-D plots; sizes, gaps and axes are not meaningful.',
    'Fit PCA inside the pipeline, scale mixed units first, and check plots at several settings.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Find the eigenvalues of [[4, 2], [2, 1]] by hand. What share does PC1 explain?', 'Print the top three loadings of PC1 for a dataset you know.'] },
    { level: 'Core', items: ['PCA on the breast-cancer dataset: how many components keep 95%?', 'Plot t-SNE of the same data at perplexity 10 and 40; what changes?'] },
    { level: 'Stretch', items: ['Use IncrementalPCA on data too big for memory, in batches.', 'Compare UMAP’s transform of new points with refitting on all data.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGroup', k: 'Next week', t: 'Unsupervised learning: k-means, hierarchical clustering, DBSCAN and anomaly detection with Isolation Forest; Lab 16.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'ST2 syllabus (lectures 25–50) complete; Lab 15 notebook pushed.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'You have 10,000 customers and no labels. How would you split them into groups, and how would you know the groups are good?' },
    ],
  },
};
