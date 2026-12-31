// Advanced Data Structures, week 15: trees and graphs in industry, pattern recognition, mixed problems and a timed problem set. Session 29.
const N = (id, x, y, t, tone) => ({ id, x, y, w: 14, h: 20, t, tone: tone || 'acc' });
const B = (id, x, y, w, h, t, tone) => ({ id, x, y, w, h, t, tone: tone || 'soft' });

module.exports = {
  weekTitle: 'Trees and graphs in industry',
  outcomes: [
    { icon: 'LuDatabase', t: 'Explain how B+ trees, file-system trees and ordered maps power databases and operating systems.' },
    { icon: 'LuMap', t: 'Describe how maps, social networks and recommenders use shortest paths, BFS and PageRank.' },
    { icon: 'LuPackage', t: 'Resolve dependencies with a topological sort and report cycles, as package managers do.' },
    { icon: 'LuScanSearch', t: 'Recognise which graph technique a problem needs from its wording and its constraints.' },
    { icon: 'LuTimer', t: 'Solve a timed set of mixed tree and graph problems and explain each choice.' },
  ],
  roadmap: [
    { icon: 'LuWorkflow', k: 'Week 14', t: 'SCC, Euler paths and flow', s: 'Kosaraju, Tarjan, Hierholzer, matching.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Trees and graphs in industry', s: 'Real systems, patterns, timed set.' },
    { icon: 'LuGraduationCap', k: 'Week 16', t: 'Review and mini project', s: 'Choosing algorithms; Lab 15 demo.' },
    { icon: 'LuTimer', k: 'Timed set', t: 'Four mixed problems', s: 'MST, topo sort, BFS, Dijkstra.' },
  ],
  body: [
    // ---------------- Session 29 ----------------
    { type: 'divider', n: 29, icon: 'LuBuilding2', topics: ['Databases and file systems', 'Maps and routing', 'Social graphs and recommendations', 'Knowledge graphs and dependencies', 'Pattern recognition and a timed set'] },
    {
      type: 'keyidea', icon: 'LuBuilding2',
      statement: 'Every app you open runs on the structures from this course. Search boxes sit on tries and B+ trees, maps on weighted graphs, feeds and friend suggestions on social graphs, and every npm install on a topological sort. Industry rarely invents new algorithms; it combines the classic ones and engineers them for huge data.',
      sub: 'Answer to last week’s question: maps use shortest paths on a road graph; search uses tries and indexes; a feed ranks posts from your social graph.',
    },
    {
      type: 'table', title: 'Behind the apps you use',
      head: ['System', 'Structure', 'Algorithm'],
      widths: [0.3, 0.32, 0.38],
      rows: [
        ['Database index', 'B+ tree', 'Search, range scan in O(log n) disk reads'],
        ['File system', 'Directory tree (inodes)', 'DFS for du, find, rm -r'],
        ['Maps and ride apps', 'Weighted road graph', 'Dijkstra, A*, contraction hierarchies'],
        ['Friend suggestions', 'Social graph', 'BFS to depth 2, count mutual friends'],
        ['Package managers, builds', 'Dependency DAG', 'Topological sort, cycle detection'],
        ['Git history', 'Commit DAG', 'LCA for merge-base'],
      ],
      note: 'The same handful of ideas appear everywhere: trees for ordered data, graphs for relationships, heaps for “best next”.',
    },
    {
      type: 'diagram', title: 'A B+ tree index on order IDs',
      visual: { kind: 'boxes', nodes: [
        B('r', 36, 0, 28, 20, '40 | 80', 'dark'),
        B('l1', 0, 72, 28, 22, '10 20 30', 'acc'),
        B('l2', 36, 72, 28, 22, '40 55 70', 'acc'),
        B('l3', 72, 72, 28, 22, '80 90 95', 'acc'),
      ], edges: [
        { a: 'r', b: 'l1' }, { a: 'r', b: 'l2' }, { a: 'r', b: 'l3' },
        { a: 'l1', b: 'l2', dash: true }, { a: 'l2', b: 'l3', dash: true },
      ] },
      side: { head: 'Why databases love it', items: ['Wide nodes: hundreds of keys each.', 'Few levels: few disk reads.', 'Leaves linked: fast range scans.', 'Always balanced on insert.'] },
    },
    {
      type: 'stat', title: 'Why a B+ tree is so shallow',
      lead: 'With about 500 keys per node (one 16 KB disk page):',
      stats: [
        { value: '500', label: 'rows reachable with 1 level' },
        { value: '250,000', label: 'rows with 2 levels' },
        { value: '125 million', label: 'rows with 3 levels: 3 disk reads per lookup' },
      ],
    },
    {
      type: 'code', title: 'An ordered index in C++: std::map', lang: 'cpp', file: 'range_query.cpp',
      code: `// std::map is a red-black tree: ordered keys, O(log n) ops
map<int, string> orders;              // order_id -> customer
orders[1042] = "Kavya";  orders[1007] = "Rohan";
orders[1090] = "Ishita"; orders[1055] = "Arjun";

// SELECT * FROM orders WHERE id BETWEEN 1040 AND 1080
auto lo = orders.lower_bound(1040);   // first id >= 1040
auto hi = orders.upper_bound(1080);   // first id >  1080
for (auto it = lo; it != hi; ++it)
    cout << it->first << " " << it->second << "\\n";
// 1042 Kavya
// 1055 Arjun

// a hash map cannot do this: its keys have no order`,
      points: ['lower_bound finds the start.', 'Walk in order to the end.', 'B+ trees do this on disk.'],
    },
    {
      type: 'diagram', title: 'A file system is a tree',
      visual: { kind: 'boxes', nodes: [
        B('root', 40, 0, 20, 18, '/', 'dark'),
        B('etc', 4, 40, 18, 18, 'etc', 'acc'),
        B('home', 41, 40, 18, 18, 'home', 'acc'),
        B('var', 78, 40, 18, 18, 'var', 'acc'),
        B('asha', 26, 80, 18, 18, 'asha'),
        B('rohan', 56, 80, 18, 18, 'rohan'),
        B('log', 78, 80, 18, 18, 'log'),
      ], edges: [
        { a: 'root', b: 'etc' }, { a: 'root', b: 'home' }, { a: 'root', b: 'var' },
        { a: 'home', b: 'asha' }, { a: 'home', b: 'rohan' }, { a: 'var', b: 'log' },
      ] },
      side: { head: 'Tree algorithms you already use', items: ['du -sh: post-order DFS sums sizes.', 'find: DFS with a filter.', 'Path lookup: walk root to leaf.', 'Symlinks can add cycles: track visited.'] },
    },
    {
      type: 'keyidea', icon: 'LuMap',
      statement: 'A road map is a weighted directed graph: junctions are vertices, road segments are edges, and weights are travel times that change with traffic. Plain Dijkstra on a country-sized graph explores millions of junctions per query, so map services add a heuristic (A*) and precomputed shortcuts (contraction hierarchies) to answer in milliseconds.',
      sub: 'The ideas are yours already: a priority queue, relaxation, and a good lower bound on the remaining distance.',
    },
    {
      type: 'compare', title: 'Dijkstra or A*?', vs: true,
      cols: [
        { head: 'Dijkstra', icon: 'LuCircleDot', tone: 'acc', items: ['Expands in rings around the source', 'Priority = distance so far', 'Finds distances to everything', 'Best for one-to-all'] },
        { head: 'A*', icon: 'LuTarget', tone: 'good', items: ['Leans towards the target', 'Priority = distance + estimate h', 'h must never overestimate', 'Best for one-to-one routes'] },
      ],
      verdict: 'With h = 0, A* is exactly Dijkstra. A good admissible h, such as straight-line distance, explores far fewer vertices.',
    },
    {
      type: 'code', title: 'A* on a grid', lang: 'cpp', file: 'astar.cpp',
      code: `int astar(vector<string>& g, int sr, int sc, int tr, int tc) {
    int R = g.size(), C = g[0].size();
    auto h = [&](int r, int c) { return abs(r-tr)+abs(c-tc); };
    vector<vector<int>> dist(R, vector<int>(C, INT_MAX));
    using T = array<int, 4>;                  // {f, g, r, c}
    priority_queue<T, vector<T>, greater<T>> pq;
    dist[sr][sc] = 0; pq.push({h(sr, sc), 0, sr, sc});
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (!pq.empty()) {
        auto [f, d, r, c] = pq.top(); pq.pop();
        if (r == tr && c == tc) return d;     // best
        if (d > dist[r][c]) continue;
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr<0 || nc<0 || nr>=R || nc>=C) continue;
            if (g[nr][nc]=='#' || d+1 >= dist[nr][nc]) continue;
            dist[nr][nc] = d + 1;
            pq.push({d + 1 + h(nr, nc), d + 1, nr, nc});
        }
    }
    return -1;
}`,
      codeW: 8.4,
      points: ['Manhattan h; f = g + h orders it.', 'h never overestimates.', 'Same skeleton as Dijkstra.'],
    },
    {
      type: 'diagram', title: 'Friend suggestions: friends of friends',
      visual: { kind: 'boxes', nodes: [
        N('u', 0, 40, 'You', 'dark'),
        N('a', 30, 0, 'Kavya'), N('b', 30, 40, 'Rohan'), N('c', 30, 80, 'Ishita'),
        N('x', 66, 20, 'Arjun', 'good'), N('y', 66, 80, 'Meera', 'soft'),
      ], edges: [
        { a: 'u', b: 'a', noHead: true }, { a: 'u', b: 'b', noHead: true }, { a: 'u', b: 'c', noHead: true },
        { a: 'a', b: 'x', noHead: true }, { a: 'b', b: 'x', noHead: true }, { a: 'c', b: 'y', noHead: true },
      ] },
      side: { head: 'Rank by mutual friends', items: ['Arjun: 2 mutual (Kavya, Rohan).', 'Meera: 1 mutual (Ishita).', 'Suggest Arjun first.', 'Real systems add many more signals.'] },
    },
    {
      type: 'code', title: 'Ranking friend suggestions', lang: 'cpp', file: 'suggest.cpp',
      code: `using Graph = vector<vector<int>>;

// people at distance 2, ranked by number of mutual friends
vector<int> suggest(int u, const Graph& adj, int k) {
    unordered_set<int> direct(adj[u].begin(), adj[u].end());
    unordered_map<int, int> mutual;       // candidate -> count
    for (int f : adj[u])                       // depth 1
        for (int g : adj[f])                   // depth 2
            if (g != u && !direct.count(g)) mutual[g]++;

    vector<pair<int, int>> c(mutual.begin(), mutual.end());
    sort(c.begin(), c.end(), [](auto& a, auto& b) {
        return a.second != b.second ? a.second > b.second
                                    : a.first < b.first;
    });
    vector<int> out;
    for (int i = 0; i < (int)c.size() && i < k; i++)
        out.push_back(c[i].first);
    return out;
}`,
      points: ['A BFS cut off at depth 2.', 'Skip yourself and existing friends.', 'Cost grows with friends²: cap it.'],
    },
    {
      type: 'table', title: 'Graphs behind recommendations',
      head: ['Idea', 'Graph', 'How it ranks'],
      widths: [0.26, 0.32, 0.42],
      rows: [
        ['PageRank', 'Pages linking to pages', 'A page is important if important pages link to it'],
        ['Random walks', 'Users and items (bipartite)', 'Items often reached from your items'],
        ['Collaborative filtering', 'User–item interactions', '“People who bought X also bought Y”'],
        ['Graph embeddings', 'Any large graph', 'Nearby vectors = similar nodes'],
      ],
      note: 'Pinterest, YouTube and online shops publish papers on graph-based recommenders. They start from these simple ideas.',
    },
    {
      type: 'code', title: 'PageRank by power iteration', lang: 'cpp', file: 'pagerank.cpp',
      code: `// out[u] = pages that u links to; damping factor d = 0.85
vector<double> pagerank(const Graph& out, int iters = 30) {
    int n = out.size();
    const double d = 0.85;
    vector<double> pr(n, 1.0 / n), nxt(n);
    for (int it = 0; it < iters; it++) {
        fill(nxt.begin(), nxt.end(), (1 - d) / n);
        for (int u = 0; u < n; u++) {
            double share = d * pr[u];
            int m = out[u].size();
            if (m == 0)                     // dangling page
                for (double& x : nxt) x += share / n;
            else
                for (int v : out[u]) nxt[v] += share / m;
        }
        swap(pr, nxt);
    }
    return pr;                                   // sums to 1
}`,
      points: ['Each page shares its rank.', '1 − d: random jump anywhere.', 'O(iters × (V + E)).'],
    },
    {
      type: 'keyidea', icon: 'LuShare2',
      statement: 'A knowledge graph stores facts as triples: subject, relation, object. “Kavya works_at Acme Pay”, “Acme Pay located_in Bengaluru”. Questions become graph walks: “Which of my contacts work in Bengaluru?” follows works_at then located_in. Search engines, assistants and fraud teams use them to connect facts that sit in different tables.',
      sub: 'Graph databases such as Neo4j store these directly and run BFS-style queries over millions of edges.',
    },
    {
      type: 'diagram', title: 'A tiny knowledge graph',
      visual: { kind: 'boxes', nodes: [
        B('k', 0, 0, 22, 20, 'Kavya', 'acc'),
        B('r', 0, 78, 22, 20, 'Rohan', 'acc'),
        B('co', 40, 38, 22, 22, 'Acme Pay', 'dark'),
        B('city', 78, 0, 22, 20, 'Bengaluru', 'good'),
        B('st', 78, 78, 22, 20, 'Karnataka', 'good'),
      ], edges: [
        { a: 'k', b: 'co', t: 'works_at' },
        { a: 'r', b: 'co', t: 'works_at' },
        { a: 'co', b: 'city', t: 'located_in' },
        { a: 'city', b: 'st', t: 'part_of' },
      ] },
      side: { head: 'A query is a walk', items: ['Who works in Karnataka?', 'Follow part_of backwards…', '… then located_in, then works_at.', 'Answer: Kavya and Rohan.'] },
    },
    {
      type: 'keyidea', icon: 'LuPackage',
      statement: 'Every package manager and build tool solves a topological sort. Packages are vertices; “A needs B” is an edge from B to A. Install or build in topological order, and if the sort cannot place every vertex, there is a cycle: the tool stops with a “circular dependency” error and names the packages involved.',
      sub: 'npm, pip, Maven, Gradle, make and Bazel all do this, then add version solving on top.',
    },
    {
      type: 'code', title: 'Kahn’s algorithm: build order or cycle', lang: 'cpp', file: 'build_order.cpp',
      code: `// deps: {a, b} means a must be built before b
// returns a build order, or {} if there is a cycle
vector<int> buildOrder(int n, vector<pair<int,int>>& deps) {
    Graph adj(n);
    vector<int> indeg(n, 0);
    for (auto [a, b] : deps) adj[a].push_back(b), indeg[b]++;
    queue<int> q;
    for (int v = 0; v < n; v++) if (indeg[v] == 0) q.push(v);
    vector<int> order;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u])
            if (--indeg[v] == 0) q.push(v);
    }
    if ((int)order.size() < n) return {};   // cycle found
    return order;
}`,
      points: ['Start with in-degree 0.', 'Leftover vertices form a cycle.', 'O(V + E), BFS style.'],
    },
    {
      type: 'diagram', title: 'A dependency graph and its build order',
      visual: { kind: 'boxes', nodes: [
        B('core', 0, 40, 18, 20, 'core', 'dark'),
        B('db', 30, 0, 18, 20, 'db', 'acc'),
        B('http', 30, 80, 18, 20, 'http', 'acc'),
        B('api', 62, 40, 18, 20, 'api', 'acc'),
        B('app', 86, 40, 14, 20, 'app', 'good'),
      ], edges: [
        { a: 'core', b: 'db' }, { a: 'core', b: 'http' }, { a: 'db', b: 'api' }, { a: 'http', b: 'api' }, { a: 'api', b: 'app' },
      ] },
      side: { head: 'Kahn’s order', items: ['core (nothing needed).', 'db, http (in any order).', 'api, then app.', 'Add app → core: cycle, no order.'] },
    },
    {
      type: 'table', title: 'More places you will meet these structures',
      head: ['Area', 'Structure', 'Algorithm'],
      widths: [0.28, 0.3, 0.42],
      rows: [
        ['Internet routing', 'Router graph', 'OSPF runs Dijkstra on link costs'],
        ['Compilers', 'Syntax tree, control-flow graph', 'Tree walks, dominators, liveness'],
        ['Autocomplete', 'Trie', 'Prefix walk, top-k by frequency'],
        ['Spreadsheets', 'Cell dependency DAG', 'Recalculate in topological order'],
        ['Fraud detection', 'Transaction graph', 'Connected components, cycles of payments'],
      ],
      note: 'In interviews, connecting an algorithm to a real system like these is a strong signal that you understand it.',
    },
    {
      type: 'mistakes', title: 'Mistakes when moving from textbook to real systems',
      items: [
        { bad: 'Building the whole implicit graph in memory first.', fix: 'Grids and word ladders can be huge. Generate neighbours on the fly.' },
        { bad: 'Running all-pairs Floyd-Warshall on a city with 10⁵ junctions.', fix: '10¹⁵ steps. Run Dijkstra or A* per query instead.' },
        { bad: 'Assuming the dependency graph has no cycles.', fix: 'Real ones do. Detect the cycle and report the packages in it.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A database must answer “orders with ID between 1040 and 1080” with few disk reads. Best structure?', options: ['Hash table', 'B+ tree', 'Linked list', 'Binary heap'], answer: 1, why: 'B+ trees are shallow and keep leaves in order and linked, ideal for range scans.' },
      { q: 'Kahn’s algorithm finishes with 7 of 9 packages in the order. What does that mean?', options: ['Two packages are optional', 'There is a dependency cycle', 'The graph is disconnected', 'The order is wrong'], answer: 1, why: 'Vertices on a cycle never reach in-degree 0, so they are left out.' },
    ] },
    {
      type: 'keyidea', icon: 'LuScanSearch',
      statement: 'Most interview and contest graph problems never say “graph”. The skill is to spot the hidden graph, decide what the vertices and edges are, then read the clues: weighted or not, directed or not, one source or all pairs, static or changing, and how big n is. Those clues usually point to exactly one technique.',
      sub: 'Say the model out loud before coding: “cells are vertices, moves are edges of cost 1, so BFS.”',
    },
    {
      type: 'table', title: 'Clue in the problem → technique',
      head: ['Clue', 'Technique'],
      widths: [0.56, 0.44],
      rows: [
        ['Fewest steps, every move costs the same', 'BFS (multi-source if many starts)'],
        ['Cheapest path, costs ≥ 0', 'Dijkstra (A* for one target)'],
        ['Negative costs, or at most k edges', 'Bellman-Ford (k rounds)'],
        ['All pairs, n ≤ ~400', 'Floyd-Warshall'],
        ['“Are these connected?” as edges are added', 'Union-find (DSU)'],
        ['Order with prerequisites', 'Topological sort'],
        ['Connect everything at least total cost', 'MST: Kruskal or Prim'],
      ],
      note: 'Also: “critical link” → bridges; “mutually reachable groups” → SCC; “use every edge once” → Euler path.',
    },
    {
      type: 'table', title: 'Constraints tell you the allowed complexity',
      head: ['n up to', 'Allowed', 'Typical algorithms'],
      widths: [0.18, 0.24, 0.58],
      rows: [
        ['20', 'O(2ⁿ · n)', 'Bitmask DP over subsets'],
        ['400–500', 'O(n³)', 'Floyd-Warshall, cubic DP'],
        ['5,000', 'O(n²)', 'Dense Prim, all-pairs BFS on small graphs'],
        ['10⁵ – 10⁶', 'O((V + E) log V)', 'Dijkstra, Kruskal, sorting, DSU'],
        ['10⁷', 'O(n)', 'Single BFS/DFS pass, prefix sums'],
      ],
      note: 'Rule of thumb: about 10⁸ simple operations per second in C++. Check the limit before choosing.',
    },
    {
      type: 'steps', title: 'A routine for any graph problem',
      steps: [
        { icon: 'LuShapes', head: 'Model', text: 'What are the vertices? What makes an edge? Weights?' },
        { icon: 'LuTags', head: 'Classify', text: 'Directed? Negative weights? One source or all pairs?' },
        { icon: 'LuListChecks', head: 'Choose', text: 'Pick the technique from the clue table; check n.' },
        { icon: 'LuBug', head: 'Test', text: 'Empty graph, one vertex, disconnected, cycles, ties.' },
      ],
    },
    {
      type: 'cards', title: 'Problem 1: Cheapest Flights Within K Stops (787)',
      cards: [
        { icon: 'LuPlane', head: 'Problem', text: 'Flights with prices; cheapest route from src to dst using at most k stops.' },
        { icon: 'LuSearch', head: 'Clues', text: 'Weighted, directed, and a limit on the number of edges (k + 1).' },
        { icon: 'LuRoute', head: 'Technique', text: 'Bellman-Ford for exactly k + 1 rounds, copying the array each round.' },
        { icon: 'LuGauge', head: 'Cost', text: 'O(k · E) time, O(V) space. Plain Dijkstra ignores the stop limit.' },
      ],
    },
    {
      type: 'code', title: '787: Bellman-Ford limited to k + 1 edges', lang: 'cpp', file: 'cheapest_flights.cpp',
      code: `int findCheapestPrice(int n, vector<vector<int>>& flights,
                      int src, int dst, int k) {
    const int INF = 1e9;
    vector<int> cost(n, INF);
    cost[src] = 0;
    for (int round = 0; round <= k; round++) {  // k+1 edges
        vector<int> next = cost;                // copy!
        for (auto& f : flights) {
            int u = f[0], v = f[1], w = f[2];
            if (cost[u] < INF && cost[u] + w < next[v])
                next[v] = cost[u] + w;
        }
        cost = next;
    }
    return cost[dst] == INF ? -1 : cost[dst];
}`,
      points: ['Read from cost, write to next.', 'Round i: paths of ≤ i edges.', 'Without the copy, k is ignored.'],
    },
    {
      type: 'cards', title: 'Problem 2: Accounts Merge (721)',
      cards: [
        { icon: 'LuUsers', head: 'Problem', text: 'Accounts are a name and emails; merge accounts that share any email.' },
        { icon: 'LuSearch', head: 'Clues', text: '“Belong to the same person” is transitive: connectivity.' },
        { icon: 'LuMerge', head: 'Technique', text: 'Union-find over accounts; union when an email is seen twice.' },
        { icon: 'LuGauge', head: 'Cost', text: 'Near O(total emails) for DSU, plus sorting emails per group.' },
      ],
    },
    {
      type: 'code', title: '721: union-find on shared emails', lang: 'cpp', file: 'accounts_merge.cpp',
      code: `// DSU with path compression from week 11
using Acc = vector<vector<string>>;

Acc accountsMerge(Acc& acc) {
    DSU d(acc.size());
    unordered_map<string, int> owner;     // email -> account
    for (int i = 0; i < (int)acc.size(); i++)
        for (int j = 1; j < (int)acc[i].size(); j++) {
            auto [it, fresh] = owner.emplace(acc[i][j], i);
            if (!fresh) d.unite(i, it->second);  // shared email
        }
    map<int, set<string>> groups;         // root -> emails
    for (auto& [em, i] : owner) groups[d.find(i)].insert(em);
    Acc res;
    for (auto& [root, emails] : groups) {
        vector<string> row{acc[root][0]};
        row.insert(row.end(), emails.begin(), emails.end());
        res.push_back(row);
    }
    return res;
}`,
      points: ['Vertices are accounts.', 'An email joins two accounts.', 'set keeps emails sorted.'],
    },
    {
      type: 'cards', title: 'Problem 3: Swim in Rising Water (778)',
      cards: [
        { icon: 'LuWaves', head: 'Problem', text: 'Grid of heights; at time t you can enter cells ≤ t. Earliest time to reach the corner.' },
        { icon: 'LuSearch', head: 'Clues', text: 'Minimise the maximum height on a path, not the sum.' },
        { icon: 'LuRoute', head: 'Technique', text: 'Dijkstra with max instead of +, or add cells in height order with DSU.' },
        { icon: 'LuGauge', head: 'Cost', text: 'O(n² log n) for an n × n grid either way.' },
      ],
    },
    {
      type: 'cards', title: 'Problem 4: Word Ladder (127)',
      cards: [
        { icon: 'LuType', head: 'Problem', text: 'Change one letter at a time from begin to end, every word in the list.' },
        { icon: 'LuSearch', head: 'Clues', text: 'Fewest transformations, each step costs 1: shortest unweighted path.' },
        { icon: 'LuWaypoints', head: 'Technique', text: 'BFS on an implicit graph: neighbours made by changing one letter.' },
        { icon: 'LuGauge', head: 'Cost', text: 'O(N · L · 26) for N words of length L; never build all edges.' },
      ],
    },
    {
      type: 'code', title: '127: BFS on an implicit graph', lang: 'cpp', file: 'word_ladder.cpp',
      code: `int ladderLength(string b, string e, vector<string>& words) {
    unordered_set<string> dict(words.begin(), words.end());
    if (!dict.count(e)) return 0;
    queue<pair<string, int>> q;
    q.push({b, 1});
    dict.erase(b);
    while (!q.empty()) {
        auto [w, steps] = q.front(); q.pop();
        if (w == e) return steps;
        for (int i = 0; i < (int)w.size(); i++) {
            char orig = w[i];
            for (char ch = 'a'; ch <= 'z'; ch++) {
                w[i] = ch;
                if (!dict.count(w)) continue;
                dict.erase(w);                  // mark visited
                q.push({w, steps + 1});
            }
            w[i] = orig;
        }
    }
    return 0;
}`,
      codeW: 8.4,
      points: ['Neighbours generated on demand.', 'Erasing = marking visited.', 'BFS: first arrival is shortest.'],
    },
    {
      type: 'mistakes', title: 'Pattern-recognition traps',
      items: [
        { bad: 'Using DFS to find the fewest steps.', fix: 'DFS finds a path, not the shortest. Use BFS for equal costs.' },
        { bad: 'Running Dijkstra when there is a limit on edges (787).', fix: 'It finalises vertices too early. Use k-round Bellman-Ford.' },
        { bad: 'Summing costs when the problem asks for the worst step (778).', fix: 'Change the relaxation: max(d, h) instead of d + w.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Grid, many rotten oranges spread to neighbours each minute. Time until all rot?', options: ['DFS from each orange', 'Multi-source BFS', 'Dijkstra', 'Topological sort'], answer: 1, why: 'All sources start at time 0 and each step costs 1: BFS from all at once.' },
      { q: 'n = 400 cities; you need the shortest distance between every pair. Best fit?', options: ['BFS once', 'Floyd-Warshall', 'Kruskal', 'Union-find'], answer: 1, why: '400³ = 6.4 × 10⁷ operations: fast, and simplest for all pairs.' },
    ] },
    {
      type: 'table', title: 'Timed problem set: how it runs',
      head: ['Rule', 'Detail'],
      widths: [0.28, 0.72],
      rows: [
        ['Time', '75 minutes for four problems, in any order'],
        ['Language', 'C++ (STL allowed); no AI assistants or copied solutions'],
        ['Evidence', 'Accepted submission link and the code for each problem'],
        ['Pattern note', 'One line each: the vertices, the edges and why this technique'],
        ['Marking', '2 per accepted problem + 2 for clear pattern notes = 10'],
      ],
      note: 'Partial credit: a correct model and technique with a failing edge case earns 1 of the 2 marks for that problem.',
    },
    {
      type: 'lab', title: 'Timed set: four mixed graph problems', ref: 'T43–44', time: '75 minutes',
      goal: 'Recognise and solve four problems that each need a different technique, then write a one-line pattern note for each.',
      steps: [
        'Min Cost to Connect All Points (1584): MST.',
        'Course Schedule (207): topological sort.',
        'Rotting Oranges (994): multi-source BFS.',
        'Path With Minimum Effort (1631): minimax Dijkstra.',
      ],
      deliver: 'Four accepted submissions, the code in your repo and pattern notes in README.md; trainer review in the last 15 minutes.',
      visual: { kind: 'terminal', title: 'README.md', lines: ['1584  points=V, pairs=E  -> Prim', '207   courses=V, prereq=E -> Kahn', '994   cells=V, cost 1  -> BFS', '1631  cells=V, max step -> Dijkstra'] },
    },
  ],
  recap: [
    'Databases use B+ trees for shallow, ordered, range-friendly indexes; file systems are trees walked by DFS.',
    'Maps run Dijkstra and A* on weighted road graphs; A* adds an admissible estimate to aim at the target.',
    'Friend suggestions are BFS to depth 2; PageRank and random walks rank pages and items on large graphs.',
    'Package managers and builds topologically sort a dependency DAG and report any cycle they find.',
    'Model the hidden graph, read the clues and the constraints, then pick the one technique that fits.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Find the Town Judge (997): in-degree and out-degree counts.', 'For three apps on your phone, name one tree or graph each uses.'] },
    { level: 'Core', items: ['Network Delay Time (743) with Dijkstra, then explain why not BFS.', 'Redundant Connection (684) with union-find.'] },
    { level: 'Stretch', items: ['Alien Dictionary (269): build the graph from word pairs, then topo sort.', 'Shortest Path Visiting All Nodes (847): BFS over (node, bitmask) states.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGraduationCap', k: 'Next week', t: 'Course review: choosing BFS, DFS, DSU, MST or shortest path; Lab 15 mini project with a complexity report and presentation.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Timed set submitted: four accepted problems with pattern notes.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Route finder, friend suggester or dependency resolver: which would you build, which algorithms would it need, and what is its slowest step?' },
    ],
  },
};
