// Tier 1 · Advanced DSA (6th sem), week 8: Graphs, applied. Lectures 29–32.
module.exports = {
  weekTitle: 'Graphs, applied',
  outcomes: [
    { icon: 'LuGrid3X3', t: 'Treat a grid as a graph and run BFS or DFS on it with clean bounds checks.' },
    { icon: 'LuRadar', t: 'Use multi-source BFS when many cells start at once, as in rotting oranges.' },
    { icon: 'LuListOrdered', t: 'Produce a topological order with Kahn’s algorithm, and detect when none exists.' },
    { icon: 'LuRefreshCcw', t: 'Detect cycles in directed and undirected graphs, and check whether a graph is bipartite.' },
    { icon: 'LuClipboardCheck', t: 'Sit the mid-semester re-test and review the paper by cause.' },
  ],
  roadmap: [
    { icon: 'LuTriangle', k: 'Week 7', t: 'Heaps and greedy', s: 'Top-k, two heaps, proofs, scheduling.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Graphs, applied', s: 'Grid BFS, topo sort, bipartite; re-test.' },
    { icon: 'LuRoute', k: 'Week 9', t: 'Shortest paths and MST', s: 'Dijkstra variants, Bellman-Ford, union-find.' },
    { icon: 'LuTrophy', k: 'Weeks 10–16', t: 'DP to mock drives', s: 'DP, strings, interviews, end-term.' },
  ],
  body: [
    // ---------------- Lecture 29 ----------------
    { type: 'divider', n: 29, icon: 'LuGrid3X3', topics: ['Grids are graphs', 'Multi-source BFS: rotting oranges', 'Islands with DFS', 'Variants and pitfalls'] },
    {
      type: 'keyidea', icon: 'LuGrid3X3', title: 'A grid is a graph you do not have to build',
      statement: 'Every cell is a node. Its neighbours are the cells up, down, left and right. You never store an adjacency list: you compute neighbours with two direction arrays and a bounds check.',
      sub: 'R × C cells, about 4 edges each: BFS or DFS on a grid is O(R × C).',
    },
    {
      type: 'table', title: 'Which traversal for which grid question',
      head: ['Question', 'Use', 'Why'],
      widths: [0.4, 0.22, 0.38],
      firstBold: true,
      rows: [
        ['Count or measure connected regions', 'DFS or BFS', 'Any full visit works'],
        ['Fewest steps from one cell', 'BFS', 'Levels are distances'],
        ['Fewest steps from many cells at once', 'Multi-source BFS', 'Start with all sources queued'],
        ['Regions touching the border', 'DFS from the border', 'Mark the safe cells first'],
        ['Very large grid (10⁶ cells)', 'BFS or iterative DFS', 'Recursion may overflow the stack'],
      ],
    },
    {
      type: 'diagram', title: 'Rotting oranges: the minute each orange rots',
      visual: { kind: 'grid', rows: [['0', '1', '2'], ['1', '2', '·'], ['·', '3', '4']], colHead: ['c0', 'c1', 'c2'], hot: [[0, 0], [2, 2]], caption: 'Start: the rotten orange at (0, 0). · is an empty cell. The last orange rots at minute 4.' },
      side: { head: 'Multi-source BFS', items: ['Queue every rotten orange at minute 0.', 'Each BFS level is one minute.', 'Count fresh oranges; each infection lowers it.', 'Fresh left at the end → return −1.'] },
    },
    {
      type: 'code', title: 'Rotting oranges, part 1: queue every source', lang: 'cpp', file: 'oranges.cpp',
      code: `int orangesRotting(vector<vector<int>>& g) {
    int R = g.size(), C = g[0].size(), fresh = 0, mins = 0;
    queue<pair<int,int>> q;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            if (g[r][c] == 2) q.push({r, c});    // all sources at once
            else fresh += (g[r][c] == 1);
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    // part 2: BFS, one level per minute`,
      codeW: 8.4,
      points: ['Every rotten cell starts in the queue.', 'Count fresh oranges up front.', 'Direction arrays: down, up, right, left.', 'Mark on push, not on pop.'],
    },
    {
      type: 'code', title: 'Rotting oranges, part 2: BFS by levels', lang: 'cpp', file: 'oranges.cpp',
      code: `    while (!q.empty() && fresh > 0) {
        for (int k = q.size(); k > 0; k--) {      // one level = 1 min
            auto [r, c] = q.front(); q.pop();
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;
                if (g[nr][nc] != 1) continue;
                g[nr][nc] = 2; fresh--; q.push({nr, nc});
            }
        }
        mins++;
    }
    return fresh == 0 ? mins : -1;
}`,
      codeW: 8.4,
      points: ['q.size() is read once per level.', 'Stop when nothing fresh is left.', 'Tested: 4, −1, and 0 for [[0,2]].', 'O(R × C) time and space.'],
    },
    {
      type: 'diagram', title: 'Number of islands: 5 here, largest has 4 cells',
      visual: { kind: 'grid', rows: [['1', '1', '0', '0', '0'], ['1', '1', '0', '0', '1'], ['0', '0', '0', '1', '1'], ['0', '0', '0', '0', '0'], ['1', '0', '1', '0', '1']], colHead: ['0', '1', '2', '3', '4'], hot: [[0, 0], [0, 1], [1, 0], [1, 1]], caption: 'Highlighted: the largest island. Diagonal cells do not connect.' },
      side: { head: 'The pattern', items: ['Scan every cell.', 'A land cell not yet seen starts a new island.', 'DFS sinks the whole island.', 'Count starts; track the biggest size.'] },
    },
    {
      type: 'code', title: 'Islands: count and largest area', lang: 'cpp', file: 'islands.cpp',
      code: `int sink(vector<vector<char>>& g, int r, int c) {
    if (r < 0 || c < 0 || r >= g.size() || c >= g[0].size()) return 0;
    if (g[r][c] != '1') return 0;
    g[r][c] = '0';                                 // visited
    return 1 + sink(g, r+1, c) + sink(g, r-1, c)
             + sink(g, r, c+1) + sink(g, r, c-1);
}
pair<int,int> islands(vector<vector<char>> g) {
    int count = 0, best = 0;
    for (int r = 0; r < g.size(); r++)
        for (int c = 0; c < g[0].size(); c++)
            if (g[r][c] == '1')
                count++, best = max(best, sink(g, r, c));
    return {count, best};
}`,
      codeW: 8.6,
      points: ['sink returns the island’s size.', 'Overwriting with \'0\' is the visited set.', 'Copy g if you must not change input.', 'Tested on the grid: {5, 4}.'],
    },
    {
      type: 'table', title: 'Island variants and the twist each one adds',
      head: ['Problem', 'Twist'],
      widths: [0.34, 0.66],
      firstBold: true,
      rows: [
        ['Max area of island', 'DFS returns a size; keep the maximum'],
        ['Surrounded regions', 'DFS from border Os first; flip the rest'],
        ['Number of closed islands', 'Sink border-touching land, then count'],
        ['Distinct islands', 'Record each island’s path shape as a string; put it in a set'],
        ['Pacific Atlantic water flow', 'Multi-source from each ocean, uphill; intersect the two sets'],
        ['01 matrix (distance to 0)', 'Multi-source BFS from every 0'],
      ],
    },
    {
      type: 'mistakes', title: 'Grid BFS and DFS mistakes',
      items: [
        { bad: 'Marking visited when popping.', fix: 'Mark when pushing, or cells enter twice.' },
        { bad: 'Reading g[nr][nc] before bounds.', fix: 'Check bounds first; then the cell.' },
        { bad: 'Recursive DFS on 1000 × 1000.', fix: 'Use BFS or an explicit stack.' },
        { bad: 'Running BFS from each source.', fix: 'Queue all sources once: O(R × C).' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Why is rotting oranges one BFS, not one BFS per rotten orange?', options: ['It is shorter to write', 'All sources start together, so one queue gives every cell its earliest time', 'DFS would be wrong', 'It uses less memory only'], answer: 1, why: 'Multi-source BFS is O(R × C); one BFS per source multiplies that by the number of sources.' },
        { q: 'The island grid has 5 islands. If diagonal cells also connected, it would have:', options: ['5', '4', '3', '2'], answer: 0, why: 'No two islands touch at a corner: row 3 is all water, and the top islands are two columns apart.' },
      ],
    },
    // ---------------- Lecture 30 ----------------
    { type: 'divider', n: 30, icon: 'LuListOrdered', topics: ['What a topological order is', 'Kahn’s algorithm', 'Course schedule II', 'Alien dictionary'] },
    {
      type: 'keyidea', icon: 'LuListOrdered', title: 'Topological order: every edge points forward',
      statement: 'In a directed graph, an edge u → v means “u before v”. A topological order lists every node so that all edges point forward. It exists exactly when the graph has no cycle.',
      sub: 'Prerequisites, build steps, spreadsheet formulas: any “must come before” problem.',
    },
    {
      type: 'diagram', title: 'Kahn’s algorithm: take nodes nothing points to',
      visual: { kind: 'flow', steps: [{ t: 'Count in-degrees', s: 'edges into each node' }, { t: 'Queue all 0s', s: 'nothing blocks them' }, { t: 'Pop u; output it', s: 'u is placed' }, { t: 'Lower its neighbours', s: 'push any that hit 0' }, { t: 'Output size < n?', s: 'then a cycle exists' }] },
      side: { head: 'Cost and output', items: ['O(V + E) time.', 'Order is not unique.', 'The leftover nodes are on or behind a cycle.', 'A min-heap instead of a queue gives the smallest order.'] },
    },
    {
      type: 'code', title: 'Course schedule II', lang: 'cpp', file: 'courses.cpp',
      code: `vector<int> findOrder(int n, vector<vector<int>>& pre) {
    vector<vector<int>> adj(n);
    vector<int> indeg(n, 0), order;
    for (auto& p : pre) {              // p = {course, prerequisite}
        adj[p[1]].push_back(p[0]);
        indeg[p[0]]++;
    }
    queue<int> q;
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.push(i);
    while (!q.empty()) {
        int u = q.front(); q.pop(); order.push_back(u);
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    return order.size() == n ? order : vector<int>{};
}`,
      codeW: 8.4,
      points: ['Edge direction: prerequisite → course.', 'Empty result means a cycle.', 'Course schedule I: just compare the size.', 'Tested: 0 1 2 3, and {} for a 2-cycle.'],
    },
    {
      type: 'table', title: 'Trace: four courses, four prerequisites',
      head: ['Step', 'Pop', 'In-degrees after (0, 1, 2, 3)', 'Queue', 'Order'],
      widths: [0.12, 0.12, 0.34, 0.18, 0.24],
      firstBold: true,
      rows: [
        ['Start', '—', '0, 1, 1, 2', '0', '—'],
        ['1', '0', '0, 0, 0, 2', '1, 2', '0'],
        ['2', '1', '0, 0, 0, 1', '2', '0 1'],
        ['3', '2', '0, 0, 0, 0', '3', '0 1 2'],
        ['4', '3', '0, 0, 0, 0', '—', '0 1 2 3'],
      ],
      note: 'pre = [[1,0],[2,0],[3,1],[3,2]]. All 4 courses placed, so no cycle. 0 2 1 3 is also valid.',
    },
    {
      type: 'table', title: 'Alien dictionary: compare neighbouring words',
      head: ['Pair', 'First difference', 'Edge learned'],
      widths: [0.34, 0.36, 0.3],
      firstBold: true,
      rows: [
        ['wrt, wrf', 't vs f at position 2', 't → f'],
        ['wrf, er', 'w vs e at position 0', 'w → e'],
        ['er, ett', 'r vs t at position 1', 'r → t'],
        ['ett, rftt', 'e vs r at position 0', 'e → r'],
        ['Order', 'Topological sort of w → e → r → t → f', '“wertf”'],
      ],
      note: 'Only the first differing letter of each pair tells you anything. Later letters carry no order.',
    },
    {
      type: 'code', title: 'Alien dictionary: build the edges', lang: 'cpp', file: 'alien.cpp',
      code: `map<char, set<char>> adj;  map<char, int> indeg;
for (auto& w : words) for (char ch : w) indeg[ch];   // every letter
for (int i = 0; i + 1 < words.size(); i++) {
    string &a = words[i], &b = words[i + 1];
    int j = 0, m = min(a.size(), b.size());
    while (j < m && a[j] == b[j]) j++;
    if (j == m) {
        if (a.size() > b.size()) return "";          // "abc" before "ab"
        continue;
    }
    if (adj[a[j]].insert(b[j]).second) indeg[b[j]]++;
}
// then Kahn's algorithm on adj and indeg, as in course schedule`,
      codeW: 8.6,
      points: ['Add every letter, even with no edges.', 'set stops a duplicate edge counting twice.', 'Prefix rule: longer word first is invalid.', 'Output shorter than the letters → cycle → "".'],
    },
    {
      type: 'compare', title: 'Two ways to sort topologically',
      cols: [
        { head: 'Kahn (BFS, in-degrees)', icon: 'LuListOrdered', tone: 'acc', items: ['Iterative: no recursion depth limits', 'Cycle check: output size < n', 'Easy to get the smallest order with a heap', 'The usual interview choice'] },
        { head: 'DFS post-order', icon: 'LuGitBranch', tone: 'sky', items: ['Push a node after all its descendants', 'Reverse the list at the end', 'Cycle check: meet a grey node', 'Natural when you already have DFS'] },
      ],
      verdict: 'Both are O(V + E). Pick Kahn unless the problem already needs DFS.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Kahn’s algorithm finishes with 5 of 7 nodes in the output. What does that mean?', options: ['The answer is the 5 nodes', 'There is a cycle; no full order exists', 'Two nodes were isolated', 'The queue was too small'], answer: 1, why: 'Nodes on a cycle never reach in-degree 0, so they are never output.' },
        { q: 'words = ["abc", "ab"]. The alien order is:', options: ['"abc"', '"cba"', '"" (invalid)', '"ab"'], answer: 2, why: 'A word cannot come before its own prefix in a sorted dictionary.' },
      ],
    },
    // ---------------- Lecture 31 ----------------
    { type: 'divider', n: 31, icon: 'LuRefreshCcw', topics: ['Directed cycles: three colours', 'Undirected cycles: union-find', 'Bipartite check by colouring', 'Odd cycles'] },
    {
      type: 'code', title: 'Directed cycle: white, grey, black', lang: 'cpp', file: 'cycle.cpp',
      code: `bool dfs(int u, vector<vector<int>>& adj, vector<int>& col) {
    col[u] = 1;                         // grey: on the current path
    for (int v : adj[u]) {
        if (col[v] == 1) return true;   // back edge: a cycle
        if (col[v] == 0 && dfs(v, adj, col)) return true;
    }
    col[u] = 2;                         // black: fully explored
    return false;
}
bool hasCycle(int n, vector<vector<int>>& adj) {
    vector<int> col(n, 0);              // white: not visited
    for (int i = 0; i < n; i++)
        if (col[i] == 0 && dfs(i, adj, col)) return true;
    return false;
}`,
      codeW: 8.4,
      points: ['Grey means “still on the stack”.', 'Meeting black is fine: no cycle there.', 'One visited flag is not enough.', 'Tested: 0→1→2→0 true; a DAG false.'],
    },
    {
      type: 'compare', title: 'Why two colours fail on directed graphs',
      cols: [
        { head: 'Visited flag only', icon: 'LuCircleX', tone: 'bad', items: ['Edges 0→1, 0→2, 1→2', 'DFS: 0, 1, 2; back to 0, then 0→2', '2 is visited → “cycle!”', 'Wrong: this graph is a DAG'] },
        { head: 'Three colours', icon: 'LuCircleCheck', tone: 'good', items: ['When 0→2 is checked, 2 is black', 'Black: finished, not on the path', 'Only grey means a back edge', 'Correct: no cycle'] },
      ],
      verdict: 'In a directed graph, a cycle needs an edge back to a node still on the path.',
    },
    {
      type: 'code', title: 'Undirected cycle with union-find', lang: 'cpp', file: 'dsu.cpp',
      code: `int find(vector<int>& p, int x) {
    return p[x] == x ? x : p[x] = find(p, p[x]);   // path compression
}
bool undirectedCycle(int n, vector<pair<int,int>>& edges) {
    vector<int> p(n);
    iota(p.begin(), p.end(), 0);                    // each node alone
    for (auto [a, b] : edges) {
        int ra = find(p, a), rb = find(p, b);
        if (ra == rb) return true;                  // already joined
        p[ra] = rb;
    }
    return false;
}`,
      codeW: 8.4,
      points: ['An edge inside one set closes a loop.', 'Works from an edge list; no adjacency list.', 'Also: redundant connection problem.', 'Union-find in depth: next week.'],
    },
    {
      type: 'table', title: 'Cycle detection: pick by graph type',
      head: ['Graph', 'Method', 'Signal of a cycle'],
      widths: [0.26, 0.36, 0.38],
      firstBold: true,
      rows: [
        ['Directed', 'DFS with three colours', 'Edge to a grey node'],
        ['Directed', 'Kahn’s algorithm', 'Fewer than n nodes output'],
        ['Undirected', 'DFS with a parent', 'Visited neighbour that is not the parent'],
        ['Undirected', 'Union-find on edges', 'Both ends already in one set'],
      ],
    },
    {
      type: 'keyidea', icon: 'LuSplit', title: 'Bipartite: two colours, no clash',
      statement: 'A graph is bipartite if you can colour every node red or blue so that every edge joins two different colours. That is possible exactly when the graph has no cycle of odd length.',
      sub: 'Teams with dislikes, students and projects, jobs and machines: two sides, edges only across.',
    },
    {
      type: 'diagram', title: 'A square is bipartite; a triangle is not',
      visual: { kind: 'boxes', nodes: [
        { id: 'a0', x: 4, y: 8, w: 18, h: 18, t: '0', s: 'red', tone: 'acc' },
        { id: 'a1', x: 30, y: 8, w: 18, h: 18, t: '1', s: 'blue', tone: 'sky' },
        { id: 'a2', x: 30, y: 64, w: 18, h: 18, t: '2', s: 'red', tone: 'acc' },
        { id: 'a3', x: 4, y: 64, w: 18, h: 18, t: '3', s: 'blue', tone: 'sky' },
        { id: 'b0', x: 70, y: 8, w: 18, h: 18, t: 'A', s: 'red', tone: 'acc' },
        { id: 'b1', x: 56, y: 64, w: 18, h: 18, t: 'B', s: 'blue', tone: 'sky' },
        { id: 'b2', x: 82, y: 64, w: 18, h: 18, t: 'C', s: 'clash', tone: 'bad' },
      ], edges: [{ a: 'a0', b: 'a1' }, { a: 'a1', b: 'a2' }, { a: 'a2', b: 'a3' }, { a: 'a3', b: 'a0' }, { a: 'b0', b: 'b1' }, { a: 'b1', b: 'b2' }, { a: 'b0', b: 'b2' }] },
      side: { head: 'Reading it', items: ['Square: 4 edges, an even cycle.', 'Colours alternate all the way round.', 'Triangle: 3 edges, an odd cycle.', 'C must differ from both A and B: impossible.'] },
    },
    {
      type: 'code', title: 'Is the graph bipartite?', lang: 'cpp', file: 'bipartite.cpp',
      code: `bool isBipartite(vector<vector<int>>& g) {
    int n = g.size();
    vector<int> color(n, -1);
    for (int s = 0; s < n; s++) {           // every component
        if (color[s] != -1) continue;
        queue<int> q; q.push(s); color[s] = 0;
        while (!q.empty()) {
            int u = q.front(); q.pop();
            for (int v : g[u]) {
                if (color[v] == -1) { color[v] = 1 - color[u]; q.push(v); }
                else if (color[v] == color[u]) return false;
            }
        }
    }
    return true;
}`,
      codeW: 8.6,
      points: ['Loop over all starts: graphs can be split.', 'Neighbour gets the other colour.', 'Same colour on an edge → not bipartite.', 'Tested: square true; with a diagonal false.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'Edges 0→1, 0→2, 1→2 (directed). A DFS with only a visited flag reports:', options: ['No cycle, correctly', 'A cycle, wrongly', 'A crash', 'A bipartite graph'], answer: 1, why: 'Node 2 is visited but finished (black); only a grey node means a cycle.' },
        { q: 'A graph has a cycle of length 5. Is it bipartite?', options: ['Yes', 'No', 'Only if it is directed', 'Depends on the start node'], answer: 1, why: 'Any odd cycle makes two-colouring impossible.' },
      ],
    },
    // ---------------- Lecture 32 ----------------
    { type: 'divider', n: 32, icon: 'LuClipboardCheck', topics: ['Re-test format', 'Time plan', 'Reviewing the paper', 'Track review'] },
    {
      type: 'table', title: 'Mid-semester re-test: the format',
      head: ['Part', 'What', 'Time'],
      widths: [0.22, 0.58, 0.2],
      firstBold: true,
      rows: [
        ['Section A', 'MCQs: complexity, output, which structure or pattern', '20 min'],
        ['Section B', 'Coding: 3 problems, medium to hard, hidden tests', '70 min'],
        ['Covers', 'Weeks 1–8: arrays to graphs, heaps and greedy', '–'],
        ['Rules', 'AI-free, no notes, C++, Java or Python', '–'],
        ['Results', 'Used to review Product and Mass-recruiter tracks', '–'],
      ],
      note: 'Same conditions as a recruiter online assessment.',
    },
    {
      type: 'table', title: 'Pattern summary: graphs, applied',
      head: ['If the problem says', 'Reach for', 'Cost'],
      widths: [0.4, 0.36, 0.24],
      firstBold: true,
      rows: [
        ['Spreads from many cells at once', 'Multi-source BFS', 'O(R × C)'],
        ['Count or size regions in a grid', 'DFS or BFS flood fill', 'O(R × C)'],
        ['Order with prerequisites', 'Kahn’s algorithm', 'O(V + E)'],
        ['Can all tasks finish?', 'Cycle check (Kahn or 3 colours)', 'O(V + E)'],
        ['Split into two groups', 'BFS two-colouring', 'O(V + E)'],
        ['Edge list; does it form a loop?', 'Union-find', 'About O(E)'],
      ],
    },
    {
      type: 'steps', title: 'A time plan for the coding section',
      steps: [
        { icon: 'LuBookOpen', head: 'Read all three', text: '5 min; note constraints.' },
        { icon: 'LuTarget', head: 'Easiest first', text: 'Bank a full solve early.' },
        { icon: 'LuFlaskConical', head: 'Test edges', text: 'Empty, one node, a cycle.' },
        { icon: 'LuTimer', head: 'Cut losses', text: 'Stuck 15 min? Next problem.' },
      ],
    },
    {
      type: 'table', title: 'Reviewing the paper: sort every miss by cause',
      head: ['Cause', 'Example', 'Fix for next time'],
      widths: [0.2, 0.42, 0.38],
      firstBold: true,
      rows: [
        ['Pattern', 'Did not see multi-source BFS', 'Add it to the pattern sheet; 3 more problems'],
        ['Bug', 'Marked visited on pop; TLE', 'Checklist line: mark on push'],
        ['Edge case', 'Forgot disconnected components', 'Always loop over every start node'],
        ['Time', 'Spent 40 min on problem 1', 'Hard 15-minute cut-off'],
      ],
    },
    {
      type: 'cards', title: 'Track review after the re-test',
      cards: [
        { icon: 'LuRocket', head: 'Product track', text: 'Harder sets; bitmask DP, segment trees.' },
        { icon: 'LuUsers', head: 'Mass-recruiter track', text: 'Speed and accuracy on medium sets.', tone: 'sky' },
        { icon: 'LuArrowLeftRight', head: 'Moves', text: 'Scores can move you either way.', tone: 'warn' },
        { icon: 'LuMessageSquare', head: 'One-to-one', text: 'Each student gets a revision plan.', tone: 'good' },
      ],
    },
    {
      type: 'lab', title: 'Graph set and re-test review', ref: 'L29–L32 practice', time: '60 min',
      goal: 'Solve the week’s graph set, then review your re-test paper by cause and upsolve every miss.',
      steps: [
        'Rotting oranges and max area of island without notes.',
        'Course schedule II and alien dictionary, with edge cases.',
        'Is graph bipartite; redundant connection with union-find.',
        'Re-test review: one row per miss, with cause and fix.',
      ],
      deliver: 'Graph set submitted; re-test reviewed and every miss upsolved.',
      visual: { kind: 'terminal', title: 'retest-review.md', lines: ['Q1 grid BFS     solved', 'Q2 topo sort    bug', '  fix: empty on cycle', 'Q3 bipartite    pattern', '  fix: odd cycle rule', 'track: Product (kept)'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'You are 15 minutes into problem 2 with no progress. Best move?', options: ['Keep going', 'Move to problem 3; come back later', 'Restart problem 1', 'Leave the test'], answer: 1, why: 'A fixed cut-off protects the time you need for the problems you can solve.' },
        { q: '“Tasks with dependencies; can they all be done?” Which pattern?', options: ['Multi-source BFS', 'Cycle detection on a directed graph', 'Bipartite check', 'Binary search'], answer: 1, why: 'All tasks can finish exactly when the dependency graph has no cycle.' },
      ],
    },
  ],
  recap: [
    'A grid is a graph: neighbours come from direction arrays and a bounds check; mark on push.',
    'Multi-source BFS queues every source at once; each level is one step of time or distance.',
    'Kahn’s algorithm outputs nodes with in-degree 0; fewer than n output means a cycle.',
    'Directed cycles need three colours; undirected cycles fall to a parent check or union-find.',
    'Bipartite means two-colourable, which means no odd cycle; BFS colouring checks it.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Flood fill.', 'Course schedule I.'] },
    { level: 'Core', items: ['Rotting oranges; 01 matrix.', 'Alien dictionary; bipartite.'] },
    { level: 'Stretch', items: ['Pacific Atlantic water flow.', 'Possible bipartition.'] },
  ],
  next: {
    cards: [
      { icon: 'LuRoute', k: 'Next week', t: 'Shortest paths and MST: Dijkstra variants, Bellman-Ford, Floyd-Warshall, Kruskal, Prim and union-find.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Mid-semester re-test sat and reviewed; tracks confirmed.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Revise priority_queue with pairs and a custom comparator.' },
    ],
  },
};
