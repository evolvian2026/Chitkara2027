// Advanced Data Structures, week 9: BFS and DFS patterns, cycle detection. Sessions 17–18.
module.exports = {
  weekTitle: 'BFS, DFS and cycle detection',
  outcomes: [
    { icon: 'LuRoute', t: 'Choose BFS or DFS for a problem, and code both on adjacency lists and grids.' },
    { icon: 'LuPaintBucket', t: 'Count components and flood-fill regions with DFS.' },
    { icon: 'LuRadar', t: 'Run multi-source BFS and BFS on implicit graphs such as Word Ladder.' },
    { icon: 'LuRefreshCcw', t: 'Detect cycles in undirected graphs (parent tracking) and directed graphs (three colours).' },
    { icon: 'LuGitFork', t: 'Complete lab 9: k-th ancestor with binary lifting and a tree DP selection problem.' },
  ],
  roadmap: [
    { icon: 'LuWorkflow', k: 'Week 8', t: 'Tree DP and graph modelling', s: 'Subtree DP, re-rooting, implicit graphs.' },
    { icon: 'LuMapPin', k: 'This week', t: 'BFS, DFS and cycle detection', s: 'Traversal patterns, colours, safe states.' },
    { icon: 'LuListOrdered', k: 'Week 10', t: 'Bipartite and topological sort', s: 'Two-colouring, Kahn’s algorithm, DAG DP.' },
    { icon: 'LuFlaskConical', k: 'Lab 9', t: 'Lifting and tree DP', s: 'LeetCode 1483 and 968.' },
  ],
  body: [
    // ---------------- Session 17 ----------------
    { type: 'divider', n: 17, icon: 'LuRoute', topics: ['BFS or DFS?', 'Connected components and flood fill', 'Multi-source BFS', 'Word Ladder as BFS on an implicit graph'] },
    {
      type: 'keyidea', icon: 'LuRoute',
      statement: 'BFS explores in rings: every node at distance 1, then 2, then 3. DFS dives down one path until it hits a dead end, then backs up. Same O(V + E) cost, very different order.',
      sub: 'The order is the whole point: BFS gives shortest paths in unweighted graphs; DFS gives structure (components, cycles, finish order).',
    },
    {
      type: 'compare', title: 'BFS or DFS?', vs: true,
      cols: [
        { head: 'BFS (queue)', icon: 'LuRadar', tone: 'sky', items: ['Visits nodes in order of distance', 'Shortest path when every edge costs 1', 'Memory: the widest level', 'Multi-source spreading, levels, “minimum moves”'] },
        { head: 'DFS (stack or recursion)', icon: 'LuArrowDownToLine', tone: 'warn', items: ['Goes deep first, then backtracks', 'Finds a path, not the shortest one', 'Memory: the deepest path', 'Components, cycles, topological order, backtracking'] },
      ],
      verdict: 'If the question says “minimum number of steps”, reach for BFS. If it says “is there…”, “count regions” or “order”, DFS is usually simpler.',
    },
    {
      type: 'table', title: 'Pattern to traversal',
      head: ['Problem', 'Traversal', 'Key detail'],
      widths: [0.34, 0.2, 0.46],
      rows: [
        ['Number of connected components', 'DFS or BFS', 'Start a new search from every unvisited node'],
        ['Flood fill / number of islands', 'DFS', 'Recolour or mark cells as you visit them'],
        ['Shortest path, unit weights', 'BFS', 'dist[v] = dist[u] + 1 the first time v is seen'],
        ['Spread from many starts at once', 'Multi-source BFS', 'Push every source before the loop starts'],
        ['Fewest transformations (Word Ladder)', 'BFS', 'Neighbours are generated, not stored'],
        ['Cycle in a directed graph', 'DFS', 'Three colours: an edge to a grey node is a cycle'],
      ],
    },
    {
      type: 'code', title: 'BFS with distances', lang: 'cpp', file: 'bfs.cpp',
      code: `vector<int> bfs(const vector<vector<int>>& g, int src) {
    vector<int> dist(g.size(), -1);       // -1 = not seen
    queue<int> q;
    dist[src] = 0;
    q.push(src);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : g[u]) {
            if (dist[v] != -1) continue;  // already queued
            dist[v] = dist[u] + 1;  // one ring further out
            q.push(v);
        }
    }
    return dist;                          // -1 = unreachable
}`,
      points: ['dist doubles as the visited array.', 'Set dist when pushing, not popping.', 'O(V + E) time and memory.'],
    },
    {
      type: 'code', title: 'Counting connected components', lang: 'cpp', file: 'components.cpp',
      code: `void dfs(int u, const vector<vector<int>>& g, vector<int>& comp,
         int id) {
    comp[u] = id;
    for (int v : g[u])
        if (comp[v] == -1) dfs(v, g, comp, id);
}

int countComponents(int n, const vector<vector<int>>& g) {
    vector<int> comp(n, -1);  // component id per node
    int id = 0;
    for (int u = 0; u < n; u++)
        if (comp[u] == -1) dfs(u, g, comp, id++);
    return id;
}

// edges 0-1, 1-2, 3-4, and node 5 alone  ->  3 components
// comp = {0, 0, 0, 1, 1, 2}`,
      points: ['Every fresh start is a new component.', 'comp[] also answers “are u and v connected?”.', 'Week 11: DSU does this with edges arriving one by one.'],
    },
    {
      type: 'diagram', title: 'Flood fill: recolour one region',
      visual: { kind: 'array', rows: [
        { label: 'before r0', values: [1, 1, 1, 0], hot: [0, 1, 2] },
        { label: 'before r1', values: [1, 1, 0, 0], hot: [0, 1] },
        { label: 'after r0', values: [7, 7, 7, 0], hot: [0, 1, 2] },
        { label: 'after r1', values: [7, 7, 0, 0], hot: [0, 1] },
      ], caption: 'Start at (0, 0) with new colour 7: every 1 connected to it changes; the 0s are untouched.' },
      side: { head: 'The idea', items: ['Remember the starting colour.', 'DFS into the 4 neighbours with that colour.', 'Recolouring marks the cell as visited.', 'Guard: if new == old, do nothing.'] },
    },
    {
      type: 'code', title: 'Flood fill (LeetCode 733)', lang: 'cpp', file: 'flood_fill.cpp',
      code: `void fill(vector<vector<int>>& img, int r, int c,
          int from, int to) {
    if (r < 0 || c < 0 || r >= (int)img.size()
        || c >= (int)img[0].size() || img[r][c] != from) return;
    img[r][c] = to;                       // recolour = visited
    fill(img, r + 1, c, from, to);
    fill(img, r - 1, c, from, to);
    fill(img, r, c + 1, from, to);
    fill(img, r, c - 1, from, to);
}

vector<vector<int>> floodFill(vector<vector<int>>& img,
                              int sr, int sc, int color) {
    int from = img[sr][sc];
    if (from != color) fill(img, sr, sc, from, color);
    return img;
}`,
      points: ['Without the from != color guard it loops forever.', 'Each cell is recoloured at most once: O(R·C).', 'Large grids: switch to an explicit stack.'],
    },
    {
      type: 'diagram', title: 'Rotting oranges: BFS from every rotten orange at once',
      visual: { kind: 'array', rows: [
        { label: 'grid', values: ['R', 'F', 'F', '·', 'F'], hot: [0] },
        { label: 'minute rotten', values: [0, 1, 2, '·', '∞'], hot: [0] },
      ], caption: 'One row of a grid: R = rotten, F = fresh, · = empty. The last orange is cut off, so the answer is −1.' },
      side: { head: 'Multi-source BFS', items: ['Push every rotten orange first, at minute 0.', 'Each BFS level is one minute.', 'Count fresh oranges; stop when none are left.', 'Any fresh left at the end: return −1.'] },
    },
    {
      type: 'code', title: 'Rotting oranges (LeetCode 994)', lang: 'cpp', file: 'oranges.cpp',
      code: `int orangesRotting(vector<vector<int>>& g) {
    int R = g.size(), C = g[0].size(), fresh = 0, minutes = 0;
    queue<pair<int, int>> q;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            if (g[r][c] == 2) q.push({r, c});   // all sources
            else if (g[r][c] == 1) fresh++;
    const int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};
    while (!q.empty() && fresh > 0) {
        for (int k = q.size(); k > 0; k--) {     // one minute
            auto [r, c] = q.front(); q.pop();
            for (int d = 0; d < 4; d++) {
                int y = r + dr[d], x = c + dc[d];
                if (y < 0 || x < 0 || y >= R || x >= C) continue;
                if (g[y][x] != 1) continue;
                g[y][x] = 2; fresh--; q.push({y, x});
            }
        }
        minutes++;
    }
    return fresh == 0 ? minutes : -1;
}`,
      codeW: 8.4,
      points: ['Sources all start in the queue together.', 'The k-loop processes exactly one level.', 'Stops early once nothing fresh is left.'],
    },
    {
      type: 'code', title: 'Word Ladder (LeetCode 127)', lang: 'cpp', file: 'word_ladder.cpp',
      code: `int ladderLength(string begin, string end, vector<string>& words) {
    unordered_set<string> dict(words.begin(), words.end());
    if (!dict.count(end)) return 0;
    queue<string> q({begin});
    dict.erase(begin);
    for (int len = 1; !q.empty(); len++) {
        for (int k = q.size(); k > 0; k--) {
            string w = q.front(); q.pop();
            if (w == end) return len;
            for (char& ch : w) {             // change one letter
                char orig = ch;
                for (char c = 'a'; c <= 'z'; c++) {
                    ch = c;
                    if (dict.erase(w)) q.push(w);   // visit
                }
                ch = orig;
            }
        }
    }
    return 0;
}`,
      codeW: 8.4,
      points: ['hit → hot → dot → dog → cog: length 5.', 'Neighbours: 26 × L candidate words.', 'Erasing from dict marks a word visited.'],
    },
    {
      type: 'mistakes', title: 'Traversal mistakes',
      items: [
        { bad: 'Marking visited when popping in BFS.', fix: 'A node can be queued many times first. Mark it when you push it.' },
        { bad: 'One BFS per rotten orange.', fix: 'That is O(k · R · C). Push all sources first: one BFS.' },
        { bad: 'Recursive DFS on a 10⁶-cell grid.', fix: 'The stack overflows. Use an explicit stack or BFS.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which finds the fewest moves in an unweighted graph?', options: ['DFS', 'BFS', 'Either, always', 'Neither'], answer: 1, why: 'BFS reaches each node first along a shortest path.' },
      { q: 'In multi-source BFS, when are the sources pushed?', options: ['One at a time, each with its own BFS', 'All before the loop starts', 'After the first level', 'Only the nearest one'], answer: 1, why: 'Starting together makes every level one unit of time for all sources.' },
    ] },

    // ---------------- Session 18 ----------------
    { type: 'divider', n: 18, icon: 'LuRefreshCcw', topics: ['Cycles in undirected graphs', 'Cycles in directed graphs: three colours', 'Eventual safe states', 'Lab 9: binary lifting and tree DP'] },
    {
      type: 'keyidea', icon: 'LuRefreshCcw',
      statement: 'A cycle means you can leave a node and come back to it. DFS finds one when it reaches a node that is still “in progress” on the current path.',
      sub: 'Undirected and directed graphs need different checks. Mixing them up is the most common bug in this topic.',
    },
    {
      type: 'diagram', title: 'Undirected: ignore the edge you came in on',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 30, w: 18, h: 24, t: 'A', s: 'start', tone: 'acc' },
        { id: 'b', x: 30, y: 0, w: 18, h: 24, t: 'B' },
        { id: 'c', x: 30, y: 62, w: 18, h: 24, t: 'C' },
        { id: 'd', x: 62, y: 30, w: 18, h: 24, t: 'D', tone: 'bad' },
      ], edges: [{ a: 'a', b: 'b' }, { a: 'b', b: 'd' }, { a: 'd', b: 'c' }, { a: 'c', b: 'a', t: 'back edge', dash: true }] },
      side: { head: 'Parent tracking', items: ['A → B → D → C, each visited for the first time.', 'From C, A is already visited and is not C’s parent.', 'So A–B–D–C–A is a cycle.', 'B seeing A again (its parent) is not a cycle.'] },
    },
    {
      type: 'code', title: 'Cycle in an undirected graph', lang: 'cpp', file: 'cycle_undirected.cpp',
      code: `bool dfs(int u, int parent, const vector<vector<int>>& g,
         vector<bool>& seen) {
    seen[u] = true;
    for (int v : g[u]) {
        if (v == parent) continue;  // the edge we came in on
        if (seen[v]) return true;   // reached an earlier node
        if (dfs(v, u, g, seen)) return true;
    }
    return false;
}

bool hasCycle(int n, const vector<vector<int>>& g) {
    vector<bool> seen(n, false);
    for (int u = 0; u < n; u++)     // every component
        if (!seen[u] && dfs(u, -1, g, seen)) return true;
    return false;
}`,
      points: ['Skip only the parent, once.', 'Parallel edges (u–v twice) count as a cycle: track the edge id then.', 'DSU is another way (week 11).'],
    },
    {
      type: 'diagram', title: 'Directed: white, grey and black',
      visual: { kind: 'boxes', nodes: [
        { id: 'w', x: 0, y: 0, w: 26, h: 26, t: 'White (0)', s: 'not visited yet' },
        { id: 'g', x: 37, y: 0, w: 26, h: 26, t: 'Grey (1)', s: 'on the current DFS path', tone: 'warn' },
        { id: 'b', x: 74, y: 0, w: 26, h: 26, t: 'Black (2)', s: 'finished: every descendant done', tone: 'good' },
        { id: 'x', x: 0, y: 46, w: 46, h: 26, t: 'Edge to grey', s: 'back edge: a cycle', tone: 'bad' },
        { id: 'y', x: 54, y: 46, w: 46, h: 26, t: 'Edge to black', s: 'already explored: no cycle', tone: 'sky' },
      ], edges: [{ a: 'w', b: 'g', t: 'enter' }, { a: 'g', b: 'b', t: 'leave' }] },
      side: { head: 'Why parent tracking fails', items: ['1 → 2 and 3 → 2: reaching 2 again is not a cycle.', 'Only an edge back into the current path is.', 'Grey marks exactly that path.', 'Black nodes are safe to skip.'] },
    },
    {
      type: 'code', title: 'Cycle in a directed graph', lang: 'cpp', file: 'cycle_directed.cpp',
      code: `// 0 = white, 1 = grey (on the path), 2 = black (done)
bool dfs(int u, const vector<vector<int>>& g, vector<int>& col) {
    col[u] = 1;
    for (int v : g[u]) {
        if (col[v] == 1) return true;          // back edge: cycle
        if (col[v] == 0 && dfs(v, g, col)) return true;
    }
    col[u] = 2;                                // leave the path
    return false;
}

bool hasCycle(int n, const vector<vector<int>>& g) {
    vector<int> col(n, 0);
    for (int u = 0; u < n; u++)
        if (col[u] == 0 && dfs(u, g, col)) return true;
    return false;
}
// 0 -> 1 -> 2 -> 0     : true
// 0 -> 1, 2 -> 1       : false (1 is black when 2 reaches it)`,
      points: ['Grey = still on the recursion stack.', 'Black nodes are never explored twice: O(V + E).', 'Course Schedule (LeetCode 207) is exactly this.'],
    },
    {
      type: 'code', title: 'Eventual safe states (LeetCode 802)', lang: 'cpp', file: 'safe_states.cpp',
      code: `// a node is safe if every path from it ends at a terminal node
vector<int> color;  // 0 white, 1 grey, 2 safe

bool safe(int u, const vector<vector<int>>& g) {
    if (color[u]) return color[u] == 2;  // grey: unsafe
    color[u] = 1;
    for (int v : g[u])
        if (!safe(v, g)) return false;  // u stays grey: unsafe
    color[u] = 2;
    return true;
}

vector<int> eventualSafeNodes(vector<vector<int>>& g) {
    color.assign(g.size(), 0);
    vector<int> res;
    for (int u = 0; u < (int)g.size(); u++)
        if (safe(u, g)) res.push_back(u);  // already sorted
    return res;
}`,
      points: ['The same three colours, reused.', 'A node that can reach a cycle stays grey.', 'Each node is resolved once: O(V + E).'],
    },
    {
      type: 'table', title: 'Which cycle check?',
      head: ['Graph', 'Method', 'Cycle when', 'Cost'],
      widths: [0.18, 0.28, 0.36, 0.18],
      rows: [
        ['Undirected', 'DFS + parent', 'A visited neighbour that is not the parent', 'O(V + E)'],
        ['Undirected', 'DSU', 'An edge joins two nodes already in one set', '≈ O(E)'],
        ['Directed', 'DFS + three colours', 'An edge to a grey node', 'O(V + E)'],
        ['Directed', 'Kahn’s algorithm (week 10)', 'Fewer than V nodes come out', 'O(V + E)'],
      ],
    },
    {
      type: 'code', title: 'Lab 9: k-th ancestor (LeetCode 1483)', lang: 'cpp', file: 'tree_ancestor.cpp',
      code: `class TreeAncestor {
    static const int LOG = 16;  // 2^16 > 5 * 10^4 nodes
    vector<vector<int>> up;  // up[j][v] = 2^j-th ancestor
public:
    TreeAncestor(int n, vector<int>& parent)
        : up(LOG, vector<int>(n, -1)) {
        up[0] = parent;                    // parent[root] = -1
        for (int j = 1; j < LOG; j++)
            for (int v = 0; v < n; v++)
                if (up[j - 1][v] != -1)
                    up[j][v] = up[j - 1][up[j - 1][v]];
    }

    int getKthAncestor(int v, int k) {
        for (int j = 0; j < LOG && v != -1; j++)
            if (k >> j & 1) v = up[j][v];  // bit j set: jump
        return v;                          // -1 if k > depth
    }
};`,
      points: ['Week 7’s binary lifting, packaged as a class.', 'O(n log n) build, O(log k) per query.', 'k = 13 = 8 + 4 + 1: three jumps.'],
    },
    {
      type: 'diagram', title: 'Lab 9: Binary Tree Cameras (LeetCode 968)',
      visual: { kind: 'tree', nodes: ['covered', 'CAMERA', 'CAMERA', 'covered', 'covered', 'covered', 'covered'], hot: [1, 2], soft: [0, 3, 4, 5, 6] },
      side: { head: 'Three states, bottom-up', items: ['0: not covered; 1: has a camera; 2: covered.', 'A child returns 0: the parent must hold a camera.', 'A child has a camera: the parent is covered.', 'Leaves never hold cameras: their parents do.'] },
    },
    {
      type: 'code', title: 'Greedy tree DP for cameras', lang: 'cpp', file: 'cameras.cpp',
      code: `// 0 = not covered, 1 = has a camera, 2 = covered (no camera)
int cams = 0;

int dfs(TreeNode* n) {
    if (!n) return 2;                // null counts as covered
    int l = dfs(n->left), r = dfs(n->right);
    if (l == 0 || r == 0) {          // a child needs help
        cams++;
        return 1;
    }
    if (l == 1 || r == 1) return 2;  // watched by a child
    return 0;                        // let the parent cover me
}

int minCameraCover(TreeNode* root) {
    cams = 0;
    if (dfs(root) == 0) cams++;      // the root has no parent
    return cams;
}`,
      points: ['Post-order: children decide before parents.', 'Placing cameras as high as possible is optimal.', 'O(n) time, O(h) stack.'],
    },
    {
      type: 'mistakes', title: 'Cycle detection mistakes',
      items: [
        { bad: 'Using a plain visited array for a directed graph.', fix: 'Reaching a finished node is not a cycle. Use grey and black.' },
        { bad: 'Forgetting to set the node black on the way out.', fix: 'Everything stays grey and false cycles appear.' },
        { bad: 'Running DFS only from node 0.', fix: 'A cycle may sit in another component. Loop over every node.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Directed DFS meets an edge to a black node. Is that a cycle?', options: ['Yes', 'No', 'Only if it is the parent', 'Only in a tree'], answer: 1, why: 'Black means finished, so it is not on the current path.' },
      { q: 'How many jumps does binary lifting make for k = 13?', options: ['13', '4', '3', '1'], answer: 2, why: '13 = 1101 in binary: one jump per set bit, so three.' },
    ] },
    {
      type: 'lab', title: 'Lab 9: binary lifting and tree DP', ref: 'T27 · Lab 9', time: '2 hours',
      goal: 'Solve the k-th ancestor problem with binary lifting and a selection problem with greedy tree DP, then test both on large inputs.',
      steps: [
        'Kth Ancestor of a Tree Node (LeetCode 1483).',
        'Add LCA queries using the same up[][] table.',
        'Binary Tree Cameras (LeetCode 968) with three states.',
        'Test a 10⁵-node path tree; explain any stack overflow.',
      ],
      deliver: 'Both solutions accepted, with a short note on complexity and the large-input test; push to GitHub for sign-off.',
      visual: { kind: 'terminal', title: 'lab9 tests', lines: ['$ ./lab9', 'kth(4, 2) = 1   ok', 'kth(6, 3) = 0   ok', 'kth(6, 9) = -1  ok', 'cameras = 2     ok', 'path n=1e5: ok'] },
    },
  ],
  recap: [
    'BFS explores by distance and gives unweighted shortest paths; DFS explores by depth.',
    'Components and flood fill: start a fresh DFS from every unvisited cell or node.',
    'Multi-source BFS pushes every source first; one level = one unit of time.',
    'Undirected cycles: a visited neighbour that is not the parent. Directed: an edge to a grey node.',
    'Lab 9: binary lifting answers ancestor queries in O(log n); greedy tree DP places cameras.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Number of Islands (LeetCode 200) with BFS.', 'Find if Path Exists in Graph (LeetCode 1971).'] },
    { level: 'Core', items: ['01 Matrix (LeetCode 542): multi-source BFS from every 0.', 'Course Schedule (LeetCode 207) with three colours.'] },
    { level: 'Stretch', items: ['Word Ladder II (LeetCode 126): return every shortest sequence.', 'Shortest Path Visiting All Nodes (LeetCode 847): BFS over (node, mask).'] },
  ],
  next: {
    cards: [
      { icon: 'LuListOrdered', k: 'Next week', t: 'Bipartite checking, topological sort (DFS and Kahn’s), DAG DP and lab 10.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 9 signed off: 1483 and 968 accepted.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Six courses with prerequisites: in what order can you take them all, and how would you know if you cannot?' },
    ],
  },
};
