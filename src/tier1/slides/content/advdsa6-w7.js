// Tier 1 · Advanced DSA (6th sem), week 7: Heaps and greedy. Lectures 25–28.
module.exports = {
  weekTitle: 'Heaps and greedy',
  outcomes: [
    { icon: 'LuTriangle', t: 'Use a size-k heap for top-k and k-closest problems in O(n log k).' },
    { icon: 'LuScale', t: 'Keep a running median with two heaps, and merge k sorted lists with one.' },
    { icon: 'LuArrowLeftRight', t: 'Prove a greedy choice with an exchange argument before you code it.' },
    { icon: 'LuRoute', t: 'Solve jump game, gas station and interval problems with one greedy pass.' },
    { icon: 'LuCalendarClock', t: 'Schedule tasks and jobs with counting and heaps, then sit Contest 6.' },
  ],
  roadmap: [
    { icon: 'LuNetwork', k: 'Week 6', t: 'Trees, advanced', s: 'LCA, views, serialisation, tree DP.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Heaps and greedy', s: 'Top-k, two heaps, proofs, scheduling.' },
    { icon: 'LuWaypoints', k: 'Week 8', t: 'Graphs, applied', s: 'Grid BFS, topo sort, bipartite; re-test.' },
    { icon: 'LuTrophy', k: 'Weeks 9–16', t: 'Shortest paths to mock drives', s: 'Dijkstra, DP, strings, interviews.' },
  ],
  body: [
    // ---------------- Lecture 25 ----------------
    { type: 'divider', n: 25, icon: 'LuTriangle', topics: ['Heap refresher', 'Top-k with a size-k heap', 'K closest points', 'Running median; merge k lists'] },
    {
      type: 'table', title: 'priority_queue in C++: the parts you need',
      head: ['Need', 'Declaration', 'top() gives'],
      widths: [0.26, 0.48, 0.26],
      firstBold: true,
      rows: [
        ['Max-heap', 'priority_queue<int> pq;', 'Largest'],
        ['Min-heap', 'priority_queue<int, vector<int>, greater<>> pq;', 'Smallest'],
        ['Pairs', 'priority_queue<pair<int,int>> pq;', 'Largest first, then second'],
        ['Custom order', 'priority_queue<T, vector<T>, decltype(cmp)> pq(cmp);', 'Whatever cmp ranks last'],
        ['Cost', 'push and pop O(log n); top O(1)', 'Build from n items: O(n)'],
      ],
      note: 'Python: heapq is a min-heap only; push negatives for a max-heap.',
    },
    {
      type: 'keyidea', icon: 'LuFilter', title: 'Keep a heap of size k, the opposite way round',
      statement: 'For the k largest, keep a min-heap of size k: the smallest of your best k sits on top, ready to be thrown out. Every item costs O(log k), not O(log n).',
      sub: 'k largest → min-heap. k smallest or closest → max-heap. The top is always the weakest you are keeping.',
    },
    {
      type: 'code', title: 'Top k frequent elements', lang: 'cpp', file: 'topk.cpp',
      code: `vector<int> topK(vector<int>& nums, int k) {
    unordered_map<int,int> freq;
    for (int x : nums) freq[x]++;
    // min-heap of {count, value}; keep only k
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    for (auto& [v, c] : freq) {
        pq.push({c, v});
        if ((int)pq.size() > k) pq.pop();
    }
    vector<int> out;
    while (!pq.empty()) { out.push_back(pq.top().second); pq.pop(); }
    return out;
}`,
      codeW: 8.6,
      points: ['[1,1,1,2,2,3], k = 2 → [2, 1].', 'O(n log k) time, O(n) space.', 'Bucket sort gives O(n) if asked.', 'Ties: any valid order is accepted.'],
    },
    {
      type: 'code', title: 'K closest points to the origin', lang: 'cpp', file: 'kclosest.cpp',
      code: `vector<vector<int>> kClosest(vector<vector<int>>& pts, int k) {
    priority_queue<pair<int,int>> pq;           // max-heap {dist², index}
    for (int i = 0; i < (int)pts.size(); i++) {
        int d = pts[i][0]*pts[i][0] + pts[i][1]*pts[i][1];
        pq.push({d, i});
        if ((int)pq.size() > k) pq.pop();       // drop the farthest
    }
    vector<vector<int>> out;
    while (!pq.empty()) { out.push_back(pts[pq.top().second]); pq.pop(); }
    return out;
}`,
      codeW: 8.6,
      points: ['Compare squared distances: no sqrt.', '[[3,3],[5,−1],[−2,4]], k = 2 → [−2,4], [3,3].', 'Use long long if coordinates reach 10⁵.', 'nth_element gives O(n) average.'],
    },
    {
      type: 'diagram', title: 'Running median: two heaps, balanced',
      visual: { kind: 'boxes', nodes: [
        { id: 'lo', x: 4, y: 20, w: 38, h: 40, t: 'lo: max-heap', s: 'smaller half · top = 3', tone: 'acc' },
        { id: 'hi', x: 58, y: 20, w: 38, h: 40, t: 'hi: min-heap', s: 'larger half · top = 5', tone: 'sky' },
        { id: 'm', x: 30, y: 74, w: 40, h: 20, t: 'median = (3 + 5) / 2 = 4', tone: 'good' },
      ], edges: [{ a: 'lo', b: 'hi', t: 'every lo ≤ every hi' }] },
      side: { head: 'Stream 5, 15, 1, 3', items: ['After 5: median 5.', 'After 15: (5 + 15) / 2 = 10.', 'After 1: 5.', 'After 3: lo {1, 3}, hi {5, 15} → 4.'] },
    },
    {
      type: 'code', title: 'Find median from a data stream', lang: 'cpp', file: 'median.cpp',
      code: `class MedianFinder {
    priority_queue<int> lo;                              // smaller half
    priority_queue<int, vector<int>, greater<>> hi;      // larger half
public:
    void addNum(int x) {
        lo.push(x);
        hi.push(lo.top()); lo.pop();          // largest of lo moves up
        if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }
    }
    double findMedian() {
        return lo.size() > hi.size() ? lo.top()
                                     : (lo.top() + hi.top()) / 2.0;
    }
};`,
      codeW: 8.6,
      points: ['lo holds one extra on odd counts.', 'addNum O(log n), findMedian O(1).', 'Pass through lo keeps the order rule.', 'Sliding-window median needs lazy deletion.'],
    },
    {
      type: 'code', title: 'Merge k sorted lists', lang: 'cpp', file: 'mergek.cpp',
      code: `ListNode* mergeKLists(vector<ListNode*>& lists) {
    auto cmp = [](ListNode* a, ListNode* b) { return a->val > b->val; };
    priority_queue<ListNode*, vector<ListNode*>, decltype(cmp)> pq(cmp);
    for (auto* l : lists) if (l) pq.push(l);
    ListNode dummy(0), *tail = &dummy;
    while (!pq.empty()) {
        ListNode* n = pq.top(); pq.pop();
        tail->next = n; tail = n;
        if (n->next) pq.push(n->next);
    }
    return dummy.next;
}`,
      codeW: 8.6,
      points: ['Heap holds at most k heads.', 'O(N log k) for N nodes in total.', 'cmp uses > to make a min-heap.', 'Skip null lists at the start.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'You need the 10 largest of 10⁶ numbers. Best structure?', options: ['Max-heap of all 10⁶', 'Min-heap of size 10', 'Sort everything', 'Max-heap of size 10'], answer: 1, why: 'A min-heap of size k throws out the weakest; O(n log k).' },
        { q: 'Two-heap median: lo = {1, 3}, hi = {5, 15}. Add 4. Which heap’s top changes?', options: ['lo becomes 4', 'hi becomes 4', 'Both', 'Neither'], answer: 0, why: '4 goes to lo, 4 moves to hi, then hi is larger so 4 moves back: lo top = 4, median 4.' },
      ],
    },
    // ---------------- Lecture 26 ----------------
    { type: 'divider', n: 26, icon: 'LuArrowLeftRight', topics: ['When greedy works', 'The exchange argument', 'Jump game I and II', 'Gas station'] },
    {
      type: 'compare', title: 'Greedy or DP?',
      cols: [
        { head: 'Greedy works', icon: 'LuCircleCheck', tone: 'good', items: ['A local best choice never blocks a global best', 'You can prove it with an exchange argument', 'Usually one pass after a sort', 'O(n) or O(n log n)'] },
        { head: 'Needs DP', icon: 'LuTriangleAlert', tone: 'warn', items: ['A choice now changes what is possible later', 'A counter-example beats greedy', 'Coins {1, 3, 4}, amount 6: greedy 4+1+1, best 3+3', 'Try small cases before trusting greedy'] },
      ],
      verdict: 'Find a counter-example first; if you cannot, try to prove the greedy choice.',
    },
    {
      type: 'steps', title: 'The exchange argument in four steps',
      steps: [
        { icon: 'LuTarget', head: 'Take an optimal', text: 'Any best answer O.' },
        { icon: 'LuSearch', head: 'Find the difference', text: 'First place O differs from greedy G.' },
        { icon: 'LuArrowLeftRight', head: 'Swap', text: 'Put G’s choice into O.' },
        { icon: 'LuCircleCheck', head: 'No worse', text: 'Still valid, still optimal. Repeat.' },
      ],
    },
    {
      type: 'table', title: 'Exchange argument: keep the interval that ends first',
      head: ['Step', 'For the most non-overlapping intervals'],
      widths: [0.22, 0.78],
      firstBold: true,
      rows: [
        ['Greedy', 'Sort by end; keep an interval if it starts at or after the last kept end'],
        ['Optimal O', 'Suppose O’s first interval is x and greedy’s is g, with end(g) ≤ end(x)'],
        ['Swap', 'Replace x by g in O: g ends no later, so it clashes with nothing x did not'],
        ['Conclusion', 'O stays valid and the same size; repeat for every position → greedy is optimal'],
        ['Example', '[1,2], [2,3], [3,4], [1,3] → keep 3, remove 1'],
      ],
    },
    {
      type: 'code', title: 'Jump game I and II', lang: 'cpp', file: 'jump.cpp',
      code: `bool canJump(vector<int>& a) {
    int reach = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        if (i > reach) return false;            // stuck before i
        reach = max(reach, i + a[i]);
    }
    return true;
}
int minJumps(vector<int>& a) {                  // jump game II
    int jumps = 0, end = 0, far = 0;
    for (int i = 0; i + 1 < (int)a.size(); i++) {
        far = max(far, i + a[i]);
        if (i == end) { jumps++; end = far; }   // must jump now
    }
    return jumps;
}`,
      codeW: 8.4,
      points: ['[2,3,1,1,4]: reachable, 2 jumps.', '[3,2,1,0,4]: stuck at index 3.', 'II is BFS by levels, in O(1) space.', 'Loop to n − 2 in II: no jump from the end.'],
    },
    {
      type: 'code', title: 'Gas station', lang: 'cpp', file: 'gas.cpp',
      code: `int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < (int)gas.size(); i++) {
        int d = gas[i] - cost[i];
        total += d; tank += d;
        if (tank < 0) { start = i + 1; tank = 0; }  // no start ≤ i works
    }
    return total < 0 ? -1 : start;
}`,
      codeW: 8.4,
      points: ['gas [1,2,3,4,5], cost [3,4,5,1,2] → 3.', 'gas [2,3,4], cost [3,4,3] → −1.', 'total < 0: no start can work.', 'A failure at i rules out every start up to i.'],
    },
    {
      type: 'keyidea', icon: 'LuLightbulb', title: 'Why gas station skips ahead',
      statement: 'If you start at s and run dry at i, every station between s and i reached you with fuel ≥ 0. Starting there gives less, so it fails too. The next candidate is i + 1.',
      sub: 'And if the total surplus is ≥ 0, the last candidate always completes the loop.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Coins {1, 3, 4}, amount 6. Greedy (largest first) uses how many coins, and the best?', options: ['2 and 2', '3 and 2', '3 and 3', '2 and 1'], answer: 1, why: 'Greedy: 4 + 1 + 1 = 3 coins. Best: 3 + 3 = 2. So coin change needs DP.' },
        { q: 'Jump game II on [2, 3, 1, 1, 4]:', options: ['1', '2', '3', '4'], answer: 1, why: 'Index 0 → 1 → 4: two jumps.' },
      ],
    },
    // ---------------- Lecture 27 ----------------
    { type: 'divider', n: 27, icon: 'LuCalendarClock', topics: ['Task scheduler', 'The counting formula', 'Job sequencing with a heap', 'Choosing a sort key'] },
    {
      type: 'diagram', title: 'Task scheduler: frame the most frequent task',
      visual: { kind: 'grid', colHead: ['slot 1', 'slot 2', 'slot 3'], rows: [['A', 'B', 'idle'], ['A', 'B', 'idle'], ['A', 'B', '']], hot: [[0, 0], [1, 0], [2, 0]], caption: 'Tasks AAABBB, n = 2: (3 − 1) × (2 + 1) + 2 = 8 slots.' },
      side: { head: 'The formula', items: ['maxf = highest count (3).', 'cnt = tasks tied at maxf (A and B: 2).', 'slots = (maxf − 1)(n + 1) + cnt.', 'Answer = max(slots, number of tasks).'] },
    },
    {
      type: 'code', title: 'Task scheduler', lang: 'cpp', file: 'tasks.cpp',
      code: `int leastInterval(vector<char>& tasks, int n) {
    int f[26] = {0};
    for (char t : tasks) f[t - 'A']++;
    int maxf = *max_element(f, f + 26);
    int cnt = count(f, f + 26, maxf);          // tasks tied at maxf
    int slots = (maxf - 1) * (n + 1) + cnt;
    return max((int)tasks.size(), slots);
}`,
      codeW: 8.4,
      points: ['AAABBB, n = 2 → 8; n = 0 → 6.', 'O(n) time, O(1) space.', 'Many kinds of task: no idles needed.', 'A heap simulation also works: O(n log 26).'],
    },
    {
      type: 'code', title: 'Job sequencing: one unit each, by deadline', lang: 'cpp', file: 'jobs.cpp',
      code: `// jobs: {deadline, profit}; each takes one time unit
pair<int,int> jobSequencing(vector<pair<int,int>> jobs) {
    sort(jobs.begin(), jobs.end());                    // by deadline
    priority_queue<int, vector<int>, greater<>> taken; // profits kept
    for (auto [d, p] : jobs) {
        taken.push(p);
        if ((int)taken.size() > d) taken.pop();        // drop smallest
    }
    int cnt = taken.size(), total = 0;
    while (!taken.empty()) { total += taken.top(); taken.pop(); }
    return {cnt, total};
}`,
      codeW: 8.4,
      points: ['{4,20},{1,10},{1,40},{1,30} → 2 jobs, 60.', 'Size never exceeds the current deadline.', 'O(n log n), no slot array needed.', 'The classic version fills slots from the deadline back.'],
    },
    {
      type: 'table', title: 'Pick the sort key before you code',
      head: ['Problem', 'Sort by', 'Then'],
      widths: [0.34, 0.26, 0.4],
      firstBold: true,
      rows: [
        ['Most non-overlapping intervals', 'End time', 'Keep if start ≥ last end'],
        ['Minimum meeting rooms', 'Start time', 'Min-heap of end times'],
        ['Job sequencing', 'Deadline', 'Min-heap of profits, size ≤ deadline'],
        ['Minimum arrows for balloons', 'End', 'Shoot at the end; skip covered ones'],
        ['Assign cookies', 'Both arrays', 'Two pointers, smallest that fits'],
      ],
    },
    {
      type: 'mistakes', title: 'Greedy and heap mistakes',
      items: [
        { bad: 'Coding greedy with no proof or test.', fix: 'Try 3–4 tiny cases; look for a counter-example.' },
        { bad: 'Sorting intervals by start for max kept.', fix: 'Sort by end: earliest finish leaves most room.' },
        { bad: 'Max-heap for “k largest”.', fix: 'Min-heap of size k; pop the weakest.' },
        { bad: 'int overflow in distances.', fix: 'long long for x² + y² at 10⁵.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Tasks AAAABC, n = 2. Least intervals?', options: ['6', '8', '10', '12'], answer: 2, why: 'maxf 4, cnt 1: (4 − 1) × 3 + 1 = 10, which beats 6 tasks.' },
        { q: 'Jobs {2,100}, {1,19}, {2,27}, {1,25}, {3,15}: best profit?', options: ['127', '140', '142', '167'], answer: 2, why: 'Keep 27 and 100 by time 2, then 15 by time 3: 142.' },
      ],
    },
    // ---------------- Lecture 28 ----------------
    { type: 'divider', n: 28, icon: 'LuTrophy', topics: ['Contest 6 format', 'Editorial walk-through', 'Pattern summary', 'Your mistake log'] },
    {
      type: 'table', title: 'Contest 6: what to expect',
      head: ['Item', 'Detail'],
      widths: [0.26, 0.74],
      firstBold: true,
      rows: [
        ['Format', '60 minutes, 4 problems, recruiter-style platform, AI-free'],
        ['Topics', 'Weeks 1–7, weighted to heaps and greedy'],
        ['Watch for', 'Ties in heaps, overflow in products and squares, empty input'],
        ['After', 'Editorial, a pattern summary, and every unsolved problem upsolved'],
      ],
    },
    {
      type: 'table', title: 'Pattern summary: heaps and greedy',
      head: ['If the problem says', 'Reach for', 'Cost'],
      widths: [0.38, 0.38, 0.24],
      firstBold: true,
      rows: [
        ['k largest / smallest / closest', 'Size-k heap, opposite order', 'O(n log k)'],
        ['Median of a stream', 'Two heaps, balanced', 'O(log n) per add'],
        ['Merge k sorted things', 'Min-heap of heads', 'O(N log k)'],
        ['Can I reach the end?', 'Track farthest reach', 'O(n)'],
        ['Intervals: keep or remove most', 'Sort by end, greedy', 'O(n log n)'],
        ['Cooling time between tasks', 'Count the most frequent', 'O(n)'],
      ],
    },
    {
      type: 'lab', title: 'Contest 6 and upsolve', ref: 'L25–L28 practice', time: '60 min contest',
      goal: 'Sit Contest 6, then upsolve until every heap and greedy pattern this week is one you can name, prove and code.',
      steps: [
        'Warm up: top-k frequent and jump game II without notes.',
        'Sit the 60-minute contest without AI help.',
        'Read the editorial; upsolve every problem you did not finish.',
        'For each greedy problem, write a two-line exchange argument.',
      ],
      deliver: 'Contest 6 sat, upsolved and logged, with one proof per greedy problem.',
      visual: { kind: 'terminal', title: 'mistake-log.md', lines: ['P1 top-k: used max-heap', '  fix: min-heap, size k', 'P2 intervals: sorted by start', '  fix: sort by end', 'P4 points: int overflow', '  fix: long long dist'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Merging k = 100 sorted lists with N = 10⁶ nodes in total costs about:', options: ['O(N)', 'O(N log 100)', 'O(N log N)', 'O(N × 100)'], answer: 1, why: 'Each node is pushed and popped once in a heap of at most k heads.' },
        { q: 'Most important thing to write after a greedy contest problem?', options: ['A faster version', 'A short proof or a counter-example', 'A longer solution', 'Nothing'], answer: 1, why: 'Interviewers ask “why does greedy work?”; the proof is the answer.' },
      ],
    },
  ],
  recap: [
    'Size-k heap, opposite order: min-heap for the k largest, max-heap for the k closest.',
    'Running median: a max-heap for the lower half and a min-heap for the upper, sizes within one.',
    'Greedy needs a reason: find a counter-example or prove it with an exchange argument.',
    'Jump game tracks the farthest reach; gas station restarts after the first failure.',
    'Scheduling: count the most frequent task, or sort by deadline and keep a heap of profits.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Kth largest element.', 'Last stone weight.'] },
    { level: 'Core', items: ['Running median; merge k lists.', 'Gas station; task scheduler.'] },
    { level: 'Stretch', items: ['IPO (two heaps).', 'Course schedule III.'] },
  ],
  next: {
    cards: [
      { icon: 'LuWaypoints', k: 'Next week', t: 'Graphs, applied: grid BFS and DFS, topological sort, cycles and bipartite graphs; mid-semester re-test.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Contest 6 sat, upsolved and logged.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Revise BFS with a queue and DFS with recursion on an adjacency list.' },
    ],
  },
};
