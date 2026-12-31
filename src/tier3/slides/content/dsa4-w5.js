// Data Structures, week 5: Quick sort, sorting objects, linked lists. Sessions 17–20.
module.exports = {
  weekTitle: 'Quick sort and linked lists',
  outcomes: [
    { icon: 'LuShuffle', t: 'Partition an array with Lomuto and Hoare, and explain how quick sort sorts in place.' },
    { icon: 'LuTriangleAlert', t: 'Explain quick sort’s best, average and worst cases, and why a random pivot avoids the worst.' },
    { icon: 'LuListOrdered', t: 'Sort objects with Comparator.comparing, thenComparing and reversed, and know when sorting is stable.' },
    { icon: 'LuLink', t: 'Describe a singly linked list in Java: the self-referential Node, the head, and access costs.' },
    { icon: 'LuListPlus', t: 'Insert at the head, at the tail (with and without a tail reference) and at any position.' },
  ],
  roadmap: [
    { icon: 'LuArrowDownUp', k: 'Week 4', t: 'Search variants and sorting', s: 'Binary search variants, the simple sorts and merge sort.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Quick sort and linked lists', s: 'Partitioning, Comparator chains, nodes and insertion.' },
    { icon: 'LuLink', k: 'Week 6', t: 'Singly linked lists', s: 'Deletion, reversal, fast and slow pointers, merging.' },
    { icon: 'LuArrowLeftRight', k: 'Week 7', t: 'Doubly and circular lists', s: 'Two-way links, circular lists and the playlist lab.' },
  ],
  body: [
    // ---------------- Session 17 ----------------
    { type: 'divider', n: 17, icon: 'LuShuffle', topics: ['Partitioning around a pivot', 'Lomuto and Hoare schemes', 'Choosing the pivot', 'Best, average and worst case'] },
    {
      type: 'keyidea', icon: 'LuShuffle',
      statement: 'Quick sort does its work before it recurses: partition, then sort each side.',
      sub: 'Merge sort splits blindly and works hard when merging. Quick sort works hard when partitioning, and then needs no merge step at all.',
    },
    {
      type: 'diagram', title: 'One Lomuto partition, pivot = last element',
      visual: { kind: 'array', rows: [
        { label: 'Start', values: [7, 2, 9, 4, 3, 8, 5], hot: [6], pointers: [{ i: 6, t: 'pivot' }] },
        { label: 'After scan', values: [2, 4, 3, 7, 9, 8, 5], hot: [0, 1, 2], pointers: [{ i: 2, t: 'i' }] },
        { label: 'Final swap', values: [2, 4, 3, 5, 9, 8, 7], hot: [3], pointers: [{ i: 3, t: 'pivot in place', tone: 'good' }] },
      ], caption: 'Everything left of 5 is smaller; everything right is larger. 5 never moves again.' },
      side: { head: 'How Lomuto works', items: ['i marks the end of the “smaller than pivot” zone.', 'j scans left to right; if a[j] < pivot, grow the zone and swap.', 'Finally swap the pivot to i + 1.', 'Recurse on the two sides, never including the pivot.'] },
    },
    {
      type: 'code', title: 'Quick sort with the Lomuto partition', lang: 'java', file: 'QuickSort.java',
      code: `static void quickSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;               // 0 or 1 element
    int p = partition(a, lo, hi);
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}

static int partition(int[] a, int lo, int hi) {
    int pivot = a[hi], i = lo - 1;
    for (int j = lo; j < hi; j++) {
        if (a[j] < pivot) {
            i++;
            swap(a, i, j);
        }
    }
    swap(a, i + 1, hi);                 // pivot to its place
    return i + 1;
}`,
      points: ['In place: only O(log n) stack space on average.', 'The pivot lands at its final index after each partition.', 'Not stable: swaps can jump equal values past each other.'],
    },
    {
      type: 'compare', title: 'Lomuto or Hoare partitioning?', vs: true,
      cols: [
        { head: 'Lomuto', icon: 'LuArrowRight', tone: 'sky', items: ['One index scans left to right', 'Pivot ends at its final index', 'Easy to write and to trace', 'About three times as many swaps'] },
        { head: 'Hoare', icon: 'LuArrowLeftRight', tone: 'acc', items: ['Two indexes move towards each other', 'Swaps a large left value with a small right one', 'Fewer swaps; faster in practice', 'Pivot is not necessarily at the split index'] },
      ],
      verdict: 'Learn Lomuto first to understand the idea; use Hoare (or a library sort) when speed matters.',
    },
    {
      type: 'table', title: 'Choosing the pivot',
      head: ['Strategy', 'Idea', 'Risk'],
      widths: [0.22, 0.42, 0.36],
      rows: [
        ['First or last element', 'Simplest: no extra work', 'Sorted or reversed input gives O(n²)'],
        ['Random element', 'Swap a random index to the end first', 'O(n²) is possible but vanishingly unlikely'],
        ['Median of three', 'Median of first, middle and last', 'Handles sorted input; rare bad patterns remain'],
        ['Middle element', 'Index (lo + hi) / 2', 'Good on sorted input; can still be attacked'],
      ],
      note: 'The worst case happens when every partition is lopsided: one side gets n − 1 elements, the other none.',
    },
    {
      type: 'diagram', title: 'Why sorted input hurts a last-element pivot',
      visual: { kind: 'chart', type: 'line', title: 'Comparisons (thousands)', xTitle: 'n', legend: true, data: [
        { name: 'Random input', labels: ['1k', '2k', '4k', '8k'], values: [14, 31, 67, 144] },
        { name: 'Sorted input', labels: ['1k', '2k', '4k', '8k'], values: [500, 2000, 8000, 32000] },
      ] },
      side: { head: 'What happens', items: ['Sorted input: the pivot is always the maximum.', 'Each call removes one element: n + (n − 1) + … ≈ n²/2.', 'Recursion is n deep: a stack overflow for large n.', 'Fix: random pivot, or median of three.'] },
    },
    {
      type: 'stat', title: 'Quick sort by the numbers',
      lead: 'For n elements with a good pivot most of the time:',
      stats: [
        { value: 'O(n log n)', label: 'Best and average time' },
        { value: 'O(n²)', label: 'Worst time: lopsided partitions every call' },
        { value: 'O(log n)', label: 'Average extra space: the recursion stack' },
        { value: '≈ 1.39', label: 'Average comparisons per element, times log₂ n' },
      ],
      note: 'Fewer element moves and better cache use make quick sort faster than merge sort on arrays in practice.',
    },
    { type: 'quiz', questions: [
      { q: 'With a last-element pivot, which input makes quick sort slowest?', options: ['Random values', 'Already sorted values', 'All different values', 'Very small arrays'], answer: 1, why: 'The pivot is always the largest value, so every partition is lopsided.' },
      { q: 'After one partition, what is true of the pivot?', options: ['It is the median', 'It is at its final sorted index', 'It is at index 0', 'Nothing yet'], answer: 1, why: 'Smaller values are left of it and larger ones right, so it never moves again.' },
    ] },

    // ---------------- Session 18 ----------------
    { type: 'divider', n: 18, icon: 'LuListOrdered', topics: ['Comparable and natural order', 'Comparator with lambdas', 'Comparator.comparing and thenComparing', 'Stability of Java’s sorts'] },
    {
      type: 'table', title: 'Comparable or Comparator?',
      head: ['', 'Comparable<T>', 'Comparator<T>'],
      widths: [0.22, 0.39, 0.39],
      rows: [
        ['Method', 'compareTo(T other)', 'compare(T a, T b)'],
        ['Where it lives', 'Inside the class itself', 'Outside: a lambda or a separate class'],
        ['How many orders', 'One natural order', 'As many as you like'],
        ['Used by', 'Collections.sort(list), TreeSet', 'list.sort(cmp), Arrays.sort(arr, cmp)'],
        ['Example', 'String: alphabetical', 'Students by CGPA, then by name'],
      ],
      note: 'Return a negative number if a comes first, zero if equal, and a positive number if b comes first.',
    },
    {
      type: 'code', title: 'Comparator chains with method references', lang: 'java', file: 'Ranking.java',
      code: `record Student(String name, String branch, double cgpa) {}

List<Student> list = new ArrayList<>(loadStudents());

// branch A to Z, then CGPA high to low, then name
list.sort(Comparator.comparing(Student::branch)
        .thenComparing(Student::cgpa, Comparator.reverseOrder())
        .thenComparing(Student::name));

// the same CGPA order with a primitive comparator
list.sort(Comparator.comparingDouble(Student::cgpa)
        .reversed());

// null names go last instead of throwing
list.sort(Comparator.comparing(Student::name,
        Comparator.nullsLast(Comparator.naturalOrder())));`,
      codeW: 8.4,
      points: ['comparing takes a key extractor; thenComparing breaks ties.', 'reversed() flips the whole chain built so far.', 'comparingDouble avoids boxing every cgpa.'],
    },
    {
      type: 'table', title: 'Stability: equal keys keep their order',
      lead: 'Start with students sorted by name, then sort them by CGPA, highest first.',
      head: ['Sorted by name', 'Stable sort by CGPA', 'Unstable sort by CGPA'],
      widths: [0.33, 0.33, 0.34],
      rows: [
        ['Asha 8.1', 'Dev 9.0', 'Kabir 9.0'],
        ['Dev 9.0', 'Kabir 9.0', 'Dev 9.0'],
        ['Ira 8.1', 'Asha 8.1', 'Ira 8.1'],
        ['Kabir 9.0', 'Ira 8.1', 'Asha 8.1'],
      ],
      note: 'Arrays.sort on objects and Collections.sort use TimSort, which is stable. Arrays.sort on int[] uses dual-pivot quick sort: not stable, which does not matter for plain numbers.',
    },
    {
      type: 'mistakes', title: 'Comparator mistakes',
      items: [
        { bad: 'return (int) (a.cgpa - b.cgpa); for doubles.', fix: '8.9 − 8.1 = 0.8 casts to 0: “equal”. Use Double.compare(a.cgpa, b.cgpa).' },
        { bad: 'return a.marks - b.marks; for any ints.', fix: 'Can overflow for large values. Use Integer.compare(a.marks, b.marks).' },
        { bad: 'A compareTo that disagrees with equals.', fix: 'TreeSet and TreeMap treat compareTo == 0 as a duplicate and drop it.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'You sort students by name, then by CGPA with a stable sort. How are students with equal CGPA ordered?', options: ['Randomly', 'By name', 'By insertion time', 'In reverse name order'], answer: 1, why: 'A stable sort keeps the earlier name order among equal keys.' },
      { q: 'comparing(Student::cgpa).reversed() sorts students how?', options: ['Lowest CGPA first', 'Highest CGPA first', 'A compile error', 'Name order'], answer: 1, why: 'comparing gives ascending order; reversed() flips it.' },
    ] },

    // ---------------- Session 19 ----------------
    { type: 'divider', n: 19, icon: 'LuLink', topics: ['Where arrays fall short', 'A self-referential Node class', 'The head reference', 'Linked list versus array costs'] },
    {
      type: 'compare', title: 'Arrays have two weaknesses', vs: true,
      cols: [
        { head: 'Array', icon: 'LuRows3', tone: 'warn', items: ['Fixed size, chosen when created', 'Insert at the front: shift all n elements', 'Contiguous memory: one big block', 'a[i] in O(1): its big strength'] },
        { head: 'Linked list', icon: 'LuLink', tone: 'good', items: ['Grows one node at a time', 'Insert at the front: change two references', 'Nodes can live anywhere in memory', 'Reaching the i-th node takes O(i) steps'] },
      ],
      verdict: 'Choose a linked list when you insert and delete at the ends often and rarely jump to an index.',
    },
    {
      type: 'diagram', title: 'A singly linked list in memory',
      visual: { kind: 'boxes', nodes: [
        { id: 'h', x: 0, y: 34, w: 13, h: 22, t: 'head', tone: 'acc' },
        { id: 'a', x: 20, y: 30, w: 16, h: 30, t: '12', s: 'next →' },
        { id: 'b', x: 44, y: 30, w: 16, h: 30, t: '7', s: 'next →' },
        { id: 'c', x: 68, y: 30, w: 16, h: 30, t: '30', s: 'next →' },
        { id: 'n', x: 90, y: 34, w: 10, h: 22, t: 'null', tone: 'soft' },
      ], edges: [{ a: 'h', b: 'a' }, { a: 'a', b: 'b' }, { a: 'b', b: 'c' }, { a: 'c', b: 'n' }] },
      caption: 'Each node holds a value and a reference to the next node. The last node’s next is null.',
      side: { head: 'Remember', items: ['head is just a reference to the first node.', 'Lose head and the whole list is unreachable.', 'An empty list has head == null.'] },
    },
    {
      type: 'code', title: 'The Node class and a list skeleton', lang: 'java', file: 'SinglyLinkedList.java',
      code: `public class SinglyLinkedList {

    private static class Node {
        int data;
        Node next;                // refers to its own type

        Node(int data) { this.data = data; }
    }

    private Node head;                 // null when empty
    private int size;

    public boolean isEmpty() { return head == null; }
    public int size()        { return size; }

    public void display() {
        for (Node cur = head; cur != null; cur = cur.next)
            System.out.print(cur.data + " -> ");
        System.out.println("null");
    }
}`,
      points: ['Node is private: users of the list never touch references.', 'A size field makes size() O(1) instead of a full walk.', 'The traversal loop stops when cur becomes null.'],
    },
    {
      type: 'table', title: 'Costs: array, ArrayList and singly linked list',
      head: ['Operation', 'int[]', 'ArrayList', 'Singly linked list'],
      widths: [0.31, 0.17, 0.23, 0.29],
      rows: [
        ['Read the i-th element', 'O(1)', 'O(1)', 'O(i)'],
        ['Insert at the front', 'O(n) shift', 'O(n) shift', 'O(1)'],
        ['Insert at the end', 'Not possible: fixed', 'O(1) amortised', 'O(1) with tail, else O(n)'],
        ['Delete the first element', 'O(n) shift', 'O(n) shift', 'O(1)'],
        ['Search by value', 'O(n)', 'O(n)', 'O(n)'],
        ['Extra memory per element', 'None', 'Some spare capacity', 'One reference per node'],
      ],
      note: 'Java’s LinkedList class is doubly linked (week 7); this week you build your own singly linked list.',
    },
    { type: 'quiz', questions: [
      { q: 'What is the cost of reading the 500th element of a singly linked list?', options: ['O(1)', 'O(log n)', 'O(500): walk from head', 'O(n²)'], answer: 2, why: 'There is no index: you follow next 499 times.' },
      { q: 'How do you recognise an empty list?', options: ['size() throws', 'head == null', 'head.next == null', 'head.data == 0'], answer: 1, why: 'head.next == null means one node, not zero.' },
    ] },

    // ---------------- Session 20 ----------------
    { type: 'divider', n: 20, icon: 'LuListPlus', topics: ['Creating and traversing a list', 'Insertion at the beginning', 'Insertion at the end, with and without a tail', 'Insertion at a given position'] },
    {
      type: 'steps', title: 'Insert at the head in three steps',
      steps: [
        { head: 'Create', text: 'Node n = new Node(5); its next is null.' },
        { head: 'Link', text: 'n.next = head; the new node points at the old first node.' },
        { head: 'Move head', text: 'head = n; the new node is now first.' },
        { head: 'Count', text: 'size++. Works for an empty list too: n.next becomes null.' },
      ],
    },
    {
      type: 'code', title: 'Insert at the head and at the tail', lang: 'java', file: 'SinglyLinkedList.java',
      code: `private Node tail;                     // last node, or null

public void insertAtHead(int value) {
    Node n = new Node(value);
    n.next = head;
    head = n;
    if (tail == null) tail = n;        // list was empty
    size++;
}

public void insertAtTail(int value) {
    Node n = new Node(value);
    if (head == null) {                // empty: both ends
        head = tail = n;
    } else {
        tail.next = n;                 // O(1) thanks to tail
        tail = n;
    }
    size++;
}`,
      points: ['Without tail, insertAtTail must walk the whole list: O(n).', 'Every method must keep head, tail and size correct.', 'Test the empty list first: most bugs live there.'],
    },
    {
      type: 'diagram', title: 'Insert 9 at position 2 (0-based)',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 8, w: 18, h: 26, t: '12', s: 'index 0' },
        { id: 'b', x: 27, y: 8, w: 18, h: 26, t: '7', s: 'index 1: prev', tone: 'acc' },
        { id: 'c', x: 54, y: 8, w: 18, h: 26, t: '30', s: 'old index 2' },
        { id: 'd', x: 82, y: 8, w: 18, h: 26, t: '41', s: 'index 3' },
        { id: 'n', x: 40, y: 68, w: 20, h: 26, t: '9', s: 'new node', tone: 'good' },
      ], edges: [{ a: 'a', b: 'b' }, { a: 'b', b: 'n', tone: 'good' }, { a: 'n', b: 'c', tone: 'good' }, { a: 'c', b: 'd' }] },
      side: { head: 'Order matters', items: ['Walk to the node before the position: prev.', '① n.next = prev.next (green arrow to 30).', '② prev.next = n (green arrow from 7).', 'Swap the two lines and you lose the rest of the list.'] },
    },
    {
      type: 'code', title: 'Insert at any position', lang: 'java', file: 'SinglyLinkedList.java',
      code: `public void insertAtPosition(int pos, int value) {
    if (pos < 0 || pos > size)
        throw new IndexOutOfBoundsException("pos " + pos);
    if (pos == 0)    { insertAtHead(value); return; }
    if (pos == size) { insertAtTail(value); return; }

    Node prev = head;
    for (int i = 0; i < pos - 1; i++)  // stop one before
        prev = prev.next;

    Node n = new Node(value);
    n.next = prev.next;                // ① keep the rest
    prev.next = n;                     // ② link in
    size++;
}`,
      points: ['pos == size is allowed: it appends.', 'Reusing insertAtHead and insertAtTail keeps tail correct.', 'Cost: O(pos) to walk, O(1) to link.'],
    },
    {
      type: 'mistakes', title: 'Insertion bugs to avoid',
      items: [
        { bad: 'prev.next = n; n.next = prev.next; in that order.', fix: 'n.next now points to n itself: a one-node cycle. Link the new node first.' },
        { bad: 'Walking with head = head.next to reach a position.', fix: 'That moves the list’s head and loses nodes. Use a separate cur or prev.' },
        { bad: 'Forgetting to update tail when inserting into an empty list.', fix: 'Set head = tail = n whenever the list was empty.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'With a tail reference, what does insertAtTail cost?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 0, why: 'tail.next = n and tail = n: no walk needed.' },
      { q: 'To insert at position 3, which node do you stop at?', options: ['Index 3', 'Index 2', 'The tail', 'The head'], answer: 1, why: 'You need the node before the position to relink its next.' },
    ] },
    {
      type: 'lab', title: 'Labs 17–20: building SinglyLinkedList', ref: 'Labs 17–20', time: '4 hours',
      goal: 'Grow one SinglyLinkedList class across four labs, testing every edge case as you go.',
      steps: [
        'Labs 17–18: Node, insertAtHead(), insertAtTail() with a tail reference, display().',
        'Add insertAtPosition() and size(); test positions 0, size and size + 1.',
        'Labs 19–20: deleteByValue() and deleteAtPosition(), keeping head, tail and size right.',
        'Write reverse() twice, iteratively and recursively; print the list before and after.',
      ],
      deliver: 'SinglyLinkedList.java with a main() that prints every test; trainer sign-off for labs 17–20.',
      visual: { kind: 'terminal', title: 'Test run', lines: [
        '$ java ListTest',
        'head 3,2,1 : 1 2 3',
        'tail 4     : 1 2 3 4',
        'at(2, 9)   : 1 2 9 3 4',
        'size       : 5',
        'at(7, 0)   : IndexOutOfBounds',
        'reverse    : 4 3 9 2 1',
      ] },
    },
  ],
  recap: [
    'Quick sort partitions around a pivot, then sorts each side in place; the pivot never moves again.',
    'Average O(n log n); lopsided partitions give O(n²), so pick a random or median-of-three pivot.',
    'Comparator.comparing, thenComparing and reversed build multi-key orders; Java’s object sort is stable.',
    'A singly linked list is a chain of nodes from head to null: O(1) at the front, O(i) to reach index i.',
    'Insert by linking the new node first, then the previous node; keep head, tail and size correct.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Trace Lomuto on [4, 1, 6, 3, 5] by hand.', 'Sort strings by length, then alphabetically, with one Comparator.'] },
    { level: 'Core', items: ['Add a random pivot to your quick sort and time it on sorted input.', 'Add contains(value) and get(index) to SinglyLinkedList.'] },
    { level: 'Stretch', items: ['Implement Hoare partitioning and count swaps against Lomuto.', 'Sort Colors (LeetCode 75) in one pass with three pointers.'] },
  ],
  next: {
    cards: [
      { icon: 'LuLink', k: 'Next week', t: 'Deletion, search, update and reversal; fast and slow pointers; merging lists and removing duplicates.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 17–20 signed off: your SinglyLinkedList is the base for next week.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'How would you find the middle node of a list in one pass, without knowing its size?' },
    ],
  },
};
