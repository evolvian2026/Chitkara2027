// Data Structures, week 6: Singly linked lists. Sessions 21–24.
module.exports = {
  weekTitle: 'Singly linked lists',
  outcomes: [
    { icon: 'LuListX', t: 'Delete the first node, the last node, and a node by value or position without losing the list.' },
    { icon: 'LuSearch', t: 'Search and update by value, and reverse a list iteratively and recursively.' },
    { icon: 'LuRabbit', t: 'Use fast and slow pointers for the middle node, the N-th node from the end and palindromes.' },
    { icon: 'LuRefreshCcw', t: 'Detect a cycle with Floyd’s algorithm and find where the cycle starts.' },
    { icon: 'LuGitMerge', t: 'Merge two sorted lists with a dummy node, and remove duplicates from sorted and unsorted lists.' },
  ],
  roadmap: [
    { icon: 'LuLink', k: 'Week 5', t: 'Quick sort and linked lists', s: 'Partitioning, Comparator chains, nodes and insertion.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Singly linked lists', s: 'Deletion, reversal, fast and slow pointers, merging.' },
    { icon: 'LuArrowLeftRight', k: 'Week 7', t: 'Doubly and circular lists', s: 'Two-way links, circular lists, polynomials and a playlist.' },
    { icon: 'LuFlaskConical', k: 'Labs 21–24', t: 'Two-pointer and doubly linked labs', s: 'Middle node, cycles, DoublyLinkedList.' },
  ],
  body: [
    // ---------------- Session 21 ----------------
    { type: 'divider', n: 21, icon: 'LuListX', topics: ['Deleting the first node', 'Deleting the last node', 'Deleting by value or position', 'Garbage collection and null bugs'] },
    {
      type: 'keyidea', icon: 'LuListX',
      statement: 'To delete a node, make the node before it point past it. Nothing else holds the node, so Java’s garbage collector reclaims it.',
      sub: 'That is why almost every deletion starts by finding the previous node, and why deleting the head is a special case: it has no previous node.',
    },
    {
      type: 'diagram', title: 'Delete 30 by relinking its neighbour',
      visual: { kind: 'boxes', nodes: [
        { id: 'h', x: 0, y: 36, w: 12, h: 20, t: 'head', tone: 'acc' },
        { id: 'a', x: 18, y: 32, w: 16, h: 28, t: '12' },
        { id: 'b', x: 41, y: 32, w: 16, h: 28, t: '7', s: 'prev', tone: 'sky' },
        { id: 'c', x: 64, y: 4, w: 16, h: 28, t: '30', s: 'unreachable', tone: 'bad' },
        { id: 'd', x: 84, y: 32, w: 16, h: 28, t: '41' },
      ], edges: [{ a: 'h', b: 'a' }, { a: 'a', b: 'b' }, { a: 'b', b: 'd', t: 'prev.next = prev.next.next', tone: 'good' }, { a: 'c', b: 'd', dash: true }] },
      side: { head: 'Steps', items: ['Walk until prev.next holds the value 30.', 'prev.next = prev.next.next.', 'If the deleted node was the tail, tail = prev.', 'size--.'] },
    },
    {
      type: 'code', title: 'Delete the first and the last node', lang: 'java', file: 'SinglyLinkedList.java',
      code: `public int deleteFirst() {
    if (head == null) throw new NoSuchElementException();
    int v = head.data;
    head = head.next;                  // old head is now garbage
    if (head == null) tail = null;     // list became empty
    size--;
    return v;
}

public int deleteLast() {              // O(n): no back links
    if (head == null) throw new NoSuchElementException();
    if (head == tail) return deleteFirst();
    Node prev = head;
    while (prev.next != tail) prev = prev.next;
    int v = tail.data;
    prev.next = null;
    tail = prev;
    size--;
    return v;
}`,
      points: ['deleteFirst is O(1); deleteLast is O(n) even with a tail reference.', 'A one-node list is a special case for both.', 'Week 7’s doubly linked list makes deleteLast O(1).'],
    },
    {
      type: 'code', title: 'Delete by value', lang: 'java', file: 'SinglyLinkedList.java',
      code: `public boolean deleteByValue(int value) {
    if (head == null) return false;
    if (head.data == value) {            // no node before the head
        deleteFirst();
        return true;
    }

    Node prev = head;
    while (prev.next != null && prev.next.data != value)
        prev = prev.next;                // stop one node early
    if (prev.next == null) return false; // not found

    if (prev.next == tail) tail = prev;  // deleting the last node
    prev.next = prev.next.next;
    size--;
    return true;
}`,
      codeW: 8.4,
      points: ['Check prev.next, not prev, so you stop at the node before the target.', 'Update tail before unlinking the last node.', 'O(n) in the worst case; deletes the first match only.'],
    },
    {
      type: 'code', title: 'Delete at a position', lang: 'java', file: 'SinglyLinkedList.java',
      code: `public int deleteAtPosition(int pos) {
    if (pos < 0 || pos >= size)
        throw new IndexOutOfBoundsException("pos " + pos);
    if (pos == 0) return deleteFirst();

    Node prev = head;
    for (int i = 0; i < pos - 1; i++)    // walk to pos - 1
        prev = prev.next;

    Node gone = prev.next;
    if (gone == tail) tail = prev;
    prev.next = gone.next;
    size--;
    return gone.data;
}

// list: 12 -> 7 -> 30 -> 41
// deleteAtPosition(2) returns 30; list: 12 -> 7 -> 41`,
      codeW: 8.4,
      points: ['Validate the position first: size makes this an O(1) check.', 'Walk pos − 1 steps to reach the node before the target.', 'A named local (gone) makes the relinking easy to read.'],
    },
    {
      type: 'mistakes', title: 'Deletion bugs',
      items: [
        { bad: 'while (cur.next.data != value) without checking cur.next != null.', fix: 'A missing value walks off the end: NullPointerException. Test cur.next first.' },
        { bad: 'Deleting the tail node but leaving tail pointing at it.', fix: 'Set tail = prev, or the next insertAtTail links to a dead node.' },
        { bad: 'Forgetting the head case in deleteByValue.', fix: 'The head has no previous node: handle it first with deleteFirst().' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why is deleteLast O(n) on a singly linked list even with a tail reference?', options: ['Java is slow', 'You must find the node before the tail by walking from head', 'The tail must be copied', 'Garbage collection'], answer: 1, why: 'Nodes only point forward, so the previous node must be found by walking.' },
      { q: 'After head = head.next, what happens to the old first node?', options: ['It stays in the list', 'It becomes unreachable and is garbage collected', 'Java throws an error', 'It moves to the tail'], answer: 1, why: 'No reference points to it any more.' },
    ] },

    // ---------------- Session 22 ----------------
    { type: 'divider', n: 22, icon: 'LuRepeat', topics: ['Searching and updating by value', 'Reversing with three references', 'Reversing recursively', 'Tracing references step by step'] },
    {
      type: 'code', title: 'Search and update', lang: 'java', file: 'SinglyLinkedList.java',
      code: `public int indexOf(int value) {
    int i = 0;
    for (Node cur = head; cur != null; cur = cur.next, i++)
        if (cur.data == value) return i;
    return -1;                          // not found
}

public boolean update(int oldValue, int newValue) {
    for (Node cur = head; cur != null; cur = cur.next) {
        if (cur.data == oldValue) {
            cur.data = newValue;        // change data, keep links
            return true;
        }
    }
    return false;
}

// get(index) walks the same way: O(n), not O(1)`,
      codeW: 8.4,
      points: ['All three are O(n): there is no index to jump to.', 'Updating changes data only; the structure stays the same.', 'A for loop with two updates keeps cur and i in step.'],
    },
    {
      type: 'diagram', title: 'Reversing in place with prev, cur and next',
      visual: { kind: 'array', rows: [
        { label: 'Start', values: [1, 2, 3, 4], hot: [0], pointers: [{ i: 0, t: 'cur' }] },
        { label: 'After 2 steps', values: ['1←', '2←', 3, 4], hot: [2], pointers: [{ i: 1, t: 'prev' }, { i: 2, t: 'cur' }] },
        { label: 'Done', values: ['1←', '2←', '3←', '4←'], hot: [3], pointers: [{ i: 3, t: 'new head', tone: 'good' }] },
      ], caption: 'Each step turns one arrow round. 1’s next becomes null; head becomes 4.' },
      side: { head: 'Each step', items: ['next = cur.next (save the rest).', 'cur.next = prev (turn the arrow).', 'prev = cur; cur = next (move on).', 'Stop when cur is null; prev is the new head.'] },
    },
    {
      type: 'code', title: 'Reverse in place: three references', lang: 'java', file: 'SinglyLinkedList.java',
      code: `public void reverse() {            // O(n) time, O(1) space
    Node prev = null, cur = head;
    tail = head;                   // old head becomes the tail

    while (cur != null) {
        Node next = cur.next;      // 1. save the rest
        cur.next = prev;           // 2. turn the arrow
        prev = cur;                // 3. move prev on
        cur = next;                //    and cur
    }
    head = prev;                   // last node seen
}`,
      points: ['Save next before changing cur.next, or the rest of the list is lost.', 'When cur becomes null, prev holds the old last node.', 'Remember to swap head and tail.'],
    },
    {
      type: 'code', title: 'Reverse recursively', lang: 'java', file: 'SinglyLinkedList.java',
      code: `public void reverseRecursive() {   // O(n) time, O(n) stack
    tail = head;
    head = rev(head);
}

private Node rev(Node n) {
    if (n == null || n.next == null)
        return n;                  // last node: the new head
    Node newHead = rev(n.next);    // reverse the rest first
    n.next.next = n;               // next node points back
    n.next = null;                 // n is now the end
    return newHead;
}

// rev(1): rev(2): rev(3) returns 3
//   back in rev(2): 3.next = 2, 2.next = null
//   back in rev(1): 2.next = 1, 1.next = null`,
      points: ['Trust the recursion: rev(n.next) returns the reversed rest.', 'One stack frame per node: a 100,000-node list can overflow the stack.', 'Prefer the iterative version in production code.'],
    },
    {
      type: 'table', title: 'Trace reverse() on 1 → 2 → 3',
      head: ['Step', 'prev', 'cur', 'next', 'Links so far'],
      widths: [0.12, 0.14, 0.14, 0.14, 0.46],
      rows: [
        ['Start', 'null', '1', '–', '1 → 2 → 3 → null'],
        ['1', '1', '2', '2', 'null ← 1     2 → 3'],
        ['2', '2', '3', '3', 'null ← 1 ← 2     3'],
        ['3', '3', 'null', 'null', 'null ← 1 ← 2 ← 3'],
        ['End', 'head = 3', '', '', '3 → 2 → 1 → null'],
      ],
      note: 'Tracing on paper like this is the fastest way to find a reference bug: draw a box per node and an arrow per next.',
    },
    { type: 'quiz', questions: [
      { q: 'In iterative reverse, what must happen before cur.next = prev?', options: ['prev = cur', 'Save next = cur.next', 'head = cur', 'Nothing'], answer: 1, why: 'Otherwise you lose the only reference to the rest of the list.' },
      { q: 'What extra space does the recursive reverse use?', options: ['O(1)', 'O(log n)', 'O(n) for the call stack', 'O(n²)'], answer: 2, why: 'One stack frame per node until the base case.' },
    ] },

    // ---------------- Session 23 ----------------
    { type: 'divider', n: 23, icon: 'LuRabbit', topics: ['The tortoise and the hare', 'The middle node in one pass', 'Floyd’s cycle detection', 'N-th from the end; palindrome lists'] },
    {
      type: 'diagram', title: 'Fast moves two steps, slow moves one',
      visual: { kind: 'array', rows: [
        { label: 'Step 0', values: [1, 2, 3, 4, 5], hot: [0], pointers: [{ i: 0, t: 'slow, fast' }] },
        { label: 'Step 1', values: [1, 2, 3, 4, 5], hot: [1, 2], pointers: [{ i: 1, t: 'slow' }, { i: 2, t: 'fast' }] },
        { label: 'Step 2', values: [1, 2, 3, 4, 5], hot: [2, 4], pointers: [{ i: 2, t: 'slow = middle', tone: 'good' }, { i: 4, t: 'fast' }] },
      ], caption: 'When fast reaches the end, slow is halfway: the middle in one pass, without counting.' },
      side: { head: 'Uses', items: ['Middle node: stop when fast or fast.next is null.', 'Cycle: if fast ever meets slow, there is a loop.', 'Palindrome: find the middle, reverse the second half, compare.', 'Even length: this version stops at the second middle.'] },
    },
    {
      type: 'code', title: 'Middle node and N-th from the end', lang: 'java', file: 'TwoPointers.java',
      code: `static Node middle(Node head) {
    Node slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;                    // second middle if even
}

static Node nthFromEnd(Node head, int n) {
    Node lead = head, lag = head;
    for (int i = 0; i < n; i++) {   // lead gets n nodes ahead
        if (lead == null) return null;
        lead = lead.next;
    }
    while (lead != null) {          // move together
        lead = lead.next;
        lag = lag.next;
    }
    return lag;                     // n-th from the end
}`,
      points: ['Both are one pass, O(n) time and O(1) space.', 'The gap of n nodes stays fixed as both pointers move.', 'Check fast.next before fast.next.next.'],
    },
    {
      type: 'diagram', title: 'Floyd’s cycle detection',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 40, w: 13, h: 20, t: '1' },
        { id: 'b', x: 19, y: 40, w: 13, h: 20, t: '2' },
        { id: 'c', x: 38, y: 40, w: 13, h: 20, t: '3', s: 'cycle start', tone: 'acc' },
        { id: 'd', x: 60, y: 6, w: 13, h: 20, t: '4' },
        { id: 'e', x: 84, y: 40, w: 13, h: 20, t: '5' },
        { id: 'f', x: 60, y: 74, w: 13, h: 20, t: '6', s: 'meet here', tone: 'good' },
      ], edges: [{ a: 'a', b: 'b' }, { a: 'b', b: 'c' }, { a: 'c', b: 'd' }, { a: 'd', b: 'e' }, { a: 'e', b: 'f' }, { a: 'f', b: 'c', tone: 'bad' }] },
      side: { head: 'Two phases', items: ['Phase 1: move slow by 1 and fast by 2. If they meet, there is a cycle.', 'Phase 2: put one pointer back at head; move both by 1.', 'Where they meet again is the start of the cycle.', 'No extra memory, unlike a HashSet of visited nodes.'] },
    },
    {
      type: 'code', title: 'hasCycle and the cycle start', lang: 'java', file: 'Floyd.java',
      code: `static boolean hasCycle(Node head) {
    Node slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;    // same node object
    }
    return false;                         // fast fell off the end
}

static Node cycleStart(Node head) {
    Node slow = head, fast = head;
    do {                                  // phase 1
        if (fast == null || fast.next == null) return null;
        slow = slow.next;
        fast = fast.next.next;
    } while (slow != fast);
    Node p = head;                        // phase 2
    while (p != slow) { p = p.next; slow = slow.next; }
    return p;
}`,
      points: ['Compare nodes with ==, not their data: values can repeat.', 'Why phase 2 works: head-to-start distance equals meeting-point-to-start distance, modulo the loop length.', 'O(n) time, O(1) space.'],
    },
    {
      type: 'steps', title: 'Is the list a palindrome? (1 → 2 → 2 → 1)',
      steps: [
        { head: 'Middle', text: 'Use slow and fast to find the middle node.' },
        { head: 'Reverse', text: 'Reverse the second half in place: 1 → 2 and 1 → 2.' },
        { head: 'Compare', text: 'Walk both halves together; any mismatch means no.' },
        { head: 'Restore', text: 'Reverse the second half again so the caller’s list is unchanged.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In Floyd’s algorithm, what proves there is a cycle?', options: ['fast reaches null', 'slow and fast point to the same node', 'The list is long', 'Two nodes have equal data'], answer: 1, why: 'In a list without a loop, fast always reaches the end first.' },
      { q: 'To find the 3rd node from the end in one pass, how far ahead does lead start?', options: ['1 node', '3 nodes', 'Half the list', 'At the tail'], answer: 1, why: 'When lead reaches null, lag is exactly 3 nodes behind it.' },
    ] },

    // ---------------- Session 24 ----------------
    { type: 'divider', n: 24, icon: 'LuGitMerge', topics: ['Merging two sorted lists', 'The dummy-node trick', 'Removing duplicates from a sorted list', 'Removing duplicates with a HashSet'] },
    {
      type: 'diagram', title: 'Merging two sorted lists',
      visual: { kind: 'array', rows: [
        { label: 'List a', values: [1, 4, 7], hot: [0], pointers: [{ i: 0, t: 'a' }] },
        { label: 'List b', values: [2, 3, 8], hot: [0], pointers: [{ i: 0, t: 'b' }] },
        { label: 'Result', values: [1, 2, 3, 4, 7, 8], hot: [0, 1, 2], pointers: [{ i: 0, t: 'after dummy' }] },
      ], caption: 'Take the smaller head, attach it, advance that list. Attach whatever is left at the end.' },
      side: { head: 'Why a dummy node?', items: ['The first node of the result is not known in advance.', 'A dummy gives tail something to attach to from the start.', 'Return dummy.next at the end.', 'No new data nodes: existing nodes are relinked.'] },
    },
    {
      type: 'code', title: 'Merge with a dummy node', lang: 'java', file: 'Merge.java',
      code: `static Node merge(Node a, Node b) {
    Node dummy = new Node(0), tail = dummy;
    while (a != null && b != null) {
        if (a.data <= b.data) {      // <= keeps it stable
            tail.next = a;
            a = a.next;
        } else {
            tail.next = b;
            b = b.next;
        }
        tail = tail.next;
    }
    tail.next = (a != null) ? a : b; // attach the rest
    return dummy.next;
}`,
      points: ['O(m + n) time, O(1) extra space.', 'This is the merge step of merge sort on linked lists.', 'Merge sort suits linked lists well: no random access needed.'],
    },
    {
      type: 'code', title: 'Removing duplicates', lang: 'java', file: 'Dedupe.java',
      code: `// sorted list: duplicates are neighbours, O(n), O(1) space
static void dedupeSorted(Node head) {
    Node cur = head;
    while (cur != null && cur.next != null) {
        if (cur.data == cur.next.data)
            cur.next = cur.next.next;   // skip the copy
        else
            cur = cur.next;             // move only when different
    }
}

// unsorted list: remember what we have seen, O(n), O(n) space
static void dedupeUnsorted(Node head) {
    Set<Integer> seen = new HashSet<>();
    Node prev = null;
    for (Node cur = head; cur != null; cur = cur.next) {
        if (seen.add(cur.data)) prev = cur;   // first time
        else prev.next = cur.next;            // drop it
    }
}`,
      codeW: 8.4,
      points: ['In the sorted version, do not advance after deleting: there may be three copies.', 'HashSet.add returns false for a value already seen.', 'Without extra space, an unsorted list needs O(n²) with two loops.'],
    },
    {
      type: 'table', title: 'This week’s operations at a glance',
      head: ['Operation', 'Time', 'Extra space', 'Key idea'],
      widths: [0.3, 0.14, 0.18, 0.38],
      rows: [
        ['Delete first', 'O(1)', 'O(1)', 'head = head.next'],
        ['Delete last or by value', 'O(n)', 'O(1)', 'Find the previous node'],
        ['Reverse', 'O(n)', 'O(1) or O(n)', 'Save, turn, move'],
        ['Middle, N-th from end, cycle', 'O(n)', 'O(1)', 'Two pointers'],
        ['Merge two sorted lists', 'O(m + n)', 'O(1)', 'Dummy node'],
        ['Dedupe sorted / unsorted', 'O(n)', 'O(1) / O(n)', 'Neighbours / HashSet'],
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why do we return dummy.next and not dummy?', options: ['dummy is null', 'dummy is a placeholder that holds no real data', 'To save memory', 'dummy is the tail'], answer: 1, why: 'The real result starts at the node after the dummy.' },
      { q: 'Sorted list 1 → 1 → 1 → 2. Why must dedupeSorted not move cur after deleting?', options: ['It would be slower', 'It would skip the third 1', 'It would loop forever', 'It must, actually'], answer: 1, why: 'After removing one copy, the next node may be another copy.' },
    ] },
    {
      type: 'lab', title: 'Labs 21–24: two pointers and a doubly linked list', ref: 'Labs 21–24', time: '4 hours',
      goal: 'Add two-pointer methods to SinglyLinkedList, then build a DoublyLinkedList ready for week 7.',
      steps: [
        'Labs 21–22: middle() and nthFromEnd(n) with fast and slow pointers; test odd, even and short lists.',
        'hasCycle() with Floyd’s algorithm; build a cycle by hand and find where it starts.',
        'Labs 23–24: DoublyLinkedList with prev and next; traverse forwards and backwards; insert at any position.',
        'Delete at any position in the DoublyLinkedList; test head, tail and middle, and print both directions.',
      ],
      deliver: 'Both classes with a main() that prints every test case; trainer sign-off for labs 21–24.',
      visual: { kind: 'terminal', title: 'Test run', lines: [
        '$ java ListLab',
        'middle(1..5)   : 3',
        'middle(1..6)   : 4',
        'nthFromEnd(2)  : 5',
        'hasCycle       : true',
        'cycle starts at: 3',
        'dll back       : 5 4 3 2 1',
      ] },
    },
  ],
  recap: [
    'Delete by making the previous node skip the target; the head has no previous node, so handle it first.',
    'Search, update and get are O(n); reverse with save, turn and move in O(1) space.',
    'Fast and slow pointers find the middle and the N-th from the end in one pass.',
    'Floyd’s algorithm detects a cycle and finds its start with O(1) extra space.',
    'A dummy node simplifies merging; dedupe sorted lists in place and unsorted lists with a HashSet.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Remove all nodes with a given value (LeetCode 203).', 'Delete the middle node of a list (LeetCode 2095).'] },
    { level: 'Core', items: ['Palindrome linked list (LeetCode 234) in O(1) space.', 'Remove the N-th node from the end (LeetCode 19) in one pass.'] },
    { level: 'Stretch', items: ['Reverse nodes in groups of k (LeetCode 25).', 'Sort a linked list with merge sort (LeetCode 148).'] },
  ],
  next: {
    cards: [
      { icon: 'LuArrowLeftRight', k: 'Next week', t: 'Doubly linked lists: structure, insertion, deletion and trade-offs; circular linked lists.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 21–24 signed off. Your DoublyLinkedList is the base for the playlist lab.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'What would deleteLast() need to become O(1)? Sketch the node fields.' },
    ],
  },
};
