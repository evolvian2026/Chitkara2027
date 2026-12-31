// Tier 1 · Advanced DSA (6th semester), week 4: Binary search, intervals. Lectures 13–16.
module.exports = {
  weekTitle: 'Binary search and intervals',
  outcomes: [
    { icon: 'LuSearch', t: 'Recognise “binary search on the answer” and write a monotonic feasibility check.' },
    { icon: 'LuSplit', t: 'Find the median of two sorted arrays in O(log(min(m, n))) by partitioning.' },
    { icon: 'LuRotateCw', t: 'Search rotated arrays and 2D matrices without off-by-one errors.' },
    { icon: 'LuArrowDownUp', t: 'Write custom comparators and count inversions with merge sort.' },
    { icon: 'LuCalendarRange', t: 'Merge, insert and remove intervals; sit Contest 3.' },
  ],
  roadmap: [
    { icon: 'LuHash', k: 'Week 3', t: 'Hashing, pointers, windows', s: 'Prefix + map, rain water, min window.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Binary search, intervals', s: 'Search on the answer, median, inversions, intervals.' },
    { icon: 'LuLayers', k: 'Week 5', t: 'Stacks, queues, lists', s: 'Monotonic stacks, deques, LRU cache.' },
    { icon: 'LuTrophy', k: 'Weeks 6–16', t: 'Hard patterns to offers', s: 'Graphs, DP, segment trees, mocks.' },
  ],
  body: [
    // ---------------- Lecture 13 ----------------
    { type: 'divider', n: 13, icon: 'LuSearch', topics: ['A template that never loops forever', 'Searching the answer space', 'Capacity to ship packages', 'Koko eating bananas'] },
    {
      type: 'keyidea', icon: 'LuSearch', title: 'Binary search on the answer',
      statement: 'If “can we do it with x?” is false, false, …, true, true as x grows, binary search for the first true.',
      sub: 'You never search the input. You search the range of possible answers, and each guess costs one O(n) check.',
    },
    {
      type: 'code', title: 'One template for “first true”', lang: 'cpp', file: 'template.cpp',
      code: `// smallest x in [lo, hi] with ok(x) true; ok must be monotonic
long long firstTrue(long long lo, long long hi, auto ok) {
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (ok(mid)) hi = mid;      // mid works: answer <= mid
        else lo = mid + 1;          // mid fails: answer > mid
    }
    return lo;
}`,
      points: ['lo < hi, hi = mid, lo = mid + 1: it always ends.', 'lo + (hi − lo) / 2 avoids overflow.', 'For “last true”, flip it and use mid = lo + (hi − lo + 1) / 2.', 'Set hi to a value you know is feasible.'],
    },
    {
      type: 'diagram', title: 'Capacity to ship packages in D days',
      visual: { kind: 'array', rows: [
        { label: 'capacity', values: [10, 11, 12, 13, 14, 15, 16, 17] },
        { label: 'ok?', values: ['✗', '✗', '✗', '✗', '✗', '✓', '✓', '✓'], hot: [5] },
      ], caption: 'weights 1..10, D = 5. Search capacity from max(w) = 10 to sum(w) = 55; the first feasible is 15.' },
      side: { head: 'Why it is monotonic', items: ['A bigger ship never needs more days.', 'lo = heaviest package (must fit).', 'hi = total weight (one day).', 'Check: load greedily, count the days.'] },
    },
    {
      type: 'code', title: 'Ship packages: the feasibility check', lang: 'cpp', file: 'ship.cpp',
      code: `int shipWithinDays(const vector<int>& w, int days) {
    auto ok = [&](long long cap) {
        int used = 1; long long load = 0;
        for (int x : w) {
            if (load + x > cap) { used++; load = 0; }
            load += x;
        }
        return used <= days;
    };
    long long lo = *max_element(w.begin(), w.end());
    long long hi = accumulate(w.begin(), w.end(), 0LL);
    return firstTrue(lo, hi, ok);
}`,
      points: ['Greedy loading is optimal for a fixed capacity.', 'O(n log(sum)) overall.', 'Koko bananas: same shape, ok(k) = hours ≤ h.', 'Split array largest sum: identical to this problem.'],
    },
    {
      type: 'table', title: 'Spot the pattern: binary search on the answer',
      head: ['Problem', 'Answer range', 'ok(x)'],
      widths: [0.3, 0.3, 0.4],
      rows: [
        ['Koko eating bananas', '1 .. max(pile)', 'Σ ceil(pile / x) ≤ h'],
        ['Split array, largest sum', 'max .. sum', 'Can split into ≤ k parts of sum ≤ x'],
        ['Aggressive cows', '0 .. max gap', 'Can place c cows at distance ≥ x (last true)'],
        ['Minimum days for m bouquets', 'min .. max day', 'Bouquets ready by day x ≥ m'],
        ['Kth smallest in a sorted matrix', 'min .. max value', 'Count of values ≤ x ≥ k'],
      ],
      note: 'Phrases like “minimise the maximum” or “maximise the minimum” almost always mean this pattern.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Koko eating bananas: the search range for speed k is:', options: ['0 .. n', '1 .. max(pile)', '1 .. sum(piles)', 'min .. max index'], answer: 1, why: 'Speed max(pile) finishes any pile in one hour; faster never helps.' },
        { q: 'Why does the template use hi = mid, not mid − 1?', options: ['Speed', 'mid itself may be the answer', 'To avoid overflow', 'It is a typo'], answer: 1, why: 'When ok(mid) is true, mid is still a candidate for the first true.' },
      ],
    },
    // ---------------- Lecture 14 ----------------
    { type: 'divider', n: 14, icon: 'LuSplit', topics: ['Median of two sorted arrays', 'Rotated and 2D search', 'Custom comparators', 'Counting inversions'] },
    {
      type: 'diagram', title: 'Median of two sorted arrays: partition, do not merge',
      visual: { kind: 'array', rows: [
        { label: 'A', values: [1, 3, 8, 9, '|', 15], hot: [3] },
        { label: 'B', values: [7, 11, '|', 18, 19, 21, 25], hot: [1] },
      ], caption: 'Left side: 1, 3, 8, 9 and 7, 11 (6 of 11 values). 9 ≤ 18 and 11 ≤ 15, so the cut is valid: median = max(9, 11) = 11.' },
      side: { head: 'The condition', items: ['Cut A at i and B at j with i + j = half.', 'Valid when A[i−1] ≤ B[j] and B[j−1] ≤ A[i].', 'Binary search i on the shorter array.', 'O(log(min(m, n))).'] },
    },
    {
      type: 'code', title: 'Median of two sorted arrays', lang: 'cpp', file: 'median.cpp',
      code: `double findMedian(vector<int>& A, vector<int>& B) {
    if (A.size() > B.size()) swap(A, B);
    int m = A.size(), n = B.size(), half = (m + n + 1) / 2;
    int lo = 0, hi = m;
    while (lo <= hi) {
        int i = (lo + hi) / 2, j = half - i;
        int aL = i ? A[i - 1] : INT_MIN, aR = i < m ? A[i] : INT_MAX;
        int bL = j ? B[j - 1] : INT_MIN, bR = j < n ? B[j] : INT_MAX;
        if (aL <= bR && bL <= aR) {
            if ((m + n) % 2) return max(aL, bL);
            return (max(aL, bL) + (double)min(aR, bR)) / 2;
        }
        if (aL > bR) hi = i - 1; else lo = i + 1;
    }
    return 0;
}`,
      codeW: 8.6,
      points: ['Search the shorter array so j stays in range.', 'INT_MIN / INT_MAX stand in for empty sides.', 'aL > bR: too much of A on the left, move left.', 'A top-company favourite: practise it twice.'],
    },
    {
      type: 'code', title: 'Search in a rotated sorted array', lang: 'cpp', file: 'rotated.cpp',
      code: `int searchRotated(const vector<int>& a, int t) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == t) return mid;
        if (a[lo] <= a[mid]) {                 // left half sorted
            if (a[lo] <= t && t < a[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {                               // right half sorted
            if (a[mid] < t && t <= a[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}
// [4, 5, 6, 7, 0, 1, 2], t = 0 -> 4`,
      codeW: 8.4,
      points: ['One half is always sorted: find which.', 'If t lies in the sorted half, go there.', 'With duplicates, a[lo] == a[mid] forces lo++ (worst O(n)).', '2D sorted matrix: treat it as one array of m·n.'],
    },
    {
      type: 'code', title: 'Custom comparators: largest number', lang: 'cpp', file: 'largest.cpp',
      code: `string largestNumber(vector<int>& a) {
    vector<string> s;
    for (int x : a) s.push_back(to_string(x));
    sort(s.begin(), s.end(), [](const string& x,
                                const string& y) {
        return x + y > y + x;      // "9" + "34" > "34" + "9"
    });
    if (s[0] == "0") return "0";
    string out;
    for (auto& t : s) out += t;
    return out;
}
// [3, 30, 34, 5, 9] -> "9534330"`,
      points: ['The comparator decides which order of two is better.', 'It must be a strict weak ordering, or sort can crash.', 'Never use <= in a comparator.', 'Java: Arrays.sort(arr, (x, y) -> (y + x).compareTo(x + y)).'],
    },
    {
      type: 'code', title: 'Counting inversions with merge sort', lang: 'cpp', file: 'inversions.cpp',
      code: `long long mergeCount(vector<int>& a, int l, int r) {
    if (r - l <= 1) return 0;
    int m = (l + r) / 2;
    long long inv = mergeCount(a, l, m) + mergeCount(a, m, r);
    vector<int> tmp;
    int i = l, j = m;
    while (i < m && j < r) {
        if (a[i] <= a[j]) tmp.push_back(a[i++]);
        else { inv += m - i; tmp.push_back(a[j++]); }
    }
    while (i < m) tmp.push_back(a[i++]);
    while (j < r) tmp.push_back(a[j++]);
    copy(tmp.begin(), tmp.end(), a.begin() + l);
    return inv;
}
// [8, 4, 2, 1] -> 6`,
      codeW: 8.4,
      points: ['An inversion: i < j with a[i] > a[j].', 'When a right element wins, every left element left over is bigger: add m − i.', 'O(n log n) versus O(n²).', 'Same idea counts “reverse pairs” (a[i] > 2·a[j]).'],
    },
    {
      type: 'quiz', questions: [
        { q: 'Median of two arrays: which array do we binary search?', options: ['The longer one', 'The shorter one', 'Both', 'The merged one'], answer: 1, why: 'Searching the shorter array keeps j = half − i inside the longer array.' },
        { q: 'A comparator that returns a <= b can:', options: ['Sort faster', 'Break sort (not a strict ordering)', 'Sort descending', 'Remove duplicates'], answer: 1, why: 'Comparators must be strict; <= can cause undefined behaviour in std::sort.' },
      ],
    },
    // ---------------- Lecture 15 ----------------
    { type: 'divider', n: 15, icon: 'LuCalendarRange', topics: ['Sort by start, then sweep', 'Merge intervals', 'Insert an interval', 'Non-overlapping intervals'] },
    {
      type: 'diagram', title: 'Merging intervals',
      visual: { kind: 'gantt', unit: 'units', bars: [
        { t: '[1, 3]', start: 1, dur: 2, tone: 'sky' },
        { t: '[2, 6]', start: 2, dur: 4, tone: 'sky' },
        { t: '[8, 10]', start: 8, dur: 2, tone: 'sky' },
        { t: '[9, 12]', start: 9, dur: 3, tone: 'sky' },
        { t: '[15, 18]', start: 15, dur: 3, tone: 'sky' },
        { t: 'merged [1, 6]', start: 1, dur: 5, tone: 'good' },
        { t: 'merged [8, 12]', start: 8, dur: 4, tone: 'good' },
        { t: 'merged [15, 18]', start: 15, dur: 3, tone: 'good' },
      ] },
      side: { head: 'After sorting by start', items: ['[1,3] and [2,6] overlap: merge to [1,6].', '[8,10] and [9,12] overlap: [8,12].', '[15,18] stands alone.', 'Result: [1,6], [8,12], [15,18].'] },
    },
    {
      type: 'code', title: 'Merge intervals', lang: 'cpp', file: 'merge_intervals.cpp',
      code: `using VVI = vector<vector<int>>;
VVI mergeIntervals(VVI iv) {
    sort(iv.begin(), iv.end());          // by start
    VVI out;
    for (auto& cur : iv) {
        if (out.empty() || out.back()[1] < cur[0])
            out.push_back(cur);          // no overlap
        else
            out.back()[1] = max(out.back()[1], cur[1]);
    }
    return out;
}`,
      points: ['Sort by start; then overlaps sit next to each other.', 'Overlap when the last end ≥ the current start.', 'Take the max end: [1,10] swallows [2,3].', 'O(n log n) for the sort, O(n) for the sweep.'],
    },
    {
      type: 'compare', title: 'Two more interval classics', vs: false,
      cols: [
        { head: 'Insert interval (sorted input)', icon: 'LuPlus', tone: 'acc', items: ['Copy intervals ending before the new one', 'Merge every interval that overlaps it', 'Copy the rest', 'O(n), no sort needed'] },
        { head: 'Non-overlapping intervals', icon: 'LuScissors', tone: 'good', items: ['Minimum removals to stop overlaps', 'Sort by END, keep greedily', 'Remove = n − kept', 'Same as activity selection'] },
      ],
      verdict: 'Merging sorts by start. Choosing the most non-overlapping intervals sorts by end.',
    },
    {
      type: 'code', title: 'Non-overlapping intervals (greedy by end)', lang: 'cpp', file: 'erase_overlap.cpp',
      code: `int eraseOverlap(vector<vector<int>> iv) {
    sort(iv.begin(), iv.end(),
         [](auto& a, auto& b) { return a[1] < b[1]; });
    int kept = 0;
    long long end = LLONG_MIN;
    for (auto& x : iv) {
        if (x[0] >= end) {      // fits after the last kept
            kept++;
            end = x[1];
        }
    }
    return (int)iv.size() - kept;
}
// [[1,2],[2,3],[3,4],[1,3]] -> 1`,
      points: ['Finishing earliest leaves the most room.', 'Exchange argument: swapping in an earlier-ending interval never hurts.', 'Touching ends ([1,2], [2,3]) do not overlap here.', 'Meeting rooms II needs a min-heap of end times.'],
    },
    {
      type: 'mistakes', title: 'Binary search and interval mistakes',
      items: [
        { bad: 'while (lo <= hi) with hi = mid: infinite loop.', fix: 'Pair lo < hi with hi = mid; pair lo <= hi with hi = mid − 1.' },
        { bad: 'A feasibility check that is not monotonic.', fix: 'Prove that if x works, x + 1 works too, before searching.' },
        { bad: 'Merging intervals without sorting first.', fix: 'Always sort by start.' },
        { bad: 'Unclear whether [1,2] and [2,3] overlap.', fix: 'Read the statement; it decides > vs ≥.' },
      ],
    },
    // ---------------- Lecture 16 ----------------
    { type: 'divider', n: 16, icon: 'LuTrophy', topics: ['Contest 3 format', 'Editorial walk-through', 'Pattern summary', 'Your mistake log'] },
    {
      type: 'table', title: 'Contest 3: what to expect',
      head: ['Item', 'Detail'],
      widths: [0.26, 0.74],
      firstBold: true,
      rows: [
        ['Format', '60 minutes, 4 problems, recruiter-style platform, AI-free'],
        ['Topics', 'Weeks 1–4, weighted to binary search, sorting and intervals'],
        ['Watch for', '“Minimise the maximum”, large answer ranges, overflow in checks'],
        ['After', 'Editorial, a pattern summary, and every unsolved problem upsolved'],
      ],
    },
    {
      type: 'cards', title: 'Pattern summary for week 4',
      cards: [
        { icon: 'LuSearch', head: '“Minimise the maximum”', text: 'Binary search on the answer with a greedy check.' },
        { icon: 'LuSplit', head: 'Two sorted arrays', text: 'Partition with binary search, never merge.', tone: 'sky' },
        { icon: 'LuArrowDownUp', head: '“Count pairs with i < j and…”', text: 'Merge sort counting.', tone: 'good' },
        { icon: 'LuCalendarRange', head: 'Overlapping ranges', text: 'Sort by start to merge; by end to choose.', tone: 'warn' },
      ],
    },
    {
      type: 'lab', title: 'Upsolve and log', ref: 'L16 practice', time: 'After the contest',
      goal: 'Turn Contest 3 into patterns you will spot instantly.',
      steps: [
        'Upsolve every unsolved problem; write the ok(x) function in words before coding.',
        'Log each mistake: pattern, key observation, and the bug (off-by-one, overflow, wrong sort key).',
        'Solve 4 binary-search-on-answer problems and 4 interval problems from the list.',
        'Explain the median-of-two-arrays partition to a partner without notes.',
      ],
      deliver: 'Contest 3 upsolved and the mistake log updated.',
      visual: { kind: 'terminal', title: 'mistakes.md', lines: ['C3-P2 split array   BS on answer', '  bug: hi = sum - 1, lost answer', 'C3-P4 intervals     sort by end', '  missed: sorted by start'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'To keep the most non-overlapping meetings, sort by:', options: ['Start time', 'End time', 'Length', 'Input order'], answer: 1, why: 'Finishing earliest leaves the most room for the rest.' },
        { q: '“Maximise the minimum distance” usually means:', options: ['DP', 'Binary search on the answer (last true)', 'Two pointers', 'A heap'], answer: 1, why: 'Feasibility is monotonic in the distance, so search for the last true.' },
      ],
    },
  ],
  recap: [
    'Binary search on the answer: a monotonic ok(x), a safe range and one template for “first true”.',
    'Median of two sorted arrays: binary search a partition of the shorter array.',
    'Rotated arrays: one half is always sorted; go there if the target fits.',
    'Comparators must be strict; merge sort counts inversions in O(n log n).',
    'Intervals: sort by start to merge, by end to keep the most.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Write the first-true template from memory.', '2 rotated-array searches.'] },
    { level: 'Core', items: ['4 binary-search-on-answer problems.', '4 interval problems.'] },
    { level: 'Stretch', items: ['Median of two sorted arrays and count inversions.', 'Upsolve Contest 3 and log mistakes.'] },
  ],
  next: {
    cards: [
      { icon: 'LuLayers', k: 'Next week', t: 'Stacks, queues and lists: monotonic stacks, deques and expressions, hard linked lists, LRU cache; Contest 4.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Contest 3 sat, upsolved and logged.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Revise stack, deque and list syntax in your language.' },
    ],
  },
};
