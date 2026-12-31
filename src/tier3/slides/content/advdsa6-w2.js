// Advanced Data Structures (C++), week 2: Subtree problems. Sessions 3–4.
module.exports = {
  weekTitle: 'Subtree problems',
  outcomes: [
    { icon: 'LuArrowUp', t: 'Solve “compute from the children” problems with one postorder traversal that returns what the parent needs.' },
    { icon: 'LuScale', t: 'Check height balance and find the diameter in a single O(n) pass (LeetCode 110, 543).' },
    { icon: 'LuSigma', t: 'Find the maximum path sum in a tree with negative values (LeetCode 124).' },
    { icon: 'LuHammer', t: 'Rebuild a tree from preorder and inorder (or postorder and inorder) and explain why one order is not enough.' },
    { icon: 'LuFileJson', t: 'Serialize a tree to a string and rebuild it exactly (LeetCode 297).' },
  ],
  roadmap: [
    { icon: 'LuCompass', k: 'Week 1', t: 'Approach and traversals', s: 'Limits, DFS, BFS, zigzag and tree views.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Subtree problems', s: 'Height, balance, diameter, path sums, construction and serialization.' },
    { icon: 'LuSplit', k: 'Week 3', t: 'Paths, LCA and BSTs', s: 'Lowest common ancestor, distance k, BST validation and k-th smallest.' },
    { icon: 'LuClipboardCheck', k: 'Weeks 5–7', t: 'ST1', s: 'ST1 syllabus ends in week 5; the test is in week 7.' },
  ],
  body: [
    // ---------------- Session 3 ----------------
    { type: 'divider', n: 3, icon: 'LuArrowUp', topics: ['Returning several values from one traversal', 'Height and balance check', 'Diameter', 'Maximum path sum; symmetric and identical trees'] },
    {
      type: 'diagram', title: 'Ask the children, then combine',
      lead: 'Postorder: solve both subtrees first, then compute the answer at the node from their results.',
      visual: { kind: 'tree', nodes: [1, 2, 3, 4, 5, null, 6, 7], hot: [0], labels: { 0: 'h 4', 1: 'h 3', 2: 'h 2', 3: 'h 2', 4: 'h 1', 6: 'h 1', 7: 'h 1' } },
      side: { head: 'Height, bottom up', items: ['A null child has height 0.', 'height(node) = 1 + max(height(left), height(right)).', 'Leaves get 1; the root gets 4 here.', 'Each node is visited once: O(n).'] },
    },
    {
      type: 'keyidea', title: 'The pattern behind most tree problems', icon: 'LuLightbulb',
      statement: 'Return what the parent needs. Record, in a variable outside the recursion, what the problem asks for.',
      sub: 'Diameter returns a height but records the longest path. Maximum path sum returns a one-sided gain but records the best two-sided path.',
    },
    {
      type: 'code', title: 'Balanced tree check in one pass (LeetCode 110)', lang: 'cpp', file: 'balanced.cpp',
      code: `// Returns the height, or -1 if the subtree is unbalanced.
int check(TreeNode* node) {
    if (!node) return 0;
    int lh = check(node->left);
    if (lh == -1) return -1;
    int rh = check(node->right);
    if (rh == -1) return -1;
    if (abs(lh - rh) > 1) return -1;
    return 1 + max(lh, rh);
}

bool isBalanced(TreeNode* root) {
    return check(root) != -1;
}`,
      points: ['Balanced: at every node, the subtree heights differ by at most 1.', 'Calling height() separately at every node is O(n²) on a chain.', 'Using −1 as a signal returns height and validity together: O(n).'],
    },
    {
      type: 'diagram', title: 'The diameter need not pass through the root',
      visual: { kind: 'tree', nodes: [1, 2, null, 4, 5, null, null, 6, null, null, 7], hot: [7, 3, 1, 4, 10], hotEdges: [[3, 7], [1, 3], [1, 4], [4, 10]] },
      side: { head: 'Longest path: 6 → 4 → 2 → 5 → 7', items: ['Diameter = number of edges on the longest path between any two nodes.', 'Here it is 4 edges and bends at node 2.', 'The longest path through the root is only 3 edges.', 'At each node, the path through it is height(left) + height(right).'] },
    },
    {
      type: 'code', title: 'Diameter of a binary tree (LeetCode 543)', lang: 'cpp', file: 'diameter.cpp',
      code: `int best = 0;

int height(TreeNode* node) {
    if (!node) return 0;
    int lh = height(node->left);
    int rh = height(node->right);
    best = max(best, lh + rh);    // path bending here
    return 1 + max(lh, rh);       // what the parent needs
}

int diameterOfBinaryTree(TreeNode* root) {
    best = 0;
    height(root);
    return best;
}`,
      points: ['The return value and the recorded answer are different things.', 'lh + rh counts edges on the path bending at this node.', 'Reset `best` for each test case, or pass it by reference.'],
    },
    {
      type: 'diagram', title: 'Maximum path sum with negative values',
      visual: { kind: 'tree', nodes: [-10, 9, 20, null, null, 15, 7], hot: [2, 5, 6], hotEdges: [[2, 5], [2, 6]] },
      side: { head: 'Best path: 15 → 20 → 7 = 42', items: ['A path can start and end anywhere, but cannot fork.', 'Including the root (−10) only makes it worse.', 'A child whose best gain is negative is better left out: take max(0, gain).'] },
    },
    {
      type: 'code', title: 'Maximum path sum (LeetCode 124)', lang: 'cpp', file: 'max_path.cpp',
      code: `int best = INT_MIN;

int gain(TreeNode* node) {
    if (!node) return 0;
    int l = max(0, gain(node->left));   // drop negatives
    int r = max(0, gain(node->right));
    best = max(best, node->val + l + r); // bends here
    return node->val + max(l, r);       // one side up
}

int maxPathSum(TreeNode* root) {
    best = INT_MIN;
    gain(root);
    return best;
}`,
      points: ['Same shape as diameter: return a one-sided value, record a two-sided one.', 'Start `best` at INT_MIN: a tree of only negative values has a negative answer.', 'O(n) time, O(h) stack.'],
    },
    {
      type: 'code', title: 'Symmetric and identical trees', lang: 'cpp', codeW: 7.2, file: 'mirror.cpp',
      code: `// LeetCode 100
bool same(TreeNode* a, TreeNode* b) {
    if (!a || !b) return a == b;
    return a->val == b->val
        && same(a->left, b->left)
        && same(a->right, b->right);
}

bool mirror(TreeNode* a, TreeNode* b) {
    if (!a || !b) return a == b;
    return a->val == b->val
        && mirror(a->left, b->right)   // outer pair
        && mirror(a->right, b->left);  // inner pair
}

// LeetCode 101
bool isSymmetric(TreeNode* root) {
    return !root || mirror(root->left, root->right);
}`,
      points: ['Two trees walked together, node by node.', '`a == b` when one is null is true only if both are null.', 'Symmetric means the left subtree mirrors the right one.'],
    },
    {
      type: 'table', title: 'One pattern, five problems',
      head: ['Problem', 'Returned to the parent', 'Recorded answer'],
      widths: [0.28, 0.36, 0.36],
      rows: [
        ['Height', 'Height of the subtree', 'The root’s return value'],
        ['Balanced (110)', 'Height, or −1 if unbalanced', 'Whether the root returned −1'],
        ['Diameter (543)', 'Height', 'Largest lh + rh seen'],
        ['Max path sum (124)', 'Best one-sided gain', 'Largest val + l + r seen'],
        ['Count good nodes (1448)', 'Count in the subtree', 'The root’s return value'],
      ],
    },
    {
      type: 'mistakes', title: 'Subtree mistakes',
      items: [
        { bad: 'Computing height() again at every node for the balance check.', fix: 'That is O(n²). Return height and validity together in one pass.' },
        { bad: 'Returning the two-sided path to the parent in max path sum.', fix: 'A path cannot fork: return only node + max(l, r).' },
        { bad: 'Starting best at 0 in max path sum.', fix: 'All-negative trees need INT_MIN, or the answer 0 is wrong.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What does height() return to the parent in the diameter solution?', options: ['The diameter so far', 'The height of the subtree', 'The number of leaves', 'lh + rh'], answer: 1, why: 'The parent needs the height; the diameter is recorded separately.' },
      { q: 'Tree [-3]. What is the maximum path sum?', options: ['0', '−3', '3', 'INT_MIN'], answer: 1, why: 'A path must contain at least one node, so the answer is −3.' },
    ] },

    // ---------------- Session 4 ----------------
    { type: 'divider', n: 4, icon: 'LuHammer', topics: ['Preorder + inorder → tree', 'Postorder + inorder → tree', 'Why one traversal is not enough', 'Serialization and deserialization'] },
    {
      type: 'diagram', title: 'Why one traversal is not enough',
      visual: { kind: 'split', titles: ['2 is a left child', '2 is a right child'], items: [
        { kind: 'tree', nodes: [1, 2, null], hot: [0] },
        { kind: 'tree', nodes: [1, null, 2], hot: [0] },
      ] },
      caption: 'Both trees have preorder 1 2. Inorder tells them apart: 2 1 for the left tree, 1 2 for the right.',
    },
    {
      type: 'diagram', title: 'Preorder finds the root; inorder splits the rest',
      visual: { kind: 'array', rows: [
        { label: 'preorder', values: [3, 9, 20, 15, 7], hot: [0], pointers: [{ i: 0, t: 'root' }] },
        { label: 'inorder', values: [9, 3, 15, 20, 7], hot: [1], window: [2, 4], pointers: [{ i: 1, t: 'root' }] },
      ], caption: 'Left of 3 in inorder: [9]. Right of 3: [15, 20, 7].' },
      side: { head: 'Recursive step', items: ['The first preorder value is the root.', 'Find it in inorder: everything left of it is the left subtree.', 'The size of the left part tells you where the right part starts in preorder.', 'Recurse on both halves.'] },
    },
    {
      type: 'diagram', title: 'The rebuilt tree',
      visual: { kind: 'tree', nodes: [3, 9, 20, null, null, 15, 7], hot: [0, 2] },
      side: { head: 'Check it', items: ['3 came from preorder[0]; 20 is the root of [15, 20, 7].', 'Preorder of this tree: 3 9 20 15 7, which matches.', 'Inorder of this tree: 9 3 15 20 7, which matches.', 'Values must be unique, or the inorder position is ambiguous.'] },
    },
    {
      type: 'code', title: 'Build from preorder and inorder (LeetCode 105)', lang: 'cpp', file: 'build.cpp',
      code: `unordered_map<int, int> pos;   // value -> index in inorder
int pre_i = 0;

TreeNode* build(vector<int>& pre, int lo, int hi) {
    if (lo > hi) return nullptr;
    int v = pre[pre_i++];
    TreeNode* node = new TreeNode(v);
    int mid = pos[v];
    node->left  = build(pre, lo, mid - 1);
    node->right = build(pre, mid + 1, hi);
    return node;
}

TreeNode* buildTree(vector<int>& pre, vector<int>& in) {
    for (int i = 0; i < (int)in.size(); i++) pos[in[i]] = i;
    pre_i = 0;
    return build(pre, 0, (int)in.size() - 1);
}`,
      points: ['The hash map makes each root lookup O(1): O(n) overall.', 'Searching inorder linearly each time would be O(n²).', 'Left is built before right because preorder lists left first.'],
    },
    {
      type: 'table', title: 'Which pairs of traversals rebuild a tree?',
      head: ['Pair', 'Unique tree?', 'How'],
      widths: [0.28, 0.2, 0.52],
      rows: [
        ['Preorder + inorder', 'Yes', 'Root from the front of preorder (LeetCode 105)'],
        ['Postorder + inorder', 'Yes', 'Root from the back of postorder; build right first (106)'],
        ['Level order + inorder', 'Yes', 'Root from level order; slower to split'],
        ['Preorder + postorder', 'Only if full', 'Every node has 0 or 2 children (889)'],
        ['Any one traversal', 'No', 'Unless null markers are included'],
      ],
    },
    {
      type: 'diagram', title: 'Serialization: write the nulls down',
      visual: { kind: 'tree', nodes: [1, 2, 3, null, null, 4, 5], hot: [0, 1, 2, 5, 6] },
      side: { head: 'Preorder with # for null', items: ['`1,2,#,#,3,4,#,#,5,#,#`', 'Each # marks a missing child, so the shape is recorded.', 'Leaf 2 is written as 2,#,#.', 'With null markers, preorder alone rebuilds the tree exactly.'] },
    },
    {
      type: 'code', title: 'Serialize and deserialize (LeetCode 297)', lang: 'cpp', file: 'codec.cpp',
      code: `string serialize(TreeNode* root) {
    if (!root) return "#";
    return to_string(root->val)
         + "," + serialize(root->left)
         + "," + serialize(root->right);
}

TreeNode* parse(istringstream& in) {
    string tok;
    getline(in, tok, ',');
    if (tok == "#") return nullptr;
    TreeNode* node = new TreeNode(stoi(tok));
    node->left  = parse(in);
    node->right = parse(in);
    return node;
}

TreeNode* deserialize(string data) {
    istringstream in(data);
    return parse(in);
}`,
      points: ['Serialize and parse visit nodes in the same preorder.', 'Each token is read exactly once: O(n).', 'Negative values work because stoi handles the minus sign.'],
    },
    { type: 'quiz', questions: [
      { q: 'Preorder 1 2 4 3, inorder 4 2 1 3. What is the left child of 1?', options: ['4', '2', '3', 'None'], answer: 1, why: 'Root 1 splits inorder into [4, 2] and [3]; the next preorder value, 2, roots the left part.' },
      { q: 'Why does LeetCode 297 need null markers in a preorder string?', options: ['To save space', 'Without them different trees give the same string', 'To sort the values', 'stoi needs them'], answer: 1, why: 'Null markers record the shape, which plain preorder loses.' },
    ] },
    {
      type: 'lab', title: 'Lab 2: one-pass subtree problems', ref: 'Lab 2 · T6', time: '2 hours',
      goal: 'Each solution must visit every node once: no repeated height calls.',
      steps: [
        'Write height and the balanced check (LeetCode 110) as one function.',
        'Solve diameter (LeetCode 543) and test it on a tree whose diameter avoids the root.',
        'Solve maximum path sum (LeetCode 124), including an all-negative tree.',
        'Count the recursive calls in each solution and show the count equals n.',
      ],
      deliver: 'Accepted submissions for 110, 543 and 124, and a call-count table.',
      visual: { kind: 'terminal', title: 'Call counts', lines: ['$ ./lab2', 'n = 15', 'balanced : calls = 15', 'diameter : calls = 15', 'max path : calls = 15', 'naive bal: calls = 49'] },
    },
  ],
  recap: [
    'Most subtree problems are one postorder pass: ask the children, then combine.',
    'Return what the parent needs; record the answer the problem asks for in a separate variable.',
    'Balance: return −1 for unbalanced. Diameter: record lh + rh. Max path sum: drop negative gains.',
    'Preorder or postorder plus inorder rebuilds a unique tree; a hash map keeps it O(n).',
    'Preorder with null markers serializes a tree completely.',
  ],
  practice: [
    { level: 'Warm-up', items: ['LeetCode 104 (maximum depth) and 100 (same tree).', 'Rebuild a tree by hand from preorder and inorder.'] },
    { level: 'Core', items: ['LeetCode 106: build from postorder and inorder.', 'LeetCode 1448: count good nodes.'] },
    { level: 'Stretch', items: ['LeetCode 687: longest univalue path.', 'Serialize using level order instead of preorder.'] },
  ],
  next: {
    cards: [
      { icon: 'LuSplit', k: 'Next week', t: 'Root-to-node paths, lowest common ancestor, distance between nodes, nodes at distance k, and first BST problems.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 2 signed off; lab 3 covers serialization, LCA and distance k (LeetCode 297, 863).' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Revise the BST property: left < node < right for every node.' },
    ],
  },
};
