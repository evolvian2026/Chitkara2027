// Tier 1 · Advanced Data Structures and Algorithms, week 2: Arrays and strings, advanced. Lectures 5–8.
module.exports = {
  weekTitle: 'Arrays and strings, advanced',
  outcomes: [
    { icon: 'LuSigma', t: 'Use difference arrays for many range updates and 2D prefix sums for rectangle queries.' },
    { icon: 'LuTrendingUp', t: 'Adapt Kadane to harder variants: at most one deletion, k-concatenation and maximum sum rectangle.' },
    { icon: 'LuSearch', t: 'Build the KMP failure function and find every occurrence of a pattern in O(n + m).' },
    { icon: 'LuHash', t: 'Use the Z-function and rolling hashes, and explain how collisions are kept rare.' },
    { icon: 'LuTrophy', t: 'Sit Contest 1 and upsolve with the editorial.' },
  ],
  roadmap: [
    { icon: 'LuGauge', k: 'Week 1', t: 'Complexity and templates', s: 'Diagnostic, fast I/O, bit tricks, contest set-up.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Arrays and strings, advanced', s: 'Difference arrays, Kadane variants, KMP, Z, hashing.' },
    { icon: 'LuArrowLeftRight', k: 'Week 3', t: 'Two pointers and windows', s: 'Monotonic deque, binary search on the answer.' },
    { icon: 'LuTrophy', k: 'Weeks 4–16', t: 'To advanced contests', s: 'Segment trees, graphs, DP optimisations, mock OAs.' },
  ],
  body: [
    // ---------------- Lecture 5 ----------------
    { type: 'divider', n: 5, icon: 'LuSigma', topics: ['Prefix sums, quickly revised', 'Difference arrays for range updates', '2D prefix sums', 'Problems that combine both'] },
    {
      type: 'compare', title: 'Two sides of the same idea', vs: true,
      cols: [
        { head: 'Prefix sum', icon: 'LuSigma', tone: 'acc', items: ['Many range queries, no updates', 'pre[i] = pre[i−1] + a[i]', 'Query sum(l..r) in O(1)', 'Build once in O(n)'] },
        { head: 'Difference array', icon: 'LuPlus', tone: 'good', items: ['Many range updates, query at the end', 'd[l] += x; d[r+1] −= x', 'Each update in O(1)', 'Prefix-sum d once to get the array'] },
      ],
      verdict: 'A difference array is the inverse of a prefix sum: one undoes the other.',
    },
    {
      type: 'diagram', title: 'Difference array: add 5 to a[1..3]',
      visual: { kind: 'array', rows: [
        { label: 'd before', values: [0, 0, 0, 0, 0, 0] },
        { label: 'd after', values: [0, 5, 0, 0, -5, 0], hot: [1, 4] },
        { label: 'prefix of d', values: [0, 5, 5, 5, 0, 0], hot: [1, 2, 3] },
      ], caption: 'Two writes, then one prefix pass, apply the whole update.' },
      side: { head: 'Why it works', items: ['+5 at l starts the increase.', '−5 at r + 1 stops it.', 'q updates cost O(q), not O(q · n).', 'Make d one longer than a to allow r + 1.'] },
    },
    {
      type: 'code', title: 'Range updates in O(1) each', lang: 'cpp', file: 'diff.cpp',
      code: `int n, q; cin >> n >> q;
vector<long long> d(n + 1, 0);
while (q--) {
    int l, r; long long x; cin >> l >> r >> x;
    d[l] += x;
    d[r + 1] -= x;
}
vector<long long> a(n);
long long run = 0;
for (int i = 0; i < n; i++) {
    run += d[i];
    a[i] = run;                    // final value at i
}`,
      points: ['Classic uses: flight bookings, car pooling, corporate seats.', 'Also counts how many intervals cover each point.', 'O(n + q) total.', 'Updates must all come before the queries (offline).'],
    },
    {
      type: 'diagram', title: '2D prefix sums: inclusion and exclusion',
      visual: { kind: 'grid', rows: [[3, 0, 1, 4], [5, 6, 3, 2], [1, 2, 0, 1], [4, 1, 0, 5]], hot: [[1, 1], [1, 2], [2, 1], [2, 2]], caption: 'Query the 2 × 2 block at rows 1–2, cols 1–2: answer 11.' },
      side: { head: 'The formula', items: ['P[i][j] = sum of the rectangle from (0,0) to (i−1, j−1).', 'Build: P = a + P up + P left − P diagonal.', 'Query = P[r2+1][c2+1] − P[r1][c2+1] − P[r2+1][c1] + P[r1][c1].', 'The diagonal is subtracted twice, so add it back.'] },
    },
    {
      type: 'code', title: '2D prefix sums in code', lang: 'cpp', file: 'pre2d.cpp',
      code: `using VL = vector<long long>;
vector<VL> P(R + 1, VL(C + 1, 0));
for (int i = 0; i < R; i++)
    for (int j = 0; j < C; j++)
        P[i+1][j+1] = a[i][j] + P[i][j+1]
                    + P[i+1][j] - P[i][j];

auto rect = [&](int r1, int c1, int r2, int c2) {
    return P[r2+1][c2+1] - P[r1][c2+1]
         - P[r2+1][c1] + P[r1][c1];
};`,
      points: ['One extra row and column of zeros removes edge cases.', 'Build O(R·C); each query O(1).', '2D difference arrays work the same way, with four corners.', 'Practice: count submatrices with sum at most k.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'Add 3 to a[2..4] in a difference array d. Which writes?', options: ['d[2] += 3, d[4] −= 3', 'd[2] += 3, d[5] −= 3', 'd[1] += 3, d[4] −= 3', 'd[2..4] += 3'], answer: 1, why: 'Start the change at l and cancel it at r + 1.' },
        { q: 'Why add P[r1][c1] back in a 2D query?', options: ['Off-by-one fix', 'That corner was subtracted twice', 'For negative values', 'It is not needed'], answer: 1, why: 'Both subtracted strips include the top-left corner block.' },
      ],
    },
    // ---------------- Lecture 6 ----------------
    { type: 'divider', n: 6, icon: 'LuTrendingUp', topics: ['Kadane as a tiny DP', 'At most one deletion', 'k-concatenation', 'Maximum sum rectangle'] },
    {
      type: 'keyidea', icon: 'LuTrendingUp', title: 'Key idea',
      statement: 'Kadane is a DP with one state: the best sum of a subarray that ends exactly here.',
      sub: 'Every variant adds a state or changes the shape. Name the state, write the transition, then compress the memory.',
    },
    {
      type: 'code', title: 'Variant: at most one deletion', lang: 'cpp', file: 'one_delete.cpp',
      code: `// keep[i]: best sum ending at i, nothing deleted
// del[i]:  best sum ending at i, one element deleted
long long keep = a[0], best = a[0];
long long del = LLONG_MIN / 2;
for (int i = 1; i < n; i++) {
    // delete a[i] now, or extend an earlier deletion
    long long nd = max(del + a[i], keep);
    keep = max(keep + a[i], (long long)a[i]);
    del = nd;
    best = max({best, keep, del});
}
// [1, -2, 0, 3] -> 4   (delete -2)`,
      codeW: 8,
      points: ['Two states instead of one.', 'del either extends an earlier deletion or deletes a[i] now.', 'Compute new del from the old keep, before updating keep.', 'Still O(n), O(1) memory.'],
    },
    {
      type: 'diagram', title: 'Variant: k-concatenation',
      visual: { kind: 'array', values: [1, -2, 1, 1, -2, 1, 1, -2, 1], window: [2, 6], caption: 'a = [1, −2, 1], k = 3: the best run crosses copies.' },
      side: { head: 'Cases', items: ['k = 1: plain Kadane.', 'Otherwise run Kadane on two copies.', 'If total > 0, add (k − 2) × total.', 'Never build all k copies: k can be 10⁵.'] },
    },
    {
      type: 'diagram', title: 'Variant: maximum sum rectangle',
      visual: { kind: 'flow', steps: [
        { t: 'Fix top row', s: 'for top = 0..R−1' },
        { t: 'Extend bottom', s: 'add row into col[]' },
        { t: 'Kadane on col[]', s: 'best band sum' },
        { t: 'Track best', s: 'over all bands' },
      ] },
      side: { head: 'Cost', items: ['Pairs of rows: O(R²).', 'Kadane per pair: O(C).', 'Total O(R² · C).', 'Put the smaller side as R.'] },
    },
    {
      type: 'table', title: 'Kadane family: states at a glance',
      head: ['Problem', 'State(s) ending at i', 'Answer'],
      widths: [0.32, 0.44, 0.24],
      rows: [
        ['Maximum subarray', 'best sum', 'max over i'],
        ['Maximum product', 'largest and smallest product', 'max of largest'],
        ['One deletion allowed', 'keep, del', 'max of both'],
        ['Circular', 'max and min subarray', 'max(max, total − min)'],
        ['Maximum rectangle', 'Kadane on column sums', 'max over row pairs'],
      ],
    },
    {
      type: 'mistakes', title: 'Variant mistakes',
      items: [
        { bad: 'Starting del at 0.', fix: 'Start at minus infinity: no deletion has happened before index 1.' },
        { bad: 'Updating keep before computing the new del.', fix: 'Use a temporary; transitions read the old values.' },
        { bad: 'Building all k copies of the array.', fix: 'Two copies plus (k − 2) × total when total is positive.' },
        { bad: 'LLONG_MIN + a[i] overflowing.', fix: 'Use LLONG_MIN / 2 as minus infinity.' },
      ],
    },
    // ---------------- Lecture 7 ----------------
    { type: 'divider', n: 7, icon: 'LuSearch', topics: ['Why naive matching is slow', 'KMP and the failure function', 'The Z-function', 'Rolling hash (Rabin–Karp)'] },
    {
      type: 'stat', title: 'Why we need better string matching',
      lead: 'Text of length n = 10⁶, pattern of length m = 10⁴. Worst case for each approach:',
      stats: [
        { value: '10¹⁰', label: 'naive: compare the pattern at every start' },
        { value: '≈ 10⁶', label: 'KMP or Z: each character handled a constant number of times' },
        { value: '≈ 10⁶', label: 'rolling hash: O(1) per window, plus checks on matches' },
      ],
      note: 'Worst case for naive: text "aaaa…a", pattern "aaa…ab".',
    },
    {
      type: 'diagram', title: 'KMP failure function: longest border',
      visual: { kind: 'array', rows: [
        { label: 'pattern', values: ['a', 'b', 'a', 'b', 'a', 'c'] },
        { label: 'pi', values: [0, 0, 1, 2, 3, 0], hot: [2, 3, 4] },
      ], caption: 'pi[4] = 3: “aba” is both a prefix and a suffix of “ababa”.' },
      side: { head: 'Meaning', items: ['pi[i] = length of the longest proper prefix that is also a suffix of p[0..i].', 'On a mismatch, jump to pi[j − 1], not back to 0.', 'Characters already matched are never compared again.'] },
    },
    {
      type: 'code', title: 'KMP: prefix function and search', lang: 'cpp', file: 'kmp.cpp',
      code: `vector<int> prefixFn(const string& s) {
    int n = s.size();
    vector<int> pi(n, 0);
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j])
            j = pi[j - 1];
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
    return pi;
}
// all matches of p in t
vector<int> pi = prefixFn(p + "#" + t);
for (int i = p.size() + 1; i < (int)pi.size(); i++)
    if (pi[i] == (int)p.size())
        cout << i - 2 * p.size() << ' ';  // start in t`,
      points: ['The while loop falls back along borders.', 'Total work O(n) despite the inner loop (amortised).', '# must not appear in p or t.', 'Also gives the shortest period: n − pi[n−1].'],
    },
    {
      type: 'code', title: 'Z-function: matches with the whole prefix', lang: 'cpp', file: 'zfunc.cpp',
      code: `vector<int> zFn(const string& s) {
    int n = s.size();
    vector<int> z(n, 0);
    for (int i = 1, l = 0, r = 0; i < n; i++) {
        if (i < r) z[i] = min(r - i, z[i - l]);
        while (i + z[i] < n && s[z[i]] == s[i + z[i]])
            z[i]++;
        if (i + z[i] > r) l = i, r = i + z[i];
    }
    return z;
}
// "aabxaab": z = [0, 1, 0, 0, 3, 1, 0]`,
      points: ['z[i] = length of the longest match between s and s[i..].', '[l, r) is the rightmost window that matches a prefix.', 'Search: z of p + "#" + t; a match where z = |p|.', 'O(n), and often easier to recall than KMP.'],
    },
    {
      type: 'code', title: 'Rolling hash: compare substrings in O(1)', lang: 'cpp', file: 'hash.cpp',
      code: `const long long M = 1'000'000'007, B = 131;
vector<long long> h(n + 1, 0), pw(n + 1, 1);
for (int i = 0; i < n; i++) {
    h[i + 1] = (h[i] * B + s[i]) % M;
    pw[i + 1] = pw[i] * B % M;
}
// hash of s[l..r), length r - l
auto get = [&](int l, int r) {
    return ((h[r] - h[l] * pw[r - l]) % M + M) % M;
};
// equal hashes: probably equal strings`,
      points: ['A substring’s hash comes from two prefix hashes.', 'The + M keeps the result non-negative.', 'Collisions are possible: use two moduli, or a random base.', 'Pairs with binary search: longest repeated substring.'],
    },
    {
      type: 'table', title: 'Which string tool when?',
      head: ['Task', 'Best tool', 'Why'],
      widths: [0.36, 0.22, 0.42],
      rows: [
        ['All occurrences of one pattern', 'KMP or Z', 'Exact, O(n + m), no collisions'],
        ['Shortest period of a string', 'KMP', 'n − pi[n − 1]'],
        ['Compare many substring pairs', 'Rolling hash', 'O(1) per comparison after O(n) set-up'],
        ['Longest palindromic substring', 'Hash + binary search', 'Or Manacher, later in the course'],
        ['Many patterns at once', 'Aho–Corasick', 'Beyond this week; noted for reference'],
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'For s = "aaaa", the prefix function is:', options: ['[0, 0, 0, 0]', '[0, 1, 2, 3]', '[1, 2, 3, 4]', '[0, 1, 1, 1]'], answer: 1, why: 'Each longer prefix of a’s has a border one shorter than itself.' },
        { q: 'Why add M before the final % M in the hash?', options: ['Speed', 'C++ % can return a negative value', 'To reduce collisions', 'It changes the base'], answer: 1, why: 'h[r] − h[l]·pw can be negative, and % keeps the sign in C++.' },
      ],
    },
    // ---------------- Lecture 8 ----------------
    { type: 'divider', n: 8, icon: 'LuTrophy', topics: ['Contest 1 format', 'Reading problems for patterns', 'Editorial walk-through', 'Upsolving and your log'] },
    {
      type: 'table', title: 'Contest 1: what to expect',
      head: ['Item', 'Detail'],
      widths: [0.26, 0.74],
      firstBold: true,
      rows: [
        ['Format', 'Timed and AI-free, 4 problems of rising difficulty'],
        ['Topics', 'Weeks 1–2: complexity, bit tricks, difference arrays, Kadane variants, KMP, Z, hashing'],
        ['Rules', 'No AI tools or internet; your own template only'],
        ['Scoring', 'Hidden tests, penalties for wrong submissions'],
        ['After', 'Editorial in class; upsolve everything you did not solve'],
      ],
    },
    {
      type: 'cards', title: 'Read the problem, spot the pattern',
      cards: [
        { icon: 'LuPlus', head: '“Add x to every element from l to r”', text: 'Many updates, read at the end: difference array.' },
        { icon: 'LuGrid3X3', head: '“Sum of each query rectangle”', text: 'Static grid, many queries: 2D prefix sums.', tone: 'sky' },
        { icon: 'LuTrendingUp', head: '“Best contiguous segment”', text: 'Kadane, or a Kadane variant with an extra state.', tone: 'good' },
        { icon: 'LuSearch', head: '“Find every place the pattern occurs”', text: 'KMP or Z; hashing if comparing many substrings.', tone: 'warn' },
      ],
    },
    {
      type: 'lab', title: 'Practice: advanced arrays and strings', ref: 'L5–L7 practice', time: '3 lectures',
      goal: 'Solve each pattern on the platform, then upsolve the contest.',
      steps: [
        '4 difference-array and 2D prefix-sum problems.',
        '3 Kadane variants: one deletion, k-concatenation, maximum rectangle.',
        '3 matching problems: one each with KMP, Z and rolling hash.',
        'Upsolve every Contest 1 problem and write a one-line lesson for each.',
      ],
      deliver: '10 accepted submissions, Contest 1 upsolved, and your log updated.',
      visual: { kind: 'terminal', title: 'log.txt', lines: ['range add    diff array  14 min', 'one delete   2-state dp  32 min', 'period       kmp pi      21 min', 'C1-D         upsolved    hash'] },
    },
  ],
  recap: [
    'Difference arrays make each range update O(1); a prefix pass recovers the array.',
    '2D prefix sums answer rectangle queries in O(1) with inclusion and exclusion.',
    'Kadane is a one-state DP; variants add states (one deletion) or change the shape (rectangles).',
    'KMP’s prefix function and the Z-function find all matches in O(n + m).',
    'Rolling hashes compare substrings in O(1); use two moduli or a random base against collisions.',
  ],
  practice: [
    { level: 'Warm-up', items: ['2 difference-array problems.', '2 2D prefix-sum problems.'] },
    { level: 'Core', items: ['3 Kadane variants.', 'KMP, Z and hashing: one problem each.'] },
    { level: 'Stretch', items: ['Longest repeated substring with hash + binary search.', 'Upsolve the hardest contest problem.'] },
  ],
  next: {
    cards: [
      { icon: 'LuArrowLeftRight', k: 'Next week', t: 'Two pointers, sliding windows, monotonic deque and binary search on the answer.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Contest 1 submitted and upsolved.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Solve “maximum of every window of size k” by brute force, and time it on n = 10⁵.' },
    ],
  },
};
