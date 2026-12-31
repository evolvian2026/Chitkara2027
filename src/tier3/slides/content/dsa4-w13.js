// Data Structures, week 13: AVL trees, red-black trees, binary heaps and heap sort. Sessions 47–50.
module.exports = {
  weekTitle: 'Balanced trees and binary heaps',
  outcomes: [
    { icon: 'LuScale', t: 'Compute balance factors and fix an AVL tree with LL, RR, LR and RL rotations.' },
    { icon: 'LuPalette', t: 'State the red-black rules and compare red-black trees with AVL trees.' },
    { icon: 'LuTriangle', t: 'Store a complete binary tree in an array and insert into a heap with sift-up.' },
    { icon: 'LuArrowDownWideNarrow', t: 'Remove the maximum with sift-down and build a heap in O(n).' },
    { icon: 'LuArrowUpDown', t: 'Sort in place with heap sort, and find the k largest items with PriorityQueue.' },
  ],
  roadmap: [
    { icon: 'LuGitBranch', k: 'Week 12', t: 'Tree problems and BSTs', s: 'Height, diameter, insert, delete.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Balanced trees and heaps', s: 'AVL, red-black, heaps, heap sort.' },
    { icon: 'LuNetwork', k: 'Week 14', t: 'Priority queues and graphs', s: 'Top-k, representations, BFS.' },
    { icon: 'LuFlaskConical', k: 'Labs 17–20', t: 'AVL and heap labs', s: 'Rotations, MaxHeap, heap sort.' },
  ],
  body: [
    // ---------------- Session 47 ----------------
    { type: 'divider', n: 47, icon: 'LuScale', topics: ['Why BSTs become skewed', 'Balance factor', 'LL, RR, LR and RL rotations', 'Insertion with rebalancing', 'The O(log n) height guarantee'] },
    {
      type: 'keyidea', icon: 'LuScale',
      statement: 'An AVL tree is a BST that keeps itself balanced: at every node the heights of the left and right subtrees differ by at most one. After each insert we walk back up, and the first node that breaks the rule is fixed with one or two rotations.',
      sub: 'Answer to last week’s question: sorted input turns a plain BST into a chain. An AVL tree with the same input stays at height ≈ log₂ n.',
    },
    {
      type: 'diagram', title: 'Balance factor at every node',
      visual: { kind: 'tree', nodes: [30, 20, 40, 10, 25, null, 50, 5], hot: [0], labels: ['bf +1', 'bf +1', 'bf −1', 'bf +1', 'bf 0', , 'bf 0', 'bf 0'] },
      side: { head: 'Definitions', items: ['bf = height(left) − height(right).', 'Height of null is −1, of a leaf 0.', 'AVL rule: bf is −1, 0 or +1 everywhere.', 'This tree is a valid AVL tree.'] },
    },
    {
      type: 'diagram', title: 'Insert 10, 20, 30: the tree tips over',
      visual: { kind: 'split', titles: ['After inserting 30: bf(10) = −2', 'After one left rotation at 10'], items: [
        { kind: 'tree', nodes: [10, null, 20, null, null, null, 30], hot: [0], labels: ['bf −2', , 'bf −1', , , , 'bf 0'] },
        { kind: 'tree', nodes: [20, 10, 30], hot: [0], labels: ['bf 0', 'bf 0', 'bf 0'] },
      ] },
      caption: 'The right child’s right subtree grew: an RR case. One left rotation makes 20 the root and restores balance.',
    },
    {
      type: 'table', title: 'The four imbalance cases',
      head: ['Case', 'New key went into…', 'Signs of bf', 'Fix'],
      widths: [0.12, 0.34, 0.2, 0.34],
      rows: [
        ['LL', 'Left subtree of the left child', 'node +2, child +1', 'Rotate right at the node'],
        ['RR', 'Right subtree of the right child', 'node −2, child −1', 'Rotate left at the node'],
        ['LR', 'Right subtree of the left child', 'node +2, child −1', 'Rotate left at the child, then right at the node'],
        ['RL', 'Left subtree of the right child', 'node −2, child +1', 'Rotate right at the child, then left at the node'],
      ],
      note: 'LL and RR need one rotation; LR and RL need two. Each rotation is O(1): only three links change.',
    },
    {
      type: 'code', title: 'Node, height and the two rotations', lang: 'java', file: 'AVLTree.java',
      code: `class Node {
    int key, height;  Node left, right;   // leaf height = 0
    Node(int k) { key = k; }
}
int h(Node n)  { return n == null ? -1 : n.height; }
int bf(Node n) { return h(n.left) - h(n.right); }
void update(Node n) {
    n.height = 1 + Math.max(h(n.left), h(n.right));
}
Node rotateRight(Node y) {       // LL case
    Node x = y.left, t2 = x.right;
    x.right = y; y.left = t2;
    update(y); update(x);        // lower node first
    return x;                    // new root of this subtree
}

Node rotateLeft(Node x) {        // RR case
    Node y = x.right, t2 = y.left;
    y.left = x; x.right = t2;
    update(x); update(y);
    return y;
}`,
      codeW: 8.4,
      points: ['t2 changes parent but stays in order.', 'Update the lower node first.', 'Return the new subtree root.'],
    },
    {
      type: 'diagram', title: 'LL case: one right rotation',
      visual: { kind: 'split', titles: ['Insert 30, 20, 10: bf(30) = +2', 'rotateRight(30)'], items: [
        { kind: 'tree', nodes: [30, 20, null, 10], hot: [0], labels: ['bf +2', 'bf +1', , 'bf 0'] },
        { kind: 'tree', nodes: [20, 10, 30], hot: [0], labels: ['bf 0', 'bf 0', 'bf 0'] },
      ] },
      caption: 'Inorder order is unchanged: 10 20 30 before and after. Rotations never break the BST property.',
    },
    {
      type: 'diagram', title: 'LR case: two rotations',
      visual: { kind: 'split', titles: ['Insert 30, 10, 20: bf(30) = +2, bf(10) = −1', 'rotateLeft(10), then rotateRight(30)'], items: [
        { kind: 'tree', nodes: [30, 10, null, null, 20], hot: [0, 4], labels: ['bf +2', 'bf −1', , , 'bf 0'] },
        { kind: 'tree', nodes: [20, 10, 30], hot: [0], labels: ['bf 0', 'bf 0', 'bf 0'] },
      ] },
      caption: 'The first rotation turns the zig-zag into a straight LL line; the second rotation balances it. RL is the mirror image.',
    },
    {
      type: 'code', title: 'Insert with rebalancing', lang: 'java', file: 'AVLTree.java',
      code: `Node insert(Node node, int key) {
    if (node == null) return new Node(key);       // 1. BST insert
    if (key < node.key) node.left = insert(node.left, key);
    else if (key > node.key) node.right = insert(node.right, key);
    else return node;                             // no duplicates
    update(node);                                 // 2. fix height
    int b = bf(node);                             // 3. balance?
    if (b > 1 && key < node.left.key)            // LL
        return rotateRight(node);
    if (b < -1 && key > node.right.key)          // RR
        return rotateLeft(node);
    if (b > 1 && key > node.left.key) {          // LR
        node.left = rotateLeft(node.left);
        return rotateRight(node);
    }
    if (b < -1 && key < node.right.key) {        // RL
        node.right = rotateRight(node.right);
        return rotateLeft(node);
    }
    return node;                                  // balanced
}`,
      codeW: 8.4,
      points: ['Rebalance on the way back up.', 'Compare key with the child to pick the case.', 'One fix per insert is enough.'],
    },
    {
      type: 'steps', title: 'AVL insertion in four moves',
      steps: [
        { icon: 'LuArrowDown', head: 'BST insert', text: 'Walk down by comparisons and attach the new key as a leaf.' },
        { icon: 'LuRuler', head: 'Update heights', text: 'As the recursion returns, recompute each ancestor’s height.' },
        { icon: 'LuScale', head: 'Find imbalance', text: 'The first ancestor with bf of +2 or −2 is the one to fix.' },
        { icon: 'LuRotateCw', head: 'Rotate', text: 'Pick LL, RR, LR or RL and rotate. The subtree’s height returns to what it was.' },
      ],
    },
    {
      type: 'stat', title: 'The height guarantee',
      lead: 'Insert one million keys in sorted order into each kind of tree.',
      stats: [
        { value: '999,999', label: 'height of a plain BST (a chain)' },
        { value: '≤ 28', label: 'AVL height (1.44 log₂ n)' },
        { value: '19', label: 'the best possible height (⌊log₂ n⌋)' },
      ],
      note: 'Search, insert and delete in an AVL tree are all O(log n) in the worst case, not just on average.',
    },
    {
      type: 'code', title: 'Lab 17: insert a sorted sequence', lang: 'java', file: 'AVLDemo.java',
      code: `public class AVLDemo {
    public static void main(String[] args) {
        AVLTree avl = new AVLTree();
        BinarySearchTree bst = new BinarySearchTree(); // week 12
        for (int k = 1; k <= 15; k++) {
            avl.insert(k);
            bst.insert(k);
        }
        System.out.println("BST height: " + bst.height()); // 14
        System.out.println("AVL height: " + avl.height()); // 3
        System.out.println("AVL inorder: " + avl.inorder());
        System.out.println("valid AVL: " + avl.isBalanced());
    }
}

// isBalanced(): |bf| <= 1 at every node
boolean isBalanced(Node n) {
    if (n == null) return true;
    return Math.abs(bf(n)) <= 1
        && isBalanced(n.left) && isBalanced(n.right);
}`,
      codeW: 8.4,
      points: ['Same input, two very different trees.', '15 sorted keys give a perfect AVL tree.', 'Test the invariant, not only the output.'],
    },
    {
      type: 'mistakes', title: 'AVL mistakes',
      items: [
        { bad: 'Updating x before y in rotateRight.', fix: 'y is now x’s child. Update the lower node first, then the new root.' },
        { bad: 'Forgetting to store the returned root: rotateRight(node);', fix: 'The subtree’s root changes. Write return rotateRight(node), or assign it.' },
        { bad: 'Treating LR like LL with a single rotation.', fix: 'A zig-zag needs two rotations: first at the child, then at the node.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A node has bf = −2 and its right child has bf = +1. Which case is it?', options: ['LL', 'RR', 'LR', 'RL'], answer: 3, why: 'Heavy on the right, and the right child is heavy on the left.' },
      { q: 'What is the worst-case search time in an AVL tree?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 1, why: 'Height is at most about 1.44 log₂ n.' },
    ] },

    // ---------------- Session 48 ----------------
    { type: 'divider', n: 48, icon: 'LuPalette', topics: ['Red-black properties', 'Why they stay balanced', 'Insert fix-up in outline', 'Where they are used', 'AVL vs red-black'] },
    {
      type: 'keyidea', icon: 'LuPalette',
      statement: 'A red-black tree stores one extra bit per node: red or black. Five simple colour rules guarantee that the longest root-to-leaf path is at most twice the shortest. The balance is looser than AVL, so updates need fewer rotations.',
      sub: 'Height is at most 2 log₂(n + 1). Search is a little slower than AVL in the worst case; inserts and deletes do less work.',
    },
    {
      type: 'table', title: 'The red-black rules',
      head: ['#', 'Rule', 'What it prevents'],
      widths: [0.06, 0.5, 0.44],
      rows: [
        ['1', 'Every node is red or black', 'Gives each node one bit of balance data'],
        ['2', 'The root is black', 'Keeps the counting simple'],
        ['3', 'Every null leaf (NIL) counts as black', 'Lets every path end the same way'],
        ['4', 'A red node has no red child', 'Reds cannot stack up on one path'],
        ['5', 'Every path from a node to its NILs has the same number of black nodes', 'All paths have equal black height'],
      ],
      note: 'Rules 4 and 5 together: the longest path alternates red and black, the shortest is all black, so longest ≤ 2 × shortest.',
    },
    {
      type: 'diagram', title: 'A valid red-black tree',
      visual: { kind: 'tree', nodes: [13, 8, 17, 1, 11, 15, 25, null, 6, null, null, null, null, 22, 27], hot: [1, 2, 8, 13, 14], labels: ['B', 'R', 'R', 'B', 'B', 'B', 'B', , 'R', , , , , 'R', 'R'] },
      side: { head: 'Check the rules', items: ['Highlighted nodes are red.', 'No red node has a red child.', 'Every path below 13 meets one black node.', 'Longest path 13-17-25-27; shortest 13-8-11.'] },
    },
    {
      type: 'steps', title: 'Insert fix-up in outline',
      steps: [
        { icon: 'LuCirclePlus', head: 'Insert red', text: 'Do a BST insert and colour the new node red: black heights stay equal.' },
        { icon: 'LuCircleCheck', head: 'Parent black?', text: 'Nothing to do. Rule 4 holds.' },
        { icon: 'LuPaintbrush', head: 'Uncle red', text: 'Recolour parent and uncle black, grandparent red; repeat higher up.' },
        { icon: 'LuRotateCw', head: 'Uncle black', text: 'One or two rotations plus a recolour finish the fix. At most two rotations.' },
      ],
    },
    {
      type: 'compare', title: 'AVL or red-black?', vs: true,
      cols: [
        { head: 'AVL tree', icon: 'LuScale', tone: 'sky', items: ['Strict: |bf| ≤ 1', 'Height ≤ 1.44 log₂ n', 'Faster lookups', 'More rotations on insert and delete'] },
        { head: 'Red-black tree', icon: 'LuPalette', tone: 'good', items: ['Loose: longest ≤ 2 × shortest', 'Height ≤ 2 log₂(n + 1)', 'Slightly slower lookups', '≤ 2 rotations per insert, ≤ 3 per delete'] },
      ],
      verdict: 'Read-heavy: AVL. Many inserts and deletes: red-black, which is why libraries choose it.',
    },
    {
      type: 'table', title: 'Where balanced trees are used',
      head: ['System', 'Structure', 'Why'],
      widths: [0.32, 0.22, 0.46],
      rows: [
        ['Java TreeMap and TreeSet', 'Red-black', 'Sorted keys with O(log n) put, get, floor, ceiling'],
        ['Java HashMap bucket with 8+ keys', 'Red-black', 'A long collision list becomes a tree: O(log n) not O(n)'],
        ['Linux CFS scheduler (2007–2023)', 'Red-black', 'Pick the task with the least run time in O(log n)'],
        ['C++ std::map and std::set', 'Red-black', 'Ordered containers in the standard library'],
        ['In-memory lookup tables', 'AVL', 'Many reads, few writes'],
      ],
      note: 'Databases and file systems use B-trees instead: many keys per node, so fewer disk reads.',
    },
    {
      type: 'code', title: 'Lab 18: print the tree with balance factors', lang: 'java', file: 'AVLTree.java',
      code: `// sideways print: right subtree on top, root on the left
void print(Node n, String indent) {
    if (n == null) return;
    print(n.right, indent + "      ");
    System.out.println(indent + n.key + "(" + bf(n) + ")");
    print(n.left, indent + "      ");
}

public static void main(String[] args) {
    AVLTree t = new AVLTree();
    int[] keys = {30, 10, 20,      // LR at 30
                  40, 50,          // RR at 30
                  35};             // RL at 20
    for (int k : keys) {
        t.insert(k);
        System.out.println("after " + k + ":");
        t.print(t.root, "");
    }
}`,
      points: ['Test each case with its own input.', 'Printing bf shows where a fix happened.', 'Inorder must stay sorted.'],
    },
    {
      type: 'diagram', title: 'Lab 18: the six inserts, step by step',
      visual: { kind: 'split', titles: ['After 30, 10, 20, 40, 50', 'After 35: RL at 20, root becomes 30'], items: [
        { kind: 'tree', nodes: [20, 10, 40, null, null, 30, 50], hot: [2], labels: ['bf −1', 'bf 0', 'bf 0', , , 'bf 0', 'bf 0'] },
        { kind: 'tree', nodes: [30, 20, 40, 10, null, 35, 50], hot: [0], labels: ['bf 0', 'bf +1', 'bf 0', 'bf 0', , 'bf 0', 'bf 0'] },
      ] },
      caption: 'Inserting 35 makes bf(20) = −2 while its right child 40 has bf +1: an RL case. Rotate 40 right, then 20 left, and 30 rises to the root.',
    },
    { type: 'quiz', questions: [
      { q: 'Which red-black rule stops two reds in a row?', options: ['Root is black', 'NIL is black', 'A red node has no red child', 'Equal black height'], answer: 2, why: 'Rule 4.' },
      { q: 'Java’s TreeMap is built on…', options: ['An AVL tree', 'A red-black tree', 'A hash table', 'A B-tree'], answer: 1, why: 'Fewer rotations on updates.' },
    ] },

    // ---------------- Session 49 ----------------
    { type: 'divider', n: 49, icon: 'LuTriangle', topics: ['The complete binary tree', 'Min-heap and max-heap', 'Array representation', 'Insert with sift-up', 'Lab 19: MaxHeap'] },
    {
      type: 'keyidea', icon: 'LuTriangle',
      statement: 'A binary heap is a complete binary tree in which every parent is at least as large as its children (a max-heap). The largest key is always at the root. Because the tree is complete, it fits in an array with no gaps and no pointers.',
      sub: 'A heap is not sorted. It only promises that each parent beats its children, which is exactly enough for fast max and fast insert.',
    },
    {
      type: 'diagram', title: 'One heap, two views',
      visual: { kind: 'split', titles: ['As a tree', 'As an array'], items: [
        { kind: 'tree', nodes: [90, 70, 80, 40, 60, 50, 30], hot: [0] },
        { kind: 'array', values: [90, 70, 80, 40, 60, 50, 30], hot: [0], pointers: [{ i: 0, t: 'max', tone: 'good' }] },
      ] },
      caption: 'Level order fills the array left to right. Complete means every level is full except the last, which fills from the left.',
    },
    {
      type: 'table', title: 'Index formulas (0-based array)',
      head: ['Relation', 'Formula', 'Example: i = 1 (70)'],
      widths: [0.3, 0.32, 0.38],
      rows: [
        ['Parent of i', '(i − 1) / 2', 'Parent of 1 is 0 (90)'],
        ['Left child of i', '2i + 1', 'Left of 1 is 3 (40)'],
        ['Right child of i', '2i + 2', 'Right of 1 is 4 (60)'],
        ['Last internal node', 'n / 2 − 1', 'n = 7: index 2 (80)'],
      ],
      note: 'Integer division does the rounding. With 1-based arrays the formulas become i / 2, 2i and 2i + 1.',
    },
    {
      type: 'compare', title: 'Max-heap or min-heap?', vs: true,
      cols: [
        { head: 'Max-heap', icon: 'LuArrowUpNarrowWide', tone: 'sky', items: ['parent ≥ children', 'Root holds the maximum', 'Heap sort (ascending)', 'Highest-priority job first'] },
        { head: 'Min-heap', icon: 'LuArrowDownNarrowWide', tone: 'good', items: ['parent ≤ children', 'Root holds the minimum', 'Dijkstra, event simulation', 'Java PriorityQueue by default'] },
      ],
      verdict: 'Same code with the comparison flipped. In Java, pass a Comparator to switch.',
    },
    {
      type: 'diagram', title: 'Insert 85: sift-up',
      visual: { kind: 'split', titles: ['Place 85 at the end (index 7)', 'Swap with 40, then with 70; stop at 90'], items: [
        { kind: 'tree', nodes: [90, 70, 80, 40, 60, 50, 30, 85], hot: [7], hotEdges: [[3, 7]] },
        { kind: 'tree', nodes: [90, 85, 80, 70, 60, 50, 30, 40], hot: [1], hotEdges: [[0, 1]] },
      ] },
      caption: 'Each step compares with the parent only. At most one swap per level: O(log n).',
    },
    {
      type: 'code', title: 'Lab 19: MaxHeap with insert and peek', lang: 'java', file: 'MaxHeap.java',
      code: `import java.util.*;
public class MaxHeap {
    private final ArrayList<Integer> a = new ArrayList<>();
    public int size() { return a.size(); }
    public int peek() {
        if (a.isEmpty()) throw new NoSuchElementException();
        return a.get(0);
    }
    public void insert(int x) {
        a.add(x);                       // keep it complete
        int i = a.size() - 1;
        while (i > 0) {                 // sift-up
            int p = (i - 1) / 2;
            if (a.get(p) >= a.get(i)) break;
            swap(i, p);
            i = p;
        }
    }
    private void swap(int i, int j) {
        int t = a.get(i); a.set(i, a.get(j)); a.set(j, t);
    }
}`,
      codeW: 8.4,
      points: ['add() keeps the shape.', 'The loop restores order.', 'peek() is O(1).'],
    },
    {
      type: 'table', title: 'Why use a heap?',
      head: ['Operation', 'Unsorted array', 'Sorted array', 'Binary heap'],
      widths: [0.28, 0.24, 0.24, 0.24],
      rows: [
        ['Insert', 'O(1)', 'O(n)', 'O(log n)'],
        ['Find max', 'O(n)', 'O(1)', 'O(1)'],
        ['Remove max', 'O(n)', 'O(1)', 'O(log n)'],
        ['Build from n items', 'O(n)', 'O(n log n)', 'O(n)'],
      ],
      note: 'A heap is the best all-rounder when you repeatedly add items and take the largest (or smallest).',
    },
    {
      type: 'mistakes', title: 'Heap mistakes',
      items: [
        { bad: 'Expecting the array to be sorted.', fix: 'Only parent ≥ children holds. [90, 70, 80] is a heap; 80 > 70 is fine.' },
        { bad: 'Parent index written as i / 2 in a 0-based array.', fix: 'Use (i − 1) / 2. i / 2 is for 1-based arrays.' },
        { bad: 'Inserting at the root and pushing down.', fix: 'Add at the end to keep the tree complete, then sift up.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In a 0-based heap array, where is the left child of index 4?', options: ['8', '9', '10', '2'], answer: 1, why: '2 × 4 + 1 = 9.' },
      { q: 'Which array is a valid max-heap?', options: ['[50, 60, 40]', '[50, 40, 45, 10]', '[50, 40, 30, 45]', '[10, 20, 30]'], answer: 1, why: '45 under 40 breaks the third; the others fail at the root.' },
    ] },

    // ---------------- Session 50 ----------------
    { type: 'divider', n: 50, icon: 'LuArrowDownWideNarrow', topics: ['Delete-max with sift-down', 'Building a heap in O(n)', 'Heap sort', 'k largest with PriorityQueue', 'Labs 19–20'] },
    {
      type: 'diagram', title: 'extractMax: move the last key up, sift it down',
      visual: { kind: 'split', titles: ['Remove 90; move 40 to the root', 'Swap 40 with 85, then with 70'], items: [
        { kind: 'tree', nodes: [40, 85, 80, 70, 60, 50, 30], hot: [0] },
        { kind: 'tree', nodes: [85, 70, 80, 40, 60, 50, 30], hot: [3], hotEdges: [[0, 1], [1, 3]] },
      ] },
      caption: 'Always swap with the larger child, so the new parent beats both children. O(log n) swaps at most.',
    },
    {
      type: 'code', title: 'Lab 20: extractMax and sift-down', lang: 'java', file: 'MaxHeap.java',
      code: `public int extractMax() {
    int max = peek();                     // throws if empty
    int last = a.remove(a.size() - 1);
    if (!a.isEmpty()) {
        a.set(0, last);                   // last key to root
        siftDown(0);
    }
    return max;
}

private void siftDown(int i) {
    int n = a.size();
    while (true) {
        int l = 2 * i + 1, r = l + 1, big = i;
        if (l < n && a.get(l) > a.get(big)) big = l;
        if (r < n && a.get(r) > a.get(big)) big = r;
        if (big == i) return;             // parent beats both
        swap(i, big);
        i = big;
    }
}`,
      codeW: 8.4,
      points: ['Pick the larger child.', 'Stop when the parent wins.', 'Handle the one-element heap.'],
    },
    {
      type: 'keyidea', icon: 'LuLayers',
      statement: 'To build a heap from n items, do not insert them one by one. Put them in the array as they are, then sift down every internal node from the last one back to the root. Most nodes sit near the bottom and barely move, so the total work is O(n).',
      sub: 'Inserting one by one costs O(n log n). Bottom-up heapify is O(n): about n swaps at most.',
    },
    {
      type: 'diagram', title: 'Why heapify is O(n)',
      visual: { kind: 'chart', type: 'bar', title: 'A heap of 15 nodes: nodes per level and how far each can sift down', legend: true, data: [
        { name: 'Nodes on the level', labels: ['Level 0', 'Level 1', 'Level 2', 'Level 3'], values: [1, 2, 4, 8] },
        { name: 'Worst-case swaps per node', labels: ['Level 0', 'Level 1', 'Level 2', 'Level 3'], values: [3, 2, 1, 0] },
      ] },
      side: { head: 'Count the work', items: ['Level 3: 8 leaves × 0 swaps.', 'Level 2: 4 × 1; level 1: 2 × 2.', 'Root: 1 × 3.', 'Total 11 swaps for 15 nodes: below n.'] },
    },
    {
      type: 'steps', title: 'Heap sort in four moves',
      steps: [
        { icon: 'LuLayers', head: 'Heapify', text: 'Build a max-heap in the array itself, bottom-up, in O(n).' },
        { icon: 'LuArrowRightLeft', head: 'Swap', text: 'Swap the root (the max) with the last item of the heap.' },
        { icon: 'LuMinimize2', head: 'Shrink', text: 'The heap is now one smaller; the max is in its final place.' },
        { icon: 'LuArrowDown', head: 'Sift down', text: 'Sift the new root down. Repeat until the heap has one item.' },
      ],
    },
    {
      type: 'diagram', title: 'Heap sort on [4, 10, 3, 5, 1]',
      visual: { kind: 'array', rows: [
        { label: 'Input', values: [4, 10, 3, 5, 1] },
        { label: 'Heapified', values: [10, 5, 3, 4, 1], hot: [0] },
        { label: '10 placed', values: [5, 4, 3, 1, 10], hot: [4] },
        { label: '5 placed', values: [4, 1, 3, 5, 10], hot: [3, 4] },
        { label: 'Sorted', values: [1, 3, 4, 5, 10], hot: [0, 1, 2, 3, 4] },
      ] },
      side: { head: 'What happens', items: ['Heapify: 10 rises, 4 sinks below 5.', 'Each round swaps the max to the end.', 'Then sift the new root down.', 'The sorted part grows from the right.'] },
    },
    {
      type: 'code', title: 'Heap sort in place', lang: 'java', file: 'HeapSort.java',
      code: `public static void heapSort(int[] a) {
    for (int i = a.length / 2 - 1; i >= 0; i--) // 1. heapify
        siftDown(a, i, a.length);
    for (int end = a.length - 1; end > 0; end--) { // 2. n - 1 rounds
        swap(a, 0, end);                    // max to its place
        siftDown(a, 0, end);                // heap is a[0..end-1]
    }
}

static void siftDown(int[] a, int i, int n) {
    while (true) {
        int l = 2 * i + 1, r = l + 1, big = i;
        if (l < n && a[l] > a[big]) big = l;
        if (r < n && a[r] > a[big]) big = r;
        if (big == i) return;
        swap(a, i, big);
        i = big;
    }
}
static void swap(int[] a, int i, int j) {
    int t = a[i]; a[i] = a[j]; a[j] = t;
}`,
      codeW: 8.4,
      points: ['n limits the heap, not the array.', 'No extra array: O(1) space.', 'O(n log n) in every case.'],
    },
    {
      type: 'table', title: 'Heap sort against the other O(n log n) sorts',
      head: ['Sort', 'Worst case', 'Extra space', 'Stable', 'In practice'],
      widths: [0.18, 0.18, 0.18, 0.12, 0.34],
      rows: [
        ['Heap sort', 'O(n log n)', 'O(1)', 'No', 'Guaranteed time, no extra memory'],
        ['Merge sort', 'O(n log n)', 'O(n)', 'Yes', 'Java sorts objects with it (TimSort)'],
        ['Quick sort', 'O(n²)', 'O(log n)', 'No', 'Fastest on average; Java sorts ints with it'],
      ],
      note: 'Heap sort is not stable: equal keys can change order when the root is swapped to the end.',
    },
    {
      type: 'code', title: 'k largest with java.util.PriorityQueue', lang: 'java', file: 'TopK.java',
      code: `import java.util.*;

public class TopK {
    // a MIN-heap of size k: root = smallest of the top k
    static List<Integer> kLargest(int[] nums, int k) {
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int x : nums) {
            pq.offer(x);
            if (pq.size() > k) pq.poll();   // drop the smallest
        }
        List<Integer> out = new ArrayList<>(pq);
        out.sort(Collections.reverseOrder());
        return out;
    }

    public static void main(String[] args) {
        int[] marks = {72, 95, 61, 88, 99, 54, 90};
        System.out.println(kLargest(marks, 3)); // [99, 95, 90]
    }
}`,
      points: ['A min-heap finds the largest k.', 'O(n log k) time, O(k) space.', 'More next week.'],
    },
    {
      type: 'lab', title: 'Labs 17–20: AVL tree and MaxHeap', ref: 'M2 · Labs 17–20', time: '4 lab sessions',
      goal: 'Build an AVL tree that handles all four rotation cases, then a MaxHeap with heap sort, and check both against simple tests.',
      steps: [
        'Lab 17: LL and RR rotations; insert 1–15, compare heights.',
        'Lab 18: LR and RL; print balance factors after each insert.',
        'Lab 19: MaxHeap on an ArrayList with insert() and peek().',
        'Lab 20: extractMax(), heap sort, k largest with PriorityQueue.',
      ],
      deliver: 'AVLTree.java, MaxHeap.java and HeapSort.java with test output for every case, pushed to GitHub; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Labs 17-20', lines: ['BST height: 14  AVL height: 3', 'valid AVL: true', 'extractMax x3: 99 95 90', 'heapSort: 1 3 4 5 10', 'kLargest(3): [99, 95, 90]'] },
    },
    {
      type: 'mistakes', title: 'Heap sort and PriorityQueue mistakes',
      items: [
        { bad: 'Sifting down over the whole array after a swap.', fix: 'Pass the heap size. The sorted tail must not be touched again.' },
        { bad: 'Using a max-heap of all n items to get the top k.', fix: 'It works, but a min-heap of size k uses O(k) memory and O(n log k) time.' },
        { bad: 'Printing a PriorityQueue and expecting sorted order.', fix: 'toString() shows the heap array. poll() repeatedly to get sorted output.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Building a heap bottom-up from n items takes…', options: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'], answer: 1, why: 'Most nodes are near the bottom and sift only a little.' },
      { q: 'To keep the 3 largest of a stream, use…', options: ['A max-heap of all items', 'A min-heap of size 3', 'A sorted array of all items', 'A stack'], answer: 1, why: 'The root is the weakest of the top 3; evict it when a bigger item arrives.' },
    ] },
  ],
  recap: [
    'AVL trees keep |bf| ≤ 1 at every node; LL and RR need one rotation, LR and RL need two.',
    'Red-black trees use colour rules to keep the longest path ≤ 2 × the shortest, with fewer rotations.',
    'A binary heap is a complete tree in an array: parent (i − 1) / 2, children 2i + 1 and 2i + 2.',
    'Insert sifts up and extractMax sifts down, both O(log n); bottom-up heapify is O(n).',
    'Heap sort is O(n log n) in place but not stable; a size-k min-heap finds the k largest.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Insert 50, 40, 30, 20, 10 into an AVL tree by hand; name each rotation.', 'Draw the heap for the array [9, 7, 8, 3, 5, 6].'] },
    { level: 'Core', items: ['Add delete() to your AVL tree with rebalancing.', 'LeetCode 215: k-th largest element using a heap.'] },
    { level: 'Stretch', items: ['Make MaxHeap generic: MaxHeap<T extends Comparable<T>>.', 'LeetCode 1046 (Last Stone Weight) and 703 (Kth Largest in a Stream).'] },
  ],
  next: {
    cards: [
      { icon: 'LuNetwork', k: 'Next week', t: 'Priority queues in Java, then graphs: terms, adjacency matrix and list, and breadth-first search.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 17–20 signed off: AVL tree with all four rotations, MaxHeap and heap sort.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'List five things in your life that form a network: what are the nodes, and what are the links?' },
    ],
  },
};
