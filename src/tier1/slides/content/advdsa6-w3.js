// Tier 1 · Advanced DSA (6th semester), week 3: Hashing, pointers, windows. Lectures 9–12.
module.exports = {
  weekTitle: 'Hashing, pointers and windows',
  outcomes: [
    { icon: 'LuHash', t: 'Combine prefix sums with a hash map to count subarrays with sum k in O(n), negatives included.' },
    { icon: 'LuLink', t: 'Find the longest consecutive sequence in O(n) with a hash set.' },
    { icon: 'LuDroplets', t: 'Solve trapping rain water three ways and explain why two pointers work.' },
    { icon: 'LuMoveHorizontal', t: 'Solve minimum window substring and “exactly k” problems with the at-most trick.' },
    { icon: 'LuTrophy', t: 'Sit Contest 2, then upsolve and log every mistake by pattern.' },
  ],
  roadmap: [
    { icon: 'LuType', k: 'Week 2', t: 'Arrays and strings, advanced', s: 'Difference arrays, Kadane variants, KMP, Z, hashing.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Hashing, pointers, windows', s: 'Prefix + map, rain water, 4-sum, min window.' },
    { icon: 'LuSearch', k: 'Week 4', t: 'Binary search, intervals', s: 'Search on the answer, median of two arrays, merging.' },
    { icon: 'LuTrophy', k: 'Weeks 5–16', t: 'Hard patterns to offers', s: 'Graphs, DP, segment trees, mock OAs and interviews.' },
  ],
  body: [
    // ---------------- Lecture 9 ----------------
    { type: 'divider', n: 9, icon: 'LuHash', topics: ['Prefix sums meet hash maps', 'Subarray sum equals k', 'Variants: divisible by k, equal 0s and 1s', 'Longest consecutive sequence'] },
    {
      type: 'keyidea', icon: 'LuHash', title: 'The prefix-sum + map idea',
      statement: 'sum(i+1..j) = P[j] − P[i]. So a subarray ending at j sums to k exactly when P[j] − k has appeared before.',
      sub: 'Store how often each prefix sum has appeared. One pass, O(n), and it works with negative numbers, where sliding windows fail.',
    },
    {
      type: 'diagram', title: 'Counting subarrays with sum k',
      visual: { kind: 'array', rows: [
        { label: 'a', values: [1, 2, 1, -1, 2, 1] },
        { label: 'P', values: [1, 3, 4, 3, 5, 6], hot: [1, 2, 3, 5] },
      ], caption: 'k = 3. Highlighted ends add to the count. At P = 6, 6 − 3 = 3 was seen twice: +2. At P = 5, 2 was never seen.' },
      side: { head: 'Map of prefix counts', items: ['Start with {0: 1}: the empty prefix.', 'For each P[j], add count[P[j] − k] to the answer.', 'Then record P[j] in the map.', 'Total here: 5 subarrays.'] },
    },
    {
      type: 'code', title: 'Subarray sum equals k', lang: 'cpp', file: 'subarray_k.cpp',
      code: `long long countSubarrays(const vector<int>& a, long long k) {
    unordered_map<long long, int> seen;
    seen[0] = 1;                       // empty prefix
    long long prefix = 0, count = 0;
    for (int x : a) {
        prefix += x;
        auto it = seen.find(prefix - k);
        if (it != seen.end()) count += it->second;
        seen[prefix]++;
    }
    return count;
}
// [1, 2, 1, -1, 2, 1], k = 3 -> 5`,
      points: ['seen[0] = 1 counts subarrays that start at index 0.', 'Look up before inserting.', 'Use long long: prefix sums overflow int easily.', 'O(n) time and O(n) space.'],
    },
    {
      type: 'table', title: 'The same trick, different keys',
      head: ['Problem', 'Key stored in the map', 'Look for'],
      widths: [0.38, 0.34, 0.28],
      rows: [
        ['Count subarrays with sum k', 'Prefix sum → count', 'P − k'],
        ['Longest subarray with sum k', 'Prefix sum → first index', 'P − k'],
        ['Subarray sum divisible by k', '((P % k) + k) % k → count', 'Same remainder'],
        ['Equal 0s and 1s', 'Prefix with 0 as −1 → first index', 'Same prefix'],
        ['Count subarrays with XOR k', 'Prefix XOR → count', 'P ^ k'],
      ],
      note: 'For “longest”, store the FIRST index of each prefix and never overwrite it.',
    },
    {
      type: 'code', title: 'Longest consecutive sequence in O(n)', lang: 'cpp', file: 'consecutive.cpp',
      code: `int longestConsecutive(const vector<int>& a) {
    unordered_set<int> s(a.begin(), a.end());
    int best = 0;
    for (int x : s) {
        if (s.count(x - 1)) continue;   // not a run start
        int len = 1;
        while (s.count(x + len)) len++;
        best = max(best, len);
    }
    return best;
}
// [100, 4, 200, 1, 3, 2] -> 4 (1, 2, 3, 4)`,
      points: ['Only start counting at the first number of a run.', 'Each number is visited at most twice: O(n).', 'Sorting would be O(n log n); interviewers ask for O(n).', 'Duplicates vanish in the set.'],
    },
    {
      type: 'mistakes', title: 'Hash-map pattern mistakes',
      items: [
        { bad: 'Forgetting seen[0] = 1.', fix: 'Without it, subarrays starting at index 0 are missed.' },
        { bad: 'Using a sliding window when values can be negative.', fix: 'Windows need monotonic sums; use prefix + map.' },
        { bad: 'In C++, % of a negative prefix gives a negative remainder.', fix: 'Normalise: ((p % k) + k) % k.' },
        { bad: 'unordered_map hacked to O(n) per lookup on Codeforces.', fix: 'Use a custom hash (splitmix64) or a sorted approach.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Why does seen start as {0: 1}?', options: ['Speed', 'To count subarrays starting at index 0', 'To avoid overflow', 'Maps cannot be empty'], answer: 1, why: 'P[j] − k = 0 means the whole prefix a[0..j] sums to k.' },
        { q: 'Longest consecutive sequence in O(n) needs:', options: ['Sorting', 'A hash set and run starts', 'Two pointers', 'A heap'], answer: 1, why: 'Start a count only where x − 1 is absent; each value is touched O(1) times.' },
      ],
    },
    // ---------------- Lecture 10 ----------------
    { type: 'divider', n: 10, icon: 'LuDroplets', topics: ['Trapping rain water', 'Prefix max to two pointers', 'Four-sum without duplicates', 'Proving a pointer move is safe'] },
    {
      type: 'diagram', title: 'Trapping rain water',
      visual: { kind: 'chart', type: 'bar', data: [
        { name: 'height', labels: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'], values: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] },
      ], yTitle: 'Height' },
      side: { head: 'Water above bar i', items: ['= min(max left, max right) − height[i].', 'Bar 5: min(2, 3) − 0 = 2 units.', 'Total for this array: 6 units.', 'The classic hard array problem in interviews.'] },
    },
    {
      type: 'compare', title: 'Three solutions', vs: false,
      cols: [
        { head: 'Brute force', icon: 'LuTurtle', tone: 'warn', items: ['Scan left and right for each bar', 'O(n²) time, O(1) space', 'Fails for n = 10⁵'] },
        { head: 'Prefix and suffix max', icon: 'LuLayers', tone: 'sky', items: ['Precompute leftMax[] and rightMax[]', 'O(n) time, O(n) space', 'Easiest to explain first'] },
        { head: 'Two pointers', icon: 'LuArrowLeftRight', tone: 'good', items: ['Move the side with the smaller max', 'O(n) time, O(1) space', 'The answer interviewers want'] },
      ],
      verdict: 'In an interview, say the O(n²) idea, code the prefix-max version, then improve to two pointers.',
    },
    {
      type: 'code', title: 'Trapping rain water with two pointers', lang: 'cpp', file: 'trap.cpp',
      code: `long long trap(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1;
    int leftMax = 0, rightMax = 0;
    long long water = 0;
    while (l < r) {
        if (h[l] < h[r]) {
            leftMax = max(leftMax, h[l]);
            water += leftMax - h[l];
            l++;
        } else {
            rightMax = max(rightMax, h[r]);
            water += rightMax - h[r];
            r--;
        }
    }
    return water;
}`,
      points: ['If h[l] < h[r], the right side has a wall at least h[r] > h[l].', 'So the left bar’s water depends only on leftMax.', 'That proof is what makes the move safe.', '[0,1,0,2,1,0,1,3,2,1,2,1] → 6.'],
    },
    {
      type: 'code', title: 'Four-sum: sort, two loops, two pointers', lang: 'cpp', file: 'four_sum.cpp',
      code: `VVI fourSum(vector<int> a, long long t) {
    sort(a.begin(), a.end());
    VVI out; int n = a.size();
    for (int i = 0; i < n; i++) {
        if (i && a[i] == a[i - 1]) continue;
        for (int j = i + 1; j < n; j++) {
            if (j > i + 1 && a[j] == a[j - 1]) continue;
            int l = j + 1, r = n - 1;
            while (l < r) {
                long long s = 0LL + a[i] + a[j] + a[l] + a[r];
                if (s < t) l++;
                else if (s > t) r--;
                else {
                    out.push_back({a[i], a[j], a[l], a[r]});
                    do l++; while (l < r && a[l] == a[l - 1]);
                    r--;
                }
            }
        }
    }
    return out;
}`,
      codeW: 8.6,
      points: ['O(n³): fine for n ≤ 200 (the usual limit).', 'Skip duplicates at every level (VVI = vector<vector<int>>).', 'Cast to long long: four values near 10⁹ overflow int.', 'k-sum generalises with recursion.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'Trapping rain water: if h[l] < h[r], we can settle bar l because:', options: ['h[l] is the tallest', 'A wall ≥ h[r] exists on the right', 'leftMax is 0', 'The array is sorted'], answer: 1, why: 'The right side already has a taller wall, so leftMax alone limits the water at l.' },
        { q: 'Four-sum with values up to 10⁹ needs:', options: ['int sums', 'long long sums', 'double sums', 'No sums'], answer: 1, why: 'Four values near 10⁹ add up to about 4 × 10⁹, beyond int.' },
      ],
    },
    // ---------------- Lecture 11 ----------------
    { type: 'divider', n: 11, icon: 'LuMoveHorizontal', topics: ['Minimum window substring', 'The need/have counter', 'Exactly k = at most k − at most (k − 1)', 'Choosing window vs prefix map'] },
    {
      type: 'diagram', title: 'Minimum window substring',
      visual: { kind: 'array', values: ['A', 'D', 'O', 'B', 'E', 'C', 'O', 'D', 'E', 'B', 'A', 'N', 'C'], window: [9, 12], pointers: [{ i: 9, t: 'L' }, { i: 12, t: 'R' }], caption: 's = ADOBECODEBANC, t = ABC. Smallest window containing A, B and C: "BANC".' },
      side: { head: 'The plan', items: ['Grow R until the window has every needed letter.', 'Then shrink L while it still does, recording the length.', 'need = how many letters of t are still missing.', 'O(|s| + |t|).'] },
    },
    {
      type: 'code', title: 'Minimum window substring', lang: 'cpp', file: 'min_window.cpp',
      code: `string minWindow(const string& s, const string& t) {
    vector<int> cnt(128, 0);
    for (char c : t) cnt[c]++;
    int need = t.size(), best = INT_MAX, start = 0, l = 0;
    int n = s.size();
    for (int r = 0; r < n; r++) {
        if (cnt[s[r]]-- > 0) need--;     // a useful char
        while (need == 0) {              // valid: shrink
            if (r - l + 1 < best) best = r - l + 1, start = l;
            if (++cnt[s[l]] > 0) need++; // lost a needed char
            l++;
        }
    }
    return best == INT_MAX ? "" : s.substr(start, best);
}`,
      codeW: 8.6,
      points: ['cnt[c] > 0 means c is still needed.', 'Characters not in t go negative and never count.', 'Record inside the shrink loop: shortest valid.', 'Covers duplicates in t (AABC needs two As).'],
    },
    {
      type: 'keyidea', icon: 'LuSigma', title: 'Exactly k = at most k − at most (k − 1)',
      statement: 'Windows count “at most k” easily. Subtract two of them to count “exactly k”.',
      sub: 'Subarrays with exactly k distinct values, exactly k odd numbers, binary subarrays with sum k: all the same trick.',
    },
    {
      type: 'code', title: 'Subarrays with exactly k distinct values', lang: 'cpp', file: 'exactly_k.cpp',
      code: `long long atMost(const vector<int>& a, int k) {
    unordered_map<int, int> cnt;
    long long total = 0;
    int l = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        if (cnt[a[r]]++ == 0) k--;
        while (k < 0) {
            if (--cnt[a[l]] == 0) k++;
            l++;
        }
        total += r - l + 1;   // windows ending at r
    }
    return total;
}

long long exactly(const vector<int>& a, int k) {
    return atMost(a, k) - atMost(a, k - 1);
}`,
      points: ['r − l + 1 counts every valid window ending at r.', 'Here k tracks how many new values may still be added.', '[1, 2, 1, 2, 3], k = 2 → 7.', 'Two O(n) passes.'],
    },
    {
      type: 'table', title: 'Window or prefix map?',
      head: ['Situation', 'Use', 'Why'],
      widths: [0.42, 0.24, 0.34],
      rows: [
        ['All values ≥ 0, sum condition', 'Sliding window', 'Sum grows as the window grows'],
        ['Negatives allowed, sum = k', 'Prefix sum + map', 'No monotonic property'],
        ['Count of distinct values, at most k', 'Sliding window', 'Distinct count grows with the window'],
        ['Exactly k of anything', 'atMost(k) − atMost(k − 1)', 'Exactly is not monotonic'],
        ['Shortest subarray, sum ≥ k, negatives', 'Prefix + monotonic deque', 'Covered in week 8'],
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Count subarrays with sum exactly k, values can be negative:', options: ['Sliding window', 'Prefix sum + map', 'Two pointers on sorted data', 'Binary search'], answer: 1, why: 'Negatives break window monotonicity; the prefix map handles them.' },
        { q: 'Exactly 3 distinct values equals:', options: ['atMost(3)', 'atMost(3) − atMost(2)', 'atMost(4) − atMost(3)', 'atMost(3) × 2'], answer: 1, why: 'Windows with ≤ 3 distinct minus those with ≤ 2 leave exactly 3.' },
      ],
    },
    // ---------------- Lecture 12 ----------------
    { type: 'divider', n: 12, icon: 'LuTrophy', topics: ['Contest 2 format', 'Editorial walk-through', 'Pattern summary', 'Your mistake log'] },
    {
      type: 'table', title: 'Contest 2: what to expect',
      head: ['Item', 'Detail'],
      widths: [0.26, 0.74],
      firstBold: true,
      rows: [
        ['Format', '60 minutes, 4 problems, recruiter-style platform, AI-free'],
        ['Topics', 'Weeks 1–3: arrays, strings, hashing, pointers and windows'],
        ['Difficulty', 'One medium, two medium-hard, one hard'],
        ['After', 'Editorial, a pattern summary, and every unsolved problem upsolved'],
      ],
    },
    {
      type: 'cards', title: 'The pattern summary for weeks 1–3',
      cards: [
        { icon: 'LuHash', head: 'Sum or XOR equals k', text: 'Prefix + map; negatives are fine.' },
        { icon: 'LuArrowLeftRight', head: 'Pairs in sorted data', text: 'Two pointers; prove each move.', tone: 'sky' },
        { icon: 'LuMoveHorizontal', head: 'Longest / shortest with a rule', text: 'Window; exactly k via at-most.', tone: 'good' },
        { icon: 'LuType', head: 'Pattern in text', text: 'KMP, Z or rolling hash.', tone: 'warn' },
      ],
    },
    {
      type: 'lab', title: 'Upsolve and log', ref: 'L12 practice', time: 'After the contest',
      goal: 'Turn every missed problem into a pattern you will recognise next time.',
      steps: [
        'Upsolve each unsolved problem without looking at code; read the editorial idea only if stuck for 30 minutes.',
        'Log: problem, pattern, the key observation, and why you missed it.',
        'Re-solve one of last week’s problems from memory in under 20 minutes.',
        'Solve 4 hash-map, 3 pointer and 3 window problems from the practice list.',
      ],
      deliver: 'Contest 2 upsolved and the mistake log updated in your repository.',
      visual: { kind: 'terminal', title: 'mistakes.md', lines: ['C2-P3 subarray sum k  prefix+map', '  missed: tried a window;', '  values were negative', 'C2-P4 min window      need counter', '  missed: duplicates in t'] },
    },
  ],
  recap: [
    'Prefix sum + hash map counts subarrays with sum k in O(n), negatives included; start the map with {0: 1}.',
    'Longest consecutive sequence: a hash set, counting only from run starts.',
    'Trapping rain water: move the side with the smaller maximum; that wall is the limit.',
    'Minimum window substring: grow until valid, shrink while valid, record inside the shrink.',
    'Exactly k = atMost(k) − atMost(k − 1).',
  ],
  practice: [
    { level: 'Warm-up', items: ['4 hash-map pattern problems.', 'Re-solve two-sum and three-sum from memory.'] },
    { level: 'Core', items: ['3 hard two-pointer problems.', '3 hard sliding-window problems.'] },
    { level: 'Stretch', items: ['Upsolve every Contest 2 problem.', 'Log each mistake by pattern.'] },
  ],
  next: {
    cards: [
      { icon: 'LuSearch', k: 'Next week', t: 'Binary search on the answer, median of two sorted arrays, custom sorting and intervals; Contest 3.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Contest 2 sat, upsolved and logged.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Write lower_bound from scratch without looking it up.' },
    ],
  },
};
