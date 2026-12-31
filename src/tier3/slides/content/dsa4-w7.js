// Data Structures, week 7: Doubly and circular lists. Sessions 25–27.
module.exports = {
  weekTitle: 'Doubly and circular lists',
  outcomes: [
    { icon: 'LuArrowLeftRight', t: 'Build a doubly linked list and traverse it in both directions.' },
    { icon: 'LuListPlus', t: 'Insert at the head, the tail and any position while keeping prev and next consistent.' },
    { icon: 'LuListX', t: 'Delete any node, including in O(1) when you already hold a reference to it.' },
    { icon: 'LuRefreshCcw', t: 'Build a circular list with a tail reference and traverse it without looping forever.' },
    { icon: 'LuMusic', t: 'Apply lists to real problems: LRU caches, round-robin scheduling, Josephus and a playlist.' },
  ],
  roadmap: [
    { icon: 'LuLink', k: 'Week 6', t: 'Singly linked lists', s: 'Deletion, reversal, fast and slow pointers, merging.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Doubly and circular lists', s: 'Two-way links, O(1) deletion, circular lists, playlist.' },
    { icon: 'LuSigma', k: 'Week 8', t: 'Polynomials and Module 1 review', s: 'Polynomial lists, java.util.LinkedList, mini-project.' },
    { icon: 'LuFlaskConical', k: 'Labs 25–28', t: 'Circular list, polynomials, playlist', s: 'Three list programs, each tested.' },
  ],
  body: [
    // ---------------- Session 25 ----------------
    { type: 'divider', n: 25, icon: 'LuArrowLeftRight', topics: ['A node with prev and next', 'Traversal in both directions', 'Insertion at head, tail and position', 'Keeping links consistent'] },
    {
      type: 'keyidea', icon: 'LuArrowLeftRight',
      statement: 'A doubly linked list gives every node a second reference, back to the node before it. That one extra field makes moving backwards and deleting a known node O(1).',
      sub: 'The price: more memory per node, and every insert or delete must fix four references instead of two.',
    },
    {
      type: 'diagram', title: 'Nodes that point both ways',
      visual: { kind: 'boxes', nodes: [
        { id: 'h', x: 0, y: 6, w: 12, h: 18, t: 'head', tone: 'acc' },
        { id: 't', x: 88, y: 6, w: 12, h: 18, t: 'tail', tone: 'acc' },
        { id: 'a', x: 4, y: 48, w: 22, h: 34, t: '10', s: 'prev = null' },
        { id: 'b', x: 39, y: 48, w: 22, h: 34, t: '20', s: 'prev, next', tone: 'sky' },
        { id: 'c', x: 74, y: 48, w: 22, h: 34, t: '30', s: 'next = null' },
      ], edges: [{ a: 'h', b: 'a' }, { a: 't', b: 'c' }, { a: 'a', b: 'b', t: 'next ⇄ prev' }, { a: 'b', b: 'c', t: 'next ⇄ prev' }] },
      side: { head: 'The rules', items: ['head.prev is always null.', 'tail.next is always null.', 'For every node n: n.next.prev == n.', 'Break that last rule and backward traversal goes wrong.'] },
    },
    {
      type: 'code', title: 'The node and forward and backward traversal', lang: 'java', file: 'DoublyLinkedList.java',
      code: `public class DoublyLinkedList {
    private static class Node {
        int data;
        Node prev, next;
        Node(int data) { this.data = data; }
    }
    private Node head, tail;
    private int size;

    public void printForward() {
        for (Node c = head; c != null; c = c.next)
            System.out.print(c.data + " ");
        System.out.println();
    }

    public void printBackward() {         // start at the tail
        for (Node c = tail; c != null; c = c.prev)
            System.out.print(c.data + " ");
        System.out.println();
    }
}`,
      points: ['Backward traversal is only possible with prev links.', 'A tail reference makes it start in O(1).', 'Printing both ways is the quickest link check.'],
    },
    {
      type: 'code', title: 'Insert at the head and at the tail', lang: 'java', file: 'DoublyLinkedList.java',
      code: `public void addFirst(int v) {
    Node n = new Node(v);
    if (head == null) {            // empty list
        head = tail = n;
    } else {
        n.next = head;             // 1. new node points forward
        head.prev = n;             // 2. old head points back
        head = n;                  // 3. move head
    }
    size++;
}

public void addLast(int v) {
    Node n = new Node(v);
    if (tail == null) { head = tail = n; }
    else {
        n.prev = tail;
        tail.next = n;
        tail = n;
    }
    size++;
}`,
      points: ['Both are O(1).', 'The empty list is the special case for both.', 'addLast mirrors addFirst with prev and next swapped.'],
    },
    {
      type: 'diagram', title: 'Insert 25 between 20 and 30',
      visual: { kind: 'boxes', nodes: [
        { id: 'b', x: 0, y: 50, w: 22, h: 30, t: '20', s: 'p (before)' },
        { id: 'n', x: 39, y: 4, w: 22, h: 30, t: '25', s: 'new node', tone: 'good' },
        { id: 'c', x: 78, y: 50, w: 22, h: 30, t: '30', s: 'p.next' },
      ], edges: [{ a: 'b', b: 'n', t: '③ ④' }, { a: 'n', b: 'c', t: '① ②' }, { a: 'b', b: 'c', dash: true }] },
      side: { head: 'Four links, in this order', items: ['① n.next = p.next', '② p.next.prev = n', '③ n.prev = p', '④ p.next = n  (last, or you lose 30)'] },
    },
    {
      type: 'code', title: 'Insert at a position', lang: 'java', file: 'DoublyLinkedList.java',
      code: `public void add(int index, int v) {
    if (index < 0 || index > size)
        throw new IndexOutOfBoundsException();
    if (index == 0)    { addFirst(v); return; }
    if (index == size) { addLast(v);  return; }

    Node p = nodeAt(index - 1);      // the node before
    Node n = new Node(v);
    n.next = p.next;
    p.next.prev = n;
    n.prev = p;
    p.next = n;
    size++;
}

// nodeAt(i) walks from whichever end is nearer:
// from head if i < size / 2, otherwise back from tail`,
      codeW: 8.4,
      points: ['Ends delegate to addFirst and addLast.', 'nodeAt starts from whichever end is closer: at most n/2 steps.', 'Still O(n) overall, but twice as fast on average.'],
    },
    { type: 'quiz', questions: [
      { q: 'In a correct doubly linked list, what is head.prev?', options: ['tail', 'null', 'head', 'The second node'], answer: 1, why: 'Nothing comes before the first node (in a non-circular list).' },
      { q: 'Inserting after p, which assignment must come last?', options: ['n.next = p.next', 'n.prev = p', 'p.next = n', 'p.next.prev = n'], answer: 2, why: 'p.next is the only way to reach the rest of the list until n points to it.' },
    ] },

    // ---------------- Session 26 ----------------
    { type: 'divider', n: 26, icon: 'LuListX', topics: ['Deleting head, tail and any node', 'O(1) deletion from a reference', 'Memory cost of prev', 'When a doubly linked list is worth it'] },
    {
      type: 'diagram', title: 'Unlink a node: both neighbours skip it',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 50, w: 22, h: 30, t: '20', s: 'x.prev' },
        { id: 'x', x: 39, y: 4, w: 22, h: 30, t: '25', s: 'x: delete me', tone: 'bad' },
        { id: 'b', x: 78, y: 50, w: 22, h: 30, t: '30', s: 'x.next' },
      ], edges: [{ a: 'a', b: 'b', t: 'both links skip x', tone: 'good' }, { a: 'x', b: 'a', dash: true }, { a: 'x', b: 'b', dash: true }] },
      side: { head: 'Two assignments', items: ['x.prev.next = x.next', 'x.next.prev = x.prev', 'No walk needed: x knows both neighbours.', 'Then x is unreachable and collected.'] },
    },
    {
      type: 'code', title: 'Delete any node in O(1)', lang: 'java', file: 'DoublyLinkedList.java',
      code: `private int unlink(Node x) {
    if (x.prev == null) head = x.next;     // x was the head
    else x.prev.next = x.next;

    if (x.next == null) tail = x.prev;     // x was the tail
    else x.next.prev = x.prev;

    x.prev = x.next = null;                // help the GC, avoid misuse
    size--;
    return x.data;
}

public int removeFirst() { return unlink(head); }
public int removeLast()  { return unlink(tail); }   // O(1) now!

public boolean removeValue(int v) {
    for (Node c = head; c != null; c = c.next)
        if (c.data == v) { unlink(c); return true; }
    return false;
}`,
      codeW: 8.4,
      points: ['One unlink() handles head, tail, middle and the single-node list.', 'removeLast is O(1): last week it was O(n).', 'Finding by value is still O(n); unlinking is O(1).'],
    },
    {
      type: 'table', title: 'Singly or doubly linked?',
      head: ['Operation', 'Singly (head + tail)', 'Doubly (head + tail)'],
      widths: [0.36, 0.32, 0.32],
      rows: [
        ['Add first or last', 'O(1)', 'O(1)'],
        ['Remove first', 'O(1)', 'O(1)'],
        ['Remove last', 'O(n): find the previous node', 'O(1)'],
        ['Delete a node you hold', 'O(n): find the previous node', 'O(1)'],
        ['Traverse backwards', 'Not possible', 'O(n)'],
        ['Memory per node (64-bit JVM)', 'About 24 bytes', 'About 32 bytes'],
      ],
      note: 'Byte sizes are typical with compressed references; exact numbers depend on the JVM.',
    },
    {
      type: 'diagram', title: 'Why LRU caches use a doubly linked list',
      visual: { kind: 'boxes', nodes: [
        { id: 'm', x: 0, y: 4, w: 30, h: 30, t: 'HashMap<key, Node>', s: 'find a node in O(1)', tone: 'sky' },
        { id: 'h', x: 0, y: 62, w: 18, h: 30, t: 'most recent', tone: 'good' },
        { id: 'a', x: 26, y: 62, w: 16, h: 30, t: 'B' },
        { id: 'b', x: 50, y: 62, w: 16, h: 30, t: 'A' },
        { id: 't', x: 74, y: 62, w: 26, h: 30, t: 'least recent', s: 'evict this', tone: 'bad' },
      ], edges: [{ a: 'm', b: 'b', dash: true }, { a: 'h', b: 'a' }, { a: 'a', b: 'b' }, { a: 'b', b: 't' }] },
      side: { head: 'get(A) in O(1)', items: ['The map gives A’s node directly.', 'unlink(A) in O(1), then addFirst(A).', 'When full, removeLast() evicts the oldest.', 'Java’s LinkedHashMap does exactly this (LeetCode 146).'] },
    },
    {
      type: 'mistakes', title: 'Doubly linked list bugs',
      items: [
        { bad: 'Updating next but forgetting the matching prev.', fix: 'Forward printing still works, backward breaks. Always test printBackward().' },
        { bad: 'Deleting the only node but leaving tail pointing at it.', fix: 'unlink sets head and tail from x.next and x.prev, so both become null.' },
        { bad: 'Setting p.next = n before n.next = p.next.', fix: 'You overwrite the only link to the rest. Link the new node first.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'You hold a reference to a middle node. How long does deleting it take in a doubly linked list?', options: ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'], answer: 1, why: 'The node knows both neighbours, so no walk is needed.' },
      { q: 'An LRU cache pairs the list with which structure?', options: ['A stack', 'A HashMap from key to node', 'A sorted array', 'A second list'], answer: 1, why: 'The map finds the node in O(1); the list reorders it in O(1).' },
    ] },

    // ---------------- Session 27 ----------------
    { type: 'divider', n: 27, icon: 'LuRefreshCcw', topics: ['A list with no end', 'Insertion and deletion with a tail reference', 'Traversal that stops at the start', 'Round robin and Josephus'] },
    {
      type: 'diagram', title: 'A circular list with only a tail reference',
      visual: { kind: 'cycle', center: 'tail.next = head', hot: 3, items: ['A (head)', 'B', 'C', 'D (tail)'] },
      side: { head: 'Why keep only tail?', items: ['tail.next is the head, so both ends are O(1).', 'Insert at the front: after the tail.', 'Insert at the back: after the tail, then move tail.', 'No node has next == null.'] },
    },
    {
      type: 'code', title: 'Insert and delete in a circular list', lang: 'java', file: 'CircularList.java',
      code: `private Node tail;                    // tail.next is the head

public void addFirst(int v) {
    Node n = new Node(v);
    if (tail == null) { n.next = n; tail = n; }   // points to itself
    else { n.next = tail.next; tail.next = n; }
}

public void addLast(int v) {
    addFirst(v);
    tail = tail.next;                 // the new node becomes the tail
}

public int removeFirst() {
    if (tail == null) throw new NoSuchElementException();
    Node head = tail.next;
    if (head == tail) tail = null;    // it was the only node
    else tail.next = head.next;
    return head.data;
}`,
      codeW: 8.4,
      points: ['A one-node circular list points to itself.', 'addLast is addFirst plus one step of the tail.', 'All three are O(1).'],
    },
    {
      type: 'code', title: 'Traversal that stops where it started', lang: 'java', file: 'CircularList.java',
      code: `public void print() {
    if (tail == null) { System.out.println("[]"); return; }
    Node c = tail.next;               // start at the head
    do {
        System.out.print(c.data + " ");
        c = c.next;
    } while (c != tail.next);         // back at the head: stop
    System.out.println();
}

// WRONG: while (c != null) never ends - there is no null`,
      points: ['do-while visits the head first, then checks.', 'Stop when you return to the starting node.', 'A while (c != null) loop runs forever.'],
    },
    {
      type: 'diagram', title: 'Round robin: each job gets a turn',
      visual: { kind: 'cycle', center: 'CPU', hot: 0, items: ['Job A: 30 ms left', 'Job B: 10 ms left', 'Job C: 50 ms left', 'Job D: 20 ms left'] },
      side: { head: 'With a 10 ms time slice', items: ['Run the job after tail for 10 ms.', 'If it is not finished, move tail forward: it goes to the back.', 'If it is finished, remove it from the circle.', 'Used by OS schedulers, turn-based games and load balancers.'] },
    },
    {
      type: 'code', title: 'The Josephus problem', lang: 'java', file: 'Josephus.java',
      code: `// n people in a circle; every k-th person leaves. Who is last?
static int josephus(int n, int k) {
    CircularList c = new CircularList();
    for (int i = 1; i <= n; i++) c.addLast(i);

    while (c.size() > 1) {
        for (int i = 1; i < k; i++)
            c.rotate();               // tail = tail.next
        int out = c.removeFirst();    // the k-th person
        System.out.print(out + " ");
    }
    return c.removeFirst();
}
// josephus(7, 3): leaves 3 6 2 7 5 1; survivor 4`,
      points: ['The circle never needs index wrapping.', 'rotate() is one line: tail = tail.next.', 'O(n·k) with a list; a maths formula gives O(n).'],
    },
    {
      type: 'table', title: 'Three lists compared',
      head: ['', 'Singly', 'Doubly', 'Circular (tail ref)'],
      widths: [0.28, 0.24, 0.24, 0.24],
      rows: [
        ['Last node’s next', 'null', 'null', 'The head'],
        ['Remove last', 'O(n)', 'O(1)', 'O(n) singly; O(1) if doubly'],
        ['Rotate by one', 'O(1) with tail', 'O(1)', 'O(1): move tail'],
        ['Traversal stop test', 'c == null', 'c == null', 'c == start'],
        ['Typical use', 'Stacks, simple lists', 'LRU, undo/redo, history', 'Schedulers, playlists on repeat'],
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A circular list stores only tail. How do you reach the head?', options: ['You cannot', 'tail.next', 'tail.prev', 'Walk n steps'], answer: 1, why: 'The last node links back to the first.' },
      { q: 'Why use do-while to print a circular list?', options: ['It is faster', 'So the start node is printed before the stop test', 'Java requires it', 'To avoid recursion'], answer: 1, why: 'A while loop would stop immediately, since c starts at the stop node.' },
    ] },
    {
      type: 'lab', title: 'Labs 25–28: circular list, polynomials, playlist', ref: 'Labs 25–28', time: '2 hours per lab',
      goal: 'Write three list programs that each print their state after every operation.',
      steps: [
        'Circular list with a tail reference: addFirst, addLast, removeFirst, rotate and print.',
        'Add two polynomials stored as linked lists of (coefficient, exponent) terms.',
        'Playlist manager on your DoublyLinkedList: next, previous, remove and add after current.',
        'Test edge cases: empty list, one node, removing the current song, wrap-around on repeat.',
      ],
      deliver: 'Three classes with a main() that prints each test; trainer sign-off for labs 25–28.',
      visual: { kind: 'terminal', title: 'Playlist', lines: [
        '> play',
        'Now: Monsoon Drive',
        '> next',
        'Now: City Lights',
        '> remove',
        'Removed. Now: Old Roads',
        '> prev  -> Monsoon Drive',
      ] },
    },
  ],
  recap: [
    'A doubly linked list adds prev links: backward traversal and O(1) deletion of a known node.',
    'Insertion fixes four references; link the new node first, then its neighbours.',
    'One unlink() method handles head, tail, middle and single-node cases.',
    'A circular list keeps only tail; tail.next is the head, and traversal stops at the start.',
    'Applications: LRU caches, undo history, round-robin scheduling, Josephus and playlists.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Reverse a doubly linked list by swapping prev and next in every node.', 'Count the nodes in a circular list.'] },
    { level: 'Core', items: ['Design a browser history with back and forward (LeetCode 1472).', 'Split a circular list into two halves.'] },
    { level: 'Stretch', items: ['LRU cache with your own DoublyLinkedList and a HashMap (LeetCode 146).', 'Flatten a multilevel doubly linked list (LeetCode 430).'] },
  ],
  next: {
    cards: [
      { icon: 'LuSigma', k: 'Next week', t: 'Polynomials with linked lists, java.util.LinkedList and iterators, and the Module 1 review.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 25–28 signed off. The Module 1 practical evaluation is next week.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'How would you store 5x³ + 2x + 7 as a linked list? What goes in each node?' },
    ],
  },
};
