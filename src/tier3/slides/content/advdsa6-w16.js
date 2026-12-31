// Advanced Data Structures, week 16: course review (choosing BFS, DFS, DSU, MST or shortest path; comparing solutions; interview problems) and the Lab 15 mini project. Session 30.
const B = (id, x, y, w, h, t, tone) => ({ id, x, y, w, h, t, tone: tone || 'soft' });

module.exports = {
  weekTitle: 'Course review and the mini project',
  outcomes: [
    { icon: 'LuGitFork', t: 'Choose between BFS, DFS, union-find, MST and the shortest-path algorithms from a problem’s wording and constraints.' },
    { icon: 'LuScale', t: 'Compare two correct solutions on time, space and code risk, and defend the better one.' },
    { icon: 'LuMessageSquare', t: 'Work through interview-style graph problems out loud with a clear routine.' },
    { icon: 'LuBookOpen', t: 'Connect the tree half and the graph half of the course into one toolbox.' },
    { icon: 'LuTrophy', t: 'Build, measure and present the Lab 15 mini project with a complexity report.' },
  ],
  roadmap: [
    { icon: 'LuBuilding2', k: 'Week 15', t: 'Trees and graphs in industry', s: 'Real systems, patterns, timed set.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Review and mini project', s: 'Choosing algorithms; Lab 15.' },
    { icon: 'LuPresentation', k: 'Lab 15', t: 'Demo and report', s: 'Route finder, friends or dependencies.' },
    { icon: 'LuGraduationCap', k: 'After the course', t: 'Exams and interviews', s: 'End-term; placement season.' },
  ],
  body: [
    // ---------------- Session 30 ----------------
    { type: 'divider', n: 30, icon: 'LuGraduationCap', topics: ['Choosing the right algorithm', 'Comparing correct solutions', 'Interview-type problems', 'Course review: trees and graphs', 'Lab 15 mini project'] },
    {
      type: 'keyidea', icon: 'LuGitFork',
      statement: 'By now you know more algorithms than most problems need. The skill that remains is choosing: read what is asked (reach, distance, order, grouping, cheapest connection), read the weights and the constraints, and the right tool usually picks itself. A correct but wrong-sized tool still fails on time.',
      sub: 'Answer to last week’s question: a route finder needs Dijkstra (slowest: heap relaxations), a friend suggester needs depth-2 BFS (slowest: very popular users), and a resolver needs a topological sort with cycle reporting (linear time).',
    },
    {
      type: 'table', title: 'What is asked decides the algorithm',
      head: ['The problem asks for…', 'Use', 'Time'],
      widths: [0.42, 0.32, 0.26],
      rows: [
        ['Can I reach it? Which cells are connected?', 'BFS or DFS', 'O(V + E)'],
        ['Fewest steps, every edge costs the same', 'BFS', 'O(V + E)'],
        ['Groups that merge over time; is there a cycle?', 'Union-find (DSU)', 'O(E · α(V))'],
        ['Connect everything at the lowest total cost', 'Kruskal or Prim (MST)', 'O(E log V)'],
        ['Order tasks so prerequisites come first', 'Topological sort (Kahn)', 'O(V + E)'],
        ['Cheapest path with weights', 'Dijkstra, 0-1 BFS, Bellman-Ford', 'See next slide'],
      ],
      note: 'If the wording mentions “minimum number of moves”, think BFS before anything clever.',
    },
    {
      type: 'diagram', title: 'Which shortest-path algorithm?',
      visual: { kind: 'boxes', nodes: [
        B('w1', 0, 0, 32, 15, 'All weights equal', 'dark'),
        B('w2', 0, 21, 32, 15, 'Weights only 0 or 1', 'dark'),
        B('w3', 0, 42, 32, 15, 'Weights ≥ 0', 'dark'),
        B('w4', 0, 63, 32, 15, 'Some weights negative', 'dark'),
        B('w5', 0, 84, 32, 15, 'Every pair, n ≤ 400', 'dark'),
        B('a', 46, 0, 54, 15, 'BFS, O(V + E)', 'good'),
        B('b', 46, 21, 54, 15, '0-1 BFS with a deque, O(V + E)', 'good'),
        B('c', 46, 42, 54, 15, 'Dijkstra, O(E log V)', 'acc'),
        B('d', 46, 63, 54, 15, 'Bellman-Ford, O(V · E)', 'warn'),
        B('e', 46, 84, 54, 15, 'Floyd–Warshall, O(n³)', 'soft'),
      ], edges: [
        { a: 'w1', b: 'a' }, { a: 'w2', b: 'b' }, { a: 'w3', b: 'c' }, { a: 'w4', b: 'd' }, { a: 'w5', b: 'e' },
      ] },
      side: { head: 'Extra twists', items: ['At most K stops: Bellman-Ford K rounds.', 'Negative cycle: Bellman-Ford detects it.', 'Grid with costs: Dijkstra on cells.', 'Minimise the max edge: DSU or binary search.'] },
    },
    {
      type: 'table', title: 'Reading the constraints',
      head: ['Largest n (or V + E)', 'Allowed complexity', 'Typical algorithm'],
      widths: [0.28, 0.32, 0.4],
      rows: [
        ['≤ 20', 'O(2ⁿ · n)', 'Bitmask DP, brute force over subsets'],
        ['≤ 400', 'O(n³)', 'Floyd–Warshall'],
        ['≤ 5,000', 'O(n²)', 'Dense graph, adjacency matrix'],
        ['≤ 2 · 10⁵', 'O(n log n)', 'Dijkstra, Kruskal, segment tree'],
        ['≤ 10⁶ and more', 'O(n)', 'BFS, DFS, DSU, Kahn'],
      ],
      note: 'Rule of thumb: about 10⁸ simple operations per second in C++. Recursion deeper than about 10⁵ can overflow the stack; use an explicit stack.',
    },
    {
      type: 'compare', title: 'BFS or DFS?', vs: true,
      cols: [
        { head: 'BFS (queue)', icon: 'LuLayers', tone: 'acc', items: ['Visits level by level', 'Shortest path in unweighted graphs', 'Multi-source: start with many', 'Memory: the widest level'] },
        { head: 'DFS (stack or recursion)', icon: 'LuGitBranch', tone: 'good', items: ['Goes deep first', 'Cycles, topo order, bridges, SCC', 'Tree DP, backtracking', 'Memory: the deepest path'] },
      ],
      verdict: 'For plain reachability either works. Need distances: BFS. Need finish times or low-links: DFS.',
    },
    {
      type: 'compare', title: 'Kruskal or Prim?', vs: true,
      cols: [
        { head: 'Kruskal', icon: 'LuArrowDownWideNarrow', tone: 'acc', items: ['Sort edges, add if no cycle', 'Needs union-find', 'O(E log E)', 'Best for sparse edge lists'] },
        { head: 'Prim', icon: 'LuCircleDot', tone: 'good', items: ['Grow one tree with a heap', 'Needs adjacency lists', 'O(E log V); O(V²) dense', 'Best for dense graphs'] },
      ],
      verdict: 'Both give a minimum spanning tree. Kruskal is shorter to write in an interview; Prim wins on dense graphs with an O(V²) array version.',
    },
    {
      type: 'keyidea', icon: 'LuScale',
      statement: 'Two correct solutions are not equal. Compare them on time, extra space, how easy the code is to get right, and what happens at the limits: recursion depth, integer overflow, very dense or very sparse inputs. In interviews, naming the trade-off is worth as much as writing the faster code.',
      sub: 'Example: number of provinces (LeetCode 547) can be solved with DFS, BFS or union-find. All are O(n²) here; they differ in risk and reuse.',
    },
    {
      type: 'table', title: 'One problem, three solutions: number of provinces',
      head: ['Approach', 'Time', 'Extra space', 'Risk', 'Reuse'],
      widths: [0.18, 0.16, 0.18, 0.26, 0.22],
      rows: [
        ['Recursive DFS', 'O(n²)', 'O(n) call stack', 'Deep recursion if n is huge', 'Simplest to write'],
        ['Iterative BFS', 'O(n²)', 'O(n) queue', 'Slightly more code', 'Also gives distances'],
        ['Union-find', 'O(n² · α(n))', 'O(n) parent array', 'Forgetting path compression', 'Handles edges arriving online'],
      ],
      note: 'If edges arrive one by one and the count is needed after each, only union-find stays fast.',
    },
    {
      type: 'steps', title: 'An interview routine for graph problems',
      steps: [
        { icon: 'LuMessageCircle', head: 'Clarify', text: 'Directed? Weighted? Negative? Size limits? Disconnected parts?' },
        { icon: 'LuNetwork', head: 'Model', text: 'Say what the nodes and edges are, out loud, before coding.' },
        { icon: 'LuCode', head: 'Code', text: 'Pick the algorithm, state its complexity, then write clean code.' },
        { icon: 'LuTestTube', head: 'Test', text: 'Trace a tiny case, then an edge case: one node, no path, a cycle.' },
      ],
    },
    {
      type: 'cards', title: 'Interview problems for today',
      cards: [
        { icon: 'LuRadio', head: '743 Network Delay Time', text: 'Signal from node k: when do all nodes hear it? Dijkstra, then the maximum distance.' },
        { icon: 'LuLink', head: '684 Redundant Connection', text: 'One extra edge made a cycle: find it. Union-find in one pass.' },
        { icon: 'LuListOrdered', head: '210 Course Schedule II', text: 'Return a valid order, or empty if impossible. Kahn’s algorithm.' },
        { icon: 'LuWaves', head: '1162 As Far from Land', text: 'Water cell farthest from any land. Multi-source BFS from all land.' },
      ],
    },
    {
      type: 'code', title: '743 Network Delay Time: Dijkstra', lang: 'cpp', file: 'network_delay.cpp',
      code: `int networkDelayTime(vector<vector<int>>& t, int n, int k) {
    vector<vector<pair<int,int>>> adj(n + 1);
    for (auto& e : t) adj[e[0]].push_back({e[1], e[2]});
    vector<int> dist(n + 1, INT_MAX);
    priority_queue<pair<int,int>, vector<pair<int,int>>,
                   greater<>> pq;
    dist[k] = 0; pq.push({0, k});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;            // stale entry
        for (auto [v, w] : adj[u])
            if (d + w < dist[v]) {
                dist[v] = d + w;
                pq.push({dist[v], v});
            }
    }
    int ans = *max_element(dist.begin() + 1, dist.end());
    return ans == INT_MAX ? -1 : ans;
}`,
      points: ['Skip stale heap entries.', 'Answer = slowest node.', 'INT_MAX left: someone unreachable.'],
    },
    {
      type: 'code', title: '684 Redundant Connection: union-find', lang: 'cpp', file: 'redundant.cpp',
      code: `vector<int> findRedundantConnection(vector<vector<int>>& e) {
    vector<int> parent(e.size() + 1);
    iota(parent.begin(), parent.end(), 0);
    function<int(int)> find = [&](int x) {
        return parent[x] == x ? x : parent[x] = find(parent[x]);
    };
    for (auto& ed : e) {
        int a = find(ed[0]), b = find(ed[1]);
        if (a == b) return ed;     // already connected: cycle
        parent[a] = b;
    }
    return {};
}
// edges [[1,2],[1,3],[2,3]] -> [2,3]`,
      points: ['One pass, near-linear.', 'Path compression in find.', 'The first edge inside a group is extra.'],
    },
    {
      type: 'code', title: '1162 As Far from Land: multi-source BFS', lang: 'cpp', file: 'far_from_land.cpp',
      code: `int maxDistance(vector<vector<int>>& g) {
    int n = g.size(), best = -1;
    queue<pair<int,int>> q;
    vector<vector<int>> d(n, vector<int>(n, -1));
    for (int r = 0; r < n; r++)
        for (int c = 0; c < n; c++)
            if (g[r][c] == 1) { d[r][c] = 0; q.push({r, c}); }
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (!q.empty()) {
        auto [r, c] = q.front(); q.pop();
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue;
            if (d[nr][nc] != -1) continue;
            d[nr][nc] = d[r][c] + 1;
            best = max(best, d[nr][nc]);
            q.push({nr, nc});
        }
    }
    return best;          // -1 if all land or all water
}`,
      codeW: 8.4,
      points: ['All land cells start at once.', 'Each cell visited once: O(n²).', 'No BFS per water cell.'],
    },
    {
      type: 'mistakes', title: 'Choosing mistakes we saw this semester',
      items: [
        { bad: 'Dijkstra on a graph with negative edges.', fix: 'Wrong answers, no error. Check weights; use Bellman-Ford.' },
        { bad: 'A BFS from every cell to find the nearest land.', fix: 'O(n⁴) on a grid. One multi-source BFS is O(n²).' },
        { bad: 'Recursive DFS on 10⁶ nodes in a line.', fix: 'Stack overflow. Use an explicit stack or BFS.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Edges cost 0 or 1 and n = 10⁶. Best shortest-path choice?', options: ['Floyd–Warshall', '0-1 BFS with a deque', 'Bellman-Ford', 'DFS'], answer: 1, why: '0-1 BFS is O(V + E): push 0-edges to the front, 1-edges to the back.' },
      { q: 'Friendships arrive one at a time; after each, report the number of groups. Use…', options: ['BFS after every edge', 'Union-find', 'Dijkstra', 'Topological sort'], answer: 1, why: 'Each union is near O(1) and the group count drops by one when two groups merge.' },
    ] },
    {
      type: 'table', title: 'Course review: the tree half',
      head: ['Weeks', 'Topic', 'Signature technique'],
      widths: [0.12, 0.38, 0.5],
      rows: [
        ['1–3', 'Traversals, subtree problems, paths, LCA', 'Return values from children; binary lifting for LCA'],
        ['4–5', 'BSTs, balanced trees, B-trees, heaps', 'Ordered sets and maps; top-k with a heap'],
        ['6–7', 'Tries, segment trees, Fenwick trees', 'Prefix search; range queries and updates in O(log n)'],
        ['8', 'Tree DP and graph modelling', 'dp[node][state]; turning a story into nodes and edges'],
      ],
      note: 'Trees are graphs with no cycles: every tree trick is also a graph trick.',
    },
    {
      type: 'table', title: 'Course review: the graph half',
      head: ['Weeks', 'Topic', 'Signature technique'],
      widths: [0.12, 0.38, 0.5],
      rows: [
        ['9–10', 'BFS, DFS, cycles, bipartite, topo sort', 'Colouring; Kahn’s in-degree queue'],
        ['11', 'Union-find and MST', 'Path compression + union by rank; Kruskal'],
        ['12–13', 'Shortest paths, negative weights, all pairs', 'Dijkstra, 0-1 BFS, Bellman-Ford, Floyd–Warshall'],
        ['13–14', 'Bridges, SCC, Euler paths, flow', 'Low-link values; Hierholzer; augmenting paths'],
        ['15', 'Industry uses and patterns', 'B+ trees, A*, PageRank, dependency resolution'],
      ],
      note: 'If you can explain one problem per row from memory, you are ready for the end-term exam.',
    },
    {
      type: 'stat', title: 'The semester in numbers',
      lead: 'What you have worked through in this course:',
      stats: [
        { value: '30', label: 'sessions on trees and graphs' },
        { value: '15', label: 'labs, ending with your own project' },
        { value: '20+', label: 'named algorithms in your toolbox' },
      ],
    },
    {
      type: 'keyidea', icon: 'LuTrophy',
      statement: 'Lab 15 is a small but real program built on trees and graphs: a route finder, a friend suggester or a dependency resolver. It reads real-looking input, answers queries correctly and fast, and comes with a complexity report backed by measurements and a short presentation.',
      sub: 'Small and solid beats big and shaky: three features that always work are worth more than ten that sometimes do.',
    },
    {
      type: 'cards', title: 'Lab 15: pick one project',
      cards: [
        { icon: 'LuRoute', head: 'Route finder', text: 'Campus or metro map: shortest route by distance (Dijkstra) and by stops (BFS); print the path.' },
        { icon: 'LuUsers', head: 'Friend suggester', text: 'Social graph: suggest people at distance 2 ranked by mutual friends; find groups with DSU.' },
        { icon: 'LuPackage', head: 'Dependency resolver', text: 'Packages and requirements: install order with Kahn; report every package in a cycle.' },
        { icon: 'LuLightbulb', head: 'Your own idea', text: 'Any tree or graph problem of similar size, approved by the trainer in advance.' },
      ],
    },
    {
      type: 'table', title: 'Minimum features for each project',
      head: ['Project', 'Must have', 'Stretch'],
      widths: [0.2, 0.46, 0.34],
      rows: [
        ['Route finder', 'Load map file; Dijkstra and BFS queries; print path and cost', 'A* with a distance heuristic; avoid a closed station'],
        ['Friend suggester', 'Load users; top-5 suggestions by mutuals; group count with DSU', 'Exclude blocked users; explain each suggestion'],
        ['Dependency resolver', 'Load packages; install order; report cycles clearly', 'Install only what one package needs; parallel levels'],
      ],
      note: 'Every project: input from a file, at least 10⁴ nodes in one test, and a command-line menu or arguments.',
    },
    {
      type: 'code', title: 'One graph interface, three projects', lang: 'cpp', file: 'graph.h',
      code: `#pragma once
#include <string>
#include <unordered_map>
#include <vector>

class Graph {
public:
    int addNode(const std::string& name);     // returns id
    void addEdge(int u, int v, int w = 1, bool dir = false);
    int id(const std::string& name) const;    // -1 if unknown
    const std::vector<std::pair<int,int>>& out(int u) const;
    int size() const { return (int) names.size(); }
private:
    std::vector<std::string> names;
    std::unordered_map<std::string, int> ids;
    std::vector<std::vector<std::pair<int,int>>> adj;
};
// route finder:   dijkstra(g, src) -> dist, parent
// friends:        bfs to depth 2, count mutual friends
// dependencies:   kahn(g) -> order, or the nodes in a cycle`,
      points: ['Names in, ids inside.', 'Algorithms live outside the class.', 'Same loader for every project.'],
    },
    {
      type: 'table', title: 'The complexity report: one row per operation',
      head: ['Operation', 'Algorithm', 'Time', 'Space', 'Measured (V = 10⁵)'],
      widths: [0.2, 0.22, 0.2, 0.14, 0.24],
      rows: [
        ['Load graph', 'Adjacency lists', 'O(V + E)', 'O(V + E)', '120 ms'],
        ['Shortest route', 'Dijkstra + heap', 'O((V + E) log V)', 'O(V)', '38 ms per query'],
        ['Fewest stops', 'BFS', 'O(V + E)', 'O(V)', '9 ms per query'],
        ['Print path', 'Follow parent[]', 'O(path length)', 'O(1)', '< 1 ms'],
      ],
      note: 'Measured times are illustrative. Measure your own with std::chrono on a generated graph and check they grow as the Big-O predicts.',
    },
    {
      type: 'diagram', title: 'Does the measurement match the theory?',
      visual: { kind: 'chart', type: 'line', title: 'Dijkstra query time (ms, illustrative)', xTitle: 'Nodes (E ≈ 4V)', data: [
        { name: 'Time', labels: ['12.5k', '25k', '50k', '100k', '200k'], values: [4, 8.5, 18, 38, 80] },
      ] },
      side: { head: 'How to read it', items: ['Doubling V roughly doubles time.', 'Slightly more: the log V factor.', 'A jump to 4× would mean O(V²).', 'Put this chart in your report.'] },
    },
    {
      type: 'table', title: 'Presentation: seven minutes',
      head: ['Minutes', 'Content'],
      widths: [0.16, 0.84],
      rows: [
        ['0–1', 'The problem and who would use it'],
        ['1–3', 'Live demo: two normal queries and one edge case (no path, a cycle, unknown name)'],
        ['3–5', 'Algorithms chosen and why; one alternative you rejected'],
        ['5–6', 'Complexity table and the timing chart'],
        ['6–7', 'What you would build next; questions'],
      ],
      note: 'Have a recorded backup of the demo in case the live run fails, but try live first.',
    },
    {
      type: 'table', title: 'How Lab 15 is marked',
      head: ['Part', 'Marks', 'What examiners look for'],
      widths: [0.26, 0.12, 0.62],
      rows: [
        ['Correctness', '6', 'Right answers on the trainer’s hidden test inputs'],
        ['Algorithm choice', '4', 'Suitable algorithms, explained against alternatives'],
        ['Complexity report', '4', 'Big-O per operation, measured times that support it'],
        ['Code quality and tests', '3', 'Readable structure, edge cases tested'],
        ['Presentation', '3', 'Clear demo, confident answers to questions'],
      ],
      note: 'Total 20, illustrative split. Teams of two must both be able to explain every part.',
    },
    {
      type: 'mistakes', title: 'Mini project mistakes',
      items: [
        { bad: 'Testing only on a 6-node example.', fix: 'Bugs and slowness hide. Generate a 10⁵-node test.' },
        { bad: 'A report with Big-O but no measurements.', fix: 'Claims unbacked. Time each operation at several sizes.' },
        { bad: 'Crashing on a name that is not in the graph.', fix: 'Check id() for −1 and print a clear message.' },
      ],
    },
    {
      type: 'lab', title: 'Lab 15: mini project on trees and graphs', ref: 'T45 · Lab 15', time: '2 hours',
      goal: 'Build a route finder, friend suggester or dependency resolver, measure it, write the complexity report and present it.',
      steps: [
        'Load the input file into the Graph class.',
        'Implement the core queries; handle edge cases.',
        'Time each operation at three sizes; plot it.',
        'Present for seven minutes; answer questions.',
      ],
      deliver: 'Code, test inputs, complexity report with chart and slides pushed to GitHub; presentation marks recorded by the trainer.',
      visual: { kind: 'terminal', title: './route', lines: ['> route Library Hostel-B', 'Library > Admin > Hostel-B', 'cost 640 m, 2 hops', '> route Library Moon', 'unknown place: Moon'] },
    },
  ],
  recap: [
    'Let the question choose: reach and fewest steps → BFS; merging groups → DSU; cheapest network → MST; order → topological sort.',
    'For weighted paths, read the weights: 0-1 BFS, Dijkstra, Bellman-Ford or Floyd–Warshall; let the constraints confirm the choice.',
    'Compare correct solutions on time, space, risk and reuse, and say the trade-off out loud in interviews.',
    'The tree half (traversals to tree DP) and the graph half (BFS to flow) form one toolbox you can now use.',
    'Lab 15 turns that toolbox into a working, measured program with a complexity report and a short presentation.',
  ],
  practice: [
    { level: 'Warm-up', items: ['For each row of the “what is asked” table, solve one LeetCode problem of that type.', 'Explain to a friend why Dijkstra fails with negative edges, using a three-node example.'] },
    { level: 'Core', items: ['Solve 1631 Path With Minimum Effort twice: with Dijkstra and with binary search plus BFS.', 'Solve 1319 Number of Operations to Make Network Connected with union-find.'] },
    { level: 'Stretch', items: ['Add A* to the route finder and measure how many nodes it expands compared with Dijkstra.', 'Solve 332 Reconstruct Itinerary again without notes.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGraduationCap', k: 'After this week', t: 'The course is complete. Revise both halves for the end-term exam, one problem per review-table row.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 15 mini project, complexity report and presentation submitted and marked.' },
      { icon: 'LuBookOpen', k: 'Keep going', t: 'Placement season: two graph or tree problems a day, timed, explaining your choice before you code.' },
    ],
  },
};
