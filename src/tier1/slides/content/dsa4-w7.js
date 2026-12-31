// Tier 1 · Data Structures and Algorithms, week 7: Linked lists. Lectures 31–35.
module.exports = {
  weekTitle: 'Linked lists',
  outcomes: [
    { icon: 'LuLink', t: 'Build a singly linked list and insert, delete, traverse and search it without losing nodes.' },
    { icon: 'LuUndo2', t: 'Reverse a list iteratively and recursively, and find the middle and the nth node from the end.' },
    { icon: 'LuRabbit', t: 'Use fast and slow pointers to detect a cycle, find where it starts, and check a palindrome.' },
    { icon: 'LuMerge', t: 'Merge two sorted lists and sort a list with merge sort in O(n log n).' },
    { icon: 'LuTrophy', t: 'Sit Contest 6 and upsolve every problem you missed.' },
  ],
  roadmap: [
    { icon: 'LuGitBranch', k: 'Week 6', t: 'Recursion, backtracking', s: 'Recursion trees, subsets, permutations, N-Queens.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Linked lists', s: 'Reversal, cycles, merging, fast and slow pointers.' },
    { icon: 'LuLayers', k: 'Week 8', t: 'Stacks and queues', s: 'Monotonic stack, deque, mid-semester re-test.' },
    { icon: 'LuTrophy', k: 'Weeks 9–16', t: 'Trees to placement', s: 'Trees, graphs, DP, mocks.' },
  ],
  body: [
    // ---------------- Lecture 31 ----------------
    { type: 'divider', n: 31, icon: 'LuLink', topics: ['Nodes and pointers', 'Insert at head, tail and position', 'Delete by value', 'Traverse and search'] },
    {
      type: 'diagram', title: 'A linked list is a chain of nodes',
      visual: { kind: 'boxes', nodes: [
        { id: 'h', x: 2, y: 38, w: 12, h: 20, t: 'head', tone: 'acc' },
        { id: 'a', x: 20, y: 34, w: 14, h: 28, t: '10', s: 'next →' },
        { id: 'b', x: 40, y: 34, w: 14, h: 28, t: '20', s: 'next →' },
        { id: 'c', x: 60, y: 34, w: 14, h: 28, t: '30', s: 'next →' },
        { id: 'n', x: 80, y: 38, w: 16, h: 20, t: 'null', tone: 'muted' },
      ], edges: [{ a: 'h', b: 'a' }, { a: 'a', b: 'b' }, { a: 'b', b: 'c' }, { a: 'c', b: 'n' }] },
      side: { head: 'List vs array', items: ['Nodes live anywhere in memory.', 'Insert or delete at a known node: O(1).', 'Reach the kth item: O(k), no indexing.', 'Extra memory: one pointer per node.'] },
    },
    {
      type: 'code', title: 'The node and insert at head', lang: 'java', file: 'LinkedList.java',
      code: `class Node {
    int val;
    Node next;
    Node(int val) { this.val = val; }
}

Node insertHead(Node head, int val) {
    Node n = new Node(val);
    n.next = head;          // point at the old head first
    return n;               // n is the new head
}

Node insertTail(Node head, int val) {
    Node n = new Node(val);
    if (head == null) return n;
    Node cur = head;
    while (cur.next != null) cur = cur.next;
    cur.next = n;
    return head;
}`,
      points: ['Head insert: O(1).', 'Tail insert: O(n) unless you keep a tail pointer.', 'Always handle the empty list.', 'Return the head so the caller sees changes.'],
    },
    {
      type: 'code', title: 'Delete by value with a dummy node', lang: 'cpp', file: 'delete.cpp',
      code: `struct Node { int val; Node* next; Node(int v): val(v), next(nullptr) {} };

Node* deleteValue(Node* head, int x) {
    Node dummy(0);
    dummy.next = head;
    Node* prev = &dummy;
    while (prev->next != nullptr) {
        if (prev->next->val == x) {
            Node* del = prev->next;
            prev->next = del->next;   // unlink
            delete del;               // free in C++
            break;                    // first match only
        }
        prev = prev->next;
    }
    return dummy.next;
}`,
      codeW: 8.6,
      points: ['A dummy before head removes the head special case.', 'Stop at the node before the one to delete.', 'C++: free the node; Java: the GC does it.', 'Delete every match: drop the break, do not advance after unlinking.'],
    },
    {
      type: 'table', title: 'Linked list operations and their cost',
      head: ['Operation', 'Singly linked', 'Array (dynamic)'],
      widths: [0.4, 0.3, 0.3],
      firstBold: true,
      rows: [
        ['Access the kth element', 'O(k)', 'O(1)'],
        ['Insert or delete at head', 'O(1)', 'O(n)'],
        ['Insert at tail (with tail pointer)', 'O(1)', 'O(1) amortised'],
        ['Delete a given node (have prev)', 'O(1)', 'O(n)'],
        ['Search for a value', 'O(n)', 'O(n), O(log n) if sorted'],
      ],
      note: 'Binary search does not help on a list: jumping to the middle is already O(n).',
    },
    {
      type: 'mistakes', title: 'Pointer mistakes that lose nodes',
      items: [
        { bad: 'head = n; then n.next = head (order swapped).', fix: 'Set n.next first, then move head.' },
        { bad: 'Reading cur.next.val without a null check.', fix: 'Loop while cur.next != null.' },
        { bad: 'Special-case code for deleting the head.', fix: 'Use a dummy node before head.' },
        { bad: 'Forgetting to return the new head.', fix: 'Every changing function returns head.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'List 5 → 8 → 2. After insertHead(1) then insertTail(9), the list is:', options: ['1 → 5 → 8 → 2 → 9', '5 → 8 → 2 → 1 → 9', '9 → 1 → 5 → 8 → 2', '1 → 9 → 5 → 8 → 2'], answer: 0, why: 'Head insert puts 1 first; tail insert puts 9 last.' },
        { q: 'Why does a dummy node help deletion?', options: ['It is faster', 'The head then has a previous node like every other node', 'It saves memory', 'C++ requires it'], answer: 1, why: 'No special case for deleting the first node.' },
      ],
    },
    // ---------------- Lecture 32 ----------------
    { type: 'divider', n: 32, icon: 'LuUndo2', topics: ['Reverse iteratively', 'Reverse recursively', 'The middle node', 'nth node from the end'] },
    {
      type: 'diagram', title: 'Reversing with three pointers',
      visual: { kind: 'grid', rows: [['start', 'null', '1', '2 → 3 → null'], ['step 1', '1 → null', '2', '3 → null'], ['step 2', '2 → 1 → null', '3', 'null'], ['step 3', '3 → 2 → 1 → null', 'null', '–']], colHead: ['', 'prev (reversed part)', 'cur', 'rest'], hot: [[3, 1]], caption: 'Each step: save next, point cur back at prev, move both forward.' },
      side: { head: 'The loop body', items: ['next = cur.next', 'cur.next = prev', 'prev = cur', 'cur = next', 'Answer: prev is the new head.'] },
    },
    {
      type: 'code', title: 'Reverse: iterative and recursive', lang: 'java', file: 'Reverse.java',
      code: `Node reverse(Node head) {             // O(n) time, O(1) space
    Node prev = null, cur = head;
    while (cur != null) {
        Node next = cur.next;
        cur.next = prev;
        prev = cur;
        cur = next;
    }
    return prev;
}

Node reverseRec(Node head) {          // O(n) time, O(n) stack
    if (head == null || head.next == null) return head;
    Node newHead = reverseRec(head.next);
    head.next.next = head;            // the next node points back
    head.next = null;
    return newHead;
}`,
      codeW: 8.4,
      points: ['Iterative is the interview default.', 'Recursive: trust the call to reverse the rest.', 'head.next.next = head flips one link.', 'Deep lists can overflow the recursive stack.'],
    },
    {
      type: 'code', title: 'Middle node and nth from the end', lang: 'cpp', file: 'two_pointers.cpp',
      code: `// middle: slow moves 1, fast moves 2
Node* middle(Node* head) {
    Node* slow = head; Node* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;      // 1..5 -> 3; 1..6 -> 4 (second middle)
}

// remove nth from end: give fast an n-step head start
Node* removeNthFromEnd(Node* head, int n) {
    Node dummy(0); dummy.next = head;
    Node* fast = &dummy; Node* slow = &dummy;
    for (int i = 0; i <= n; i++) fast = fast->next;
    while (fast != nullptr) { slow = slow->next; fast = fast->next; }
    slow->next = slow->next->next;   // skip the target
    return dummy.next;
}`,
      codeW: 8.6,
      points: ['One pass each, O(1) extra space.', 'Even length gives the second middle.', 'n + 1 steps ahead leaves slow before the target.', 'The dummy handles removing the head.'],
    },
    {
      type: 'diagram', title: 'Remove the 2nd node from the end of 1 → 2 → 3 → 4 → 5',
      visual: { kind: 'array', values: ['D', '1', '2', '3', '4', '5', 'null'], pointers: [{ i: 3, t: 'slow' }, { i: 6, t: 'fast' }], hot: [4], caption: 'fast is 3 steps ahead of slow; when fast hits null, slow.next (4) is removed.' },
      side: { head: 'Result', items: ['Start: both at dummy D.', 'fast moves n + 1 = 3 steps.', 'Move both until fast is null.', 'List becomes 1 → 2 → 3 → 5.'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Middle node (second middle) of 2 → 4 → 6 → 8:', options: ['2', '4', '6', '8'], answer: 2, why: 'slow stops at index 2 when fast runs out: value 6.' },
        { q: 'In iterative reverse, what is returned at the end?', options: ['head', 'cur', 'prev', 'next'], answer: 2, why: 'cur is null when the loop ends; prev is the last node, now the head.' },
      ],
    },
    // ---------------- Lecture 33 ----------------
    { type: 'divider', n: 33, icon: 'LuRabbit', topics: ['Floyd’s cycle detection', 'Finding the cycle start', 'Palindrome list', 'Intersection point'] },
    {
      type: 'diagram', title: 'A list with a cycle',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 4, y: 40, w: 16, h: 20, t: '3', s: 'head' },
        { id: 'b', x: 34, y: 40, w: 18, h: 20, t: '2', s: 'cycle start', tone: 'acc' },
        { id: 'c', x: 72, y: 10, w: 16, h: 20, t: '0' },
        { id: 'd', x: 72, y: 70, w: 16, h: 20, t: '−4' },
      ], edges: [{ a: 'a', b: 'b' }, { a: 'b', b: 'c' }, { a: 'c', b: 'd' }, { a: 'd', b: 'b', t: 'back to 2' }] },
      side: { head: 'Floyd’s idea', items: ['slow moves 1, fast moves 2.', 'No cycle: fast reaches null.', 'Cycle: fast laps slow and they meet.', 'O(n) time, O(1) space; no hash set.'] },
    },
    {
      type: 'code', title: 'Detect the cycle, then find where it starts', lang: 'java', file: 'Cycle.java',
      code: `Node cycleStart(Node head) {
    Node slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) {          // met inside the cycle
            Node p = head;
            while (p != slow) {      // both move one step
                p = p.next;
                slow = slow.next;
            }
            return p;                // the cycle start
        }
    }
    return null;                     // no cycle
}`,
      codeW: 8.4,
      points: ['Compare nodes (references), not values.', 'Phase 2: one pointer restarts from head.', 'They meet exactly at the cycle start.', 'Example: 3 → 2 → 0 → −4 → back to 2 gives 2.'],
    },
    {
      type: 'keyidea', icon: 'LuRabbit', title: 'Why restarting from head finds the cycle start',
      statement: 'Let a be the distance to the cycle start and c the cycle length. When they meet, the distance from the meeting point to the start (going forward) equals a, modulo c.',
      sub: 'So a pointer from head and a pointer from the meeting point, both moving one step, arrive at the start together.',
    },
    {
      type: 'steps', title: 'Palindrome list in O(1) extra space',
      steps: [
        { icon: 'LuRabbit', head: 'Find the middle', text: 'Slow and fast pointers.' },
        { icon: 'LuUndo2', head: 'Reverse second half', text: 'Reverse from slow onwards.' },
        { icon: 'LuArrowLeftRight', head: 'Compare', text: 'Walk both halves; any mismatch means false.' },
        { icon: 'LuRotateCcw', head: 'Restore', text: 'Reverse the second half back if the caller needs it.' },
      ],
    },
    {
      type: 'diagram', title: 'Intersection point: two pointers, swapped starts',
      visual: { kind: 'grid', rows: [['A', '4', '1', '8', '4', '5', '–'], ['B', '5', '6', '1', '8', '4', '5']], colHead: ['', '1', '2', '3', '4', '5', '6'], hot: [[0, 3], [1, 4]], caption: 'The lists share the nodes 8 → 4 → 5. A has 5 nodes, B has 6.' },
      side: { head: 'Switch heads at the end', items: ['pA walks A, then B; pB walks B, then A.', 'Both walk 5 + 6 = 11 steps at most.', 'They meet at the shared node 8.', 'No intersection: both reach null together.'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Floyd’s algorithm: fast reaches null. This means:', options: ['A cycle exists', 'There is no cycle', 'The list is a palindrome', 'The list is empty'], answer: 1, why: 'In a cycle, fast never reaches null.' },
        { q: 'Is 1 → 2 → 2 → 1 a palindrome?', options: ['Yes', 'No', 'Only if even length', 'Cannot tell in O(1) space'], answer: 0, why: 'Reverse the second half (1 → 2) and compare with 1 → 2: equal.' },
      ],
    },
    // ---------------- Lecture 34 ----------------
    { type: 'divider', n: 34, icon: 'LuMerge', topics: ['Doubly linked lists', 'Merging two sorted lists', 'Merge sort on a list', 'Choosing a list type'] },
    {
      type: 'diagram', title: 'A doubly linked list',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 6, y: 38, w: 18, h: 24, t: '7', s: 'prev | next' },
        { id: 'b', x: 41, y: 38, w: 18, h: 24, t: '3', s: 'prev | next' },
        { id: 'c', x: 76, y: 38, w: 18, h: 24, t: '9', s: 'prev | next' },
      ], edges: [{ a: 'a', b: 'b', t: 'next / prev' }, { a: 'b', b: 'c', t: 'next / prev' }] },
      side: { head: 'Two links per node', items: ['Walk forwards and backwards.', 'Delete a node in O(1) given only that node.', 'Four pointer updates per insert.', 'Used in LRU caches and browser history.'] },
    },
    {
      type: 'code', title: 'Doubly linked list: insert after and delete', lang: 'cpp', file: 'dll.cpp',
      code: `struct DNode { int val; DNode* prev; DNode* next; };

void insertAfter(DNode* p, DNode* n) {
    n->prev = p;
    n->next = p->next;
    if (p->next) p->next->prev = n;
    p->next = n;
}

void removeNode(DNode* n) {          // O(1), no search needed
    if (n->prev) n->prev->next = n->next;
    if (n->next) n->next->prev = n->prev;
    delete n;
}`,
      points: ['Set the new node’s links first.', 'Then fix the neighbours.', 'Null checks for the ends.', 'Sentinel head and tail nodes remove the checks.'],
    },
    {
      type: 'code', title: 'Merge two sorted lists', lang: 'java', file: 'Merge.java',
      code: `Node merge(Node a, Node b) {
    Node dummy = new Node(0), tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) { tail.next = a; a = a.next; }
        else                { tail.next = b; b = b.next; }
        tail = tail.next;
    }
    tail.next = (a != null) ? a : b;   // attach the leftover
    return dummy.next;
}
// [1, 2, 4] + [1, 3, 4] -> [1, 1, 2, 3, 4, 4]`,
      points: ['Relink existing nodes: O(1) extra space.', '<= keeps it stable.', 'The leftover is already sorted.', 'O(m + n) time.'],
    },
    {
      type: 'code', title: 'Merge sort on a linked list', lang: 'java', file: 'ListSort.java',
      code: `Node sortList(Node head) {
    if (head == null || head.next == null) return head;
    // split: slow ends at the end of the first half
    Node slow = head, fast = head.next;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    Node second = slow.next;
    slow.next = null;                   // cut the list in two
    return merge(sortList(head), sortList(second));
}
// 4 -> 2 -> 1 -> 3  becomes  1 -> 2 -> 3 -> 4`,
      points: ['fast starts at head.next so 2 nodes split 1 + 1.', 'Cutting with slow.next = null is essential.', 'O(n log n) time, O(log n) stack.', 'Quick sort is a poor fit: no random access.'],
    },
    {
      type: 'compare', title: 'Singly or doubly linked?',
      cols: [
        { head: 'Singly linked', icon: 'LuArrowRight', tone: 'sky', items: ['One pointer per node', 'Stacks, simple queues, hash buckets', 'Most interview problems', 'Deleting needs the previous node'] },
        { head: 'Doubly linked', icon: 'LuArrowLeftRight', tone: 'acc', items: ['Two pointers per node', 'LRU cache, undo/redo, deque', 'O(1) delete given the node', 'More pointers to keep right'] },
      ],
      verdict: 'In real code, prefer the library: java.util.LinkedList and std::list are both doubly linked.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Merging [2, 5, 9] and [1, 5, 6] gives:', options: ['[1, 2, 5, 5, 6, 9]', '[2, 5, 9, 1, 5, 6]', '[1, 2, 5, 6, 9]', '[1, 5, 2, 5, 6, 9]'], answer: 0, why: 'Take the smaller head each time; duplicates stay.' },
        { q: 'Why is merge sort preferred over quick sort for linked lists?', options: ['Quick sort is unstable only', 'Merge sort needs no random access and splits easily', 'Quick sort is O(n³)', 'Lists cannot be partitioned'], answer: 1, why: 'Merge sort only walks forwards; good pivots need random access.' },
      ],
    },
    // ---------------- Lecture 35 ----------------
    { type: 'divider', n: 35, icon: 'LuTrophy', topics: ['Contest 6: 60 minutes, AI-free', 'Spotting the list pattern', 'Editorial walkthrough', 'Upsolving'] },
    {
      type: 'table', title: 'Spotting the linked list pattern in a contest problem',
      head: ['The problem says', 'Think'],
      widths: [0.5, 0.5],
      rows: [
        ['“reverse”, “reorder”, “k groups”', 'Three-pointer reversal'],
        ['“middle”, “half”, “palindrome”', 'Slow and fast pointers'],
        ['“cycle”, “loop”, “repeat”', 'Floyd’s algorithm'],
        ['“kth from the end”', 'Gap of k between two pointers'],
        ['“sorted lists”, “combine”', 'Merge with a dummy node'],
      ],
    },
    {
      type: 'lab', title: 'Contest 6 and upsolving', ref: 'L35 practice', time: '60 min + editorial',
      goal: 'Solve linked list problems under time pressure without losing a node, then close every gap.',
      steps: [
        'Read all problems first (5 minutes); start with the one you are surest of.',
        'Draw the list and the pointers on paper before writing code.',
        'Test edge cases: empty list, one node, two nodes, change at the head.',
        'After the editorial, upsolve every unsolved problem and log the mistake.',
      ],
      deliver: 'Contest 6 submissions plus an upsolve log: problem, mistake, fix.',
      visual: { kind: 'terminal', title: 'upsolve-log.md', lines: ['# Contest 6 upsolve log', 'P1 NPE: fast.next.next on null', '   fix: check fast.next too', 'P2 lost head: no dummy node', 'P3 WA: compared values, not', '   nodes, in cycle check'] },
    },
  ],
  recap: [
    'A linked list trades O(1) insert and delete at a known node for O(n) access.',
    'A dummy node removes head special cases; always return the new head.',
    'Reverse with prev, cur and next; return prev.',
    'Slow and fast pointers find the middle, the nth from the end, cycles and their start.',
    'Merge sorted lists with a dummy; sort a list with merge sort in O(n log n).',
  ],
  practice: [
    { level: 'Warm-up', items: ['Implement a linked list class.', 'Reverse a list both ways.'] },
    { level: 'Core', items: ['Cycle start and palindrome list.', 'Merge two lists; sort a list.'] },
    { level: 'Stretch', items: ['Reverse nodes in k-groups.', 'Reorder list L0, Ln, L1, Ln−1…'] },
  ],
  next: {
    cards: [
      { icon: 'LuLayers', k: 'Next week', t: 'Stacks and queues: brackets, infix to postfix, monotonic stack, deque, then revision and the mid-semester re-test.' },
      { icon: 'LuTrophy', k: 'Checkpoint', t: 'Contest 6: 60 minutes, AI-free, then upsolve every unsolved problem.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Implement push and pop for a stack using your linked list’s head.' },
    ],
  },
};
