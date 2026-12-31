// Data Structures, week 3: Matrices, strings and search. Sessions 9–12.
module.exports = {
  weekTitle: 'Matrices, strings and search',
  outcomes: [
    { icon: 'LuGrid3X3', t: 'Compute the address of a 2D array element in row-major and column-major order, and work with jagged arrays.' },
    { icon: 'LuRotateCw', t: 'Transpose, rotate and walk the boundary of a matrix with careful index arithmetic.' },
    { icon: 'LuTableProperties', t: 'Store a sparse matrix as triplets, and transpose and add matrices in that form.' },
    { icon: 'LuType', t: 'Explain string immutability and the string pool, and build strings in O(n) with StringBuilder.' },
    { icon: 'LuSearch', t: 'Write linear and binary search, derive O(log n), and compute mid without overflow.' },
  ],
  roadmap: [
    { icon: 'LuRepeat', k: 'Week 2', t: 'Recursion and arrays', s: 'Call stack, 1D arrays, ArrayList, prefix sums, two pointers.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Matrices, strings and search', s: '2D arrays, sparse matrices, Java strings, linear and binary search.' },
    { icon: 'LuArrowDownUp', k: 'Week 4', t: 'Search variants and sorting', s: 'Binary search variations, bubble, selection, insertion and merge sort.' },
    { icon: 'LuClipboardCheck', k: 'After week 4', t: 'M1 ST1', s: 'The ST1 syllabus (sessions 1–15) is complete in week 4.' },
  ],
  body: [
    // ---------------- Session 9 ----------------
    { type: 'divider', n: 9, icon: 'LuGrid3X3', topics: ['Row-major and column-major addresses', 'Jagged arrays in Java', 'Transpose and rotate by 90°', 'Boundary and spiral traversal'] },
    {
      type: 'diagram', title: 'Memory is one line: how a matrix is laid out',
      visual: { kind: 'array', rows: [
        { label: 'Matrix row 0', values: ['a00', 'a01', 'a02'], hot: [] },
        { label: 'Matrix row 1', values: ['a10', 'a11', 'a12'], hot: [2] },
        { label: 'Row-major', values: ['a00', 'a01', 'a02', 'a10', 'a11', 'a12'], hot: [5] },
        { label: 'Column-major', values: ['a00', 'a10', 'a01', 'a11', 'a02', 'a12'], hot: [5] },
      ], caption: 'a[1][2] is at offset 5 in both orders here, but the neighbours differ.' },
      side: { head: 'Address formulas', items: ['m rows, n columns, element size s, base address B.', '**Row-major:** B + (i·n + j)·s', '**Column-major:** B + (j·m + i)·s', 'C and Java use row-major order; Fortran and MATLAB use column-major.'] },
    },
    {
      type: 'stat', title: 'Worked example: find the address',
      lead: 'int a[4][5], base address 1000, 4 bytes per int. Where is a[2][3]?',
      stats: [
        { value: '13', label: 'Row-major offset: 2 × 5 + 3 elements before it.' },
        { value: '1052', label: 'Row-major address: 1000 + 13 × 4.' },
        { value: '14', label: 'Column-major offset: 3 × 4 + 2 elements before it.' },
        { value: '1056', label: 'Column-major address: 1000 + 14 × 4.' },
      ],
      note: 'If the array starts at index 1, subtract 1 from i and j first. Exam questions often use lower bounds other than 0.',
    },
    {
      type: 'code', title: 'Jagged arrays: rows of different lengths', lang: 'java', file: 'Jagged.java',
      code: `int[][] tri = new int[4][];      // 4 rows, no columns yet
for (int i = 0; i < tri.length; i++) {
    tri[i] = new int[i + 1];        // row i has i+1 cells
    tri[i][0] = tri[i][i] = 1;
    for (int j = 1; j < i; j++)
        tri[i][j] = tri[i-1][j-1] + tri[i-1][j];
}
// tri: [1] [1 1] [1 2 1] [1 3 3 1]

for (int[] row : tri)
    System.out.println(Arrays.toString(row));`,
      points: ['A Java 2D array is an array of references to row arrays.', 'So rows can have different lengths: always use `tri[i].length`.', 'Pascal’s triangle needs only the cells it uses.'],
    },
    {
      type: 'diagram', title: 'Rotate by 90° clockwise = transpose, then reverse each row',
      visual: { kind: 'split', titles: ['Original', 'Transpose (swap a[i][j], a[j][i])', 'Reverse each row'], items: [
        { kind: 'grid', rows: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], hot: [[0, 0], [1, 1], [2, 2]] },
        { kind: 'grid', rows: [[1, 4, 7], [2, 5, 8], [3, 6, 9]], hot: [[0, 0], [1, 1], [2, 2]] },
        { kind: 'grid', rows: [[7, 4, 1], [8, 5, 2], [9, 6, 3]], hot: [[0, 0], [0, 1], [0, 2]] },
      ] },
      caption: 'The diagonal stays put during the transpose. Reversing columns instead gives an anticlockwise turn.',
    },
    {
      type: 'code', title: 'Transpose and rotate in place', lang: 'java', file: 'Rotate.java',
      code: `static void rotate(int[][] a) {
    int n = a.length;
    for (int i = 0; i < n; i++)           // transpose
        for (int j = i + 1; j < n; j++) {
            int t = a[i][j];
            a[i][j] = a[j][i];
            a[j][i] = t;
        }
    for (int[] row : a)                   // reverse rows
        for (int l = 0, r = n - 1; l < r; l++, r--) {
            int t = row[l]; row[l] = row[r]; row[r] = t;
        }
}`,
      points: ['Start j at i + 1, or each pair is swapped twice and nothing changes.', 'O(n²) time and O(1) extra space.', 'In-place rotation needs a square matrix.'],
    },
    {
      type: 'diagram', title: 'Spiral traversal with four boundaries',
      visual: { kind: 'grid', rows: [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], hot: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [2, 2], [2, 1], [2, 0], [1, 0]], caption: 'Outer ring: 1 2 3 4 8 12 11 10 9 5, then 6 7' },
      side: { head: 'Keep four walls', items: ['top, bottom, left, right start at the edges.', 'Walk top row, then right column, bottom row (reversed), left column (reversed).', 'Move each wall inward after walking it.', 'Check top ≤ bottom and left ≤ right before the last two walks, or a single row is printed twice.'] },
    },
    { type: 'quiz', questions: [
      { q: 'int a[3][4] is stored row-major from address 200, 4 bytes per int. Address of a[1][2]?', options: ['216', '224', '208', '232'], answer: 1, why: 'Offset 1 × 4 + 2 = 6 elements; 200 + 6 × 4 = 224.' },
      { q: 'In Java, int[][] m = new int[3][]; what is m[1]?', options: ['An empty array', 'null', '0', 'A compile error'], answer: 1, why: 'Only the outer array exists; each row reference is null until assigned.' },
    ] },

    // ---------------- Session 10 ----------------
    { type: 'divider', n: 10, icon: 'LuTableProperties', topics: ['What makes a matrix sparse', 'Space saved by triplets', 'Triplet (3-tuple) representation', 'Transpose and addition in triplet form'] },
    {
      type: 'diagram', title: 'A sparse matrix is mostly zeros',
      visual: { kind: 'grid', rows: [[0, 0, 3, 0, 0], [0, 0, 0, 0, 0], [7, 0, 0, 0, 8], [0, 0, 0, 0, 0], [0, 5, 0, 0, 0]], hot: [[0, 2], [2, 0], [2, 4], [4, 1]], caption: '4 non-zero values out of 25 cells' },
      side: { head: 'When to call it sparse', items: ['Most entries are zero: a common rule is fewer than a third non-zero.', 'Storing every zero wastes memory and time.', 'Real examples: road networks, user–item ratings, large circuit equations.'] },
    },
    {
      type: 'table', title: 'The triplet (3-tuple) representation',
      lead: 'Row 0 is a header: rows, columns and the number of non-zero values. Then one row per value, in row-major order.',
      head: ['Index', 'Row', 'Column', 'Value'],
      widths: [0.25, 0.25, 0.25, 0.25],
      rows: [
        ['0 (header)', '5', '5', '4'],
        ['1', '0', '2', '3'],
        ['2', '2', '0', '7'],
        ['3', '2', '4', '8'],
        ['4', '4', '1', '5'],
      ],
      note: 'Space: 3 × (t + 1) numbers for t non-zeros, against m × n for the full matrix.',
    },
    {
      type: 'stat', title: 'How much space triplets save',
      lead: 'A 1000 × 1000 matrix with 5,000 non-zero values:',
      stats: [
        { value: '10⁶', label: 'Cells in the full matrix.' },
        { value: '15,003', label: 'Numbers in triplet form: 3 × (5,000 + 1).' },
        { value: '98.5%', label: 'Memory saved.' },
      ],
      note: 'Triplets only pay off when t < m·n / 3. A dense matrix in triplet form takes three times the space.',
    },
    {
      type: 'code', title: 'Build the triplet array', lang: 'java', file: 'Sparse.java',
      code: `static int[][] toTriplets(int[][] a) {
    int m = a.length, n = a[0].length, t = 0;
    for (int[] row : a)
        for (int v : row) if (v != 0) t++;

    int[][] s = new int[t + 1][3];
    s[0] = new int[] {m, n, t};          // header
    int k = 1;
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++)
            if (a[i][j] != 0)
                s[k++] = new int[] {i, j, a[i][j]};
    return s;
}`,
      points: ['Two passes: count first, so the array has the right size.', 'Scanning row by row keeps the triplets sorted by row, then column.', 'Both operations that follow rely on that order.'],
    },
    {
      type: 'diagram', title: 'Transpose in triplet form',
      visual: { kind: 'split', titles: ['Original (sorted by row)', 'Swap row and column, then sort'], items: [
        { kind: 'grid', colHead: ['row', 'col', 'val'], rows: [[0, 2, 3], [2, 0, 7], [2, 4, 8], [4, 1, 5]], hot: [] },
        { kind: 'grid', colHead: ['row', 'col', 'val'], rows: [[0, 2, 7], [1, 4, 5], [2, 0, 3], [4, 2, 8]], hot: [[0, 0], [1, 0], [2, 0], [3, 0]] },
      ] },
      caption: 'Simple transpose: for each column c, copy the triplets with col = c. That is O(n·t); the fast transpose counts per column first for O(n + t).',
    },
    {
      type: 'code', title: 'Add two sparse matrices: merge the triplet lists', lang: 'java', file: 'SparseAdd.java',
      code: `// a and b: triplets of two m x n matrices, sorted
List<int[]> out = new ArrayList<>();
int i = 1, j = 1;
while (i <= a[0][2] && j <= b[0][2]) {
    int ka = a[i][0] * n + a[i][1];   // position key
    int kb = b[j][0] * n + b[j][1];
    if (ka < kb)      out.add(a[i++]);
    else if (kb < ka) out.add(b[j++]);
    else {
        int v = a[i][2] + b[j][2];
        if (v != 0) out.add(new int[] {a[i][0], a[i][1], v});
        i++; j++;
    }
}
while (i <= a[0][2]) out.add(a[i++]);
while (j <= b[0][2]) out.add(b[j++]);`,
      points: ['The same two-finger merge as merging sorted arrays.', 'row × n + col turns a position into one comparable number.', 'Drop sums that become zero. O(t₁ + t₂).'],
    },
    {
      type: 'mistakes', title: 'Matrix mistakes',
      items: [
        { bad: 'Using a.length for the column count of a jagged or non-square array.', fix: 'Rows: `a.length`; columns of row i: `a[i].length`.' },
        { bad: 'Transposing in place with j starting at 0.', fix: 'Start j at i + 1, or every pair is swapped back.' },
        { bad: 'Forgetting the header row of the triplet array.', fix: 'Row 0 holds rows, columns and the count; values start at row 1.' },
      ],
    },

    // ---------------- Session 11 ----------------
    { type: 'divider', n: 11, icon: 'LuType', topics: ['Immutability and the string pool', 'Comparing text: equals vs ==', 'StringBuilder for O(n) building', 'Common operations and naive pattern matching'] },
    {
      type: 'diagram', title: 'String literals live in the string pool',
      visual: { kind: 'stack', title: 'Stack: main()', frames: [{ t: 's1', s: '"java" (pool)' }, { t: 's2', s: '"java" (pool)' }, { t: 's3', s: 'new String' }], hot: 2, heapTitle: 'Heap',
        heap: [{ id: 'p', t: 'Pool: "java"', s: 'shared by s1 and s2' }, { id: 'n', t: 'String "java"', s: 'separate object' }], refs: [[0, 'p'], [1, 'p'], [2, 'n']] },
      side: { head: 'What the picture shows', items: ['`String s1 = "java"; String s2 = "java";` share one pooled object.', '`new String("java")` always makes a new object.', 'Sharing is safe because strings are immutable: no one can change "java" under you.'] },
    },
    {
      type: 'code', title: 'equals compares text; == compares references', lang: 'java', file: 'Compare.java',
      code: `String s1 = "java";
String s2 = "java";
String s3 = new String("java");
String s4 = "ja" + "va";            // joined at compile time

System.out.println(s1 == s2);       // true: same object
System.out.println(s1 == s3);       // false
System.out.println(s1.equals(s3));  // true: same text
System.out.println(s1 == s4);       // true

String lang = sc.next();            // read at run time
System.out.println(lang == s1);     // false, even for java`,
      points: ['Always use equals (or equalsIgnoreCase) to compare text.', '== giving true for literals is a pool side effect, not a rule.', 'Strings built at run time are never automatically pooled.'],
    },
    {
      type: 'compare', title: 'Building a string in a loop', vs: true,
      cols: [
        { head: 'String with +=', icon: 'LuTurtle', tone: 'bad', items: ['Each += copies the whole string so far', 'n appends cost 1 + 2 + … + n characters', 'O(n²) time', 'Creates n throw-away objects'] },
        { head: 'StringBuilder', icon: 'LuRabbit', tone: 'good', items: ['A resizable char buffer, like ArrayList', 'append writes into free space', 'Amortised O(1) per append, O(n) total', 'Call toString() once at the end'] },
      ],
      verdict: 'For 10⁵ appends: += takes seconds; StringBuilder takes milliseconds.',
    },
    {
      type: 'table', title: 'String operations you will use most',
      head: ['Call', 'Returns', 'Cost'],
      widths: [0.36, 0.42, 0.22],
      rows: [
        ['`s.length()`', 'Number of characters', 'O(1)'],
        ['`s.charAt(i)`', 'Character at index i', 'O(1)'],
        ['`s.substring(a, b)`', 'Characters a to b − 1, as a new string', 'O(b − a)'],
        ['`s.indexOf("ab")`', 'First index of "ab", or −1', 'O(n·m) worst'],
        ['`s.split(",")`', 'Array of parts (the argument is a regex)', 'O(n)'],
        ['`s.toCharArray()`', 'A modifiable char[] copy', 'O(n)'],
        ['`String.valueOf(x)`', 'Any value as a string', 'O(digits)'],
      ],
    },
    {
      type: 'code', title: 'Naive pattern matching', lang: 'java', file: 'Match.java',
      code: `static int find(String text, String pat) {
    int n = text.length(), m = pat.length();
    for (int i = 0; i + m <= n; i++) {        // each start
        int j = 0;
        while (j < m && text.charAt(i + j) == pat.charAt(j))
            j++;
        if (j == m) return i;                  // full match
    }
    return -1;
}
// find("aaaaab", "aab") -> 3`,
      points: ['Try every start position; compare until a mismatch.', 'Worst case O((n − m + 1) · m): text "aaaa…a" and pattern "aa…ab".', 'KMP and Rabin–Karp (Module 2 and Adv DS) remove the repeated work.'],
    },
    {
      type: 'mistakes', title: 'String mistakes',
      items: [
        { bad: '`if (name == "admin")` passes in a test and fails with user input.', fix: 'Use `"admin".equals(name)`; it is also safe when name is null.' },
        { bad: '`s.toUpperCase();` and expecting s to change.', fix: 'Strings are immutable: `s = s.toUpperCase();`' },
        { bad: '`s.split(".")` returns an empty array.', fix: 'The argument is a regex; escape it: `s.split("\\\\.")`.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why is s += c inside a loop of n iterations O(n²)?', options: ['charAt is slow', 'Each += copies the whole string', 'Strings are stored on the stack', 'The pool fills up'], answer: 1, why: 'Strings are immutable, so each += builds a new string from scratch.' },
      { q: 'Worst-case cost of naive matching for text length n and pattern length m?', options: ['O(n)', 'O(m)', 'O(n·m)', 'O(n + m)'], answer: 2, why: 'Up to m comparisons at each of about n start positions.' },
    ] },

    // ---------------- Session 12 ----------------
    { type: 'divider', n: 12, icon: 'LuSearch', topics: ['Linear search', 'Iterative binary search', 'Recursive binary search; why O(log n)', 'Overflow in mid and the safe form'] },
    {
      type: 'diagram', title: 'Linear search checks every element',
      visual: { kind: 'array', rows: [
        { label: 'key = 9', values: [4, 7, 1, 9, 3, 8], hot: [0, 1, 2], pointers: [{ i: 3, t: 'found at 3', tone: 'good' }] },
      ], caption: 'Best case 1 comparison, worst case n, average about n / 2.' },
      side: { head: 'When it is the right choice', items: ['The data is unsorted, or changes often.', 'The array is small (tens of elements).', 'You search only once: sorting first costs O(n log n).', 'Works on linked lists, where binary search cannot jump to the middle.'] },
    },
    {
      type: 'diagram', title: 'Binary search halves the range each step',
      visual: { kind: 'array', rows: [
        { label: 'Step 1', values: [2, 5, 8, 12, 16, 23, 38, 56, 72], hot: [4], pointers: [{ i: 0, t: 'lo' }, { i: 4, t: 'mid' }, { i: 8, t: 'hi' }] },
        { label: 'Step 2', values: [2, 5, 8, 12, 16, 23, 38, 56, 72], hot: [6], window: [5, 8], pointers: [{ i: 5, t: 'lo' }, { i: 6, t: 'mid' }, { i: 8, t: 'hi' }] },
        { label: 'Step 3', values: [2, 5, 8, 12, 16, 23, 38, 56, 72], hot: [5], window: [5, 5], pointers: [{ i: 5, t: 'found', tone: 'good' }] },
      ], caption: 'key = 23: 16 < 23, go right; 38 > 23, go left; 23 found.' },
      side: { head: 'The rule', items: ['Needs a sorted array.', 'a[mid] < key: lo = mid + 1.', 'a[mid] > key: hi = mid − 1.', 'Stop when found, or when lo > hi (not present).'] },
    },
    {
      type: 'code', title: 'Iterative and recursive binary search', lang: 'java', file: 'BinarySearch.java',
      code: `static int search(int[] a, int key) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == key) return mid;
        if (a[mid] < key) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

static int search(int[] a, int key, int lo, int hi) {
    if (lo > hi) return -1;                 // base case
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == key) return mid;
    return a[mid] < key ? search(a, key, mid + 1, hi)
                        : search(a, key, lo, mid - 1);
}`,
      points: ['The loop condition is lo <= hi, so a one-element range is still checked.', 'The recursive version uses O(log n) stack space; the loop uses O(1).', 'Both return −1 when the key is missing.'],
    },
    {
      type: 'stat', title: 'Why binary search is O(log n)',
      lead: 'After k steps the range has n / 2ᵏ elements. It reaches 1 when k = log₂ n.',
      stats: [
        { value: '10', label: 'Steps for n = 1,000' },
        { value: '20', label: 'Steps for n = 10 lakh' },
        { value: '30', label: 'Steps for n = 100 crore' },
      ],
      note: 'Doubling the data adds only one more step. Linear search on 100 crore elements could need 100 crore steps.',
    },
    {
      type: 'keyidea', title: 'The overflow bug in mid', icon: 'LuTriangleAlert',
      statement: 'For large arrays, (lo + hi) / 2 can overflow an int. Write mid = lo + (hi − lo) / 2 instead.',
      sub: 'An int holds at most about 2.1 billion. With lo = 1.5 billion and hi = 2 billion, lo + hi wraps to a negative number and a[mid] throws. This bug sat in the JDK’s own binary search for about nine years.',
    },
    { type: 'quiz', questions: [
      { q: 'At most how many comparisons does binary search need on 1,000 sorted elements?', options: ['10', '100', '500', '1000'], answer: 0, why: '2¹⁰ = 1024 ≥ 1000, so about 10 halvings.' },
      { q: 'Which mid computation is safe from int overflow?', options: ['(lo + hi) / 2', 'lo + (hi − lo) / 2', '(lo + hi) >> 2', 'hi / 2 + lo'], answer: 1, why: 'hi − lo never exceeds the array length, so it cannot overflow.' },
    ] },
    {
      type: 'lab', title: 'Labs 9–12: search and elementary sorts', ref: 'Lab 9–10 · Lab 11–12', time: '2 × 2 hours',
      goal: 'Implement the searches from this week and start the elementary sorts with operation counters.',
      steps: [
        'Linear search and iterative binary search on a sorted array of 10⁵ random values.',
        'Recursive binary search; then return the first and last occurrence of a repeated key.',
        'Bubble sort and selection sort with counters for comparisons and swaps.',
        'Insertion sort with counters; compare all three on sorted, reversed and random input.',
      ],
      deliver: 'Java files on GitHub and a table of counts for each sort and input; trainer sign-off.',
      visual: { kind: 'chart', type: 'bar', title: 'Writes for n = 1,000, reversed input', data: [
        { name: 'Writes', labels: ['Bubble swaps', 'Selection swaps', 'Insertion shifts'], values: [499500, 999, 499500] },
      ], hideVal: true },
    },
  ],
  recap: [
    'Row-major address: B + (i·n + j)·s. Java 2D arrays are arrays of row references, so rows can differ in length.',
    'Rotate 90° clockwise = transpose, then reverse each row. Spiral traversal moves four walls inward.',
    'Triplets store only non-zero values with a header row; addition is a merge of two sorted lists.',
    'Strings are immutable: compare with equals, build with StringBuilder.',
    'Binary search needs sorted data, takes O(log n) steps, and computes mid as lo + (hi − lo) / 2.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Compute addresses for five elements in row-major and column-major order.', 'Print a matrix in spiral order.'] },
    { level: 'Core', items: ['Fast transpose of a sparse matrix in O(n + t).', 'Check if a string is a palindrome, ignoring case and spaces.'] },
    { level: 'Stretch', items: ['Search a row- and column-sorted matrix in O(m + n).', 'Integer square root with binary search, without Math.sqrt.'] },
  ],
  next: {
    cards: [
      { icon: 'LuArrowDownUp', k: 'Next week', t: 'Binary search variations, bubble, selection and insertion sort, merge sort and its recurrence.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 9–12 signed off. The M1 ST1 syllabus is complete after session 15.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Trace binary search for a key that is missing: where do lo and hi end up?' },
    ],
  },
};
