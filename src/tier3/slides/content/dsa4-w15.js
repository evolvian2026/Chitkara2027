// Data Structures, week 15: depth-first search, minimum spanning trees and Dijkstra, hashing with separate chaining. Sessions 55–57.
const N = (id, x, y, t, tone) => ({ id, x, y, w: 14, h: 20, t, tone: tone || 'acc' });
const G6 = [N('n0', 0, 40, '0'), N('n1', 28, 0, '1'), N('n2', 28, 80, '2'), N('n3', 56, 40, '3'), N('n4', 86, 40, '4'), N('n5', 86, 80, '5', 'soft')];
const E6 = [['n0', 'n1'], ['n0', 'n2'], ['n1', 'n3'], ['n2', 'n3'], ['n3', 'n4']].map(([a, b]) => ({ a, b, noHead: true }));
// six villages for MST and Dijkstra
const V = (tone) => [N('A', 0, 40, 'A', tone.A), N('B', 28, 0, 'B', tone.B), N('C', 28, 80, 'C', tone.C), N('D', 58, 0, 'D', tone.D), N('E', 58, 80, 'E', tone.E), N('F', 86, 40, 'F', tone.F)];
const VE = [['A', 'B', 4], ['A', 'C', 3], ['B', 'C', 1], ['B', 'D', 2], ['C', 'D', 4], ['D', 'E', 2], ['C', 'E', 6], ['E', 'F', 3], ['D', 'F', 5]];
const vEdges = (mst) => VE.map(([a, b, w]) => ({ a, b, t: String(w), noHead: true, tone: mst && mst.includes(a + b) ? 'good' : undefined, dash: mst ? !mst.includes(a + b) : false }));

module.exports = {
  weekTitle: 'DFS, spanning trees, Dijkstra and hashing',
  outcomes: [
    { icon: 'LuGitBranch', t: 'Run depth-first search recursively and with a stack, and use it to find components and cycles.' },
    { icon: 'LuListOrdered', t: 'Produce a topological order of a DAG from DFS finish times.' },
    { icon: 'LuNetwork', t: 'Build a minimum spanning tree with Prim’s and Kruskal’s algorithms, using the cut property.' },
    { icon: 'LuRoute', t: 'Find shortest paths with Dijkstra and a PriorityQueue, and explain why negative edges break it.' },
    { icon: 'LuHash', t: 'Write hash functions and a hash table with separate chaining that keeps the load factor in check.' },
  ],
  roadmap: [
    { icon: 'LuListOrdered', k: 'Week 14', t: 'Priority queues and graphs', s: 'Top-k, representations, BFS.' },
    { icon: 'LuMapPin', k: 'This week', t: 'DFS, MST, Dijkstra, hashing', s: 'Traversals, spanning trees, chaining.' },
    { icon: 'LuHash', k: 'Week 16', t: 'Hash maps and review', s: 'Open addressing, HashMap, Module 2.' },
    { icon: 'LuFlaskConical', k: 'Labs 25–27', t: 'Graphs and hashing', s: 'Dijkstra, Prim, chained table.' },
  ],
  body: [
    // ---------------- Session 55 ----------------
    { type: 'divider', n: 55, icon: 'LuGitBranch', topics: ['Recursive DFS', 'DFS with an explicit stack', 'Connected components', 'Cycle detection in undirected graphs', 'Topological order of a DAG'] },
    {
      type: 'keyidea', icon: 'LuGitBranch',
      statement: 'Depth-first search goes as deep as it can along one path, and only backs up when it reaches a vertex with no unvisited neighbours. BFS spreads out level by level like a ripple; DFS explores like someone in a maze who keeps one hand on the wall and walks back only at dead ends.',
      sub: 'Both visit every vertex and edge once: O(V + E) with an adjacency list. They differ in the order, and so in what they are good for.',
    },
    {
      type: 'diagram', title: 'DFS from 0 on last week’s graph',
      visual: { kind: 'boxes', nodes: [N('n0', 0, 40, '0 (1st)'), N('n1', 28, 0, '1 (2nd)'), N('n2', 28, 80, '2 (4th)'), N('n3', 56, 40, '3 (3rd)'), N('n4', 86, 40, '4 (5th)'), N('n5', 86, 80, '5', 'soft')], edges: E6 },
      side: { head: 'Visit order: 0, 1, 3, 2, 4', items: ['From 0 go to 1, then on to 3.', 'From 3 the first unvisited is 2.', '2 is a dead end: back to 3, then 4.', '5 is never reached from 0.'] },
    },
    {
      type: 'table', title: 'Tracing recursive DFS',
      head: ['Call stack', 'Action', 'Visited so far'],
      widths: [0.3, 0.42, 0.28],
      rows: [
        ['dfs(0)', 'Visit 0; first neighbour 1', '0'],
        ['dfs(0) dfs(1)', 'Visit 1; 0 seen, go to 3', '0 1'],
        ['dfs(0) dfs(1) dfs(3)', 'Visit 3; 1 seen, go to 2', '0 1 3'],
        ['… dfs(3) dfs(2)', 'Visit 2; 0 and 3 seen: return', '0 1 3 2'],
        ['… dfs(3) dfs(4)', 'Visit 4; 3 seen: return, unwind', '0 1 3 2 4'],
      ],
      note: 'The recursion stack is the path from 0 to the current vertex. Its depth can reach V, which matters for very long paths.',
    },
    {
      type: 'code', title: 'Recursive DFS on an adjacency list', lang: 'java', file: 'DFS.java',
      code: `static List<List<Integer>> adj;     // filled from the edge list
static boolean[] visited;
static void dfs(int u, List<Integer> order) {
    visited[u] = true;
    order.add(u);
    for (int v : adj.get(u))
        if (!visited[v]) dfs(v, order);
}
public static void main(String[] args) {
    adj = new ArrayList<>();
    for (int i = 0; i < 6; i++) adj.add(new ArrayList<>());
    int[][] edges = {{0,1}, {0,2}, {1,3}, {2,3}, {3,4}};
    for (int[] e : edges) {
        adj.get(e[0]).add(e[1]);
        adj.get(e[1]).add(e[0]);
    }
    visited = new boolean[6];
    List<Integer> order = new ArrayList<>();
    dfs(0, order);
    System.out.println(order);   // [0, 1, 3, 2, 4]
}`,
      codeW: 8.4,
      points: ['Mark before recursing.', 'Each edge looked at twice (undirected).', 'O(V + E) time, O(V) stack.'],
    },
    {
      type: 'code', title: 'DFS with an explicit stack', lang: 'java', file: 'DFSStack.java',
      code: `static List<Integer> dfsIterative(int start) {
    boolean[] visited = new boolean[adj.size()];
    Deque<Integer> stack = new ArrayDeque<>();
    List<Integer> order = new ArrayList<>();
    stack.push(start);
    while (!stack.isEmpty()) {
        int u = stack.pop();
        if (visited[u]) continue;        // may be pushed twice
        visited[u] = true;
        order.add(u);
        // push in reverse: smallest neighbour pops first
        List<Integer> nb = adj.get(u);
        for (int i = nb.size() - 1; i >= 0; i--)
            if (!visited[nb.get(i)]) stack.push(nb.get(i));
    }
    return order;                        // [0, 1, 3, 2, 4]
}`,
      points: ['No recursion depth limit.', 'Check visited when popping.', 'Reverse push keeps the same order.'],
    },
    {
      type: 'compare', title: 'Recursive or iterative DFS?', vs: true,
      cols: [
        { head: 'Recursive', icon: 'LuRepeat', tone: 'acc', items: ['Short and close to the definition', 'Easy to add work after children finish', 'StackOverflowError beyond ~10,000 deep', 'Best for trees and small graphs'] },
        { head: 'Explicit stack', icon: 'LuLayers', tone: 'good', items: ['Uses heap memory: no depth limit', 'A little longer to write', 'Finish times need extra care', 'Best for big grids and long chains'] },
      ],
      verdict: 'Learn the recursive version first; switch to a stack when the graph can be very deep, such as a 1000 × 1000 grid.',
    },
    {
      type: 'code', title: 'Connected components with DFS', lang: 'java', file: 'Components.java',
      code: `static int[] comp;

static void label(int u, int id) {
    comp[u] = id;
    for (int v : adj.get(u))
        if (comp[v] == -1) label(v, id);
}

static int countComponents(int n) {
    comp = new int[n];
    Arrays.fill(comp, -1);
    int id = 0;
    for (int u = 0; u < n; u++)
        if (comp[u] == -1) label(u, id++);   // new component
    return id;
}
// example graph: comp = [0, 0, 0, 0, 0, 1], count = 2`,
      points: ['One DFS per component.', 'comp[] doubles as visited.', 'Two vertices connected ⇔ same id.'],
    },
    {
      type: 'diagram', title: 'A cycle shows up as an edge to a visited non-parent',
      visual: { kind: 'boxes', nodes: [N('a', 0, 40, '0'), N('b', 30, 0, '1'), N('c', 30, 80, '2', 'warn'), N('d', 62, 0, '3'), N('e', 86, 80, '4')], edges: [
        { a: 'a', b: 'b', noHead: true },
        { a: 'b', b: 'd', noHead: true },
        { a: 'a', b: 'c', noHead: true },
        { a: 'b', b: 'c', noHead: true, tone: 'bad', t: 'closes the cycle' },
        { a: 'c', b: 'e', noHead: true },
      ] },
      side: { head: 'DFS 0 → 1 → 2', items: ['At 2, neighbour 0 is already visited.', '0 is not 2’s parent (1 is).', 'So 0 – 1 – 2 – 0 is a cycle.', 'Going back to the parent is not a cycle.'] },
    },
    {
      type: 'code', title: 'Cycle detection in an undirected graph', lang: 'java', file: 'Cycle.java',
      code: `static boolean hasCycle(int u, int parent, boolean[] seen) {
    seen[u] = true;
    for (int v : adj.get(u)) {
        if (!seen[v]) {
            if (hasCycle(v, u, seen)) return true;
        } else if (v != parent) {
            return true;             // seen, and not the parent
        }
    }
    return false;
}

static boolean anyCycle(int n) {
    boolean[] seen = new boolean[n];
    for (int u = 0; u < n; u++)
        if (!seen[u] && hasCycle(u, -1, seen)) return true;
    return false;
}`,
      points: ['Pass the parent down.', 'Check every component.', 'Directed graphs need a different test.'],
    },
    {
      type: 'keyidea', icon: 'LuListOrdered',
      statement: 'A topological order lists the vertices of a directed acyclic graph (DAG) so that every edge u → v has u before v: every course after its prerequisites. Run DFS; when a vertex finishes (all its descendants are done), push it on a stack. Reading the stack from the top gives a topological order.',
      sub: 'A vertex finishes only after everything that depends on it has finished, so it belongs before all of them.',
    },
    {
      type: 'diagram', title: 'Course prerequisites as a DAG',
      visual: { kind: 'boxes', nodes: [
        { id: 'j', x: 0, y: 0, w: 20, h: 20, t: 'Java', tone: 'acc' },
        { id: 'm', x: 0, y: 78, w: 20, h: 20, t: 'Discrete Maths', tone: 'acc' },
        { id: 'd', x: 38, y: 78, w: 20, h: 20, t: 'DSA', tone: 'acc' },
        { id: 'o', x: 38, y: 0, w: 20, h: 20, t: 'OOP', tone: 'acc' },
        { id: 'a', x: 76, y: 78, w: 24, h: 20, t: 'Algorithms', tone: 'good' },
        { id: 's', x: 76, y: 0, w: 24, h: 20, t: 'System Design', tone: 'good' },
      ], edges: [
        { a: 'j', b: 'd' },
        { a: 'm', b: 'd' },
        { a: 'j', b: 'o' },
        { a: 'd', b: 'a' },
        { a: 'o', b: 's' },
        { a: 'd', b: 's' },
      ] },
      side: { head: 'One valid order', items: ['Java, Maths, OOP, DSA, …', '… Algorithms, System Design.', 'Several orders can be valid.', 'A cycle would make it impossible.'] },
    },
    {
      type: 'code', title: 'Topological sort from finish times', lang: 'java', file: 'TopoSort.java',
      code: `// adj is directed: an edge u -> v means u must come before v
static void dfsFinish(int u, boolean[] seen, Deque<Integer> st) {
    seen[u] = true;
    for (int v : adj.get(u))
        if (!seen[v]) dfsFinish(v, seen, st);
    st.push(u);                          // u finishes now
}

static List<Integer> topoOrder(int n) {
    boolean[] seen = new boolean[n];
    Deque<Integer> stack = new ArrayDeque<>();
    for (int u = 0; u < n; u++)
        if (!seen[u]) dfsFinish(u, seen, stack);
    return new ArrayList<>(stack);       // top of stack first
}`,
      points: ['Push after the loop, not before.', 'Works only on a DAG.', 'O(V + E), like any DFS.'],
    },
    {
      type: 'table', title: 'BFS or DFS?',
      head: ['Task', 'Use', 'Why'],
      widths: [0.38, 0.14, 0.48],
      rows: [
        ['Fewest edges from s to t', 'BFS', 'Explores in order of distance'],
        ['Connected components', 'Either', 'Both reach the whole component'],
        ['Cycle detection', 'DFS', 'Back edges appear naturally'],
        ['Topological order', 'DFS', 'Finish times give the order'],
        ['All paths, mazes, puzzles', 'DFS', 'Follows one path fully, then backtracks'],
      ],
      note: 'Kahn’s algorithm gives a topological order with BFS and in-degrees; you will meet it in the Advanced Data Structures course.',
    },
    {
      type: 'mistakes', title: 'DFS mistakes',
      items: [
        { bad: 'Marking a vertex visited only after its recursive calls.', fix: 'Cycles make it loop forever. Mark it as soon as you enter.' },
        { bad: 'Treating the edge back to the parent as a cycle.', fix: 'Every undirected edge looks like a cycle then. Skip the parent.' },
        { bad: 'Starting DFS only from vertex 0.', fix: 'Other components are missed. Loop over all vertices.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'DFS on a path of 50,000 vertices throws StackOverflowError. Fix?', options: ['Use BFS only', 'Use an explicit stack', 'Sort the edges', 'Use a matrix'], answer: 1, why: 'An explicit stack lives on the heap and has no depth limit.' },
      { q: 'When is a vertex pushed in DFS topological sort?', options: ['When first visited', 'After all its neighbours finish', 'Before the loop', 'Never'], answer: 1, why: 'Finish order, read in reverse, is a topological order.' },
    ] },

    // ---------------- Session 56 ----------------
    { type: 'divider', n: 56, icon: 'LuNetwork', topics: ['Minimum spanning trees', 'The cut property', 'Prim’s algorithm', 'Kruskal’s algorithm', 'Dijkstra and negative edges'] },
    {
      type: 'keyidea', icon: 'LuNetwork',
      statement: 'A spanning tree of a connected graph uses V − 1 edges to connect all V vertices with no cycle. A minimum spanning tree (MST) is one whose total edge weight is as small as possible: the cheapest way to connect every village with cable, every office with fibre, every house with pipes.',
      sub: 'Answer to last week’s question: lay the cheapest link that does not create a loop, again and again. That is Kruskal’s algorithm.',
    },
    {
      type: 'diagram', title: 'Six villages and the cost of each link',
      visual: { kind: 'boxes', nodes: V({}), edges: vEdges(null) },
      side: { head: 'Costs in lakh rupees', items: ['9 possible links.', 'We need only 5 (V − 1).', 'Which 5 connect all at least cost?', 'Answer: total 11.'] },
    },
    {
      type: 'keyidea', icon: 'LuScissors',
      statement: 'The cut property: split the vertices into any two groups. Among the edges that cross between the groups, the cheapest one is safe: some MST contains it. Prim and Kruskal are just two different ways of choosing cuts and repeatedly taking the cheapest crossing edge.',
      sub: 'If an MST skipped that edge, swapping it in for a dearer crossing edge would give a cheaper tree: a contradiction.',
    },
    {
      type: 'steps', title: 'Prim’s algorithm: grow one tree',
      steps: [
        { icon: 'LuPlay', head: 'Start', text: 'Put any vertex in the tree; push its edges into a min-heap.' },
        { icon: 'LuArrowDownWideNarrow', head: 'Pick', text: 'Pop the cheapest edge; skip it if both ends are in the tree.' },
        { icon: 'LuPlus', head: 'Grow', text: 'Add the new vertex; push its edges to outside vertices.' },
        { icon: 'LuRepeat', head: 'Repeat', text: 'Until all V vertices are in: V − 1 edges chosen.' },
      ],
    },
    {
      type: 'table', title: 'Prim from A',
      head: ['Tree so far', 'Cheapest crossing edge', 'Total'],
      widths: [0.34, 0.4, 0.26],
      rows: [
        ['A', 'A–C (3); A–B is 4', '3'],
        ['A, C', 'C–B (1)', '4'],
        ['A, B, C', 'B–D (2); C–D is 4', '6'],
        ['A, B, C, D', 'D–E (2); D–F is 5', '8'],
        ['A, B, C, D, E', 'E–F (3)', '11'],
      ],
      note: 'Five edges, six villages, total cost 11. Every step took the cheapest edge leaving the current tree: the cut property in action.',
    },
    {
      type: 'steps', title: 'Kruskal’s algorithm: join forests',
      steps: [
        { icon: 'LuArrowUpNarrowWide', head: 'Sort', text: 'Sort all edges by weight, cheapest first.' },
        { icon: 'LuSearch', head: 'Check', text: 'Take the next edge. Are its ends already connected?' },
        { icon: 'LuLink', head: 'Join', text: 'If not, add it and merge the two groups (union-find).' },
        { icon: 'LuFlag', head: 'Stop', text: 'When V − 1 edges are chosen.' },
      ],
    },
    {
      type: 'table', title: 'Kruskal on the villages',
      head: ['Edge', 'Weight', 'Decision', 'Groups after'],
      widths: [0.14, 0.14, 0.32, 0.4],
      rows: [
        ['B–C', '1', 'add', '{B, C}'],
        ['B–D, D–E', '2, 2', 'add both', '{B, C, D, E}'],
        ['A–C, E–F', '3, 3', 'add both', '{A, B, C, D, E, F}: done'],
        ['A–B, C–D …', '4 +', 'skip: would make a cycle', '—'],
      ],
      note: 'Same total, 11. With ties, Prim and Kruskal may pick different edges, but every MST has the same total weight.',
    },
    {
      type: 'diagram', title: 'The minimum spanning tree',
      visual: { kind: 'boxes', nodes: V({}), edges: vEdges(['AC', 'BC', 'BD', 'DE', 'EF']) },
      side: { head: 'Solid edges: the MST', items: ['A–C, B–C, B–D, D–E, E–F.', 'Total cost: 3 + 1 + 2 + 2 + 3 = 11.', 'Dashed edges are not needed.', 'No cycle, all villages linked.'] },
    },
    {
      type: 'code', title: 'Prim’s MST with a PriorityQueue', lang: 'java', file: 'Prim.java',
      code: `// adj.get(u) holds int[]{v, w}
static int primMST(int n, List<List<int[]>> adj) {
    boolean[] inTree = new boolean[n];
    // heap entries: {weight, vertex}
    PriorityQueue<int[]> pq =
        new PriorityQueue<>((a, b) -> a[0] - b[0]);
    pq.add(new int[]{0, 0});              // start at vertex 0
    int total = 0, added = 0;
    while (!pq.isEmpty() && added < n) {
        int[] top = pq.poll();
        int w = top[0], u = top[1];
        if (inTree[u]) continue;           // stale entry
        inTree[u] = true;
        total += w;
        added++;
        for (int[] e : adj.get(u))
            if (!inTree[e[0]]) pq.add(new int[]{e[1], e[0]});
    }
    return added == n ? total : -1;        // -1: not connected
}`,
      points: ['Skip stale heap entries.', 'O(E log E) with a binary heap.', 'Returns −1 if the graph is split.'],
    },
    {
      type: 'compare', title: 'Prim or Kruskal?', vs: true,
      cols: [
        { head: 'Prim', icon: 'LuSprout', tone: 'acc', items: ['Grows one tree from a start vertex', 'Needs a heap and adjacency lists', 'Good for dense graphs', 'O(E log V)'] },
        { head: 'Kruskal', icon: 'LuTrees', tone: 'good', items: ['Merges many small trees', 'Needs sorted edges and union-find', 'Good for sparse graphs, edge lists', 'O(E log E) for the sort'] },
      ],
      verdict: 'Both are correct by the cut property. Use the one that fits how your graph is stored.',
    },
    {
      type: 'keyidea', icon: 'LuRoute',
      statement: 'Dijkstra’s algorithm finds the shortest distance from one source to every vertex when all edge weights are non-negative. Keep tentative distances in a min-heap; repeatedly take the closest unfinished vertex, mark it final, and relax its edges: if going through it is shorter, update the neighbour.',
      sub: 'Like Prim, it grows a set with a heap. Prim compares single edge weights; Dijkstra compares whole distances from the source.',
    },
    {
      type: 'table', title: 'Dijkstra from A on the villages',
      head: ['Pop (final)', 'Relax', 'dist A B C D E F'],
      widths: [0.2, 0.44, 0.36],
      rows: [
        ['A = 0', 'B = 4, C = 3', '0 4 3 ∞ ∞ ∞'],
        ['C = 3', 'D = 3 + 4 = 7, E = 3 + 6 = 9', '0 4 3 7 9 ∞'],
        ['B = 4', 'D = 4 + 2 = 6 (better)', '0 4 3 6 9 ∞'],
        ['D = 6', 'E = 8 (better), F = 11', '0 4 3 6 8 11'],
        ['E = 8, F = 11', 'E–F gives 11: no change', '0 4 3 6 8 11'],
      ],
      note: 'The shortest path to F is A → B → D → F or A → B → D → E → F, both 11. Distances are not the same thing as the MST.',
    },
    {
      type: 'code', title: 'Dijkstra with a PriorityQueue (Lab 25)', lang: 'java', file: 'Dijkstra.java',
      code: `static int[] dijkstra(int src, List<List<int[]>> adj) {
    int n = adj.size();
    int[] dist = new int[n];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[src] = 0;
    PriorityQueue<int[]> pq =
        new PriorityQueue<>((a, b) -> a[0] - b[0]); // {dist, v}
    pq.add(new int[]{0, src});
    while (!pq.isEmpty()) {
        int[] top = pq.poll();
        int d = top[0], u = top[1];
        if (d > dist[u]) continue;          // outdated entry
        for (int[] e : adj.get(u)) {
            int v = e[0], w = e[1];
            if (dist[u] + w < dist[v]) {        // relax
                dist[v] = dist[u] + w;
                pq.add(new int[]{dist[v], v});
            }
        }
    }
    return dist;
}`,
      codeW: 8.4,
      points: ['Lazy deletion: skip old entries.', 'O((V + E) log V).', 'Add prev[] to rebuild the path.'],
    },
    {
      type: 'diagram', title: 'One negative edge breaks Dijkstra',
      visual: { kind: 'boxes', nodes: [N('s', 0, 40, 'A', 'dark'), N('b', 60, 0, 'B', 'warn'), N('c', 60, 80, 'C')], edges: [
        { a: 's', b: 'b', t: '2' },
        { a: 's', b: 'c', t: '3' },
        { a: 'c', b: 'b', t: '−2', tone: 'bad' },
      ] },
      side: { head: 'What goes wrong', items: ['Dijkstra pops B with 2 and finalises it.', 'Real best: A → C → B = 1.', 'A final vertex is never revisited.', 'Use Bellman-Ford for negative edges.'] },
    },
    {
      type: 'stat', title: 'Three algorithms, similar costs',
      lead: 'With an adjacency list and a binary heap:',
      stats: [
        { value: 'O(V + E)', label: 'DFS and BFS' },
        { value: 'O(E log V)', label: 'Prim and Dijkstra' },
        { value: 'O(E log E)', label: 'Kruskal (sorting edges)' },
      ],
    },
    {
      type: 'mistakes', title: 'MST and Dijkstra mistakes',
      items: [
        { bad: 'Thinking the MST gives shortest paths from a source.', fix: 'It minimises the total, not each route. Use Dijkstra for routes.' },
        { bad: 'Not skipping outdated heap entries in Dijkstra.', fix: 'Old, longer distances get relaxed again. Check d > dist[u].' },
        { bad: 'dist[u] + w overflowing when dist[u] is MAX_VALUE.', fix: 'It wraps to a negative number. Skip unreachable u or use long.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A connected graph has 8 vertices. How many edges in its MST?', options: ['8', '7', '16', 'Depends on weights'], answer: 1, why: 'Any spanning tree has V − 1 edges.' },
      { q: 'Why can Dijkstra fail with a negative edge?', options: ['Heaps cannot store negatives', 'A finalised vertex might later get a shorter path', 'It loops forever always', 'It needs a matrix'], answer: 1, why: 'Dijkstra assumes extending a path never makes it shorter.' },
    ] },
    {
      type: 'lab', title: 'Labs 25–26: Dijkstra and Prim', ref: 'M2 T25–26 · Lab 25–26', time: '2 lab sessions',
      goal: 'Compute shortest distances and paths with Dijkstra on a weighted graph, then build a minimum spanning tree with Prim and check its total against Kruskal done by hand.',
      steps: [
        'Lab 25: weighted adjacency list from a file.',
        'Dijkstra with prev[]; print each path.',
        'Lab 26: Prim with a PriorityQueue; list edges.',
        'Kruskal on paper; compare the totals.',
      ],
      deliver: 'Both programs on GitHub with output for the village graph and one graph of your own; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Lab25.java / Lab26.java', lines: ['$ java Lab25 villages.txt', 'F: 11  A -> B -> D -> F', 'E:  8  A -> B -> D -> E', '$ java Lab26 villages.txt', 'MST A-C B-C B-D D-E E-F', 'total = 11 (Kruskal: 11)'] },
    },

    // ---------------- Session 57 ----------------
    { type: 'divider', n: 57, icon: 'LuHash', topics: ['Why hash tables', 'Hash functions', 'hashCode and equals', 'Separate chaining', 'Load factor'] },
    {
      type: 'keyidea', icon: 'LuHash',
      statement: 'A hash table stores key–value pairs in an array. A hash function turns each key into an array index, so finding a key means computing its index and looking there: about O(1) on average, instead of O(log n) for a balanced tree or O(n) for a list. Two keys can land on the same index: a collision.',
      sub: 'The art is in a good hash function and a sensible plan for collisions.',
    },
    {
      type: 'table', title: 'Common hash functions',
      head: ['Method', 'Formula', 'Notes'],
      widths: [0.22, 0.38, 0.4],
      rows: [
        ['Division', 'h(k) = k mod m', 'Choose m prime, not a power of 10'],
        ['Multiplication', 'h(k) = ⌊m · frac(k · A)⌋', 'A ≈ 0.618; m can be a power of 2'],
        ['Polynomial string', 's₀·31ⁿ⁻¹ + s₁·31ⁿ⁻² + … + sₙ₋₁', 'Java’s String.hashCode()'],
        ['Index from hash', 'Math.floorMod(hash, m)', 'hashCode can be negative'],
      ],
      note: 'A good hash function is fast, spreads keys evenly, and gives equal keys equal hashes.',
    },
    {
      type: 'code', title: 'Polynomial string hashing', lang: 'java', file: 'StringHash.java',
      code: `// same idea as String.hashCode(): Horner's rule with base 31
static int polyHash(String s) {
    int h = 0;
    for (int i = 0; i < s.length(); i++)
        h = 31 * h + s.charAt(i);   // overflow just wraps
    return h;
}

static int index(String key, int m) {
    return Math.floorMod(polyHash(key), m);   // 0 .. m-1
}

public static void main(String[] args) {
    System.out.println(polyHash("cat"));          // 98262
    System.out.println("cat".hashCode());          // 98262
    System.out.println(index("cat", 11));          // 10
    System.out.println(polyHash("act"));   // 96402
}`,
      points: ['Order of letters changes the hash.', 'floorMod avoids negative indexes.', '31 is odd and prime.'],
    },
    {
      type: 'keyidea', icon: 'LuScale',
      statement: 'The hashCode and equals contract: if a.equals(b) is true, then a.hashCode() must equal b.hashCode(). Break it, and a HashMap looks for your key in the wrong bucket: you put a student in and cannot get them back. Unequal objects may share a hash code; that is just a collision.',
      sub: 'Override both together, using the same fields, and never let those fields change while the object is a key.',
    },
    {
      type: 'code', title: 'equals and hashCode done right', lang: 'java', file: 'Student.java',
      code: `import java.util.Objects;

public final class Student {
    private final String rollNo;
    private final String name;

    public Student(String rollNo, String name) {
        this.rollNo = rollNo; this.name = name;
    }

    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Student)) return false;
        Student s = (Student) o;
        return rollNo.equals(s.rollNo);   // roll no. = identity
    }

    @Override public int hashCode() {
        return Objects.hash(rollNo);      // same field
    }
}`,
      points: ['Same fields in both methods.', 'final fields: hash never changes.', 'Java records do this for you.'],
    },
    {
      type: 'diagram', title: 'Separate chaining: a list in every bucket',
      visual: { kind: 'boxes', nodes: [
        { id: 'b0', x: 0, y: 0, w: 12, h: 16, t: '0', tone: 'dark' },
        { id: 'b1', x: 0, y: 20, w: 12, h: 16, t: '1', tone: 'dark' },
        { id: 'b2', x: 0, y: 40, w: 12, h: 16, t: '2', tone: 'dark' },
        { id: 'b3', x: 0, y: 60, w: 12, h: 16, t: '3', tone: 'dark' },
        { id: 'b4', x: 0, y: 80, w: 12, h: 16, t: '4', tone: 'dark' },
        { id: 'k28', x: 24, y: 0, w: 14, h: 16, t: '28', tone: 'acc' },
        { id: 'k22', x: 24, y: 20, w: 14, h: 16, t: '22', tone: 'acc' },
        { id: 'k15', x: 48, y: 20, w: 14, h: 16, t: '15', tone: 'acc' },
        { id: 'k10', x: 24, y: 60, w: 14, h: 16, t: '10', tone: 'acc' },
        { id: 'k31', x: 48, y: 60, w: 14, h: 16, t: '31', tone: 'acc' },
        { id: 'k17', x: 72, y: 60, w: 14, h: 16, t: '17', tone: 'warn' },
        { id: 'k4', x: 24, y: 80, w: 14, h: 16, t: '4', tone: 'acc' },
      ], edges: [
        { a: 'b0', b: 'k28' }, { a: 'b1', b: 'k22' }, { a: 'k22', b: 'k15' },
        { a: 'b3', b: 'k10' }, { a: 'k10', b: 'k31' }, { a: 'k31', b: 'k17' }, { a: 'b4', b: 'k4' },
      ] },
      side: { head: 'h(k) = k mod 7 (buckets 5, 6 empty)', items: ['10, 31 and 17 all hash to 3.', 'They share one linked list.', 'get(17): hash, then walk 3 nodes.', 'Bucket 2 is empty.'] },
    },
    {
      type: 'table', title: 'Inserting 10, 22, 31, 4, 15, 28, 17 with m = 7',
      head: ['Key', 'k mod 7', 'Bucket after insert'],
      widths: [0.18, 0.18, 0.64],
      rows: [
        ['10', '3', '3: [10]'],
        ['22', '1', '1: [22]'],
        ['31', '3', '3: [10, 31]  (collision)'],
        ['4, 15', '4, 1', '4: [4];  1: [22, 15]'],
        ['28, 17', '0, 3', '0: [28];  3: [10, 31, 17]'],
      ],
      note: 'Seven keys in seven buckets: load factor α = 1. The longest chain has 3 keys, so the worst lookup here checks 3 nodes.',
    },
    {
      type: 'keyidea', icon: 'LuGauge',
      statement: 'The load factor α = n / m is the number of keys divided by the number of buckets: the average chain length. With a good hash function, a search costs about O(1 + α). Keep α below a limit, such as 0.75, by doubling the array and reinserting every key when it grows too large.',
      sub: 'Rehashing costs O(n) once in a while, but spread over many inserts it is O(1) per insert on average.',
    },
    {
      type: 'code', title: 'Lab 27: a chained hash table', lang: 'java', file: 'ChainedHashTable.java',
      code: `public class ChainedHashTable<K, V> {
    private static class Node<K, V> {
        final K key; V value; Node<K, V> next;
        Node(K k, V v, Node<K, V> n) { key = k; value = v; next = n; }
    }
    private Node<K, V>[] table = (Node<K, V>[]) new Node[8];
    private int size;

    private int idx(K key) {
        return Math.floorMod(key.hashCode(), table.length);
    }

    public void put(K key, V value) {
        int i = idx(key);
        for (Node<K, V> n = table[i]; n != null; n = n.next)
            if (n.key.equals(key)) { n.value = value; return; }
        table[i] = new Node<>(key, value, table[i]);   // prepend
        size++;
    }
}`,
      codeW: 8.4,
      points: ['hashCode finds the bucket.', 'equals finds the key in it.', 'Same key again: update value.'],
    },
    {
      type: 'code', title: 'Lab 27: get() and remove()', lang: 'java', file: 'ChainedHashTable.java',
      code: `public V get(K key) {
    for (Node<K, V> n = table[idx(key)]; n != null; n = n.next)
        if (n.key.equals(key)) return n.value;
    return null;
}

public V remove(K key) {
    int i = idx(key);
    Node<K, V> prev = null;
    for (Node<K, V> n = table[i]; n != null; prev = n, n = n.next) {
        if (n.key.equals(key)) {
            if (prev == null) table[i] = n.next;   // head of chain
            else prev.next = n.next;               // skip n
            size--;
            return n.value;
        }
    }
    return null;                                   // not found
}

public double loadFactor() { return (double) size / table.length; }`,
      codeW: 8.4,
      points: ['Track the previous node.', 'Removing the head is a special case.', 'Rehashing comes in week 16.'],
    },
    {
      type: 'stat', title: 'Why hash tables win for lookups',
      lead: 'Average cost to find one key among n = 1,000,000:',
      stats: [
        { value: '~1–2', label: 'probes in a hash table, α ≤ 0.75' },
        { value: '~20', label: 'comparisons in a balanced BST' },
        { value: '500,000', label: 'checks on average in an unsorted list' },
      ],
    },
    {
      type: 'mistakes', title: 'Hashing mistakes',
      items: [
        { bad: 'Overriding equals() but not hashCode().', fix: 'Equal objects land in different buckets and are never found.' },
        { bad: 'Using hashCode() % m directly as the index.', fix: 'Negative hash codes give negative indexes. Use Math.floorMod.' },
        { bad: 'Never resizing the table.', fix: 'Chains grow long and lookups become O(n). Rehash at α > 0.75.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A chained table has 200 keys in 50 buckets. Load factor?', options: ['0.25', '4', '250', '150'], answer: 1, why: 'α = n / m = 200 / 50 = 4.' },
      { q: 'a.equals(b) is true. What must hold?', options: ['a == b', 'a.hashCode() == b.hashCode()', 'They are the same object', 'Nothing'], answer: 1, why: 'That is the hashCode–equals contract.' },
    ] },
    {
      type: 'lab', title: 'Lab 27: hash table with separate chaining', ref: 'M2 T27 · Lab 27–28', time: '1 lab session',
      goal: 'Build a generic hash table with separate chaining that supports put, get and remove, reports its load factor, and works with a class that overrides equals and hashCode.',
      steps: [
        'Node class and an array of 8 buckets.',
        'put() updates or prepends; get() walks the chain.',
        'remove() unlinks; loadFactor() reports α.',
        'Test with String and Student keys.',
      ],
      deliver: 'ChainedHashTable.java and a test class on GitHub, with chain lengths printed after 20 inserts; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Lab27Test', lines: ['$ java Lab27Test', 'put 20 keys  size=20', 'buckets 8  alpha=2.50', 'longest chain = 5', 'get(S104) -> Meera', 'remove(S104) ok  size=19'] },
    },
  ],
  recap: [
    'DFS goes deep first; recursive or with a stack, it finds components, cycles (non-parent visited neighbour) and topological orders.',
    'Topological order: push each vertex when it finishes, then read the stack from the top.',
    'An MST connects all vertices at least total cost; Prim grows one tree, Kruskal merges forests, both by the cut property.',
    'Dijkstra finalises the closest vertex and relaxes its edges; it needs non-negative weights.',
    'A hash table maps keys to buckets; equal keys need equal hashCodes; chaining handles collisions; keep α low.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Run Kruskal by hand on a 5-vertex graph of your own.', 'Compute "dog".hashCode() by hand with base 31, then check in Java.'] },
    { level: 'Core', items: ['Number of Islands (LeetCode 200) with DFS on a grid.', 'Network Delay Time (LeetCode 743) with Dijkstra.'] },
    { level: 'Stretch', items: ['Course Schedule II (LeetCode 210): topological order or report a cycle.', 'Add resizing to Lab 27 when α exceeds 0.75; time 100,000 inserts.'] },
  ],
  next: {
    cards: [
      { icon: 'LuHash', k: 'Next week', t: 'Open addressing and rehashing, how java.util.HashMap really works, then the Module 2 review and capstone viva.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 25–27 signed off: Dijkstra paths, Prim MST, chained hash table.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'What if a hash table had no linked lists at all? Where would a colliding key go?' },
    ],
  },
};
