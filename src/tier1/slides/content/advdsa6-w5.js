// Tier 1 · Advanced DSA (6th sem), week 5: Stacks, queues and lists. Lectures 17–20.
module.exports = {
  weekTitle: 'Stacks, queues and lists',
  outcomes: [
    { icon: 'LuChartColumn', t: 'Solve largest rectangle in a histogram and maximal rectangle with a monotonic stack.' },
    { icon: 'LuArrowLeftRight', t: 'Use a monotonic deque for sliding-window maximum in O(n).' },
    { icon: 'LuCalculator', t: 'Evaluate expressions with two stacks: postfix, then infix with precedence.' },
    { icon: 'LuLink', t: 'Reverse a list in k-groups and copy a list with random pointers.' },
    { icon: 'LuDatabase', t: 'Build an LRU cache with O(1) get and put from a hash map and a doubly linked list.' },
  ],
  roadmap: [
    { icon: 'LuSearch', k: 'Week 4', t: 'Binary search and intervals', s: 'Answer-space search, sweeps, Contest 3.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Stacks, queues and lists', s: 'Monotonic stack and deque, LRU, Contest 4.' },
    { icon: 'LuNetwork', k: 'Week 6', t: 'Trees, advanced', s: 'LCA, views, serialisation, tree DP.' },
    { icon: 'LuTrophy', k: 'Weeks 7–16', t: 'Heaps to mock drives', s: 'Greedy, graphs, DP, strings, interviews.' },
  ],
  body: [
    // ---------------- Lecture 17 ----------------
    { type: 'divider', n: 17, icon: 'LuChartColumn', topics: ['Monotonic stack recap', 'Largest rectangle in a histogram', 'Maximal rectangle in a matrix', 'Spotting the pattern'] },
    {
      type: 'keyidea', icon: 'LuLayers', title: 'Monotonic stack: nearest smaller for every index',
      statement: 'Keep indices whose heights only increase. When a smaller bar arrives, every taller bar popped has just found its right boundary; the new top of the stack is its left boundary.',
      sub: 'Each index is pushed once and popped once, so the whole pass is O(n).',
    },
    {
      type: 'diagram', title: 'Largest rectangle: heights [2, 1, 5, 6, 2, 3]',
      visual: { kind: 'chart', type: 'bar', data: [{ name: 'height', labels: ['0', '1', '2', '3', '4', '5'], values: [2, 1, 5, 6, 2, 3] }], yTitle: 'Bar height' },
      side: { head: 'Answer: 10', items: ['Bars 2 and 3 (heights 5, 6) give height 5 × width 2 = 10.', 'At index 4 (height 2), 6 then 5 are popped.', 'For 5: left boundary index 1, right 4, width 2.', 'A sentinel 0 at the end empties the stack.'] },
    },
    {
      type: 'code', title: 'Largest rectangle in O(n)', lang: 'cpp', file: 'histogram.cpp',
      code: `int largestRectangle(vector<int> h) {
    h.push_back(0);                     // sentinel flushes the stack
    stack<int> st;                      // indices, heights increasing
    int best = 0;
    for (int i = 0; i < (int)h.size(); i++) {
        while (!st.empty() && h[st.top()] >= h[i]) {
            int height = h[st.top()]; st.pop();
            int left = st.empty() ? -1 : st.top();
            best = max(best, height * (i - left - 1));
        }
        st.push(i);
    }
    return best;                        // [2,1,5,6,2,3] -> 10
}`,
      codeW: 8.4,
      points: ['Popped bar: right boundary is i.', 'Left boundary is the new stack top.', 'Width = i − left − 1.', 'Use long long if heights × n can overflow.'],
    },
    {
      type: 'diagram', title: 'Maximal rectangle: one histogram per row',
      visual: { kind: 'grid', rows: [['1', '0', '1', '0', '0'], ['2', '0', '2', '1', '1'], ['3', '1', '3', '2', '2'], ['4', '0', '0', '3', '0']], hot: [[2, 2], [2, 3], [2, 4]], rowHead: ['row 0', 'row 1', 'row 2', 'row 3'], caption: 'Running heights of 1s; row 2 gives the best area, 6.' },
      side: { head: 'Reduce to the last problem', items: ['heights[j] = heights[j] + 1 if cell is 1, else 0.', 'Run largestRectangle on each row’s heights.', 'Row 2: heights [3,1,3,2,2], area 2 × 3 = 6.', 'O(rows × cols) time, O(cols) space.'] },
    },
    {
      type: 'table', title: 'When to reach for a monotonic stack',
      head: ['Signal in the problem', 'Stack keeps', 'Example'],
      widths: [0.38, 0.24, 0.38],
      rows: [
        ['Next greater / next smaller element', 'Decreasing / increasing', 'Daily temperatures'],
        ['Widest span where a bar is the minimum', 'Increasing heights', 'Largest rectangle'],
        ['Sum over all subarrays of the minimum', 'Increasing, both sides', 'Sum of subarray minimums'],
        ['Remove digits to make the smallest number', 'Increasing digits', 'Remove k digits'],
      ],
    },
    // ---------------- Lecture 18 ----------------
    { type: 'divider', n: 18, icon: 'LuArrowLeftRight', topics: ['Monotonic deque', 'Sliding-window maximum', 'Postfix evaluation', 'Infix with precedence'] },
    {
      type: 'diagram', title: 'Sliding-window maximum, k = 3',
      visual: { kind: 'array', values: [1, 3, -1, -3, 5, 3, 6, 7], pointers: [{ i: 2, t: 'L' }, { i: 4, t: 'R' }], hot: [4], caption: 'Window [−1, −3, 5]: deque holds index 4 only. Output: [3, 3, 5, 5, 6, 7].' },
      side: { head: 'Deque rules', items: ['Store indices; values decrease front to back.', 'Pop back while the new value is ≥ the back.', 'Pop front if it has left the window.', 'Front is always the window maximum.'] },
    },
    {
      type: 'code', title: 'Sliding-window maximum in O(n)', lang: 'cpp', file: 'window_max.cpp',
      code: `vector<int> maxSlidingWindow(const vector<int>& a, int k) {
    deque<int> dq;                      // indices, values decreasing
    vector<int> out;
    for (int i = 0; i < (int)a.size(); i++) {
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (dq.front() <= i - k) dq.pop_front();   // left the window
        if (i >= k - 1) out.push_back(a[dq.front()]);
    }
    return out;
}`,
      codeW: 8.4,
      points: ['Each index enters and leaves once: O(n).', 'A heap also works but costs O(n log k).', 'Same deque solves “shortest subarray with sum ≥ K”.', 'Min version: flip the comparison.'],
    },
    {
      type: 'code', title: 'Evaluating postfix (reverse Polish)', lang: 'cpp', file: 'rpn.cpp',
      code: `long long evalRPN(const vector<string>& t) {
    stack<long long> st;
    for (const string& s : t) {
        if (s == "+" || s == "-" || s == "*" || s == "/") {
            long long b = st.top(); st.pop();
            long long a = st.top(); st.pop();
            if (s == "+") st.push(a + b);
            else if (s == "-") st.push(a - b);
            else if (s == "*") st.push(a * b);
            else st.push(a / b);
        } else st.push(stoll(s));
    }
    return st.top();        // ["2","1","+","3","*"] -> 9
}`,
      codeW: 8.4,
      points: ['Pop b first, then a: order matters for − and /.', 'No brackets or precedence needed in postfix.', 'Integer division truncates towards zero in C++.', 'O(n) time and space.'],
    },
    {
      type: 'steps', title: 'Infix with two stacks: 3 + 2 × 2',
      steps: [
        { icon: 'LuHash', head: 'Number', text: 'Push onto the values stack.' },
        { icon: 'LuPlus', head: 'Operator', text: 'Apply operators of higher or equal precedence first, then push.' },
        { icon: 'LuParentheses', head: 'Brackets', text: '“(” pushes; “)” applies until the matching “(”.' },
        { icon: 'LuCircleCheck', head: 'End', text: 'Apply the rest: 2 × 2 = 4, then 3 + 4 = 7.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Largest rectangle for heights [2, 4]?', options: ['2', '4', '6', '8'], answer: 1, why: 'Height 2 × width 2 = 4, or height 4 × width 1 = 4. Both give 4.' },
        { q: 'Why does sliding-window maximum with a deque run in O(n)?', options: ['The deque is sorted', 'Each index is pushed and popped at most once', 'k is small', 'It uses binary search'], answer: 1, why: 'Total pushes and pops are at most 2n.' },
      ],
    },
    // ---------------- Lecture 19 ----------------
    { type: 'divider', n: 19, icon: 'LuLink', topics: ['Reverse in k-groups', 'Copy with random pointer', 'LRU cache design', 'LRU cache code'] },
    {
      type: 'diagram', title: 'Reverse in k-groups, k = 2',
      visual: { kind: 'grid', rows: [['1', '2', '3', '4', '5'], ['2', '1', '3', '4', '5'], ['2', '1', '4', '3', '5']], hot: [[1, 0], [1, 1], [2, 2], [2, 3]], rowHead: ['input', 'group 1', 'group 2'], caption: 'Node 5 is a group of one, shorter than k: left as it is.' },
      side: { head: 'The method', items: ['Check k nodes exist before reversing.', 'Reverse k nodes with three pointers.', 'Join the previous group’s tail to the new head.', 'A dummy head avoids special cases.'] },
    },
    {
      type: 'code', title: 'Reverse in k-groups', lang: 'cpp', file: 'k_group.cpp',
      code: `ListNode* reverseKGroup(ListNode* head, int k) {
    ListNode dummy(0, head);
    ListNode* groupPrev = &dummy;
    while (true) {
        ListNode* kth = groupPrev;
        for (int i = 0; i < k && kth; i++) kth = kth->next;
        if (!kth) break;                       // fewer than k left
        ListNode* groupNext = kth->next;
        ListNode *prev = groupNext, *cur = groupPrev->next;
        while (cur != groupNext) {             // reverse k nodes
            ListNode* nxt = cur->next;
            cur->next = prev; prev = cur; cur = nxt;
        }
        ListNode* oldFirst = groupPrev->next;  // becomes the tail
        groupPrev->next = kth;
        groupPrev = oldFirst;
    }
    return dummy.next;
}`,
      codeW: 8.4,
      points: ['prev starts at groupNext, so the tail links on.', 'O(n) time, O(1) extra space.', 'Draw the pointers before you code.', 'Recursive version is shorter but uses O(n/k) stack.'],
    },
    {
      type: 'compare', title: 'Copy a list with random pointers: two ways',
      cols: [
        { head: 'Hash map', icon: 'LuMap', tone: 'sky', items: ['Pass 1: map old node → new node', 'Pass 2: set next and random from the map', 'O(n) time, O(n) extra space', 'Easiest to get right in an interview'] },
        { head: 'Interleave', icon: 'LuLink', tone: 'acc', items: ['Insert each copy right after its original', 'copy->random = orig->random->next', 'Split the two lists apart', 'O(n) time, O(1) extra space'] },
      ],
      verdict: 'Start with the hash map; offer the interleave trick when asked for O(1) space.',
    },
    {
      type: 'diagram', title: 'LRU cache: hash map + doubly linked list',
      visual: { kind: 'boxes', nodes: [
        { id: 'm', x: 0, y: 6, w: 100, h: 22, t: 'unordered_map<key, Node*>', s: 'find any node in O(1)', tone: 'dark' },
        { id: 'h', x: 0, y: 58, w: 16, h: 30, t: 'head', s: 'sentinel', tone: 'soft' },
        { id: 'a', x: 21, y: 58, w: 17, h: 30, t: 'key 4', s: 'most recent', tone: 'acc' },
        { id: 'b', x: 42, y: 58, w: 17, h: 30, t: 'key 3', s: '' },
        { id: 'c', x: 63, y: 58, w: 17, h: 30, t: 'key 1', s: 'least recent' },
        { id: 't', x: 84, y: 58, w: 16, h: 30, t: 'tail', s: 'sentinel', tone: 'soft' },
      ], edges: [{ a: 'h', b: 'a' }, { a: 'a', b: 'b' }, { a: 'b', b: 'c' }, { a: 'c', b: 't' }, { a: 'm', b: 'b' }] },
      side: { head: 'Why both structures', items: ['Map: O(1) lookup by key.', 'List: O(1) move-to-front and evict-from-back.', 'get: move the node to the front.', 'put when full: remove the node before tail.'] },
    },
    {
      type: 'code', title: 'LRU cache in C++', lang: 'cpp', file: 'lru.cpp',
      code: `class LRUCache {
    int cap;
    list<pair<int,int>> dll;                    // front = most recent
    unordered_map<int, list<pair<int,int>>::iterator> pos;
public:
    LRUCache(int c) : cap(c) {}
    int get(int key) {
        auto it = pos.find(key);
        if (it == pos.end()) return -1;
        dll.splice(dll.begin(), dll, it->second);   // move to front
        return it->second->second;
    }
    void put(int key, int val) {
        if (get(key) != -1) { dll.front().second = val; return; }
        if ((int)dll.size() == cap) {
            pos.erase(dll.back().first); dll.pop_back();
        }
        dll.emplace_front(key, val);
        pos[key] = dll.begin();
    }
};`,
      codeW: 8.4,
      points: ['std::list is doubly linked; splice is O(1).', 'Iterators stay valid after splice.', 'put reuses get to move an existing key.', 'Interviewers may ask for your own node class.'],
    },
    {
      type: 'table', title: 'Trace: capacity 2',
      head: ['Operation', 'Returns', 'List after (front → back)', 'Note'],
      widths: [0.2, 0.14, 0.32, 0.34],
      rows: [
        ['put(1, 1)', '–', '1', ''],
        ['put(2, 2)', '–', '2, 1', ''],
        ['get(1)', '1', '1, 2', '1 moves to front'],
        ['put(3, 3)', '–', '3, 1', 'Full: evict 2'],
        ['get(2)', '−1', '3, 1', 'Already evicted'],
        ['put(4, 4)', '–', '4, 3', 'Full: evict 1'],
        ['get(1), get(3), get(4)', '−1, 3, 4', '4, 3', ''],
      ],
    },
    {
      type: 'mistakes', title: 'List and cache mistakes we see most',
      items: [
        { bad: 'Losing the rest of the list while reversing.', fix: 'Save next before changing any pointer.' },
        { bad: 'LRU with a vector: O(n) moves.', fix: 'Doubly linked list plus a map of iterators.' },
        { bad: 'Forgetting to erase the evicted key from the map.', fix: 'Erase from map and list together.' },
        { bad: 'Special-casing the head everywhere.', fix: 'Use a dummy or sentinel node.' },
      ],
    },
    // ---------------- Lecture 20 ----------------
    { type: 'divider', n: 20, icon: 'LuTrophy', topics: ['Contest 4 format', 'Editorial walk-through', 'Pattern summary', 'Your mistake log'] },
    {
      type: 'table', title: 'Contest 4: what to expect',
      head: ['Item', 'Detail'],
      widths: [0.26, 0.74],
      firstBold: true,
      rows: [
        ['Format', '60 minutes, 4 problems, recruiter-style platform, AI-free'],
        ['Topics', 'Weeks 1–5, weighted to stacks, deques and linked lists'],
        ['Watch for', 'Pointer bugs, empty stacks, window boundaries, overflow in areas'],
        ['After', 'Editorial, a pattern summary, and every unsolved problem upsolved'],
      ],
    },
    {
      type: 'cards', title: 'Pattern summary for week 5',
      cards: [
        { icon: 'LuChartColumn', head: '“Nearest smaller / greater”', text: 'Monotonic stack, one pass.' },
        { icon: 'LuArrowLeftRight', head: '“Max or min in every window”', text: 'Monotonic deque of indices.', tone: 'sky' },
        { icon: 'LuLink', head: '“Rewire a list in place”', text: 'Dummy head, save next, draw pointers.', tone: 'good' },
        { icon: 'LuDatabase', head: '“O(1) get, put, evict”', text: 'Hash map plus doubly linked list.', tone: 'warn' },
      ],
    },
    {
      type: 'lab', title: 'Contest 4 and LRU', ref: 'L19–20 practice', time: '60 min contest',
      goal: 'Sit Contest 4, then turn every miss into a pattern you can name.',
      steps: [
        'Implement LRUCache and pass a 10-operation trace you write yourself.',
        'Sit the 60-minute contest without AI help.',
        'Read the editorial; upsolve every problem you did not finish.',
        'Log each mistake: pattern, the bug, and the test that would have caught it.',
      ],
      deliver: 'Contest 4 sat, upsolved and logged; LRU cache submitted.',
      visual: { kind: 'terminal', title: 'mistake-log.md', lines: ['P2 window max: off by one', '  fix: pop when front <= i-k', 'P3 k-group: lost tail link', '  fix: prev starts at next grp', 'P4 histogram: int overflow', '  fix: long long area'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'LRU, capacity 2: put(1), put(2), get(1), put(3). Which key is evicted?', options: ['1', '2', '3', 'None'], answer: 1, why: 'get(1) made 1 most recent, so 2 is least recent.' },
        { q: 'Reverse 1→2→3→4→5 in groups of 3. The result:', options: ['3→2→1→5→4', '3→2→1→4→5', '5→4→3→2→1', '1→2→3→5→4'], answer: 1, why: 'Only full groups are reversed; 4→5 has fewer than 3 nodes.' },
      ],
    },
  ],
  recap: [
    'A monotonic stack finds both boundaries of every bar: largest rectangle in O(n).',
    'Maximal rectangle is one histogram per row of running heights.',
    'A monotonic deque of indices gives every window’s maximum in O(n).',
    'Expressions: postfix with one stack; infix with values and operators stacks.',
    'LRU cache = hash map for lookup + doubly linked list for order; all O(1).',
  ],
  practice: [
    { level: 'Warm-up', items: ['Daily temperatures.', 'Evaluate reverse Polish notation.'] },
    { level: 'Core', items: ['Largest and maximal rectangle.', 'LRU cache; reverse in k-groups.'] },
    { level: 'Stretch', items: ['Basic calculator with brackets.', 'LFU cache.'] },
  ],
  next: {
    cards: [
      { icon: 'LuNetwork', k: 'Next week', t: 'Trees, advanced: LCA, views, serialisation, construction from traversals, tree DP; Contest 5.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Contest 4 sat, upsolved and logged; LRU cache implemented.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Revise preorder, inorder, postorder and level order traversal.' },
    ],
  },
};
