// Data Structures (Java), week 2: Recursion and arrays. Sessions 5–8.
module.exports = {
  weekTitle: 'Recursion and arrays',
  outcomes: [
    { icon: 'LuRepeat', t: 'Write a recursive method with a correct base case, trace its call stack, and state its time and space cost.' },
    { icon: 'LuRows3', t: 'Explain how Java lays out primitive and object arrays in memory, and the cost of insert, delete and access.' },
    { icon: 'LuExpand', t: 'Explain how ArrayList grows and why add() is amortised O(1), and avoid the boxing traps.' },
    { icon: 'LuScanLine', t: 'Recognise when a problem needs prefix sums, two pointers or a sliding window, and code each one.' },
    { icon: 'LuFlaskConical', t: 'Complete labs 5–8: two pointers, prefix sums, matrix operations and the sparse-matrix triplet form.' },
  ],
  roadmap: [
    { icon: 'LuGauge', k: 'Week 1', t: 'Complexity and memory', s: 'ADTs, references, step counts and Big-O.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Recursion and arrays', s: 'The call stack, arrays, ArrayList and three array patterns.' },
    { icon: 'LuSearch', k: 'Weeks 3–4', t: 'Search and sort', s: 'Matrices, strings, binary search and the sorting family. ST1 syllabus ends in week 4.' },
    { icon: 'LuLink', k: 'Weeks 5–8', t: 'Lists, stacks, queues', s: 'Linked lists and the structures built on them.' },
  ],
  body: [
    // ---------------- Session 5 ----------------
    { type: 'divider', n: 5, icon: 'LuRepeat', topics: ['Base case and recursive case', 'The call stack, frame by frame', 'Tail recursion and its limits in Java', 'Recursion vs iteration; StackOverflowError'] },
    {
      type: 'concept', title: 'Recursion: solve a smaller copy of the same problem',
      lead: 'A recursive method calls itself on a smaller input until it reaches a case it can answer directly.',
      bullets: [
        '**Base case**: the smallest input, answered without another call. Without it the calls never stop.',
        '**Recursive case**: shrink the input and trust the call to return the right answer for it.',
        '**Combine**: use that answer to build the answer for the current input.',
        'fact(4) = 4 × fact(3) = 4 × 3 × fact(2) … until fact(1) = 1.',
      ],
      visual: { kind: 'flow', vertical: true, steps: [
        { t: 'fact(4)', s: 'returns 4 × fact(3) = 24', tone: 'soft' },
        { t: 'fact(3)', s: 'returns 3 × fact(2) = 6' },
        { t: 'fact(2)', s: 'returns 2 × fact(1) = 2' },
        { t: 'fact(1)', s: 'base case: returns 1', tone: 'acc' },
      ] },
    },
    {
      type: 'diagram', title: 'The call stack while fact(3) runs',
      visual: { kind: 'stack', title: 'Call stack (top first)', frames: [
        { t: 'fact(1)', s: 'n = 1 → returns 1' },
        { t: 'fact(2)', s: 'n = 2, waiting' },
        { t: 'fact(3)', s: 'n = 3, waiting' },
        { t: 'main()', s: 'waiting for fact(3)' },
      ], hot: 0, caption: 'Each call gets its own frame with its own n.' },
      side: { head: 'What to notice', items: ['A new frame is pushed for every call.', 'Frames wait until the call above them returns.', 'The deepest point has n + 1 frames: O(n) extra space.', 'Results flow back down: 1, then 2, then 6.'] },
    },
    {
      type: 'code', title: 'Two recursive methods, and their cost', lang: 'java', file: 'Recursion.java',
      code: `static long fact(int n) {
    if (n <= 1) return 1;            // base case
    return n * fact(n - 1);          // recursive case
}

static int sumDigits(int n) {
    if (n < 10) return n;            // one digit left
    return n % 10 + sumDigits(n / 10);
}

// fact(20) = 2432902008176640000 (fits in long)
// sumDigits(4096) = 4 + 0 + 9 + 6 = 19`,
      points: ['fact: n calls, O(1) work each → O(n) time, O(n) stack.', 'sumDigits: one call per digit → O(log₁₀ n).', 'Write the base case first, then check that every call moves towards it.', 'fact(21) overflows long; use BigInteger beyond 20.'],
    },
    {
      type: 'code', title: 'Tail recursion, and why Java still overflows', lang: 'java', file: 'TailSum.java',
      code: `// Not tail recursive: work remains after the call
static long sum(int n) {
    if (n == 0) return 0;
    return n + sum(n - 1);
}

// Tail recursive: the call is the very last action
static long sumAcc(int n, long acc) {
    if (n == 0) return acc;
    return sumAcc(n - 1, acc + n);
}

sumAcc(100_000, 0);   // StackOverflowError on a default JVM`,
      points: ['A tail call has nothing left to do after it returns.', 'Some languages reuse the frame; the JVM does not, so depth is still n.', 'Any tail-recursive method converts directly into a loop.', 'Default stack allows a few thousand to tens of thousands of frames.'],
    },
    {
      type: 'table', title: 'Recursion or iteration?',
      head: ['', 'Recursion', 'Iteration'],
      widths: [0.24, 0.38, 0.38],
      rows: [
        ['Reads like', 'The definition of the problem', 'Step-by-step instructions'],
        ['Extra space', 'O(depth) stack frames', 'O(1) usually'],
        ['Risk', 'StackOverflowError on deep input', 'Off-by-one loop bounds'],
        ['Best for', 'Trees, divide and conquer, backtracking', 'Simple counts and linear scans'],
        ['Speed', 'Small overhead per call', 'Slightly faster in Java'],
      ],
      note: 'Use recursion when the problem is naturally self-similar; switch to a loop when the depth can reach n = 10⁵.',
    },
    {
      type: 'mistakes', title: 'Recursion mistakes',
      items: [
        { bad: 'No base case, or one that is never reached (n − 2 skipping past 1).', fix: 'Test the smallest inputs: 0, 1 and a negative value.' },
        { bad: 'Recursing on the same size: `f(n)` calls `f(n)`.', fix: 'Every call must shrink the input.' },
        { bad: 'Assuming a deep recursion is free.', fix: 'Count frames: depth n means O(n) space and a possible StackOverflowError.' },
      ],
    },

    // ---------------- Session 6 ----------------
    { type: 'divider', n: 6, icon: 'LuRows3', topics: ['Primitive vs object arrays in memory', 'Default values', 'Traversal, insertion, deletion, reversal', 'The Arrays utility class'] },
    {
      type: 'diagram', title: 'Primitive and object arrays in memory',
      visual: { kind: 'stack', title: 'Stack: main()', frames: [{ t: 'nums', s: 'reference' }, { t: 'names', s: 'reference' }], hot: 0, heapTitle: 'Heap',
        heap: [{ id: 'a', t: 'int[4]', s: '7 · 3 · 9 · 1 stored inline' }, { id: 'b', t: 'String[3]', s: 'three references' }, { id: 'c', t: '"Asha"', s: 'String object' }],
        refs: [[0, 'a'], [1, 'b']], heapRefs: [['b', 'c']] },
      side: { head: 'Why it matters', items: ['An int[] holds the numbers themselves, side by side.', 'A String[] holds references; each string is a separate object.', 'Element i is at base + i × size, so a[i] is O(1).', 'Length is fixed when the array is created.'] },
    },
    {
      type: 'table', title: 'What a new array contains',
      lead: '`new int[5]` is never garbage: Java fills every slot with a default value.',
      head: ['Element type', 'Default value', 'Example'],
      widths: [0.32, 0.28, 0.40],
      rows: [
        ['int, long, short, byte', '0', '`new int[3]` → [0, 0, 0]'],
        ['double, float', '0.0', '`new double[2]` → [0.0, 0.0]'],
        ['boolean', 'false', '`new boolean[2]` → [false, false]'],
        ['char', "'\\u0000'", 'prints as an invisible character'],
        ['Any object type', 'null', '`new String[2]` → [null, null]'],
      ],
      note: 'Calling a method on a null element throws NullPointerException: fill object arrays before use.',
    },
    {
      type: 'diagram', title: 'Inserting into an array means shifting',
      lead: 'Insert 5 at index 1 in an array with spare capacity.',
      visual: { kind: 'array', rows: [
        { label: 'Before', values: [2, 8, 4, 9, '', ''], hot: [1], pointers: [{ i: 1, t: 'insert here' }] },
        { label: 'Shift right', values: [2, '', 8, 4, 9, ''], hot: [2, 3, 4] },
        { label: 'After', values: [2, 5, 8, 4, 9, ''], hot: [1] },
      ] },
      side: { head: 'Cost', items: ['Shift from the end backwards, or you overwrite values.', 'Inserting at index i moves n − i elements.', 'Worst case (index 0): O(n). Delete works the same way, shifting left.'] },
    },
    {
      type: 'table', title: 'The cost of array operations',
      head: ['Operation', 'Cost', 'Why'],
      widths: [0.30, 0.18, 0.52],
      rows: [
        ['Read or write a[i]', 'O(1)', 'Address is computed directly'],
        ['Traverse all elements', 'O(n)', 'Visit each slot once'],
        ['Search an unsorted array', 'O(n)', 'May have to check every slot'],
        ['Insert or delete at index i', 'O(n)', 'Shift the elements after i'],
        ['Append when there is room', 'O(1)', 'Write at index size, then size++'],
      ],
    },
    {
      type: 'code', title: 'In-place reversal and the Arrays class', lang: 'java', file: 'ArrayOps.java',
      code: `static void reverse(int[] a) {
    int i = 0, j = a.length - 1;
    while (i < j) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
        i++; j--;
    }
}

int[] a = {5, 1, 4, 2};
reverse(a);                          // [2, 4, 1, 5]
Arrays.sort(a);                      // [1, 2, 4, 5]
int k = Arrays.binarySearch(a, 4);   // 2 (array must be sorted)
int[] b = Arrays.copyOf(a, 6);       // [1, 2, 4, 5, 0, 0]
Arrays.fill(b, 7);                   // [7, 7, 7, 7, 7, 7]
System.out.println(Arrays.toString(a));`,
      points: ['Reversal: n / 2 swaps, O(n) time, O(1) extra space.', '`Arrays.sort` on int[] is O(n log n).', 'Printing an array directly shows a hash like [I@1b6d3586; use Arrays.toString.'],
    },
    { type: 'quiz', questions: [
      { q: 'What does `new String[3]` contain?', options: ['Three empty strings', 'Three nulls', 'Nothing until filled', 'Three spaces'], answer: 1, why: 'Object arrays start with null in every slot.' },
      { q: 'Deleting the element at index 0 of an n-element array costs:', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 2, why: 'All n − 1 remaining elements shift left by one place.' },
    ] },

    // ---------------- Session 7 ----------------
    { type: 'divider', n: 7, icon: 'LuExpand', topics: ['How a dynamic array grows', 'Amortised O(1) add()', 'Boxing of primitives', 'ArrayList methods and their costs'] },
    {
      type: 'diagram', title: 'A dynamic array grows by copying',
      visual: { kind: 'array', rows: [
        { label: 'Full (cap 4)', values: [3, 1, 4, 1], hot: [] , pointers: [{ i: 3, t: 'add(5)?', tone: 'bad' }] },
        { label: 'New (cap 8)', values: [3, 1, 4, 1, 5, '', '', ''], hot: [4] },
      ], caption: 'Allocate a bigger array, copy the old elements, then add.' },
      side: { head: 'How it works', items: ['An ArrayList keeps an internal array and a size.', 'When size reaches capacity, it allocates a larger array and copies.', 'Most adds just write into a free slot.', 'Java grows by 1.5×; textbooks often show 2×. Both work the same way.'] },
    },
    {
      type: 'stat', title: 'Why add() is amortised O(1)',
      lead: 'With doubling, adding n elements one by one copies fewer than 2n elements in total.',
      stats: [
        { value: '1+2+4+…', label: 'Copies happen only at sizes 1, 2, 4, 8 …, so they add up to less than 2n.' },
        { value: '< 3n', label: 'Total work for n adds: n writes plus fewer than 2n copies.' },
        { value: 'O(1)', label: 'Average cost per add, even though a single add can be O(n).' },
      ],
      note: 'Amortised means averaged over a sequence of operations, not averaged over random inputs.',
    },
    {
      type: 'table', title: 'ArrayList operations and their costs',
      head: ['Method', 'Cost', 'Note'],
      widths: [0.32, 0.2, 0.48],
      rows: [
        ['`add(x)`', 'O(1) amortised', 'Occasionally O(n) when it grows'],
        ['`get(i)`, `set(i, x)`', 'O(1)', 'Backed by an array'],
        ['`add(i, x)`', 'O(n)', 'Shifts elements after i'],
        ['`remove(i)`', 'O(n)', 'Shifts left; O(1) only at the end'],
        ['`contains(x)`, `indexOf(x)`', 'O(n)', 'Linear scan using equals()'],
        ['`size()`', 'O(1)', 'Stored field'],
      ],
    },
    {
      type: 'code', title: 'ArrayList in practice, and the boxing traps', lang: 'java', file: 'ListDemo.java',
      code: `List<Integer> list = new ArrayList<>();
list.add(10); list.add(20); list.add(30); // boxed

list.remove(1);                  // INDEX 1 -> [10, 30]
list.remove(Integer.valueOf(10)); // VALUE 10 -> [30]

Integer a = 1000, b = 1000;
System.out.println(a == b);       // false: 2 objects
System.out.println(a.equals(b));  // true

for (int x : list) total += x;    // unboxes each x`,
      points: ['Generics need objects, so ints are boxed into Integer.', '`remove(int)` means index; pass an Integer to remove by value.', 'Compare boxed values with equals(), never ==.', 'Boxing costs memory and time: use int[] for large numeric data.'],
    },
    {
      type: 'compare', title: 'int[] or ArrayList<Integer>?', vs: true,
      cols: [
        { head: 'int[]', icon: 'LuRows3', tone: 'acc', items: ['Fixed size, set at creation', '4 bytes per int, stored inline', 'Fastest for numeric work', 'a.length, a[i]'] },
        { head: 'ArrayList<Integer>', icon: 'LuExpand', tone: 'sky', items: ['Grows as needed', 'A reference plus an Integer object per element', 'Convenient methods: add, remove, contains', 'list.size(), list.get(i)'] },
      ],
      verdict: 'Use an array when the size is known and performance matters; use ArrayList when the size changes.',
    },
    {
      type: 'mistakes', title: 'ArrayList mistakes',
      items: [
        { bad: 'Removing elements inside a for-each loop.', fix: 'It throws ConcurrentModificationException. Use an Iterator’s remove() or removeIf().' },
        { bad: 'Calling `list.remove(5)` to delete the value 5.', fix: 'That removes index 5. Use `list.remove(Integer.valueOf(5))`.' },
        { bad: 'Inserting at the front of a big ArrayList in a loop.', fix: 'Each insert is O(n). Add at the end and reverse, or use ArrayDeque.' },
      ],
    },

    // ---------------- Session 8 ----------------
    { type: 'divider', n: 8, icon: 'LuScanLine', topics: ['Prefix sums for range queries', 'Two pointers on sorted arrays', 'Fixed and variable sliding windows', 'Spotting which pattern to use'] },
    {
      type: 'diagram', title: 'Prefix sums answer any range sum in O(1)',
      visual: { kind: 'array', rows: [
        { label: 'a', values: [3, 1, 4, 1, 5, 9, 2], hot: [2, 3, 4], window: [2, 4] },
        { label: 'prefix', values: [0, 3, 4, 8, 9, 14, 23, 25], hot: [2, 5] },
      ], caption: 'sum(a[2..4]) = prefix[5] − prefix[2] = 14 − 4 = 10' },
      side: { head: 'The idea', items: ['prefix[i] is the sum of the first i elements.', 'Build it once in O(n).', 'Then sum(l..r) = prefix[r + 1] − prefix[l].', 'q queries cost O(n + q) instead of O(n·q).'] },
    },
    {
      type: 'code', title: 'Range-sum queries with a prefix array', lang: 'java', file: 'PrefixSum.java',
      code: `static long[] buildPrefix(int[] a) {
    long[] p = new long[a.length + 1];
    for (int i = 0; i < a.length; i++)
        p[i + 1] = p[i] + a[i];
    return p;
}

static long rangeSum(long[] p, int l, int r) {   // inclusive
    return p[r + 1] - p[l];
}

long[] p = buildPrefix(new int[]{3, 1, 4, 1, 5, 9, 2});
rangeSum(p, 2, 4);   // 10`,
      points: ['The extra leading 0 removes a special case for l = 0.', 'Use long: sums of many ints overflow int.', 'This is lab 6’s range-sum task: compare it with recomputing each sum.'],
    },
    {
      type: 'diagram', title: 'Two pointers: pair with a given sum',
      lead: 'Sorted array, target 14. Move the pointer that brings the sum closer.',
      visual: { kind: 'array', rows: [
        { label: 'Step 1', values: [1, 3, 4, 6, 8, 11], hot: [0, 5], pointers: [{ i: 0, t: 'L' }, { i: 5, t: 'R' }] },
        { label: 'Step 2', values: [1, 3, 4, 6, 8, 11], hot: [1, 5], pointers: [{ i: 1, t: 'L', tone: 'good' }, { i: 5, t: 'R', tone: 'good' }] },
      ], caption: '1 + 11 = 12 is too small, so L moves right; 3 + 11 = 14 is the pair.' },
      side: { head: 'The rule', items: ['Sum too small: move L right to a bigger value.', 'Sum too big: move R left to a smaller value.', 'Equal: done.', 'Each step rules out one element for good: O(n) in total.'] },
    },
    {
      type: 'code', title: 'Pair sum and move zeroes', lang: 'java', file: 'TwoPointers.java',
      code: `// a is sorted
static int[] pairSum(int[] a, int target) {
    int l = 0, r = a.length - 1;
    while (l < r) {
        int s = a[l] + a[r];
        if (s == target) return new int[]{l, r};
        if (s < target) l++; else r--;
    }
    return new int[]{-1, -1};
}

// keeps the order of the non-zero values
static void moveZeroes(int[] a) {
    int w = 0;
    for (int x : a) if (x != 0) a[w++] = x;
    while (w < a.length) a[w++] = 0;
}`,
      points: ['pairSum: O(n) time, O(1) space; the brute force is O(n²).', 'moveZeroes uses a read pointer and a write pointer moving the same way.', 'Both are lab 5 tasks.'],
    },
    {
      type: 'diagram', title: 'Sliding window: maximum sum of k = 3 elements',
      visual: { kind: 'array', rows: [
        { label: 'Window 1', values: [2, 1, 5, 1, 3, 2], window: [0, 2], hot: [0, 1, 2] },
        { label: 'Window 2', values: [2, 1, 5, 1, 3, 2], window: [1, 3], hot: [1, 2, 3] },
        { label: 'Window 3', values: [2, 1, 5, 1, 3, 2], window: [2, 4], hot: [2, 3, 4] },
      ], caption: 'Sums: 8, 7, 9, 6 → the answer is 9' },
      side: { head: 'Slide, don’t recompute', items: ['Add the element entering on the right.', 'Subtract the element leaving on the left.', 'Each step is O(1), so the whole scan is O(n).', 'Recomputing every window would be O(n·k).'] },
    },
    {
      type: 'code', title: 'Fixed and variable windows', lang: 'java', file: 'Window.java',
      code: `static int maxSumK(int[] a, int k) {
    int sum = 0;
    for (int i = 0; i < k; i++) sum += a[i];
    int best = sum;
    for (int i = k; i < a.length; i++) {
        sum += a[i] - a[i - k];        // slide by one
        best = Math.max(best, sum);
    }
    return best;
}

// Longest subarray with sum <= S (non-negative values)
static int longestAtMost(int[] a, int S) {
    int l = 0, sum = 0, best = 0;
    for (int r = 0; r < a.length; r++) {
        sum += a[r];
        while (sum > S) sum -= a[l++];  // shrink from the left
        best = Math.max(best, r - l + 1);
    }
    return best;
}`,
      points: ['Fixed window: size never changes.', 'Variable window: grow on the right, shrink on the left while invalid.', 'Each index enters and leaves once: O(n).'],
    },
    {
      type: 'table', title: 'Which pattern does the problem want?',
      head: ['Clue in the problem', 'Pattern', 'Typical cost'],
      widths: [0.46, 0.26, 0.28],
      rows: [
        ['Many questions about sums of ranges', 'Prefix sums', 'O(n) build, O(1) per query'],
        ['Sorted array; find a pair or triple', 'Two pointers (opposite ends)', 'O(n)'],
        ['Rearrange in place, keep order', 'Two pointers (same direction)', 'O(n)'],
        ['Contiguous block of fixed length k', 'Fixed sliding window', 'O(n)'],
        ['Longest or shortest block meeting a condition', 'Variable sliding window', 'O(n)'],
      ],
    },
    { type: 'quiz', questions: [
      { q: 'With prefix = [0, 3, 4, 8, 9, 14], what is sum(a[1..3])?', options: ['5', '6', '9', '11'], answer: 1, why: 'prefix[4] − prefix[1] = 9 − 3 = 6, which is 1 + 4 + 1.' },
      { q: 'Why must the array be sorted for the pair-sum two-pointer method?', options: ['To use binary search', 'So moving a pointer predictably raises or lowers the sum', 'To avoid duplicates', 'It does not need to be'], answer: 1, why: 'Sorted order is what makes “too small → move left pointer right” correct.' },
    ] },
    {
      type: 'lab', title: 'Labs 5–6: two pointers and prefix sums', ref: 'Lab 5–6 · M1 T5–6', time: '2 hours',
      goal: 'Solve the session 5 and 6 practicals and measure the speed-up.',
      steps: [
        'Pair sum in a sorted array with two pointers; test with no answer and with duplicates.',
        'Move all zeroes to the end in place, keeping the order of the other values.',
        'Range-sum queries with a prefix-sum array for 10⁵ queries.',
        'Time the prefix version against recomputing each sum with System.nanoTime().',
      ],
      deliver: 'Code and a timing table in your lab file; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Expected output', lines: ['$ java Lab5', 'pair(14) -> [1, 5]', 'zeroes  -> [1, 3, 12, 0, 0]', '$ java Lab6', 'naive : 4,812 ms', 'prefix:     9 ms'] },
    },
    {
      type: 'lab', title: 'Labs 7–8: matrices and sparse form', ref: 'Lab 7–8 · M1 T7–8', time: '2 hours',
      goal: 'Work with 2D arrays: multiply, traverse in a spiral, and store a sparse matrix compactly.',
      steps: [
        'Multiply two matrices; check that the column count of A equals the row count of B.',
        'Print a matrix in spiral order using four boundaries: top, bottom, left, right.',
        'Convert a sparse matrix into its 3-tuple (row, column, value) form.',
        'Convert the triplets back and check the result equals the original.',
      ],
      deliver: 'Code and sample runs in your lab file; trainer sign-off.',
      visual: { kind: 'grid', rows: [[0, 0, 3, 0], [0, 0, 0, 0], [7, 0, 0, 0], [0, 0, 0, 5]], hot: [[0, 2], [2, 0], [3, 3]], caption: 'Triplets: (0,2,3) (2,0,7) (3,3,5)' },
    },
  ],
  recap: [
    'Every recursive method needs a base case and a recursive case that shrinks the input.',
    'Depth d means d stack frames: O(d) space, and a StackOverflowError when d is very large.',
    'Array access is O(1); insert and delete in the middle are O(n) because of shifting.',
    'ArrayList grows by copying into a larger array, giving amortised O(1) add().',
    'Prefix sums, two pointers and sliding windows turn many O(n²) array problems into O(n).',
  ],
  practice: [
    { level: 'Warm-up', items: ['Trace fib(4) by drawing its call tree; count the calls.', 'Reverse an array recursively.'] },
    { level: 'Core', items: ['Count subarrays of length k with average ≥ t using a sliding window.', 'Remove duplicates from a sorted array in place with two pointers.'] },
    { level: 'Stretch', items: ['Longest substring without repeating characters (variable window).', 'Number of subarrays with sum exactly k, using prefix sums and a HashMap.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGrid3X3', k: 'Next week', t: '2D arrays and matrices, sparse matrices, strings in Java, linear and binary search.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 5–8 signed off before the week 3 labs begin.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Revise how a 2D array is declared in Java and how nested loops visit it.' },
    ],
  },
};
