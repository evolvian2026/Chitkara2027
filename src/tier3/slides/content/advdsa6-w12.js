// Advanced Data Structures, week 12: MST variations, Dijkstra, 0-1 BFS and minimum-effort paths. Sessions 23–24.
const NODES = [
  { id: 'a', x: 0, y: 0, w: 14, h: 20, t: 'A', tone: 'acc' },
  { id: 'b', x: 43, y: 0, w: 14, h: 20, t: 'B', tone: 'acc' },
  { id: 'c', x: 86, y: 0, w: 14, h: 20, t: 'C', tone: 'acc' },
  { id: 'd', x: 0, y: 78, w: 14, h: 20, t: 'D', tone: 'acc' },
  { id: 'e', x: 43, y: 78, w: 14, h: 20, t: 'E', tone: 'acc' },
  { id: 'f', x: 86, y: 78, w: 14, h: 20, t: 'F', tone: 'acc' },
];

module.exports = {
  weekTitle: 'Shortest paths: Dijkstra and 0-1 BFS',
  outcomes: [
    { icon: 'LuNetwork', t: 'Solve MST variations: dense graphs, critical edges and the second-best MST.' },
    { icon: 'LuRoute', t: 'Implement Dijkstra’s algorithm with a min-heap, lazy deletion and path recovery.' },
    { icon: 'LuArrowLeftRight', t: 'Use 0-1 BFS with a deque when every edge weighs 0 or 1.' },
    { icon: 'LuMountain', t: 'Model grid problems such as minimum effort as shortest paths.' },
    { icon: 'LuFlaskConical', t: 'Complete lab 12: network connectivity and accounts merge with DSU (LeetCode 1319, 721).' },
  ],
  roadmap: [
    { icon: 'LuMerge', k: 'Week 11', t: 'DSU and MST', s: 'Union-find, Kruskal, Prim, cut property.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Shortest paths', s: 'MST variations, Dijkstra, 0-1 BFS.' },
    { icon: 'LuWaypoints', k: 'Week 13', t: 'More graph algorithms', s: 'Bellman-Ford, Floyd-Warshall, bridges.' },
    { icon: 'LuFlaskConical', k: 'Lab 12', t: 'DSU problems', s: 'LeetCode 1319 and 721.' },
  ],
  body: [
    // ---------------- Session 23 ----------------
    { type: 'divider', n: 23, icon: 'LuRoute', topics: ['Minimum cost to connect points', 'Critical and pseudo-critical edges', 'The second-best MST', 'Dijkstra with a priority queue', 'Lazy deletion and printing the path'] },
    {
      type: 'code', title: 'Min cost to connect points: Prim on a dense graph', lang: 'cpp', file: 'connect_points.cpp',
      code: `// LeetCode 1584: every pair is an edge (Manhattan distance).
// E = n^2, so Prim without a heap is O(n^2) and fastest here.
int minCostConnectPoints(vector<vector<int>>& p) {
    int n = p.size(), total = 0;
    vector<int> best(n, INT_MAX);  // cheapest edge into the tree
    vector<bool> in(n, false);
    best[0] = 0;
    for (int it = 0; it < n; ++it) {
        int u = -1;
        for (int v = 0; v < n; ++v)  // closest node outside
            if (!in[v] && (u < 0 || best[v] < best[u])) u = v;
        in[u] = true;
        total += best[u];
        for (int v = 0; v < n; ++v) {
            int d = abs(p[u][0] - p[v][0]) + abs(p[u][1] - p[v][1]);
            if (!in[v] && d < best[v]) best[v] = d;
        }
    }
    return total;
}`,
      codeW: 8.4,
      points: ['No edge list is ever built.', 'best[] plays the role of the heap.', 'Kruskal would sort n² edges: O(n² log n).'],
    },
    {
      type: 'table', title: 'Which MST algorithm for which graph?',
      head: ['Graph', 'Best choice', 'Time', 'Why'],
      widths: [0.22, 0.24, 0.2, 0.34],
      rows: [
        ['Sparse, edge list given', 'Kruskal + DSU', 'O(E log E)', 'Sorting dominates; DSU is near O(1)'],
        ['Sparse, adjacency list', 'Prim + min-heap', 'O(E log V)', 'Grows one tree from any start'],
        ['Dense or complete', 'Prim, array scan', 'O(V²)', 'No heap; no n² edge list'],
        ['Edges arrive in order', 'Kruskal', 'O(E α(V))', 'Already sorted: skip the sort'],
      ],
      note: 'All three give the same total weight; with ties they may choose different edges.',
    },
    {
      type: 'table', title: 'MST variations you will meet',
      head: ['Problem', 'Idea'],
      widths: [0.3, 0.7],
      rows: [
        ['Critical edge', 'Removing it makes the MST heavier (or the graph disconnected)'],
        ['Pseudo-critical edge', 'Not critical, but some MST uses it: forcing it in keeps the weight'],
        ['Must include edge e', 'Unite e’s ends first, add its weight, then run Kruskal'],
        ['Maximum spanning tree', 'Sort edges heaviest first; same Kruskal'],
        ['Second-best MST', 'Swap one non-tree edge for the heaviest tree edge on its cycle'],
      ],
      note: 'Each variation reuses last week’s DSU and Kruskal with one small change.',
    },
    {
      type: 'code', title: 'Critical and pseudo-critical edges', lang: 'cpp', file: 'critical_edges.cpp',
      code: `// LeetCode 1489. e[i] = {w, u, v, original index}, sorted by w.
// MST weight, skipping or forcing one edge; INT_MAX if split.
int mst(int n, vector<array<int, 4>>& e, int skip, int force) {
    DSU d(n);
    int w = 0, used = 0;
    if (force >= 0) {
        d.unite(e[force][1], e[force][2]);
        w += e[force][0]; used = 1;
    }
    for (int i = 0; i < (int)e.size(); ++i) {
        if (i == skip || !d.unite(e[i][1], e[i][2])) continue;
        w += e[i][0]; ++used;
    }
    return used == n - 1 ? w : INT_MAX;
}

int base = mst(n, e, -1, -1);
for (int i = 0; i < m; ++i)
    if (mst(n, e, i, -1) > base) critical.push_back(e[i][3]);
    else if (mst(n, e, -1, i) == base) pseudo.push_back(e[i][3]);`,
      codeW: 8.4,
      points: ['Two Kruskal runs per edge: O(E² α).', 'Fine for E ≤ 200 as in the problem.', 'Sort once, keep the original index.'],
    },
    {
      type: 'table', title: 'Second-best MST on last week’s graph',
      head: ['Non-tree edge', 'Tree path it closes', 'Heaviest on path', 'New total'],
      widths: [0.2, 0.32, 0.22, 0.26],
      rows: [
        ['D–E (5)', 'D–A–B–E: 2, 4, 3', '4', '16 + 5 − 4 = 17'],
        ['B–F (7)', 'B–E–F: 3, 6', '6', '16 + 7 − 6 = 17'],
        ['B–C (8)', 'B–E–F–C: 3, 6, 1', '6', '16 + 8 − 6 = 18'],
      ],
      note: 'Second-best = min over non-tree edges = 17. Precompute the max edge on every tree path with a DFS from each node: O(V²).',
    },
    {
      type: 'keyidea', icon: 'LuRoute',
      statement: 'Dijkstra’s algorithm is BFS with a priority queue. It always settles the unsettled node with the smallest tentative distance. With non-negative weights no later path can be shorter, so that distance is final, and we relax its edges.',
      sub: 'Answer to last week’s question: BFS counts edges, so one heavy edge can beat three light ones. Dijkstra orders by total weight instead.',
    },
    {
      type: 'diagram', title: 'Our example graph, source A',
      visual: { kind: 'boxes', nodes: NODES, edges: [
        { a: 'a', b: 'b', t: '4', noHead: true, dash: true },
        { a: 'a', b: 'd', t: '2', noHead: true, tone: 'good' },
        { a: 'd', b: 'b', t: '1', noHead: true, tone: 'good' },
        { a: 'b', b: 'c', t: '8', noHead: true, dash: true },
        { a: 'b', b: 'e', t: '3', noHead: true, tone: 'good' },
        { a: 'd', b: 'e', t: '7', noHead: true, dash: true },
        { a: 'e', b: 'f', t: '1', noHead: true, tone: 'good' },
        { a: 'c', b: 'f', t: '2', noHead: true, tone: 'good' },
      ] },
      side: { head: 'Shortest distances', items: ['A 0, D 2, B 3, E 6, F 7, C 9.', 'Green: the shortest-path tree.', 'A→B direct (4) loses to A→D→B (3).', 'C: 9 via F beats 11 via B–C.'] },
    },
    {
      type: 'table', title: 'Tracing Dijkstra from A',
      head: ['Pop', 'Action', 'Updates', 'Heap afterwards'],
      widths: [0.14, 0.2, 0.3, 0.36],
      rows: [
        ['(0, A)', 'Settle A', 'B = 4, D = 2', '(2,D) (4,B)'],
        ['(2, D)', 'Settle D', 'B 4 → 3, E = 9', '(3,B) (4,B) (9,E)'],
        ['(3, B)', 'Settle B', 'E 9 → 6, C = 11', '(4,B) (6,E) (9,E) (11,C)'],
        ['(4, B)', 'Stale: skip', '—', '(6,E) (9,E) (11,C)'],
        ['(6, E)', 'Settle E', 'F = 7', '(7,F) (9,E) (11,C)'],
        ['(7, F)', 'Settle F', 'C 11 → 9', '(9,C) (9,E) (11,C)'],
        ['(9, C)', 'Settle C', '—', 'Only stale entries remain'],
      ],
      note: 'Lazy deletion: old entries stay in the heap and are skipped when popped, because d > dist[u].',
    },
    {
      type: 'code', title: 'Dijkstra with a min-heap and lazy deletion', lang: 'cpp', file: 'dijkstra.cpp',
      code: `using Adj = vector<vector<pair<int, int>>>;  // u -> {v, w}

vector<long long> dijkstra(const Adj& g, int src,
                           vector<int>& parent) {
    int n = g.size();
    vector<long long> dist(n, LLONG_MAX);
    parent.assign(n, -1);
    priority_queue<pair<long long, int>,
                   vector<pair<long long, int>>,
                   greater<>> pq;                 // min-heap
    dist[src] = 0; pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;                // stale entry
        for (auto [v, w] : g[u])
            if (d + w < dist[v]) {
                dist[v] = d + w; parent[v] = u;
                pq.push({dist[v], v});
            }
    }
    return dist;
}`,
      codeW: 8.4,
      points: ['O((V + E) log V) time.', 'long long avoids overflow on sums.', 'parent[v] records the last relaxation.'],
    },
    {
      type: 'code', title: 'Printing the shortest path', lang: 'cpp', file: 'path.cpp',
      code: `vector<int> pathTo(int t, const vector<int>& parent,
                   const vector<long long>& dist) {
    if (dist[t] == LLONG_MAX) return {};      // unreachable
    vector<int> path;
    for (int v = t; v != -1; v = parent[v]) path.push_back(v);
    reverse(path.begin(), path.end());
    return path;
}

// example graph, A..F = 0..5, source A
vector<int> parent;
auto dist = dijkstra(g, 0, parent);
auto p = pathTo(2, parent, dist);             // to C
// dist[C] = 9, p = A D B E F C`,
      points: ['Follow parents back to the source.', 'Reverse to read source → target.', 'Check reachability first.'],
    },
    {
      type: 'compare', title: 'Lazy deletion or decrease-key?', vs: true,
      cols: [
        { head: 'priority_queue + lazy deletion', icon: 'LuLayers', tone: 'good', items: ['Push a new entry on every improvement', 'Skip stale entries when popped', 'Heap can hold up to E entries', 'Simple, fast: the contest default'] },
        { head: 'set<pair> + decrease-key', icon: 'LuListOrdered', tone: 'sky', items: ['Erase the old {dist, v}, insert the new', 'At most V entries at a time', 'begin() gives the minimum', 'More code, larger constant factor'] },
      ],
      verdict: 'Both are O((V + E) log V). Use priority_queue with the stale check unless memory is tight.',
    },
    {
      type: 'code', title: 'Network delay time', lang: 'cpp', file: 'network_delay.cpp',
      code: `// LeetCode 743: times[i] = {u, v, w}, nodes 1..n, source k.
// Time until every node hears it, or -1.
int networkDelayTime(vector<vector<int>>& times, int n, int k) {
    Adj g(n + 1);
    for (auto& t : times) g[t[0]].push_back({t[1], t[2]});
    vector<int> parent;
    auto dist = dijkstra(g, k, parent);
    long long worst = 0;
    for (int v = 1; v <= n; ++v) {
        if (dist[v] == LLONG_MAX) return -1;  // never reached
        worst = max(worst, dist[v]);
    }
    return (int)worst;
}
// [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2  ->  2`,
      points: ['Directed edges: push one way only.', 'Answer = farthest shortest distance.', 'Index 0 is unused: start the loop at 1.'],
    },
    {
      type: 'mistakes', title: 'Dijkstra mistakes',
      items: [
        { bad: 'Running Dijkstra with a negative edge.', fix: 'A settled node can later get shorter. Use Bellman-Ford (week 13).' },
        { bad: 'A max-heap: priority_queue<pair<int,int>> by default.', fix: 'Add greater<> or push negated distances.' },
        { bad: 'No stale check: if (d > dist[u]) continue;', fix: 'Old entries are relaxed again: still correct, but can blow up to O(E²).' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why can Dijkstra finalise the node it pops?', options: ['It has the most edges', 'No path through unsettled nodes can be shorter', 'Edges are sorted', 'It is the source'], answer: 1, why: 'All other paths already cost at least as much, and weights are ≥ 0.' },
      { q: 'For 2,000 points with all pairs as edges, the best MST approach is…', options: ['Kruskal on n² edges', 'Prim with an O(n²) array scan', 'BFS', 'Dijkstra'], answer: 1, why: 'Dense graph: O(V²) beats O(E log E).' },
    ] },

    // ---------------- Session 24 ----------------
    { type: 'divider', n: 24, icon: 'LuArrowLeftRight', topics: ['0-1 BFS with a deque', 'Minimum cost to make a valid path', 'Minimum effort path', 'BFS, 0-1 BFS or Dijkstra?', 'Lab 12: DSU problems'] },
    {
      type: 'keyidea', icon: 'LuArrowLeftRight',
      statement: 'When every edge weighs 0 or 1, a deque replaces the heap. A 0-edge leads to a node at the same distance, so push it to the front; a 1-edge leads one step further, so push it to the back. The deque stays sorted, and the whole search is O(V + E).',
      sub: 'Think of BFS that lets free moves jump the queue.',
    },
    {
      type: 'code', title: '0-1 BFS', lang: 'cpp', file: 'zero_one_bfs.cpp',
      code: `// shortest paths when every weight is 0 or 1: O(V + E)
vector<int> zeroOneBFS(const Adj& g, int src) {
    vector<int> dist(g.size(), INT_MAX);
    deque<int> dq;
    dist[src] = 0;
    dq.push_back(src);
    while (!dq.empty()) {
        int u = dq.front(); dq.pop_front();
        for (auto [v, w] : g[u]) {
            if (dist[u] + w >= dist[v]) continue;
            dist[v] = dist[u] + w;
            if (w == 0) dq.push_front(v);     // same distance
            else        dq.push_back(v);      // one more
        }
    }
    return dist;
}`,
      points: ['Front holds distance d, back d + 1.', 'A node may be pushed twice: harmless.', 'No log factor.'],
    },
    {
      type: 'diagram', title: 'Minimum cost to make a valid path',
      visual: { kind: 'grid', rows: [['→', '→', '→', '→'], ['←', '←', '←', '←'], ['→', '→', '→', '→'], ['←', '←', '←', '←']], hot: [[0, 3], [1, 0], [2, 3]], caption: 'Change 3 arrows to ↓: cost 3' },
      side: { head: 'LeetCode 1368', items: ['Each cell points to a neighbour.', 'Following the arrow costs 0.', 'Changing it costs 1, once.', 'Cheapest route from top-left to bottom-right.'] },
    },
    {
      type: 'code', title: 'LeetCode 1368 with 0-1 BFS', lang: 'cpp', file: 'min_cost_grid.cpp',
      code: `// arrows: 1 right, 2 left, 3 down, 4 up
int minCost(vector<vector<int>>& grid) {
    int m = grid.size(), n = grid[0].size();
    int dr[] = {0, 0, 0, 1, -1}, dc[] = {0, 1, -1, 0, 0};
    vector<vector<int>> dist(m, vector<int>(n, INT_MAX));
    deque<pair<int, int>> dq;
    dist[0][0] = 0; dq.push_back({0, 0});
    while (!dq.empty()) {
        auto [r, c] = dq.front(); dq.pop_front();
        for (int k = 1; k <= 4; ++k) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nc < 0 || nr >= m || nc >= n) continue;
            int w = grid[r][c] == k ? 0 : 1;  // follow or change
            if (dist[r][c] + w >= dist[nr][nc]) continue;
            dist[nr][nc] = dist[r][c] + w;
            if (w) dq.push_back({nr, nc});
            else   dq.push_front({nr, nc});
        }
    }
    return dist[m - 1][n - 1];
}`,
      codeW: 8.4,
      points: ['Cells are nodes; 4 edges each.', 'Weight 0 if the arrow already points there.', 'O(m·n) time.'],
    },
    {
      type: 'diagram', title: 'Minimum effort path',
      visual: { kind: 'grid', rows: [[1, 2, 2], [3, 8, 2], [5, 3, 5]], hot: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], caption: 'Path 1 3 5 3 5: biggest step 2' },
      side: { head: 'LeetCode 1631', items: ['Effort = the largest height step on the path.', 'Minimise that maximum.', 'Path cost is max, not sum.', 'Dijkstra still works: it never decreases.'] },
    },
    {
      type: 'code', title: 'Minimum effort as Dijkstra on a grid', lang: 'cpp', file: 'min_effort.cpp',
      code: `int minimumEffortPath(vector<vector<int>>& h) {
    int m = h.size(), n = h[0].size();
    vector<vector<int>> eff(m, vector<int>(n, INT_MAX));
    priority_queue<array<int, 3>, vector<array<int, 3>>,
                   greater<>> pq;  // {effort, r, c}
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    eff[0][0] = 0; pq.push({0, 0, 0});
    while (!pq.empty()) {
        auto [e, r, c] = pq.top(); pq.pop();
        if (r == m - 1 && c == n - 1) return e;  // settled: done
        if (e > eff[r][c]) continue;
        for (int k = 0; k < 4; ++k) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nc < 0 || nr >= m || nc >= n) continue;
            int ne = max(e, abs(h[nr][nc] - h[r][c]));
            if (ne >= eff[nr][nc]) continue;
            eff[nr][nc] = ne;
            pq.push({ne, nr, nc});
        }
    }
    return 0;
}`,
      codeW: 8.4,
      points: ['max(e, step) replaces d + w.', 'Stop when the target is popped.', 'Alternative: binary search on effort + BFS.'],
    },
    {
      type: 'table', title: 'Choosing a shortest-path algorithm',
      head: ['Edge weights', 'Algorithm', 'Structure', 'Time'],
      widths: [0.3, 0.26, 0.18, 0.26],
      rows: [
        ['All equal (unweighted)', 'BFS', 'Queue', 'O(V + E)'],
        ['Only 0 and 1', '0-1 BFS', 'Deque', 'O(V + E)'],
        ['Non-negative', 'Dijkstra', 'Min-heap', 'O((V + E) log V)'],
        ['Negative, no negative cycle', 'Bellman-Ford (week 13)', 'Edge list', 'O(V·E)'],
        ['All pairs, small V', 'Floyd-Warshall (week 13)', 'Matrix', 'O(V³)'],
      ],
      note: 'Pick the simplest algorithm the weights allow. A path cost built with max or min instead of + can still use Dijkstra if it never decreases.',
    },
    {
      type: 'code', title: 'Lab 12: making the network connected', lang: 'cpp', file: 'make_connected.cpp',
      code: `// LeetCode 1319: fewest cable moves to connect n computers
int makeConnected(int n, vector<vector<int>>& connections) {
    if ((int)connections.size() < n - 1) return -1;  // too few
    DSU d(n);
    int groups = n;
    for (auto& c : connections)
        if (d.unite(c[0], c[1])) --groups;  // else: spare cable
    return groups - 1;  // one move per join
}

// n = 4, [[0,1],[0,2],[1,2]]                  ->  1
// n = 6, [[0,1],[0,2],[0,3],[1,2],[1,3]]      ->  2
// n = 6, [[0,1],[0,2],[0,3],[1,2]]            -> -1`,
      points: ['n − 1 cables are needed in total.', 'Each redundant cable can be moved.', 'Answer = number of groups − 1.'],
    },
    {
      type: 'steps', title: 'Lab 12 plan',
      steps: [
        { icon: 'LuMerge', head: 'DSU', text: 'Reuse your week 11 DSU with union by size and path compression.' },
        { icon: 'LuCable', head: '1319', text: 'Count groups while uniting; check the n − 1 cable rule first.' },
        { icon: 'LuMail', head: '721', text: 'Accounts merge: unite by shared e-mail, then group and sort.' },
        { icon: 'LuTestTube', head: 'Test', text: 'Single node, already connected, too few cables, one big account.' },
      ],
    },
    {
      type: 'mistakes', title: '0-1 BFS and grid mistakes',
      items: [
        { bad: 'Plain BFS on a 0/1 grid with a visited array.', fix: 'A node first reached by a 1-edge may later be reached by a 0-path. Compare distances instead.' },
        { bad: 'Summing steps for minimum effort.', fix: 'The cost is the largest step on the path: use max(e, step).' },
        { bad: 'In 1319, returning groups instead of groups − 1.', fix: 'k groups need k − 1 joins.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In 0-1 BFS, a node reached by a 0-weight edge goes…', options: ['To the back', 'To the front', 'Into a heap', 'Nowhere'], answer: 1, why: 'Same distance as the current node: it belongs at the front.' },
      { q: '5 computers, 6 cables, 2 groups. Moves needed?', options: ['0', '1', '2', '-1'], answer: 1, why: 'Enough cables; 2 groups need 1 join.' },
    ] },
    {
      type: 'lab', title: 'Lab 12: DSU for connectivity and accounts', ref: 'T36 · Lab 12', time: '2 hours',
      goal: 'Solve Number of Operations to Make Network Connected and Accounts Merge with your DSU, then time Dijkstra against 0-1 BFS on a 0/1 grid.',
      steps: [
        'LeetCode 1319 with DSU and a group counter.',
        'LeetCode 721: unite accounts by shared e-mail.',
        'Test the edge cases from the lab plan.',
        'Bonus: 1368 with 0-1 BFS and with Dijkstra; compare.',
      ],
      deliver: 'Both solutions accepted, a test log and complexities noted; push to GitHub for trainer sign-off.',
      visual: { kind: 'terminal', title: 'lab12 tests', lines: ['$ ./lab12', '1319 n=4         1', '1319 n=6 short   -1', '721  4 accounts  3 merged', '1368 0-1 BFS     3   (12 ms)', '1368 dijkstra    3   (31 ms)'] },
    },
  ],
  recap: [
    'Dense graphs favour Prim’s O(V²) scan; critical edges and the second-best MST reuse Kruskal with one change.',
    'Dijkstra settles the closest unsettled node; it needs non-negative weights.',
    'Use a min-heap with a stale check (lazy deletion) and a parent array to print the path.',
    '0-1 BFS: front for 0-edges, back for 1-edges, O(V + E) with a deque.',
    'Grid problems are graphs: minimum effort is Dijkstra with max instead of +.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Path With Maximum Probability (LeetCode 1514).', 'Minimum Obstacle Removal to Reach Corner (LeetCode 2290) with 0-1 BFS.'] },
    { level: 'Core', items: ['Number of Ways to Arrive at Destination (LeetCode 1976).', 'Swim in Rising Water (LeetCode 778).'] },
    { level: 'Stretch', items: ['Cheapest Flights Within K Stops (LeetCode 787): why plain Dijkstra fails.', 'Second-best MST with binary lifting in O(E log V).'] },
  ],
  next: {
    cards: [
      { icon: 'LuWaypoints', k: 'Next week', t: 'Bellman-Ford and negative cycles, Floyd-Warshall for all pairs, then bridges and articulation points.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 12 signed off: LeetCode 1319 and 721.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Find a three-node graph with one negative edge where Dijkstra gives the wrong answer.' },
    ],
  },
};
