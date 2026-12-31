// Data Structures, week 10: monotonic stacks, queues, circular queues and deques. Sessions 35–38.
module.exports = {
  weekTitle: 'Monotonic stacks, queues and deques',
  outcomes: [
    { icon: 'LuTrendingUp', t: 'Solve next greater element and stock span in O(n) with a monotonic stack.' },
    { icon: 'LuArrowRightLeft', t: 'Describe the queue ADT (FIFO) and implement it with linked nodes.' },
    { icon: 'LuRefreshCw', t: 'Build a circular queue with modulo indexing and tell full from empty.' },
    { icon: 'LuArrowLeftRight', t: 'Use Deque and ArrayDeque as both a stack and a queue.' },
    { icon: 'LuSlidersHorizontal', t: 'Compute the sliding-window maximum with a monotonic deque, and preview PriorityQueue.' },
  ],
  roadmap: [
    { icon: 'LuLayers', k: 'Week 9', t: 'Stacks', s: 'ADT, two implementations, brackets, expressions.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Queues and deques', s: 'Monotonic stack, circular queue, sliding window.' },
    { icon: 'LuGitBranch', k: 'Week 11', t: 'Trees', s: 'Binary trees, traversals, binary search trees.' },
    { icon: 'LuFlaskConical', k: 'Labs 5–8', t: 'Queue labs', s: 'Linked queue, circular queue, NGE, window max.' },
  ],
  body: [
    // ---------------- Session 35 ----------------
    { type: 'divider', n: 35, icon: 'LuTrendingUp', topics: ['What “monotonic” means', 'Next greater element', 'Stock span', 'Recognising the pattern'] },
    {
      type: 'keyidea', icon: 'LuTrendingUp',
      statement: 'A monotonic stack keeps its items in sorted order. Before pushing a new item, pop everything that breaks the order. Each popped item has just found its answer: the new item.',
      sub: 'Every element is pushed once and popped at most once, so a pass that looks like nested loops is really O(n).',
    },
    {
      type: 'diagram', title: 'Next greater element, by hand',
      visual: { kind: 'array', rows: [
        { label: 'prices', values: [4, 5, 2, 10, 8], hot: [3] },
        { label: 'next greater', values: [5, 10, 10, -1, -1], hot: [1, 2] },
      ], caption: 'For each item, the first larger item to its right. 10 answers both 5 and 2; nothing beats 10 or 8.' },
      side: { head: 'Brute force vs stack', items: ['Brute force: scan right from each item, O(n²).', 'Stack: one pass, O(n).', 'Stack holds indices still waiting.', 'Values in it decrease from bottom to top.'] },
    },
    {
      type: 'table', title: 'Tracing the stack',
      head: ['i', 'a[i]', 'Popped (answer = a[i])', 'Stack after (indices)'],
      widths: [0.1, 0.14, 0.4, 0.36],
      rows: [
        ['0', '4', '–', '[0]'],
        ['1', '5', '0 (4 → 5)', '[1]'],
        ['2', '2', '–', '[1, 2]'],
        ['3', '10', '2 (2 → 10), 1 (5 → 10)', '[3]'],
        ['4', '8', '–', '[3, 4]'],
        ['end', '', '3 and 4 keep −1', ''],
      ],
      note: 'Store indices, not values: you need to know where to write each answer.',
    },
    {
      type: 'code', title: 'Next greater element in O(n)', lang: 'java', file: 'NextGreater.java',
      code: `static int[] nextGreater(int[] a) {
    int n = a.length;
    int[] ans = new int[n];
    Arrays.fill(ans, -1);                 // default: none found
    Deque<Integer> stack = new ArrayDeque<>();   // indices

    for (int i = 0; i < n; i++) {
        while (!stack.isEmpty() && a[stack.peek()] < a[i]) {
            ans[stack.pop()] = a[i];      // a[i] answers it
        }
        stack.push(i);                    // now waiting
    }
    return ans;
}

// nextGreater({4, 5, 2, 10, 8})  ->  [5, 10, 10, -1, -1]`,
      points: ['while, not if: one item can answer many.', 'Lab 7 is exactly this, with ArrayDeque.', 'Each index is pushed and popped once.'],
    },
    {
      type: 'code', title: 'Stock span', lang: 'java', file: 'StockSpan.java',
      code: `// span[i] = days in a row, ending today, with price <= today
static int[] span(int[] price) {
    int[] s = new int[price.length];
    Deque<Integer> stack = new ArrayDeque<>();  // indices

    for (int i = 0; i < price.length; i++) {
        while (!stack.isEmpty()
               && price[stack.peek()] <= price[i])
            stack.pop();  // cheaper days absorbed
        s[i] = stack.isEmpty() ? i + 1 : i - stack.peek();
        stack.push(i);
    }
    return s;
}

// prices 100 80 60 70 60 75 85
// span     1  1  1  2  1  4  6`,
      points: ['Looks left: previous greater element.', 'The span is the distance to it.', 'LeetCode 901 is the online version.'],
    },
    {
      type: 'table', title: 'Recognising the pattern',
      head: ['Question asks for', 'Stack order (bottom → top)', 'Pop while'],
      widths: [0.38, 0.32, 0.3],
      rows: [
        ['Next greater element', 'Decreasing', 'a[top] < a[i]'],
        ['Next smaller element', 'Increasing', 'a[top] > a[i]'],
        ['Previous greater (stock span)', 'Decreasing', 'a[top] <= a[i]'],
        ['Previous smaller', 'Increasing', 'a[top] >= a[i]'],
      ],
      note: 'Clue words: “next”, “nearest”, “first larger to the right”, “how many days until”.',
    },
    { type: 'quiz', questions: [
      { q: 'Why is next greater element O(n) despite the inner while loop?', options: ['The array is sorted', 'Each index is pushed and popped at most once', 'The while runs once', 'ArrayDeque is O(1)'], answer: 1, why: 'Total pops over the whole run can never exceed n.' },
      { q: 'Next greater element of [3, 1, 2]?', options: ['[-1, 2, -1]', '[1, 2, -1]', '[2, 2, -1]', '[-1, -1, -1]'], answer: 0, why: 'Nothing right of 3 is larger; 2 follows 1; nothing follows 2.' },
    ] },

    // ---------------- Session 36 ----------------
    { type: 'divider', n: 36, icon: 'LuArrowRightLeft', topics: ['The queue ADT: first in, first out', 'Array queue and false overflow', 'A linked-node queue', 'Queue: offer/poll vs add/remove'] },
    {
      type: 'keyidea', icon: 'LuArrowRightLeft',
      statement: 'A queue is first in, first out: add at the rear, remove from the front, like a ticket line. Print jobs, task schedulers and breadth-first search all use one.',
      sub: 'Both ends must be O(1). That rules out removing from index 0 of an ArrayList, which shifts every element.',
    },
    {
      type: 'diagram', title: 'An array queue and its false overflow',
      visual: { kind: 'array', rows: [
        { label: 'after 6 adds', values: ['A', 'B', 'C', 'D', 'E', 'F'], hot: [0, 5], pointers: [{ i: 0, t: 'front' }, { i: 5, t: 'rear' }] },
        { label: 'after 3 removes', values: ['·', '·', '·', 'D', 'E', 'F'], hot: [3, 5], pointers: [{ i: 3, t: 'front' }, { i: 5, t: 'rear' }] },
      ], caption: 'rear is at the last index, so add() reports “full” even though three slots are free.' },
      side: { head: 'False overflow', items: ['front only moves right.', 'Freed slots are never reused.', 'Shifting everything left costs O(n).', 'Fix: wrap around (session 37).'] },
    },
    {
      type: 'diagram', title: 'A queue made of linked nodes',
      visual: { kind: 'boxes', nodes: [
        { id: 'h', x: 0, y: 0, w: 16, h: 22, t: 'head', s: 'remove here', tone: 'acc' },
        { id: 'a', x: 0, y: 44, w: 18, h: 26, t: 'Asha' },
        { id: 'b', x: 27, y: 44, w: 18, h: 26, t: 'Bilal' },
        { id: 'c', x: 54, y: 44, w: 18, h: 26, t: 'Chen' },
        { id: 'n', x: 82, y: 44, w: 18, h: 26, t: 'null' },
        { id: 't', x: 54, y: 0, w: 18, h: 22, t: 'tail', s: 'add here', tone: 'good' },
      ], edges: [{ a: 'h', b: 'a' }, { a: 'a', b: 'b', t: 'next' }, { a: 'b', b: 'c', t: 'next' }, { a: 'c', b: 'n', dash: true }, { a: 't', b: 'c' }] },
      side: { head: 'Why two pointers', items: ['head: dequeue in O(1).', 'tail: enqueue in O(1).', 'No capacity limit.', 'Empty when head is null.'] },
    },
    {
      type: 'code', title: 'Lab 5: a linked-node queue', lang: 'java', file: 'LinkedQueue.java',
      code: `public class LinkedQueue<T> {
    private static class Node<T> {
        T val; Node<T> next;
        Node(T v) { val = v; }
    }
    private Node<T> head, tail;
    private int size;

    public void enqueue(T v) {
        Node<T> n = new Node<>(v);
        if (tail == null) head = tail = n;   // first item
        else { tail.next = n; tail = n; }
        size++;
    }
    public T dequeue() {
        if (head == null) throw new NoSuchElementException();
        T v = head.val;
        head = head.next;
        if (head == null) tail = null;       // now empty
        size--; return v;
    }
}`,
      codeW: 8.4,
      points: ['Add at the tail, remove at the head.', 'Reset tail when the last node leaves.', 'peek() returns head.val; all O(1).'],
    },
    {
      type: 'table', title: 'java.util.Queue: two styles of method',
      head: ['Operation', 'Throws on failure', 'Returns a special value', 'Use when'],
      widths: [0.2, 0.24, 0.3, 0.26],
      rows: [
        ['Insert', 'add(e)', 'offer(e) → false', 'Bounded queues: prefer offer'],
        ['Remove', 'remove()', 'poll() → null', 'Empty is normal: prefer poll'],
        ['Look', 'element()', 'peek() → null', 'Checking before removing'],
      ],
      note: 'Queue<Integer> q = new ArrayDeque<>(); is the usual choice. LinkedList also works but uses more memory.',
    },
    {
      type: 'code', title: 'Using Queue in practice', lang: 'java', file: 'PrintQueue.java',
      code: `Queue<String> jobs = new ArrayDeque<>();
jobs.offer("report.pdf");
jobs.offer("slides.pptx");
jobs.offer("notes.txt");

System.out.println(jobs.peek());  // report.pdf (still queued)

String job;
while ((job = jobs.poll()) != null) {
    System.out.println("printing " + job);
}
// printing report.pdf
// printing slides.pptx
// printing notes.txt

System.out.println(jobs.poll());  // null: no exception`,
      points: ['Declare the interface, pick the class.', 'poll() returns null when empty.', 'ArrayDeque does not allow null items.'],
    },
    {
      type: 'mistakes', title: 'Queue mistakes',
      items: [
        { bad: 'list.remove(0) on an ArrayList as a queue.', fix: 'That shifts every element: O(n). Use ArrayDeque.' },
        { bad: 'Forgetting to reset tail when the queue empties.', fix: 'The next enqueue then links to a node no longer in the queue.' },
        { bad: 'Calling remove() on a queue that may be empty.', fix: 'It throws. Use poll() and check for null.' },
      ],
    },

    // ---------------- Session 37 ----------------
    { type: 'divider', n: 37, icon: 'LuRefreshCw', topics: ['Wrap-around with modulo', 'Full or empty?', 'A circular queue in Java', 'Where circular buffers are used'] },
    {
      type: 'keyidea', icon: 'LuRefreshCw',
      statement: 'Bend the array into a ring. When rear reaches the last index, the next slot is index 0. One line does it: rear = (rear + 1) % capacity.',
      sub: 'Freed slots at the front are reused, so the queue only reports full when it really is.',
    },
    {
      type: 'diagram', title: 'Wrap-around in a capacity-6 ring',
      visual: { kind: 'array', rows: [
        { label: 'before', values: ['·', '·', '·', 'D', 'E', 'F'], hot: [3, 5], pointers: [{ i: 3, t: 'front' }, { i: 5, t: 'rear' }] },
        { label: 'add G, H', values: ['G', 'H', '·', 'D', 'E', 'F'], hot: [0, 1, 3], pointers: [{ i: 3, t: 'front' }, { i: 1, t: 'rear' }] },
      ], caption: 'rear = (5 + 1) % 6 = 0 for G, then 1 for H. The queue reads D E F G H from front to rear.' },
      side: { head: 'The formulas', items: ['rear = (rear + 1) % cap', 'front = (front + 1) % cap', 'size = count, kept separately', 'Next: telling full from empty.'] },
    },
    {
      type: 'compare', title: 'Full or empty? Two answers', vs: true,
      cols: [
        { head: 'Keep a count', icon: 'LuHash', tone: 'good', items: ['empty: count == 0', 'full: count == capacity', 'Uses every slot', 'One extra int to update'] },
        { head: 'Leave one slot empty', icon: 'LuSquareDashed', tone: 'sky', items: ['empty: front == rear', 'full: (rear + 1) % cap == front', 'Holds cap − 1 items', 'No counter needed'] },
      ],
      verdict: 'Without one of these, front == rear means both full and empty. The count is clearer, so labs use it.',
    },
    {
      type: 'code', title: 'Lab 6: a circular queue', lang: 'java', file: 'CircularQueue.java',
      code: `public class CircularQueue {
    private final int[] data;
    private int front = 0, rear = -1, count = 0;

    public CircularQueue(int cap) { data = new int[cap]; }

    public boolean offer(int x) {
        if (count == data.length) return false;      // full
        rear = (rear + 1) % data.length;             // wrap
        data[rear] = x;
        count++;
        return true;
    }
    public int poll() {
        if (count == 0) throw new IllegalStateException();
        int x = data[front];
        front = (front + 1) % data.length;           // wrap
        count--;
        return x;
    }
}`,
      codeW: 8.4,
      points: ['rear starts at −1 so the first add lands at 0.', 'count decides full and empty.', 'Every operation O(1); no shifting.'],
    },
    {
      type: 'table', title: 'Trace: capacity 4',
      head: ['Operation', 'front', 'rear', 'count', 'Array'],
      widths: [0.22, 0.12, 0.12, 0.12, 0.42],
      rows: [
        ['offer 10, 20, 30', '0', '2', '3', '[10, 20, 30, ·]'],
        ['poll → 10', '1', '2', '2', '[·, 20, 30, ·]'],
        ['offer 40', '1', '3', '3', '[·, 20, 30, 40]'],
        ['offer 50 (wraps)', '1', '0', '4', '[50, 20, 30, 40]'],
        ['offer 60', '1', '0', '4', 'returns false: full'],
      ],
    },
    {
      type: 'cards', title: 'Circular buffers in real software',
      cards: [
        { icon: 'LuKeyboard', head: 'Keyboard buffer', text: 'Keys pressed faster than a program reads them wait in a small ring.' },
        { icon: 'LuMusic', head: 'Audio streaming', text: 'A player keeps a few seconds of sound buffered ahead of playback.' },
        { icon: 'LuNetwork', head: 'Network cards', text: 'Packets land in a ring that the driver drains.' },
        { icon: 'LuScrollText', head: 'Recent logs', text: 'Keep the last 1,000 lines; the oldest are overwritten.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Capacity 5, rear = 4. Where does the next item go?', options: ['Index 5', 'Index 0', 'Nowhere: full', 'Index 4 again'], answer: 1, why: '(4 + 1) % 5 = 0, if count shows there is room.' },
      { q: 'Without a count, what does front == rear mean in the one-empty-slot design?', options: ['Full', 'Empty', 'Either', 'An error'], answer: 1, why: 'That design reserves one slot so front == rear only ever means empty.' },
    ] },

    // ---------------- Session 38 ----------------
    { type: 'divider', n: 38, icon: 'LuArrowLeftRight', topics: ['The double-ended queue', 'ArrayDeque as stack and queue', 'Sliding-window maximum', 'A first look at PriorityQueue'] },
    {
      type: 'table', title: 'Deque: add, remove and look at either end',
      head: ['', 'Front (head)', 'Back (tail)'],
      widths: [0.2, 0.4, 0.4],
      rows: [
        ['Add', 'offerFirst(e)  /  push(e)', 'offerLast(e)  /  offer(e)'],
        ['Remove', 'pollFirst()  /  pop()  /  poll()', 'pollLast()'],
        ['Look', 'peekFirst()  /  peek()', 'peekLast()'],
        ['As a stack', 'push, pop and peek all use the front', ''],
        ['As a queue', 'poll and peek at the front', 'offer at the back'],
      ],
      note: 'One class, ArrayDeque, replaces Stack and works as a queue: a circular array that grows when full.',
    },
    {
      type: 'diagram', title: 'Sliding-window maximum, window of 3',
      visual: { kind: 'array', rows: [
        { label: 'nums', values: [1, 3, -1, -3, 5, 3, 6, 7], hot: [1, 2, 3], window: [1, 3] },
        { label: 'max', values: ['', '', 3, 3, 5, 5, 6, 7], hot: [3] },
      ], caption: 'Window [3, −1, −3] has maximum 3. Brute force rescans 3 items per window: O(n·k).' },
      side: { head: 'The monotonic deque', items: ['Holds indices, values decreasing.', 'Drop the front if it left the window.', 'Drop smaller items from the back.', 'The front is always the maximum.'] },
    },
    {
      type: 'code', title: 'Lab 8: sliding-window maximum', lang: 'java', file: 'WindowMax.java',
      code: `static int[] maxSlidingWindow(int[] a, int k) {
    int[] out = new int[a.length - k + 1];
    Deque<Integer> dq = new ArrayDeque<>();   // indices

    for (int i = 0; i < a.length; i++) {
        if (!dq.isEmpty() && dq.peekFirst() <= i - k)
            dq.pollFirst();                  // left the window
        while (!dq.isEmpty() && a[dq.peekLast()] <= a[i])
            dq.pollLast();  // can never be the max
        dq.offerLast(i);
        if (i >= k - 1)
            out[i - k + 1] = a[dq.peekFirst()];
    }
    return out;
}

// a = {1, 3, -1, -3, 5, 3, 6, 7}, k = 3
// -> [3, 3, 5, 5, 6, 7]`,
      points: ['Each index enters and leaves once: O(n).', 'Front = current maximum.', 'LeetCode 239.'],
    },
    {
      type: 'compare', title: 'Queue or priority queue?', vs: true,
      cols: [
        { head: 'Queue (FIFO)', icon: 'LuArrowRightLeft', tone: 'sky', items: ['Leaves in arrival order', 'offer and poll: O(1)', 'Ticket lines, BFS, print jobs', 'ArrayDeque'] },
        { head: 'PriorityQueue', icon: 'LuListOrdered', tone: 'warn', items: ['Smallest (or highest priority) leaves first', 'offer and poll: O(log n)', 'Hospital triage, schedulers, Dijkstra', 'Built on a heap (session 21)'] },
      ],
      verdict: 'Same Queue interface, very different order. Choose by what “next” means in your problem.',
    },
    {
      type: 'code', title: 'A first look at PriorityQueue', lang: 'java', file: 'Triage.java',
      code: `record Patient(String name, int severity) {}  // 1 = most urgent

PriorityQueue<Patient> er = new PriorityQueue<>(
    Comparator.comparingInt(Patient::severity));

er.offer(new Patient("Kabir", 3));
er.offer(new Patient("Meera", 1));
er.offer(new Patient("Tenzin", 2));

while (!er.isEmpty()) {
    System.out.println(er.poll().name());
}
// Meera, Tenzin, Kabir: by severity, not arrival

PriorityQueue<Integer> maxFirst =
    new PriorityQueue<>(Comparator.reverseOrder());`,
      points: ['Default order: smallest first.', 'Pass a Comparator for anything else.', 'Iterating does NOT give sorted order.'],
    },
    {
      type: 'mistakes', title: 'Deque and priority queue mistakes',
      items: [
        { bad: 'Storing values in the sliding-window deque.', fix: 'Store indices: you need them to know when an item leaves the window.' },
        { bad: 'Printing a PriorityQueue and expecting sorted order.', fix: 'Only poll() is ordered; the internal array is a heap.' },
        { bad: 'Mixing push and offer on one ArrayDeque by accident.', fix: 'push adds at the front, offer at the back. Pick stack or queue methods.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In the window-max deque, why pop smaller values from the back?', options: ['To save memory only', 'They can never be a later maximum', 'Java requires it', 'To sort the array'], answer: 1, why: 'A larger, newer item outlives them in every future window.' },
      { q: 'Which order does PriorityQueue.poll() follow by default?', options: ['Insertion', 'Largest first', 'Smallest first', 'Random'], answer: 2, why: 'Natural ordering: a min-heap.' },
    ] },
    {
      type: 'lab', title: 'Labs 5–8: queues and deques', ref: 'M2 · Labs 5–8', time: '4 × 1 hour',
      goal: 'Implement a linked queue and a circular queue, then use ArrayDeque for next greater element and the sliding-window maximum.',
      steps: [
        'Lab 5: LinkedQueue with enqueue, dequeue, peek and size.',
        'Lab 6: CircularQueue on a fixed array; test the wrap and full cases.',
        'Lab 7: next greater element with ArrayDeque as a stack.',
        'Lab 8: sliding-window maximum with a monotonic deque.',
      ],
      deliver: 'A Java project with a test table for each lab; push to GitHub for sign-off.',
      visual: { kind: 'terminal', title: 'java Labs', lines: ['Lab5 queue   ok (8/8)', 'Lab6 wrap    ok (6/6)', 'Lab7 NGE     [5,10,10,-1,-1]', 'Lab8 window  [3,3,5,5,6,7]', 'All labs passed'] },
    },
  ],
  recap: [
    'A monotonic stack answers next/previous greater or smaller in O(n).',
    'A queue is FIFO; linked nodes with head and tail give O(1) at both ends.',
    'A circular queue reuses slots with modulo; a count tells full from empty.',
    'ArrayDeque is the go-to stack, queue and deque in Java.',
    'A monotonic deque gives the sliding-window maximum in O(n); PriorityQueue orders by priority.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Trace a capacity-5 circular queue through ten operations.', 'Next greater element of [2, 7, 3, 5, 4, 6, 8] by hand.'] },
    { level: 'Core', items: ['Daily Temperatures (LeetCode 739).', 'Design Circular Queue (LeetCode 622).'] },
    { level: 'Stretch', items: ['Largest Rectangle in Histogram (LeetCode 84).', 'Implement a queue using two stacks (LeetCode 232).'] },
  ],
  next: {
    cards: [
      { icon: 'LuGitBranch', k: 'Next week', t: 'Trees: terminology, binary trees, traversals and binary search trees.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 5–8 signed off: linked queue, circular queue, NGE and window maximum.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'How would you store a family tree so you can list everyone below a given person?' },
    ],
  },
};
