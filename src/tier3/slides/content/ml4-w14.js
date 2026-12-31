// Machine Learning, week 14: k-means, hierarchical clustering, DBSCAN, customer segmentation, Isolation Forest, Lab 16. Sessions 41–43.
module.exports = {
  weekTitle: 'Clustering and anomaly detection',
  outcomes: [
    { icon: 'LuGroup', t: 'Run k-means by hand and in scikit-learn, and explain why k-means++ starts better.' },
    { icon: 'LuChartLine', t: 'Choose k with the elbow method and the silhouette score.' },
    { icon: 'LuGitMerge', t: 'Build a hierarchical clustering, read a dendrogram and pick a linkage.' },
    { icon: 'LuChartScatter', t: 'Find clusters of any shape and flag noise with DBSCAN; segment customers with RFM features.' },
    { icon: 'LuShieldAlert', t: 'Detect anomalies with Isolation Forest and judge the results with very few labels.' },
  ],
  roadmap: [
    { icon: 'LuMinimize2', k: 'Week 13', t: 'Dimensionality reduction', s: 'PCA, SVD, t-SNE, UMAP; ST2 complete.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Clustering and anomalies', s: 'K-means, hierarchical, DBSCAN, Isolation Forest.' },
    { icon: 'LuScale', k: 'Week 15', t: 'Responsible ML and MLOps', s: 'Explainability, fairness; Lab 17; MLOps.' },
    { icon: 'LuFlaskConical', k: 'Lab 16', t: 'Clustering and anomalies', s: 'Elbow, silhouette, DBSCAN, Isolation Forest.' },
  ],
  body: [
    // ---------------- Session 41 ----------------
    { type: 'divider', n: 41, icon: 'LuGroup', topics: ['Unsupervised learning', 'K-means step by step', 'k-means++ initialisation', 'Elbow and silhouette', 'Hierarchical clustering and dendrograms'] },
    {
      type: 'keyidea', icon: 'LuGroup',
      statement: 'Clustering finds groups in data that has no labels: points in the same cluster are similar, points in different clusters are not. Nobody tells the model the right answer, so you must choose a sensible distance, scale the features, and judge the groups by whether they are compact, separated and useful.',
      sub: 'Answer to last week’s question: describe each customer with a few numbers, scale them, cluster them, then check the clusters with scores and with people who know the business.',
    },
    {
      type: 'steps', title: 'The k-means algorithm',
      steps: [
        { icon: 'LuCrosshair', head: 'Start', text: 'Choose k and place k centroids (k-means++ picks them spread out).' },
        { icon: 'LuMagnet', head: 'Assign', text: 'Give every point to its nearest centroid.' },
        { icon: 'LuMove', head: 'Update', text: 'Move each centroid to the mean of its points.' },
        { icon: 'LuRepeat', head: 'Repeat', text: 'Stop when no point changes cluster or centroids barely move.' },
      ],
    },
    {
      type: 'table', title: 'K-means by hand: six points, k = 2',
      head: ['Iteration', 'Centroids', 'Cluster 1', 'Cluster 2', 'New centroids'],
      widths: [0.14, 0.18, 0.2, 0.24, 0.24],
      rows: [
        ['1', '2, 4', '{2}', '{4, 5, 10, 11, 13}', '2, 8.6'],
        ['2', '2, 8.6', '{2, 4, 5}', '{10, 11, 13}', '3.67, 11.33'],
        ['3', '3.67, 11.33', '{2, 4, 5}', '{10, 11, 13}', 'no change: stop'],
      ],
      note: 'Data: 2, 4, 5, 10, 11, 13. In iteration 2, point 4 is 2 from centroid 2 but 4.6 from 8.6, so it moves to cluster 1. Inertia at the end: 4.67 + 4.67 = 9.33.',
    },
    {
      type: 'compare', title: 'Random start or k-means++?', vs: true,
      cols: [
        { head: 'Random initial centroids', icon: 'LuDices', tone: 'warn', items: ['Two centroids can start in one group', 'Converges to a poor local minimum', 'Results change from run to run', 'Needs many restarts'] },
        { head: 'k-means++', icon: 'LuSparkles', tone: 'good', items: ['First centroid at random', 'Next ones chosen far from those picked', 'Better and more stable results', 'scikit-learn’s default'] },
      ],
      verdict: 'Use k-means++ with n_init restarts and keep the run with the lowest inertia; scikit-learn does both for you.',
    },
    {
      type: 'code', title: 'K-means in scikit-learn', lang: 'python', file: 'kmeans_basic.py',
      code: `import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans

df = pd.read_csv("customers.csv")
X = df[["annual_spend", "visits_per_month", "avg_basket"]]
X_scaled = StandardScaler().fit_transform(X)   # distances need scale

km = KMeans(n_clusters=4, init="k-means++", n_init=10,
            random_state=42)
df["cluster"] = km.fit_predict(X_scaled)

print(km.inertia_)                  # within-cluster sum of squares
print(df["cluster"].value_counts()) # cluster sizes
print(df.groupby("cluster")[X.columns].mean().round(1))`,
      codeW: 8.4,
      points: ['Scale first: spend would dominate.', 'n_init=10 restarts, keep the best.', 'Profile clusters in original units.'],
    },
    {
      type: 'diagram', title: 'The elbow method',
      visual: { kind: 'chart', type: 'line', title: 'Inertia by number of clusters (illustrative)', xTitle: 'k', legend: false, data: [
        { name: 'Inertia', labels: ['1', '2', '3', '4', '5', '6', '7', '8'], values: [1000, 520, 260, 190, 160, 140, 125, 115] },
      ] },
      side: { head: 'Reading it', items: ['Inertia always falls as k grows.', 'Big drops up to k = 3.', 'After that, small gains: the elbow.', 'Often the elbow is not this clear.'] },
    },
    {
      type: 'keyidea', icon: 'LuRuler',
      statement: 'The silhouette score asks each point: how close am I to my own cluster (a), compared with the nearest other cluster (b)? s = (b − a) / max(a, b). Near +1 the point is well placed, near 0 it sits on a border, below 0 it is probably in the wrong cluster.',
      sub: 'Average s over all points for each k and pick the highest. Unlike inertia, it does not simply improve as k grows.',
    },
    {
      type: 'diagram', title: 'Silhouette score by k',
      visual: { kind: 'chart', type: 'bar', title: 'Mean silhouette score (illustrative)', xTitle: 'k', legend: false, data: [
        { name: 'Silhouette', labels: ['2', '3', '4', '5', '6'], values: [0.48, 0.56, 0.49, 0.41, 0.38] },
      ] },
      side: { head: 'Reading it', items: ['k = 3 scores highest: 0.56.', 'It agrees with the elbow.', 'Above 0.5: reasonable structure.', 'Below 0.25: weak or no clusters.'] },
    },
    {
      type: 'code', title: 'Choosing k with both methods', lang: 'python', file: 'choose_k.py',
      code: `from sklearn.metrics import silhouette_score
import matplotlib.pyplot as plt

ks, inertias, sils = range(2, 9), [], []
for k in ks:
    km = KMeans(n_clusters=k, n_init=10, random_state=42)
    labels = km.fit_predict(X_scaled)
    inertias.append(km.inertia_)
    sils.append(silhouette_score(X_scaled, labels))

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))
ax1.plot(ks, inertias, marker="o"); ax1.set_title("Elbow")
ax2.plot(ks, sils, marker="o");     ax2.set_title("Silhouette")
plt.show()

best_k = ks[sils.index(max(sils))]
print("best k by silhouette:", best_k)`,
      points: ['Silhouette needs k ≥ 2.', 'Plot both side by side.', 'Then check the clusters make sense.'],
    },
    {
      type: 'table', title: 'What k-means assumes',
      head: ['Assumption', 'When it breaks', 'What to do'],
      widths: [0.3, 0.36, 0.34],
      rows: [
        ['Round, similar-sized clusters', 'Long, curved or nested groups', 'DBSCAN or hierarchical'],
        ['Features on the same scale', 'Income in lakhs, age in years', 'StandardScaler first'],
        ['No extreme outliers', 'One huge customer drags a centroid', 'Remove or cap; or DBSCAN'],
        ['You know k', 'No idea how many groups', 'Elbow, silhouette, domain sense'],
        ['Numeric features', 'Categories such as city', 'One-hot (carefully) or k-prototypes'],
      ],
      note: 'K-means is fast: about O(n · k · iterations). It is a good first try, not always the final answer.',
    },
    {
      type: 'keyidea', icon: 'LuGitMerge',
      statement: 'Agglomerative hierarchical clustering starts with every point as its own cluster and repeatedly merges the two closest clusters until one remains. The full history of merges is drawn as a dendrogram; cutting it at a height gives any number of clusters, without fixing k in advance.',
      sub: 'Cost grows fast: about O(n²) memory, so it suits up to a few thousand points.',
    },
    {
      type: 'diagram', title: 'Reading a dendrogram',
      visual: { kind: 'tree', nodes: ['merge at 7', 'merge at 3', 'merge at 1.5', 'merge at 1', 'C', 'D', 'E', 'A', 'B'], hot: [0], soft: [3, 2] },
      side: { head: 'Five points, four merges', items: ['A and B merge first (distance 1).', 'Then D and E (1.5), then AB with C (3).', 'Last: ABC with DE at 7.', 'Cut between 3 and 7: two clusters.'] },
    },
    {
      type: 'table', title: 'Linkage: how far apart are two clusters?',
      head: ['Linkage', 'Distance between clusters', 'Tends to give'],
      widths: [0.18, 0.44, 0.38],
      rows: [
        ['Single', 'Closest pair of points', 'Long chains; finds odd shapes'],
        ['Complete', 'Farthest pair of points', 'Compact clusters of similar size'],
        ['Average', 'Mean of all pair distances', 'A balance of the two'],
        ['Ward', 'Increase in within-cluster variance', 'Round clusters, like k-means (default)'],
      ],
      note: 'A big jump in merge height on the dendrogram is a natural place to cut.',
    },
    {
      type: 'code', title: 'Hierarchical clustering in code', lang: 'python', file: 'hierarchical.py',
      code: `from scipy.cluster.hierarchy import linkage, dendrogram, fcluster
from sklearn.cluster import AgglomerativeClustering

# full merge history (fine for a few thousand rows)
Z = linkage(X_scaled, method="ward")
dendrogram(Z, truncate_mode="lastp", p=20)   # show last 20 merges
plt.ylabel("merge distance"); plt.show()

# cut the tree: by number of clusters, or by height
labels_k = fcluster(Z, t=3, criterion="maxclust")
labels_h = fcluster(Z, t=12.0, criterion="distance")

# scikit-learn version, same idea
agg = AgglomerativeClustering(n_clusters=3, linkage="ward")
df["h_cluster"] = agg.fit_predict(X_scaled)
print(pd.crosstab(df["cluster"], df["h_cluster"]))`,
      codeW: 8.4,
      points: ['truncate_mode keeps the plot readable.', 'Cut by k or by height.', 'Crosstab compares with k-means.'],
    },
    {
      type: 'mistakes', title: 'Clustering mistakes',
      items: [
        { bad: 'Clustering raw features with very different units.', fix: 'The biggest-unit feature decides everything. Scale first.' },
        { bad: 'Picking k = 8 because inertia is lowest there.', fix: 'Inertia always falls with k. Use the elbow, silhouette and sense.' },
        { bad: 'Reporting cluster numbers as if they mean something.', fix: 'Labels 0, 1, 2 are arbitrary. Describe each cluster by its profile.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In k-means, what happens in the update step?', options: ['Points move to new clusters', 'Each centroid moves to the mean of its points', 'k increases by one', 'Outliers are removed'], answer: 1, why: 'Assign, then update: centroids become cluster means.' },
      { q: 'A point has a = 2 and b = 8. Its silhouette?', options: ['0.25', '0.75', '−0.75', '6'], answer: 1, why: '(8 − 2) / 8 = 0.75: well placed.' },
    ] },

    // ---------------- Session 42 ----------------
    { type: 'divider', n: 42, icon: 'LuChartScatter', topics: ['DBSCAN: eps and min_samples', 'Core, border and noise points', 'Customer segmentation with RFM', 'Isolation Forest', 'Fraud and fault use cases'] },
    {
      type: 'keyidea', icon: 'LuChartScatter',
      statement: 'DBSCAN groups points that sit in dense regions and calls isolated points noise. Two settings drive it: eps, the radius of a neighbourhood, and min_samples, how many points must be inside it. Clusters can be any shape, and you never choose k.',
      sub: 'Density-Based Spatial Clustering of Applications with Noise: the “noise” label is a built-in outlier detector.',
    },
    {
      type: 'diagram', title: 'Core, border and noise points',
      visual: { kind: 'grid', rows: [['C', 'C', 'B', '', ''], ['C', 'C', 'C', '', 'N'], ['B', 'C', '', '', ''], ['', '', '', 'C', 'C'], ['N', '', 'B', 'C', 'C']], hot: [[0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [2, 1], [3, 3], [3, 4], [4, 3], [4, 4]], caption: 'C core · B border · N noise (min_samples = 4)' },
      side: { head: 'Two clusters, two outliers', items: ['Core: ≥ 4 points within eps.', 'Border: near a core point only.', 'Noise: near no core point.', 'Top-left and bottom-right clusters.'] },
    },
    {
      type: 'table', title: 'The three kinds of point',
      head: ['Type', 'Rule', 'Label in scikit-learn'],
      widths: [0.16, 0.5, 0.34],
      rows: [
        ['Core', 'At least min_samples points (itself included) within eps', 'Cluster number 0, 1, 2…'],
        ['Border', 'Fewer than min_samples, but within eps of a core point', 'Same cluster as that core'],
        ['Noise', 'Not within eps of any core point', '−1'],
      ],
      note: 'Clusters grow by chaining core points that are within eps of each other, so long and curved shapes are found.',
    },
    {
      type: 'diagram', title: 'Choosing eps with a k-distance plot',
      visual: { kind: 'chart', type: 'line', title: 'Distance to 4th nearest neighbour, sorted (illustrative)', xTitle: 'Points sorted by distance', legend: false, data: [
        { name: '4-NN distance', labels: ['0', '200', '400', '600', '800', '900', '950', '990'], values: [0.1, 0.15, 0.2, 0.25, 0.32, 0.45, 0.9, 1.8] },
      ] },
      side: { head: 'Reading it', items: ['Most points have close neighbours.', 'The curve bends sharply near 0.4.', 'Set eps at the bend: 0.4.', 'Points past it will be noise.'] },
    },
    {
      type: 'code', title: 'DBSCAN in scikit-learn', lang: 'python', file: 'dbscan.py',
      code: `import numpy as np
from sklearn.neighbors import NearestNeighbors
from sklearn.cluster import DBSCAN

# 1. k-distance plot to choose eps (k = min_samples)
nn = NearestNeighbors(n_neighbors=4).fit(X_scaled)
dist, _ = nn.kneighbors(X_scaled)
plt.plot(np.sort(dist[:, -1])); plt.ylabel("4-NN distance")
plt.show()

# 2. fit with eps at the bend
db = DBSCAN(eps=0.4, min_samples=4)
labels = db.fit_predict(X_scaled)

n_clusters = len(set(labels)) - (1 if -1 in labels else 0)
n_noise = int((labels == -1).sum())
print(f"{n_clusters} clusters, {n_noise} noise points")

# silhouette on clustered points only
mask = labels != -1
print(silhouette_score(X_scaled[mask], labels[mask]))`,
      codeW: 8.4,
      points: ['min_samples ≈ 2 × features is a start.', '−1 marks noise.', 'Leave noise out of silhouette.'],
    },
    {
      type: 'compare', title: 'K-means or DBSCAN?', vs: true,
      cols: [
        { head: 'K-means', icon: 'LuCircleDot', tone: 'acc', items: ['You choose k', 'Round, similar-sized clusters', 'Every point gets a cluster', 'Fast on millions of rows'] },
        { head: 'DBSCAN', icon: 'LuChartScatter', tone: 'good', items: ['You choose eps and min_samples', 'Any shape, any number of clusters', 'Outliers labelled −1', 'Struggles when densities differ a lot'] },
      ],
      verdict: 'Shapes are round and k is roughly known: k-means. Odd shapes or outliers matter: DBSCAN (or HDBSCAN for mixed densities).',
    },
    {
      type: 'keyidea', icon: 'LuShoppingCart',
      statement: 'Customer segmentation turns each customer into a few behaviour numbers and clusters them, so marketing can treat groups differently. A classic set is RFM: Recency (days since last order), Frequency (orders in a year) and Monetary value (total spend).',
      sub: 'Spend is heavily skewed: a log transform before scaling stops a few big buyers from forming their own clusters.',
    },
    {
      type: 'code', title: 'RFM features and segments', lang: 'python', file: 'segmentation.py',
      code: `orders = pd.read_csv("orders.csv", parse_dates=["order_date"])
today = orders["order_date"].max() + pd.Timedelta(days=1)

rfm = orders.groupby("customer_id").agg(
    recency=("order_date", lambda d: (today - d.max()).days),
    frequency=("order_id", "nunique"),
    monetary=("amount", "sum"),
)
X = np.log1p(rfm)                         # tame the skew
X = StandardScaler().fit_transform(X)

rfm["segment"] = KMeans(n_clusters=4, n_init=10,
                        random_state=42).fit_predict(X)
profile = rfm.groupby("segment").agg(
    customers=("recency", "size"),
    recency=("recency", "median"),
    frequency=("frequency", "median"),
    monetary=("monetary", "median"))
print(profile.sort_values("monetary", ascending=False))`,
      codeW: 8.4,
      points: ['One row per customer.', 'log1p, then scale.', 'Medians describe each segment.'],
    },
    {
      type: 'table', title: 'Turning clusters into segments people can use',
      head: ['Segment', 'Customers', 'Recency', 'Orders / yr', 'Spend (₹)', 'Action'],
      widths: [0.16, 0.13, 0.13, 0.14, 0.14, 0.3],
      rows: [
        ['Champions', '1,200', '6 days', '24', '48,000', 'Early access, referral rewards'],
        ['Loyal', '3,100', '21 days', '11', '15,500', 'Bundles and loyalty points'],
        ['At risk', '2,400', '95 days', '7', '9,800', 'Win-back offer now'],
        ['Lost', '3,300', '240 days', '2', '1,900', 'Low-cost reminder, then stop'],
      ],
      note: 'Illustrative numbers. The names come from people reading the profiles, not from the algorithm.',
    },
    {
      type: 'keyidea', icon: 'LuShieldAlert',
      statement: 'An anomaly is a point that does not fit the pattern: a fraudulent payment, a failing machine, an intrusion. Isolation Forest builds many random trees that split the data with random cuts. Anomalies are few and different, so they get isolated in very few cuts; normal points need many.',
      sub: 'Short average path length across the trees = high anomaly score. No labels are needed to train it.',
    },
    {
      type: 'diagram', title: 'Why anomalies are isolated quickly',
      visual: { kind: 'chart', type: 'bar', title: 'Average random cuts needed to isolate a point (illustrative)', legend: false, data: [
        { name: 'Cuts', labels: ['Normal payment', 'Normal payment', 'Unusual amount', '3 a.m., new device'], values: [11.8, 12.4, 5.1, 3.2] },
      ] },
      side: { head: 'Reading it', items: ['Dense, normal points: ~12 cuts.', 'Odd points: 3–5 cuts.', 'Fewer cuts = more anomalous.', 'Averaged over 100+ trees.'] },
    },
    {
      type: 'code', title: 'Isolation Forest on transactions', lang: 'python', file: 'isolation_forest.py',
      code: `from sklearn.ensemble import IsolationForest

tx = pd.read_csv("transactions.csv")
features = ["amount", "hour", "merchant_risk", "km_from_home",
            "tx_last_24h", "new_device"]
X = tx[features]

iso = IsolationForest(n_estimators=200, contamination=0.01,
                      random_state=42)
iso.fit(X)                                 # no labels needed

tx["score"] = -iso.score_samples(X)        # higher = more unusual
tx["flag"] = iso.predict(X) == -1          # top 1% flagged

review = tx.sort_values("score", ascending=False).head(50)
print(review[features + ["score"]])

# if a few confirmed frauds exist, check the top of the list
top = tx.nlargest(100, "score")
print("precision@100:", top["is_fraud"].mean())`,
      codeW: 8.4,
      points: ['Trees split at random: no scaling needed.', 'contamination = expected share.', 'Rank, then send the top for review.'],
    },
    {
      type: 'table', title: 'Where anomaly detection is used',
      head: ['Domain', 'Normal looks like', 'Anomaly might be', 'Useful features'],
      widths: [0.16, 0.26, 0.28, 0.3],
      rows: [
        ['Card payments', 'Usual amounts, places, times', 'Large spend abroad at 3 a.m.', 'Amount, distance, hour, device'],
        ['UPI / wallets', 'A few transfers a day', '40 small transfers in 10 min', 'Count per window, new payees'],
        ['Factory sensors', 'Stable vibration and heat', 'A bearing starting to fail', 'Rolling mean, variance, trend'],
        ['Server logs', 'Steady logins and traffic', 'Burst of failed logins', 'Rate, error share, new IPs'],
      ],
      note: 'Features that capture behaviour over time (counts in the last hour, change from a user’s own average) matter more than the algorithm.',
    },
    {
      type: 'table', title: 'Judging anomalies with very few labels',
      head: ['Method', 'What it tells you'],
      widths: [0.32, 0.68],
      rows: [
        ['Precision@k on known cases', 'Of the top 100 flagged, how many were confirmed fraud?'],
        ['Recall on a labelled sample', 'Of 40 known frauds, how many are in the top 1%?'],
        ['Analyst review', 'Fraud team checks the top 50 each day; their verdicts become labels'],
        ['Stability', 'Do the same cases stay on top when you retrain or change the seed?'],
      ],
      note: 'Accuracy is useless here: flagging nothing is 99% “accurate” when 1% are anomalies.',
    },
    {
      type: 'mistakes', title: 'DBSCAN and anomaly mistakes',
      items: [
        { bad: 'Guessing eps = 0.5 without a k-distance plot.', fix: 'Everything becomes one cluster or all noise. Read eps off the bend.' },
        { bad: 'Setting contamination to 0.1 “to be safe”.', fix: 'Ten percent get flagged and reviewers drown. Match the expected rate.' },
        { bad: 'Judging an anomaly model by accuracy.', fix: 'Use precision@k and recall on known cases, with analyst feedback.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'DBSCAN labels a point −1. What does that mean?', options: ['First cluster', 'Noise / outlier', 'A core point', 'Not scaled'], answer: 1, why: 'Not within eps of any core point.' },
      { q: 'Why does Isolation Forest give anomalies short paths?', options: ['They are labelled', 'Few and different points are separated by fewer random cuts', 'They have large values', 'Trees are shallow'], answer: 1, why: 'Dense normal regions need many cuts to separate one point.' },
    ] },

    // ---------------- Session 43 ----------------
    { type: 'divider', n: 43, icon: 'LuFlaskConical', topics: ['Lab 16 plan', 'Part 1: k-means, elbow, silhouette', 'Part 2: hierarchical', 'Part 3: DBSCAN', 'Part 4: Isolation Forest'] },
    {
      type: 'steps', title: 'Lab 16: four parts in two hours',
      steps: [
        { icon: 'LuGroup', head: 'Part 1 (30 min)', text: 'Scale customer data; k-means for k = 2–8; elbow and silhouette; profile.' },
        { icon: 'LuGitMerge', head: 'Part 2 (25 min)', text: 'Ward linkage, dendrogram, cut at k; compare with k-means.' },
        { icon: 'LuChartScatter', head: 'Part 3 (25 min)', text: 'k-distance plot, DBSCAN, count clusters and noise.' },
        { icon: 'LuShieldAlert', head: 'Part 4 (40 min)', text: 'Isolation Forest on transactions; precision@100; write-up.' },
      ],
    },
    {
      type: 'code', title: 'Part 1: choose k and profile the clusters', lang: 'python', file: 'lab16.ipynb',
      code: `df = pd.read_csv("mall_customers.csv")
cols = ["age", "annual_income_k", "spending_score"]
X = StandardScaler().fit_transform(df[cols])

rows = []
for k in range(2, 9):
    km = KMeans(n_clusters=k, n_init=10, random_state=42).fit(X)
    rows.append({"k": k, "inertia": km.inertia_,
                 "silhouette": silhouette_score(X, km.labels_)})
scores = pd.DataFrame(rows)
print(scores.round(3))

k_best = int(scores.loc[scores["silhouette"].idxmax(), "k"])
km = KMeans(n_clusters=k_best, n_init=10, random_state=42)
df["km"] = km.fit_predict(X)
print(df.groupby("km")[cols].mean().round(1))`,
      points: ['One table holds both scores.', 'Pick k, then refit once.', 'Profile in original units.'],
    },
    {
      type: 'code', title: 'Part 2: hierarchical vs k-means', lang: 'python', file: 'lab16.ipynb',
      code: `from sklearn.metrics import adjusted_rand_score

Z = linkage(X, method="ward")
dendrogram(Z, truncate_mode="lastp", p=25)
plt.axhline(y=8, linestyle="--")       # where you would cut
plt.title("Ward dendrogram"); plt.show()

df["hc"] = fcluster(Z, t=k_best, criterion="maxclust")

# do the two methods agree? 1 = identical, 0 = chance
print("ARI:", adjusted_rand_score(df["km"], df["hc"]))
print(pd.crosstab(df["km"], df["hc"]))

# try the other linkages too
for method in ["single", "complete", "average"]:
    Zm = linkage(X, method)
    lab = fcluster(Zm, t=k_best, criterion="maxclust")
    print(method, round(silhouette_score(X, lab), 3))`,
      codeW: 8.4,
      points: ['ARI ignores label numbering.', 'Crosstab shows who moved.', 'Single linkage often chains.'],
    },
    {
      type: 'code', title: 'Part 3: DBSCAN and its noise points', lang: 'python', file: 'lab16.ipynb',
      code: `dist, _ = NearestNeighbors(n_neighbors=6).fit(X).kneighbors(X)
plt.plot(np.sort(dist[:, -1])); plt.title("6-NN distance")
plt.show()

for eps in [0.3, 0.4, 0.5, 0.6]:
    lab = DBSCAN(eps=eps, min_samples=6).fit_predict(X)
    n_cl = len(set(lab)) - (1 if -1 in lab else 0)
    print(f"eps={eps}: {n_cl} clusters, {(lab == -1).sum()} noise")

df["db"] = DBSCAN(eps=0.5, min_samples=6).fit_predict(X)

# who are the noise points?
print(df.loc[df["db"] == -1, cols].describe().round(1))`,
      codeW: 8.4,
      points: ['Try a few eps values around the bend.', 'Too small: all noise; too big: one blob.', 'Describe the noise points.'],
    },
    {
      type: 'code', title: 'Part 4: Isolation Forest on transactions', lang: 'python', file: 'lab16.ipynb',
      code: `tx = pd.read_csv("transactions_lab16.csv")   # is_fraud kept aside
feats = [c for c in tx.columns if c not in ("tx_id", "is_fraud")]

results = []
for c in [0.005, 0.01, 0.02]:
    iso = IsolationForest(n_estimators=200, contamination=c,
                          random_state=42).fit(tx[feats])
    tx["score"] = -iso.score_samples(tx[feats])
    flagged = iso.predict(tx[feats]) == -1
    top = tx.nlargest(100, "score")
    results.append({"contamination": c,
                    "flagged": int(flagged.sum()),
                    "precision@100": top["is_fraud"].mean(),
                    "recall": tx.loc[flagged, "is_fraud"].sum()
                              / tx["is_fraud"].sum()})
print(pd.DataFrame(results).round(3))`,
      codeW: 8.4,
      points: ['Labels are used only to evaluate.', 'Score order does not depend on c.', 'c changes how many are flagged.'],
    },
    {
      type: 'diagram', title: 'What good Lab 16 output looks like',
      visual: { kind: 'terminal', title: 'lab16.ipynb', lines: ['best k (silhouette): 5  s=0.42', 'ARI k-means vs ward: 0.81', 'eps=0.5: 4 clusters, 12 noise', 'c=0.01 flagged 100', 'precision@100 0.37  recall 0.62'] },
      side: { head: 'Illustrative values', items: ['Yours will differ: explain them.', 'Silhouette 0.4–0.5 is fair.', 'ARI near 1: methods agree.', 'Precision@100 far above the base rate.'] },
    },
    {
      type: 'table', title: 'Write-up questions for Lab 16',
      head: ['Part', 'Answer in two or three sentences'],
      widths: [0.16, 0.84],
      rows: [
        ['1', 'Which k did you choose, and did the elbow and silhouette agree? Name each cluster from its profile.'],
        ['2', 'How similar were Ward and k-means (ARI)? Which linkage was worst, and why?'],
        ['3', 'How many noise points did DBSCAN find, and what do they have in common?'],
        ['4', 'Which contamination would you deploy if reviewers can check 100 cases a day? Why?'],
      ],
      note: 'Plots without a sentence of interpretation earn half marks.',
    },
    {
      type: 'lab', title: 'Lab 16: clustering and anomaly detection', ref: 'Lab 16', time: '2 hours',
      goal: 'Segment customers with k-means and hierarchical clustering, find dense groups and outliers with DBSCAN, and rank suspicious transactions with Isolation Forest.',
      steps: [
        'k-means for k = 2–8; elbow, silhouette, profiles.',
        'Ward dendrogram; ARI against k-means.',
        'k-distance plot; DBSCAN; describe the noise.',
        'Isolation Forest; precision@100 at three settings.',
      ],
      deliver: 'lab16.ipynb pushed to GitHub with all plots, the results tables and written answers to the four questions; trainer sign-off.',
      visual: { kind: 'chart', type: 'bar', title: 'Recall of known frauds by contamination (illustrative)', legend: false, data: [
        { name: 'recall', labels: ['0.005', '0.01', '0.02'], values: [0.35, 0.62, 0.81] },
      ] },
    },
    {
      type: 'mistakes', title: 'Where Lab 16 goes wrong',
      items: [
        { bad: 'Using is_fraud as a feature in Isolation Forest.', fix: 'That is leakage. Keep the label aside and use it only to evaluate.' },
        { bad: 'Comparing k-means and Ward by matching label numbers.', fix: 'Numbers are arbitrary. Use the ARI or a crosstab.' },
        { bad: 'Running the dendrogram on 50,000 rows.', fix: 'Memory blows up. Sample 2,000 rows or use truncate_mode.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Precision@100 stays the same when contamination changes. Why?', options: ['A bug', 'The score order does not depend on contamination', 'The data is too small', 'Trees are random'], answer: 1, why: 'contamination only moves the flag threshold, not the ranking.' },
      { q: 'ARI between two clusterings is 0.02. What does it suggest?', options: ['They agree closely', 'They agree no more than chance', 'Both found 2 clusters', 'The data was not scaled'], answer: 1, why: 'ARI near 0 means chance-level agreement.' },
    ] },
  ],
  recap: [
    'K-means assigns points to the nearest centroid and moves centroids to the mean; k-means++ and restarts avoid bad starts.',
    'Choose k with the elbow and silhouette, then check that the profiles make business sense.',
    'Hierarchical clustering merges closest clusters; cut the dendrogram at a big jump; Ward gives round clusters.',
    'DBSCAN finds dense clusters of any shape and marks noise as −1; choose eps from a k-distance plot.',
    'Isolation Forest scores anomalies by short isolation paths; judge it with precision@k and recall, not accuracy.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Run k-means by hand on 1, 2, 9, 10, 11 with k = 2 from centroids 1 and 2.', 'Compute the silhouette of a point with a = 3 and b = 4.'] },
    { level: 'Core', items: ['Cluster make_moons data with k-means and DBSCAN; plot and explain the difference.', 'Build RFM segments on an online retail dataset and name them.'] },
    { level: 'Stretch', items: ['Try HDBSCAN on data with clusters of different densities.', 'Compare Isolation Forest with Local Outlier Factor on the Lab 16 transactions.'] },
  ],
  next: {
    cards: [
      { icon: 'LuScale', k: 'Next week', t: 'Explainable and responsible ML: SHAP, fairness and bias; Lab 17; an introduction to MLOps.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 16 notebook pushed with all four parts and written answers.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'A loan model rejects an applicant. What would they deserve to be told, and how would you find out why?' },
    ],
  },
};
