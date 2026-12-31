// Advanced Data Structures (C++), week 1: Approach and traversals. Sessions 1–2.
module.exports = {
  weekTitle: 'Approach and traversals',
  outcomes: [
    { icon: 'LuGauge', t: 'Read the input limits of a problem and work out which time complexity will pass.' },
    { icon: 'LuListChecks', t: 'Follow a repeatable approach: restate, test examples, brute force, optimise, code, test edge cases.' },
    { icon: 'LuGitFork', t: 'Write recursive and iterative DFS on a binary tree, and explain the stack each one uses.' },
    { icon: 'LuLayers', t: 'Use level-order traversal with a queue, and adapt it for zigzag order (LeetCode 103).' },
    { icon: 'LuEye', t: 'Compute vertical order and the top, bottom, left and right views with horizontal distance and ordered maps.' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'This week', t: 'Approach and traversals', s: 'Limits, a problem-solving routine, DFS, BFS, zigzag and tree views.' },
    { icon: 'LuSigma', k: 'Week 2', t: 'Subtree problems', s: 'Height, balance, diameter, maximum path sum, construction and serialization.' },
    { icon: 'LuSplit', k: 'Weeks 3–4', t: 'Paths, LCA and BSTs', s: 'Lowest common ancestor, BST validation, k-th smallest, balanced trees.' },
    { icon: 'LuClipboardCheck', k: 'Weeks 5–7', t: 'ST1', s: 'ST1 syllabus (L1–15) ends in week 5; the test is in week 7.' },
  ],
  body: [
    // ---------------- Session 1 ----------------
    { type: 'divider', n: 1, icon: 'LuCompass', topics: ['Estimating allowed complexity from input limits', 'A routine for every problem', 'Recursive and iterative DFS', 'Level order and zigzag order'] },
    {
      type: 'table', title: 'Let the input limits pick the complexity',
      lead: 'Judges run about 10⁸ simple operations per second. Read n first, then aim for a complexity that fits.',
      head: ['If n is up to', 'Aim for', 'Typical technique'],
      widths: [0.22, 0.22, 0.56],
      rows: [
        ['10', 'O(n!)', 'Try every permutation'],
        ['20', 'O(2ⁿ)', 'Subsets, bitmask brute force'],
        ['500', 'O(n³)', 'Triple loop, interval DP'],
        ['5,000', 'O(n²)', 'All pairs, 2D DP'],
        ['10⁶', 'O(n log n)', 'Sorting, heaps, binary search, balanced trees'],
        ['10⁸', 'O(n) or O(log n)', 'One pass, two pointers, maths'],
      ],
      note: 'Tree problems usually have n up to 10⁴ or 10⁵ nodes, so one O(n) traversal is the target.',
    },
    {
      type: 'steps', title: 'A routine for every problem', tint: true,
      steps: [
        { head: 'Restate', text: 'Say the problem in your own words: inputs, output, limits.' },
        { head: 'Examples', text: 'Work two examples by hand, including an edge case: empty tree, one node, a skewed chain.' },
        { head: 'Brute force', text: 'State the simplest correct idea and its complexity, even if it is too slow.' },
        { head: 'Optimise', text: 'Find the repeated work and remove it. Check against the limits table.' },
        { head: 'Code and test', text: 'Write clean code, then run the edge cases you listed.' },
      ],
    },
    {
      type: 'cards', title: 'Patterns you will reuse all semester',
      lead: 'Most tree and graph problems are one of these patterns with a small twist.',
      cards: [
        { icon: 'LuGitFork', head: 'DFS with return values', text: 'Compute an answer for each subtree and combine it at the parent.' },
        { icon: 'LuLayers', head: 'BFS by level', text: 'Process q.size() nodes per round when the answer depends on depth.', tone: 'sky' },
        { icon: 'LuMap', head: 'Key → node map', text: 'Group nodes by column, level or value with map or unordered_map.', tone: 'good' },
        { icon: 'LuArrowUp', head: 'Parent links', text: 'Store each node’s parent to walk upward, as in “nodes at distance k”.', tone: 'warn' },
      ],
    },
    {
      type: 'code', title: 'The node, and recursion as the default tool', lang: 'cpp', file: 'tree.h',
      code: `struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

int countNodes(TreeNode* root) {
    if (!root) return 0;                    // base case
    return 1 + countNodes(root->left)
             + countNodes(root->right);     // trust the calls
}`,
      points: ['Every tree problem starts from this struct, as on LeetCode.', 'Handle nullptr first; most bugs live there.', 'Assume the recursive calls return correct answers for the subtrees, then combine them.', 'Recursion depth equals tree height: up to n for a skewed tree.'],
    },
    {
      type: 'diagram', title: 'Three depth-first orders on one tree',
      visual: { kind: 'tree', nodes: [1, 2, 3, 4, 5, 6, 7], hot: [0], caption: 'Root shown in colour' },
      side: { head: 'Orders', items: ['**Preorder** (root, left, right): 1 2 4 5 3 6 7', '**Inorder** (left, root, right): 4 2 5 1 6 3 7', '**Postorder** (left, right, root): 4 5 2 6 7 3 1', 'Inorder of a BST is sorted; postorder suits “compute from children”.'] },
    },
    {
      type: 'code', title: 'Recursive and iterative preorder', lang: 'cpp', file: 'preorder.cpp',
      code: `void preorder(TreeNode* root, vector<int>& out) {
    if (!root) return;
    out.push_back(root->val);
    preorder(root->left, out);
    preorder(root->right, out);
}

vector<int> preorderIter(TreeNode* root) {
    vector<int> out;
    stack<TreeNode*> st;
    if (root) st.push(root);
    while (!st.empty()) {
        TreeNode* n = st.top(); st.pop();
        out.push_back(n->val);
        if (n->right) st.push(n->right);  // right first
        if (n->left)  st.push(n->left);   // so left pops first
    }
    return out;
}`,
      points: ['Both are O(n) time.', 'The iterative version makes the call stack explicit.', 'Push right before left so left is processed first.'],
    },
    {
      type: 'compare', title: 'Recursive or iterative DFS?', vs: true,
      cols: [
        { head: 'Recursive', icon: 'LuRepeat', tone: 'acc', items: ['Short and close to the definition', 'Uses the program’s call stack', 'Can overflow on a 10⁵-node skewed tree', 'Best for interviews and most problems'] },
        { head: 'Iterative', icon: 'LuLayers', tone: 'sky', items: ['Explicit stack on the heap', 'No stack-overflow risk', 'Inorder and postorder need more care', 'Use when depth may be very large'] },
      ],
      verdict: 'Default to recursion; switch to an explicit stack when the tree can be a long chain.',
    },
    {
      type: 'diagram', title: 'Level order: visit the tree row by row',
      visual: { kind: 'tree', nodes: [1, 2, 3, 4, 5, 6, 7], soft: [1, 2], hot: [0], labels: { 0: 'level 0', 1: 'level 1', 2: 'level 1' } },
      side: { head: 'How it works', items: ['Put the root in a queue.', 'Each round, read q.size() nodes: that is one level.', 'Push their children for the next round.', 'Output: [1] [2 3] [4 5 6 7].'] },
    },
    {
      type: 'code', title: 'Zigzag level order (LeetCode 103)', lang: 'cpp', file: 'zigzag.cpp',
      code: `vector<vector<int>> zigzagLevelOrder(TreeNode* root) {
    vector<vector<int>> res;
    if (!root) return res;
    queue<TreeNode*> q;
    q.push(root);
    bool leftToRight = true;
    while (!q.empty()) {
        int sz = q.size();
        vector<int> level(sz);
        for (int i = 0; i < sz; i++) {
            TreeNode* node = q.front(); q.pop();
            int pos = leftToRight ? i : sz - 1 - i;
            level[pos] = node->val;
            if (node->left)  q.push(node->left);
            if (node->right) q.push(node->right);
        }
        res.push_back(level);
        leftToRight = !leftToRight;
    }
    return res;
}`,
      points: ['Plain level order, with each value written to a mirrored position on odd levels.', 'No reversing and no second structure: still O(n).', 'For the tree above: [1] [3 2] [4 5 6 7].'],
    },
    {
      type: 'mistakes', title: 'Traversal mistakes to avoid',
      items: [
        { bad: 'Reading `q.size()` inside the for-loop condition, so the level grows as children are pushed.', fix: 'Store `int sz = q.size();` before the loop.' },
        { bad: 'Forgetting the empty-tree case and dereferencing nullptr.', fix: 'Return early when `root == nullptr`.' },
        { bad: 'Pushing left before right in iterative preorder.', fix: 'A stack is last in, first out: push right first.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'n ≤ 2 × 10⁵. Which complexity is safe?', options: ['O(n²)', 'O(n log n)', 'O(2ⁿ)', 'O(n³)'], answer: 1, why: 'n log n is about 3.5 × 10⁶ operations; n² would be 4 × 10¹⁰.' },
      { q: 'Inorder traversal of the tree [1,2,3,4,5,6,7] is:', options: ['1 2 4 5 3 6 7', '4 2 5 1 6 3 7', '4 5 2 6 7 3 1', '1 2 3 4 5 6 7'], answer: 1, why: 'Left subtree (4 2 5), then root 1, then right subtree (6 3 7).' },
    ] },

    // ---------------- Session 2 ----------------
    { type: 'divider', n: 2, icon: 'LuEye', topics: ['Horizontal distance', 'Vertical order traversal', 'Top, bottom, left and right views', 'Lab 1: traversals and views'] },
    {
      type: 'diagram', title: 'Horizontal distance gives every node a column',
      lead: 'Root is at 0. Going left subtracts 1; going right adds 1.',
      visual: { kind: 'tree', nodes: [1, 2, 3, 4, 5, null, 6], hot: [0, 4], labels: { 0: 'hd 0', 1: 'hd −1', 2: 'hd +1', 3: 'hd −2', 4: 'hd 0', 6: 'hd +2' } },
      side: { head: 'Columns', items: ['hd −2: 4', 'hd −1: 2', 'hd 0: 1, 5 (same column)', 'hd +1: 3', 'hd +2: 6'] },
    },
    {
      type: 'code', title: 'Vertical order with BFS and an ordered map', lang: 'cpp', file: 'vertical.cpp',
      code: `vector<vector<int>> verticalOrder(TreeNode* root) {
    map<int, vector<int>> cols;           // hd -> values
    queue<pair<TreeNode*, int>> q;
    if (root) q.push({root, 0});
    while (!q.empty()) {
        auto [node, hd] = q.front(); q.pop();
        cols[hd].push_back(node->val);
        if (node->left)  q.push({node->left,  hd - 1});
        if (node->right) q.push({node->right, hd + 1});
    }
    vector<vector<int>> res;
    for (auto& [hd, vals] : cols) res.push_back(vals);
    return res;
}`,
      points: ['`std::map` keeps keys sorted, so columns come out left to right.', 'BFS gives top-to-bottom order inside each column.', 'O(n log n) because of the map; an offset array makes it O(n).'],
    },
    {
      type: 'diagram', title: 'Top view and bottom view',
      visual: { kind: 'split', titles: ['Top view: first node per column', 'Bottom view: last node per column'], items: [
        { kind: 'tree', nodes: [1, 2, 3, 4, 5, null, 6], hot: [0, 1, 2, 3, 6] },
        { kind: 'tree', nodes: [1, 2, 3, 4, 5, null, 6], hot: [1, 2, 3, 4, 6] },
      ] },
      caption: 'Top view: 4 2 1 3 6. Bottom view: 4 2 5 3 6. Node 5 hides node 1 from below.',
    },
    {
      type: 'table', title: 'Four views, one pattern',
      lead: 'Each view is a traversal plus a rule for which node to keep per key.',
      head: ['View', 'Key', 'Keep', 'Answer for our tree'],
      widths: [0.16, 0.26, 0.34, 0.24],
      rows: [
        ['Top', 'Horizontal distance', 'First node seen in BFS', '4 2 1 3 6'],
        ['Bottom', 'Horizontal distance', 'Last node seen in BFS (overwrite)', '4 2 5 3 6'],
        ['Left', 'Level', 'First node of each level', '1 2 4'],
        ['Right', 'Level', 'Last node of each level', '1 3 6'],
      ],
    },
    {
      type: 'code', title: 'Right side view (LeetCode 199)', lang: 'cpp', file: 'right_view.cpp',
      code: `vector<int> rightSideView(TreeNode* root) {
    vector<int> res;
    queue<TreeNode*> q;
    if (root) q.push(root);
    while (!q.empty()) {
        int sz = q.size();
        for (int i = 0; i < sz; i++) {
            TreeNode* node = q.front(); q.pop();
            if (i == sz - 1) res.push_back(node->val);
            if (node->left)  q.push(node->left);
            if (node->right) q.push(node->right);
        }
    }
    return res;
}`,
      points: ['The last node of each level is the one visible from the right.', 'Change `i == sz - 1` to `i == 0` for the left view.', 'DFS version: visit right child first and record the first node at each new depth.'],
    },
    {
      type: 'mistakes', title: 'View and vertical-order mistakes',
      items: [
        { bad: 'Using unordered_map for columns, then wondering why output order is random.', fix: 'Use `map`, or track min and max hd and an offset array.' },
        { bad: 'Using DFS for top view and keeping the first node seen.', fix: 'DFS can reach a deep node first. Use BFS, or store depth and keep the shallowest.' },
        { bad: 'Ignoring the tie rule in LeetCode 987.', fix: 'There, nodes in the same row and column are sorted by value.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which traversal makes top view easy to compute?', options: ['Inorder DFS', 'Postorder DFS', 'Level order BFS', 'Reverse inorder'], answer: 2, why: 'BFS reaches nodes in order of depth, so the first node per column is the topmost.' },
      { q: 'In tree [1,2,3,4,5,null,6], which nodes share hd 0?', options: ['1 and 5', '2 and 3', '4 and 6', '1 and 3'], answer: 0, why: 'Node 5 is left of 2 then right: −1 + 1 = 0, the same column as the root.' },
    ] },
    {
      type: 'lab', title: 'Lab 1: traversals and views', ref: 'Lab 1 · T3', time: '2 hours',
      goal: 'Implement every traversal and view from this week and pass the LeetCode tests.',
      steps: [
        'Write recursive and iterative preorder, inorder and postorder; print all three for a sample tree.',
        'Solve zigzag level order (LeetCode 103).',
        'Solve right side view (LeetCode 199), then adapt it for the left view.',
        'Write top and bottom view with BFS and a map; test on a skewed tree and an empty tree.',
      ],
      deliver: 'Accepted submissions for 103 and 199, and a file with the view functions and test output.',
      visual: { kind: 'terminal', title: 'Test run', lines: ['$ g++ -std=c++17 views.cpp -o views', '$ ./views', 'pre : 1 2 4 5 3 6', 'in  : 4 2 5 1 3 6', 'top : 4 2 1 3 6', 'bot : 4 2 5 3 6', 'left: 1 2 4', 'right: 1 3 6'] },
    },
  ],
  recap: [
    'Read n first: 10⁵ nodes means one O(n) or O(n log n) pass.',
    'Use the same routine every time: restate, examples, brute force, optimise, code, test.',
    'DFS gives preorder, inorder and postorder; recursion uses the call stack, iteration an explicit one.',
    'BFS with a stored level size handles level order, zigzag, and left and right views.',
    'Horizontal distance plus an ordered map gives vertical order, top view and bottom view.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Write all three DFS orders by hand for two trees of your choice.', 'LeetCode 102: binary tree level order traversal.'] },
    { level: 'Core', items: ['LeetCode 103 and 199 without looking at the slides.', 'Iterative inorder with one stack.'] },
    { level: 'Stretch', items: ['LeetCode 987: vertical order with ties sorted by value.', 'Iterative postorder with one stack.'] },
  ],
  next: {
    cards: [
      { icon: 'LuSigma', k: 'Next week', t: 'Problems that need several values from one traversal: height, balance, diameter, maximum path sum; building and serializing trees.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 1 (traversals and views) signed off in your next lab.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Revise postorder: next week’s problems compute an answer from the children upward.' },
    ],
  },
};
