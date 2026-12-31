// Advanced Data Structures, week 13: Bellman-Ford, Floyd-Warshall, bridges and articulation points, Lab 13. Sessions 25–26.
const N = (id, x, y, t, tone) => ({ id, x, y, w: 14, h: 20, t, tone: tone || 'acc' });

module.exports = {
  weekTitle: 'Negative weights, all pairs and weak points',
  outcomes: [
    { icon: 'LuTriangleAlert', t: 'Explain why Dijkstra fails with negative edges, and run Bellman-Ford instead.' },
    { icon: 'LuRefreshCcw', t: 'Detect a negative cycle with one extra round of relaxation.' },
    { icon: 'LuPlane', t: 'Solve shortest path with at most k stops (LeetCode 787) with bounded Bellman-Ford.' },
    { icon: 'LuGrid3X3', t: 'Compute all-pairs shortest paths with Floyd-Warshall and judge its O(V³) cost.' },
    { icon: 'LuUnplug', t: 'Find bridges and articulation points with discovery and low-link times.' },
  ],
  roadmap: [
    { icon: 'LuRoute', k: 'Week 12', t: 'Dijkstra and 0-1 BFS', s: 'Heaps, deques, grids, MST variations.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Negative weights and weak points', s: 'Bellman-Ford, Floyd-Warshall, bridges.' },
    { icon: 'LuWaypoints', k: 'Week 14', t: 'SCC, Euler paths and flow', s: 'Kosaraju, Tarjan, Hierholzer, matching.' },
    { icon: 'LuFlaskConical', k: 'Lab 13', t: 'MST and shortest paths', s: 'LeetCode 1584, 743 and 787.' },
  ],
  body: [
    // ---------------- Session 25 ----------------
    { type: 'divider', n: 25, icon: 'LuTriangleAlert', topics: ['Why Dijkstra fails on negative edges', 'Bellman-Ford', 'Negative cycle detection', 'At most k stops', 'Floyd-Warshall for all pairs'] },
    {
      type: 'diagram', title: 'Answer to last week: Dijkstra goes wrong',
      visual: { kind: 'boxes', nodes: [N('a', 0, 40, 'A'), N('b', 86, 0, 'B', 'warn'), N('c', 86, 78, 'C')], edges: [
        { a: 'a', b: 'b', t: '2' },
        { a: 'a', b: 'c', t: '3' },
        { a: 'c', b: 'b', t: '−2', tone: 'good' },
      ] },
      side: { head: 'What happens', items: ['Dijkstra settles B first, at 2.', 'Later A→C→B costs 3 − 2 = 1.', 'B is already final: answer stays 2.', 'Settling assumes paths only grow.'] },
    },
    {
      type: 'keyidea', icon: 'LuRefreshCcw',
      statement: 'Bellman-Ford makes no greedy choice. It relaxes every edge, again and again. A shortest path without cycles uses at most V − 1 edges, so after V − 1 rounds every distance is correct, even with negative edges.',
      sub: 'Cost: O(V · E). Slower than Dijkstra’s O(E log V), but it works with negative weights and can prove that a negative cycle exists.',
    },
    {
      type: 'steps', title: 'Bellman-Ford in four moves',
      steps: [
        { icon: 'LuFlag', head: 'Initialise', text: 'dist[src] = 0, every other dist = ∞.' },
        { icon: 'LuRepeat', head: 'Relax all edges', text: 'For each edge u→v with weight w: dist[v] = min(dist[v], dist[u] + w).' },
        { icon: 'LuListOrdered', head: 'V − 1 rounds', text: 'Repeat the full pass V − 1 times; stop early if nothing changes.' },
        { icon: 'LuSearchCheck', head: 'One more pass', text: 'If any edge still relaxes, a negative cycle is reachable.' },
      ],
    },
    {
      type: 'diagram', title: 'A graph with a negative edge',
      visual: { kind: 'boxes', nodes: [N('s', 0, 40, 'S'), N('a', 43, 0, 'A'), N('b', 43, 78, 'B'), N('c', 86, 40, 'C')], edges: [
        { a: 's', b: 'a', t: '4', dash: true },
        { a: 's', b: 'b', t: '5', tone: 'good' },
        { a: 'b', b: 'a', t: '−2', tone: 'good' },
        { a: 'a', b: 'c', t: '3', tone: 'good' },
        { a: 'b', b: 'c', t: '4', dash: true },
      ] },
      side: { head: 'Shortest distances', items: ['S 0, B 5, A 3 (via B), C 6.', 'S→A direct (4) loses to S→B→A (3).', 'Green: the shortest-path tree.', 'Edge order for the trace: SA, SB, AC, BA, BC.'] },
    },
    {
      type: 'table', title: 'Bellman-Ford trace',
      head: ['After', 'S', 'A', 'B', 'C', 'What changed'],
      widths: [0.14, 0.1, 0.1, 0.1, 0.1, 0.46],
      rows: [
        ['Start', '0', '∞', '∞', '∞', 'Only the source is known'],
        ['Round 1', '0', '3', '5', '7', 'A = 4, B = 5, C = 4 + 3, then A = 5 − 2'],
        ['Round 2', '0', '3', '5', '6', 'C = 3 + 3 using the improved A'],
        ['Round 3', '0', '3', '5', '6', 'No change: stop early'],
      ],
      note: 'V − 1 = 3 rounds is the limit. Edge order changes how fast it converges, never the final answer.',
    },
    {
      type: 'code', title: 'Bellman-Ford with negative cycle detection', lang: 'cpp', file: 'bellman_ford.cpp',
      code: `struct Edge { int u, v, w; };
const long long INF = LLONG_MAX / 4;

// returns false if a negative cycle is reachable from src
bool bellmanFord(int n, const vector<Edge>& edges, int src,
                 vector<long long>& dist) {
    dist.assign(n, INF);
    dist[src] = 0;
    for (int round = 1; round <= n - 1; round++) {
        bool changed = false;
        for (auto& [u, v, w] : edges)
            if (dist[u] != INF && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                changed = true;
            }
        if (!changed) break;                 // early exit
    }
    for (auto& [u, v, w] : edges)            // round n
        if (dist[u] != INF && dist[u] + w < dist[v])
            return false;                    // still improving
    return true;
}`,
      codeW: 8.4,
      points: ['Skip edges from unreached nodes.', 'Stop when a round changes nothing.', 'An nth improvement means a cycle.'],
    },
    {
      type: 'diagram', title: 'A negative cycle: no shortest path exists',
      visual: { kind: 'boxes', nodes: [N('s', 0, 40, 'S'), N('b', 43, 40, 'B'), N('c', 86, 0, 'C', 'warn'), N('d', 86, 78, 'D', 'warn')], edges: [
        { a: 's', b: 'b', t: '1' },
        { a: 'b', b: 'c', t: '1', tone: 'bad' },
        { a: 'c', b: 'd', t: '−3', tone: 'bad' },
        { a: 'd', b: 'b', t: '1', tone: 'bad' },
      ] },
      side: { head: 'Why it breaks', items: ['B→C→D→B sums to −1.', 'Each loop makes the path 1 cheaper.', 'Distances fall forever: “−∞”.', 'Bellman-Ford reports it in round V.'] },
    },
    {
      type: 'table', title: 'Where negative weights appear',
      head: ['Problem', 'Negative edge means…', 'Negative cycle means…'],
      widths: [0.26, 0.37, 0.37],
      rows: [
        ['Currency exchange (−log rate)', 'A profitable conversion', 'Arbitrage: free money loop'],
        ['Game with rewards', 'A cell that pays you', 'An infinite score exploit'],
        ['Scheduling constraints', 'Task B must start before A ends', 'The constraints cannot all hold'],
        ['Network costs with rebates', 'A link that refunds cost', 'A pricing bug to report'],
      ],
      note: 'Taking −log of exchange rates turns “multiply rates” into “add weights”, so arbitrage becomes a negative cycle.',
    },
    {
      type: 'code', title: 'LeetCode 787: cheapest flights within k stops', lang: 'cpp', file: 'cheapest_flights.cpp',
      code: `// at most k stops = at most k + 1 edges: run k + 1 rounds
int findCheapestPrice(int n, vector<vector<int>>& flights,
                      int src, int dst, int k) {
    const int INF = INT_MAX / 2;
    vector<int> dist(n, INF);
    dist[src] = 0;
    for (int round = 0; round <= k; round++) {
        vector<int> next = dist;          // read old, write new
        for (auto& f : flights) {
            int u = f[0], v = f[1], w = f[2];
            if (dist[u] + w < next[v]) next[v] = dist[u] + w;
        }
        dist = next;
    }
    return dist[dst] >= INF ? -1 : dist[dst];
}
// O(k · E) time, O(n) space`,
      points: ['Round r = paths of ≤ r edges.', 'The copy stops chaining in one round.', 'k + 1 rounds, not V − 1.'],
    },
    {
      type: 'table', title: 'LeetCode 787 trace: src 0, dst 3, k = 1',
      head: ['After', 'city 0', 'city 1', 'city 2', 'city 3', 'Note'],
      widths: [0.14, 0.12, 0.12, 0.12, 0.12, 0.38],
      rows: [
        ['Start', '0', '∞', '∞', '∞', 'Flights: 0→1 100, 1→2 100, 2→0 100'],
        ['Round 1', '0', '100', '∞', '∞', '1→3 600, 2→3 200'],
        ['Round 2', '0', '100', '200', '700', '0→1→3 uses one stop'],
      ],
      note: '0→1→2→3 costs 400 but needs two stops. Without the copy, round 2 could chain 1→2→3 and wrongly answer 400.',
    },
    {
      type: 'compare', title: 'Why not plain Dijkstra for k stops?', vs: true,
      cols: [
        { head: 'Plain Dijkstra', icon: 'LuX', tone: 'warn', items: ['State = city only', 'Settles city 2 at 200 via 1', 'Forgets how many stops that used', 'Can return a path with too many stops'] },
        { head: 'What works', icon: 'LuCheck', tone: 'good', items: ['Bounded Bellman-Ford: k + 1 rounds', 'Or BFS by levels with a cost array', 'Or Dijkstra on (city, stops) states', 'State must include the limit'] },
      ],
      verdict: 'When a constraint limits the path, put it in the state, or bound the rounds.',
    },
    {
      type: 'keyidea', icon: 'LuGrid3X3',
      statement: 'Floyd-Warshall finds the shortest path between every pair of nodes. For each node k in turn it asks: is going from i to j through k shorter than the best path we know? Three nested loops, with k on the outside.',
      sub: 'd[i][j] = min(d[i][j], d[i][k] + d[k][j]). O(V³) time, O(V²) space: fine for V up to about 400.',
    },
    {
      type: 'code', title: 'Floyd-Warshall', lang: 'cpp', file: 'floyd_warshall.cpp',
      code: `const int INF = 1e9;

// d[i][j] = edge weight, 0 on the diagonal, INF if no edge
void floydWarshall(vector<vector<int>>& d) {
    int n = d.size();
    for (int k = 0; k < n; k++)          // allowed middle node
        for (int i = 0; i < n; i++) {
            if (d[i][k] == INF) continue;
            for (int j = 0; j < n; j++)
                if (d[k][j] != INF && d[i][k] + d[k][j] < d[i][j])
                    d[i][j] = d[i][k] + d[k][j];
        }
    for (int i = 0; i < n; i++)          // negative cycle?
        if (d[i][i] < 0) cout << "negative cycle through " << i;
}
// LeetCode 1334: Find the City With the Smallest Number
// of Neighbours at a Threshold Distance uses exactly this.`,
      codeW: 8.4,
      points: ['k must be the outer loop.', 'Guard INF before adding.', 'd[i][i] < 0 reveals a cycle.'],
    },
    {
      type: 'diagram', title: 'Floyd-Warshall result on four nodes',
      visual: { kind: 'grid', rows: [[0, 3, 4, 6], [4, 0, 1, 3], [3, 6, 0, 2], [1, 4, 5, 0]], hot: [[0, 2], [0, 3], [1, 0], [1, 3], [2, 0], [2, 1], [3, 1], [3, 2]], caption: 'Row = from, column = to' },
      side: { head: 'Five directed edges', items: ['0→1 3, 0→2 7, 1→2 1, 2→3 2, 3→0 1.', 'Highlighted: improved via middle nodes.', '0→2 drops from 7 to 4 (via 1).', '1→0 = 1→2→3→0 = 4.'] },
    },
    {
      type: 'table', title: 'Choosing a shortest-path algorithm',
      head: ['Situation', 'Algorithm', 'Time'],
      widths: [0.44, 0.28, 0.28],
      rows: [
        ['Unweighted, or all weights equal', 'BFS', 'O(V + E)'],
        ['Weights 0 or 1 only', '0-1 BFS (deque)', 'O(V + E)'],
        ['Non-negative weights, one source', 'Dijkstra (min-heap)', 'O(E log V)'],
        ['Negative weights, or detect a negative cycle', 'Bellman-Ford', 'O(V · E)'],
        ['At most k edges', 'Bounded Bellman-Ford', 'O(k · E)'],
        ['All pairs, small V (≤ ~400)', 'Floyd-Warshall', 'O(V³)'],
      ],
      note: 'In a DAG, relax edges in topological order: O(V + E), and negative weights are fine.',
    },
    {
      type: 'mistakes', title: 'Shortest-path mistakes',
      items: [
        { bad: 'Updating dist in place in LeetCode 787.', fix: 'One round can then chain several edges. Read from the old array, write to a copy.' },
        { bad: 'Putting k as the inner loop in Floyd-Warshall.', fix: 'Wrong answers: k must be outermost so paths through 0..k are complete.' },
        { bad: 'dist[u] + w with dist[u] = INT_MAX.', fix: 'Overflow turns it negative. Skip unreached nodes or use INF = INT_MAX / 2.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'How many rounds does Bellman-Ford need, at most, on V nodes?', options: ['V − 1', 'V', 'E', 'log V'], answer: 0, why: 'A simple path has at most V − 1 edges; round V only checks for cycles.' },
      { q: 'Floyd-Warshall on 1,000 nodes does about how many relaxations?', options: ['10⁶', '10⁹', '10¹²', '10³'], answer: 1, why: 'V³ = 10⁹: slow, a few seconds in C++.' },
    ] },

    // ---------------- Session 26 ----------------
    { type: 'divider', n: 26, icon: 'LuUnplug', topics: ['Bridges and articulation points', 'Discovery and low-link times', 'Tarjan’s bridge algorithm', 'Weak points in real networks', 'Lab 13'] },
    {
      type: 'keyidea', icon: 'LuUnplug',
      statement: 'A bridge is an edge whose removal splits the graph; an articulation point is a vertex whose removal does the same. Both are single points of failure. One DFS finds them all: for every node record when it was discovered and the earliest node its subtree can reach by one back edge.',
      sub: 'Low-link: low[v] = the smallest discovery time reachable from v’s subtree using at most one back edge.',
    },
    {
      type: 'diagram', title: 'Two triangles joined by one link',
      visual: { kind: 'boxes', nodes: [N('n0', 0, 0, '0'), N('n2', 0, 78, '2'), N('n1', 28, 40, '1', 'warn'), N('n3', 58, 40, '3', 'warn'), N('n4', 86, 0, '4'), N('n5', 86, 78, '5')], edges: [
        { a: 'n0', b: 'n1', noHead: true },
        { a: 'n1', b: 'n2', noHead: true },
        { a: 'n2', b: 'n0', noHead: true },
        { a: 'n1', b: 'n3', t: 'bridge', noHead: true, tone: 'bad' },
        { a: 'n3', b: 'n4', noHead: true },
        { a: 'n4', b: 'n5', noHead: true },
        { a: 'n5', b: 'n3', noHead: true },
      ] },
      side: { head: 'Weak points', items: ['Bridge: 1–3. Cut it and two groups remain.', 'Articulation points: 1 and 3.', 'Triangle edges are safe: each has a detour.', 'LeetCode 1192 asks for the bridges.'] },
    },
    {
      type: 'table', title: 'DFS from 0: discovery and low-link times',
      head: ['Node', 'disc', 'low', 'Why low is that'],
      widths: [0.12, 0.12, 0.12, 0.64],
      rows: [
        ['0', '0', '0', 'The root'],
        ['1', '1', '0', 'Its child 2 has a back edge to 0'],
        ['2', '2', '0', 'Back edge 2–0'],
        ['3', '3', '3', 'Nothing below 3 reaches above 3'],
        ['4', '4', '3', 'Its child 5 has a back edge to 3'],
        ['5', '5', '3', 'Back edge 5–3'],
      ],
      note: 'Edge 1–3: low[3] = 3 > disc[1] = 1, so 3’s subtree cannot get back above 1 without it: a bridge.',
    },
    {
      type: 'table', title: 'The two tests',
      head: ['Find', 'Test on tree edge u → v', 'In our graph'],
      widths: [0.24, 0.42, 0.34],
      rows: [
        ['Bridge u–v', 'low[v] > disc[u]', '1–3: 3 > 1 ✓; 3–4: 3 > 3 ✗'],
        ['Articulation point u (not root)', 'low[v] ≥ disc[u] for some child v', '1: 3 ≥ 1 ✓; 3: 3 ≥ 3 ✓'],
        ['Articulation point: the root', 'Two or more DFS children', '0 has one child: not a cut point'],
      ],
      note: 'The only difference: > for bridges, ≥ for articulation points. Equal means v can reach u but not above it.',
    },
    {
      type: 'code', title: 'LeetCode 1192: critical connections (bridges)', lang: 'cpp', file: 'bridges.cpp',
      code: `vector<vector<pair<int,int>>> g;      // (neighbour, edge id)
vector<int> disc, low;
vector<vector<int>> bridges;
int timer = 0;

void dfs(int u, int parentEdge) {
    disc[u] = low[u] = timer++;
    for (auto [v, id] : g[u]) {
        if (id == parentEdge) continue;     // edge we came by
        if (disc[v] == -1) {                // tree edge
            dfs(v, id);
            low[u] = min(low[u], low[v]);
            if (low[v] > disc[u]) bridges.push_back({u, v});
        } else {
            low[u] = min(low[u], disc[v]);  // back edge
        }
    }
}
// setup: for edge i = (a, b): g[a] += {b, i}; g[b] += {a, i}
// disc.assign(n, -1); low.assign(n, 0);
// for every u with disc[u] == -1: dfs(u, -1)`,
      codeW: 8.4,
      points: ['Skip the parent edge by id.', 'Back edges use disc[v].', 'O(V + E), one DFS.'],
    },
    {
      type: 'code', title: 'Articulation points', lang: 'cpp', file: 'cut_vertices.cpp',
      code: `vector<vector<int>> g;
vector<int> disc, low;
vector<bool> isCut;
int timer = 0;

void dfs(int u, int parent) {
    disc[u] = low[u] = timer++;
    int children = 0;
    for (int v : g[u]) {
        if (v == parent) continue;
        if (disc[v] == -1) {
            children++;
            dfs(v, u);
            low[u] = min(low[u], low[v]);
            if (parent != -1 && low[v] >= disc[u]) isCut[u] = true;
        } else {
            low[u] = min(low[u], disc[v]);
        }
    }
    if (parent == -1 && children >= 2) isCut[u] = true;  // root rule
}`,
      codeW: 8.4,
      points: ['≥ instead of >.', 'The root needs two children.', 'Same DFS, same O(V + E).'],
    },
    {
      type: 'cards', title: 'Weak points in real networks',
      cards: [
        { icon: 'LuServer', head: 'Data centres', text: 'A single router joining two racks is an articulation point: add a second uplink.' },
        { icon: 'LuMapPinned', head: 'Road networks', text: 'A bridge in the graph is often a real bridge: closing it cuts a town off.' },
        { icon: 'LuZap', head: 'Power grids', text: 'Planners find cut lines so that one failure cannot black out a region.' },
        { icon: 'LuBoxes', head: 'Microservices', text: 'A service every request passes through is a cut vertex in the call graph.' },
      ],
    },
    {
      type: 'mistakes', title: 'Bridge and cut-vertex mistakes',
      items: [
        { bad: 'Skipping the parent node rather than the parent edge.', fix: 'With two parallel edges u–v, neither is a bridge. Skip by edge id.' },
        { bad: 'Using ≥ for bridges.', fix: 'low[v] = disc[u] means v can reach u another way. Bridges need >.' },
        { bad: 'Recursive DFS on 100,000 nodes in a long chain.', fix: 'The call stack can overflow. Raise the stack size or write the DFS iteratively.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Tree edge u→v with disc[u] = 4 and low[v] = 4. Is u–v a bridge?', options: ['Yes', 'No', 'Only if u is the root', 'Cannot tell'], answer: 1, why: 'low[v] must be strictly greater than disc[u].' },
      { q: 'The DFS root is an articulation point when…', options: ['It has a back edge', 'It has two or more DFS children', 'low[root] = 0', 'Always'], answer: 1, why: 'Removing it separates its child subtrees.' },
    ] },
    {
      type: 'table', title: 'Lab 13: three problems, three algorithms',
      head: ['Problem', 'Graph', 'Algorithm', 'Time'],
      widths: [0.32, 0.24, 0.24, 0.2],
      rows: [
        ['1584 Min Cost to Connect All Points', 'Dense, n² edges', 'Prim O(n²)', 'O(n²)'],
        ['743 Network Delay Time', 'Directed, weights ≥ 0', 'Dijkstra', 'O(E log V)'],
        ['787 Cheapest Flights Within K Stops', 'Directed, stop limit', 'Bellman-Ford, k + 1 rounds', 'O(k · E)'],
      ],
      note: 'Write down why each algorithm fits before you code. That reasoning is part of the sign-off.',
    },
    {
      type: 'lab', title: 'Lab 13: MST, Dijkstra and limited stops', ref: 'T39 · Lab 13', time: '2 hours',
      goal: 'Connect points with an MST, find the network delay with Dijkstra, and the cheapest flight with at most k stops (LeetCode 1584, 743, 787).',
      steps: [
        '1584: Prim without a heap; check n = 1.',
        '743: Dijkstra; return the max distance or −1.',
        '787: k + 1 rounds with a copied array.',
        'Bonus: 1192 bridges on the sample graph.',
      ],
      deliver: 'All three accepted, a test log with edge cases and the complexity of each, pushed to GitHub; trainer sign-off.',
      visual: { kind: 'terminal', title: 'lab13 tests', lines: ['$ ./lab13', '1584 5 points    20', '743  n=4 k=2     2', '743  unreachable -1', '787  k=1         700', '1192 bridges     [[1,3]]'] },
    },
  ],
  recap: [
    'Dijkstra fails with negative edges because it finalises nodes too early.',
    'Bellman-Ford relaxes every edge V − 1 times, O(V · E); a further improvement means a negative cycle.',
    'k stops = k + 1 rounds of Bellman-Ford, reading from the previous round’s array.',
    'Floyd-Warshall gives all pairs in O(V³) with k as the outer loop.',
    'Bridges: low[v] > disc[u]; articulation points: low[v] ≥ disc[u], or a root with two children.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Run Bellman-Ford by hand on the S, A, B, C graph with edges in reverse order.', 'Find the City With the Smallest Number of Neighbours (LeetCode 1334).'] },
    { level: 'Core', items: ['Detect currency arbitrage from an exchange-rate table with −log weights.', 'Critical Connections in a Network (LeetCode 1192).'] },
    { level: 'Stretch', items: ['Solve 787 with Dijkstra on (city, stops) states and compare.', 'Minimum Number of Days to Disconnect Island (LeetCode 1568).'] },
  ],
  next: {
    cards: [
      { icon: 'LuWaypoints', k: 'Next week', t: 'Strongly connected components, Euler paths with Hierholzer’s algorithm, then network flow and bipartite matching.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 13 signed off: LeetCode 1584, 743 and 787.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Can you draw a figure made of lines without lifting your pen or retracing a line? What decides it?' },
    ],
  },
};
