// Tier 1 · Advanced DSA (6th sem), week 6: Trees, advanced. Lectures 21–24.
module.exports = {
  weekTitle: 'Trees, advanced',
  outcomes: [
    { icon: 'LuGitMerge', t: 'Find the lowest common ancestor in a binary tree and in a BST.' },
    { icon: 'LuColumns3', t: 'Print vertical order and boundary traversal using coordinates and BFS.' },
    { icon: 'LuFileCode', t: 'Serialise a tree to a string and rebuild it exactly.' },
    { icon: 'LuHammer', t: 'Build a tree from preorder and inorder traversals in O(n).' },
    { icon: 'LuSigma', t: 'Solve tree DP problems by returning more than one value from each subtree.' },
  ],
  roadmap: [
    { icon: 'LuLayers', k: 'Week 5', t: 'Stacks, queues and lists', s: 'Monotonic stack and deque, LRU, Contest 4.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Trees, advanced', s: 'LCA, views, serialisation, tree DP.' },
    { icon: 'LuTriangle', k: 'Week 7', t: 'Heaps and greedy', s: 'Top-k, two heaps, merge k lists, greedy proofs.' },
    { icon: 'LuTrophy', k: 'Weeks 8–16', t: 'Graphs to mock drives', s: 'Graphs, DP, strings, interviews.' },
  ],
  body: [
    // ---------------- Lecture 21 ----------------
    { type: 'divider', n: 21, icon: 'LuGitMerge', topics: ['What LCA means', 'LCA in a binary tree', 'LCA in a BST', 'Distance between two nodes'] },
    {
      type: 'diagram', title: 'Lowest common ancestor: the deepest shared parent',
      visual: { kind: 'tree', nodes: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], hot: [1], soft: [4, 10], caption: 'LCA(5, 4) = 5: a node can be its own ancestor. LCA(5, 1) = 3.' },
      side: { head: 'Definition', items: ['The deepest node that has both p and q below it (or is one of them).', 'LCA(6, 4) = 5; LCA(7, 8) = 3.', 'Used for distances, family trees, version control merges.', 'All values here are unique.'] },
    },
    {
      type: 'code', title: 'LCA in any binary tree', lang: 'cpp', file: 'lca.cpp',
      code: `TreeNode* lca(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root || root == p || root == q) return root;
    TreeNode* left  = lca(root->left,  p, q);
    TreeNode* right = lca(root->right, p, q);
    if (left && right) return root;     // found on both sides
    return left ? left : right;         // one side, or none
}`,
      codeW: 8.4,
      points: ['Each call returns p, q, the LCA, or null.', 'Found on both sides: this node is the LCA.', 'O(n) time, O(h) stack.', 'Assumes both p and q are in the tree.'],
    },
    {
      type: 'code', title: 'LCA in a BST: use the ordering', lang: 'cpp', file: 'lca_bst.cpp',
      code: `TreeNode* lcaBST(TreeNode* root, int p, int q) {
    while (root) {
        if (p < root->val && q < root->val) root = root->left;
        else if (p > root->val && q > root->val) root = root->right;
        else return root;               // they split here
    }
    return nullptr;
}`,
      codeW: 8.4,
      points: ['Both smaller: go left. Both larger: go right.', 'Otherwise this node separates them.', 'O(h) time, O(1) space.', 'h = log n only if the BST is balanced.'],
    },
    {
      type: 'keyidea', icon: 'LuRuler', title: 'Distance between two nodes uses the LCA',
      statement: 'dist(p, q) = depth(p) + depth(q) − 2 × depth(LCA). In the tree above, dist(6, 4) = 2 + 3 − 2 × 1 = 3.',
      sub: 'For many queries on a fixed tree, binary lifting answers each LCA in O(log n) after O(n log n) setup.',
    },
    {
      type: 'quiz', questions: [
        { q: 'In the tree [3, 5, 1, 6, 2, 0, 8, _, _, 7, 4], what is LCA(7, 8)?', options: ['2', '5', '1', '3'], answer: 3, why: '7 is under 5 and 8 is under 1, so they split at the root 3.' },
        { q: 'BST LCA when p < root and q > root:', options: ['Go left', 'Go right', 'Return root', 'Return null'], answer: 2, why: 'p and q are on opposite sides, so root is the LCA.' },
      ],
    },
    // ---------------- Lecture 22 ----------------
    { type: 'divider', n: 22, icon: 'LuColumns3', topics: ['Vertical order', 'Boundary traversal', 'Serialise and deserialise', 'Build from preorder and inorder'] },
    {
      type: 'diagram', title: 'Vertical order: give every node a column',
      visual: { kind: 'tree', nodes: [3, 9, 20, null, null, 15, 7], labels: ['col 0', 'col −1', 'col 1', '', '', 'col 0', 'col 2'], hot: [0, 5] },
      side: { head: 'Columns, left to right', items: ['Root is column 0; left child −1, right child +1.', 'BFS keeps top-to-bottom order in each column.', 'Result: [[9], [3, 15], [20], [7]].', 'Top view: first in each column. Bottom view: last.'] },
    },
    {
      type: 'code', title: 'Vertical order with BFS', lang: 'cpp', file: 'vertical.cpp',
      code: `vector<vector<int>> verticalOrder(TreeNode* root) {
    map<int, vector<int>> cols;              // column -> values
    queue<pair<TreeNode*, int>> q;
    if (root) q.push({root, 0});
    while (!q.empty()) {
        auto [node, c] = q.front(); q.pop();
        cols[c].push_back(node->val);
        if (node->left)  q.push({node->left,  c - 1});
        if (node->right) q.push({node->right, c + 1});
    }
    vector<vector<int>> out;
    for (auto& [c, v] : cols) out.push_back(v);
    return out;                              // [[9],[3,15],[20],[7]]
}`,
      codeW: 8.4,
      points: ['std::map keeps columns sorted.', 'BFS gives top-to-bottom order.', 'Ties in one row: some versions sort by value.', 'O(n log n) because of the map.'],
    },
    {
      type: 'steps', title: 'Boundary traversal, anticlockwise',
      steps: [
        { icon: 'LuCircleDot', head: 'Root', text: 'Add the root (if it is not a leaf).' },
        { icon: 'LuArrowDownLeft', head: 'Left edge', text: 'Go down the left side, skipping leaves.' },
        { icon: 'LuLeaf', head: 'Leaves', text: 'All leaves, left to right, by DFS.' },
        { icon: 'LuArrowUpRight', head: 'Right edge', text: 'Right side bottom-up, skipping leaves.' },
      ],
    },
    {
      type: 'code', title: 'Serialise and deserialise (preorder with markers)', lang: 'cpp', file: 'codec.cpp',
      code: `void ser(TreeNode* n, string& out) {
    if (!n) { out += "#,"; return; }
    out += to_string(n->val) + ",";
    ser(n->left, out); ser(n->right, out);
}
TreeNode* des(stringstream& ss) {
    string tok; getline(ss, tok, ',');
    if (tok == "#") return nullptr;
    TreeNode* n = new TreeNode(stoi(tok));
    n->left = des(ss); n->right = des(ss);
    return n;
}
// [3,9,20,_,_,15,7] -> "3,9,#,#,20,15,#,#,7,#,#,"`,
      codeW: 8.4,
      points: ['Null markers make preorder alone enough.', 'Read tokens back in the same order.', 'O(n) both ways.', 'BFS (level order) works too; LeetCode uses it.'],
    },
    {
      type: 'diagram', title: 'Build from preorder and inorder',
      visual: { kind: 'boxes', nodes: [
        { id: 'p', x: 0, y: 4, w: 100, h: 24, t: 'preorder  [3 | 9 | 20, 15, 7]', s: 'first element is the root', tone: 'dark' },
        { id: 'i', x: 0, y: 38, w: 100, h: 24, t: 'inorder  [9 | 3 | 15, 20, 7]', s: 'root splits left and right subtrees' },
        { id: 'l', x: 0, y: 74, w: 44, h: 22, t: 'left: pre [9], in [9]', s: 'leaf 9', tone: 'soft' },
        { id: 'r', x: 56, y: 74, w: 44, h: 22, t: 'right: pre [20,15,7], in [15,20,7]', s: 'recurse', tone: 'acc' },
      ], edges: [{ a: 'p', b: 'i', t: 'find 3' }, { a: 'i', b: 'l' }, { a: 'i', b: 'r' }] },
      side: { head: 'The recursion', items: ['Root = next preorder value.', 'Its index in inorder gives the left size.', 'A hash map of inorder positions makes it O(n).', 'Needs unique values.'] },
    },
    {
      type: 'code', title: 'Build tree in O(n)', lang: 'cpp', file: 'build.cpp',
      code: `unordered_map<int, int> at;      // value -> inorder index
int pi = 0;                     // next preorder position

TreeNode* build(vector<int>& pre, int lo, int hi) {
    if (lo > hi) return nullptr;
    TreeNode* root = new TreeNode(pre[pi++]);
    int mid = at[root->val];
    root->left  = build(pre, lo, mid - 1);
    root->right = build(pre, mid + 1, hi);
    return root;
}
// fill at[] from inorder, then build(pre, 0, n - 1)`,
      points: ['Build left before right: preorder order.', 'lo..hi is the inorder range.', 'Postorder + inorder: take roots from the end, build right first.', 'Preorder + postorder alone is not unique.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'Preorder [1, 2, 3], inorder [2, 1, 3]. The root’s left child is:', options: ['1', '2', '3', 'none'], answer: 1, why: 'Root 1; in inorder, 2 is left of 1.' },
        { q: 'Why does serialisation write “#” for null children?', options: ['To save space', 'So the shape can be rebuilt from one traversal', 'It sorts the values', 'It is required by C++'], answer: 1, why: 'Without markers, many trees share the same preorder.' },
      ],
    },
    // ---------------- Lecture 23 ----------------
    { type: 'divider', n: 23, icon: 'LuSigma', topics: ['Return more than one value', 'Maximum path sum', 'House robber III', 'A tree DP template'] },
    {
      type: 'keyidea', icon: 'LuSigma', title: 'Tree DP: each subtree reports a small summary',
      statement: 'Solve the children first (postorder), and return what the parent needs. Update a global answer with what only this node can see.',
      sub: 'The trick is choosing the summary: a gain, a pair of choices, a height, or a count.',
    },
    {
      type: 'diagram', title: 'Maximum path sum: [−10, 9, 20, _, _, 15, 7]',
      visual: { kind: 'tree', nodes: [-10, 9, 20, null, null, 15, 7], hot: [2, 5, 6], soft: [0], caption: 'Best path 15 → 20 → 7 = 42. It does not need the root.' },
      side: { head: 'Two different numbers', items: ['Return up: node + max(left gain, right gain), at least 0 from each.', 'Answer here: node + left gain + right gain.', 'At 20: returns 35, updates answer to 42.', 'At −10: 9 + (−10) + 35 = 34 < 42.'] },
    },
    {
      type: 'code', title: 'Maximum path sum', lang: 'cpp', file: 'max_path.cpp',
      code: `int best = INT_MIN;

int gain(TreeNode* n) {
    if (!n) return 0;
    int l = max(0, gain(n->left));       // drop negative branches
    int r = max(0, gain(n->right));
    best = max(best, n->val + l + r);    // path that bends here
    return n->val + max(l, r);           // path that continues up
}
// gain(root); return best;  -> 42`,
      codeW: 8.4,
      points: ['A path can bend once, at its top node.', 'max(0, …) skips branches that hurt.', 'best starts at INT_MIN for all-negative trees.', 'O(n) time.'],
    },
    {
      type: 'diagram', title: 'House robber III: [3, 2, 3, _, 3, _, 1]',
      visual: { kind: 'tree', nodes: [3, 2, 3, null, 3, null, 1], hot: [0, 4, 6], caption: 'Rob 3 + 3 + 1 = 7. No two robbed houses are parent and child.' },
      side: { head: 'Return a pair', items: ['take = node + skip(left) + skip(right).', 'skip = best(left) + best(right).', 'Answer = max(take, skip) at the root.', 'Greedy by level fails on other trees.'] },
    },
    {
      type: 'code', title: 'House robber III with a pair', lang: 'cpp', file: 'rob3.cpp',
      code: `pair<int,int> dfs(TreeNode* n) {          // {take, skip}
    if (!n) return {0, 0};
    auto [lt, ls] = dfs(n->left);
    auto [rt, rs] = dfs(n->right);
    int take = n->val + ls + rs;
    int skip = max(lt, ls) + max(rt, rs);
    return {take, skip};
}
int rob(TreeNode* root) {
    auto [t, s] = dfs(root);
    return max(t, s);                      // 7
}`,
      points: ['No memo needed: each node is visited once.', 'The pair is the DP state.', 'O(n) time, O(h) space.', 'Same pattern: tree diameter, cameras.'],
    },
    {
      type: 'table', title: 'Tree DP problems and what each subtree returns',
      head: ['Problem', 'Return to parent', 'Update the answer with'],
      widths: [0.28, 0.34, 0.38],
      firstBold: true,
      rows: [
        ['Diameter', 'Height', 'left height + right height'],
        ['Maximum path sum', 'Best downward gain', 'node + left gain + right gain'],
        ['House robber III', '{take, skip}', 'max at the root'],
        ['Balanced tree?', 'Height, or −1 if unbalanced', '|left − right| ≤ 1'],
        ['Binary tree cameras', 'State: covered / camera / needs', 'Count cameras placed'],
      ],
    },
    // ---------------- Lecture 24 ----------------
    { type: 'divider', n: 24, icon: 'LuTrophy', topics: ['Contest 5 format', 'Editorial walk-through', 'Pattern summary', 'Your mistake log'] },
    {
      type: 'table', title: 'Contest 5: what to expect',
      head: ['Item', 'Detail'],
      widths: [0.26, 0.74],
      firstBold: true,
      rows: [
        ['Format', '60 minutes, 4 problems, recruiter-style platform, AI-free'],
        ['Topics', 'Weeks 1–6, weighted to trees: LCA, views, construction, tree DP'],
        ['Watch for', 'Null children, skewed trees (deep recursion), negative values'],
        ['After', 'Editorial, a pattern summary, and every unsolved problem upsolved'],
      ],
    },
    {
      type: 'mistakes', title: 'Tree mistakes we see most',
      items: [
        { bad: 'Returning the global answer instead of the gain.', fix: 'Return one thing; update the answer separately.' },
        { bad: 'Linear search for the root in inorder: O(n²).', fix: 'Hash map of value to inorder index.' },
        { bad: 'DFS for vertical order.', fix: 'BFS, so each column is top to bottom.' },
        { bad: 'Stack overflow on a 10⁵-node chain.', fix: 'Iterative traversal, or note the recursion limit.' },
      ],
    },
    {
      type: 'lab', title: 'Contest 5 and tree DP', ref: 'L23–24 practice', time: '60 min contest',
      goal: 'Sit Contest 5, then upsolve until every tree pattern this week is one you can name and code.',
      steps: [
        'Solve maximum path sum and house robber III without notes.',
        'Sit the 60-minute contest without AI help.',
        'Read the editorial; upsolve every problem you did not finish.',
        'Log each mistake: pattern, the bug, and the test that would have caught it.',
      ],
      deliver: 'Contest 5 sat, upsolved and logged.',
      visual: { kind: 'terminal', title: 'mistake-log.md', lines: ['P1 LCA: forgot p is ancestor', '  fix: return root if == p', 'P3 build: O(n^2) search', '  fix: hash inorder index', 'P4 path sum: all negative', '  fix: best = INT_MIN'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Maximum path sum of a single-node tree [−3]:', options: ['0', '−3', '3', 'INT_MIN'], answer: 1, why: 'A path has at least one node, so the answer is −3.' },
        { q: 'House robber III on [3, 4, 5, 1, 3, _, 1]:', options: ['7', '8', '9', '12'], answer: 2, why: 'Rob 4 and 5: skip the root, take both children = 9.' },
      ],
    },
  ],
  recap: [
    'LCA: return root when found on both sides; in a BST, follow the ordering.',
    'Vertical order: BFS with column numbers; top and bottom views follow.',
    'Serialise with null markers; preorder plus inorder rebuilds a tree in O(n).',
    'Tree DP returns a summary to the parent and updates the answer at each node.',
    'Maximum path sum returns a gain; house robber III returns {take, skip}.',
  ],
  practice: [
    { level: 'Warm-up', items: ['LCA of a binary tree and a BST.', 'Top view of a binary tree.'] },
    { level: 'Core', items: ['Serialise, deserialise; build from traversals.', 'Max path sum; house robber III.'] },
    { level: 'Stretch', items: ['Binary tree cameras.', 'LCA with binary lifting.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTriangle', k: 'Next week', t: 'Heaps and greedy: top-k, median from a stream with two heaps, merge k lists, greedy proofs.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Contest 5 sat, upsolved and logged.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Revise priority_queue in C++ (or heapq in Python), including a min-heap.' },
    ],
  },
};
