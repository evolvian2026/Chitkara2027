// Advanced Data Structures, week 11: disjoint set union and minimum spanning trees. Sessions 21–22.
module.exports = {
  weekTitle: 'Union-find and minimum spanning trees',
  outcomes: [
    { icon: 'LuMerge', t: 'Implement disjoint set union with union by size and path compression.' },
    { icon: 'LuGauge', t: 'Explain why each operation costs near-constant amortised time.' },
    { icon: 'LuLink', t: 'Solve connectivity problems with DSU: provinces, redundant connection, accounts merge.' },
    { icon: 'LuNetwork', t: 'Build a minimum spanning tree with Kruskal’s and Prim’s algorithms and justify them with the cut property.' },
    { icon: 'LuFlaskConical', t: 'Complete lab 11: bipartite check and course order (LeetCode 785, 210).' },
  ],
  roadmap: [
    { icon: 'LuSplit', k: 'Week 10', t: 'Bipartite and topological sort', s: 'Two-colouring, Kahn’s algorithm, DAG DP.' },
    { icon: 'LuMapPin', k: 'This week', t: 'DSU and MST', s: 'Union-find, Kruskal, Prim, cut property.' },
    { icon: 'LuRoute', k: 'Week 12', t: 'Shortest paths', s: 'MST variations, Dijkstra, 0-1 BFS.' },
    { icon: 'LuFlaskConical', k: 'Lab 11', t: 'Graph checks', s: 'LeetCode 785 and 210.' },
  ],
  body: [
    // ---------------- Session 21 ----------------
    { type: 'divider', n: 21, icon: 'LuMerge', topics: ['Disjoint sets: find and union', 'Union by size and path compression', 'Amortised cost', 'Provinces, redundant connection, accounts merge'] },
    {
      type: 'keyidea', icon: 'LuMerge',
      statement: 'Disjoint set union keeps items in groups that never overlap. It answers two questions fast: which group is x in (find), and merge the groups of x and y (union). Each group is a tree; its root names the group.',
      sub: 'Two items are connected exactly when find(x) == find(y). Edges can be added at any time; they are never removed.',
    },
    {
      type: 'diagram', title: 'Each group is a tree of parent links',
      visual: { kind: 'boxes', nodes: [
        { id: 'r1', x: 14, y: 0, w: 16, h: 20, t: '0', s: 'root', tone: 'acc' },
        { id: 'a', x: 0, y: 40, w: 14, h: 20, t: '1' },
        { id: 'b', x: 30, y: 40, w: 14, h: 20, t: '2' },
        { id: 'c', x: 30, y: 78, w: 14, h: 20, t: '3' },
        { id: 'r2', x: 66, y: 0, w: 16, h: 20, t: '4', s: 'root', tone: 'acc' },
        { id: 'd', x: 58, y: 40, w: 14, h: 20, t: '5' },
        { id: 'e', x: 82, y: 40, w: 14, h: 20, t: '6' },
      ], edges: [{ a: 'a', b: 'r1' }, { a: 'b', b: 'r1' }, { a: 'c', b: 'b' }, { a: 'd', b: 'r2' }, { a: 'e', b: 'r2' }] },
      side: { head: 'Reading it', items: ['parent = [0, 0, 0, 2, 4, 4, 4]', 'find(3): 3 → 2 → 0, so group 0.', 'find(6) = 4: a different group.', 'union(3, 6): point root 4 at root 0.'] },
    },
    {
      type: 'code', title: 'The naive version', lang: 'cpp', file: 'dsu_naive.cpp',
      code: `struct NaiveDSU {
    vector<int> parent;
    NaiveDSU(int n) : parent(n) {
        iota(parent.begin(), parent.end(), 0);  // own root
    }
    int find(int x) {
        while (parent[x] != x) x = parent[x];  // go to root
        return x;
    }
    void unite(int a, int b) {
        a = find(a); b = find(b);
        if (a != b) parent[a] = b;  // any root under any root
    }
};

// unite(0,1), unite(1,2), ..., unite(n-2, n-1)
// builds a chain: find(0) walks n-1 links -> O(n) per call`,
      points: ['Correct, but trees can become chains.', 'A chain makes find O(n).', 'Two small fixes solve this.'],
    },
    {
      type: 'table', title: 'Two fixes, and what they buy',
      head: ['Version', 'Idea', 'find, worst case'],
      widths: [0.26, 0.5, 0.24],
      rows: [
        ['Naive', 'Attach either root to the other', 'O(n)'],
        ['Union by size (or rank)', 'Attach the smaller tree under the larger', 'O(log n)'],
        ['Path compression', 'After find, point every visited node at the root', 'O(log n) amortised'],
        ['Both together', 'Size keeps trees short; compression flattens them', 'O(α(n)) amortised'],
      ],
      note: 'α is the inverse Ackermann function. It is at most 4 for any n you will ever store, so treat it as constant.',
    },
    {
      type: 'diagram', title: 'Path compression flattens the tree',
      visual: { kind: 'split', titles: ['Before find(3)', 'After find(3)'], items: [
        { kind: 'boxes', nodes: [
          { id: 'r', x: 30, y: 0, w: 40, h: 18, t: '0', tone: 'acc' },
          { id: 'a', x: 30, y: 27, w: 40, h: 18, t: '1' },
          { id: 'b', x: 30, y: 54, w: 40, h: 18, t: '2' },
          { id: 'c', x: 30, y: 81, w: 40, h: 18, t: '3', tone: 'warn' },
        ], edges: [{ a: 'c', b: 'b' }, { a: 'b', b: 'a' }, { a: 'a', b: 'r' }] },
        { kind: 'boxes', nodes: [
          { id: 'r', x: 35, y: 0, w: 30, h: 20, t: '0', tone: 'acc' },
          { id: 'a', x: 0, y: 70, w: 28, h: 20, t: '1' },
          { id: 'b', x: 36, y: 70, w: 28, h: 20, t: '2' },
          { id: 'c', x: 72, y: 70, w: 28, h: 20, t: '3', tone: 'good' },
        ], edges: [{ a: 'a', b: 'r' }, { a: 'b', b: 'r' }, { a: 'c', b: 'r' }] },
      ] },
      caption: 'One find walks 3 links once; every later find on 1, 2 or 3 takes a single step.',
    },
    {
      type: 'code', title: 'DSU with both optimisations', lang: 'cpp', file: 'dsu.cpp',
      code: `struct DSU {
    vector<int> parent, sz;
    int groups;
    DSU(int n) : parent(n), sz(n, 1), groups(n) {
        iota(parent.begin(), parent.end(), 0);
    }
    int find(int x) {                    // path compression
        if (parent[x] != x) parent[x] = find(parent[x]);
        return parent[x];
    }
    bool unite(int a, int b) {           // union by size
        a = find(a); b = find(b);
        if (a == b) return false;        // already together
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
        --groups;
        return true;
    }
    bool same(int a, int b) { return find(a) == find(b); }
};`,
      points: ['unite returns false if already joined.', 'groups counts components for free.', 'Copy this into every DSU problem.'],
    },
    {
      type: 'stat', title: 'Why this is practically constant time',
      lead: 'Cost of m operations on n items with both optimisations:',
      stats: [
        { value: 'O(m α(n))', label: 'total time, Tarjan’s bound' },
        { value: '≤ 4', label: 'α(n) for any realistic n' },
        { value: '10⁶ ops', label: 'unions and finds in well under 0.1 s' },
      ],
      note: 'Recursion depth of find stays tiny thanks to union by size; for safety, an iterative find is easy to write.',
    },
    {
      type: 'code', title: 'Number of provinces (LeetCode 547)', lang: 'cpp', file: 'provinces.cpp',
      code: `// isConnected[i][j] == 1 means city i and city j are linked
int findCircleNum(vector<vector<int>>& isConnected) {
    int n = isConnected.size();
    DSU dsu(n);
    for (int i = 0; i < n; ++i)
        for (int j = i + 1; j < n; ++j)  // upper triangle only
            if (isConnected[i][j]) dsu.unite(i, j);
    return dsu.groups;                   // components left
}

// isConnected = [[1,1,0],
//                [1,1,0],
//                [0,0,1]]   -> 2 provinces: {0,1} and {2}`,
      points: ['Start with n groups.', 'Each successful unite removes one.', 'O(n² α(n)) for a matrix input.'],
    },
    {
      type: 'code', title: 'Redundant connection (LeetCode 684)', lang: 'cpp', file: 'redundant.cpp',
      code: `// a tree on nodes 1..n plus one extra edge; return that edge
// (if several answers, the one that appears last in the input)
vector<int> findRedundantConnection(vector<vector<int>>& e) {
    DSU dsu(e.size() + 1);       // nodes are 1-based
    for (auto& ed : e)
        if (!dsu.unite(ed[0], ed[1]))  // already connected
            return ed;  // -> this edge closes a cycle
    return {};
}`,
      points: ['The first edge joining an already-joined pair closes the cycle.', 'It is the cycle edge that comes last in the input.', 'Kruskal uses exactly this test.'],
    },
    {
      type: 'table', title: 'Tracing redundant connection',
      head: ['Edge', 'find(u)', 'find(v)', 'Result', 'Groups after'],
      widths: [0.14, 0.14, 0.14, 0.26, 0.32],
      rows: [
        ['[1, 2]', '1', '2', 'unite', '{1,2} {3} {4} {5}'],
        ['[2, 3]', '1', '3', 'unite', '{1,2,3} {4} {5}'],
        ['[3, 4]', '1', '4', 'unite', '{1,2,3,4} {5}'],
        ['[1, 4]', '1', '1', 'same root: answer', 'unchanged'],
        ['[1, 5]', '–', '–', 'not reached', '–'],
      ],
      note: 'Input edges = [[1,2],[2,3],[3,4],[1,4],[1,5]]; the answer is [1,4].',
    },
    {
      type: 'code', title: 'Accounts merge (LeetCode 721)', lang: 'cpp', file: 'accounts.cpp',
      code: `using Rows = vector<vector<string>>;
Rows accountsMerge(Rows& acc) {
    DSU dsu(acc.size());
    unordered_map<string, int> owner;  // email -> first account
    for (int i = 0; i < (int)acc.size(); ++i)
        for (int k = 1; k < (int)acc[i].size(); ++k) {
            auto [it, isNew] = owner.try_emplace(acc[i][k], i);
            if (!isNew) dsu.unite(i, it->second); // shared
        }
    map<int, set<string>> byRoot;          // sorted emails
    for (auto& [email, i] : owner)
        byRoot[dsu.find(i)].insert(email);

    Rows out;
    for (auto& [root, emails] : byRoot) {
        vector<string> row{acc[root][0]};  // the name
        row.insert(row.end(), emails.begin(), emails.end());
        out.push_back(row);
    }
    return out;
}`,
      codeW: 8.4,
      points: ['DSU over accounts, keyed by email.', 'A shared email means same person.', 'Also lab 12 next week.'],
    },
    {
      type: 'compare', title: 'DSU or BFS/DFS for connectivity?', vs: true,
      cols: [
        { head: 'BFS / DFS', icon: 'LuRoute', tone: 'sky', items: ['Whole graph known up front', 'Also gives paths and distances', 'O(V + E) once', 'Rebuild after every new edge'] },
        { head: 'DSU', icon: 'LuMerge', tone: 'good', items: ['Edges arrive one at a time', '“Connected yet?” after each edge', 'Near O(1) per edge', 'No deletions, no paths'] },
      ],
      verdict: 'Online connectivity with only additions: DSU. Anything about paths: BFS or DFS.',
    },
    {
      type: 'mistakes', title: 'DSU mistakes',
      items: [
        { bad: 'parent[a] = b without calling find first.', fix: 'Always unite the roots: a = find(a); b = find(b); then link.' },
        { bad: 'Comparing parent[x] == parent[y] to test “same group”.', fix: 'Parents may differ inside one group. Compare find(x) == find(y).' },
        { bad: 'Sizing the DSU as n for 1-based node labels.', fix: 'Use n + 1, or subtract 1 from every label.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'With union by size and path compression, find costs about…', options: ['O(n)', 'O(log n) always', 'O(α(n)) amortised', 'O(1) worst case'], answer: 2, why: 'Tarjan’s bound: inverse Ackermann, amortised.' },
      { q: 'In redundant connection, an edge is the answer when…', options: ['Its nodes have equal size', 'unite returns false', 'It has the largest label', 'It joins two roots'], answer: 1, why: 'Its ends are already connected, so it closes a cycle.' },
    ] },

    // ---------------- Session 22 ----------------
    { type: 'divider', n: 22, icon: 'LuNetwork', topics: ['Spanning trees and the MST', 'The cut property', 'Kruskal’s algorithm with DSU', 'Prim’s algorithm with a priority queue', 'Lab 11: bipartite and course order'] },
    {
      type: 'keyidea', icon: 'LuNetwork',
      statement: 'A spanning tree connects all V nodes of a connected graph with exactly V − 1 edges and no cycle. A minimum spanning tree is the spanning tree whose total edge weight is smallest: the cheapest way to connect everything.',
      sub: 'Laying cable between campus buildings, linking cities by road, clustering points: all MST problems.',
    },
    {
      type: 'diagram', title: 'A weighted graph and its MST',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 0, w: 14, h: 20, t: 'A', tone: 'acc' },
        { id: 'b', x: 43, y: 0, w: 14, h: 20, t: 'B', tone: 'acc' },
        { id: 'c', x: 86, y: 0, w: 14, h: 20, t: 'C', tone: 'acc' },
        { id: 'd', x: 0, y: 78, w: 14, h: 20, t: 'D', tone: 'acc' },
        { id: 'e', x: 43, y: 78, w: 14, h: 20, t: 'E', tone: 'acc' },
        { id: 'f', x: 86, y: 78, w: 14, h: 20, t: 'F', tone: 'acc' },
      ], edges: [
        { a: 'a', b: 'b', t: '4', noHead: true, tone: 'good' },
        { a: 'b', b: 'c', t: '8', noHead: true, dash: true },
        { a: 'a', b: 'd', t: '2', noHead: true, tone: 'good' },
        { a: 'b', b: 'e', t: '3', noHead: true, tone: 'good' },
        { a: 'c', b: 'f', t: '1', noHead: true, tone: 'good' },
        { a: 'd', b: 'e', t: '5', noHead: true, dash: true },
        { a: 'e', b: 'f', t: '6', noHead: true, tone: 'good' },
        { a: 'b', b: 'f', t: '7', noHead: true, dash: true },
      ] },
      side: { head: 'The MST', items: ['Green: 1 + 2 + 3 + 4 + 6 = 16.', '5 edges for 6 nodes: V − 1.', 'Dashed edges would close cycles.', 'Ties can give several MSTs, same total.'] },
    },
    {
      type: 'table', title: 'The two properties behind every MST algorithm',
      head: ['Property', 'Statement', 'Consequence'],
      widths: [0.18, 0.5, 0.32],
      rows: [
        ['Cut property', 'Split the nodes into two sides. The lightest edge crossing the split belongs to some MST.', 'Safe to add greedily: Prim and Kruskal'],
        ['Cycle property', 'The heaviest edge on any cycle is never needed (if strictly heaviest).', 'Safe to skip: Kruskal rejects it'],
        ['V − 1 edges', 'A tree on V nodes has exactly V − 1 edges.', 'Stop early once you have them'],
      ],
      note: 'Kruskal applies the cut property to the cut between a DSU group and the rest; Prim applies it to the tree built so far and the rest.',
    },
    {
      type: 'code', title: 'Kruskal’s algorithm', lang: 'cpp', file: 'kruskal.cpp',
      code: `// edges: {w, u, v}; MST weight, or -1 if disconnected
long long kruskal(int n, vector<array<int, 3>> edges,
                  vector<array<int, 3>>& chosen) {
    sort(edges.begin(), edges.end());  // lightest first
    DSU dsu(n);
    long long total = 0;
    for (auto [w, u, v] : edges) {
        if (!dsu.unite(u, v)) continue;  // would close a cycle
        total += w;
        chosen.push_back({w, u, v});
        if ((int)chosen.size() == n - 1) break;  // done
    }
    return (int)chosen.size() == n - 1 ? total : -1;
}`,
      points: ['Sort, then add if it joins two groups.', 'O(E log E) for the sort.', 'DSU makes the cycle test near O(1).'],
    },
    {
      type: 'table', title: 'Kruskal on the example graph',
      head: ['Edge', 'Weight', 'Same group?', 'Action', 'Total'],
      widths: [0.14, 0.14, 0.2, 0.32, 0.2],
      rows: [
        ['C–F', '1', 'no', 'add', '1'],
        ['A–D', '2', 'no', 'add', '3'],
        ['B–E', '3', 'no', 'add', '6'],
        ['A–B', '4', 'no', 'add: {A,B,D,E}', '10'],
        ['D–E', '5', 'yes', 'skip: cycle A-B-E-D', '10'],
        ['E–F', '6', 'no', 'add: 5 edges, stop', '16'],
      ],
      note: 'Edges B–F (7) and B–C (8) are never examined.',
    },
    {
      type: 'code', title: 'Prim’s algorithm', lang: 'cpp', file: 'prim.cpp',
      code: `// adj[u] = {v, w}; grows one tree from node 0
using Adj = vector<vector<pair<int,int>>>;
long long prim(int n, const Adj& adj) {
    vector<bool> inTree(n, false);
    priority_queue<pair<int,int>, vector<pair<int,int>>,
                   greater<>> pq;  // {weight, node}, min first
    pq.push({0, 0});
    long long total = 0;
    int added = 0;
    while (!pq.empty() && added < n) {
        auto [w, u] = pq.top(); pq.pop();
        if (inTree[u]) continue;     // stale entry: skip
        inTree[u] = true;
        total += w;
        ++added;
        for (auto [v, wt] : adj[u])
            if (!inTree[v]) pq.push({wt, v});
    }
    return added == n ? total : -1;  // -1: disconnected
}`,
      points: ['Always take the cheapest edge leaving the tree.', 'Stale queue entries are skipped.', 'O(E log V) with a binary heap.'],
    },
    {
      type: 'compare', title: 'Kruskal or Prim?', vs: true,
      cols: [
        { head: 'Kruskal', icon: 'LuListOrdered', tone: 'sky', items: ['Works on an edge list', 'Sort edges, then DSU', 'O(E log E)', 'Natural for sparse graphs; gives a forest if disconnected'] },
        { head: 'Prim', icon: 'LuCircleDot', tone: 'good', items: ['Works on an adjacency list', 'Grow from a start node with a heap', 'O(E log V); O(V²) array version', 'Better for dense graphs and complete graphs'] },
      ],
      verdict: 'Both are correct by the cut property. Pick by the input you are given.',
    },
    {
      type: 'cards', title: 'Lab 11: two classic graph checks',
      cards: [
        { icon: 'LuSplit', head: 'Is Graph Bipartite? (785)', text: 'BFS two-colouring on every component. Return false on the first same-colour edge.' },
        { icon: 'LuListOrdered', head: 'Course Schedule II (210)', text: 'Kahn’s algorithm. Return an order, or [] if a cycle leaves courses unprocessed.' },
        { icon: 'LuBug', head: 'Edge cases', text: 'Disconnected graphs, isolated nodes, self-loops, no prerequisites at all.' },
        { icon: 'LuClock', head: 'Two hours', text: 'Both accepted, with a test log and complexity written for each.' },
      ],
    },
    {
      type: 'code', title: 'Lab 11: is graph bipartite? (785)', lang: 'cpp', file: 'bipartite.cpp',
      code: `bool isBipartite(vector<vector<int>>& graph) {
    int n = graph.size();
    vector<int> color(n, -1);  // -1 = not yet coloured
    for (int s = 0; s < n; ++s) {             // every component
        if (color[s] != -1) continue;
        queue<int> q;
        q.push(s); color[s] = 0;
        while (!q.empty()) {
            int u = q.front(); q.pop();
            for (int v : graph[u]) {
                if (color[v] == -1) {
                    color[v] = 1 - color[u];  // opposite colour
                    q.push(v);
                } else if (color[v] == color[u]) {
                    return false;             // odd cycle found
                }
            }
        }
    }
    return true;
}`,
      points: ['Loop over all starts: graphs may be disconnected.', '1 - c flips between 0 and 1.', 'O(V + E).'],
    },
    {
      type: 'code', title: 'Lab 11: course schedule II (210)', lang: 'cpp', file: 'course_order.cpp',
      code: `// pre[i] = {a, b}: take b before a
vector<int> findOrder(int n, vector<vector<int>>& pre) {
    vector<vector<int>> adj(n);
    vector<int> indeg(n, 0);
    for (auto& p : pre) {
        adj[p[1]].push_back(p[0]);
        ++indeg[p[0]];
    }
    queue<int> q;
    for (int i = 0; i < n; ++i)
        if (indeg[i] == 0) q.push(i);
    vector<int> order;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u])
            if (--indeg[v] == 0) q.push(v);
    }
    if ((int)order.size() < n) return {};  // cycle: impossible
    return order;
}`,
      points: ['Edge direction: b → a.', 'Fewer than n taken means a cycle.', 'O(V + E).'],
    },
    {
      type: 'mistakes', title: 'MST and lab 11 mistakes',
      items: [
        { bad: 'Using Kruskal or Prim on a directed graph.', fix: 'MST is for undirected graphs. Directed needs a different algorithm (arborescence).' },
        { bad: 'Prim without the inTree check after pop.', fix: 'Old, heavier entries for a node stay in the heap. Skip them.' },
        { bad: 'Bipartite BFS started only from node 0.', fix: 'Start a BFS from every uncoloured node, or other components go untested.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'How many edges does a spanning tree of 50 nodes have?', options: ['50', '49', '51', 'Depends on the graph'], answer: 1, why: 'A tree on V nodes always has V − 1 edges.' },
      { q: 'Kruskal skips an edge when…', options: ['It is the heaviest so far', 'Both ends are already in one DSU group', 'It touches a visited node', 'Its weight is odd'], answer: 1, why: 'Adding it would close a cycle.' },
    ] },
    {
      type: 'lab', title: 'Lab 11: bipartite check and course order', ref: 'T33 · Lab 11', time: '2 hours',
      goal: 'Solve Is Graph Bipartite? and Course Schedule II, test the edge cases, then use your DSU to build an MST of a small graph.',
      steps: [
        'Is Graph Bipartite? (LeetCode 785) with BFS colouring.',
        'Course Schedule II (LeetCode 210) with Kahn’s algorithm.',
        'Test: disconnected, cycle, no prerequisites, self-loop.',
        'Bonus: Kruskal on the 6-node example; check total 16.',
      ],
      deliver: 'Both solutions accepted, a test log for the edge cases and complexities noted; push to GitHub for sign-off.',
      visual: { kind: 'terminal', title: 'lab11 tests', lines: ['$ ./lab11', '785 square      true', '785 triangle    false', '210 n=4 chain   [0,1,2,3]', '210 cycle       []', 'kruskal total   16'] },
    },
  ],
  recap: [
    'DSU keeps disjoint groups as parent-link trees; find gives the root, unite links two roots.',
    'Union by size plus path compression makes each operation O(α(n)): constant in practice.',
    'unite returning false means the two ends were already connected: a cycle.',
    'The cut property: the lightest edge across any cut is safe to add to the MST.',
    'Kruskal sorts edges and uses DSU; Prim grows one tree with a min-heap.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Number of Connected Components (LeetCode 323) with DSU.', 'Run Prim by hand on the 6-node example from A.'] },
    { level: 'Core', items: ['Satisfiability of Equality Equations (LeetCode 990).', 'Min Cost to Connect All Points (LeetCode 1584) with Kruskal and Prim.'] },
    { level: 'Stretch', items: ['Most Stones Removed (LeetCode 947).', 'Swim in Rising Water (LeetCode 778) with DSU.'] },
  ],
  next: {
    cards: [
      { icon: 'LuRoute', k: 'Next week', t: 'MST variations, Dijkstra’s algorithm with a priority queue, 0-1 BFS and minimum-effort paths.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 11 signed off: LeetCode 785 and 210.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'BFS finds the fewest edges. What breaks when edges have different weights?' },
    ],
  },
};
