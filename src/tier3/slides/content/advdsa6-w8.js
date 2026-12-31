// Advanced Data Structures, week 8: DP on trees and modelling problems as graphs. Sessions 15–16.
module.exports = {
  weekTitle: 'Tree DP and graph modelling',
  outcomes: [
    { icon: 'LuWorkflow', t: 'Solve tree problems bottom-up: compute each node’s answer from its children in one DFS.' },
    { icon: 'LuHouse', t: 'Choose non-adjacent nodes for maximum value (House Robber III) with two states per node.' },
    { icon: 'LuRuler', t: 'Find a tree’s diameter with DP and explain why the longest path bends at one node.' },
    { icon: 'LuRefreshCw', t: 'Explain re-rooting: answers for every node as root in O(n) total.' },
    { icon: 'LuNetwork', t: 'Turn grids, word puzzles and state spaces into graphs, and pick a representation.' },
  ],
  roadmap: [
    { icon: 'LuGitFork', k: 'Week 7', t: 'Fenwick trees and binary lifting', s: 'Lazy tags, BIT, sparse table, LCA.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Tree DP and graph modelling', s: 'Subtree DP, diameter, re-rooting, implicit graphs.' },
    { icon: 'LuRoute', k: 'Week 9', t: 'BFS and DFS patterns', s: 'Traversal patterns, cycle detection, lab 9.' },
    { icon: 'LuFlaskConical', k: 'Lab 8', t: 'Fenwick for inversions', s: 'Smaller elements to the right (LeetCode 315).' },
  ],
  body: [
    // ---------------- Session 15 ----------------
    { type: 'divider', n: 15, icon: 'LuWorkflow', topics: ['DP on trees: children before parents', 'Subtree sizes', 'House Robber III', 'Diameter and re-rooting'] },
    {
      type: 'keyidea', icon: 'LuWorkflow',
      statement: 'A tree has no cycles, so each subtree is an independent subproblem. Visit the children first (post-order), and every node can build its answer from its children’s answers.',
      sub: 'One DFS, O(n) total. The hard part is choosing what each node should return.',
    },
    {
      type: 'diagram', title: 'Subtree sizes, bottom-up',
      visual: { kind: 'tree', nodes: ['A: 7', 'B: 3', 'C: 3', 'D: 1', 'E: 1', 'F: 1', 'G: 1'], hot: [0], soft: [3, 4, 5, 6] },
      side: { head: 'size(v) = 1 + Σ size(child)', items: ['Leaves D, E, F, G: size 1.', 'B = 1 + 1 + 1 = 3, and C = 3.', 'A = 1 + 3 + 3 = 7.', 'Used for centroids, re-rooting and Euler tours.'] },
    },
    {
      type: 'code', title: 'Subtree sizes on a general tree', lang: 'cpp', file: 'subtree.cpp',
      code: `vector<vector<int>> g;      // adjacency list, n nodes
vector<int> sz;

int dfs(int v, int parent) {
    sz[v] = 1;
    for (int c : g[v])
        if (c != parent)
            sz[v] += dfs(c, v);    // children first
    return sz[v];
}

// sz.assign(n, 0); dfs(0, -1);
// Edge (v, child) splits the tree into sz[child]
// and n - sz[child] nodes: handy for many problems`,
      points: ['Pass the parent to avoid walking back up.', 'Works for any number of children.', 'Deep trees (10⁵ in a line) can overflow the stack: go iterative.'],
    },
    {
      type: 'diagram', title: 'House Robber III: no parent and child together',
      visual: { kind: 'tree', nodes: [3, 4, 5, 1, 3, '·', 1], hot: [1, 2], soft: [0, 3, 4, 6] },
      side: { head: 'Pick non-adjacent nodes', items: ['Rob the root 3, plus 1 + 3 + 1 below: 8.', 'Rob 4 and 5 instead: 9. Better.', 'Greedy by level fails on other trees.', 'Each node needs two answers: robbed or not.'] },
    },
    {
      type: 'code', title: 'Two states per node', lang: 'cpp', file: 'house_robber_iii.cpp',
      code: `// returns {best if v is NOT robbed, best if v IS robbed}
pair<int, int> dp(TreeNode* v) {
    if (!v) return {0, 0};
    auto [lSkip, lTake] = dp(v->left);
    auto [rSkip, rTake] = dp(v->right);

    int take = v->val + lSkip + rSkip;      // children skipped
    int skip = max(lSkip, lTake)            // children free
             + max(rSkip, rTake);
    return {skip, take};
}

int rob(TreeNode* root) {
    auto [skip, take] = dp(root);
    return max(skip, take);
}`,
      points: ['Returning a pair avoids recomputing subtrees.', 'take forces the children to be skipped.', 'skip lets each child choose its own best.'],
    },
    {
      type: 'table', title: 'Trace on the tree above',
      head: ['Node', 'skip', 'take', 'Why'],
      widths: [0.14, 0.14, 0.14, 0.58],
      rows: [
        ['1 (leaf)', '0', '1', 'A leaf: rob it or not'],
        ['3 (leaf)', '0', '3', 'Same'],
        ['4', '1 + 3 = 4', '4', 'take = 4 + 0 + 0; skip = best of each child'],
        ['5', '1', '5', 'One child (1): skip = max(0, 1)'],
        ['3 (root)', '4 + 5 = 9', '3 + 4 + 1 = 8', 'take uses the children’s skip values'],
      ],
      note: 'Answer: max(9, 8) = 9, by robbing 4 and 5. LeetCode 337.',
    },
    {
      type: 'diagram', title: 'The diameter bends at one node',
      visual: { kind: 'tree', nodes: [1, 2, 3, 4, 5, 6, 7, 8, '·', '·', 9], hot: [7, 3, 1, 4, 10], soft: [0] },
      side: { head: 'Longest path: 8–4–2–5–9', items: ['Every path has one highest node where it bends.', 'There: depth of the deepest left branch plus the deepest right branch.', 'At node 2: 2 + 2 = 4 edges.', 'Try every node as the bend: one DFS.'] },
    },
    {
      type: 'code', title: 'Diameter in one DFS', lang: 'cpp', file: 'diameter.cpp',
      code: `int best = 0;                      // longest path, in edges

// returns the height of v's subtree, in edges
int height(int v, int parent) {
    int h1 = 0, h2 = 0;            // the two tallest children
    for (int c : g[v]) {
        if (c == parent) continue;
        int h = height(c, v) + 1;
        if (h > h1) { h2 = h1; h1 = h; }
        else if (h > h2) h2 = h;
    }
    best = max(best, h1 + h2);     // path bending at v
    return h1;
}
// height(0, -1); cout << best;`,
      points: ['Each node returns one thing (height) and updates another (best).', 'Keep the top two child heights.', 'A two-BFS method also works for unweighted trees.'],
    },
    {
      type: 'steps', title: 'Re-rooting: every node as root in O(n)',
      steps: [
        { icon: 'LuArrowDown', head: 'Pass 1: down', text: 'Root at 0. Compute sz[v] and down[v] = sum of distances into v’s subtree.' },
        { icon: 'LuCrown', head: 'Root answer', text: 'ans[0] = down[0]: the sum of distances from node 0.' },
        { icon: 'LuArrowRightLeft', head: 'Pass 2: move the root', text: 'Moving the root from v to child c: ans[c] = ans[v] − sz[c] + (n − sz[c]).' },
        { icon: 'LuCheck', head: 'Why it works', text: 'sz[c] nodes get one step closer; the other n − sz[c] get one step further.' },
      ],
    },
    {
      type: 'code', title: 'Sum of distances in a tree (LeetCode 834)', lang: 'cpp', file: 'reroot.cpp',
      code: `int n; vector<vector<int>> g;
vector<long long> sz, down, ans;

void dfs1(int v, int p) {            // sizes and sums below v
    sz[v] = 1;
    for (int c : g[v]) if (c != p) {
        dfs1(c, v);
        sz[v] += sz[c];
        down[v] += down[c] + sz[c];  // below c: +1 edge each
    }
}

void dfs2(int v, int p) {            // push answers to children
    for (int c : g[v]) if (c != p) {
        ans[c] = ans[v] - sz[c] + (n - sz[c]);
        dfs2(c, v);
    }
}
// dfs1(0, -1); ans[0] = down[0]; dfs2(0, -1);`,
      points: ['Brute force: n BFS runs, O(n²).', 'Re-rooting: two DFS passes, O(n).', 'The same idea solves “best root” problems generally.'],
    },
    {
      type: 'mistakes', title: 'Tree DP mistakes',
      items: [
        { bad: 'Returning one number when the parent needs two cases.', fix: 'If the parent’s choice constrains the child, return both states (take, skip).' },
        { bad: 'Recursing without a parent check on an undirected tree.', fix: 'The DFS walks back to the parent and loops forever. Pass p and skip it.' },
        { bad: 'Recursion on a 10⁵-node path.', fix: 'The call stack overflows. Use an explicit stack or BFS order.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In House Robber III, if v is robbed, its children must be…', options: ['Robbed', 'Skipped', 'Either', 'Removed'], answer: 1, why: 'Adjacent nodes cannot both be robbed, so take uses the children’s skip values.' },
      { q: 'Re-rooting from v to child c changes the distance sum by…', options: ['+sz[c]', 'n − 2·sz[c]', '−n', '0'], answer: 1, why: '−sz[c] + (n − sz[c]) = n − 2·sz[c].' },
    ] },

    // ---------------- Session 16 ----------------
    { type: 'divider', n: 16, icon: 'LuNetwork', topics: ['What are the nodes and edges?', 'Grids as implicit graphs', 'State graphs', 'Lab 8: Fenwick for inversions'] },
    {
      type: 'keyidea', icon: 'LuNetwork',
      statement: 'Many problems that never mention a graph are graph problems in disguise. Ask two questions: what is a state (node), and what single move gets you from one state to another (edge)?',
      sub: 'Once you have nodes and edges, BFS, DFS, Dijkstra and topological sort are ready-made tools.',
    },
    {
      type: 'table', title: 'Problems in disguise',
      head: ['Problem', 'Node', 'Edge', 'Tool'],
      widths: [0.3, 0.22, 0.28, 0.2],
      rows: [
        ['Number of islands', 'A land cell', 'Up, down, left or right land', 'DFS / BFS'],
        ['Word ladder: hit → cog', 'A word', 'Differ by one letter', 'BFS'],
        ['Course schedule', 'A course', 'Prerequisite → course', 'Topological sort'],
        ['Open the lock (0000 → target)', 'A 4-digit code', 'Turn one wheel by one', 'BFS'],
        ['Cheapest flight, ≤ k stops', '(city, stops used)', 'A flight', 'BFS / Bellman–Ford'],
      ],
      note: 'If every move costs the same, BFS finds the shortest path. Different costs need Dijkstra (week 11).',
    },
    {
      type: 'diagram', title: 'A grid is a graph you never build',
      visual: { kind: 'array', rows: [
        { label: 'row 0', values: ['1', '1', '0', '0', '1'], hot: [0, 1, 4] },
        { label: 'row 1', values: ['1', '0', '0', '1', '1'], hot: [0, 3, 4] },
        { label: 'row 2', values: ['0', '0', '1', '0', '0'], hot: [2] },
      ], caption: 'Three islands: top left, top right and the single 1 in row 2. Neighbours are computed, not stored.' },
      side: { head: 'Implicit graph', items: ['Node: a cell (r, c).', 'Edges: the 4 neighbours, computed with dr and dc.', 'No adjacency list: O(1) extra memory per cell.', 'Mark visited cells in place or in a bool grid.'] },
    },
    {
      type: 'code', title: 'Grid BFS with direction arrays', lang: 'cpp', file: 'grid_bfs.cpp',
      code: `const int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};

int islands(vector<vector<char>>& a) {
    int R = a.size(), C = a[0].size(), count = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (a[r][c] != '1') continue;
            count++;
            queue<pair<int,int>> q;
            q.push({r, c}); a[r][c] = '0';
            while (!q.empty()) {
                auto [x, y] = q.front(); q.pop();
                for (int d = 0; d < 4; d++) {
                    int nx = x + dr[d], ny = y + dc[d];
                    if (nx < 0 || ny < 0 || nx >= R || ny >= C
                        || a[nx][ny] != '1') continue;
                    a[nx][ny] = '0'; q.push({nx, ny});
                }
            }
        }
    return count;
}`,
      codeW: 8.4,
      points: ['Mark a cell when you push it, not when you pop it.', 'One bounds check guards every move.', 'O(R·C): each cell is queued once.'],
    },
    {
      type: 'code', title: 'A state graph: open the lock', lang: 'cpp', file: 'open_lock.cpp',
      code: `int openLock(vector<string>& deadends, string target) {
    unordered_set<string> seen(deadends.begin(),
                               deadends.end());
    if (seen.count("0000")) return -1;
    queue<string> q; q.push("0000"); seen.insert("0000");

    for (int steps = 0; !q.empty(); steps++) {
        for (int k = q.size(); k > 0; k--) {  // one level
            string s = q.front(); q.pop();
            if (s == target) return steps;
            for (int i = 0; i < 4; i++)
                for (int d : {1, 9}) {    // +1 or -1 mod 10
                    string t = s;
                    t[i] = (t[i] - '0' + d) % 10 + '0';
                    if (seen.insert(t).second) q.push(t);
                }
        }
    }
    return -1;
}`,
      codeW: 8.4,
      points: ['10,000 states, 8 moves each: tiny for BFS.', 'Level-by-level BFS counts the moves.', 'Dead ends are just pre-visited nodes.'],
    },
    {
      type: 'table', title: 'Choosing a graph representation',
      head: ['Representation', 'Memory', 'Edge check', 'Best for'],
      widths: [0.24, 0.18, 0.18, 0.4],
      rows: [
        ['Adjacency list', 'O(V + E)', 'O(degree)', 'Sparse graphs: almost every problem'],
        ['Adjacency matrix', 'O(V²)', 'O(1)', 'Dense graphs, V ≤ a few thousand'],
        ['Edge list', 'O(E)', 'O(E)', 'Kruskal’s MST, Bellman–Ford'],
        ['Implicit (computed)', 'O(1) extra', 'Compute it', 'Grids, puzzles, state spaces'],
      ],
      note: 'With V = 10⁵, a matrix has 10¹⁰ cells: about 10 GB even at one byte per cell. Use a list.',
    },
    {
      type: 'diagram', title: 'Lab 8: smaller elements to the right',
      visual: { kind: 'array', rows: [
        { label: 'nums', values: [5, 2, 6, 1], hot: [0], pointers: [{ i: 0, t: 'i' }] },
        { label: 'answer', values: [2, 1, 1, 0], hot: [0] },
      ], caption: 'Right of 5: 2 and 1 are smaller, so answer[0] = 2. Scan from the right, querying a Fenwick tree.' },
      side: { head: 'Fenwick plan (LeetCode 315)', items: ['Compress values to ranks 1..m.', 'Walk from right to left.', 'answer[i] = prefix(rank − 1): smaller values already seen.', 'Then add(rank, 1). O(n log n).'] },
    },
    {
      type: 'code', title: 'Lab 8: count smaller to the right', lang: 'cpp', file: 'lab8.cpp',
      code: `vector<int> countSmaller(vector<int>& nums) {
    vector<int> s = nums;
    sort(s.begin(), s.end());
    s.erase(unique(s.begin(), s.end()), s.end());

    Fenwick fw(s.size());                   // from week 7
    vector<int> ans(nums.size());
    for (int i = nums.size() - 1; i >= 0; i--) {
        int r = lower_bound(s.begin(), s.end(), nums[i])
                - s.begin() + 1;            // rank, 1-based
        ans[i] = fw.prefix(r - 1);          // strictly smaller
        fw.add(r, 1);
    }
    return ans;
}
// {5, 2, 6, 1} -> {2, 1, 1, 0}`,
      points: ['Same tools as last week’s inversion count.', 'prefix(r − 1) excludes equal values.', 'The lab also asks for a segment tree version to compare.'],
    },
    {
      type: 'mistakes', title: 'Graph modelling mistakes',
      items: [
        { bad: 'Building a full adjacency list for a 1000 × 1000 grid.', fix: 'That is 4 million edges stored for nothing. Compute neighbours on the fly.' },
        { bad: 'Marking a cell visited when it is popped.', fix: 'It can be queued many times first. Mark it when you push it.' },
        { bad: 'Using DFS to find the fewest moves.', fix: 'DFS finds a path, not the shortest. Use BFS for unweighted shortest paths.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In the word ladder problem, what is an edge?', options: ['Two words of equal length', 'Two words differing by one letter', 'Alphabetical order', 'A shared first letter'], answer: 1, why: 'One move changes one letter, so that is one edge.' },
      { q: 'Why BFS rather than DFS for the lock puzzle?', options: ['BFS uses less memory', 'BFS finds the minimum number of moves', 'DFS cannot handle strings', 'It does not matter'], answer: 1, why: 'All moves cost one, so BFS level = number of moves.' },
    ] },
    {
      type: 'lab', title: 'Lab 8: Fenwick for inversions', ref: 'T24 · Lab 8', time: '2 hours',
      goal: 'Solve inversion counting and smaller-to-the-right with a Fenwick tree, then compare it with a segment tree.',
      steps: [
        'Count inversions with coordinate compression and a Fenwick tree.',
        'Count of Smaller Numbers After Self (LeetCode 315).',
        'Solve 315 again with your lab 7 segment tree.',
        'Time both on 10⁵ and 10⁶ random values; explain the gap.',
      ],
      deliver: 'Both solutions accepted, a timing table and three sentences; push to GitHub for sign-off.',
      visual: { kind: 'chart', type: 'bar', title: 'Time in ms (illustrative)', data: [{ name: 'ms', labels: ['BIT 10⁵', 'Seg 10⁵', 'BIT 10⁶', 'Seg 10⁶'], values: [8, 21, 92, 240] }] },
    },
  ],
  recap: [
    'Tree DP: children first, then combine; one DFS, O(n).',
    'When the parent’s choice limits the child, return two states (take, skip).',
    'Diameter: best path bends at one node; track the two tallest children.',
    'Re-rooting reuses one root’s answer for every root in a second O(n) pass.',
    'Model problems as graphs by naming the states and the moves; use BFS for fewest moves.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Diameter of Binary Tree (LeetCode 543).', 'Number of Islands (LeetCode 200) with DFS instead of BFS.'] },
    { level: 'Core', items: ['Binary Tree Maximum Path Sum (LeetCode 124).', 'Word Ladder (LeetCode 127).'] },
    { level: 'Stretch', items: ['Sum of Distances in Tree (LeetCode 834) with re-rooting.', 'Shortest Path in a Grid with Obstacles Elimination (LeetCode 1293).'] },
  ],
  next: {
    cards: [
      { icon: 'LuRoute', k: 'Next week', t: 'BFS and DFS patterns (multi-source BFS, 0-1 BFS, components), then cycle detection and lab 9.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 8 signed off with the Fenwick versus segment tree timing table.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Rotting oranges spread from every rotten orange at once. How would you start the BFS?' },
    ],
  },
};
