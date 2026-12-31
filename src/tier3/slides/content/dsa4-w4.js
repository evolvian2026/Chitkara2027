// Data Structures, week 4: Search variants and sorting. Sessions 13–16.
module.exports = {
  weekTitle: 'Search variants and sorting',
  outcomes: [
    { icon: 'LuSearch', t: 'Find the first and last occurrence of a key, count occurrences, and search a rotated sorted array.' },
    { icon: 'LuArrowDownUp', t: 'Trace bubble, selection and insertion sort pass by pass, and count comparisons and swaps.' },
    { icon: 'LuScale', t: 'Explain stability and choose the right elementary sort for small or nearly sorted data.' },
    { icon: 'LuGitMerge', t: 'Write merge sort, and solve T(n) = 2T(n/2) + n with a recursion tree.' },
    { icon: 'LuListOrdered', t: 'Sort Java objects with Comparable and with Comparator lambdas.' },
  ],
  roadmap: [
    { icon: 'LuGrid3X3', k: 'Week 3', t: 'Matrices, strings and search', s: '2D arrays, sparse matrices, strings, linear and binary search.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Search variants and sorting', s: 'Binary search variations, bubble, selection, insertion and merge sort.' },
    { icon: 'LuShuffle', k: 'Week 5', t: 'Quick sort and linked lists', s: 'Quick sort, sorting objects, singly linked lists.' },
    { icon: 'LuClipboardCheck', k: 'After session 15', t: 'M1 ST1 syllabus complete', s: 'Sessions 1–15 are the ST1 syllabus.' },
  ],
  body: [
    // ---------------- Session 13 ----------------
    { type: 'divider', n: 13, icon: 'LuSearch', topics: ['First and last occurrence', 'Counting occurrences in O(log n)', 'Search in a rotated sorted array', 'Using Arrays.binarySearch()'] },
    {
      type: 'diagram', title: 'Duplicates: which 7 does binary search find?',
      visual: { kind: 'array', rows: [
        { label: 'Plain search', values: [1, 3, 7, 7, 7, 7, 9, 12], hot: [3], pointers: [{ i: 3, t: 'any 7' }] },
        { label: 'First', values: [1, 3, 7, 7, 7, 7, 9, 12], hot: [2], pointers: [{ i: 2, t: 'first', tone: 'good' }] },
        { label: 'Last', values: [1, 3, 7, 7, 7, 7, 9, 12], hot: [5], pointers: [{ i: 5, t: 'last', tone: 'good' }] },
      ], caption: 'Count of 7 = last − first + 1 = 5 − 2 + 1 = 4.' },
      side: { head: 'The trick', items: ['When a[mid] equals the key, record mid as an answer.', 'For the first: keep searching left (hi = mid − 1).', 'For the last: keep searching right (lo = mid + 1).', 'Still O(log n): each step halves the range.'] },
    },
    {
      type: 'code', title: 'First and last occurrence', lang: 'java', file: 'Occurrence.java',
      code: `static int first(int[] a, int key) {
    int lo = 0, hi = a.length - 1, ans = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == key) { ans = mid; hi = mid - 1; }
        else if (a[mid] < key) lo = mid + 1;
        else hi = mid - 1;
    }
    return ans;
}

static int last(int[] a, int key) {
    int lo = 0, hi = a.length - 1, ans = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == key) { ans = mid; lo = mid + 1; }
        else if (a[mid] < key) lo = mid + 1;
        else hi = mid - 1;
    }
    return ans;
}`,
      points: ['The two methods differ in one statement.', 'count = last − first + 1, or 0 if first is −1.', 'This is the lower-bound and upper-bound idea used by every library.'],
    },
    {
      type: 'diagram', title: 'A rotated sorted array: one half is always sorted',
      visual: { kind: 'array', rows: [
        { label: 'Sorted', values: [2, 5, 8, 12, 16, 23, 38], hot: [] },
        { label: 'Rotated by 3', values: [16, 23, 38, 2, 5, 8, 12], hot: [3], pointers: [{ i: 0, t: 'lo' }, { i: 3, t: 'mid' }, { i: 6, t: 'hi' }] },
      ], caption: 'Search for 23: a[lo] = 16 > a[mid] = 2, so the right half [2 … 12] is sorted. 23 is not in it: go left.' },
      side: { head: 'At each step', items: ['If a[lo] ≤ a[mid], the left half is sorted.', 'Otherwise the right half is sorted.', 'If the key lies inside the sorted half’s range, search there.', 'Else search the other half.'] },
    },
    {
      type: 'code', title: 'Search in a rotated sorted array', lang: 'java', file: 'Rotated.java',
      code: `static int search(int[] a, int key) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == key) return mid;
        if (a[lo] <= a[mid]) {            // left half sorted
            if (a[lo] <= key && key < a[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {                          // right half sorted
            if (a[mid] < key && key <= a[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}`,
      points: ['Assumes distinct values.', 'O(log n): one comparison picks the half each time.', 'Test with no rotation, rotation by 1, and a two-element array.'],
    },
    {
      type: 'code', title: 'Arrays.binarySearch() and missing keys', lang: 'java', file: 'Library.java',
      code: `int[] a = {2, 5, 8, 12, 16};

Arrays.binarySearch(a, 12);   //  3: found at index 3
Arrays.binarySearch(a, 10);   // -4: not found

// for a missing key it returns -(insertionPoint) - 1
int r = Arrays.binarySearch(a, 10);
int insertAt = -r - 1;        //  3: 10 belongs before 12

// with duplicates, ANY matching index may be returned
int[] d = {1, 7, 7, 7, 9};
Arrays.binarySearch(d, 7);    // 2 here, but not guaranteed`,
      points: ['The array must be sorted first, or the result is undefined.', 'A negative result still tells you where the key would go.', 'Use your own first() when you need a particular duplicate.'],
    },
    { type: 'quiz', questions: [
      { q: 'In [1, 3, 3, 3, 3, 8], what do first(3) and last(3) return?', options: ['1 and 4', '1 and 3', '2 and 4', '0 and 4'], answer: 0, why: 'The 3s sit at indices 1 to 4.' },
      { q: 'Arrays.binarySearch(a, 6) returns −3. Where would 6 be inserted?', options: ['Index 3', 'Index 2', 'Index 1', 'Index −3'], answer: 1, why: 'insertion point = −(−3) − 1 = 2.' },
    ] },

    // ---------------- Session 14 ----------------
    { type: 'divider', n: 14, icon: 'LuArrowDownUp', topics: ['Bubble sort with early exit', 'Selection sort', 'Counting comparisons and swaps', 'What stability means'] },
    {
      type: 'diagram', title: 'Bubble sort: the largest value bubbles to the end',
      visual: { kind: 'array', rows: [
        { label: 'Start', values: [5, 1, 4, 2, 8], hot: [] },
        { label: 'Pass 1', values: [1, 4, 2, 5, 8], hot: [4] },
        { label: 'Pass 2', values: [1, 2, 4, 5, 8], hot: [3, 4] },
        { label: 'Pass 3', values: [1, 2, 4, 5, 8], hot: [2, 3, 4], pointers: [{ i: 0, t: 'no swaps: stop', tone: 'good' }] },
      ], caption: 'Each pass compares neighbours and swaps them if they are out of order.' },
      side: { head: 'Facts', items: ['After pass k, the last k values are in their final places.', 'Early exit: a pass with no swaps means the array is sorted.', 'Best case O(n) on sorted input; worst O(n²).', 'Stable: equal values are never swapped past each other.'] },
    },
    {
      type: 'code', title: 'Bubble sort with early exit', lang: 'java', file: 'Bubble.java',
      code: `static void bubbleSort(int[] a) {
    int n = a.length;
    for (int pass = 0; pass < n - 1; pass++) {
        boolean swapped = false;
        for (int j = 0; j < n - 1 - pass; j++) {
            if (a[j] > a[j + 1]) {      // > keeps it stable
                int t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
                swapped = true;
            }
        }
        if (!swapped) break;            // already sorted
    }
}`,
      points: ['The inner loop shrinks by one each pass.', 'Using >= instead of > would make it unstable.', 'Worst-case comparisons: n(n − 1) / 2.'],
    },
    {
      type: 'diagram', title: 'Selection sort: pick the minimum, place it',
      visual: { kind: 'array', rows: [
        { label: 'Start', values: [29, 10, 14, 37, 13], hot: [1], pointers: [{ i: 1, t: 'min' }] },
        { label: 'Pass 1', values: [10, 29, 14, 37, 13], hot: [0], pointers: [{ i: 4, t: 'min' }] },
        { label: 'Pass 2', values: [10, 13, 14, 37, 29], hot: [0, 1] },
      ], caption: 'Each pass scans the unsorted part for its minimum and swaps it to the front. Two more passes finish it.' },
      side: { head: 'Facts', items: ['Always n(n − 1) / 2 comparisons, sorted input or not.', 'At most n − 1 swaps: useful when writes are expensive.', 'Not stable: a long swap can jump over an equal value.', 'O(n²) in every case.'] },
    },
    {
      type: 'code', title: 'Selection sort', lang: 'java', file: 'Selection.java',
      code: `static void selectionSort(int[] a) {
    int n = a.length;
    for (int i = 0; i < n - 1; i++) {
        int min = i;
        for (int j = i + 1; j < n; j++)
            if (a[j] < a[min]) min = j;
        if (min != i) {
            int t = a[i]; a[i] = a[min]; a[min] = t;
        }
    }
}`,
      points: ['The outer loop grows the sorted prefix a[0..i].', 'The swap happens once per pass, not once per comparison.', 'No early exit is possible: it must scan to be sure.'],
    },
    {
      type: 'table', title: 'Stability: equal keys keep their order',
      lead: 'Four students sorted by CGPA. Asha and Meera tie, and so do Ravi and Kabir.',
      head: ['Position', 'Input', 'After a stable sort', 'After an unstable sort'],
      widths: [0.16, 0.28, 0.28, 0.28],
      rows: [
        ['0', 'Asha 8.1', 'Ravi 7.4', 'Kabir 7.4'],
        ['1', 'Ravi 7.4', 'Kabir 7.4', 'Ravi 7.4'],
        ['2', 'Meera 8.1', 'Asha 8.1', 'Meera 8.1'],
        ['3', 'Kabir 7.4', 'Meera 8.1', 'Asha 8.1'],
      ],
      note: 'Stable: bubble, insertion and merge. Not stable: selection, quick and heap sort. Java’s Collections.sort is stable, so sort by name first, then by CGPA, and ties stay in name order.',
    },
    {
      type: 'mistakes', title: 'Sorting mistakes so far',
      items: [
        { bad: 'Inner loop of bubble sort runs to n − 1 every pass.', fix: 'Stop at n − 1 − pass: the tail is already sorted.' },
        { bad: 'Swapping inside the inner loop of selection sort.', fix: 'Track the index of the minimum; swap once after the scan.' },
        { bad: 'Assuming every O(n²) sort behaves the same.', fix: 'Count swaps and best cases: they differ a lot.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'How many swaps does selection sort make at most on 10 elements?', options: ['9', '10', '45', '100'], answer: 0, why: 'One swap per pass, n − 1 passes.' },
      { q: 'Bubble sort with early exit on an already sorted array of n elements takes:', options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'], answer: 1, why: 'One pass with no swaps, then it stops.' },
    ] },

    // ---------------- Session 15 ----------------
    { type: 'divider', n: 15, icon: 'LuListOrdered', topics: ['Insertion sort by shifting', 'Best case on nearly sorted data', 'Comparing the three elementary sorts', 'Where the ST1 syllabus ends'] },
    {
      type: 'diagram', title: 'Insertion sort: like sorting playing cards',
      visual: { kind: 'array', rows: [
        { label: 'Start', values: [12, 11, 13, 5, 6], hot: [0] },
        { label: 'Insert 11', values: [11, 12, 13, 5, 6], hot: [0, 1] },
        { label: 'Insert 5', values: [5, 11, 12, 13, 6], hot: [0, 1, 2, 3] },
        { label: 'Insert 6', values: [5, 6, 11, 12, 13], hot: [0, 1, 2, 3, 4] },
      ], caption: 'Take the next value and shift larger ones right until its place opens up. 13 needed no shifts; 5 needed three.' },
      side: { head: 'Facts', items: ['The prefix a[0..i−1] is always sorted.', 'Shifting costs one write per step; swapping costs three.', 'Best case O(n): sorted input needs no shifts.', 'Stable, in place, and online: it can sort data as it arrives.'] },
    },
    {
      type: 'code', title: 'Insertion sort by shifting', lang: 'java', file: 'Insertion.java',
      code: `static void insertionSort(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];           // shift right
            j--;
        }
        a[j + 1] = key;                // drop into the gap
    }
}`,
      points: ['Save a[i] in key before shifting overwrites it.', 'a[j] > key, not >=, keeps it stable.', 'Number of shifts = number of inversions in the input.'],
    },
    {
      type: 'table', title: 'The three elementary sorts side by side',
      head: ['', 'Bubble', 'Selection', 'Insertion'],
      widths: [0.28, 0.24, 0.24, 0.24],
      rows: [
        ['Best case', 'O(n) with early exit', 'O(n²)', 'O(n)'],
        ['Worst case', 'O(n²)', 'O(n²)', 'O(n²)'],
        ['Swaps or writes (worst)', 'O(n²) swaps', 'O(n) swaps', 'O(n²) shifts'],
        ['Stable', 'Yes', 'No', 'Yes'],
        ['Extra space', 'O(1)', 'O(1)', 'O(1)'],
        ['Use it when', 'Teaching; checking sortedness', 'Writes are costly', 'Small or nearly sorted data'],
      ],
      note: 'Java’s Arrays.sort switches to insertion sort for very small subarrays for exactly this reason.',
    },
    {
      type: 'diagram', title: 'Comparisons on 1,000 elements',
      visual: { kind: 'chart', type: 'bar', title: 'Comparisons (thousands)', yTitle: 'thousands', data: [
        { name: 'Sorted input', labels: ['Bubble', 'Selection', 'Insertion'], values: [1, 499.5, 1] },
        { name: 'Reversed input', labels: ['Bubble', 'Selection', 'Insertion'], values: [499.5, 499.5, 499.5] },
      ], legend: true },
      side: { head: 'Reading the chart', items: ['On sorted input, bubble (with early exit) and insertion need only 999 comparisons.', 'Selection sort always makes 499,500: it cannot tell the input is sorted.', 'On reversed input all three hit the worst case.'] },
    },
    {
      type: 'keyidea', title: 'ST1 syllabus checkpoint', icon: 'LuClipboardCheck',
      statement: 'Sessions 1 to 15 are the M1 ST1 syllabus: complexity, recursion, arrays, matrices, strings, searching and the three elementary sorts.',
      sub: 'Merge sort (session 16) and quick sort (week 5) come after the ST1 cut-off.',
    },
    { type: 'quiz', questions: [
      { q: 'Which sort is best for an array that is already almost sorted?', options: ['Selection sort', 'Insertion sort', 'Bubble sort without early exit', 'They are all the same'], answer: 1, why: 'Few inversions means few shifts: close to O(n).' },
      { q: 'Which elementary sort is not stable?', options: ['Bubble', 'Insertion', 'Selection', 'None of them'], answer: 2, why: 'Its long-distance swap can move an equal key past another.' },
    ] },

    // ---------------- Session 16 ----------------
    { type: 'divider', n: 16, icon: 'LuGitMerge', topics: ['Divide and conquer', 'The two-finger merge', 'Merge sort in Java', 'Solving T(n) = 2T(n/2) + n'] },
    {
      type: 'diagram', title: 'Merge sort: split, sort the halves, merge',
      visual: { kind: 'array', rows: [
        { label: 'Input', values: [38, 27, 43, 3, 9, 82, 10, 19], hot: [] },
        { label: 'Sort left', values: [3, 27, 38, 43, 9, 82, 10, 19], hot: [0, 1, 2, 3], window: [0, 3] },
        { label: 'Sort right', values: [3, 27, 38, 43, 9, 10, 19, 82], hot: [4, 5, 6, 7], window: [4, 7] },
        { label: 'Merged', values: [3, 9, 10, 19, 27, 38, 43, 82], hot: [0, 1, 2, 3, 4, 5, 6, 7] },
      ], caption: 'The halves are sorted by the same method, recursively, down to single elements.' },
      side: { head: 'Divide and conquer', items: ['Divide: split the array in half.', 'Conquer: sort each half recursively.', 'Combine: merge two sorted halves in linear time.', 'A single element is already sorted: the base case.'] },
    },
    {
      type: 'diagram', title: 'The two-finger merge',
      visual: { kind: 'array', rows: [
        { label: 'Left', values: [3, 27, 38, 43], hot: [1], pointers: [{ i: 1, t: 'i' }] },
        { label: 'Right', values: [9, 10, 19, 82], hot: [3], pointers: [{ i: 3, t: 'j' }] },
        { label: 'Output', values: [3, 9, 10, 19, '', '', '', ''], hot: [3], pointers: [{ i: 4, t: 'k' }] },
      ], caption: 'Compare a[i] and b[j], copy the smaller, advance that finger. 27 < 82, so 27 goes next.' },
      side: { head: 'Merge rules', items: ['Each comparison places one element: at most n − 1 comparisons.', 'When one side runs out, copy the rest of the other.', 'Take from the left on ties (<=): that keeps merge sort stable.', 'Needs a temporary array of size n.'] },
    },
    {
      type: 'code', title: 'Merge sort in Java', lang: 'java', file: 'MergeSort.java',
      code: `static void mergeSort(int[] a, int lo, int hi,
                      int[] tmp) {
    if (lo >= hi) return;                 // 0 or 1 element
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, lo, mid, tmp);
    mergeSort(a, mid + 1, hi, tmp);
    merge(a, lo, mid, hi, tmp);
}

static void merge(int[] a, int lo, int mid, int hi,
                  int[] tmp) {
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi)
        tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi)  tmp[k++] = a[j++];
    for (k = lo; k <= hi; k++) a[k] = tmp[k];
}
// call: mergeSort(a, 0, a.length - 1, new int[a.length]);`,
      codeW: 8.4,
      points: ['One temporary array is shared by every call.', '<= takes from the left on ties: stable.', 'O(n log n) in every case, even sorted input.'],
    },
    {
      type: 'diagram', title: 'Solving T(n) = 2T(n/2) + n with a recursion tree',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 36, y: 0, w: 28, h: 18, t: 'n', s: 'level 0: n', tone: 'acc' },
        { id: 'b1', x: 12, y: 27, w: 24, h: 18, t: 'n/2' },
        { id: 'b2', x: 64, y: 27, w: 24, h: 18, t: 'n/2', s: 'level 1: n' },
        { id: 'c1', x: 0, y: 54, w: 20, h: 18, t: 'n/4' },
        { id: 'c2', x: 26, y: 54, w: 20, h: 18, t: 'n/4' },
        { id: 'c3', x: 54, y: 54, w: 20, h: 18, t: 'n/4' },
        { id: 'c4', x: 80, y: 54, w: 20, h: 18, t: 'n/4', s: 'level 2: n' },
        { id: 'd', x: 10, y: 82, w: 80, h: 18, t: 'n leaves of size 1', s: 'log₂ n levels in all', tone: 'soft' },
      ], edges: [{ a: 'a', b: 'b1' }, { a: 'a', b: 'b2' }, { a: 'b1', b: 'c1' }, { a: 'b1', b: 'c2' }, { a: 'b2', b: 'c3' }, { a: 'b2', b: 'c4' }] },
      side: { head: 'Add up the levels', items: ['Each level does n work in total for its merges.', 'The size halves each level, so there are log₂ n levels.', 'Total: n × log₂ n = O(n log n).', 'For n = 1,024: about 10,240 steps, against 524,000 for an O(n²) sort.'] },
    },
    {
      type: 'stat', title: 'Merge sort by the numbers',
      lead: 'For n = 1,000,000 random integers:',
      stats: [
        { value: '20', label: 'Levels of recursion (log₂ 10⁶ ≈ 20)' },
        { value: '2 × 10⁷', label: 'Element moves, about n log₂ n' },
        { value: '4 MB', label: 'Extra memory for the temporary int array' },
        { value: '5 × 10¹¹', label: 'Comparisons insertion sort would need on reversed input' },
      ],
      note: 'The price of merge sort is O(n) extra space. Quick sort (week 5) sorts in place.',
    },
    {
      type: 'mistakes', title: 'Merge sort mistakes',
      items: [
        { bad: 'Allocating a new temporary array inside every merge call.', fix: 'Allocate one array of size n and pass it down.' },
        { bad: 'Forgetting to copy the leftover elements after the main loop.', fix: 'Two small while loops copy whichever side still has elements.' },
        { bad: 'Splitting as mergeSort(lo, mid − 1) and (mid, hi).', fix: 'Use (lo, mid) and (mid + 1, hi), or two-element ranges recurse forever.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'How many levels does the merge sort recursion tree have for n = 64?', options: ['6', '8', '32', '64'], answer: 0, why: 'log₂ 64 = 6 halvings down to size 1.' },
      { q: 'What is the extra space used by array merge sort?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 2, why: 'The temporary array has n slots; the stack adds only O(log n).' },
    ] },
    {
      type: 'code', title: 'Labs 15–16: Comparable and Comparator', lang: 'java', file: 'Student.java',
      code: `class Student implements Comparable<Student> {
    String name; double cgpa;
    Student(String n, double c) { name = n; cgpa = c; }

    public int compareTo(Student o) {      // natural order
        return Double.compare(o.cgpa, cgpa);   // high first
    }
}

Student[] s = { new Student("Asha", 8.1),
                new Student("Ravi", 9.0) };
Arrays.sort(s);                           // uses compareTo

// several criteria with a Comparator and lambdas
list.sort(Comparator.comparingDouble((Student x) -> x.cgpa)
                    .reversed()
                    .thenComparing(x -> x.name));`,
      codeW: 8.2,
      points: ['compareTo returns negative, zero or positive.', 'Use Double.compare, never subtraction of doubles.', 'Comparator chains handle ties: CGPA first, then name.'],
    },
    {
      type: 'lab', title: 'Labs 13–14: merge sort and quick sort timing', ref: 'Labs 13–14', time: '2 hours',
      goal: 'Measure how merge sort scales, and compare it with quick sort on the same arrays.',
      steps: [
        'Implement recursive merge sort; test it on empty, single, sorted and reversed arrays.',
        'Time it with System.nanoTime() for n = 10⁴, 10⁵ and 10⁶ random integers.',
        'Implement quick sort with the Lomuto partition (last element as pivot).',
        'Run both on identical copies of each array, then on sorted input; tabulate the times.',
      ],
      deliver: 'Code, a timing table and two sentences on what you observed; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Timing run', lines: [
        '$ java SortTimer',
        'n         merge     quick',
        '10000     1.2 ms    0.9 ms',
        '100000    11 ms     8 ms',
        '1000000   128 ms    95 ms',
        'sorted    118 ms    stack overflow',
      ] },
    },
  ],
  recap: [
    'For first or last occurrence, record mid and keep searching left or right; count = last − first + 1.',
    'In a rotated sorted array one half is always sorted: check whether the key lies in it.',
    'Bubble sort can stop early; selection sort makes at most n − 1 swaps; insertion sort shines on nearly sorted data.',
    'Stable sorts keep equal keys in input order: bubble, insertion and merge are stable; selection is not.',
    'Merge sort: T(n) = 2T(n/2) + n = O(n log n) in every case, with O(n) extra space.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Trace all three elementary sorts on [4, 3, 2, 10, 12, 1, 5, 6].', 'Count the occurrences of a key in a sorted array in O(log n).'] },
    { level: 'Core', items: ['Find the minimum of a rotated sorted array (LeetCode 153).', 'Sort a list of products by price, then by name, with a Comparator.'] },
    { level: 'Stretch', items: ['Count inversions in an array with a modified merge sort.', 'Search a rotated array that contains duplicates (LeetCode 81).'] },
  ],
  next: {
    cards: [
      { icon: 'LuShuffle', k: 'Next week', t: 'Quick sort, sorting custom objects, an introduction to linked lists, singly linked list creation and insertion.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 13–16 signed off. The M1 ST1 syllabus (sessions 1–15) is complete: start revising.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Why did quick sort overflow the stack on sorted input in the lab? Write down your guess.' },
    ],
  },
};
