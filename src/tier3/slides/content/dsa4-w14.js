// Data Structures, week 14: priority queues in Java, introduction to graphs, graph representations, breadth-first search. Sessions 51–54.
const N = (id, x, y, t, tone) => ({ id, x, y, w: 14, h: 20, t, tone: tone || 'acc' });
const G6 = [N('n0', 0, 40, '0'), N('n1', 28, 0, '1'), N('n2', 28, 80, '2'), N('n3', 56, 40, '3'), N('n4', 86, 40, '4'), N('n5', 86, 80, '5', 'soft')];
const E6 = [['n0', 'n1'], ['n0', 'n2'], ['n1', 'n3'], ['n2', 'n3'], ['n3', 'n4']].map(([a, b]) => ({ a, b, noHead: true }));

module.exports = {
  weekTitle: 'Priority queues, graphs and BFS',
  outcomes: [
    { icon: 'LuListOrdered', t: 'Use Java’s PriorityQueue as a min-heap or, with a Comparator, a max-heap of objects.' },
    { icon: 'LuTrophy', t: 'Solve top-k, k-th largest and merge-k-sorted-lists problems with a heap.' },
    { icon: 'LuNetwork', t: 'Describe graphs with the right words: vertex, edge, degree, path, cycle, component.' },
    { icon: 'LuTable', t: 'Store a graph as an adjacency matrix, an adjacency list or an edge list, and choose between them.' },
    { icon: 'LuWaves', t: 'Run breadth-first search to find levels and shortest paths in graphs and grids.' },
  ],
  roadmap: [
    { icon: 'LuScale', k: 'Week 13', t: 'Balanced trees and heaps', s: 'AVL, red-black, heaps, heap sort.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Priority queues and graphs', s: 'Top-k, representations, BFS.' },
    { icon: 'LuRoute', k: 'Week 15', t: 'DFS, MST and Dijkstra', s: 'Traversals, spanning trees, hashing.' },
    { icon: 'LuFlaskConical', k: 'Labs 21–24', t: 'Graph labs', s: 'Matrix, list, BFS, DFS components.' },
  ],
  body: [
    // ---------------- Session 51 ----------------
    { type: 'divider', n: 51, icon: 'LuListOrdered', topics: ['PriorityQueue in Java', 'Max-heap with a Comparator', 'Top-k and k-th largest', 'Merge k sorted lists', 'Complexity of each operation'] },
    {
      type: 'keyidea', icon: 'LuListOrdered',
      statement: 'A priority queue always hands you the most important item next, not the oldest. Java’s PriorityQueue is the binary heap you built last week: add and poll are O(log n), peek is O(1). By default the smallest item comes out first.',
      sub: 'Hospital triage, CPU scheduling, Dijkstra’s algorithm and “show me the top 10” all use one.',
    },
    {
      type: 'code', title: 'PriorityQueue basics: a min-heap', lang: 'java', file: 'PQBasics.java',
      code: `import java.util.PriorityQueue;

public class PQBasics {
    public static void main(String[] args) {
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int x : new int[]{40, 10, 30, 20, 50}) pq.add(x);

        System.out.println(pq.peek());   // 10, the smallest
        System.out.println(pq.size());   // 5

        while (!pq.isEmpty()) {
            System.out.print(pq.poll() + " ");   // 10 20 30 40 50
        }
        System.out.println();

        System.out.println(pq.poll());   // null when empty
        // pq.remove() would throw NoSuchElementException instead
    }
}`,
      codeW: 8.4,
      points: ['add, poll, peek, size, isEmpty.', 'poll on empty returns null.', 'Printing pq is NOT sorted order.'],
    },
    {
      type: 'code', title: 'Max-heaps and objects with a Comparator', lang: 'java', file: 'Triage.java',
      code: `import java.util.*;

record Patient(String name, int severity, int arrival) {}

public class Triage {
    public static void main(String[] args) {
        PriorityQueue<Integer> maxPq =
            new PriorityQueue<>(Comparator.reverseOrder());
        maxPq.addAll(List.of(40, 10, 30));
        System.out.println(maxPq.poll());          // 40
        // most severe first; same severity -> who came first
        PriorityQueue<Patient> er = new PriorityQueue<>(
            Comparator.comparingInt(Patient::severity).reversed()
                      .thenComparingInt(Patient::arrival));
        er.add(new Patient("Kabir", 3, 1));
        er.add(new Patient("Meera", 5, 2));
        er.add(new Patient("Ishaan", 5, 3));
        while (!er.isEmpty())
            System.out.print(er.poll().name() + " ");
        // prints: Meera Ishaan Kabir
    }
}`,
      codeW: 8.4,
      points: ['reverseOrder() flips to a max-heap.', 'Chain comparators for ties.', 'Avoid (a, b) -> b - a: it can overflow.'],
    },
    {
      type: 'table', title: 'What each operation costs',
      head: ['Operation', 'Method', 'Time', 'Note'],
      widths: [0.22, 0.24, 0.16, 0.38],
      rows: [
        ['Insert', 'add(x) / offer(x)', 'O(log n)', 'Sift-up'],
        ['Remove the top', 'poll()', 'O(log n)', 'Sift-down; null if empty'],
        ['Look at the top', 'peek()', 'O(1)', 'Index 0 of the array'],
        ['Remove any item', 'remove(x)', 'O(n)', 'Linear search first'],
        ['Contains', 'contains(x)', 'O(n)', 'Not a search structure'],
        ['Build from a list', 'new PriorityQueue<>(list)', 'O(n)', 'Bottom-up heapify'],
      ],
      note: 'A priority queue is fast only at the top. If you need fast search too, use a TreeMap or TreeSet.',
    },
    {
      type: 'code', title: 'k-th largest with a size-k min-heap', lang: 'java', file: 'KthLargest.java',
      code: `// LeetCode 215: k-th largest element in an array
public static int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>(); // min-heap
    for (int x : nums) {
        heap.add(x);
        if (heap.size() > k) heap.poll();   // drop the smallest
    }
    return heap.peek();   // smallest of the k largest
}

// nums = [3, 2, 1, 5, 6, 4], k = 2
// heap after each step:
//   add 3 -> [3]        add 2 -> [2,3]
//   add 1 -> [1,2,3] poll -> [2,3]
//   add 5 -> [2,3,5] poll -> [3,5]
//   add 6 -> [3,5,6] poll -> [5,6]
//   add 4 -> [4,5,6] poll -> [5,6]
// answer: peek() = 5`,
      codeW: 8.4,
      points: ['The heap never holds more than k.', 'O(n log k) time, O(k) space.', 'Top stays the k-th largest.'],
    },
    {
      type: 'code', title: 'Top k frequent words', lang: 'java', file: 'TopKFrequent.java',
      code: `// LeetCode 692 (simplified): the k most frequent words
public static List<String> topK(String[] words, int k) {
    Map<String, Integer> count = new HashMap<>();
    for (String w : words) count.merge(w, 1, Integer::sum);

    // min-heap by count; on ties, the larger word is "smaller"
    PriorityQueue<String> heap = new PriorityQueue<>(
        (a, b) -> count.get(a).equals(count.get(b))
                  ? b.compareTo(a)
                  : Integer.compare(count.get(a), count.get(b)));

    for (String w : count.keySet()) {
        heap.add(w);
        if (heap.size() > k) heap.poll();
    }
    List<String> result = new ArrayList<>();
    while (!heap.isEmpty()) result.add(heap.poll());
    Collections.reverse(result);           // most frequent first
    return result;
}`,
      codeW: 8.4,
      points: ['Count with a HashMap first.', 'Same size-k idea as before.', 'Reverse at the end.'],
    },
    {
      type: 'diagram', title: 'Merging k sorted lists with a heap',
      visual: { kind: 'array', rows: [
        { label: 'list A', values: [1, 4, 9], hot: [0] },
        { label: 'list B', values: [2, 3, 8], hot: [0] },
        { label: 'list C', values: [5, 6, 7], hot: [0] },
        { label: 'output', values: [1, 2, 3, 4, 5, '…'], hot: [0, 1, 2] },
      ], caption: 'The heap holds one head per list: {1, 2, 5}. Poll 1, push 4 from list A; poll 2, push 3 from B; and so on.' },
      side: { head: 'Why a heap', items: ['k heads, pick the smallest each time.', 'Heap size never exceeds k.', 'N items total: O(N log k).', 'Comparing all heads: O(N·k).'] },
    },
    {
      type: 'code', title: 'Merge k sorted lists', lang: 'java', file: 'MergeK.java',
      code: `// LeetCode 23
class ListNode {
    int val; ListNode next;
    ListNode(int v) { val = v; }
}

public static ListNode mergeKLists(ListNode[] lists) {
    PriorityQueue<ListNode> heap =
        new PriorityQueue<>(Comparator.comparingInt(n -> n.val));
    for (ListNode head : lists) {
        if (head != null) heap.add(head);
    }
    ListNode dummy = new ListNode(0), tail = dummy;
    while (!heap.isEmpty()) {
        ListNode smallest = heap.poll();
        tail.next = smallest;
        tail = smallest;
        if (smallest.next != null) heap.add(smallest.next);
    }
    return dummy.next;
}`,
      codeW: 8.4,
      points: ['Skip empty lists.', 'Push the next node of the list just used.', 'A dummy head keeps it simple.'],
    },
    {
      type: 'mistakes', title: 'PriorityQueue mistakes',
      items: [
        { bad: 'Printing the queue to see sorted order.', fix: 'toString shows the heap array. poll() in a loop to get sorted order.' },
        { bad: 'Comparator (a, b) -> b - a on large ints.', fix: 'b − a can overflow. Use Integer.compare(b, a) or reverseOrder().' },
        { bad: 'Changing an object’s priority while it is in the queue.', fix: 'The heap is not re-ordered. Remove it, change it, add it again.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'new PriorityQueue<Integer>() with 7, 3, 9 added. What does poll() return?', options: ['7', '3', '9', 'null'], answer: 1, why: 'The default is a min-heap.' },
      { q: 'To find the k largest of n numbers, which heap and size?', options: ['Max-heap of size n', 'Min-heap of size k', 'Max-heap of size k', 'Min-heap of size n'], answer: 1, why: 'Its top is the smallest of the k largest; smaller items are dropped.' },
    ] },

    // ---------------- Session 52 ----------------
    { type: 'divider', n: 52, icon: 'LuNetwork', topics: ['What a graph is', 'Directed and undirected', 'Degree, path and cycle', 'Connected components', 'Lab 21: adjacency matrix'] },
    {
      type: 'keyidea', icon: 'LuNetwork',
      statement: 'A graph is a set of vertices (nodes) joined by edges (links). Trees are graphs with no cycles and one path between any two nodes; general graphs can have cycles, many paths, and parts that are not connected at all.',
      sub: 'Answer to last week’s question: friends (people, friendships), metro (stations, tracks), the web (pages, links), courses (subjects, prerequisites).',
    },
    {
      type: 'diagram', title: 'One graph, six vertices, five edges',
      visual: { kind: 'boxes', nodes: G6, edges: E6 },
      side: { head: 'Read it', items: ['V = {0, 1, 2, 3, 4, 5}, E = 5.', 'deg(3) = 3; deg(5) = 0.', 'Path 0 → 1 → 3 → 4.', 'Cycle 0 → 1 → 3 → 2 → 0.'] },
    },
    {
      type: 'table', title: 'Graph vocabulary',
      head: ['Term', 'Meaning', 'In the graph above'],
      widths: [0.2, 0.44, 0.36],
      rows: [
        ['Adjacent', 'Joined by an edge', '1 and 3 are adjacent'],
        ['Degree', 'Number of edges at a vertex', 'deg(0) = 2, deg(4) = 1'],
        ['Path', 'Sequence of vertices joined by edges', '0, 2, 3, 4 (length 3)'],
        ['Cycle', 'Path that returns to its start', '0, 1, 3, 2, 0'],
        ['Connected', 'A path exists between every pair', 'No: 5 is cut off'],
        ['Component', 'A maximal connected piece', '{0, 1, 2, 3, 4} and {5}'],
      ],
      note: 'Isolated vertex: degree 0. It is still a vertex, and still a component of its own.',
    },
    {
      type: 'compare', title: 'Undirected or directed?', vs: true,
      cols: [
        { head: 'Undirected', icon: 'LuArrowLeftRight', tone: 'acc', items: ['Edge {u, v} works both ways', 'Friendships, roads both ways, cables', 'Degree = number of edges at the node', 'Matrix is symmetric: a[u][v] = a[v][u]'] },
        { head: 'Directed', icon: 'LuArrowRight', tone: 'good', items: ['Edge (u, v) goes only from u to v', 'Follows, web links, prerequisites', 'In-degree and out-degree are separate', 'Matrix need not be symmetric'] },
      ],
      verdict: 'Ask: if A links to B, does B automatically link to A? If not, the graph is directed.',
    },
    {
      type: 'diagram', title: 'A directed graph: course prerequisites',
      visual: { kind: 'boxes', nodes: [
        { id: 'p', x: 0, y: 40, w: 22, h: 20, t: 'Programming', tone: 'acc' },
        { id: 'd', x: 39, y: 0, w: 22, h: 20, t: 'Data Structures', tone: 'acc' },
        { id: 'm', x: 39, y: 80, w: 22, h: 20, t: 'Discrete Maths', tone: 'acc' },
        { id: 'a', x: 78, y: 40, w: 22, h: 20, t: 'Algorithms', tone: 'warn' },
      ], edges: [
        { a: 'p', b: 'd' }, { a: 'p', b: 'm' }, { a: 'd', b: 'a' }, { a: 'm', b: 'a' },
      ] },
      side: { head: 'Degrees', items: ['Programming: in 0, out 2.', 'Algorithms: in 2, out 0.', 'No cycles: a DAG.', 'A cycle here would be impossible to take.'] },
    },
    {
      type: 'cards', title: 'Graphs you already use',
      cards: [
        { icon: 'LuTrainFront', head: 'Metro map', text: 'Stations are vertices, tracks are edges. Fewest stops between two stations is BFS.' },
        { icon: 'LuUsers', head: 'Social network', text: 'People and friendships. “People you may know” looks at friends of friends: level 2 of a BFS.' },
        { icon: 'LuGlobe', head: 'The web', text: 'Pages and links form a directed graph. Search engines crawl it and rank pages by links.' },
        { icon: 'LuMap', head: 'Maps and delivery', text: 'Junctions and roads with travel times: a weighted graph for route planning.' },
      ],
    },
    {
      type: 'stat', title: 'The handshake lemma',
      lead: 'In any undirected graph, adding up every vertex’s degree counts each edge twice: once from each end.',
      stats: [
        { value: 'Σ deg = 2E', label: 'sum of degrees equals twice the edges' },
        { value: '2+2+2+3+1+0', label: '= 10 in our graph, and E = 5' },
        { value: 'n(n − 1) / 2', label: 'most edges possible: 15 for n = 6' },
      ],
      note: 'So the number of odd-degree vertices is always even. Use it to check your degree counts in the lab.',
    },
    {
      type: 'code', title: 'Lab 21: an adjacency matrix', lang: 'java', file: 'MatrixGraph.java',
      code: `public class MatrixGraph {
    private final int[][] adj;
    private final boolean directed;

    public MatrixGraph(int n, boolean directed) {
        adj = new int[n][n];
        this.directed = directed;
    }
    public void addEdge(int u, int v) {
        adj[u][v] = 1;
        if (!directed) adj[v][u] = 1;
    }
    public int degree(int u) {          // out-degree if directed
        int d = 0;
        for (int x : adj[u]) d += x;
        return d;
    }
    public boolean hasEdge(int u, int v) { return adj[u][v] == 1; }
    public void print() {
        for (int[] r : adj) System.out.println(Arrays.toString(r));
    }
}`,
      codeW: 8.4,
      points: ['adj[u][v] = 1 means an edge.', 'Undirected: set both cells.', 'hasEdge is O(1); degree is O(V).'],
    },
    {
      type: 'lab', title: 'Labs 21–22: two ways to store a graph', ref: 'M2 T21–22 · Lab 21–22', time: '2 lab sessions',
      goal: 'Store the same directed and undirected graphs as an adjacency matrix and as an adjacency list, and print neighbours and degrees from both.',
      steps: [
        'Lab 21: MatrixGraph; add the 6-vertex graph; print it.',
        'Lab 21: a directed version; print in- and out-degrees.',
        'Lab 22: ArrayList<ArrayList<Integer>> for both graphs.',
        'Lab 22: print neighbours and degrees; check Σ deg = 2E.',
      ],
      deliver: 'MatrixGraph.java and ListGraph.java with output for both graphs, pushed to GitHub; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Labs 21-22', lines: ['[0, 1, 1, 0, 0, 0]', '[1, 0, 0, 1, 0, 0]', '3 -> [1, 2, 4]  degree 3', '5 -> []  degree 0', 'sum of degrees 10 = 2 x 5'] },
    },
    { type: 'quiz', questions: [
      { q: 'An undirected graph has degrees 3, 2, 2, 1. How many edges?', options: ['8', '4', '3', '2'], answer: 1, why: 'Σ deg = 8 = 2E, so E = 4.' },
      { q: 'Which relationship is best modelled as a directed graph?', options: ['Facebook friends', 'Instagram follows', 'Two-way roads', 'LAN cables'], answer: 1, why: 'A can follow B without B following A.' },
    ] },

    // ---------------- Session 53 ----------------
    { type: 'divider', n: 53, icon: 'LuTable', topics: ['Adjacency matrix', 'Adjacency list', 'Matrix vs list', 'Weighted edges', 'Edge lists'] },
    {
      type: 'keyidea', icon: 'LuTable',
      statement: 'How you store a graph decides how fast you can answer questions about it. A matrix answers “is there an edge from u to v?” in O(1) but always uses V² cells. A list stores only the edges that exist, so iterating a vertex’s neighbours costs only its degree.',
      sub: 'Most real graphs are sparse: a city of 10,000 junctions has about 15,000 roads, not 50 million.',
    },
    {
      type: 'diagram', title: 'The 6-vertex graph as a matrix',
      visual: { kind: 'grid', rows: [[0, 1, 1, 0, 0, 0], [1, 0, 0, 1, 0, 0], [1, 0, 0, 1, 0, 0], [0, 1, 1, 0, 1, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0]], hot: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [1, 0], [2, 0], [3, 1], [3, 2], [4, 3]], caption: 'Row u, column v: 1 if u–v is an edge' },
      side: { head: 'Reading it', items: ['Symmetric: the graph is undirected.', 'Row sums are degrees: row 3 = 3.', 'Row 5 is all zeros: isolated.', '26 of 36 cells store nothing.'] },
    },
    {
      type: 'code', title: 'Lab 22: an adjacency list', lang: 'java', file: 'ListGraph.java',
      code: `import java.util.*;

public class ListGraph {
    private final List<List<Integer>> adj = new ArrayList<>();

    public ListGraph(int n) {
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    }
    public void addEdge(int u, int v) {     // undirected
        adj.get(u).add(v);
        adj.get(v).add(u);
    }
    public List<Integer> neighbours(int u) { return adj.get(u); }
    public int degree(int u) { return adj.get(u).size(); }
    public static void main(String[] args) {
        ListGraph g = new ListGraph(6);
        int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}};
        for (int[] e : edges) g.addEdge(e[0], e[1]);
        for (int u = 0; u < 6; u++)
            System.out.println(u + " -> " + g.neighbours(u));
    }
}`,
      codeW: 8.4,
      points: ['One list per vertex.', 'Directed: add only u → v.', 'Space O(V + E).'],
    },
    {
      type: 'table', title: 'Adjacency matrix or adjacency list?',
      head: ['Question', 'Matrix', 'List'],
      widths: [0.4, 0.3, 0.3],
      rows: [
        ['Space', 'O(V²)', 'O(V + E)'],
        ['Is u–v an edge?', 'O(1)', 'O(deg u)'],
        ['Visit all neighbours of u', 'O(V)', 'O(deg u)'],
        ['Visit every edge (BFS, DFS)', 'O(V²)', 'O(V + E)'],
        ['Add an edge', 'O(1)', 'O(1)'],
        ['Best for', 'Small or dense graphs', 'Large, sparse graphs'],
      ],
      note: 'Default to the list. Use a matrix for small V (a few thousand at most) or when you test edges constantly, as in Floyd-Warshall.',
    },
    {
      type: 'diagram', title: 'A weighted graph: travel time in minutes',
      visual: { kind: 'boxes', nodes: [
        N('a', 0, 40, 'A'), N('b', 30, 0, 'B'), N('c', 30, 80, 'C'), N('d', 60, 40, 'D'), N('e', 86, 40, 'E'),
      ], edges: [
        { a: 'a', b: 'b', t: '4', noHead: true }, { a: 'a', b: 'c', t: '2', noHead: true },
        { a: 'b', b: 'd', t: '5', noHead: true }, { a: 'c', b: 'd', t: '8', noHead: true },
        { a: 'd', b: 'e', t: '3', noHead: true },
      ] },
      side: { head: 'Weights matter', items: ['Fewest edges A → D: two either way.', 'Shortest time: A, B, D = 9.', 'A, C, D = 10 is slower.', 'BFS ignores weights: Dijkstra next week.'] },
    },
    {
      type: 'code', title: 'Storing weighted edges', lang: 'java', file: 'WeightedGraph.java',
      code: `// option 1: int[] {to, weight} in each list
List<List<int[]>> adj = new ArrayList<>();
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
adj.get(0).add(new int[]{1, 4});      // A -> B, 4 minutes
adj.get(1).add(new int[]{0, 4});      // and back (undirected)

for (int[] e : adj.get(0)) {
    int to = e[0], w = e[1];
    System.out.println("0 -> " + to + " (" + w + ")");
}

// option 2: a small Edge class: clearer names, easy to sort
record Edge(int from, int to, int weight) {}
List<List<Edge>> g = new ArrayList<>();
for (int i = 0; i < n; i++) g.add(new ArrayList<>());
g.get(0).add(new Edge(0, 2, 2));      // A -> C, 2 minutes

// matrix version: 0 or a sentinel for "no edge"
int[][] w = new int[n][n];
for (int[] row : w) Arrays.fill(row, Integer.MAX_VALUE);`,
      codeW: 8.4,
      points: ['int[] is quick to write.', 'An Edge record reads better.', 'Weight 0 can be real: use a sentinel.'],
    },
    {
      type: 'code', title: 'An edge list', lang: 'java', file: 'EdgeList.java',
      code: `// just the edges, in no particular structure
int[][] edges = {
    {0, 1, 4}, {0, 2, 2}, {1, 3, 5}, {2, 3, 8}, {3, 4, 3}
};   // {from, to, weight}

// easy to read from input: one line per edge
// 5 5
// 0 1 4
// 0 2 2 ...

// easy to sort by weight (Kruskal's MST, week 15)
Arrays.sort(edges, Comparator.comparingInt(e -> e[2]));

// convert to an adjacency list when you need neighbours
List<List<int[]>> adj = new ArrayList<>();
for (int i = 0; i < 5; i++) adj.add(new ArrayList<>());
for (int[] e : edges) {
    adj.get(e[0]).add(new int[]{e[1], e[2]});
    adj.get(e[1]).add(new int[]{e[0], e[2]});
}`,
      points: ['How graphs arrive as input.', 'Sorts easily by weight.', 'Neighbour lookup is O(E): convert.'],
    },
    {
      type: 'mistakes', title: 'Representation mistakes',
      items: [
        { bad: 'Adding only u → v for an undirected edge.', fix: 'v never sees u. For undirected graphs add both directions.' },
        { bad: 'new ArrayList<>(Collections.nCopies(n, new ArrayList<>()))', fix: 'All n slots share one list. Create a new list in a loop.' },
        { bad: 'A 100,000 × 100,000 int matrix.', fix: 'That is 40 GB. Use an adjacency list for large sparse graphs.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A graph has 100,000 vertices and 200,000 edges. Best representation?', options: ['Adjacency matrix', 'Adjacency list', 'Either, same cost', 'An array of strings'], answer: 1, why: 'O(V + E) space versus 10¹⁰ cells.' },
      { q: 'Time to visit every edge with an adjacency matrix?', options: ['O(E)', 'O(V + E)', 'O(V²)', 'O(log V)'], answer: 2, why: 'Every row has V cells to scan.' },
    ] },

    // ---------------- Session 54 ----------------
    { type: 'divider', n: 54, icon: 'LuWaves', topics: ['Breadth-first search', 'Queue and visited array', 'Levels and shortest paths', 'Rebuilding the path', 'BFS on a grid'] },
    {
      type: 'keyidea', icon: 'LuWaves',
      statement: 'Breadth-first search explores a graph in rings, like ripples in water: first the start, then all its neighbours, then their neighbours. Because it reaches every vertex by the fewest possible edges, BFS finds shortest paths in unweighted graphs.',
      sub: 'Two tools: a queue, so the oldest discovered vertex is explored first, and a visited array, so no vertex is added twice.',
    },
    {
      type: 'steps', title: 'The BFS loop',
      steps: [
        { icon: 'LuPlay', head: 'Start', text: 'Mark the source visited, set dist = 0, add it to the queue.' },
        { icon: 'LuArrowRightFromLine', head: 'Take', text: 'Poll the front vertex u from the queue.' },
        { icon: 'LuSearch', head: 'Look around', text: 'For each neighbour v not yet visited: mark it, dist[v] = dist[u] + 1.' },
        { icon: 'LuRepeat', head: 'Repeat', text: 'Add v to the queue; loop until the queue is empty.' },
      ],
    },
    {
      type: 'table', title: 'Tracing BFS from vertex 0',
      head: ['Step', 'Poll', 'New neighbours', 'Queue after', 'dist set'],
      widths: [0.1, 0.12, 0.26, 0.24, 0.28],
      rows: [
        ['1', '0', '1, 2', '[1, 2]', 'dist[1] = dist[2] = 1'],
        ['2', '1', '3 (0 already seen)', '[2, 3]', 'dist[3] = 2'],
        ['3', '2', 'none (0, 3 seen)', '[3]', '—'],
        ['4', '3', '4', '[4]', 'dist[4] = 3'],
        ['5', '4', 'none', '[ ]', '—'],
      ],
      note: 'Vertex 5 is never reached: dist[5] stays −1, so it is in a different component. Order of visits: 0, 1, 2, 3, 4.',
    },
    {
      type: 'code', title: 'BFS with distances', lang: 'java', file: 'BFS.java',
      code: `public static int[] bfs(List<List<Integer>> adj, int src) {
    int n = adj.size();
    int[] dist = new int[n];
    Arrays.fill(dist, -1);              // -1 means not visited
    Deque<Integer> queue = new ArrayDeque<>();

    dist[src] = 0;
    queue.add(src);
    while (!queue.isEmpty()) {
        int u = queue.poll();
        for (int v : adj.get(u)) {
            if (dist[v] == -1) {        // first time we see v
                dist[v] = dist[u] + 1;
                queue.add(v);
            }
        }
    }
    return dist;
}
// bfs(g, 0) -> [0, 1, 1, 2, 3, -1]`,
      points: ['dist doubles as visited.', 'Mark when you add, not when you poll.', 'O(V + E) with a list.'],
    },
    {
      type: 'code', title: 'Rebuilding the shortest path', lang: 'java', file: 'ShortestPath.java',
      code: `public static List<Integer> path(List<List<Integer>> adj,
                                 int src, int dst) {
    int n = adj.size();
    int[] parent = new int[n];
    Arrays.fill(parent, -2);            // -2 = not visited
    parent[src] = -1;                   // -1 = the start
    Deque<Integer> q = new ArrayDeque<>(List.of(src));

    while (!q.isEmpty()) {
        int u = q.poll();
        if (u == dst) break;            // reached: stop early
        for (int v : adj.get(u))
            if (parent[v] == -2) { parent[v] = u; q.add(v); }
    }
    if (parent[dst] == -2) return List.of();   // unreachable

    LinkedList<Integer> p = new LinkedList<>();
    for (int v = dst; v != -1; v = parent[v]) p.addFirst(v);
    return p;
}
// path(g, 0, 4) -> [0, 1, 3, 4]`,
      points: ['parent[v] = who found v.', 'Walk back from dst, add to the front.', 'Empty list: no path.'],
    },
    {
      type: 'diagram', title: 'BFS on a grid: shortest route out of a maze',
      visual: { kind: 'grid', rows: [[0, 1, 2, '█', 8], [1, '█', 3, '█', 7], [2, '█', 4, 5, 6], [3, '█', '█', '█', 7], [4, 5, 6, 7, 8]], hot: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 3], [2, 4], [1, 4], [0, 4]], caption: 'Numbers are BFS distances from the top-left; █ is a wall' },
      side: { head: 'The grid is a graph', items: ['Each open cell is a vertex.', 'Edges to up, down, left, right.', 'Top-right is 8 steps away.', 'No adjacency list needed.'] },
    },
    {
      type: 'code', title: 'Grid BFS: shortest path in a binary maze', lang: 'java', file: 'GridBFS.java',
      code: `// 0 = open, 1 = wall; steps from (0,0) to bottom-right, or -1
public static int shortest(int[][] g) {
    int m = g.length, n = g[0].length;
    if (g[0][0] == 1 || g[m - 1][n - 1] == 1) return -1;
    int[][] dist = new int[m][n];
    for (int[] row : dist) Arrays.fill(row, -1);
    int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
    Deque<int[]> q = new ArrayDeque<>();
    q.add(new int[]{0, 0}); dist[0][0] = 0;
    while (!q.isEmpty()) {
        int[] cell = q.poll(); int r = cell[0], c = cell[1];
        if (r == m - 1 && c == n - 1) return dist[r][c];
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nc < 0 || nr >= m || nc >= n
                || g[nr][nc] == 1 || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            q.add(new int[]{nr, nc});
        }
    }
    return -1;
}`,
      codeW: 8.4,
      points: ['Direction arrays avoid four ifs.', 'Check bounds before the cell.', 'Same BFS, cells instead of ints.'],
    },
    {
      type: 'code', title: 'Lab 24 preview: DFS and connected components', lang: 'java', file: 'Components.java',
      code: `static void dfs(List<List<Integer>> g, int u, boolean[] seen) {
    seen[u] = true;                       // recursive: goes deep first
    for (int v : g.get(u))
        if (!seen[v]) dfs(g, v, seen);
}

static void dfsIter(List<List<Integer>> g, int s, boolean[] seen) {
    Deque<Integer> st = new ArrayDeque<>(List.of(s));   // own stack
    while (!st.isEmpty()) {
        int u = st.pop();
        if (seen[u]) continue;
        seen[u] = true;
        for (int v : g.get(u)) if (!seen[v]) st.push(v);
    }
}
static int countComponents(List<List<Integer>> adj) {
    boolean[] seen = new boolean[adj.size()];
    int count = 0;
    for (int u = 0; u < adj.size(); u++)
        if (!seen[u]) { dfs(adj, u, seen); count++; }  // new piece
    return count;     // our graph: 2
}`,
      codeW: 8.4,
      points: ['Each fresh start = one component.', 'BFS works here too.', 'O(V + E) for the whole graph.'],
    },
    {
      type: 'lab', title: 'Labs 23–24: BFS, DFS and components', ref: 'M2 T23–24 · Lab 23–24', time: '2 lab sessions',
      goal: 'Run BFS on an adjacency list to find levels and shortest unweighted paths, then count connected components with recursive and iterative DFS.',
      steps: [
        'Lab 23: bfs() returning dist[]; print the levels.',
        'Lab 23: path(src, dst) with a parent array.',
        'Lab 24: recursive and iterative DFS; compare visit order.',
        'Lab 24: countComponents(); test on 3 graphs.',
      ],
      deliver: 'BFS.java and Components.java with output for at least three graphs, one with an isolated vertex; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Labs 23-24', lines: ['dist: [0, 1, 1, 2, 3, -1]', 'level 1: [1, 2]', 'path 0 -> 4: [0, 1, 3, 4]', 'path 0 -> 5: []', 'components: 2'] },
    },
    {
      type: 'mistakes', title: 'BFS mistakes',
      items: [
        { bad: 'Marking a vertex visited when it is polled.', fix: 'It can be added to the queue many times. Mark it when you add it.' },
        { bad: 'Using BFS for shortest paths on weighted edges.', fix: 'BFS counts edges, not weight. Use Dijkstra (week 15).' },
        { bad: 'Running BFS from vertex 0 only to “visit the whole graph”.', fix: 'Other components are missed. Loop over all vertices.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which data structure makes BFS explore level by level?', options: ['Stack', 'Queue', 'Priority queue', 'Set'], answer: 1, why: 'First in, first out keeps nearer vertices first.' },
      { q: 'BFS from 0 gives dist[7] = 3. What does that tell you?', options: ['7 has degree 3', 'The shortest path 0 → 7 has 3 edges', 'There are 3 paths', '7 was visited third'], answer: 1, why: 'BFS distances are shortest edge counts.' },
    ] },
  ],
  recap: [
    'PriorityQueue is a min-heap: add and poll O(log n), peek O(1); use a Comparator for max-heaps and objects.',
    'A size-k min-heap finds the k largest in O(n log k); a heap of k heads merges k sorted lists.',
    'A graph is vertices and edges; Σ deg = 2E; components are the separate connected pieces.',
    'Adjacency list: O(V + E) space, the default; matrix: O(V²), O(1) edge test, good for small dense graphs.',
    'BFS uses a queue and marks on add; it gives shortest paths in unweighted graphs and grids in O(V + E).',
  ],
  practice: [
    { level: 'Warm-up', items: ['LeetCode 1046: Last Stone Weight with a max-heap.', 'Write the adjacency list of a 5-vertex graph by hand and check Σ deg = 2E.'] },
    { level: 'Core', items: ['LeetCode 1971: Find if Path Exists in Graph (BFS).', 'LeetCode 1091: Shortest Path in Binary Matrix (8 directions).'] },
    { level: 'Stretch', items: ['LeetCode 994: Rotting Oranges (multi-source BFS).', 'LeetCode 23 again, then compare with divide-and-conquer merging.'] },
  ],
  next: {
    cards: [
      { icon: 'LuRoute', k: 'Next week', t: 'Depth-first search in depth, minimum spanning trees and Dijkstra, then hashing.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 21–24 signed off: matrix and list graphs, BFS paths, component count.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'You must connect 6 villages with cable at the lowest total cost. Which links would you lay first?' },
    ],
  },
};
