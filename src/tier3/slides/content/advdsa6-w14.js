// Advanced Data Structures, week 14: strongly connected components, Euler paths, network flow and bipartite matching, Lab 14. Sessions 27–28.
const N = (id, x, y, t, tone) => ({ id, x, y, w: 14, h: 20, t, tone: tone || 'acc' });

module.exports = {
  weekTitle: 'SCC, Euler paths and network flow',
  outcomes: [
    { icon: 'LuWaypoints', t: 'Find strongly connected components with Kosaraju’s and Tarjan’s algorithms in O(V + E).' },
    { icon: 'LuNetwork', t: 'Shrink a directed graph to its condensation DAG and use it to reason about reachability.' },
    { icon: 'LuRoute', t: 'Decide when an Euler path or circuit exists, and build one with Hierholzer’s algorithm.' },
    { icon: 'LuWorkflow', t: 'Explain maximum flow with residual graphs and augmenting paths; outline Edmonds-Karp.' },
    { icon: 'LuFlaskConical', t: 'Complete Lab 14: critical connections and itinerary reconstruction (LeetCode 1192, 332).' },
  ],
  roadmap: [
    { icon: 'LuUnplug', k: 'Week 13', t: 'Negative weights and weak points', s: 'Bellman-Ford, Floyd-Warshall, bridges.' },
    { icon: 'LuMapPin', k: 'This week', t: 'SCC, Euler paths and flow', s: 'Kosaraju, Tarjan, Hierholzer, matching.' },
    { icon: 'LuBuilding2', k: 'Week 15', t: 'Trees and graphs in industry', s: 'Real systems, mixed problem practice.' },
    { icon: 'LuFlaskConical', k: 'Lab 14', t: 'Bridges and itinerary', s: 'LeetCode 1192 and 332.' },
  ],
  body: [
    // ---------------- Session 27 ----------------
    { type: 'divider', n: 27, icon: 'LuWaypoints', topics: ['Strongly connected components', 'Kosaraju’s two-pass algorithm', 'Tarjan’s one-pass algorithm', 'Condensation graph', 'Euler paths and Hierholzer’s algorithm'] },
    {
      type: 'keyidea', icon: 'LuWaypoints',
      statement: 'In a directed graph, a strongly connected component (SCC) is a largest group of vertices in which every vertex can reach every other one. Every vertex belongs to exactly one SCC, and the SCCs split the graph into independent “islands” of mutual reachability.',
      sub: 'An undirected graph only has connected components. Direction is what makes SCCs interesting: u can reach v without v reaching u.',
    },
    {
      type: 'diagram', title: 'Eight edges, three components',
      visual: { kind: 'boxes', nodes: [N('n0', 0, 0, '0'), N('n1', 0, 78, '1'), N('n2', 22, 40, '2'), N('n3', 46, 40, '3', 'warn'), N('n4', 66, 0, '4', 'warn'), N('n5', 66, 78, '5', 'warn'), N('n6', 86, 40, '6', 'good')], edges: [
        { a: 'n0', b: 'n1' },
        { a: 'n1', b: 'n2' },
        { a: 'n2', b: 'n0' },
        { a: 'n2', b: 'n3' },
        { a: 'n3', b: 'n4' },
        { a: 'n4', b: 'n5' },
        { a: 'n5', b: 'n3' },
        { a: 'n5', b: 'n6' },
      ] },
      side: { head: 'Three SCCs', items: ['{0, 1, 2}: a cycle.', '{3, 4, 5}: another cycle.', '{6}: on its own.', '2 → 3 and 5 → 6 only go one way.'] },
    },
    {
      type: 'steps', title: 'Kosaraju’s algorithm: two DFS passes',
      steps: [
        { icon: 'LuSearch', head: 'Pass 1', text: 'DFS the graph; push each vertex on a stack when it finishes.' },
        { icon: 'LuArrowLeftRight', head: 'Reverse', text: 'Build the transpose: flip the direction of every edge.' },
        { icon: 'LuLayers', head: 'Pass 2', text: 'Pop vertices; each unvisited one starts a DFS on the transpose.' },
        { icon: 'LuGroup', head: 'Collect', text: 'Every vertex reached in one pass-2 DFS is one SCC.' },
      ],
    },
    {
      type: 'table', title: 'Kosaraju on the example graph',
      head: ['Step', 'What happens', 'Result'],
      widths: [0.16, 0.5, 0.34],
      rows: [
        ['Pass 1', 'DFS from 0: 0 → 1 → 2 → 3 → 4 → 5 → 6', 'Finish order 6, 5, 4, 3, 2, 1, 0'],
        ['Stack', 'Last to finish is on top', 'Top: 0, then 1, 2, 3, 4, 5, 6'],
        ['Pass 2', 'Pop 0, DFS in transpose: 0 → 2 → 1', 'SCC {0, 2, 1}'],
        ['', 'Pop 3 (1, 2 done), DFS: 3 → 5 → 4', 'SCC {3, 5, 4}'],
        ['', 'Pop 6, DFS: nothing new', 'SCC {6}'],
      ],
      note: 'In the transpose, edge 2 → 3 becomes 3 → 2, so pass 2 cannot leak from {0, 1, 2} into {3, 4, 5}.',
    },
    {
      type: 'code', title: 'Kosaraju in C++', lang: 'cpp', file: 'kosaraju.cpp',
      code: `vector<vector<int>> g, gt;        // graph and its transpose
vector<bool> seen;
vector<int> order, comp;

void dfs1(int u) {
    seen[u] = true;
    for (int v : g[u]) if (!seen[v]) dfs1(v);
    order.push_back(u);               // finished
}
void dfs2(int u, int c) {
    comp[u] = c;
    for (int v : gt[u]) if (comp[v] == -1) dfs2(v, c);
}
int kosaraju(int n) {
    seen.assign(n, false); comp.assign(n, -1);
    for (int u = 0; u < n; u++) if (!seen[u]) dfs1(u);
    int c = 0;
    for (int i = n - 1; i >= 0; i--)  // latest finish first
        if (comp[order[i]] == -1) dfs2(order[i], c++);
    return c;                         // number of SCCs
}`,
      codeW: 8.4,
      points: ['Two DFS passes: O(V + E).', 'comp[u] is u’s SCC number.', 'Pass 2 runs on gt.'],
    },
    {
      type: 'keyidea', icon: 'LuTimer',
      statement: 'Tarjan’s algorithm finds every SCC in one DFS. Like last week’s bridge finder it records disc[u] and low[u], and also keeps a stack of vertices still waiting for a component. When low[u] == disc[u], u is the root of an SCC: pop the stack down to u.',
      sub: 'low[u] here only uses vertices still on the stack, so finished components are never counted again.',
    },
    {
      type: 'code', title: 'Tarjan’s SCC algorithm', lang: 'cpp', file: 'tarjan_scc.cpp',
      code: `vector<int> disc, low, comp, st;
vector<bool> onStack;
int timer = 0, ncomp = 0;

void dfs(int u) {
    disc[u] = low[u] = timer++;
    st.push_back(u); onStack[u] = true;
    for (int v : g[u]) {
        if (disc[v] == -1) {                // tree edge
            dfs(v);
            low[u] = min(low[u], low[v]);
        } else if (onStack[v]) {            // back edge in stack
            low[u] = min(low[u], disc[v]);
        }
    }
    if (low[u] == disc[u]) {                // u roots an SCC
        int v;
        do { v = st.back(); st.pop_back();
             onStack[v] = false; comp[v] = ncomp; } while (v != u);
        ncomp++;
    }
}`,
      codeW: 8.4,
      points: ['One pass, no transpose.', 'onStack skips finished SCCs.', 'SCCs come out in reverse topological order.'],
    },
    {
      type: 'compare', title: 'Kosaraju or Tarjan?', vs: true,
      cols: [
        { head: 'Kosaraju', icon: 'LuLayers', tone: 'acc', items: ['Two DFS passes and a transpose', 'Easy to explain and get right', 'Extra memory for gt', 'SCCs in topological order'] },
        { head: 'Tarjan', icon: 'LuTimer', tone: 'good', items: ['One DFS, one stack', 'Reuses the disc/low idea', 'No transpose needed', 'SCCs in reverse topological order'] },
      ],
      verdict: 'Both are O(V + E). In an interview, write the one you can explain without slips; Tarjan is common in contest code.',
    },
    {
      type: 'diagram', title: 'The condensation graph is always a DAG',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 34, w: 24, h: 30, t: 'A = {0, 1, 2}', tone: 'acc' },
        { id: 'b', x: 38, y: 34, w: 24, h: 30, t: 'B = {3, 4, 5}', tone: 'warn' },
        { id: 'c', x: 76, y: 34, w: 24, h: 30, t: 'C = {6}', tone: 'good' },
      ], edges: [
        { a: 'a', b: 'b', t: '2 → 3' },
        { a: 'b', b: 'c', t: '5 → 6' },
      ] },
      side: { head: 'Shrink each SCC to one node', items: ['Keep edges between different SCCs.', 'A cycle would merge two SCCs.', 'So the result has no cycles.', 'Now topological sort and DP work.'] },
    },
    {
      type: 'table', title: 'Where SCCs are used',
      head: ['Problem', 'How SCCs help'],
      widths: [0.32, 0.68],
      rows: [
        ['2-SAT', 'x and ¬x in the same SCC means the formula cannot be satisfied'],
        ['Deadlock detection', 'Processes waiting on each other in a cycle form one SCC'],
        ['Module dependencies', 'An SCC of size > 1 is a circular import to break'],
        ['Social and web graphs', 'Groups where everyone can reach everyone: a tight community'],
        ['Minimum edges to add', 'Count sources and sinks of the condensation DAG'],
      ],
      note: 'A pattern: condense first, then solve an easier problem on the DAG.',
    },
    {
      type: 'stat', title: 'Linear time, whatever the graph',
      lead: 'Cost of finding all SCCs on a graph with V vertices and E edges:',
      stats: [
        { value: 'O(V + E)', label: 'Kosaraju and Tarjan' },
        { value: '1 DFS', label: 'Tarjan; Kosaraju needs 2' },
        { value: '10⁶ edges', label: 'well under a second in C++' },
      ],
    },
    {
      type: 'mistakes', title: 'SCC mistakes',
      items: [
        { bad: 'Running pass 2 of Kosaraju on the original graph.', fix: 'It leaks across one-way edges. Pass 2 must use the transpose.' },
        { bad: 'In Tarjan, updating low from any visited vertex.', fix: 'Only from vertices still on the stack; finished SCCs are closed.' },
        { bad: 'Deep recursion on a long chain of 10⁵ vertices.', fix: 'The call stack overflows. Raise the limit or write an iterative DFS.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why does a condensation graph have no cycles?', options: ['DFS removes them', 'A cycle between SCCs would make them one SCC', 'Edges are undirected', 'It has only one node'], answer: 1, why: 'All vertices on a cycle reach each other.' },
      { q: 'In Kosaraju, which vertex starts the first pass-2 DFS?', options: ['Vertex 0', 'The last vertex to finish in pass 1', 'The vertex with most edges', 'Any vertex'], answer: 1, why: 'It lies in a source SCC of the condensation.' },
    ] },
    {
      type: 'keyidea', icon: 'LuPencil',
      statement: 'An Euler path uses every edge exactly once; an Euler circuit does that and ends where it started. Whether one exists depends only on degrees: each time you pass through a vertex you use one edge in and one edge out, so every vertex except the two ends needs an even degree.',
      sub: 'Answer to last week’s question: you can draw the figure without lifting your pen if it is connected and has zero or two odd-degree corners.',
    },
    {
      type: 'table', title: 'When does an Euler path exist?',
      head: ['Graph', 'Euler circuit', 'Euler path (not a circuit)'],
      widths: [0.2, 0.38, 0.42],
      rows: [
        ['Undirected', 'Every vertex has even degree', 'Exactly two vertices have odd degree: start at one'],
        ['Directed', 'in = out at every vertex', 'One start (out = in + 1), one end (in = out + 1)'],
        ['Both', 'All edges in one connected piece', 'All edges in one connected piece'],
      ],
      note: 'Vertices with no edges can be ignored. Check connectivity only over vertices that have edges.',
    },
    {
      type: 'diagram', title: 'The house you can draw in one stroke',
      visual: { kind: 'boxes', nodes: [N('r', 43, 0, 'R'), N('tl', 14, 36, 'TL'), N('tr', 72, 36, 'TR'), N('bl', 14, 78, 'BL', 'warn'), N('br', 72, 78, 'BR', 'warn')], edges: [
        { a: 'tl', b: 'r', noHead: true },
        { a: 'r', b: 'tr', noHead: true },
        { a: 'tl', b: 'tr', noHead: true },
        { a: 'tl', b: 'bl', noHead: true },
        { a: 'tr', b: 'br', noHead: true },
        { a: 'bl', b: 'br', noHead: true },
        { a: 'bl', b: 'tr', noHead: true, dash: true },
        { a: 'br', b: 'tl', noHead: true, dash: true },
      ] },
      side: { head: 'Degrees decide', items: ['BL and BR: degree 3 (odd).', 'TL, TR: 4; R: 2 (even).', 'Two odd: a path from BL to BR.', 'No circuit: you cannot end at BL.'] },
    },
    {
      type: 'steps', title: 'Hierholzer’s algorithm',
      steps: [
        { icon: 'LuPlay', head: 'Start', text: 'At the odd (or out > in) vertex; any vertex with edges for a circuit.' },
        { icon: 'LuFootprints', head: 'Walk', text: 'Follow unused edges, deleting each one, until you are stuck.' },
        { icon: 'LuUndo2', head: 'Back up', text: 'When stuck, add the vertex to the answer and step back.' },
        { icon: 'LuArrowDownUp', head: 'Reverse', text: 'Side loops get spliced in; reverse the answer at the end.' },
      ],
    },
    {
      type: 'table', title: 'Hierholzer by hand: a directed graph',
      head: ['Stack', 'Action', 'Answer so far'],
      widths: [0.3, 0.38, 0.32],
      rows: [
        ['A', 'Edges: A→B, B→C, C→A, A→D, D→A', '—'],
        ['A B C A', 'Walk A→B→C→A', '—'],
        ['A B C A D A', 'From A, still A→D; walk A→D→A', '—'],
        ['A B C A D', 'A stuck: pop', 'A'],
        ['(empty)', 'Pop D, A, C, B, A in turn', 'A D A C B A'],
      ],
      note: 'Reverse the answer: A → B → C → A → D → A uses all five edges once. The loop A→D→A was spliced in.',
    },
    {
      type: 'code', title: 'Hierholzer with an explicit stack', lang: 'cpp', file: 'hierholzer.cpp',
      code: `// directed graph; adj[u] lists out-neighbours
vector<int> eulerPath(vector<vector<int>>& adj, int start) {
    vector<int> idx(adj.size(), 0);   // next unused edge of u
    vector<int> st = {start}, path;
    while (!st.empty()) {
        int u = st.back();
        if (idx[u] < (int)adj[u].size()) {
            st.push_back(adj[u][idx[u]++]);   // use edge u -> v
        } else {
            path.push_back(u);                // stuck: emit
            st.pop_back();
        }
    }
    reverse(path.begin(), path.end());
    return path;   // check path.size() == edges + 1
}`,
      points: ['Each edge used once: O(V + E).', 'idx[u] deletes edges cheaply.', 'Size check catches a disconnected graph.'],
    },
    {
      type: 'code', title: 'LeetCode 332: reconstruct itinerary', lang: 'cpp', file: 'itinerary.cpp',
      code: `vector<string> findItinerary(vector<vector<string>>& tickets) {
    // min-heap per airport: smallest destination first
    unordered_map<string, priority_queue<string,
        vector<string>, greater<string>>> adj;
    for (auto& t : tickets) adj[t[0]].push(t[1]);

    vector<string> route, st = {"JFK"};
    while (!st.empty()) {
        string u = st.back();
        if (!adj[u].empty()) {
            st.push_back(adj[u].top());
            adj[u].pop();               // use the ticket
        } else {
            route.push_back(u);
            st.pop_back();
        }
    }
    reverse(route.begin(), route.end());
    return route;
}`,
      points: ['Hierholzer with sorted choices.', 'Gives the lexically smallest route.', 'O(E log E) for the heaps.'],
    },
    {
      type: 'table', title: 'Tracing LeetCode 332',
      head: ['Step', 'Stack', 'Route (reversed)'],
      widths: [0.34, 0.4, 0.26],
      rows: [
        ['Tickets', 'JFK→SFO, JFK→ATL, SFO→ATL, ATL→JFK, ATL→SFO', ''],
        ['Greedy walk', 'JFK ATL JFK SFO ATL SFO', '—'],
        ['SFO has no tickets', 'pop SFO', 'SFO'],
        ['Then all stuck', 'pop ATL, SFO, JFK, ATL, JFK', 'SFO ATL SFO JFK ATL JFK'],
      ],
      note: 'Answer: JFK → ATL → JFK → SFO → ATL → SFO. A plain greedy walk can get stuck early; Hierholzer splices the dead end in correctly.',
    },
    {
      type: 'mistakes', title: 'Euler path mistakes',
      items: [
        { bad: 'Greedy DFS that just follows the smallest edge and stops.', fix: 'It can strand edges. Emit on the way back (Hierholzer), then reverse.' },
        { bad: 'Checking degrees but not connectivity.', fix: 'Two separate cycles pass the degree test. Check the path length too.' },
        { bad: 'Using a set for tickets in LeetCode 332.', fix: 'Duplicate tickets are allowed. Use a multiset or a min-heap.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'An undirected graph has four odd-degree vertices. Euler path?', options: ['Yes, a circuit', 'Yes, a path', 'No', 'Only if it is a tree'], answer: 2, why: 'At most two vertices may have odd degree.' },
      { q: 'In Hierholzer, when is a vertex added to the answer?', options: ['When first visited', 'When it has no unused edges left', 'When its degree is odd', 'At the start'], answer: 1, why: 'Emit when stuck, then reverse the list.' },
    ] },

    // ---------------- Session 28 ----------------
    { type: 'divider', n: 28, icon: 'LuWorkflow', topics: ['Flow networks and capacities', 'Residual graphs and augmenting paths', 'Ford-Fulkerson and Edmonds-Karp', 'Max-flow min-cut', 'Bipartite matching; Lab 14'] },
    {
      type: 'keyidea', icon: 'LuWorkflow',
      statement: 'A flow network is a directed graph where each edge has a capacity: the most it can carry, like litres per second in a pipe. Maximum flow asks how much can travel from a source S to a sink T, if no edge carries more than its capacity and every other vertex passes on exactly what it receives.',
      sub: 'Pipes, roads, data links, and, less obviously, assignment problems all reduce to this one question.',
    },
    {
      type: 'diagram', title: 'A small flow network',
      visual: { kind: 'boxes', nodes: [N('s', 0, 40, 'S', 'dark'), N('a', 40, 0, 'A'), N('b', 40, 78, 'B'), N('t', 86, 40, 'T', 'dark')], edges: [
        { a: 's', b: 'a', t: '10' },
        { a: 's', b: 'b', t: '5' },
        { a: 'a', b: 'b', t: '15' },
        { a: 'a', b: 't', t: '5' },
        { a: 'b', b: 't', t: '10' },
      ] },
      side: { head: 'Edge labels are capacities', items: ['S can push 15 in total.', 'But only 5 + 10 can reach T.', 'A must send some flow via B.', 'Maximum flow here: 15.'] },
    },
    {
      type: 'keyidea', icon: 'LuUndo2',
      statement: 'The residual graph shows what can still change. An edge with capacity c and flow f has c − f left going forward, and a reverse edge with f that lets a later path undo flow sent earlier. An augmenting path is any S-to-T path in the residual graph; push its smallest residual capacity along it.',
      sub: 'Without reverse edges a bad first choice can block the optimum. With them, greedy augmenting always reaches the maximum.',
    },
    {
      type: 'table', title: 'Augmenting paths on the example',
      head: ['Round', 'Augmenting path', 'Bottleneck', 'Total flow'],
      widths: [0.14, 0.38, 0.22, 0.26],
      rows: [
        ['1', 'S → A → T', 'min(10, 5) = 5', '5'],
        ['2', 'S → B → T', 'min(5, 10) = 5', '10'],
        ['3', 'S → A → B → T', 'min(5, 15, 5) = 5', '15'],
        ['4', 'none: S → A, S → B are full', '—', '15 (maximum)'],
      ],
      note: 'Any order of paths reaches 15; a bad order just takes more rounds.',
    },
    {
      type: 'compare', title: 'Ford-Fulkerson or Edmonds-Karp?', vs: true,
      cols: [
        { head: 'Ford-Fulkerson (DFS)', icon: 'LuShuffle', tone: 'warn', items: ['Any augmenting path, often by DFS', 'O(E · F), F = max flow value', 'Slow when capacities are huge', 'May not stop with irrational capacities'] },
        { head: 'Edmonds-Karp (BFS)', icon: 'LuRadar', tone: 'good', items: ['Shortest augmenting path by BFS', 'O(V · E²), whatever the capacities', 'Easy to code with a matrix', 'Dinic is faster for big graphs'] },
      ],
      verdict: 'Edmonds-Karp is the safe default to write; know that Dinic’s algorithm exists for contest-sized inputs.',
    },
    {
      type: 'code', title: 'Edmonds-Karp with a capacity matrix', lang: 'cpp', file: 'edmonds_karp.cpp',
      code: `int maxFlow(vector<vector<int>> cap, int s, int t) {
    int n = cap.size(), flow = 0;
    while (true) {
        vector<int> par(n, -1); par[s] = s;
        queue<int> q; q.push(s);
        while (!q.empty() && par[t] == -1) {      // BFS
            int u = q.front(); q.pop();
            for (int v = 0; v < n; v++)
                if (par[v] == -1 && cap[u][v] > 0)
                    par[v] = u, q.push(v);
        }
        if (par[t] == -1) return flow;            // no path left
        int push = INT_MAX;
        for (int v = t; v != s; v = par[v])
            push = min(push, cap[par[v]][v]);     // bottleneck
        for (int v = t; v != s; v = par[v]) {     // forward, reverse
            cap[par[v]][v] -= push; cap[v][par[v]] += push;
        }
        flow += push;
    }
}`,
      codeW: 8.4,
      points: ['cap holds residual capacities.', 'Reverse edge += push.', 'Matrix suits V up to ~500.'],
    },
    {
      type: 'keyidea', icon: 'LuScissors',
      statement: 'A cut splits the vertices into a side with S and a side with T; its capacity is the total of edges going from the S side to the T side. The max-flow min-cut theorem says the largest flow equals the smallest cut. When no augmenting path is left, the vertices still reachable from S form that minimum cut.',
      sub: 'In the example the cut {S} | {A, B, T} has capacity 10 + 5 = 15, matching the flow: that proves 15 is the maximum.',
    },
    {
      type: 'table', title: 'Problems that are secretly flow',
      head: ['Problem', 'Network', 'Answer'],
      widths: [0.26, 0.44, 0.3],
      rows: [
        ['Assign interns to projects', 'S → intern → project → T, all capacity 1', 'Max flow = pairs'],
        ['Network reliability', 'Each link capacity 1', 'Min cut = links to break'],
        ['Image segmentation', 'Pixels linked to S and T by likelihood', 'Min cut = the boundary'],
        ['Delivery capacity', 'Roads as edges, trucks per hour', 'Max flow = throughput'],
        ['Exam room allocation', 'Exams → rooms with seat capacities', 'Feasible if flow = students'],
      ],
      note: 'The hard part is building the network; the max-flow code stays the same.',
    },
    {
      type: 'diagram', title: 'Bipartite matching: interns and projects',
      visual: { kind: 'boxes', nodes: [
        { id: 'i1', x: 0, y: 0, w: 26, h: 20, t: 'Kavya', tone: 'acc' },
        { id: 'i2', x: 0, y: 39, w: 26, h: 20, t: 'Rohan', tone: 'acc' },
        { id: 'i3', x: 0, y: 78, w: 26, h: 20, t: 'Ishita', tone: 'acc' },
        { id: 'p1', x: 74, y: 0, w: 26, h: 20, t: 'Search', tone: 'good' },
        { id: 'p2', x: 74, y: 39, w: 26, h: 20, t: 'Payments', tone: 'good' },
        { id: 'p3', x: 74, y: 78, w: 26, h: 20, t: 'Maps', tone: 'good' },
      ], edges: [
        { a: 'i1', b: 'p1', noHead: true },
        { a: 'i1', b: 'p2', noHead: true, dash: true },
        { a: 'i2', b: 'p1', noHead: true, dash: true },
        { a: 'i2', b: 'p3', noHead: true },
        { a: 'i3', b: 'p2', noHead: true },
      ] },
      side: { head: 'Who can do what', items: ['Edges: an intern can take a project.', 'Solid edges: one perfect matching.', 'Each intern and project used once.', 'Max matching = max flow with capacity 1.'] },
    },
    {
      type: 'code', title: 'Kuhn’s augmenting-path matching', lang: 'cpp', file: 'matching.cpp',
      code: `vector<vector<int>> adj;   // adj[intern] = projects allowed
vector<int> matchP;        // matchP[project] = intern or -1
vector<bool> used;

bool tryKuhn(int i) {
    for (int p : adj[i]) {
        if (used[p]) continue;
        used[p] = true;   // project free, or its intern can move
        if (matchP[p] == -1 || tryKuhn(matchP[p])) {
            matchP[p] = i; return true;
        }
    }
    return false;
}
int maxMatching(int interns, int projects) {
    matchP.assign(projects, -1); int pairs = 0;
    for (int i = 0; i < interns; i++) {
        used.assign(projects, false);
        if (tryKuhn(i)) pairs++;
    }
    return pairs;
}`,
      codeW: 8.4,
      points: ['Each call finds one augmenting path.', 'O(V · E) overall.', 'Same idea as flow, less code.'],
    },
    {
      type: 'table', title: 'Kuhn by hand',
      head: ['Intern', 'Tries', 'Result', 'Matching'],
      widths: [0.16, 0.4, 0.2, 0.24],
      rows: [
        ['Kavya', 'Search is free', 'matched', 'K–Search'],
        ['Rohan', 'Search taken; can Kavya move? Yes, to Payments', 'matched', 'K–Pay, R–Search'],
        ['Ishita', 'Payments taken; Kavya → Search? Rohan → Maps', 'matched', 'K–Search, R–Maps, I–Pay'],
      ],
      note: 'Each step reshuffles earlier pairs along an augmenting path. Three interns, three pairs: a perfect matching.',
    },
    {
      type: 'mistakes', title: 'Flow and matching mistakes',
      items: [
        { bad: 'Forgetting the reverse edge when pushing flow.', fix: 'Earlier choices cannot be undone and the answer is too small.' },
        { bad: 'Not resetting used[] before each intern in Kuhn.', fix: 'Later interns see stale marks and fail to match.' },
        { bad: 'Using an adjacency matrix for 10⁵ vertices.', fix: '10¹⁰ cells will not fit. Use edge lists with paired reverse edges.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'An augmenting path has residual capacities 7, 3, 9. Flow added?', options: ['19', '9', '3', '7'], answer: 2, why: 'The bottleneck is the smallest residual capacity.' },
      { q: 'Max flow is 12. What is the minimum cut capacity?', options: ['Less than 12', '12', 'More than 12', 'Cannot tell'], answer: 1, why: 'Max-flow min-cut: they are always equal.' },
    ] },
    {
      type: 'steps', title: 'Lab 14: two problems in two hours',
      steps: [
        { icon: 'LuUnplug', head: '1192 (45 min)', text: 'Critical connections: Tarjan’s bridges from week 13, undirected.' },
        { icon: 'LuTestTube', head: 'Test (15 min)', text: 'Chain, cycle, two cycles joined by one edge, n = 2.' },
        { icon: 'LuPlane', head: '332 (45 min)', text: 'Reconstruct itinerary: Hierholzer with min-heaps.' },
        { icon: 'LuFileText', head: 'Write-up (15 min)', text: 'Complexity of each and why greedy alone fails on 332.' },
      ],
    },
    {
      type: 'code', title: 'Lab part 1: critical connections', lang: 'cpp', file: 'critical_connections.cpp',
      code: `vector<vector<int>> adj, res;
vector<int> disc, low; int timer = 0;
void dfs(int u, int parent) {
    disc[u] = low[u] = timer++;
    for (int v : adj[u]) {
        if (v == parent) continue;           // skip the tree edge
        if (disc[v] == -1) {
            dfs(v, u);
            low[u] = min(low[u], low[v]);
            if (low[v] > disc[u]) res.push_back({u, v});  // bridge
        } else low[u] = min(low[u], disc[v]);
    }
}
vector<vector<int>> criticalConnections(int n,
        vector<vector<int>>& conns) {
    adj.assign(n, {}); disc.assign(n, -1); low.assign(n, 0);
    for (auto& e : conns) { adj[e[0]].push_back(e[1]);
                            adj[e[1]].push_back(e[0]); }
    dfs(0, -1);                               // graph is connected
    return res;
}`,
      codeW: 8.4,
      points: ['low[v] > disc[u]: a bridge.', 'Problem promises no parallel edges.', 'O(V + E).'],
    },
    {
      type: 'table', title: 'Test cases for Lab 14',
      head: ['Problem', 'Input', 'Expected'],
      widths: [0.14, 0.5, 0.36],
      rows: [
        ['1192', 'n = 4, [[0,1],[1,2],[2,0],[1,3]]', '[[1,3]]'],
        ['1192', 'n = 2, [[0,1]]', '[[0,1]]'],
        ['1192', 'Cycle 0-1-2-3-0', '[] (no bridges)'],
        ['332', '[MUC,LHR],[JFK,MUC],[SFO,SJC],[LHR,SFO]', 'JFK MUC LHR SFO SJC'],
        ['332', '[JFK,KUL],[JFK,NRT],[NRT,JFK]', 'JFK NRT JFK KUL'],
      ],
      note: 'The last case is the trap: greedy picks KUL first and gets stuck. Hierholzer still returns the right route.',
    },
    {
      type: 'lab', title: 'Lab 14: bridges and itinerary', ref: 'T42 · Lab 14', time: '2 hours',
      goal: 'Find the critical connections of a network with Tarjan’s bridge algorithm, and rebuild a flight itinerary that uses every ticket with Hierholzer’s algorithm (LeetCode 1192, 332).',
      steps: [
        '1192: disc/low DFS; collect bridges.',
        'Test chain, cycle, joined cycles, n = 2.',
        '332: min-heap per airport; emit when stuck.',
        'Explain why the KUL case breaks plain greedy.',
      ],
      deliver: 'Both accepted on LeetCode, a test log with the five cases above and the complexity of each, pushed to GitHub; trainer sign-off.',
      visual: { kind: 'terminal', title: 'lab14 tests', lines: ['$ ./lab14', '1192 sample      [[1,3]]', '1192 n=2         [[0,1]]', '1192 cycle       []', '332  sample      JFK MUC LHR..', '332  trap        JFK NRT JFK KUL'] },
    },
  ],
  recap: [
    'An SCC is a largest set of mutually reachable vertices; Kosaraju (two passes, transpose) and Tarjan (one pass, stack) both run in O(V + E).',
    'Shrinking each SCC to a node gives a DAG, where topological order and DP apply.',
    'Euler paths need zero or two odd vertices (directed: in/out balance) and one connected piece of edges.',
    'Hierholzer walks unused edges, emits vertices when stuck and reverses; LeetCode 332 adds min-heaps.',
    'Max flow augments along residual paths with reverse edges; it equals the min cut; matching is flow with capacity 1.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Run Tarjan by hand on the eight-edge example and list SCCs in output order.', 'Decide which of the letters E, A, B, H can be drawn in one stroke.'] },
    { level: 'Core', items: ['Count the minimum edges to make a directed graph strongly connected.', 'Valid Arrangement of Pairs (LeetCode 2097).'] },
    { level: 'Stretch', items: ['Solve 2-SAT for a small set of clauses with SCCs.', 'Maximum Students Taking Exam (LeetCode 1349) with bipartite matching.'] },
  ],
  next: {
    cards: [
      { icon: 'LuBuilding2', k: 'Next week', t: 'Trees and graphs in industry: where these structures run in real systems, then a mixed set of interview-style problems.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 14 signed off: LeetCode 1192 and 332 accepted, with tests.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Pick an app you use daily. Which tree or graph do you think sits behind its search, maps or feed?' },
    ],
  },
};
