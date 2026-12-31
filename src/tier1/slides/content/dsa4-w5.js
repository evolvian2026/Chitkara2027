// Tier 1 · Data Structures and Algorithms, week 5: Searching and sorting. Lectures 21–25.
module.exports = {
  weekTitle: 'Searching and sorting',
  outcomes: [
    { icon: 'LuSearch', t: 'Write an iterative binary search with no off-by-one errors, and find first and last occurrences.' },
    { icon: 'LuRotateCw', t: 'Adapt binary search to rotated arrays, peak elements and integer square roots.' },
    { icon: 'LuTarget', t: 'Binary search on the answer: book allocation, aggressive cows, minimise the maximum.' },
    { icon: 'LuArrowDownUp', t: 'Implement merge sort and quick sort, and know when counting sort beats both.' },
    { icon: 'LuTrophy', t: 'Sit Contest 4 and upsolve every problem you missed.' },
  ],
  roadmap: [
    { icon: 'LuArrowLeftRight', k: 'Week 4', t: 'Two pointers and windows', s: 'Pairs, three-sum, fixed and variable windows.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Searching and sorting', s: 'Binary search, search on the answer, sorts.' },
    { icon: 'LuGitBranch', k: 'Week 6', t: 'Recursion, backtracking', s: 'Recursion trees, subsets, permutations, N-Queens.' },
    { icon: 'LuTrophy', k: 'Weeks 7–16', t: 'Patterns to placement', s: 'Lists, stacks, trees, graphs, DP, mocks.' },
  ],
  body: [
    // ---------------- Lecture 21 ----------------
    { type: 'divider', n: 21, icon: 'LuSearch', topics: ['Halving the search space', 'Iterative binary search', 'Lower and upper bound', 'First and last occurrence'] },
    {
      type: 'keyidea', icon: 'LuSearch', title: 'Binary search halves the problem',
      statement: 'Each comparison throws away half of what is left, so a million sorted items need at most 20 checks.',
      sub: 'It needs order: a sorted array, or any yes/no question whose answers switch from “no” to “yes” exactly once.',
    },
    {
      type: 'diagram', title: 'Finding 23 in ten sorted values',
      visual: { kind: 'array', values: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], pointers: [{ i: 5, t: 'lo' }, { i: 6, t: 'hi' }], hot: [5], caption: 'Step 3: lo = 5, hi = 6, mid = 5, a[5] = 23: found.' },
      side: { head: 'Three steps, not ten', items: ['lo 0, hi 9: mid 4, a[4] = 16 < 23, so lo = 5.', 'lo 5, hi 9: mid 7, a[7] = 56 > 23, so hi = 6.', 'lo 5, hi 6: mid 5, a[5] = 23: found.', 'log₂(10) ≈ 3.3, so at most 4 checks.'] },
    },
    {
      type: 'code', title: 'Iterative binary search', lang: 'cpp', file: 'binary_search.cpp',
      code: `int binarySearch(const vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;   // no overflow
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;                          // not found
}`,
      points: ['lo <= hi: the range [lo, hi] is still unchecked.', 'lo + (hi − lo) / 2 avoids int overflow of lo + hi.', 'Always move past mid, or the loop can stall.', 'O(log n) time, O(1) space.'],
    },
    {
      type: 'table', title: 'Lower bound and upper bound',
      head: ['Question', 'Answer on [1, 2, 4, 4, 4, 7, 9], x = 4', 'C++'],
      widths: [0.36, 0.38, 0.26],
      firstBold: true,
      rows: [
        ['First index with a[i] ≥ x', '2 (lower bound)', 'lower_bound'],
        ['First index with a[i] > x', '5 (upper bound)', 'upper_bound'],
        ['How many times x appears', '5 − 2 = 3', 'upper − lower'],
        ['Last occurrence of x', '5 − 1 = 4', 'upper − 1'],
        ['Where to insert x to keep order', '2', 'lower_bound'],
      ],
      note: 'Java: Arrays.binarySearch finds any match, not the first; write your own lower bound.',
    },
    {
      type: 'code', title: 'Lower bound: the template to memorise', lang: 'java', file: 'LowerBound.java',
      code: `// first index i with a[i] >= x; returns a.length if none
static int lowerBound(int[] a, int x) {
    int lo = 0, hi = a.length;      // answer is in [lo, hi]
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] >= x) hi = mid;  // mid could be the answer
        else lo = mid + 1;          // mid is too small
    }
    return lo;
}
// first occurrence: i = lowerBound(a, x); check a[i] == x`,
      points: ['Half-open range: hi starts at a.length.', 'lo < hi, and the loop ends with lo == hi.', 'Change >= to > and you get the upper bound.', 'One template solves most “first / last” questions.'],
    },
    {
      type: 'mistakes', title: 'Binary search bugs we see most',
      items: [
        { bad: 'mid = (lo + hi) / 2 with large ints.', fix: 'mid = lo + (hi − lo) / 2.' },
        { bad: 'lo = mid in a lo < hi loop.', fix: 'Use lo = mid + 1, or round mid up.' },
        { bad: 'Mixing lo <= hi with hi = mid.', fix: 'Pick one template and keep its rules together.' },
        { bad: 'Searching an unsorted array.', fix: 'Sort first, or use a hash set.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'At most how many comparisons does binary search need on 1,000,000 sorted items?', options: ['About 10', 'About 20', 'About 1,000', 'About 500,000'], answer: 1, why: '2²⁰ ≈ 1,048,576, so 20 halvings are enough.' },
        { q: 'On [1, 2, 4, 4, 4, 7, 9], upper bound of 4 minus lower bound of 4 is:', options: ['2', '3', '4', '5'], answer: 1, why: '5 − 2 = 3: the count of 4s.' },
      ],
    },
    // ---------------- Lecture 22 ----------------
    { type: 'divider', n: 22, icon: 'LuRotateCw', topics: ['Search in a rotated sorted array', 'Finding a peak element', 'Integer square root', 'Spotting the sorted half'] },
    {
      type: 'diagram', title: 'A rotated sorted array has one sorted half',
      visual: { kind: 'array', values: [4, 5, 6, 7, 0, 1, 2], pointers: [{ i: 0, t: 'lo' }, { i: 3, t: 'mid' }, { i: 6, t: 'hi' }], hot: [0, 1, 2, 3], caption: 'a[lo] ≤ a[mid], so the left half [4, 5, 6, 7] is sorted.' },
      side: { head: 'Find 0', items: ['Left half is sorted: 4 to 7.', '0 is not in 4 to 7, so search the right half.', 'Next: lo 4, hi 6, mid 5, a[5] = 1.', 'Then lo 4, hi 4: a[4] = 0, found at index 4.'] },
    },
    {
      type: 'code', title: 'Search in a rotated sorted array', lang: 'cpp', file: 'rotated.cpp',
      code: `int search(const vector<int>& a, int t) {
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
}`,
      codeW: 8.4,
      points: ['One half is always sorted.', 'Check if t lies in the sorted half.', 'If yes, go there; if not, go to the other half.', 'Still O(log n).'],
    },
    {
      type: 'code', title: 'Peak element: follow the slope', lang: 'java', file: 'Peak.java',
      code: `// any index i with a[i] > its neighbours
static int findPeak(int[] a) {
    int lo = 0, hi = a.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < a[mid + 1]) lo = mid + 1;  // go uphill
        else hi = mid;                         // peak at mid or left
    }
    return lo;
}
// [1, 2, 1, 3, 5, 6, 4] -> 5 (value 6)`,
      codeW: 8.2,
      points: ['The array is not sorted, but the slope still tells us where a peak must be.', 'Walking uphill always reaches a peak.', 'Index 1 (value 2) is also a valid answer.', 'O(log n), a favourite follow-up question.'],
    },
    {
      type: 'code', title: 'Integer square root without sqrt()', lang: 'cpp', file: 'isqrt.cpp',
      code: `// largest r with r * r <= n
long long isqrt(long long n) {
    long long lo = 0, hi = min(n, 3037000499LL), ans = 0;
    while (lo <= hi) {
        long long mid = lo + (hi - lo) / 2;
        if (mid * mid <= n) { ans = mid; lo = mid + 1; }
        else hi = mid - 1;
    }
    return ans;
}
// isqrt(26) = 5, isqrt(25) = 5, isqrt(24) = 4`,
      points: ['Search the answer range, not an array.', 'Keep the best “yes” seen so far in ans.', 'The cap keeps mid * mid inside long long.', 'A first taste of searching on the answer.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'In [6, 7, 1, 2, 3, 4, 5], lo = 0, hi = 6, mid = 3. Which half is sorted?', options: ['Left (6, 7, 1, 2)', 'Right (2, 3, 4, 5)', 'Both', 'Neither'], answer: 1, why: 'a[lo] = 6 > a[mid] = 2, so the left half is not sorted; the right half is.' },
        { q: 'In peak finding, a[mid] < a[mid + 1]. Where is a peak guaranteed?', options: ['At mid', 'Left of mid', 'Right of mid', 'Nowhere'], answer: 2, why: 'Going uphill to the right must reach a peak, or the array’s end.' },
      ],
    },
    // ---------------- Lecture 23 ----------------
    { type: 'divider', n: 23, icon: 'LuTarget', topics: ['Searching on the answer', 'Feasibility checks', 'Book allocation', 'Aggressive cows'] },
    {
      type: 'keyidea', icon: 'LuTarget', title: 'Binary search the answer, not the array',
      statement: 'If “can we do it with limit X?” flips from no to yes once as X grows, binary search finds the smallest X that works.',
      sub: 'You write a check(X) in O(n), then binary search X: O(n log range) in total.',
    },
    {
      type: 'diagram', title: 'The yes/no pattern behind every answer search',
      visual: { kind: 'array', values: ['no', 'no', 'no', 'no', 'yes', 'yes', 'yes', 'yes'], hot: [4], caption: 'Find the first “yes”: the smallest limit that works.' },
      side: { head: 'Book allocation example', items: ['Pages [12, 34, 67, 90], 2 students.', 'Limit 100: needs 3 students: no.', 'Limit 113: 12 + 34 + 67 | 90: yes.', 'Limit 112: 3 students needed: no.', 'Answer: 113.'] },
    },
    {
      type: 'code', title: 'Book allocation: minimise the maximum', lang: 'cpp', file: 'books.cpp',
      code: `bool canSplit(const vector<int>& p, int k, long long limit) {
    int students = 1; long long load = 0;
    for (int x : p) {
        if (x > limit) return false;
        if (load + x > limit) { students++; load = x; }
        else load += x;
    }
    return students <= k;
}
long long allocate(const vector<int>& p, int k) {
    long long lo = *max_element(p.begin(), p.end());
    long long hi = accumulate(p.begin(), p.end(), 0LL);
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (canSplit(p, k, mid)) hi = mid; else lo = mid + 1;
    }
    return lo;   // [12, 34, 67, 90], k = 2 -> 113
}`,
      codeW: 8.6,
      points: ['Low end: the biggest book.', 'High end: all the pages.', 'Greedy check: fill a student until the limit.', 'Same code: painters, ship capacity, split array.'],
    },
    {
      type: 'steps', title: 'Aggressive cows: maximise the minimum',
      steps: [
        { icon: 'LuArrowDownUp', head: 'Sort the stalls', text: 'Stalls [1, 2, 4, 8, 9], place 3 cows.' },
        { icon: 'LuRuler', head: 'Guess a gap d', text: 'Can every pair of cows be at least d apart?' },
        { icon: 'LuListChecks', head: 'Greedy check', text: 'Put a cow in the first stall, then the next stall ≥ d away.' },
        { icon: 'LuTarget', head: 'Search the last yes', text: 'd = 3 works (1, 4, 8); d = 4 does not. Answer 3.' },
      ],
    },
    {
      type: 'code', title: 'Aggressive cows', lang: 'java', file: 'Cows.java',
      code: `static boolean canPlace(int[] s, int cows, int d) {
    int placed = 1, last = s[0];
    for (int i = 1; i < s.length; i++)
        if (s[i] - last >= d) { placed++; last = s[i]; }
    return placed >= cows;
}
static int maxMinGap(int[] s, int cows) {
    Arrays.sort(s);
    int lo = 1, hi = s[s.length - 1] - s[0];
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;   // round up
        if (canPlace(s, cows, mid)) lo = mid; else hi = mid - 1;
    }
    return lo;   // [1, 2, 4, 8, 9], 3 cows -> 3
}`,
      codeW: 8.4,
      points: ['Looking for the last “yes”, so round mid up.', 'Without rounding up, lo = mid loops forever.', '“Minimise the maximum”: first yes.', '“Maximise the minimum”: last yes.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'For book allocation, why is the low end of the search the largest single book?', options: ['It is the average', 'No limit below it can work: that book must go to someone', 'It is always the answer', 'To make the loop faster'], answer: 1, why: 'A limit smaller than one book can never be met.' },
        { q: 'Searching for the largest d that works, with lo = mid on success, mid must be:', options: ['Rounded down', 'Rounded up', 'Random', 'Equal to hi'], answer: 1, why: 'Rounding down with lo = mid can repeat the same mid forever.' },
      ],
    },
    // ---------------- Lecture 24 ----------------
    { type: 'divider', n: 24, icon: 'LuArrowDownUp', topics: ['Merge sort', 'Quick sort and partitioning', 'Counting sort', 'Stability and comparators'] },
    {
      type: 'diagram', title: 'Merge sort: split, sort, merge',
      visual: { kind: 'boxes', nodes: [
        { id: 'r', x: 18, y: 0, w: 64, h: 16, t: '[38, 27, 43, 3, 9, 82, 10]', s: 'split', tone: 'dark' },
        { id: 'a', x: 0, y: 28, w: 46, h: 16, t: '[38, 27, 43, 3]', s: 'split' },
        { id: 'b', x: 54, y: 28, w: 46, h: 16, t: '[9, 82, 10]', s: 'split' },
        { id: 'c', x: 0, y: 56, w: 22, h: 16, t: '[27, 38]', s: 'sorted', tone: 'soft' },
        { id: 'd', x: 24, y: 56, w: 22, h: 16, t: '[3, 43]', s: 'sorted', tone: 'soft' },
        { id: 'e', x: 54, y: 56, w: 22, h: 16, t: '[9, 82]', s: 'sorted', tone: 'soft' },
        { id: 'f', x: 78, y: 56, w: 22, h: 16, t: '[10]', s: 'sorted', tone: 'soft' },
        { id: 'm', x: 10, y: 84, w: 80, h: 16, t: '[3, 9, 10, 27, 38, 43, 82]', s: 'merged', tone: 'acc' },
      ], edges: [{ a: 'r', b: 'a' }, { a: 'r', b: 'b' }, { a: 'a', b: 'c' }, { a: 'a', b: 'd' }, { a: 'b', b: 'e' }, { a: 'b', b: 'f' }] },
      side: { head: 'Why O(n log n)', items: ['log n levels of splitting.', 'Each level merges n items in total.', 'Merged result: [3, 9, 10, 27, 38, 43, 82].', 'Needs O(n) extra space; stable.'] },
    },
    {
      type: 'code', title: 'Merge sort', lang: 'cpp', file: 'merge_sort.cpp',
      code: `void mergeSort(vector<int>& a, int l, int r, vector<int>& tmp) {
    if (r - l < 1) return;                 // 0 or 1 item
    int m = l + (r - l) / 2;
    mergeSort(a, l, m, tmp);
    mergeSort(a, m + 1, r, tmp);
    int i = l, j = m + 1, k = l;
    while (i <= m && j <= r)
        tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];  // stable
    while (i <= m) tmp[k++] = a[i++];
    while (j <= r) tmp[k++] = a[j++];
    for (k = l; k <= r; k++) a[k] = tmp[k];
}`,
      codeW: 8.6,
      points: ['One shared tmp buffer: no allocation per call.', '<= takes from the left first, so equal items keep order.', 'Also counts inversions with one extra line.', 'Worst case is still O(n log n).'],
    },
    {
      type: 'code', title: 'Quick sort with Lomuto partition', lang: 'java', file: 'QuickSort.java',
      code: `static void quickSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(a, lo, hi);
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}
static int partition(int[] a, int lo, int hi) {
    int pivot = a[hi], i = lo;               // a[lo..i-1] < pivot
    for (int j = lo; j < hi; j++)
        if (a[j] < pivot) { swap(a, i, j); i++; }
    swap(a, i, hi);                          // pivot to its place
    return i;
}`,
      codeW: 8.2,
      points: ['After partition, the pivot is in its final place.', 'In place: O(log n) stack space on average.', 'Sorted input + last-item pivot gives O(n²).', 'Fix: pick a random pivot first.'],
    },
    {
      type: 'table', title: 'Choosing a sort',
      head: ['Sort', 'Time (avg / worst)', 'Space', 'Stable', 'Use when'],
      widths: [0.17, 0.22, 0.13, 0.11, 0.37],
      firstBold: true,
      rows: [
        ['Merge sort', 'n log n / n log n', 'O(n)', 'Yes', 'Guaranteed speed; linked lists'],
        ['Quick sort', 'n log n / n²', 'O(log n)', 'No', 'Fast in practice, in place'],
        ['Counting sort', 'n + k / n + k', 'O(k)', 'Yes', 'Small integer range k'],
        ['Insertion sort', 'n² / n²', 'O(1)', 'Yes', 'Tiny or nearly sorted input'],
        ['Library sort', 'n log n', 'varies', 'Java objects: yes', 'Almost always, in contests'],
      ],
    },
    {
      type: 'code', title: 'Counting sort for a small range', lang: 'cpp', file: 'counting_sort.cpp',
      code: `// values in [0, k): marks out of 100, ages, digits
vector<int> countingSort(const vector<int>& a, int k) {
    vector<int> cnt(k, 0), out;
    for (int x : a) cnt[x]++;
    for (int v = 0; v < k; v++)
        while (cnt[v]--) out.push_back(v);
    return out;
}
// [3, 1, 4, 1, 5, 9, 2, 6] with k = 10
//   -> [1, 1, 2, 3, 4, 5, 6, 9]`,
      points: ['No comparisons, so it beats n log n.', 'Only when the range k is small.', 'k = 10⁹ would need far too much memory.', 'Same idea as week 3’s frequency array.'],
    },
    {
      type: 'code', title: 'Custom comparators', lang: 'cpp', file: 'comparators.cpp',
      code: `struct Student { string name; int marks; };

// higher marks first; equal marks by name A to Z
sort(v.begin(), v.end(), [](const Student& a, const Student& b) {
    if (a.marks != b.marks) return a.marks > b.marks;
    return a.name < b.name;
});

// Java:
// list.sort(Comparator.comparingInt((Student s) -> -s.marks)
//                     .thenComparing(s -> s.name));`,
      codeW: 8.4,
      points: ['Return true when a must come before b.', 'Never return true for equal items: a < a must be false.', 'Tie-breakers make the order fully defined.', 'Asked often: sort by frequency, then value.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'Which sort is stable and always O(n log n)?', options: ['Quick sort', 'Merge sort', 'Selection sort', 'Heap sort'], answer: 1, why: 'Merge sort keeps equal items in order and never degrades.' },
        { q: 'Quick sort with the last item as pivot on already sorted input takes:', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], answer: 2, why: 'Every partition peels off one item: n + (n − 1) + … steps.' },
      ],
    },
    // ---------------- Lecture 25 ----------------
    { type: 'divider', n: 25, icon: 'LuTrophy', topics: ['Contest 4: 60 minutes, AI-free', 'Recognising the binary search', 'Editorial walkthrough', 'Upsolving'] },
    {
      type: 'table', title: 'Spotting binary search in a contest problem',
      head: ['The problem says', 'Think'],
      widths: [0.5, 0.5],
      rows: [
        ['“sorted array”, “find position”', 'Plain binary search or lower bound'],
        ['“first / last / count of x”', 'Lower and upper bound'],
        ['“minimum possible maximum”', 'Search the answer: first yes'],
        ['“maximum possible minimum”', 'Search the answer: last yes'],
        ['n up to 10⁵, answer up to 10⁹', 'O(n log range) fits easily'],
      ],
    },
    {
      type: 'lab', title: 'Contest 4 and upsolving', ref: 'L25 practice', time: '60 min + editorial',
      goal: 'Solve binary search and sorting problems under time pressure, then close every gap.',
      steps: [
        'Read all problems first (5 minutes); start with the one you are surest of.',
        'For each, write the brute force idea, then the O(log n) or O(n log n) version.',
        'Test edge cases before submitting: empty, one item, all equal, answer at the ends.',
        'After the editorial, upsolve every unsolved problem and log the mistake.',
      ],
      deliver: 'Contest 4 submissions plus an upsolve log: problem, mistake, fix.',
      visual: { kind: 'terminal', title: 'upsolve-log.md', lines: ['# Contest 4 upsolve log', 'P2 WA: hi = n - 1, needed n', 'P3 TLE: linear scan per query', '   fix: search the answer', 'P4 loop: lo = mid, round mid up'] },
    },
  ],
  recap: [
    'Binary search halves the range each step: O(log n), but only on ordered data.',
    'Lower bound (first ≥ x) and upper bound (first > x) answer first, last and count questions.',
    'A rotated array always has one sorted half; a peak lies uphill.',
    'If “does limit X work?” flips once, binary search the answer with an O(n) check.',
    'Merge sort is stable and safe; quick sort is fast in place; counting sort wins for small ranges.',
  ],
  practice: [
    { level: 'Warm-up', items: ['First and last occurrence.', 'Search insert position.'] },
    { level: 'Core', items: ['Search in a rotated array.', 'Book allocation and aggressive cows.'] },
    { level: 'Stretch', items: ['Median of two sorted arrays.', 'Count inversions with merge sort.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGitBranch', k: 'Next week', t: 'Recursion and backtracking: recursion trees, subsets, permutations, combination sum, N-Queens.' },
      { icon: 'LuTrophy', k: 'Checkpoint', t: 'Contest 4: 60 minutes, AI-free, then upsolve every unsolved problem.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Trace mergeSort on 4 items by hand and draw its call tree.' },
    ],
  },
};
