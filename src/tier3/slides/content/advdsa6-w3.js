// Advanced Data Structures (C++), week 3: Paths, LCA and BSTs. Sessions 5–6.
module.exports = {
  weekTitle: 'Paths, LCA and BSTs',
  outcomes: [
    { icon: 'LuRoute', t: 'Record the path from the root to any node with backtracking.' },
    { icon: 'LuSplit', t: 'Find the lowest common ancestor in a binary tree and, faster, in a BST (LeetCode 236, 235).' },
    { icon: 'LuRuler', t: 'Compute the distance between two nodes, and list all nodes at distance k (LeetCode 863).' },
    { icon: 'LuShieldCheck', t: 'Validate a BST with min and max bounds, and explain why checking each parent alone fails.' },
    { icon: 'LuListOrdered', t: 'Find the k-th smallest value, the floor and the ceiling in a BST.' },
  ],
  roadmap: [
    { icon: 'LuArrowUp', k: 'Week 2', t: 'Subtree problems', s: 'Height, balance, diameter, path sums, construction, serialization.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Paths, LCA and BSTs', s: 'Root-to-node paths, LCA, distance k, BST validation, k-th smallest.' },
    { icon: 'LuScale', k: 'Week 4', t: 'BSTs and balanced trees', s: 'Range queries, recover a BST, AVL and red-black trees, std::map.' },
    { icon: 'LuClipboardCheck', k: 'Weeks 5–7', t: 'ST1', s: 'ST1 syllabus ends in week 5; the test is in week 7.' },
  ],
  body: [
    // ---------------- Session 5 ----------------
    { type: 'divider', n: 5, icon: 'LuSplit', topics: ['Root-to-node paths by backtracking', 'Lowest common ancestor in a binary tree', 'LCA in a BST', 'Distance between nodes; nodes at distance k'] },
    {
      type: 'diagram', title: 'A root-to-node path',
      visual: { kind: 'tree', nodes: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], hot: [0, 1, 4, 10], hotEdges: [[0, 1], [1, 4], [4, 10]] },
      side: { head: 'Path to 4: 3 → 5 → 2 → 4', items: ['Walk down from the root, adding each node to a list.', 'If the target is not below a node, remove it again: that is backtracking.', 'O(n) time; the list holds at most h nodes.', 'Two paths compared from the front give the LCA: the last node they share.'] },
    },
    {
      type: 'code', title: 'Recording the path with backtracking', lang: 'cpp', file: 'path.cpp',
      code: `bool findPath(TreeNode* root, int target, vector<int>& path) {
    if (!root) return false;
    path.push_back(root->val);
    if (root->val == target) return true;
    if (findPath(root->left, target, path) ||
        findPath(root->right, target, path))
        return true;
    path.pop_back();                     // not below here
    return false;
}`,
      points: ['Push on the way down; pop when neither subtree contains the target.', 'Return true as soon as the target is found, so the path stays intact.', 'Works for any binary tree, not only BSTs.'],
    },
    {
      type: 'diagram', title: 'Lowest common ancestor: where two paths split',
      visual: { kind: 'tree', nodes: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], hot: [1], soft: [3, 10], hotEdges: [[1, 3], [1, 4], [4, 10]] },
      side: { head: 'LCA(6, 4) = 5', items: ['The LCA is the deepest node that has both nodes in its subtree.', 'A node can be its own ancestor: LCA(5, 4) = 5.', 'LCA(6, 1) = 3: they split at the root.'] },
    },
    {
      type: 'code', title: 'LCA in one pass (LeetCode 236)', lang: 'cpp', file: 'lca.cpp',
      code: `TreeNode* lca(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root || root == p || root == q) return root;
    TreeNode* l = lca(root->left, p, q);
    TreeNode* r = lca(root->right, p, q);
    if (l && r) return root;     // p and q on different sides
    return l ? l : r;            // both on one side, or none
}`,
      points: ['Each call returns p, q, the LCA, or null.', 'The first node that gets non-null answers from both sides is the LCA.', 'O(n) time, O(h) stack. Assumes both nodes exist in the tree.'],
    },
    {
      type: 'diagram', title: 'In a BST, the values tell you which way to go',
      visual: { kind: 'tree', nodes: [20, 10, 30, 5, 15, 25, 35], hot: [0, 1], soft: [3, 4], hotEdges: [[0, 1]] },
      side: { head: 'LCA(5, 15) = 10', items: ['Both values smaller than the node: go left.', 'Both larger: go right.', 'Otherwise they split here, so this node is the LCA.', 'O(h) time and O(1) space with a loop.'] },
    },
    {
      type: 'code', title: 'LCA in a BST (LeetCode 235)', lang: 'cpp', file: 'lca_bst.cpp',
      code: `TreeNode* lcaBST(TreeNode* root, TreeNode* p, TreeNode* q) {
    while (root) {
        if (p->val < root->val && q->val < root->val)
            root = root->left;
        else if (p->val > root->val && q->val > root->val)
            root = root->right;
        else
            return root;               // split point
    }
    return nullptr;
}`,
      points: ['No recursion and no extra memory.', 'A balanced BST makes this O(log n); a skewed one, O(n).', 'Using the general LCA on a BST works, but wastes the ordering.'],
    },
    {
      type: 'stat', title: 'Distance between two nodes',
      lead: 'dist(a, b) = depth(a) + depth(b) − 2 × depth(LCA). In the tree above, for a = 6 and b = 4:',
      stats: [
        { value: '2', label: 'depth(6), counting edges from the root' },
        { value: '3', label: 'depth(4)' },
        { value: '1', label: 'depth(LCA = 5)' },
        { value: '3', label: 'Distance: 2 + 3 − 2 × 1 edges (6 → 5 → 2 → 4)' },
      ],
      note: 'Alternative: from the LCA, find the depth of each node below it and add them.',
    },
    {
      type: 'diagram', title: 'All nodes at distance k (LeetCode 863)',
      visual: { kind: 'tree', nodes: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], hot: [9, 10, 2], soft: [1], labels: { 1: 'target' } },
      side: { head: 'target 5, k = 2 → 7, 4, 1', items: ['Distance can go up through the parent as well as down.', 'So treat the tree as a graph: record each node’s parent.', 'Then BFS from the target for k levels, never revisiting a node.', 'O(n) time and space.'] },
    },
    {
      type: 'code', title: 'Distance k with parent links and BFS', lang: 'cpp', file: 'distance_k.cpp',
      code: `vector<int> distanceK(TreeNode* root, TreeNode* target, int k) {
    unordered_map<TreeNode*, TreeNode*> parent;
    queue<TreeNode*> q; q.push(root);
    while (!q.empty()) {                         // record parents
        auto n = q.front(); q.pop();
        if (n->left)  { parent[n->left] = n;  q.push(n->left); }
        if (n->right) { parent[n->right] = n; q.push(n->right); }
    }
    unordered_set<TreeNode*> seen{target};
    q.push(target);
    for (int d = 0; d < k && !q.empty(); d++)
        for (int sz = q.size(); sz--; ) {
            auto n = q.front(); q.pop();
            for (auto nb : {n->left, n->right, parent[n]})
                if (nb && seen.insert(nb).second) q.push(nb);
        }
    vector<int> res;
    while (!q.empty()) { res.push_back(q.front()->val); q.pop(); }
    return res;
}`,
      codeW: 8.2,
      points: ['Three neighbours per node: left, right and parent.', 'seen.insert(...).second is true only the first time.', 'After k levels, the queue holds exactly the answer.'],
    },
    {
      type: 'mistakes', title: 'Path and LCA mistakes',
      items: [
        { bad: 'Forgetting to pop in findPath, so the path collects every visited node.', fix: 'Pop when neither subtree contains the target.' },
        { bad: 'Searching only downward from the target for distance k.', fix: 'Add parent links so the search can also go up.' },
        { bad: 'Using the LCA code when one node might be missing from the tree.', fix: 'It then returns the other node. Check that both exist first.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In the BST [20, 10, 30, 5, 15, 25, 35], what is LCA(25, 35)?', options: ['20', '30', '25', '35'], answer: 1, why: '25 < 30 < 35, so they split at 30.' },
      { q: 'Why does distance k need parent pointers?', options: ['To make it faster', 'Nodes at distance k can be above the target', 'BFS needs them', 'To avoid recursion'], answer: 1, why: 'Paths can go up through ancestors and down other branches.' },
    ] },

    // ---------------- Session 6 ----------------
    { type: 'divider', n: 6, icon: 'LuShieldCheck', topics: ['The BST property is about whole subtrees', 'Validating with min and max bounds', 'Finding the k-th smallest with inorder', 'Floor and ceiling; lab 3'] },
    {
      type: 'keyidea', title: 'The BST rule covers whole subtrees', icon: 'LuTriangleAlert',
      statement: 'Every value in the left subtree is smaller than the node, and every value in the right subtree is larger. Checking only each node’s two children is not enough.',
      sub: 'A node deep on the right can still break the rule for an ancestor several levels up.',
    },
    {
      type: 'diagram', title: 'Passes the parent check, but is not a BST',
      visual: { kind: 'split', titles: ['Valid BST', 'Invalid: 6 is in the right subtree of 10'], tones: ['good', 'bad'], items: [
        { kind: 'tree', nodes: [10, 5, 15, null, null, 12, 20], hot: [5] },
        { kind: 'tree', nodes: [10, 5, 15, null, null, 6, 20], hot: [0, 5] },
      ] },
      caption: '6 < 15 passes the local check, but 6 < 10 breaks the rule for the root. Each node needs a range, not just a parent.',
    },
    {
      type: 'code', title: 'Validate with bounds (LeetCode 98)', lang: 'cpp', file: 'validate.cpp',
      code: `bool valid(TreeNode* n, long lo, long hi) {
    if (!n) return true;
    if (n->val <= lo || n->val >= hi) return false;
    return valid(n->left, lo, n->val) &&     // left: below n
           valid(n->right, n->val, hi);      // right: above n
}

bool isValidBST(TreeNode* root) {
    return valid(root, LONG_MIN, LONG_MAX);
}`,
      points: ['Going left lowers the upper bound; going right raises the lower bound.', 'long bounds avoid failing when a node equals INT_MIN or INT_MAX.', 'O(n) time, O(h) space.'],
    },
    {
      type: 'table', title: 'Two ways to validate a BST, and one that fails',
      head: ['Approach', 'Idea', 'Cost', 'Watch out'],
      widths: [0.18, 0.36, 0.18, 0.28],
      rows: [
        ['Bounds', 'Pass an allowed (lo, hi) range down', 'O(n), O(h)', 'Use long or pointers for the limits'],
        ['Inorder', 'Inorder must be strictly increasing; keep the previous value', 'O(n), O(h)', 'Compare with the previous node, not the parent'],
        ['Parent check', 'left < node < right at each node', 'O(n)', 'Wrong: misses the case on the previous slide'],
      ],
    },
    {
      type: 'diagram', title: 'k-th smallest: inorder visits values in order',
      visual: { kind: 'tree', nodes: [20, 10, 30, 5, 15, 25, 35], hot: [4], labels: { 3: '1st', 1: '2nd', 4: '3rd', 0: '4th' } },
      side: { head: 'k = 3 → 15', items: ['Inorder of a BST: 5 10 15 20 25 30 35.', 'Count nodes as you visit them; stop at k.', 'O(h + k) time with an early stop.', 'With subtree sizes stored, it is O(h) even for many queries.'] },
    },
    {
      type: 'code', title: 'k-th smallest with an iterative inorder (LeetCode 230)', lang: 'cpp', file: 'kth.cpp',
      code: `int kthSmallest(TreeNode* root, int k) {
    stack<TreeNode*> st;
    TreeNode* cur = root;
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }
        cur = st.top(); st.pop();
        if (--k == 0) return cur->val;    // k-th visit
        cur = cur->right;
    }
    return -1;
}`,
      points: ['Go as far left as possible, visit, then turn right.', 'Stops as soon as the k-th node is visited.', 'The same loop gives the BST iterator (LeetCode 173).'],
    },
    {
      type: 'diagram', title: 'Floor and ceiling of 17',
      visual: { kind: 'tree', nodes: [20, 10, 30, 5, 15, 25, 35], hot: [0, 1, 4], hotEdges: [[0, 1], [1, 4]], labels: { 0: 'ceil', 4: 'floor' } },
      side: { head: 'One walk from the root', items: ['20 > 17: a ceiling candidate; go left.', '10 < 17: a floor candidate; go right.', '15 < 17: a better floor; go right: null, stop.', 'Floor 15 (largest ≤ 17), ceiling 20 (smallest ≥ 17).'] },
    },
    {
      type: 'code', title: 'Floor and ceiling in O(h)', lang: 'cpp', file: 'floor_ceil.cpp',
      code: `int floorBST(TreeNode* n, int x) {
    int ans = -1;                         // -1: no floor
    while (n) {
        if (n->val == x) return x;
        if (n->val < x) { ans = n->val; n = n->right; }
        else n = n->left;
    }
    return ans;
}

int ceilBST(TreeNode* n, int x) {
    int ans = -1;                         // -1: no ceiling
    while (n) {
        if (n->val == x) return x;
        if (n->val > x) { ans = n->val; n = n->left; }
        else n = n->right;
    }
    return ans;
}`,
      points: ['Each step either records a candidate or discards half the tree.', 'The last candidate recorded is the closest.', 'std::set gives the same with lower_bound (week 4).'],
    },
    {
      type: 'mistakes', title: 'BST mistakes',
      items: [
        { bad: 'Validating with `left->val < node->val < right->val` only.', fix: 'Pass bounds down, or check that the inorder is strictly increasing.' },
        { bad: 'Using INT_MIN and INT_MAX as bounds and failing on those values.', fix: 'Use long, or nullable pointers for the bounds.' },
        { bad: 'Collecting the whole inorder into a vector to get the k-th value.', fix: 'Stop the traversal at the k-th visit: O(h + k).' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Is [10, 5, 15, null, null, 6, 20] a valid BST?', options: ['Yes', 'No: 6 is less than 10 but in its right subtree', 'No: 20 is too large', 'Yes, every parent check passes'], answer: 1, why: 'Every node in the right subtree of 10 must be greater than 10.' },
      { q: 'In the BST [20, 10, 30, 5, 15, 25, 35], what is the ceiling of 26?', options: ['25', '30', '35', '20'], answer: 1, why: '30 is the smallest value that is at least 26.' },
    ] },
    {
      type: 'lab', title: 'Lab 3: serialization, LCA and distance k', ref: 'Lab 3 · T9', time: '2 hours',
      goal: 'Solve three tree problems and test each on edge cases before submitting.',
      steps: [
        'Serialize and deserialize a binary tree (LeetCode 297); round-trip ten random trees.',
        'LCA in a binary tree (LeetCode 236) and in a BST (LeetCode 235).',
        'All nodes at distance k (LeetCode 863), including k = 0 and k larger than the height.',
        'Validate a BST (LeetCode 98) and find the k-th smallest value (LeetCode 230).',
      ],
      deliver: 'Accepted submissions and a test file with your edge cases; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Edge cases', lines: ['$ ./lab3', 'serialize  10/10 round trips', 'lca        p is ancestor: ok', 'distance k k = 0: [target]', 'distance k k > h: []', 'validate   INT_MAX node: ok'] },
    },
  ],
  recap: [
    'findPath pushes on the way down and pops when the target is not below.',
    'LCA: the first node that finds p and q on different sides; in a BST, follow the values.',
    'dist(a, b) = depth(a) + depth(b) − 2 × depth(LCA); distance k needs parent links and BFS.',
    'Validate a BST with (lo, hi) bounds, never by checking parents alone.',
    'Inorder gives sorted order: k-th smallest in O(h + k); floor and ceiling in O(h).',
  ],
  practice: [
    { level: 'Warm-up', items: ['LeetCode 257: all root-to-leaf paths.', 'LeetCode 700: search in a BST.'] },
    { level: 'Core', items: ['LeetCode 1740: distance between two nodes.', 'LeetCode 173: BST iterator.'] },
    { level: 'Stretch', items: ['LeetCode 1123: LCA of the deepest leaves.', 'LeetCode 2096: step-by-step directions between two nodes.'] },
  ],
  next: {
    cards: [
      { icon: 'LuScale', k: 'Next week', t: 'Range sums, recovering a BST with two swapped nodes, building a balanced BST, AVL rotations, red-black trees and std::map.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 3 signed off; lab 4 covers delete, k-th smallest and balancing (LeetCode 450, 230, 1382).' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Revise AVL rotations: draw a left rotation and a right rotation.' },
    ],
  },
};
