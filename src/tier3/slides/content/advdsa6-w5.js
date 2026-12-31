// Advanced Data Structures, week 5: B-trees and heaps. Sessions 9–10.
module.exports = {
  weekTitle: 'B-trees and heaps',
  outcomes: [
    { icon: 'LuDatabase', t: 'Describe a B-tree of order m, search it, and insert keys with node splits.' },
    { icon: 'LuHardDrive', t: 'Explain why databases and file systems use B+ trees: few disk reads and linked leaves.' },
    { icon: 'LuTriangle', t: 'Use priority_queue as a min-heap or max-heap, and keep a size-k heap for top-k problems.' },
    { icon: 'LuGitMerge', t: 'Merge k sorted lists with a heap in O(N log k).' },
    { icon: 'LuScale', t: 'Maintain a running median with two heaps, and choose between a heap and sorting.' },
  ],
  roadmap: [
    { icon: 'LuGitFork', k: 'Week 4', t: 'BSTs and balanced trees', s: 'Range queries, AVL rotations, red-black trees and STL maps.' },
    { icon: 'LuMapPin', k: 'This week', t: 'B-trees and heaps', s: 'B and B+ trees, top-k, k-way merge, running median, lab 5.' },
    { icon: 'LuSearch', k: 'Week 6', t: 'Tries and segment trees', s: 'Autocomplete, binary tries for XOR, range queries.' },
    { icon: 'LuClipboardCheck', k: 'Week 7', t: 'ST1', s: 'Covers lectures 1–15: the syllabus is complete this week.' },
  ],
  body: [
    // ---------------- Session 9 ----------------
    { type: 'divider', n: 9, icon: 'LuDatabase', topics: ['Why disks need wide trees', 'B-tree search and insertion with splits', 'B+ trees in databases and file systems', 'Heaps with priority_queue: top-k'] },
    {
      type: 'keyidea', icon: 'LuHardDrive',
      statement: 'On disk, one node read costs as much as thousands of comparisons. So make each node hold hundreds of keys.',
      sub: 'A red-black tree with a million keys is about 20 levels deep: 20 disk reads. A B-tree with 500 keys per node needs 3.',
    },
    {
      type: 'diagram', title: 'A B-tree of order 4',
      visual: { kind: 'boxes', nodes: [
        { id: 'r', x: 34, y: 0, w: 32, h: 20, t: '20 | 40', s: 'root', tone: 'acc' },
        { id: 'a', x: 0, y: 64, w: 28, h: 20, t: '5 | 10 | 15' },
        { id: 'b', x: 36, y: 64, w: 28, h: 20, t: '25 | 30' },
        { id: 'c', x: 72, y: 64, w: 28, h: 20, t: '45 | 50 | 60' },
      ], edges: [{ a: 'r', b: 'a', t: '< 20' }, { a: 'r', b: 'b', t: '20 – 40' }, { a: 'r', b: 'c', t: '> 40' }] },
      side: { head: 'Rules for order m', items: ['Each node has at most m children and m − 1 sorted keys.', 'Every node except the root is at least half full.', 'A node with k keys has k + 1 children.', 'All leaves are at the same depth: always balanced.'] },
    },
    {
      type: 'steps', title: 'Searching and inserting',
      steps: [
        { head: 'Search', text: 'In each node, binary search the keys; follow the child between the two keys around the target.' },
        { head: 'Insert', text: 'Search down to the correct leaf and add the key in sorted order.' },
        { head: 'Split', text: 'If the leaf now has m keys, split it in two and push the middle key up to the parent.' },
        { head: 'Grow', text: 'Splits can ripple up. If the root splits, a new root appears: the tree grows at the top.' },
      ],
    },
    {
      type: 'diagram', title: 'Insert 55 into the full leaf [45 | 50 | 60]',
      visual: { kind: 'boxes', nodes: [
        { id: 'r', x: 30, y: 0, w: 40, h: 20, t: '20 | 40 | 50', s: '50 moved up', tone: 'acc' },
        { id: 'a', x: 0, y: 64, w: 22, h: 20, t: '5 | 10 | 15' },
        { id: 'b', x: 26, y: 64, w: 22, h: 20, t: '25 | 30' },
        { id: 'c', x: 52, y: 64, w: 22, h: 20, t: '45', tone: 'good' },
        { id: 'd', x: 78, y: 64, w: 22, h: 20, t: '55 | 60', tone: 'good' },
      ], edges: [{ a: 'r', b: 'a' }, { a: 'r', b: 'b' }, { a: 'r', b: 'c' }, { a: 'r', b: 'd' }] },
      side: { head: 'What happened', items: ['The leaf would hold 45, 50, 55, 60: too many for order 4.', 'Split it into [45] and [55 | 60].', 'The middle key 50 moves up into the root.', 'The root still fits, so the height stays the same.'] },
    },
    {
      type: 'compare', title: 'B-tree or B+ tree?', vs: true,
      cols: [
        { head: 'B-tree', icon: 'LuGitFork', tone: 'sky', items: ['Keys and records in every node', 'A search can stop early at an inner node', 'Range scans must go up and down the tree', 'Fewer keys fit in each inner node'] },
        { head: 'B+ tree', icon: 'LuDatabase', tone: 'acc', items: ['Records only in the leaves; inner nodes hold copies of keys', 'Leaves are linked left to right', 'Range scan: find the start, then walk the leaf list', 'More keys per inner node, so the tree is shorter'] },
      ],
      verdict: 'MySQL InnoDB, PostgreSQL indexes, NTFS, ext4 directories and many key-value stores use B+ trees.',
    },
    {
      type: 'table', title: 'B-tree costs for n keys and order m',
      head: ['Operation', 'Disk reads', 'CPU work', 'Notes'],
      widths: [0.2, 0.22, 0.26, 0.32],
      rows: [
        ['Search', 'O(log_m n)', 'O(log m) per node', 'Binary search inside each node'],
        ['Insert', 'O(log_m n)', 'O(m) per split', 'Splits ripple up at most to the root'],
        ['Delete', 'O(log_m n)', 'O(m) per merge', 'Borrow from a sibling or merge two nodes'],
        ['Range scan of k keys', 'O(log_m n + k / m)', 'O(k)', 'B+ tree: walk the linked leaves'],
      ],
      note: 'With m = 500, log_m n is 3 for n up to 125 million. The CPU work inside a node is cheap compared with reading it.',
    },
    {
      type: 'stat', title: 'Why three levels are enough',
      lead: 'A B+ tree index with 16 KB pages and about 500 keys per node:',
      stats: [
        { value: '500', label: 'Keys in the root' },
        { value: '250,000', label: 'Keys reachable in two levels' },
        { value: '125 M', label: 'Keys in three levels' },
        { value: '3', label: 'Disk reads per lookup; the root usually stays cached' },
      ],
      note: 'This is why WHERE id = 42 on a table with a hundred million rows still returns in about a millisecond.',
    },
    {
      type: 'diagram', title: 'A heap is a complete tree stored in an array',
      visual: { kind: 'split', titles: ['Min-heap as a tree', 'The same heap as an array'], items: [
        { kind: 'tree', nodes: [2, 5, 3, 9, 7, 8, 6], hot: [0] },
        { kind: 'array', rows: [{ label: 'heap', values: [2, 5, 3, 9, 7, 8, 6], hot: [0] }], caption: 'Children of i: 2i + 1 and 2i + 2. Parent: (i − 1) / 2.' },
      ] },
      caption: 'Every parent is ≤ its children. The minimum is always at index 0; push and pop cost O(log n).',
    },
    {
      type: 'table', title: 'Heap operations and their costs',
      head: ['Operation', 'priority_queue', 'Cost', 'How it works'],
      widths: [0.2, 0.24, 0.16, 0.4],
      rows: [
        ['Look at the top', 'pq.top()', 'O(1)', 'The root is at index 0'],
        ['Insert', 'pq.push(x)', 'O(log n)', 'Add at the end, then sift up past larger parents'],
        ['Remove the top', 'pq.pop()', 'O(log n)', 'Move the last item to the root, then sift down'],
        ['Build from n items', 'priority_queue pq(v.begin(), v.end())', 'O(n)', 'Heapify bottom-up: faster than n pushes'],
      ],
      note: 'There is no search or delete-by-value: a heap only knows where its top is.',
    },
    {
      type: 'code', title: 'priority_queue: max by default', lang: 'cpp', file: 'heaps.cpp',
      code: `#include <queue>
#include <vector>
using namespace std;

priority_queue<int> maxH;                          // largest on top
priority_queue<int, vector<int>, greater<int>> minH; // smallest

// k-th largest element (LeetCode 215): keep the k largest
int findKthLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> h;
    for (int x : nums) {
        h.push(x);
        if ((int)h.size() > k) h.pop();   // drop the smallest
    }
    return h.top();                       // k-th largest
}`,
      codeW: 8.2,
      points: ['A min-heap of size k keeps the k largest seen so far.', 'O(n log k) time, O(k) space: better than sorting when k is small.', 'greater<int> flips the order to a min-heap.'],
    },
    { type: 'quiz', questions: [
      { q: 'A B-tree leaf of order 5 already holds 4 keys. What happens when a 5th key arrives?', options: ['The key is rejected', 'The leaf splits and the middle key moves up', 'The tree is rebuilt', 'A new level is added below'], answer: 1, why: 'Order 5 allows at most 4 keys per node, so the node splits.' },
      { q: 'To find the k-th largest of n numbers, which heap do you keep?', options: ['A max-heap of all n', 'A min-heap of size k', 'A max-heap of size k', 'Two heaps'], answer: 1, why: 'Its top is the smallest of the k largest: exactly the k-th largest.' },
    ] },

    // ---------------- Session 10 ----------------
    { type: 'divider', n: 10, icon: 'LuGitMerge', topics: ['Top-k frequent elements', 'Merging k sorted lists', 'A running median with two heaps', 'Heap or sort?'] },
    {
      type: 'code', title: 'Top-k frequent elements (LeetCode 347)', lang: 'cpp', file: 'topk.cpp',
      code: `vector<int> topKFrequent(vector<int>& nums, int k) {
    unordered_map<int, int> freq;
    for (int x : nums) freq[x]++;

    using P = pair<int, int>;                // {count, value}
    priority_queue<P, vector<P>, greater<P>> h;   // min by count
    for (auto& [val, cnt] : freq) {
        h.push({cnt, val});
        if ((int)h.size() > k) h.pop();
    }

    vector<int> ans;
    while (!h.empty()) {
        ans.push_back(h.top().second);
        h.pop();
    }
    return ans;
}`,
      points: ['Count with a hash map, then keep the k most frequent.', 'Pairs compare by first element: the count.', 'O(n + d log k) for d distinct values.'],
    },
    {
      type: 'diagram', title: 'Merging k sorted lists with a heap',
      visual: { kind: 'array', rows: [
        { label: 'List A', values: [1, 4, 7], hot: [0], pointers: [{ i: 0, t: 'next' }] },
        { label: 'List B', values: [2, 5, 8], hot: [0], pointers: [{ i: 0, t: 'next' }] },
        { label: 'List C', values: [3, 6, 9], hot: [0], pointers: [{ i: 0, t: 'next' }] },
      ], caption: 'Heap holds {1, 2, 3}. Pop 1, push 4 from list A; pop 2, push 5 from list B …' },
      side: { head: 'The idea', items: ['Put the head of each list in a min-heap.', 'Pop the smallest; append it to the output.', 'Push the next node from the same list.', 'The heap never holds more than k nodes: O(N log k).'] },
    },
    {
      type: 'code', title: 'Merge k sorted lists (LeetCode 23)', lang: 'cpp', file: 'mergek.cpp',
      code: `ListNode* mergeKLists(vector<ListNode*>& lists) {
    auto cmp = [](ListNode* a, ListNode* b) {
        return a->val > b->val;            // min-heap by val
    };
    priority_queue<ListNode*, vector<ListNode*>,
                   decltype(cmp)> h(cmp);
    for (auto* l : lists) if (l) h.push(l);

    ListNode dummy, *tail = &dummy;
    while (!h.empty()) {
        ListNode* n = h.top(); h.pop();
        tail->next = n;
        tail = n;
        if (n->next) h.push(n->next);
    }
    return dummy.next;
}`,
      points: ['The comparator returns true when a should sit below b.', 'A dummy head avoids special cases for the first node.', 'Same idea as external merge sort for files bigger than memory.'],
    },
    {
      type: 'diagram', title: 'A running median with two heaps',
      visual: { kind: 'boxes', nodes: [
        { id: 'lo', x: 0, y: 14, w: 42, h: 48, t: 'Max-heap: lower half', s: '1  3  5   (top 5)', tone: 'sky' },
        { id: 'hi', x: 58, y: 14, w: 42, h: 48, t: 'Min-heap: upper half', s: '8  9   (top 8)', tone: 'acc' },
        { id: 'm', x: 26, y: 78, w: 48, h: 20, t: 'Median = 5', s: 'lower half has one extra', tone: 'good' },
      ], edges: [{ a: 'lo', b: 'm' }, { a: 'hi', b: 'm' }] },
      side: { head: 'Invariants', items: ['Every value in lo ≤ every value in hi.', 'Sizes differ by at most one; lo may hold the extra.', 'Odd count: median = lo.top().', 'Even count: the average of both tops.'] },
    },
    {
      type: 'code', title: 'Find median from a data stream (LeetCode 295)', lang: 'cpp', file: 'median.cpp',
      code: `class MedianFinder {
    priority_queue<int> lo;                              // max-heap
    priority_queue<int, vector<int>, greater<int>> hi;   // min-heap
public:
    void addNum(int x) {
        lo.push(x);
        hi.push(lo.top()); lo.pop();       // keep lo <= hi
        if (hi.size() > lo.size()) {       // rebalance sizes
            lo.push(hi.top()); hi.pop();
        }
    }
    double findMedian() {
        if (lo.size() > hi.size()) return lo.top();
        return (lo.top() + (double)hi.top()) / 2.0;
    }
};`,
      codeW: 8.2,
      points: ['addNum is O(log n); findMedian is O(1).', 'Passing through lo first guarantees the order invariant.', 'Cast to double before adding to avoid int overflow.'],
    },
    {
      type: 'table', title: 'Heap or sort?',
      head: ['Task', 'Sort', 'Heap', 'Pick'],
      widths: [0.31, 0.2, 0.22, 0.27],
      rows: [
        ['Top k of n, k small', 'O(n log n)', 'O(n log k)', 'Heap'],
        ['Everything in order, once', 'O(n log n)', 'O(n log n)', 'Sort: simpler, cache-friendly'],
        ['Values keep arriving', 'Re-sort each time', 'O(log n) per value', 'Heap'],
        ['Need the smallest, repeatedly', 'O(1) after sorting', 'O(log n) per pop', 'Heap if items change'],
        ['Need arbitrary ranks (k-th any time)', 'O(1) after sorting', 'Not supported', 'Sort, or an order-statistic tree'],
      ],
      note: 'nth_element finds the k-th smallest in O(n) average, without sorting the rest.',
    },
    {
      type: 'mistakes', title: 'Heap mistakes',
      items: [
        { bad: 'Expecting priority_queue<int> to pop the smallest.', fix: 'It is a max-heap. Use greater<int> as the third argument for a min-heap.' },
        { bad: 'A comparator that returns a->val < b->val for a min-heap.', fix: 'The comparator is “less”: return a->val > b->val to put the smallest on top.' },
        { bad: 'Sorting all n values to take the top 10.', fix: 'Keep a size-10 heap: O(n log 10) time and O(10) space.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What does merging k sorted lists with N nodes in total cost with a heap?', options: ['O(N)', 'O(N log k)', 'O(N k)', 'O(k log N)'], answer: 1, why: 'Each of N nodes is pushed and popped once on a heap of size k.' },
      { q: 'In the two-heap median, after adding a value lo has 4 items and hi has 2. What next?', options: ['Nothing', 'Move lo.top() to hi', 'Move hi.top() to lo', 'Clear both'], answer: 1, why: 'Sizes may differ by at most one, so move the largest of the lower half up.' },
    ] },
    {
      type: 'lab', title: 'Lab 5: top-k and the running median', ref: 'Lab 5 · T15', time: '2 hours',
      goal: 'Solve two heap problems, prove the complexity, and test them on large streams.',
      steps: [
        'LeetCode 347: top-k frequent elements with a hash map and a size-k min-heap.',
        'Compare with sorting the frequency pairs; time both for n = 10⁶ and k = 10.',
        'LeetCode 295: MedianFinder with two heaps; test on sorted, reversed and random streams.',
        'Write the invariants as assert statements and run them after every addNum.',
      ],
      deliver: 'Both solutions accepted, the timing table and a short complexity note; trainer sign-off.',
      visual: { kind: 'chart', type: 'bar', title: 'Top-10 of 10⁶ values (ms)', data: [
        { name: 'time', labels: ['sort', 'heap', 'nth_element'], values: [92, 31, 12] },
      ] },
    },
  ],
  recap: [
    'B-trees keep many sorted keys per node and all leaves at one depth, so lookups need few disk reads.',
    'Insertion fills a leaf; a full node splits and pushes its middle key up; the tree grows at the root.',
    'B+ trees keep records in linked leaves: the index structure behind most databases.',
    'A size-k min-heap finds the k largest in O(n log k); a heap of list heads merges k lists in O(N log k).',
    'Two heaps keep a running median: max-heap for the lower half, min-heap for the upper half.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Insert 1 to 10 into an empty B-tree of order 3 by hand.', 'K closest points to the origin (LeetCode 973).'] },
    { level: 'Core', items: ['Kth largest element in a stream (LeetCode 703).', 'Task scheduler (LeetCode 621) with a max-heap.'] },
    { level: 'Stretch', items: ['Sliding window median (LeetCode 480).', 'Smallest range covering elements from k lists (LeetCode 632).'] },
  ],
  next: {
    cards: [
      { icon: 'LuSearch', k: 'Next week', t: 'Tries for prefixes, autocomplete and maximum XOR; segment trees for range sum and minimum queries.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 5 signed off. The ST1 syllabus (lectures 1–15) is complete: ST1 is in week 7.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'How would you list every word in a dictionary that starts with “pre” faster than scanning them all?' },
    ],
  },
};
