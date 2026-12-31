// Advanced Data Structures, week 7: Lazy propagation, Fenwick, sparse table, binary lifting. Sessions 13–14.
module.exports = {
  weekTitle: 'Fenwick trees and binary lifting',
  outcomes: [
    { icon: 'LuHourglass', t: 'Add lazy propagation to a segment tree so range updates run in O(log n).' },
    { icon: 'LuBinary', t: 'Build a Fenwick tree for prefix sums and point updates using i & -i.' },
    { icon: 'LuArrowDownUp', t: 'Count inversions in O(n log n) with a Fenwick tree and coordinate compression.' },
    { icon: 'LuTable', t: 'Answer static range-minimum queries in O(1) with a sparse table.' },
    { icon: 'LuGitFork', t: 'Find the k-th ancestor and the lowest common ancestor with binary lifting.' },
  ],
  roadmap: [
    { icon: 'LuNetwork', k: 'Week 6', t: 'Tries and segment trees', s: 'Prefix trees, range sum, range min, point update.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Fenwick trees and binary lifting', s: 'Lazy tags, BIT, sparse table, LCA.' },
    { icon: 'LuWorkflow', k: 'Week 8', t: 'Tree DP and graph modelling', s: 'House Robber III, diameter, re-rooting, state graphs.' },
    { icon: 'LuFlaskConical', k: 'Lab 7', t: 'Full segment tree', s: 'Range sum, range min, point updates and lazy propagation.' },
  ],
  body: [
    // ---------------- Session 13 ----------------
    { type: 'divider', n: 13, icon: 'LuHourglass', topics: ['Why range updates are slow', 'Lazy tags: update now, push later', 'Fenwick tree and i & -i', 'Inversions with a Fenwick tree'] },
    {
      type: 'keyidea', icon: 'LuHourglass',
      statement: 'Adding x to every element of a range touches up to n leaves. Lazy propagation stops at the covering nodes, writes “children still owe x” on them, and pays that debt only when a later query or update walks through.',
      sub: 'Both range update and range query become O(log n). The tag is pushed down one level at a time, never all at once.',
    },
    {
      type: 'diagram', title: 'Add +3 to [0, 3]: one node, one tag',
      visual: { kind: 'tree', nodes: ['0–7: 51', '0–3: 34 (+3)', '4–7: 17', '0–1', '2–3', '4–5', '6–7', 5, 8, 6, 3, 2, 7, 2, 6], hot: [1], soft: [3, 4, 7, 8, 9, 10] },
      side: { head: 'What changed', items: ['[0–3] already holds its new sum: 22 + 4 × 3 = 34.', 'Its tag (+3) says the grey nodes below are stale.', 'The root is recomputed: 34 + 17 = 51.', 'Grey nodes are fixed only when someone visits them.'] },
    },
    {
      type: 'code', title: 'Lazy range add: apply, push, add', lang: 'cpp', file: 'lazy_segtree.cpp',
      code: `vector<long long> t, lz;            // both sized 4 * n

void apply(int v, int l, int r, long long x) {
    t[v] += x * (r - l + 1);        // every element gains x
    lz[v] += x;                     // children still owe x
}
void push(int v, int l, int r) {
    if (lz[v] == 0) return;
    int m = (l + r) / 2;
    apply(2*v, l, m, lz[v]);
    apply(2*v+1, m+1, r, lz[v]);
    lz[v] = 0;
}
void add(int v, int l, int r, int ql, int qr, long long x) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(v, l, r, x); return; }
    push(v, l, r);
    int m = (l + r) / 2;
    add(2*v, l, m, ql, qr, x); add(2*v+1, m+1, r, ql, qr, x);
    t[v] = t[2*v] + t[2*v+1];
}`,
      codeW: 8.4,
      points: ['apply() updates a node’s sum and records the debt.', 'push() hands the debt to both children.', 'Always push before recursing into children.'],
    },
    {
      type: 'code', title: 'Range sum with pending tags', lang: 'cpp', file: 'lazy_segtree.cpp',
      code: `long long sum(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return t[v];   // already correct
    push(v, l, r);                         // settle debts first
    int m = (l + r) / 2;
    return sum(2*v, l, m, ql, qr)
         + sum(2*v+1, m+1, r, ql, qr);
}

// usage, n = 8, nodes start at 1
add(1, 0, n - 1, 0, 3, 3);      // a[0..3] += 3
add(1, 0, n - 1, 2, 6, -1);     // a[2..6] -= 1
cout << sum(1, 0, n - 1, 1, 4); // uses both updates`,
      points: ['A fully covered node is correct even with a tag.', 'Only partly covered nodes push.', 'Each call still visits O(log n) nodes.'],
    },
    {
      type: 'mistakes', title: 'Lazy propagation bugs',
      items: [
        { bad: 'Adding x to t[v] instead of x × (segment length).', fix: 'A sum node covers r − l + 1 elements, so it gains x × (r − l + 1).' },
        { bad: 'Recursing into children without push().', fix: 'The children are stale. Push before every split, in updates and queries.' },
        { bad: 'Using “assign” tags with the add code.', fix: 'Assignment overwrites, so a new assign tag replaces the old one instead of adding to it.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A node covers [4, 7] and receives a lazy +2. How much does its sum grow?', options: ['2', '4', '8', '16'], answer: 2, why: 'Four elements each gain 2.' },
      { q: 'When must push() run?', options: ['Only in queries', 'Before visiting a node’s children', 'After every update at the root', 'Never for sums'], answer: 1, why: 'Children must be brought up to date before you read or change them.' },
    ] },
    {
      type: 'cards', title: 'Fenwick tree: a lighter alternative',
      cards: [
        { icon: 'LuBinary', head: 'One array', text: 'n + 1 numbers, 1-indexed. No tree nodes, no 4n memory.' },
        { icon: 'LuPlus', head: 'Prefix sums', text: 'prefix(i) and add(i, x) in O(log n), each a short loop.', tone: 'sky' },
        { icon: 'LuSparkles', head: 'The trick', text: 'i & -i is the lowest set bit of i. It decides which range f[i] covers.', tone: 'good' },
        { icon: 'LuTriangleAlert', head: 'The limit', text: 'Needs an invertible operation (sum, XOR). No range minimum.', tone: 'warn' },
      ],
    },
    {
      type: 'table', title: 'What each f[i] covers',
      head: ['i', 'Binary', 'i & -i', 'f[i] holds the sum of', 'prefix(7) visits'],
      widths: [0.1, 0.18, 0.14, 0.32, 0.26],
      rows: [
        ['1', '0001', '1', 'a[1]', ''],
        ['2', '0010', '2', 'a[1..2]', ''],
        ['3', '0011', '1', 'a[3]', ''],
        ['4', '0100', '4', 'a[1..4]', '3rd: 4 → 0, stop'],
        ['5', '0101', '1', 'a[5]', ''],
        ['6', '0110', '2', 'a[5..6]', '2nd: 6 → 4'],
        ['7', '0111', '1', 'a[7]', '1st: 7 → 6'],
        ['8', '1000', '8', 'a[1..8]', ''],
      ],
      note: 'prefix(7) = f[7] + f[6] + f[4]: strip the lowest bit each step. add(3, x) climbs 3 → 4 → 8: add the lowest bit each step.',
    },
    {
      type: 'code', title: 'A Fenwick tree in twelve lines', lang: 'cpp', file: 'fenwick.cpp',
      code: `struct Fenwick {
    int n; vector<long long> f;      // 1-indexed
    Fenwick(int n) : n(n), f(n + 1, 0) {}

    void add(int i, long long x) {   // a[i] += x
        for (; i <= n; i += i & -i) f[i] += x;
    }
    long long prefix(int i) {        // a[1] + ... + a[i]
        long long s = 0;
        for (; i > 0; i -= i & -i) s += f[i];
        return s;
    }
    long long range(int l, int r) {  // a[l] + ... + a[r]
        return prefix(r) - prefix(l - 1);
    }
};`,
      points: ['Both loops run at most log₂ n times.', 'Index 0 is unused: i & -i of 0 is 0, an endless loop.', 'Build in O(n log n) by calling add for each element.'],
    },
    {
      type: 'diagram', title: 'Counting inversions, left to right',
      visual: { kind: 'array', rows: [
        { label: 'a[j]', values: [3, 1, 2, 5, 4], hot: [2], pointers: [{ i: 2, t: 'j = 2' }] },
        { label: 'earlier ≤ a[j]', values: [0, 0, 1, 3, 3], hot: [2] },
        { label: 'j − that', values: [0, 1, 1, 0, 1], hot: [1, 2, 4] },
      ], caption: 'At j = 2: two earlier values, one of them (1) is ≤ 2, so one is greater. Last row sums to 3.' },
      side: { head: 'The idea', items: ['Inversion: i < j and a[i] > a[j].', 'For each j, count earlier values greater than a[j].', 'That is j − (earlier values ≤ a[j]) = j − prefix(rank).', 'Total here: (3,1), (3,2), (5,4) = 3.'] },
    },
    {
      type: 'code', title: 'Inversions in O(n log n)', lang: 'cpp', file: 'inversions.cpp',
      code: `long long inversions(const vector<int>& a) {
    vector<int> s = a;                       // compress values
    sort(s.begin(), s.end());
    s.erase(unique(s.begin(), s.end()), s.end());

    Fenwick fw(s.size());
    long long inv = 0;
    for (int j = 0; j < (int)a.size(); j++) {
        int r = lower_bound(s.begin(), s.end(), a[j])
                - s.begin() + 1;             // rank, 1-based
        inv += j - fw.prefix(r);             // earlier and bigger
        fw.add(r, 1);
    }
    return inv;
}
// {3, 1, 2, 5, 4} -> 3`,
      points: ['Compression maps values up to 10⁹ onto ranks 1..n.', 'The Fenwick tree counts how many of each rank you have seen.', 'Lab 8 next week reuses this for LeetCode 315.'],
    },
    {
      type: 'table', title: 'Fenwick tree or segment tree?',
      head: ['', 'Fenwick tree', 'Segment tree'],
      widths: [0.3, 0.35, 0.35],
      rows: [
        ['Memory', 'n + 1', 'About 4n'],
        ['Code', 'About 12 lines', '40+ lines with lazy tags'],
        ['Prefix or range sum', 'O(log n)', 'O(log n)'],
        ['Range min or max', 'No (not invertible)', 'Yes'],
        ['Range update', 'Range add with two trees', 'Any operation with lazy tags'],
        ['Constant factor', 'Very small', 'Larger (recursion)'],
      ],
      note: 'Rule of thumb: sums and counts → Fenwick. Min, max, assign or anything unusual → segment tree.',
    },
    { type: 'quiz', questions: [
      { q: 'What is 12 & -12?', options: ['1', '2', '4', '12'], answer: 2, why: '12 is 1100 in binary; its lowest set bit is 0100 = 4.' },
      { q: 'Why can a Fenwick tree not answer range minimum queries?', options: ['It uses too much memory', 'min cannot be undone, so prefix(r) − prefix(l−1) has no meaning', 'It is 1-indexed', 'It only works on sorted data'], answer: 1, why: 'A range answer comes from subtracting prefixes, which needs an inverse.' },
    ] },

    // ---------------- Session 14 ----------------
    { type: 'divider', n: 14, icon: 'LuGitFork', topics: ['Sparse table for static ranges', 'O(1) range minimum', 'Binary lifting: k-th ancestor', 'Lowest common ancestor'] },
    {
      type: 'table', title: 'Range query structures side by side',
      head: ['Structure', 'Build', 'Query', 'Update', 'Works for'],
      widths: [0.24, 0.16, 0.16, 0.16, 0.28],
      rows: [
        ['Prefix sums', 'O(n)', 'O(1)', 'O(n)', 'Sum, static'],
        ['Sparse table', 'O(n log n)', 'O(1)', 'Not supported', 'Min, max, gcd, static'],
        ['Fenwick tree', 'O(n log n)', 'O(log n)', 'O(log n)', 'Sum, XOR, counts'],
        ['Segment tree', 'O(n)', 'O(log n)', 'O(log n)', 'Any associative operation'],
        ['Lazy segment tree', 'O(n)', 'O(log n)', 'O(log n) range', 'Range add or assign'],
      ],
      note: 'Static data with many min queries? Sparse table. Updates? Fenwick or segment tree.',
    },
    {
      type: 'diagram', title: 'Sparse table: two overlapping windows',
      visual: { kind: 'array', rows: [
        { label: 'a', values: [5, 2, 8, 6, 9, 3, 7, 4], hot: [1], window: [0, 3], pointers: [{ i: 0, t: 'l' }] },
        { label: 'a', values: [5, 2, 8, 6, 9, 3, 7, 4], hot: [5], window: [2, 5], pointers: [{ i: 5, t: 'r' }] },
      ], caption: 'min(a[0..5]): length 6, k = 2. min(st[2][0] = 2, st[2][2] = 3) = 2.' },
      side: { head: 'Why overlap is fine', items: ['st[k][i] = min of the 2ᵏ values from i.', 'Any range is covered by two windows of length 2ᵏ.', 'Counting a value twice does not change a min.', 'It would break a sum: sum needs disjoint parts.'] },
    },
    {
      type: 'code', title: 'Sparse table for range minimum', lang: 'cpp', file: 'sparse.cpp',
      code: `struct Sparse {
    vector<vector<int>> st;       // st[k][i]: min of 2^k values
    Sparse(const vector<int>& a) {
        int n = a.size(), K = __lg(n) + 1;
        st.assign(K, vector<int>(n));
        st[0] = a;
        for (int k = 1; k < K; k++)
            for (int i = 0; i + (1 << k) <= n; i++)
                st[k][i] = min(st[k-1][i],
                               st[k-1][i + (1 << (k-1))]);
    }
    int query(int l, int r) {     // min of a[l..r], O(1)
        int k = __lg(r - l + 1);
        return min(st[k][l], st[k][r - (1 << k) + 1]);
    }
};`,
      points: ['Level k combines two blocks from level k − 1.', '__lg(x) is the floor of log₂ x (GCC).', 'Swap min for max or gcd; never for sum.'],
    },
    {
      type: 'stat', title: 'The price of O(1) queries',
      lead: 'A sparse table over n = 100,000 integers:',
      stats: [
        { value: '17', label: 'Levels: ⌊log₂ 100,000⌋ + 1' },
        { value: '1.7 M', label: 'Stored ints, about 6.8 MB' },
        { value: '2', label: 'Table lookups per query, whatever the range' },
      ],
      note: 'Worth it for millions of queries on data that never changes, such as LCA on a fixed tree.',
    },
    {
      type: 'diagram', title: 'Lowest common ancestor of 9 and 11',
      visual: { kind: 'tree', nodes: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], hot: [8, 10], soft: [1, 3, 4] },
      side: { head: 'Climb to meet', items: ['9 → 4 → 2 and 11 → 5 → 2.', 'Both are at depth 3, so no levelling needed.', 'Climbing one step at a time is O(depth): O(n) on a path.', 'Binary lifting jumps 2ᵏ steps at once: O(log n).'] },
    },
    {
      type: 'code', title: 'Binary lifting: the jump table', lang: 'cpp', file: 'lca.cpp',
      code: `const int LOG = 17;               // 2^17 > 100,000 nodes
vector<array<int, LOG>> up;       // up[v][k]: 2^k-th ancestor
vector<int> depth;

void dfs(int v, int p, const vector<vector<int>>& g) {
    up[v][0] = p;                 // the root's parent is itself
    for (int k = 1; k < LOG; k++)
        up[v][k] = up[ up[v][k-1] ][k-1];
    for (int c : g[v]) if (c != p) {
        depth[c] = depth[v] + 1;
        dfs(c, v, g);
    }
}

int kth(int v, int k) {           // k-th ancestor of v
    for (int b = 0; b < LOG; b++)
        if (k >> b & 1) v = up[v][b];
    return v;
}
// call dfs(root, root, g) first`,
      codeW: 8.4,
      points: ['Two jumps of 2ᵏ⁻¹ make one jump of 2ᵏ.', 'kth() follows the set bits of k: 13 = 8 + 4 + 1.', 'O(n log n) to build, O(log n) per query.'],
    },
    {
      type: 'code', title: 'LCA with binary lifting', lang: 'cpp', file: 'lca.cpp',
      code: `int lca(int a, int b) {
    if (depth[a] < depth[b]) swap(a, b);
    a = kth(a, depth[a] - depth[b]);  // same depth now
    if (a == b) return a;             // b was an ancestor
    for (int k = LOG - 1; k >= 0; k--)
        if (up[a][k] != up[b][k]) {   // still apart: jump both
            a = up[a][k];
            b = up[b][k];
        }
    return up[a][0];                  // one step below the LCA
}

int dist(int a, int b) {              // edges between a and b
    return depth[a] + depth[b] - 2 * depth[lca(a, b)];
}`,
      points: ['Level first, then jump from the largest power down.', 'Jump only while the ancestors differ.', 'dist() answers path-length queries in O(log n).'],
    },
    {
      type: 'steps', title: 'LCA in four moves',
      steps: [
        { icon: 'LuArrowDownUp', head: 'Order', text: 'Make a the deeper node, swapping if needed.' },
        { icon: 'LuArrowUpFromLine', head: 'Level', text: 'Lift a by the depth difference with kth().' },
        { icon: 'LuFootprints', head: 'Jump', text: 'From k = LOG − 1 down to 0, jump both while up[a][k] ≠ up[b][k].' },
        { icon: 'LuFlag', head: 'Answer', text: 'They now sit just below the LCA: return up[a][0].' },
      ],
    },
    {
      type: 'mistakes', title: 'Sparse table and lifting bugs',
      items: [
        { bad: 'Using a sparse table for range sums with overlapping windows.', fix: 'Overlap double-counts. Use prefix sums or split into disjoint blocks.' },
        { bad: 'LOG too small for the tree height.', fix: '2^LOG must exceed the maximum depth: 17 covers 100,000; use 20 for 10⁶.' },
        { bad: 'Root with up[root][0] = −1.', fix: 'Index −1 crashes. Point the root at itself so jumps stop there.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A sparse table query on [3, 12] uses windows of which length?', options: ['4', '8', '10', '16'], answer: 1, why: 'Length 10, so k = ⌊log₂ 10⌋ = 3 and windows of 8.' },
      { q: 'To find the 13th ancestor, which jumps does kth() make?', options: ['13 single steps', '8, 4 and 1', '16 then back 3', '4, 4, 4 and 1'], answer: 1, why: '13 = 1101 in binary: jumps of 8, 4 and 1.' },
    ] },
    {
      type: 'lab', title: 'Lab 7: a complete segment tree', ref: 'T19–21 · Lab 7', time: '2 hours',
      goal: 'Build one segment tree class with range sum, range minimum, point updates and lazy range add, tested against brute force.',
      steps: [
        'Store sum and min in each node; build in O(n).',
        'Point update, then range sum and range min queries.',
        'Add lazy range add: min gains x, sum gains x × length.',
        'Random test: 10,000 mixed operations against a plain array.',
      ],
      deliver: 'segtree.cpp with the random tester; all checks pass; push to GitHub and get trainer sign-off.',
      visual: { kind: 'terminal', title: 'Random tester', lines: [
        '$ ./segtree_test',
        'n = 1000, ops = 10000',
        'range adds:  3312',
        'sum queries: 3351',
        'min queries: 3337',
        'mismatches:  0',
        'time: 9 ms',
      ] },
    },
  ],
  recap: [
    'Lazy propagation stores pending range updates as tags and pushes them down only when needed.',
    'A Fenwick tree does prefix sums and point updates in O(log n) with the i & -i trick.',
    'Inversions: compress values, then count earlier and larger values with a Fenwick tree.',
    'A sparse table answers static min, max or gcd queries in O(1) after O(n log n) build.',
    'Binary lifting stores 2ᵏ-th ancestors: k-th ancestor, LCA and distance in O(log n).',
  ],
  practice: [
    { level: 'Warm-up', items: ['Range Sum Query – Mutable with a Fenwick tree (LeetCode 307).', 'Trace prefix(13) and add(5, x) in a Fenwick tree of size 16.'] },
    { level: 'Core', items: ['Kth Ancestor of a Tree Node (LeetCode 1483).', 'Count of Range Sum (LeetCode 327) with prefix sums and a Fenwick tree.'] },
    { level: 'Stretch', items: ['Range assign and range sum with lazy tags (cp-algorithms).', 'Minimum Edge Weight Equilibrium Queries in a Tree (LeetCode 2846).'] },
  ],
  next: {
    cards: [
      { icon: 'LuWorkflow', k: 'Next week', t: 'Dynamic programming on trees (House Robber III, diameter, re-rooting), then modelling problems as graphs.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 7 segment tree passes 10,000 random checks and is signed off.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'In a tree, why can you not rob a node and its parent together? Write the recurrence you would try.' },
    ],
  },
};
