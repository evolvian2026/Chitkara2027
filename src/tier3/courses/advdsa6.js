// Tier 3 · Advanced Data Structures (CSE 6th). Source: university course handout "Advanced Data Structures", 2-0-4, 60 h
// (45 theory lectures + 15 labs, counted as 60 sessions of 1 h). Here: 30 sessions of 2 h; each pair of sessions covers
// three handout lectures and one lab (lectures 3k-2 and 3k-1, then lecture 3k plus lab k).
const S = (t, cov, prac, ref) => [t, cov, prac, ref];

const sessions = [
  S('Problem-solving approach; traversal problems', 'Recall of tree and graph representations and recursion; estimating the allowed complexity from input limits; common patterns; testing with edge cases. Recursive and iterative DFS on trees; level order; zigzag order.', 'Zigzag level-order traversal (LeetCode 103).', 'T1–2'),
  S('Tree views; Lab 1', 'Vertical order; top, bottom, left and right views using level order with horizontal distance and ordered maps.', 'Lab 1: recursive and iterative traversals; zigzag and the four views of a binary tree (LeetCode 103, 199).', 'T3 · Lab 1'),
  S('Subtree information problems', 'Returning several values from one traversal; height and balance check; diameter; maximum path sum; symmetric and identical trees.', 'Diameter and balanced-tree check in one pass.', 'T4–5'),
  S('Construction and serialization; Lab 2', 'Building a tree from preorder + inorder and postorder + inorder; why preorder alone is not enough; serialization and deserialization formats.', 'Lab 2: height, balance, diameter and maximum path sum, each in a single traversal (LeetCode 543).', 'T6 · Lab 2'),
  S('Paths and lowest common ancestor', 'Root-to-node paths; LCA in a binary tree and in a BST; distance between two nodes; nodes at distance k using parent links.', 'LCA and distance between two nodes.', 'T7–8'),
  S('BST problems I; Lab 3', 'Validating a BST with bounds; k-th smallest; floor and ceiling.', 'Lab 3: serialize and deserialize a tree; LCA and all nodes at distance k (LeetCode 297, 863).', 'T9 · Lab 3'),
  S('BST problems II; balanced trees', 'Range queries and range sums; recovering a BST with two swapped nodes; building a balanced BST from sorted data. AVL rotations recalled.', 'Recover a BST; build a balanced BST.', 'T10–11'),
  S('Red-black trees and STL; Lab 4', 'Red-black tree properties; std::map, std::set, multiset and their lower_bound and upper_bound; when an ordered map solves a problem.', 'Lab 4: delete a BST node, k-th smallest, balance an unbalanced BST (LeetCode 450, 230, 1382).', 'T12 · Lab 4'),
  S('B-trees and B+ trees; heap problems I', 'B-tree structure, search and insertion with splits; B+ trees and database indexes and file systems. Heaps with priority_queue: top-k elements, k-th largest.', 'Top-k frequent elements with a heap.', 'T13–14'),
  S('Heap problems II; Lab 5', 'Merging k sorted lists; running median with two heaps; heap vs sorting trade-offs. ST1 syllabus (lectures 1–15) is complete.', 'Lab 5: top-k frequent elements; median of a data stream (LeetCode 347, 295).', 'T15 · Lab 5'),
  S('Tries', 'Trie node design (array vs map children); insertion, search and prefix queries; autocomplete; word search in a grid with a trie; maximum XOR with a binary trie.', 'Implement a trie; maximum XOR of two numbers.', 'T16–17'),
  S('Segment tree I; Lab 6', 'Building a segment tree; range sum and range minimum queries; point update; complexity.', 'Lab 6: trie-based autocomplete with suggestions per prefix (LeetCode 208, 1268).', 'T18 · Lab 6'),
  S('Segment tree II; Fenwick tree', 'Lazy propagation for range updates. Fenwick tree (binary indexed tree): prefix sums, point updates, inversion counting; Fenwick vs segment tree.', 'Range-update range-query segment tree.', 'T19–20'),
  S('Sparse table and binary lifting; Lab 7', 'Sparse table for static range minimum in O(1); binary lifting for k-th ancestor and LCA in O(log n).', 'Lab 7: segment tree with range sum, range minimum, point updates and lazy propagation (cp-algorithms).', 'T21 · Lab 7'),
  S('Dynamic programming on trees', 'Subtree sizes; selecting non-adjacent nodes (house robber III); tree diameter by DP; the idea of re-rooting for all-nodes answers.', 'House Robber III; sum of distances idea.', 'T22–23'),
  S('Modelling problems as graphs; Lab 8', 'Choosing nodes and edges; grids and implicit graphs; state graphs; picking a representation.', 'Lab 8: Fenwick tree for inversions and smaller elements to the right; compare with the segment tree (LeetCode 315).', 'T24 · Lab 8'),
  S('BFS and DFS patterns', 'Connected components; flood fill; number of islands; multi-source BFS; shortest transformation (Word Ladder) as BFS on an implicit graph.', 'Rotting oranges with multi-source BFS.', 'T25–26'),
  S('Cycle detection; Lab 9', 'Cycle detection in undirected graphs (parent tracking) and directed graphs (colours or recursion stack); eventual safe states.', 'Lab 9: k-th ancestor and LCA with binary lifting; a selection problem with tree DP (LeetCode 1483, 968).', 'T27 · Lab 9'),
  S('Bipartite graphs; topological sort', 'Bipartite checking and two-colouring with BFS. Topological sorting with DFS finish order and with Kahn’s algorithm; detecting a cycle in a DAG check.', 'Course Schedule with Kahn’s algorithm.', 'T28–29'),
  S('Topological sort applications; Lab 10', 'Prerequisites and build order; longest path in a DAG; DP over a topological order. ST2 syllabus (lectures 16–30) is complete.', 'Lab 10: multi-source BFS and Word Ladder (LeetCode 994, 127).', 'T30 · Lab 10'),
  S('Disjoint set union', 'DSU with union by rank or size and path compression; near-constant amortised time; dynamic connectivity; accounts merge; redundant connection.', 'Number of provinces and redundant connection with DSU.', 'T31–32'),
  S('Minimum spanning trees; Lab 11', 'Kruskal’s algorithm with DSU and Prim’s algorithm with a priority queue; correctness through the cut property.', 'Lab 11: bipartite check; cycle detection and course order with topological sort (LeetCode 785, 210).', 'T33 · Lab 11'),
  S('MST variations; Dijkstra', 'Minimum cost to connect points; MST variations (critical edges, second-best idea). Dijkstra’s algorithm with a priority queue; lazy deletion; printing the path.', 'Network delay time with Dijkstra.', 'T34–35'),
  S('0-1 BFS and minimum effort; Lab 12', '0-1 BFS with a deque; minimum effort path as Dijkstra on a grid; choosing between BFS, 0-1 BFS and Dijkstra.', 'Lab 12: DSU for network connectivity and accounts merge (LeetCode 1319, 721).', 'T36 · Lab 12'),
  S('Bellman-Ford and Floyd-Warshall', 'Bellman-Ford; negative cycle detection; shortest path with at most k stops; Floyd-Warshall for all pairs and its O(V³) cost.', 'Cheapest flights within k stops.', 'T37–38'),
  S('Bridges and articulation points; Lab 13', 'Discovery and low-link times; bridges; articulation points; finding the weak points of a network.', 'Lab 13: MST for connecting points; Dijkstra for network delay; cheapest flights with limited stops (LeetCode 1584, 743, 787).', 'T39 · Lab 13'),
  S('Strongly connected components; Euler paths', 'SCC with Kosaraju’s or Tarjan’s algorithm; condensation graph. Eulerian path and circuit conditions; Hierholzer’s algorithm; route reconstruction.', 'Reconstruct itinerary.', 'T40–41'),
  S('Network flow and matching; Lab 14', 'Maximum flow idea (augmenting paths, Ford-Fulkerson and Edmonds-Karp outline); bipartite matching for assignment problems.', 'Lab 14: critical connections (bridges); itinerary with an Eulerian path (LeetCode 1192, 332).', 'T42 · Lab 14'),
  S('Trees and graphs in industry; mixed problems', 'Database indexes, file systems, maps and navigation, social networks, recommendations, knowledge graphs, dependency management. Mixed problem solving: recognising the pattern.', 'Timed mixed problem set.', 'T43–44'),
  S('Course review; Lab 15 mini project', 'Choosing between BFS, DFS, DSU, MST and shortest path; comparing solutions; interview-type problems; course review.', 'Lab 15: mini project on trees and graphs (route finder, friend suggestion or dependency resolver) with complexity report and presentation.', 'T45 · Lab 15'),
];

module.exports = {
  id: 'advdsa6',
  name: 'Advanced Data Structures (C++)',
  short: 'Adv DS',
  programs: 'CSE 6th · 30 sessions of 2 h (60 h)',
  outcome: 'Solve tree and graph problems with the right structure or algorithm (traversals, balanced trees, heaps, tries, segment and Fenwick trees, binary lifting, tree DP, BFS, DFS, topological sort, DSU, MST, shortest paths, connectivity) and justify the choice.',
  rhythm: [
    'Follows the handout’s order: tree problem patterns, advanced trees, range-query structures, then graph modelling and graph algorithms.',
    'Each pair of sessions covers three handout lectures and one lab: two lectures in the first session, then the third lecture plus the lab.',
    'C++ with the STL (map, set, priority_queue), as the handout specifies; practice on LeetCode, CSES and HackerRank.',
    'ST1 (lectures 1–15) in week 7 and ST2 (lectures 16–30) in week 15, as the handout schedules; the best ST counts.',
  ],
  handouts: [{ title: 'Advanced Data Structures', ltp: '2-0-4', credits: 4, hours: 60, theory: '45 lectures', lab: '15 labs (1 h each in the handout’s count)', lang: 'C++ (GCC) with STL', assess: 'ST1 (lectures 1–15, week 7) and ST2 (16–30, week 15): best one counts, 40% · ETE (full syllabus) 60%' }],
  perWeek: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1],
  weekTitles: ['Approach; traversals', 'Subtree problems', 'Paths, LCA; BSTs', 'BSTs; balanced trees', 'B-trees; heaps', 'Tries; segment trees', 'Fenwick; binary lifting', 'Tree DP; modelling', 'BFS, DFS; cycles', 'Bipartite; topo sort', 'DSU; MST', 'MST; Dijkstra', 'Bellman-Ford; bridges', 'SCC, Euler; flow', 'Industry; mixed', 'Review; mini project'],
  checks: { 5: 'ST1 syllabus complete (L1–15)', 7: 'ST1 (week 7)', 10: 'ST2 syllabus complete (L16–30)', 15: 'ST2 (week 15)', 16: 'Mini project presentation' },
  sessions,
  changes: [
    { kind: 'Order', text: 'No reordering needed: each block builds on the previous one (traversals before subtree problems, BSTs before balanced trees, BFS and DFS before topological sort and DSU, DSU before Kruskal’s MST).' },
    { kind: 'Expansion', text: 'Added why preorder alone cannot rebuild a tree (L6), lower_bound and upper_bound in std::map and std::set (L12), lazy deletion in Dijkstra (L35), Kosaraju’s or Tarjan’s algorithm for SCC (L40) and an outline of Ford-Fulkerson and Edmonds-Karp (L42).' },
    { kind: 'Note', text: 'The handout uses C++, while the 4th-semester Data Structures modules use Java. The plan keeps C++ as the handout specifies.' },
  ],
};
