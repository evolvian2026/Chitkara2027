// Advanced Data Structures (C++), week 4: BSTs and balanced trees. Sessions 7–8.
module.exports = {
  weekTitle: 'BSTs and balanced trees',
  outcomes: [
    { icon: 'LuSlidersHorizontal', t: 'Answer range queries and range sums on a BST, skipping subtrees that cannot help (LeetCode 938).' },
    { icon: 'LuWrench', t: 'Recover a BST in which two nodes were swapped, using one inorder pass (LeetCode 99).' },
    { icon: 'LuScale', t: 'Build a height-balanced BST from sorted data, and rebalance a skewed one (LeetCode 108, 1382).' },
    { icon: 'LuRotateCw', t: 'Recall AVL rotations, and state the red-black properties and what they guarantee.' },
    { icon: 'LuBraces', t: 'Use std::map, std::set and std::multiset with lower_bound and upper_bound to solve problems.' },
  ],
  roadmap: [
    { icon: 'LuSplit', k: 'Week 3', t: 'Paths, LCA and BSTs', s: 'LCA, distance k, BST validation, k-th smallest, floor and ceiling.' },
    { icon: 'LuMapPin', k: 'This week', t: 'BSTs and balanced trees', s: 'Range queries, recover and balance a BST, AVL, red-black, std::map.' },
    { icon: 'LuDatabase', k: 'Week 5', t: 'B-trees and heaps', s: 'B-trees and B+ trees, heap problems, top-k and the running median.' },
    { icon: 'LuClipboardCheck', k: 'Weeks 5–7', t: 'ST1', s: 'ST1 syllabus ends in week 5; the test is in week 7.' },
  ],
  body: [
    // ---------------- Session 7 ----------------
    { type: 'divider', n: 7, icon: 'LuScale', topics: ['Range queries and range sums', 'Recovering a BST with two swapped nodes', 'Building a balanced BST from sorted data', 'AVL rotations recalled'] },
    {
      type: 'diagram', title: 'Range sum: skip what cannot be in range',
      visual: { kind: 'tree', nodes: [10, 5, 15, 3, 7, null, 18], hot: [0, 2, 4], soft: [3, 6] },
      side: { head: 'Sum of values in [7, 15] = 32', items: ['10 is in range: add it and search both sides.', '5 < 7: its left subtree is smaller still, so only go right.', '18 > 15: skip it and everything to its right.', 'Visits O(h + k) nodes, where k values are in range.'] },
    },
    {
      type: 'code', title: 'Range sum of a BST (LeetCode 938)', lang: 'cpp', file: 'range_sum.cpp',
      code: `int rangeSumBST(TreeNode* n, int lo, int hi) {
    if (!n) return 0;
    if (n->val < lo) return rangeSumBST(n->right, lo, hi);
    if (n->val > hi) return rangeSumBST(n->left, lo, hi);
    return n->val + rangeSumBST(n->left, lo, hi)
                  + rangeSumBST(n->right, lo, hi);
}

// collect the values in order instead of summing
void inRange(TreeNode* n, int lo, int hi, vector<int>& out) {
    if (!n) return;
    if (n->val > lo) inRange(n->left, lo, hi, out);
    if (lo <= n->val && n->val <= hi) out.push_back(n->val);
    if (n->val < hi) inRange(n->right, lo, hi, out);
}`,
      codeW: 8.4,
      points: ['A node below lo can only have useful values on its right.', 'The collecting version returns values already sorted.', 'A plain traversal works too, but visits all n nodes.'],
    },
    {
      type: 'diagram', title: 'Two swapped nodes break the sorted inorder',
      visual: { kind: 'array', rows: [
        { label: 'Correct inorder', values: [1, 2, 3, 4, 5, 6, 7], hot: [] },
        { label: 'After a swap', values: [1, 6, 3, 4, 5, 2, 7], hot: [1, 5], pointers: [{ i: 1, t: 'first', tone: 'bad' }, { i: 5, t: 'second', tone: 'bad' }] },
      ], caption: 'Drops: 6 > 3 and 5 > 2. first = the larger value at the first drop; second = the smaller value at the last drop.' },
      side: { head: 'The idea', items: ['Inorder of a BST is sorted, so look for drops (prev > current).', 'Two drops when the swapped nodes are apart; one drop when they are neighbours.', 'Swap the two values back: the shape stays the same.', 'O(n) time, O(h) stack.'] },
    },
    {
      type: 'code', title: 'Recover a BST (LeetCode 99)', lang: 'cpp', file: 'recover.cpp',
      code: `class Solution {
    TreeNode *first = nullptr, *second = nullptr;
    TreeNode *prev = nullptr;

    void inorder(TreeNode* n) {
        if (!n) return;
        inorder(n->left);
        if (prev && prev->val > n->val) {       // a drop
            if (!first) first = prev;           // first drop
            second = n;                         // latest drop
        }
        prev = n;
        inorder(n->right);
    }
public:
    void recoverTree(TreeNode* root) {
        inorder(root);
        swap(first->val, second->val);
    }
};`,
      points: ['second is updated on every drop, so it ends at the last one.', 'Works for neighbours too: one drop sets both pointers.', 'Morris traversal does this in O(1) extra space (stretch).'],
    },
    {
      type: 'diagram', title: 'A balanced BST from sorted data: the middle is the root',
      visual: { kind: 'tree', nodes: [4, 2, 6, 1, 3, 5, 7], hot: [0], soft: [1, 2], labels: { 0: 'mid of 1..7', 1: 'mid of 1..3', 2: 'mid of 5..7' } },
      side: { head: 'Divide and conquer', items: ['Pick the middle element as the root.', 'Build the left half into the left subtree, the right half into the right.', 'Height is ⌈log₂(n + 1)⌉: 3 for 7 nodes.', 'O(n) time: each element becomes one node.'] },
    },
    {
      type: 'code', title: 'Build (LeetCode 108) and rebalance (LeetCode 1382)', lang: 'cpp', file: 'balance.cpp',
      code: `TreeNode* build(vector<int>& a, int lo, int hi) {
    if (lo > hi) return nullptr;
    int mid = lo + (hi - lo) / 2;
    TreeNode* n = new TreeNode(a[mid]);
    n->left  = build(a, lo, mid - 1);
    n->right = build(a, mid + 1, hi);
    return n;
}

void collect(TreeNode* n, vector<int>& a) {   // inorder
    if (!n) return;
    collect(n->left, a);
    a.push_back(n->val);
    collect(n->right, a);
}

TreeNode* balanceBST(TreeNode* root) {
    vector<int> a;
    collect(root, a);                 // sorted values
    return build(a, 0, a.size() - 1);
}`,
      codeW: 8.4,
      points: ['Rebalancing = inorder into a vector, then build from the middle.', 'O(n) time and O(n) extra space.', 'Fine for one-off repair; AVL and red-black trees stay balanced on every insert.'],
    },
    {
      type: 'table', title: 'AVL trees recalled: the four cases',
      lead: 'Balance factor = height(left) − height(right). AVL keeps it in {−1, 0, +1} at every node.',
      head: ['Case', 'Where the new node went', 'Fix'],
      widths: [0.18, 0.44, 0.38],
      rows: [
        ['LL', 'Left subtree of the left child', 'One right rotation at the node'],
        ['RR', 'Right subtree of the right child', 'One left rotation at the node'],
        ['LR', 'Right subtree of the left child', 'Left rotation at the child, then right at the node'],
        ['RL', 'Left subtree of the right child', 'Right rotation at the child, then left at the node'],
      ],
      note: 'After an insert, at most one (single or double) rotation restores balance. Deletes may need rotations all the way up.',
    },
    {
      type: 'diagram', title: 'A right rotation fixes the LL case',
      visual: { kind: 'split', titles: ['Before: balance(30) = +2', 'After: balanced'], tones: ['bad', 'good'], items: [
        { kind: 'tree', nodes: [30, 20, null, 10], hot: [0], hotEdges: [[0, 1]] },
        { kind: 'tree', nodes: [20, 10, 30], hot: [0], hotEdges: [[0, 2]] },
      ] },
      caption: '20 becomes the root; 30 becomes its right child; 20’s old right subtree (empty here) becomes 30’s left subtree. Inorder order is unchanged.',
    },
    {
      type: 'code', title: 'Rotations in C++', lang: 'cpp', file: 'avl.cpp',
      code: `struct Node {
    int key, h = 1;
    Node *left = nullptr, *right = nullptr;
};

int h(Node* n) { return n ? n->h : 0; }
void update(Node* n) {
    n->h = 1 + max(h(n->left), h(n->right));
}

Node* rotateRight(Node* y) {
    Node* x = y->left;
    y->left = x->right;       // x's right subtree moves
    x->right = y;
    update(y); update(x);     // y first: it is lower
    return x;                 // new subtree root
}

// rotateLeft is the mirror image: swap left and right`,
      codeW: 8.4,
      points: ['Three pointer changes and two height updates: O(1).', 'Update the lower node first.', 'The caller must link the returned root back into the parent.'],
    },
    {
      type: 'mistakes', title: 'BST problem mistakes',
      items: [
        { bad: 'In recover, stopping at the first drop.', fix: 'Keep scanning: the second node is at the last drop.' },
        { bad: 'Range sum that searches both children of every node.', fix: 'Use the BST order to skip one side when the node is out of range.' },
        { bad: 'Rotating and forgetting to update heights.', fix: 'Update the node that moved down first, then the new root.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'The inorder of a broken BST is [1, 5, 3, 4, 2, 6]. Which values were swapped?', options: ['5 and 3', '5 and 2', '4 and 2', '3 and 2'], answer: 1, why: 'First drop 5 > 3 gives 5; last drop 4 > 2 gives 2.' },
      { q: 'Insert 10, 20, 30 into an empty AVL tree. Which rotation happens?', options: ['Right at 30', 'Left at 10', 'Left-right at 10', 'None'], answer: 1, why: 'This is the RR case: a single left rotation at 10 makes 20 the root.' },
    ] },

    // ---------------- Session 8 ----------------
    { type: 'divider', n: 8, icon: 'LuBraces', topics: ['Properties of red-black trees', 'Choosing std::map, set or multiset', 'Searching with lower_bound and upper_bound', 'Deleting a BST node; lab 4'] },
    {
      type: 'cards', title: 'The red-black rules',
      cards: [
        { icon: 'LuPalette', head: 'Colour', text: 'Every node is red or black.' },
        { icon: 'LuCircle', head: 'Root and leaves', text: 'The root is black; every null leaf counts as black.', tone: 'sky' },
        { icon: 'LuBan', head: 'No red–red', text: 'A red node never has a red child.', tone: 'bad' },
        { icon: 'LuEqual', head: 'Black height', text: 'Every path from a node down to a null leaf has the same number of black nodes.', tone: 'good' },
      ],
    },
    {
      type: 'keyidea', title: 'What the rules guarantee', icon: 'LuShieldCheck',
      statement: 'The longest root-to-leaf path is at most twice the shortest, so a red-black tree’s height is at most 2 log₂(n + 1).',
      sub: 'Every search, insert and delete is O(log n), with at most two rotations per insert and three per delete.',
    },
    {
      type: 'compare', title: 'AVL or red-black?', vs: true,
      cols: [
        { head: 'AVL', icon: 'LuScale', tone: 'sky', items: ['Strictly balanced: height ≤ 1.44 log₂ n', 'Faster lookups', 'More rotations on insert and delete', 'Suits read-heavy data'] },
        { head: 'Red-black', icon: 'LuPalette', tone: 'acc', items: ['Loosely balanced: height ≤ 2 log₂ n', 'Slightly slower lookups', 'Fewer rotations; cheaper updates', 'Used by std::map, std::set and Java’s TreeMap'] },
      ],
      verdict: 'You rarely write either in a contest or an interview. You use std::map and std::set, which are red-black trees.',
    },
    {
      type: 'table', title: 'Ordered containers in the C++ STL',
      head: ['Container', 'Stores', 'Duplicates', 'Typical use'],
      widths: [0.2, 0.24, 0.16, 0.4],
      rows: [
        ['std::set', 'Keys', 'No', 'Sorted unique values; nearest value queries'],
        ['std::multiset', 'Keys', 'Yes', 'Sliding-window min and max, running median'],
        ['std::map', 'Key → value', 'No', 'Sorted counts, intervals, timelines'],
        ['std::multimap', 'Key → value', 'Yes', 'Events that share a time'],
        ['unordered_map', 'Key → value', 'No', 'Fast O(1) average lookup when order does not matter'],
      ],
      note: 'All ordered containers give O(log n) insert, erase and find, and iterate in sorted order.',
    },
    {
      type: 'diagram', title: 'lower_bound and upper_bound',
      visual: { kind: 'array', rows: [
        { label: 'lower_bound(25)', values: [10, 20, 30, 40, 50], hot: [2], pointers: [{ i: 2, t: 'first ≥ 25' }] },
        { label: 'lower_bound(30)', values: [10, 20, 30, 40, 50], hot: [2], pointers: [{ i: 2, t: 'first ≥ 30' }] },
        { label: 'upper_bound(30)', values: [10, 20, 30, 40, 50], hot: [3], pointers: [{ i: 3, t: 'first > 30', tone: 'good' }] },
      ], indices: false, caption: 'Both return end() when no such element exists. Use prev(it) for the largest value below.' },
      side: { head: 'Floor and ceiling in one line', items: ['Ceiling of x: *s.lower_bound(x).', 'Floor of x: *prev(s.upper_bound(x)), if that is not begin().', 'Count of x in a multiset: distance(lower, upper).', 'Call s.lower_bound(x), not std::lower_bound(s.begin(), …): the free function is O(n) on a set.'] },
    },
    {
      type: 'code', title: 'Ordered maps solve real problems', lang: 'cpp', file: 'calendar.cpp',
      code: `// LeetCode 729: book [start, end) if it overlaps nothing
class MyCalendar {
    map<int, int> booked;             // start -> end
public:
    bool book(int start, int end) {
        auto next = booked.lower_bound(start);
        if (next != booked.end() && next->first < end)
            return false;             // overlaps the next
        if (next != booked.begin() &&
            prev(next)->second > start)
            return false;             // overlaps the previous
        booked[start] = end;
        return true;
    }
};
// each booking: O(log n)`,
      points: ['Only the neighbours of start can overlap: check two entries.', 'A vector would need O(n) per booking.', 'The same pattern solves “closest value” and “contains duplicate III” (LeetCode 220).'],
    },
    {
      type: 'diagram', title: 'Deleting a BST node: three cases',
      visual: { kind: 'split', titles: ['Delete 3: two children', 'Replace with successor 4'], tones: ['warn', 'good'], items: [
        { kind: 'tree', nodes: [5, 3, 6, 2, 4, null, 7], hot: [1], soft: [4] },
        { kind: 'tree', nodes: [5, 4, 6, 2, null, null, 7], hot: [1] },
      ] },
      caption: 'Leaf: just remove it. One child: link the child to the parent. Two children: copy the inorder successor (smallest on the right), then delete the successor.',
    },
    {
      type: 'code', title: 'Delete a node (LeetCode 450)', lang: 'cpp', file: 'delete.cpp',
      code: `TreeNode* deleteNode(TreeNode* root, int key) {
    if (!root) return nullptr;
    if (key < root->val) {
        root->left = deleteNode(root->left, key);
    } else if (key > root->val) {
        root->right = deleteNode(root->right, key);
    } else {
        if (!root->left)  return root->right;  // 0 or 1 child
        if (!root->right) return root->left;
        TreeNode* s = root->right;             // successor
        while (s->left) s = s->left;
        root->val = s->val;
        root->right = deleteNode(root->right, s->val);
    }
    return root;
}`,
      points: ['Returning the new subtree root keeps parent links correct.', 'The successor has no left child, so its delete is an easy case.', 'O(h): O(log n) when balanced, O(n) when skewed.'],
    },
    {
      type: 'mistakes', title: 'STL and delete mistakes',
      items: [
        { bad: 'std::lower_bound(s.begin(), s.end(), x) on a std::set.', fix: 'Use s.lower_bound(x): O(log n) instead of O(n).' },
        { bad: 'Dereferencing lower_bound without checking for end().', fix: 'Always compare the iterator with end() first.' },
        { bad: 'ms.erase(5) on a multiset when you meant to remove one copy.', fix: 'erase(value) removes all copies; use ms.erase(ms.find(5)).' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'For std::set {10, 20, 30}, what is *s.upper_bound(20)?', options: ['10', '20', '30', 'end()'], answer: 2, why: 'upper_bound returns the first element strictly greater than 20.' },
      { q: 'Which property limits a red-black tree’s height to about 2 log n?', options: ['The root is black', 'Equal black height plus no red–red', 'Every leaf is red', 'Balance factor ≤ 1'], answer: 1, why: 'Equal black height with no two reds in a row means no path is more than twice another.' },
    ] },
    {
      type: 'lab', title: 'Lab 4: delete, k-th smallest and balance', ref: 'Lab 4 · T12', time: '2 hours',
      goal: 'Modify BSTs safely and keep them efficient, then check each answer against std::set.',
      steps: [
        'Delete a node in a BST (LeetCode 450): test a leaf, a one-child node, a two-child node and the root.',
        'k-th smallest element (LeetCode 230); add a subtree-size field so repeated queries take O(h).',
        'Balance a skewed BST (LeetCode 1382); print the height before and after.',
        'Generate 1,000 random operations and compare your BST with a std::set after each one.',
      ],
      deliver: 'Accepted submissions, the random test harness and its output; trainer sign-off.',
      visual: { kind: 'chart', type: 'bar', title: 'Height for 1,023 sorted inserts', data: [
        { name: 'Height', labels: ['Plain BST', 'After 1382', 'AVL'], values: [1023, 10, 10] },
      ] },
    },
  ],
  recap: [
    'Range queries use the BST order to skip whole subtrees: O(h + k).',
    'Two swapped nodes show up as drops in the inorder: first at the first drop, second at the last.',
    'Build a balanced BST by taking the middle as the root; rebalance by inorder then rebuild.',
    'AVL fixes LL, RR, LR and RL with rotations; red-black rules keep height ≤ 2 log₂(n + 1).',
    'std::map and std::set are red-black trees: use their own lower_bound and upper_bound.',
  ],
  practice: [
    { level: 'Warm-up', items: ['LeetCode 938: range sum of a BST.', 'LeetCode 108: sorted array to BST.'] },
    { level: 'Core', items: ['LeetCode 99: recover a BST.', 'LeetCode 729: my calendar I, with std::map.'] },
    { level: 'Stretch', items: ['LeetCode 220: contains duplicate III, with std::multiset.', 'Implement AVL insertion with all four cases and test it against std::set.'] },
  ],
  next: {
    cards: [
      { icon: 'LuDatabase', k: 'Next week', t: 'B-trees and B+ trees, heap problems, top-k frequent elements and the median of a data stream.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 4 signed off. The ST1 syllabus ends next week; the test is in week 7.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Why do databases use B-trees rather than binary trees on disk? Think about how many disk reads each needs.' },
    ],
  },
};
