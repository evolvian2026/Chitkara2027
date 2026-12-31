// Tier 1 · Data Structures and Algorithms, week 8: Stacks and queues. Lectures 36–40.
module.exports = {
  weekTitle: 'Stacks and queues',
  outcomes: [
    { icon: 'LuLayers', t: 'Implement a stack with an array and a linked list, and use it to check brackets and convert infix to postfix.' },
    { icon: 'LuChartColumn', t: 'Use a monotonic stack for next greater element, stock span and the largest rectangle in a histogram.' },
    { icon: 'LuArrowRightLeft', t: 'Implement a queue, a circular queue and a deque, and solve sliding-window maximum in O(n).' },
    { icon: 'LuRepeat', t: 'Revise weeks 2 to 7 under online-assessment conditions.' },
    { icon: 'LuClipboardCheck', t: 'Sit the mid-semester re-test and turn the results into a revision plan.' },
  ],
  roadmap: [
    { icon: 'LuLink', k: 'Week 7', t: 'Linked lists', s: 'Reversal, cycles, merging, fast and slow pointers.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Stacks and queues', s: 'Monotonic stack, deque, mid-semester re-test.' },
    { icon: 'LuNetwork', k: 'Week 9', t: 'Binary trees', s: 'Traversals, height, level order.' },
    { icon: 'LuTrophy', k: 'Weeks 10–16', t: 'BSTs to placement', s: 'BSTs, heaps, graphs, DP, mocks.' },
  ],
  body: [
    // ---------------- Lecture 36 ----------------
    { type: 'divider', n: 36, icon: 'LuLayers', topics: ['Last in, first out', 'Array and linked list stacks', 'Balanced brackets', 'Infix to postfix'] },
    {
      type: 'diagram', title: 'A stack: last in, first out',
      visual: { kind: 'stack', title: 'Stack (top first)', frames: [{ t: '30', s: 'top: pop() returns this' }, { t: '20', s: '' }, { t: '10', s: 'bottom' }], hot: 0, caption: 'push(10), push(20), push(30): the last one pushed is the first out.' },
      side: { head: 'Where stacks appear', items: ['Undo in an editor.', 'Back button in a browser.', 'Function calls (the call stack).', 'push, pop, peek: all O(1).'] },
    },
    {
      type: 'code', title: 'Two ways to build a stack', lang: 'java', file: 'Stacks.java',
      code: `class ArrayStack {                    // fixed capacity
    int[] a; int top = -1;
    ArrayStack(int cap) { a = new int[cap]; }
    void push(int x) {
        if (top == a.length - 1) throw new RuntimeException("overflow");
        a[++top] = x;
    }
    int pop() {
        if (top == -1) throw new RuntimeException("underflow");
        return a[top--];
    }
}

class ListStack {                     // grows without limit
    Node head;                        // head is the top
    void push(int x) { Node n = new Node(x); n.next = head; head = n; }
    int pop() { int v = head.val; head = head.next; return v; }
}
// in practice: ArrayDeque<Integer> st = new ArrayDeque<>();`,
      codeW: 8.6,
      points: ['Array: fast, but a fixed size.', 'List: push and pop at the head.', 'Always check for empty before pop.', 'Prefer ArrayDeque over the old Stack class.'],
    },
    {
      type: 'code', title: 'Balanced brackets', lang: 'cpp', file: 'brackets.cpp',
      code: `bool isValid(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') { st.push(c); continue; }
        if (st.empty()) return false;              // closer with no opener
        char o = st.top(); st.pop();
        if ((c == ')' && o != '(') || (c == ']' && o != '[') ||
            (c == '}' && o != '{')) return false;  // wrong pair
    }
    return st.empty();                             // unclosed openers?
}
// "{[()]}" true   "([)]" false   "(()" false   "()[]{}" true`,
      codeW: 8.6,
      points: ['Push openers; each closer must match the top.', 'Three ways to fail: empty, mismatch, leftovers.', 'O(n) time, O(n) space.', 'Same idea checks HTML tags.'],
    },
    {
      type: 'table', title: 'Infix to postfix: a + b * (c − d)',
      head: ['Read', 'Action', 'Stack', 'Output'],
      widths: [0.12, 0.4, 0.2, 0.28],
      rows: [
        ['a', 'operand: output', '', 'a'],
        ['+', 'push', '+', 'a'],
        ['b', 'operand: output', '+', 'a b'],
        ['*', 'higher than +: push', '+ *', 'a b'],
        ['( c − d', 'push (; c out; push −; d out', '+ * ( −', 'a b c d'],
        [')', 'pop to (', '+ *', 'a b c d −'],
        ['end', 'pop the rest', '', 'a b c d − * +'],
      ],
      note: 'Pop while the top has higher precedence, or equal and left-associative. ^ is right-associative.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Which string is balanced?', options: ['([)]', '(()', '{[]}()', ')('], answer: 2, why: 'Every closer matches the most recent opener, and none is left over.' },
        { q: 'Postfix of (a + b) * c − d / e:', options: ['a b + c * d e / −', 'a b c + * d e / −', 'a b + c d * e / −', '+ a b * c − / d e'], answer: 0, why: 'The brackets force a + b first; * and / bind before −.' },
      ],
    },
    // ---------------- Lecture 37 ----------------
    { type: 'divider', n: 37, icon: 'LuChartColumn', topics: ['Next greater element', 'Previous smaller element', 'Stock span', 'Largest rectangle in a histogram'] },
    {
      type: 'keyidea', icon: 'LuChartColumn', title: 'A monotonic stack keeps only useful candidates',
      statement: 'Keep the stack sorted. When a new value arrives, pop every value it beats: those can never be the answer for anything to the left. Each item is pushed and popped once, so the whole scan is O(n).',
      sub: 'Brute force checks every pair, O(n²). The stack throws away what can never win.',
    },
    {
      type: 'code', title: 'Next greater element, right to left', lang: 'java', file: 'NextGreater.java',
      code: `int[] nextGreater(int[] a) {
    int n = a.length;
    int[] res = new int[n];
    Deque<Integer> st = new ArrayDeque<>();   // values, decreasing
    for (int i = n - 1; i >= 0; i--) {
        while (!st.isEmpty() && st.peek() <= a[i]) st.pop();
        res[i] = st.isEmpty() ? -1 : st.peek();
        st.push(a[i]);
    }
    return res;
}
// [4, 5, 2, 25]        -> [5, 25, 25, -1]
// [2, 7, 3, 5, 4, 6, 8] -> [7, 8, 5, 6, 6, 8, -1]`,
      codeW: 8.4,
      points: ['Pop values that are not greater.', 'Whatever is left on top is the answer.', 'Then push the current value.', 'Previous smaller: scan left to right, pop ≥.'],
    },
    {
      type: 'diagram', title: 'Stock span: days in a row with price ≤ today',
      visual: { kind: 'chart', type: 'bar', data: [{ name: 'Price', labels: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'], values: [100, 80, 60, 70, 60, 75, 85] }], yTitle: 'Price' },
      side: { head: 'Spans: 1, 1, 1, 2, 1, 4, 6', items: ['Stack holds indices of higher prices.', 'Pop every price ≤ today.', 'Span = today − index left on top.', 'D7 (85) pops back to D1 (100): span 6.'] },
    },
    {
      type: 'code', title: 'Largest rectangle in a histogram', lang: 'cpp', file: 'histogram.cpp',
      code: `int largestRectangle(vector<int>& h) {
    stack<int> st;                        // indices, heights increasing
    int best = 0, n = h.size();
    for (int i = 0; i <= n; i++) {
        int cur = (i == n) ? 0 : h[i];    // 0 at the end flushes the stack
        while (!st.empty() && h[st.top()] >= cur) {
            int height = h[st.top()]; st.pop();
            int width = st.empty() ? i : i - st.top() - 1;
            best = max(best, height * width);
        }
        st.push(i);
    }
    return best;
}
// [2, 1, 5, 6, 2, 3] -> 10   (bars 5 and 6, width 2)`,
      codeW: 8.6,
      points: ['A popped bar’s right limit is i.', 'Its left limit is the new top.', 'The sentinel 0 empties the stack at the end.', 'O(n): every index pushed and popped once.'],
    },
    {
      type: 'table', title: 'Which monotonic stack?',
      head: ['Question', 'Scan', 'Stack keeps', 'Pop while top is'],
      widths: [0.32, 0.2, 0.24, 0.24],
      firstBold: true,
      rows: [
        ['Next greater', 'right to left', 'decreasing', '≤ current'],
        ['Next smaller', 'right to left', 'increasing', '≥ current'],
        ['Previous greater (span)', 'left to right', 'decreasing', '≤ current'],
        ['Previous smaller', 'left to right', 'increasing', '≥ current'],
      ],
      note: 'Histogram uses both: previous smaller (left limit) and next smaller (right limit) in one pass.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Next greater element of [3, 1, 4, 2]:', options: ['[4, 4, −1, −1]', '[1, 4, 2, −1]', '[4, 4, 4, −1]', '[−1, 3, −1, 4]'], answer: 0, why: '3 → 4, 1 → 4, 4 → none, 2 → none.' },
        { q: 'Largest rectangle in [2, 4]:', options: ['2', '4', '6', '8'], answer: 1, why: 'Bar 4 alone is 4; both bars at height 2 is also 4.' },
      ],
    },
    // ---------------- Lecture 38 ----------------
    { type: 'divider', n: 38, icon: 'LuArrowRightLeft', topics: ['Queues: first in, first out', 'Circular queue', 'Deque', 'Sliding-window maximum'] },
    {
      type: 'diagram', title: 'A circular queue reuses the array',
      visual: { kind: 'array', values: ['40', '50', '–', '–', '10', '20', '30'], pointers: [{ i: 4, t: 'front' }, { i: 1, t: 'rear' }], hot: [4], caption: 'Capacity 7: rear wrapped past the end to index 1. Next index = (i + 1) % cap.' },
      side: { head: 'Why circular', items: ['A plain array queue wastes the front.', 'Wrap both indices with % capacity.', 'Keep a size count to tell full from empty.', 'enqueue and dequeue: O(1).'] },
    },
    {
      type: 'code', title: 'Circular queue', lang: 'java', file: 'CircularQueue.java',
      code: `class CircularQueue {
    int[] a; int front = 0, size = 0;
    CircularQueue(int cap) { a = new int[cap]; }

    boolean enqueue(int x) {
        if (size == a.length) return false;          // full
        a[(front + size) % a.length] = x;
        size++;
        return true;
    }
    Integer dequeue() {
        if (size == 0) return null;                   // empty
        int v = a[front];
        front = (front + 1) % a.length;
        size--;
        return v;
    }
}`,
      codeW: 8.4,
      points: ['rear is computed: (front + size) % cap.', 'size avoids the full-vs-empty puzzle.', 'Used in buffers and schedulers.', 'Library: ArrayDeque, std::queue.'],
    },
    {
      type: 'compare', title: 'Queue vs deque',
      cols: [
        { head: 'Queue', icon: 'LuArrowRight', tone: 'sky', items: ['Add at the back, remove from the front', 'BFS, task scheduling, printers', 'Java: ArrayDeque offer/poll', 'C++: std::queue'] },
        { head: 'Deque (double-ended)', icon: 'LuArrowLeftRight', tone: 'acc', items: ['Add and remove at both ends', 'Sliding windows, palindromes, 0-1 BFS', 'Java: ArrayDeque offerFirst/pollLast', 'C++: std::deque'] },
      ],
      verdict: 'A deque can act as both a stack and a queue: one structure, all O(1) at the ends.',
    },
    {
      type: 'code', title: 'Sliding-window maximum with a deque', lang: 'cpp', file: 'window_max.cpp',
      code: `vector<int> maxWindow(vector<int>& a, int k) {
    deque<int> dq;                 // indices; values decreasing
    vector<int> res;
    for (int i = 0; i < (int)a.size(); i++) {
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (dq.front() <= i - k) dq.pop_front();   // left the window
        if (i >= k - 1) res.push_back(a[dq.front()]);
    }
    return res;
}
// a = [1, 3, -1, -3, 5, 3, 6, 7], k = 3 -> [3, 3, 5, 5, 6, 7]`,
      codeW: 8.6,
      points: ['Back: drop smaller values; they can never win.', 'Front: drop indices outside the window.', 'Front is always the window maximum.', 'O(n) instead of O(nk).'],
    },
    {
      type: 'quiz', questions: [
        { q: 'Sliding-window maximum of [9, 1, 4, 2, 8] with k = 2:', options: ['[9, 4, 4, 8]', '[9, 9, 4, 8]', '[1, 1, 2, 2]', '[9, 4, 8, 8]'], answer: 0, why: 'Windows: (9,1), (1,4), (4,2), (2,8).' },
        { q: 'Circular queue, capacity 5, front = 3, size = 4. Where does the next enqueue go?', options: ['Index 7', 'Index 2', 'Index 0', 'It is full'], answer: 1, why: '(3 + 4) % 5 = 2.' },
      ],
    },
    // ---------------- Lecture 39 ----------------
    { type: 'divider', n: 39, icon: 'LuRepeat', topics: ['What the re-test covers', 'Pattern recognition drill', 'Mixed set in OA conditions', 'Your weak-topic list'] },
    {
      type: 'table', title: 'Weeks 2 to 7 in one page',
      head: ['Week', 'Topic', 'Patterns to recall'],
      widths: [0.12, 0.28, 0.6],
      firstBold: true,
      rows: [
        ['2', 'Arrays', 'Prefix sums; Kadane; 2D arrays'],
        ['3', 'Strings, hashing', 'Frequency maps; hash maps and sets; anagrams'],
        ['4', 'Two pointers, windows', 'Pair sum on sorted data; fixed and variable windows'],
        ['5', 'Searching, sorting', 'Lower bound; search on the answer; merge sort'],
        ['6', 'Recursion, backtracking', 'Subsets, permutations, pruning'],
        ['7', 'Linked lists', 'Reverse; fast and slow pointers; merge'],
      ],
    },
    {
      type: 'steps', title: 'Pick the pattern in under two minutes',
      steps: [
        { icon: 'LuRuler', head: 'Constraints', text: 'n ≤ 20: exponential; 10⁵: O(n log n) or better.' },
        { icon: 'LuSearch', head: 'Key words', text: 'Sorted, subarray, all subsets, next greater…' },
        { icon: 'LuPencil', head: 'Brute force', text: 'Write it in one line; find the repeated work.' },
        { icon: 'LuZap', head: 'Optimise', text: 'Which structure removes that repeated work?' },
      ],
    },
    {
      type: 'lab', title: 'Revision set in OA conditions', ref: 'L39 practice', time: '75 min',
      goal: 'Six mixed problems, one per topic from weeks 2–7, solved under online-assessment rules.',
      steps: [
        'Phones away, no AI, one browser tab with the judge.',
        'Spend 2 minutes per problem naming the pattern before coding.',
        'Submit, then note time taken and whether you passed every test.',
        'Mark each topic green, amber or red in your weak-topic list.',
      ],
      deliver: 'Revision set: submissions and a weak-topic list for the re-test.',
      visual: { kind: 'terminal', title: 'weak-topics.md', lines: ['arrays/Kadane      green', 'sliding window     amber', 'search on answer   red', 'backtracking       amber', 'linked lists       green', 'plan: 2 red topics daily'] },
    },
    // ---------------- Lecture 40 ----------------
    { type: 'divider', n: 40, icon: 'LuClipboardCheck', topics: ['Test format and rules', 'Time plan for the paper', 'After the test: review', 'Track review'] },
    {
      type: 'table', title: 'Mid-semester re-test: the format',
      head: ['Part', 'What', 'Time'],
      widths: [0.22, 0.58, 0.2],
      firstBold: true,
      rows: [
        ['Section A', 'MCQs: complexity, output prediction, which structure', '20 min'],
        ['Section B', 'Coding: 3 problems, easy to medium, hidden test cases', '70 min'],
        ['Rules', 'AI-free, no notes, any of C++, Java or Python', '–'],
        ['Results', 'Used to review tracks; not a pass or fail', '–'],
      ],
      note: 'Same conditions as a recruiter online assessment.',
    },
    {
      type: 'cards', title: 'A time plan for the coding section',
      cards: [
        { icon: 'LuBookOpen', head: 'First 5 minutes', text: 'Read all three; order them easiest first.' },
        { icon: 'LuCode', head: 'Easy one: 15 min', text: 'Bank the marks; test edge cases.', tone: 'good' },
        { icon: 'LuTimer', head: 'Stuck 15 minutes?', text: 'Submit brute force for partial marks; move on.', tone: 'warn' },
        { icon: 'LuRotateCcw', head: 'Last 10 minutes', text: 'Recheck overflow, empty input, off-by-one.', tone: 'sky' },
      ],
    },
    {
      type: 'steps', title: 'After the test: turning marks into a plan',
      steps: [
        { icon: 'LuFileSearch', head: 'Review the paper', text: 'Read the editorial for every problem.' },
        { icon: 'LuListChecks', head: 'Classify misses', text: 'Pattern, bug, time or nerves?' },
        { icon: 'LuRepeat', head: 'Upsolve', text: 'Solve every missed problem without help.' },
        { icon: 'LuRoute', head: 'Track review', text: 'Agree your track and two focus topics with the trainer.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'n is up to 2 × 10⁵. Which complexity is safe in a 1-second limit?', options: ['O(n²)', 'O(n log n)', 'O(2ⁿ)', 'O(n³)'], answer: 1, why: '2 × 10⁵ × 18 ≈ 3.6 × 10⁶ operations; n² would be 4 × 10¹⁰.' },
        { q: 'You are stuck on problem 3 for 15 minutes with 20 minutes left. Best move?', options: ['Keep going on the optimal idea', 'Submit a brute force for partial marks, then recheck others', 'Leave it blank', 'Start problem 1 again from scratch'], answer: 1, why: 'Partial marks plus checking your other answers beats a blank.' },
      ],
    },
  ],
  recap: [
    'A stack is LIFO: brackets, undo, infix to postfix; push and pop are O(1).',
    'A monotonic stack pops what can never win: next greater, span, histogram in O(n).',
    'A circular queue wraps indices with % capacity; a deque works at both ends.',
    'Sliding-window maximum: a deque of indices with decreasing values.',
    'Review the re-test by cause (pattern, bug, time) and upsolve every miss.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Valid parentheses.', 'Implement a circular queue.'] },
    { level: 'Core', items: ['Next greater and stock span.', 'Sliding-window maximum.'] },
    { level: 'Stretch', items: ['Largest rectangle in a histogram.', 'Min stack with O(1) getMin.'] },
  ],
  next: {
    cards: [
      { icon: 'LuNetwork', k: 'Next week', t: 'Binary trees: nodes, traversals (pre, in, post, level order), height and diameter.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Mid-semester re-test, then an upsolve of every missed problem.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Draw a 7-node binary tree and write its pre-order by hand.' },
    ],
  },
};
