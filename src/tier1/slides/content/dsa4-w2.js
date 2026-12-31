// Tier 1 · Data Structures and Algorithms, week 2: Arrays. Lectures 6–10.
module.exports = {
  weekTitle: 'Arrays',
  outcomes: [
    { icon: 'LuArrowLeftRight', t: 'Reverse, rotate and compact arrays in place with O(1) extra space.' },
    { icon: 'LuSigma', t: 'Build prefix sums and answer any range-sum query in O(1).' },
    { icon: 'LuTrendingUp', t: 'Find the maximum subarray with Kadane’s algorithm, including product and circular variants.' },
    { icon: 'LuGrid3X3', t: 'Traverse matrices in spiral order, rotate them, and search a sorted matrix.' },
    { icon: 'LuTrophy', t: 'Sit Contest 1 under recruiter conditions and upsolve what you missed.' },
  ],
  roadmap: [
    { icon: 'LuGauge', k: 'Week 1', t: 'Diagnostic and complexity', s: 'Fast I/O, library tour, Big-O, constraints.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Arrays', s: 'In-place updates, prefix sums, Kadane, matrices, Contest 1.' },
    { icon: 'LuHash', k: 'Week 3', t: 'Strings and hashing', s: 'Frequency counts, maps and sets, Contest 2.' },
    { icon: 'LuTrophy', k: 'Weeks 4–16', t: 'Patterns to placement', s: 'Searching, recursion, lists, trees, graphs, DP, mock OAs.' },
  ],
  body: [
    // ---------------- Lecture 6 ----------------
    { type: 'divider', n: 6, icon: 'LuArrowLeftRight', topics: ['How arrays sit in memory', 'Insert and delete costs', 'Reverse and rotate in place', 'Move zeros with two indices'] },
    {
      type: 'concept', title: 'Why arrays are fast to read and slow to change',
      lead: 'An array is one block of memory, so the address of any element is a single sum.',
      bullets: [
        '**Read a[i]**: address = start + i × size. O(1), no searching.',
        '**Insert or delete in the middle**: every later element shifts. O(n).',
        '**Append** to a dynamic array (vector, ArrayList): O(1) on average.',
        'Contiguous memory is also cache-friendly: loops over arrays are quick.',
      ],
      visual: { kind: 'array', values: [12, 7, 30, 5, 18, 9], hot: [3], indices: true, pointers: [{ i: 3, t: 'a[3]' }], caption: 'a[3] lives at start + 3 × 4 bytes: no walking needed.' },
    },
    {
      type: 'diagram', title: 'Inserting in the middle shifts everything after it',
      visual: { kind: 'array', rows: [
        { label: 'before', values: [12, 7, 30, 5, 18, ''] },
        { label: 'shift right', values: [12, 7, 30, 30, 5, 18], hot: [3, 4, 5] },
        { label: 'insert 25', values: [12, 7, 30, 25, 5, 18], hot: [3] },
      ], caption: 'Inserting at index 3 moved 3 elements: worst case n.' },
      side: { head: 'Costs to remember', items: ['Access by index: O(1).', 'Insert or delete at end: O(1) amortised.', 'Insert or delete in the middle: O(n).', 'Search unsorted: O(n); sorted: O(log n).'] },
    },
    {
      type: 'code', title: 'Reverse in place with two pointers', lang: 'cpp', file: 'reverse.cpp',
      code: `void reverseRange(vector<int>& a, int l, int r) {
    while (l < r) swap(a[l++], a[r--]);
}

// a = [1, 2, 3, 4, 5]
reverseRange(a, 0, a.size() - 1);   // [5, 4, 3, 2, 1]

// Java
// for (int l = 0, r = a.length - 1; l < r; l++, r--) {
//     int t = a[l]; a[l] = a[r]; a[r] = t;
// }`,
      points: ['Swap the two ends, then move both inwards.', 'n / 2 swaps: O(n) time, O(1) extra space.', 'Works on any range, which is the key to rotation.', 'C++ also has std::reverse(a.begin(), a.end()).'],
    },
    {
      type: 'diagram', title: 'Rotate right by k with three reversals',
      visual: { kind: 'array', rows: [
        { label: 'start', values: [1, 2, 3, 4, 5, 6, 7] },
        { label: 'reverse all', values: [7, 6, 5, 4, 3, 2, 1], hot: [0, 1, 2, 3, 4, 5, 6] },
        { label: 'reverse first k', values: [5, 6, 7, 4, 3, 2, 1], hot: [0, 1, 2] },
        { label: 'reverse rest', values: [5, 6, 7, 1, 2, 3, 4], hot: [3, 4, 5, 6] },
      ], caption: 'k = 3: the last three move to the front.' },
      side: { head: 'Why it works', items: ['Reversing all puts the last k first, but backwards.', 'Two more reversals fix the order inside each part.', 'Take k = k % n first: rotating by n changes nothing.', 'O(n) time, O(1) space.'] },
    },
    {
      type: 'code', title: 'Move zeros to the end, keeping order', lang: 'cpp', file: 'move_zeros.cpp',
      code: `void moveZeros(vector<int>& a) {
    int w = 0;                          // next slot to write
    for (int r = 0; r < (int)a.size(); r++)
        if (a[r] != 0) swap(a[w++], a[r]);
}
// [0, 1, 0, 3, 12]  ->  [1, 3, 12, 0, 0]`,
      points: ['r reads every element; w marks where the next non-zero goes.', 'Swapping keeps the relative order of non-zeros.', 'One pass: O(n) time, O(1) space.', 'The same read/write pattern removes duplicates from a sorted array.'],
    },
    {
      type: 'mistakes', title: 'Array mistakes in OAs',
      items: [
        { bad: 'Rotating by k when k can be larger than n.', fix: 'Use k % n first.' },
        { bad: 'Erasing from a vector inside a loop over it.', fix: 'Use the read/write two-index pattern instead.' },
        { bad: 'Copying the array when the problem asks for O(1) space.', fix: 'Work in place with swaps and indices.' },
        { bad: 'a[i + 1] when i reaches the last index.', fix: 'Loop to n − 1, or check bounds before reading.' },
      ],
    },
    // ---------------- Lecture 7 ----------------
    { type: 'divider', n: 7, icon: 'LuSigma', topics: ['Building a prefix sum', 'Range-sum queries in O(1)', 'Suffix sums', 'Equilibrium index'] },
    {
      type: 'keyidea', icon: 'LuSigma', title: 'Key idea',
      statement: 'Pay O(n) once to build running totals, then answer every range sum with one subtraction.',
      sub: 'sum(l..r) = pre[r + 1] − pre[l]. With q queries, total cost drops from O(n·q) to O(n + q).',
    },
    {
      type: 'diagram', title: 'Prefix sums, one cell at a time',
      visual: { kind: 'array', rows: [
        { label: 'a', values: [3, 1, 4, 1, 5, 9], indices: true },
        { label: 'pre', values: [0, 3, 4, 8, 9, 14, 23], hot: [1, 5] },
      ], caption: 'sum(a[1..4]) = pre[5] − pre[1] = 14 − 3 = 11.' },
      side: { head: 'Read it as', items: ['pre has n + 1 cells; pre[0] = 0.', 'pre[i] = sum of the first i elements.', 'The extra 0 removes the l = 0 special case.', 'Check: 1 + 4 + 1 + 5 = 11.'] },
    },
    {
      type: 'code', title: 'Range-sum queries', lang: 'cpp', file: 'prefix.cpp',
      code: `int n, q; cin >> n >> q;
vector<long long> pre(n + 1, 0);
for (int i = 0; i < n; i++) {
    long long x; cin >> x;
    pre[i + 1] = pre[i] + x;
}
while (q--) {
    int l, r; cin >> l >> r;            // 0-based, inclusive
    cout << pre[r + 1] - pre[l] << '\\n';
}`,
      points: ['long long: sums of 10⁵ values up to 10⁹ overflow int.', 'Building is O(n); each query is O(1).', 'Watch whether the problem’s l and r are 0-based or 1-based.', 'Java: long[] pre = new long[n + 1].'],
    },
    {
      type: 'stat', title: 'Why it matters: 10⁵ queries on 10⁵ numbers',
      lead: 'The same problem, two approaches, on a judge doing about 10⁸ steps per second.',
      stats: [
        { value: '10¹⁰', label: 'steps if every query loops over its range: about 100 s, so TLE' },
        { value: '2 × 10⁵', label: 'steps with prefix sums: build once, then one subtraction per query' },
        { value: '≈ 50,000×', label: 'less work, from one extra array' },
      ],
      note: 'Worst-case counts; timings are illustrative.',
    },
    {
      type: 'code', title: 'Equilibrium index: left sum equals right sum', lang: 'cpp', file: 'equilibrium.cpp',
      code: `int equilibrium(const vector<int>& a) {
    long long total = 0, left = 0;
    for (int x : a) total += x;
    for (int i = 0; i < (int)a.size(); i++) {
        long long right = total - left - a[i];
        if (left == right) return i;
        left += a[i];
    }
    return -1;
}
// [1, 7, 3, 6, 5, 6] -> 3   (1+7+3 = 11 = 5+6)`,
      points: ['No prefix array needed: keep a running left sum.', 'right = total − left − a[i].', 'One pass after the total: O(n) time, O(1) space.', 'Same idea: product of the array except self.'],
    },
    {
      type: 'table', title: 'Prefix-sum family: where it shows up',
      head: ['Problem', 'Twist', 'Complexity'],
      widths: [0.38, 0.4, 0.22],
      rows: [
        ['Range sum query', 'pre[r + 1] − pre[l]', 'O(n + q)'],
        ['Equilibrium / pivot index', 'Running left sum vs total', 'O(n)'],
        ['Product except self', 'Prefix and suffix products', 'O(n)'],
        ['Subarray sum equals k', 'Prefix sums + hash map (week 3)', 'O(n)'],
        ['Matrix region sum', '2D prefix sums', 'O(1) per query'],
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'a = [2, 4, 6, 8]. pre = [0, 2, 6, 12, 20]. sum(a[1..2]) is:', options: ['6', '10', '12', '14'], answer: 1, why: 'pre[3] − pre[1] = 12 − 2 = 10, which is 4 + 6.' },
        { q: 'Why does pre start with an extra 0?', options: ['Saves memory', 'So ranges starting at index 0 need no special case', 'C++ requires it', 'For negative numbers'], answer: 1, why: 'sum(0..r) becomes pre[r + 1] − pre[0] like every other range.' },
      ],
    },
    // ---------------- Lecture 8 ----------------
    { type: 'divider', n: 8, icon: 'LuTrendingUp', topics: ['Maximum subarray sum', 'Kadane’s algorithm', 'Maximum product subarray', 'Circular subarrays'] },
    {
      type: 'compare', title: 'Maximum subarray: three ways', vs: false,
      cols: [
        { head: 'Brute force', icon: 'LuTurtle', tone: 'bad', items: ['Try every (i, j) and sum it', 'O(n³), or O(n²) with prefix sums', 'Fine only for n ≤ a few thousand'] },
        { head: 'Prefix sums', icon: 'LuSigma', tone: 'warn', items: ['Best = max(pre[j] − min pre[i] before j)', 'O(n) with a running minimum', 'A good stepping stone'] },
        { head: 'Kadane', icon: 'LuZap', tone: 'good', items: ['Extend or restart at each element', 'O(n) time, O(1) space', 'The standard OA answer'] },
      ],
      verdict: 'Learn Kadane, but understand the prefix-sum view: it explains why Kadane works.',
    },
    {
      type: 'code', title: 'Kadane’s algorithm', lang: 'cpp', file: 'kadane.cpp',
      code: `long long maxSubarray(const vector<int>& a) {
    long long cur = a[0], best = a[0];
    for (int i = 1; i < (int)a.size(); i++) {
        // extend the run, or restart at a[i]
        cur = max((long long)a[i], cur + a[i]);
        best = max(best, cur);
    }
    return best;
}
// [-2, 1, -3, 4, -1, 2, 1, -5, 4] -> 6   ([4, -1, 2, 1])`,
      points: ['cur = best sum of a subarray that ends at i.', 'If cur + a[i] is worse than a[i] alone, start fresh.', 'Start from a[0], not 0, so all-negative arrays work.', 'O(n) time, O(1) space.'],
    },
    {
      type: 'diagram', title: 'Kadane step by step',
      visual: { kind: 'array', rows: [
        { label: 'a', values: [-2, 1, -3, 4, -1, 2, 1, -5, 4] },
        { label: 'cur', values: [-2, 1, -2, 4, 3, 5, 6, 1, 5], hot: [3, 4, 5, 6] },
        { label: 'best', values: [-2, 1, 1, 4, 4, 5, 6, 6, 6], hot: [6] },
      ], caption: 'At 4, extending −2 is worse than restarting: cur = 4.' },
      side: { head: 'Watch', items: ['cur restarts at index 3.', 'best keeps the highest cur seen.', 'Answer 6 from indices 3 to 6.'] },
    },
    {
      type: 'code', title: 'Variant: maximum product subarray', lang: 'cpp', file: 'max_product.cpp',
      code: `long long maxProduct(const vector<int>& a) {
    long long hi = a[0], lo = a[0], best = a[0];
    for (int i = 1; i < (int)a.size(); i++) {
        long long x = a[i];
        if (x < 0) swap(hi, lo);        // negative flips them
        hi = max(x, hi * x);
        lo = min(x, lo * x);
        best = max(best, hi);
    }
    return best;
}
// [2, 3, -2, 4] -> 6      [-2, 3, -4] -> 24`,
      points: ['Track the largest and the smallest product ending here.', 'A negative number turns the smallest into the largest.', 'A zero resets both to 0; the next element restarts.', 'Still O(n), O(1).'],
    },
    {
      type: 'diagram', title: 'Variant: circular subarray',
      visual: { kind: 'array', values: [5, -3, -4, 2, 5], hot: [0, 3, 4], window: [1, 2], caption: 'Best circular: 2 + 5 + 5 = 12, wrapping round the end.' },
      side: { head: 'The trick', items: ['Answer = max(normal Kadane, total − minimum subarray).', 'Removing the worst middle part leaves a wrap-around.', 'Here: total 5, minimum −7, so 5 − (−7) = 12.', 'If all are negative, use normal Kadane only.'] },
    },
    {
      type: 'mistakes', title: 'Kadane mistakes',
      items: [
        { bad: 'Starting cur and best at 0.', fix: 'Start at a[0], or all-negative arrays return 0.' },
        { bad: 'int for the sum with values up to 10⁹.', fix: 'Use long long or long.' },
        { bad: 'Circular case returns 0 when every value is negative.', fix: 'If max is negative, return it without the wrap formula.' },
        { bad: 'Product variant tracks only the maximum.', fix: 'Track the minimum too; negatives swap them.' },
      ],
    },
    // ---------------- Lecture 9 ----------------
    { type: 'divider', n: 9, icon: 'LuGrid3X3', topics: ['Rows, columns and bounds', 'Spiral order', 'Rotate a matrix 90°', 'Search a sorted matrix'] },
    {
      type: 'code', title: 'Spiral order with four boundaries', lang: 'cpp', file: 'spiral.cpp',
      code: `vector<int> spiral(vector<vector<int>>& m) {
    vector<int> out;
    int top = 0, bot = m.size() - 1;
    int left = 0, right = m[0].size() - 1;
    while (top <= bot && left <= right) {
        for (int j = left; j <= right; j++)
            out.push_back(m[top][j]);
        top++;
        for (int i = top; i <= bot; i++)
            out.push_back(m[i][right]);
        right--;
        if (top <= bot)
            for (int j = right; j >= left; j--)
                out.push_back(m[bot][j]);
        bot--;
        if (left <= right)
            for (int i = bot; i >= top; i--)
                out.push_back(m[i][left]);
        left++;
    }
    return out;
}`,
      codeW: 7.2,
      points: ['Walk right, down, left, up; shrink a boundary after each.', 'The two if checks stop repeats on thin matrices.', 'Every cell visited once: O(R × C).', 'Test on 1 × n and n × 1 matrices.'],
    },
    {
      type: 'diagram', title: 'Spiral order on a 3 × 4 matrix',
      visual: { kind: 'grid', rows: [[1, 2, 3, 4], [10, 11, 12, 5], [9, 8, 7, 6]], hot: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [2, 2], [2, 1], [2, 0], [1, 0]], caption: 'Outer ring first: 1 to 10, then 11, 12.' },
      side: { head: 'Boundaries', items: ['top row, then right column.', 'bottom row backwards, then left column up.', 'Inner ring: same steps, smaller box.'] },
    },
    {
      type: 'diagram', title: 'Rotate 90° clockwise: transpose, then reverse rows',
      visual: { kind: 'split', titles: ['Transpose (swap across the diagonal)', 'Reverse each row'], items: [
        { kind: 'grid', rows: [[1, 4, 7], [2, 5, 8], [3, 6, 9]], hot: [[0, 0], [1, 1], [2, 2]] },
        { kind: 'grid', rows: [[7, 4, 1], [8, 5, 2], [9, 6, 3]], hot: [[0, 0], [1, 0], [2, 0]] },
      ] },
      side: { head: 'In place', items: ['Start: [[1,2,3],[4,5,6],[7,8,9]].', 'Transpose: swap m[i][j] and m[j][i] for j > i.', 'Then reverse every row.', 'O(n²) time, O(1) extra space.'] },
    },
    {
      type: 'code', title: 'Search a sorted matrix from the top-right', lang: 'cpp', file: 'search_matrix.cpp',
      code: `// rows and columns are each sorted ascending
bool found(vector<vector<int>>& m, int target) {
    int r = 0, c = m[0].size() - 1;
    while (r < (int)m.size() && c >= 0) {
        if (m[r][c] == target) return true;
        if (m[r][c] > target) c--;  // column too big
        else r++;                   // row too small
    }
    return false;
}`,
      points: ['Top-right: left is smaller, down is bigger.', 'Each step throws away a whole row or column.', 'O(R + C) instead of O(R × C).', 'If rows chain end-to-start, binary search as one list: O(log RC).'],
    },
    {
      type: 'quiz', questions: [
        { q: 'Kadane on [-3, -1, -2] should return:', options: ['0', '-1', '-6', '-3'], answer: 1, why: 'The best subarray is the single element −1.' },
        { q: 'Searching from the top-right, m[r][c] < target. Move:', options: ['left', 'down', 'up', 'diagonally'], answer: 1, why: 'Everything to the left in this row is smaller still, so drop the row.' },
      ],
    },
    // ---------------- Lecture 10 ----------------
    { type: 'divider', n: 10, icon: 'LuTrophy', topics: ['Contest rules', 'The 60-minute plan', 'Editorial walk-through', 'Upsolving and the log'] },
    {
      type: 'table', title: 'Contest 1: what to expect',
      head: ['Item', 'Detail'],
      widths: [0.28, 0.72],
      firstBold: true,
      rows: [
        ['Format', '60 minutes, 3 problems, recruiter-style platform'],
        ['Topics', 'Weeks 1–2: complexity, in-place arrays, prefix sums, Kadane, matrices'],
        ['Rules', 'No AI tools or internet; your own template only'],
        ['Scoring', 'Hidden tests; partial credit per test; ties broken by time'],
        ['After', 'Editorial in class, then upsolve every problem you missed'],
      ],
    },
    {
      type: 'steps', title: 'Your 60-minute plan',
      steps: [
        { icon: 'LuScanSearch', head: 'Read all (5 min)', text: 'Note n for each problem and the complexity it needs.' },
        { icon: 'LuCircleCheck', head: 'Surest first', text: 'Solve the one you are most sure of, fully tested.' },
        { icon: 'LuSplit', head: 'Then partial', text: 'Correct brute force on the next; improve if time allows.' },
        { icon: 'LuShieldCheck', head: 'Last 5 minutes', text: 'Overflow, n = 1, all negatives, output format.' },
      ],
    },
    {
      type: 'lab', title: 'Practice: array problem set', ref: 'L6–L9 practice', time: '4 lectures',
      goal: 'Solve each pattern on the platform under time limits.',
      steps: [
        '4 problems: rotate, reverse a range, move zeros, remove duplicates.',
        '4 range-query problems with prefix sums, including equilibrium index.',
        '3 Kadane variants: maximum sum, maximum product, circular.',
        '4 matrix problems: spiral, rotate, set matrix zeros, search sorted matrix.',
      ],
      deliver: '15 accepted submissions and one line per problem in your log.',
      visual: { kind: 'terminal', title: 'log.txt', lines: ['rotate      3 reversals  12 min', 'range sums  prefix       9 min', 'circular    total - min  25 min', 'spiral      boundaries   31 min'] },
    },
  ],
  recap: [
    'Arrays read in O(1) but insert and delete in the middle in O(n); work in place with two indices.',
    'Rotate by k with three reversals after k = k % n.',
    'Prefix sums turn every range sum into one subtraction: pre[r + 1] − pre[l].',
    'Kadane: extend or restart; track min and max for products; total − min for circular.',
    'Matrices: spiral with four boundaries, rotate by transpose and reverse, search from the top-right.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Reverse, rotate and move zeros.', '4 range-sum queries.'] },
    { level: 'Core', items: ['3 Kadane variants.', '4 matrix problems.'] },
    { level: 'Stretch', items: ['2 extra medium problems per topic.', 'Upsolve the hardest contest problem.'] },
  ],
  next: {
    cards: [
      { icon: 'LuHash', k: 'Next week', t: 'Strings and hashing: frequency counts, hash maps and sets, anagrams and Contest 2.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Contest 1 submitted and every unsolved problem upsolved.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Revise unordered_map / HashMap from week 1: you will use them every day.' },
    ],
  },
};
