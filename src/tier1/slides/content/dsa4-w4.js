// Tier 1 · Data Structures and Algorithms, week 4: Two pointers and sliding windows. Lectures 16–20.
module.exports = {
  weekTitle: 'Two pointers and sliding windows',
  outcomes: [
    { icon: 'LuArrowLeftRight', t: 'Move pointers from both ends to solve pair-sum, container and de-duplication problems in O(n).' },
    { icon: 'LuArrowRight', t: 'Use same-direction pointers for three-sum, merging sorted arrays and the Dutch national flag.' },
    { icon: 'LuRectangleHorizontal', t: 'Slide a fixed window of size k, updating the answer in O(1) per step.' },
    { icon: 'LuMoveHorizontal', t: 'Grow and shrink a variable window to find the longest or shortest valid range.' },
    { icon: 'LuTrophy', t: 'Sit Contest 3 and upsolve every problem you missed.' },
  ],
  roadmap: [
    { icon: 'LuHash', k: 'Week 3', t: 'Strings and hashing', s: 'Frequency arrays, maps, sets, patterns, Contest 2.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Two pointers and windows', s: 'Pairs, three-sum, fixed and variable windows, Contest 3.' },
    { icon: 'LuSearch', k: 'Week 5', t: 'Searching and sorting', s: 'Binary search, merge sort, quick sort.' },
    { icon: 'LuTrophy', k: 'Weeks 6–16', t: 'Patterns to placement', s: 'Recursion, lists, stacks, trees, graphs, DP, mocks.' },
  ],
  body: [
    // ---------------- Lecture 16 ----------------
    { type: 'divider', n: 16, icon: 'LuArrowLeftRight', topics: ['Why two pointers beat two loops', 'Pair sum in a sorted array', 'Container with most water', 'Removing duplicates in place'] },
    {
      type: 'keyidea', icon: 'LuArrowLeftRight', title: 'The two-pointer idea',
      statement: 'Each step throws away a whole row of pairs, so n² pairs are checked in n steps.',
      sub: 'It works when the array is sorted, or when moving one pointer can only make things better or worse in a known direction.',
    },
    {
      type: 'diagram', title: 'Pair sum in a sorted array',
      visual: { kind: 'array', values: [1, 3, 4, 6, 8, 11, 15], pointers: [{ i: 1, t: 'L' }, { i: 5, t: 'R' }], hot: [1, 5], caption: 'target = 14: 3 + 11 = 14, found.' },
      side: { head: 'How the pointers move', items: ['L at 0, R at 6: 1 + 15 = 16 > 14, so R moves left.', 'L at 0, R at 5: 1 + 11 = 12 < 14, so L moves right.', 'L at 1, R at 5: 3 + 11 = 14: found.', 'Sum too big: R−−. Too small: L++.'] },
    },
    {
      type: 'code', title: 'Pair sum with two pointers', lang: 'cpp', file: 'pair_sum.cpp',
      code: `pair<int, int> pairSum(const vector<int>& a, int target) {
    int l = 0, r = (int)a.size() - 1;
    while (l < r) {
        int s = a[l] + a[r];
        if (s == target) return {l, r};
        if (s < target) l++;     // need a bigger sum
        else r--;                // need a smaller sum
    }
    return {-1, -1};
}`,
      points: ['Needs a sorted array: sort first if allowed (O(n log n)).', 'O(n) time, O(1) space, versus O(n) space for the hash-map version.', 'Moving r left is safe: a[r] is too big with every remaining l.', 'Use long long if the sum can overflow int.'],
    },
    {
      type: 'diagram', title: 'Container with most water',
      visual: { kind: 'chart', type: 'bar', data: [{ name: 'height', labels: ['0', '1', '2', '3', '4', '5', '6', '7', '8'], values: [1, 8, 6, 2, 5, 4, 8, 3, 7] }], yTitle: 'Height' },
      side: { head: 'Best pair: lines 1 and 8', items: ['Area = min(height) × distance.', 'min(8, 7) × 7 = 49.', 'Always move the shorter line: the taller one can never do better with a narrower gap.', 'O(n) instead of checking all pairs.'] },
    },
    {
      type: 'code', title: 'Container with most water', lang: 'cpp', file: 'container.cpp',
      code: `int maxArea(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1, best = 0;
    while (l < r) {
        int area = min(h[l], h[r]) * (r - l);
        best = max(best, area);
        if (h[l] < h[r]) l++;
        else r--;
    }
    return best;
}
// [1, 8, 6, 2, 5, 4, 8, 3, 7] -> 49`,
      points: ['The shorter line limits the area.', 'Moving the taller line can only shrink width and keep the same limit.', 'So the shorter line is finished: move it.', 'A classic interview “prove why it works” question.'],
    },
    {
      type: 'code', title: 'Remove duplicates from a sorted array', lang: 'java', file: 'Dedup.java',
      code: `// returns the new length; a[0..k-1] holds the unique values
static int removeDuplicates(int[] a) {
    if (a.length == 0) return 0;
    int k = 1;                        // next write position
    for (int i = 1; i < a.length; i++) {
        if (a[i] != a[k - 1]) {
            a[k] = a[i];
            k++;
        }
    }
    return k;
}
// [1, 1, 2, 3, 3, 3, 4] -> 4, a = [1, 2, 3, 4, ...]`,
      points: ['Reader i scans everything; writer k keeps the answer.', 'Same pattern as “move zeros” from week 2.', 'Allow each value twice: compare with a[k − 2].', 'O(n) time, O(1) extra space.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'Pair sum on an unsorted array, no extra memory allowed:', options: ['Two pointers directly', 'Sort, then two pointers', 'Hash map', 'Binary search only'], answer: 1, why: 'Two pointers need sorted order; a hash map needs O(n) memory.' },
        { q: 'In container with most water, which pointer moves?', options: ['The taller line', 'The shorter line', 'Both', 'Always the left'], answer: 1, why: 'The shorter line limits the area; it cannot do better with a narrower gap.' },
      ],
    },
    // ---------------- Lecture 17 ----------------
    { type: 'divider', n: 17, icon: 'LuArrowRight', topics: ['Three-sum without duplicates', 'Merging two sorted arrays', 'Dutch national flag', 'Choosing the pointer direction'] },
    {
      type: 'steps', title: 'Three-sum: reduce to pair sum',
      steps: [
        { icon: 'LuArrowDownUp', head: 'Sort', text: 'Sort the array: O(n log n).' },
        { icon: 'LuPin', head: 'Fix one', text: 'For each i, look for a pair summing to −a[i].' },
        { icon: 'LuArrowLeftRight', head: 'Two pointers', text: 'Run pair sum on the part after i.' },
        { icon: 'LuCopyX', head: 'Skip repeats', text: 'Skip equal values for i, L and R to avoid duplicate triples.' },
      ],
    },
    {
      type: 'code', title: 'Three-sum in O(n²)', lang: 'cpp', file: 'three_sum.cpp',
      code: `vector<vector<int>> threeSum(vector<int> a) {
    sort(a.begin(), a.end());
    vector<vector<int>> out;
    int n = a.size();
    for (int i = 0; i < n - 2; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;
        int l = i + 1, r = n - 1;
        while (l < r) {
            int s = a[i] + a[l] + a[r];
            if (s < 0) l++;
            else if (s > 0) r--;
            else {
                out.push_back({a[i], a[l], a[r]});
                while (l < r && a[l] == a[l + 1]) l++;
                while (l < r && a[r] == a[r - 1]) r--;
                l++; r--;
            }
        }
    }
    return out;
}`,
      codeW: 8.2,
      points: ['O(n²): n choices of i, O(n) pair search each.', 'Skipping duplicates is where most solutions fail.', 'Four-sum adds one more loop: O(n³).', 'Brute force O(n³) fails for n = 3000.'],
    },
    {
      type: 'code', title: 'Merge two sorted arrays', lang: 'cpp', file: 'merge.cpp',
      code: `vector<int> mergeSorted(const vector<int>& a,
                        const vector<int>& b) {
    vector<int> out;
    out.reserve(a.size() + b.size());
    size_t i = 0, j = 0;
    while (i < a.size() && j < b.size())
        out.push_back(a[i] <= b[j] ? a[i++] : b[j++]);
    while (i < a.size()) out.push_back(a[i++]);
    while (j < b.size()) out.push_back(b[j++]);
    return out;
}
// [1, 4, 7] + [2, 3, 9] -> [1, 2, 3, 4, 7, 9]`,
      points: ['One pointer per array; take the smaller head.', 'Copy whatever is left at the end.', 'O(n + m): the heart of merge sort next week.', 'In place into a: fill from the back.'],
    },
    {
      type: 'diagram', title: 'Dutch national flag: sort 0s, 1s and 2s in one pass',
      visual: { kind: 'array', rows: [
        { label: 'before', values: [2, 0, 2, 1, 1, 0] },
        { label: 'after', values: [0, 0, 1, 1, 2, 2], hot: [0, 1, 4, 5] },
      ], caption: 'Three pointers: low, mid and high.' },
      side: { head: 'Rules for a[mid]', items: ['0: swap with low; low++, mid++.', '1: leave it; mid++.', '2: swap with high; high−− (do not move mid).', 'Stop when mid passes high.'] },
    },
    {
      type: 'code', title: 'Dutch national flag', lang: 'java', file: 'SortColors.java',
      code: `static void sortColors(int[] a) {
    int low = 0, mid = 0, high = a.length - 1;
    while (mid <= high) {
        if (a[mid] == 0) swap(a, low++, mid++);
        else if (a[mid] == 1) mid++;
        else swap(a, mid, high--);
    }
}

static void swap(int[] a, int i, int j) {
    int t = a[i]; a[i] = a[j]; a[j] = t;
}`,
      points: ['After a swap with high, the new a[mid] is unchecked: stay.', 'One pass, O(1) space: better than counting twice.', 'The same partition idea powers quick sort.', 'Asked often in service-company OAs.'],
    },
    {
      type: 'table', title: 'Which pointer pattern?',
      head: ['Pattern', 'Pointers start', 'Typical problems'],
      widths: [0.26, 0.3, 0.44],
      rows: [
        ['Opposite ends', 'L = 0, R = n − 1', 'Pair sum, palindrome, container, trapping water'],
        ['Reader and writer', 'Both at the start', 'Remove duplicates, move zeros, compress'],
        ['One per array', 'Start of each array', 'Merge sorted arrays, intersection'],
        ['Three regions', 'low, mid, high', 'Dutch flag, partition around a pivot'],
        ['Fast and slow', 'Both at the start, different speeds', 'Cycle detection (linked lists, week 7)'],
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Three-sum with sorting and two pointers runs in:', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'], answer: 2, why: 'Sorting is O(n log n); the outer loop times the O(n) pair search is O(n²).' },
        { q: 'Dutch flag: after swapping a[mid] with a[high], mid should:', options: ['Increase', 'Stay', 'Decrease', 'Reset to 0'], answer: 1, why: 'The value swapped in from high has not been checked yet.' },
      ],
    },
    // ---------------- Lecture 18 ----------------
    { type: 'divider', n: 18, icon: 'LuRectangleHorizontal', topics: ['Fixed windows of size k', 'Add one, remove one', 'Window averages', 'First negative in each window'] },
    {
      type: 'diagram', title: 'A fixed window slides one step at a time',
      visual: { kind: 'array', values: [2, 1, 5, 1, 3, 2, 6, 1], window: [2, 4], pointers: [{ i: 2, t: 'start' }, { i: 4, t: 'end' }], caption: 'k = 3. Window sum = 5 + 1 + 3 = 9.' },
      side: { head: 'Slide, do not recompute', items: ['Add the element entering on the right.', 'Subtract the element leaving on the left.', 'O(1) per step, O(n) in total.', 'Recomputing each window is O(n·k).'] },
    },
    {
      type: 'code', title: 'Maximum sum of k consecutive elements', lang: 'cpp', file: 'max_k.cpp',
      code: `long long maxSumK(const vector<int>& a, int k) {
    long long sum = 0;
    for (int i = 0; i < k; i++) sum += a[i];  // first window
    long long best = sum;
    for (int i = k; i < (int)a.size(); i++) {
        sum += a[i] - a[i - k];    // add new, drop old
        best = max(best, sum);
    }
    return best;
}
// [2, 1, 5, 1, 3, 2, 6, 1], k = 3 -> 11 (3 + 2 + 6)`,
      points: ['Build the first window, then slide.', 'a[i − k] is the element that just left.', 'Averages: divide the best sum by k at the end.', 'Check k ≤ n before you start.'],
    },
    {
      type: 'stat', title: 'Why sliding matters',
      lead: 'n = 10⁵ elements, window k = 10⁴ (illustrative operation counts).',
      stats: [
        { value: '10⁹', label: 'operations recomputing each window: O(n·k)' },
        { value: '2 × 10⁵', label: 'operations sliding: O(n)' },
        { value: '5000×', label: 'fewer operations' },
      ],
      note: 'At about 10⁸ simple operations per second, recomputing takes seconds; sliding takes milliseconds.',
    },
    {
      type: 'code', title: 'First negative number in every window', lang: 'cpp', file: 'first_neg.cpp',
      code: `vector<int> firstNegative(const vector<int>& a, int k) {
    deque<int> neg;   // indices of negatives in the window
    vector<int> out;
    int n = a.size();
    for (int i = 0; i < n; i++) {
        if (a[i] < 0) neg.push_back(i);
        if (!neg.empty() && neg.front() <= i - k)
            neg.pop_front();   // left the window
        if (i >= k - 1)
            out.push_back(neg.empty() ? 0 : a[neg.front()]);
    }
    return out;
}
// [12, -1, -7, 8, -15, 30, 16, 28], k = 3
// -> [-1, -1, -7, -15, -15, 0]`,
      points: ['Keep only the negatives, oldest first.', 'Drop the front when it falls out of the window.', 'Each index enters and leaves once: O(n).', 'A deque of indices also solves “max in each window”.'],
    },
    {
      type: 'mistakes', title: 'Fixed-window mistakes',
      items: [
        { bad: 'Recording an answer before the first full window.', fix: 'Start recording only when i ≥ k − 1.' },
        { bad: 'Subtracting a[i − k + 1] instead of a[i − k].', fix: 'Draw one slide on paper: the leaving index is i − k.' },
        { bad: 'int sum with 10⁵ values up to 10⁹.', fix: 'Use long long for window sums.' },
        { bad: 'Storing values in the deque, not indices.', fix: 'Indices tell you when an element has left the window.' },
      ],
    },
    // ---------------- Lecture 19 ----------------
    { type: 'divider', n: 19, icon: 'LuMoveHorizontal', topics: ['Grow right, shrink left', 'Longest substring without repeats', 'Smallest window with sum ≥ k', 'At most k distinct characters'] },
    {
      type: 'steps', title: 'The variable-window template',
      steps: [
        { icon: 'LuArrowRight', head: 'Expand', text: 'Add a[right] to the window state.' },
        { icon: 'LuTriangleAlert', head: 'Check', text: 'Is the window now invalid (or valid, for “shortest”)?' },
        { icon: 'LuArrowLeft', head: 'Shrink', text: 'While it is, remove a[left] and move left.' },
        { icon: 'LuTrophy', head: 'Record', text: 'Update the best length after shrinking.' },
      ],
    },
    {
      type: 'code', title: 'Smallest subarray with sum at least k', lang: 'cpp', file: 'min_window.cpp',
      code: `// all values positive
int minLenAtLeastK(const vector<int>& a, long long k) {
    int n = a.size(), best = INT_MAX, left = 0;
    long long sum = 0;
    for (int right = 0; right < n; right++) {
        sum += a[right];
        while (sum >= k) {   // valid: try to shrink
            best = min(best, right - left + 1);
            sum -= a[left++];
        }
    }
    return best == INT_MAX ? 0 : best;
}
// [2, 3, 1, 2, 4, 3], k = 7 -> 2 ([4, 3])`,
      points: ['“Shortest valid”: record inside the shrink loop.', 'Works only for positive values: sums grow as the window grows.', 'With negatives you need prefix sums and a deque instead.', 'left and right each move n times: O(n).'],
    },
    {
      type: 'diagram', title: 'At most k distinct characters',
      visual: { kind: 'array', values: ['e', 'c', 'e', 'b', 'a', 'a', 'b'], window: [0, 2], pointers: [{ i: 0, t: 'left' }, { i: 2, t: 'right' }], caption: 'k = 2: "ece" has 2 distinct; adding "b" makes 3, so shrink.' },
      side: { head: 'Window state', items: ['A map of counts for letters in the window.', 'map.size() = number of distinct letters.', 'Too many: decrement count[a[left]]; erase at 0.', 'Record the length after shrinking: longest valid.'] },
    },
    {
      type: 'code', title: 'Longest substring with at most k distinct', lang: 'cpp', file: 'k_distinct.cpp',
      code: `int longestKDistinct(const string& s, int k) {
    unordered_map<char, int> cnt;
    int best = 0, left = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        cnt[s[right]]++;
        while ((int)cnt.size() > k) {   // invalid: shrink
            if (--cnt[s[left]] == 0) cnt.erase(s[left]);
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best;
}
// "eceba", k = 2 -> 3 ("ece")`,
      points: ['“Longest valid”: shrink until valid, then record.', 'Erase a letter when its count hits 0, or size() lies.', 'Longest without repeats is the same template.', 'O(n) time, O(k) space.'],
    },
    {
      type: 'compare', title: 'Longest vs shortest window', vs: true,
      cols: [
        { head: 'Longest valid window', icon: 'LuMaximize2', tone: 'acc', items: ['Shrink while the window is invalid', 'Record after the shrink loop', 'At most k distinct, no repeats', 'Answer grows as you go'] },
        { head: 'Shortest valid window', icon: 'LuMinimize2', tone: 'good', items: ['Shrink while the window is valid', 'Record inside the shrink loop', 'Sum ≥ k, contains all of t', 'Return 0 or −1 if never valid'] },
      ],
      verdict: 'Ask first: am I looking for the longest or the shortest? That decides where the answer is recorded.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Smallest window with sum ≥ k fails with sliding window when:', options: ['k is large', 'The array has negatives', 'n is large', 'The array is sorted'], answer: 1, why: 'With negatives, shrinking can raise the sum, so the window logic breaks.' },
        { q: 'Why erase a key whose count drops to 0?', options: ['Saves memory only', 'So map.size() counts distinct letters', 'Maps need it', 'It is faster'], answer: 1, why: 'A key with count 0 still counts in size(), so the distinct count would be wrong.' },
      ],
    },
    // ---------------- Lecture 20 ----------------
    { type: 'divider', n: 20, icon: 'LuTrophy', topics: ['Contest 3 format', 'Spotting window problems', 'Editorial walk-through', 'Upsolving and your log'] },
    {
      type: 'cards', title: 'Words that signal a window or two pointers',
      cards: [
        { icon: 'LuArrowLeftRight', head: '“Sorted array … pair / triplet”', text: 'Opposite-end pointers.' },
        { icon: 'LuRectangleHorizontal', head: '“Every subarray of size k”', text: 'Fixed window: add one, drop one.', tone: 'sky' },
        { icon: 'LuMaximize2', head: '“Longest substring such that…”', text: 'Variable window, record after shrinking.', tone: 'good' },
        { icon: 'LuMinimize2', head: '“Smallest subarray with…”', text: 'Variable window, record while shrinking.', tone: 'warn' },
      ],
    },
    {
      type: 'table', title: 'Contest 3: what to expect',
      head: ['Item', 'Detail'],
      widths: [0.26, 0.74],
      firstBold: true,
      rows: [
        ['Format', '60 minutes, 3 problems, recruiter-style platform, AI-free'],
        ['Topics', 'Weeks 1–4, weighted to two pointers and sliding windows'],
        ['Strategy', 'Read all three first; solve the easiest; leave 10 minutes to test edge cases'],
        ['Edge cases', 'k > n, empty input, all equal values, negative numbers'],
        ['After', 'Editorial in class, then upsolve every problem you missed'],
      ],
    },
    {
      type: 'lab', title: 'Practice: pointers and windows set', ref: 'L16–L19 practice', time: '4 lectures',
      goal: 'Solve each pattern on the platform, timing yourself.',
      steps: [
        'Two pointers I (4): pair sum, valid palindrome, container, remove duplicates.',
        'Two pointers II (4): three-sum, merge sorted arrays, sort colours, squares of a sorted array.',
        'Fixed window (3): max sum of k, averages of k, first negative in each window.',
        'Variable window (4): no repeats, min length sum ≥ k, k distinct, fruits into baskets.',
      ],
      deliver: '15 accepted submissions, Contest 3 upsolved, and your log updated.',
      visual: { kind: 'terminal', title: 'log.txt', lines: ['pair sum    L/R          5 min', 'three-sum   sort + L/R  22 min', 'max k sum   fixed win    7 min', 'k distinct  var win     19 min'] },
    },
  ],
  recap: [
    'Two pointers turn an O(n²) pair search into O(n) when the data is sorted or moves in one direction.',
    'Three-sum is sort plus pair sum for each element: O(n²), with care over duplicates.',
    'Dutch national flag partitions 0s, 1s and 2s in one pass with low, mid and high.',
    'A fixed window adds the new element and drops the old one: O(1) per step.',
    'Variable windows grow right and shrink left; record longest after shrinking, shortest while shrinking.',
  ],
  practice: [
    { level: 'Warm-up', items: ['4 two-pointer problems (opposite ends).', '3 fixed-window problems.'] },
    { level: 'Core', items: ['4 same-direction pointer problems.', '4 variable-window problems.'] },
    { level: 'Stretch', items: ['2 extra medium problems per topic.', 'Upsolve the hardest contest problem.'] },
  ],
  next: {
    cards: [
      { icon: 'LuSearch', k: 'Next week', t: 'Searching and sorting: binary search and its variants, merge sort and quick sort.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Contest 3 submitted and every unsolved problem upsolved.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Revise the merge step from this week: merge sort is built on it.' },
    ],
  },
};
