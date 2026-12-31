// Data Structures, week 12: tree problems and binary search trees. Sessions 43–46.
const BST = [50, 30, 70, 20, 40, 60, 80, null, null, 35, 45];
module.exports = {
  weekTitle: 'Tree problems and binary search trees',
  outcomes: [
    { icon: 'LuRuler', t: 'Compute height, depth, node and leaf counts, diameter and mirror of a binary tree recursively.' },
    { icon: 'LuSearch', t: 'Search and insert in a binary search tree, recursively and iteratively.' },
    { icon: 'LuShieldCheck', t: 'Check that a tree is a valid BST with min and max bounds.' },
    { icon: 'LuEraser', t: 'Delete a key in all three cases, using the inorder successor.' },
    { icon: 'LuListOrdered', t: 'Answer ordered queries: k-th smallest, floor and ceiling, with TreeSet and TreeMap.' },
  ],
  roadmap: [
    { icon: 'LuGitBranch', k: 'Week 11', t: 'Binary trees', s: 'Terms, types, traversals, views.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Tree problems and BSTs', s: 'Height, diameter, insert, delete.' },
    { icon: 'LuScale', k: 'Week 13', t: 'Balanced trees and heaps', s: 'AVL, red-black, binary heaps.' },
    { icon: 'LuFlaskConical', k: 'Labs 13–16', t: 'BST labs', s: 'Insert, validate, delete, TreeMap.' },
  ],
  body: [
    // ---------------- Session 43 ----------------
    { type: 'divider', n: 43, icon: 'LuRuler', topics: ['Thinking in subtrees', 'Height, depth and counts', 'Diameter of a binary tree', 'Mirror and identical trees'] },
    {
      type: 'keyidea', icon: 'LuGitBranch',
      statement: 'Most binary tree problems have the same shape: solve the left subtree, solve the right subtree, then combine the two answers at the node. Decide what to return for null, and what to combine; the recursion does the rest.',
      sub: 'Combining after both calls is postorder thinking. Each node is visited once, so these solutions run in O(n).',
    },
    {
      type: 'diagram', title: 'Our example tree, with node heights',
      visual: { kind: 'tree', nodes: BST, hot: [0], labels: ['h 3', 'h 2', 'h 1', 'h 0', 'h 1', 'h 0', 'h 0', , , 'h 0', 'h 0'] },
      side: { head: 'Definitions', items: ['Height of a node: edges on the longest path down to a leaf.', 'Depth: edges from the root to the node.', 'Tree height = height of the root = 3.', 'Depth of 45 = 3; depth of 70 = 1.'] },
    },
    {
      type: 'code', title: 'Height and counting nodes', lang: 'java', file: 'TreeStats.java',
      code: `// height in edges: empty tree = -1, single node = 0
static int height(TreeNode n) {
    if (n == null) return -1;
    return 1 + Math.max(height(n.left), height(n.right));
}

static int countNodes(TreeNode n) {
    if (n == null) return 0;
    return 1 + countNodes(n.left) + countNodes(n.right);
}

static int countLeaves(TreeNode n) {
    if (n == null) return 0;
    if (n.left == null && n.right == null) return 1;
    return countLeaves(n.left) + countLeaves(n.right);
}

// example tree: height 3, nodes 9, leaves 5`,
      points: ['Base case decides the convention.', 'Some books count height in nodes: say which.', 'Each is O(n) time, O(h) stack.'],
    },
    {
      type: 'code', title: 'Depth of a key', lang: 'java', file: 'TreeStats.java',
      code: `// depth of the node holding key, or -1 if absent
static int depth(TreeNode n, int key, int d) {
    if (n == null) return -1;
    if (n.val == key) return d;
    int left = depth(n.left, key, d + 1);
    if (left != -1) return left;
    return depth(n.right, key, d + 1);
}

// depth(root, 45, 0) -> 3
// depth(root, 70, 0) -> 1
// depth(root, 99, 0) -> -1`,
      points: ['Depth flows down as a parameter.', 'Height flows up as a return value.', 'In a BST, search makes this faster.'],
    },
    {
      type: 'keyidea', icon: 'LuMoveHorizontal',
      statement: 'The diameter is the number of edges on the longest path between any two nodes. That path bends at some node: it goes down the left side as far as possible and down the right side as far as possible. So at each node, a candidate is height(left) + height(right) + 2.',
      sub: 'The path need not pass through the root. Track the best candidate seen at any node.',
    },
    {
      type: 'code', title: 'Diameter in one pass', lang: 'java', file: 'Diameter.java',
      code: `class Diameter {
    private int best = 0;

    int diameter(TreeNode root) {
        heightAndUpdate(root);
        return best;                         // in edges
    }

    // returns height in edges, updates best on the way up
    private int heightAndUpdate(TreeNode n) {
        if (n == null) return -1;
        int lh = heightAndUpdate(n.left);
        int rh = heightAndUpdate(n.right);
        best = Math.max(best, lh + rh + 2);  // path bending here
        return 1 + Math.max(lh, rh);
    }
}`,
      points: ['Calling height() at every node is O(n²).', 'Return height, record diameter: O(n).', 'LeetCode 543.'],
    },
    {
      type: 'table', title: 'Tracing the diameter on the example tree',
      head: ['Node', 'lh', 'rh', 'lh + rh + 2', 'best'],
      widths: [0.16, 0.14, 0.14, 0.28, 0.28],
      rows: [
        ['20', '-1', '-1', '0', '0'],
        ['35, 45', '-1', '-1', '0', '0'],
        ['40', '0', '0', '2', '2'],
        ['30', '0', '1', '3', '3'],
        ['60, 80, then 70', '0', '0', '2', '3'],
        ['50', '2', '1', '5', '5: 35-40-30-50-70-60'],
      ],
    },
    {
      type: 'code', title: 'Mirror and identical trees', lang: 'java', file: 'MirrorSame.java',
      code: `// turn the tree into its mirror image, in place
static TreeNode mirror(TreeNode n) {
    if (n == null) return null;
    TreeNode left = mirror(n.left);
    n.left = mirror(n.right);
    n.right = left;
    return n;
}

// same shape and same values?
static boolean identical(TreeNode a, TreeNode b) {
    if (a == null && b == null) return true;
    if (a == null || b == null) return false;
    return a.val == b.val
        && identical(a.left, b.left)
        && identical(a.right, b.right);
}`,
      points: ['Mirror swaps children at every node.', '&& stops at the first difference.', 'LeetCode 226 and 100.'],
    },
    {
      type: 'diagram', title: 'A tree and its mirror',
      visual: { kind: 'split', titles: ['Original', 'mirror(root)'], items: [
        { kind: 'tree', nodes: [1, 2, 3, 4, 5], hot: [1] },
        { kind: 'tree', nodes: [1, 3, 2, null, null, 5, 4], hot: [2] },
      ] },
      caption: 'Inorder of the original is 4 2 5 1 3; inorder of the mirror is its reverse: 3 1 5 2 4.',
    },
    {
      type: 'table', title: 'Basic tree problems at a glance',
      head: ['Problem', 'Return for null', 'Combine at node', 'Time'],
      widths: [0.22, 0.2, 0.42, 0.16],
      rows: [
        ['Height', '-1', '1 + max(left, right)', 'O(n)'],
        ['Count nodes', '0', '1 + left + right', 'O(n)'],
        ['Count leaves', '0', '1 if no children, else left + right', 'O(n)'],
        ['Diameter', '-1 (height)', 'best = max(best, lh + rh + 2)', 'O(n)'],
        ['Identical', 'both null: true', 'values equal && left && right', 'O(n)'],
      ],
    },
    {
      type: 'mistakes', title: 'Tree problem mistakes',
      items: [
        { bad: 'Mixing height in nodes and height in edges.', fix: 'Pick one: null = -1 for edges, null = 0 for nodes. State it in a comment.' },
        { bad: 'Assuming the diameter passes through the root.', fix: 'Compute the candidate at every node and keep the maximum.' },
        { bad: 'mirror: n.left = mirror(n.right); n.right = mirror(n.left);', fix: 'n.left was already overwritten. Save one side in a temp first.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'With null = -1, what is the height of a single node?', options: ['-1', '0', '1', '2'], answer: 1, why: '1 + max(-1, -1) = 0.' },
      { q: 'Why is diameter with height() called at each node O(n²)?', options: ['Recursion is slow', 'Each height() call re-walks its subtree', 'It sorts nodes', 'It uses a queue'], answer: 1, why: 'Return height and update the answer in one pass instead.' },
    ] },

    // ---------------- Session 44 ----------------
    { type: 'divider', n: 44, icon: 'LuSearch', topics: ['The BST property', 'Search: recursive and iterative', 'Insertion', 'Balanced vs skewed', 'findMin, findMax, isValidBST'] },
    {
      type: 'keyidea', icon: 'LuSearch',
      statement: 'In a binary search tree every key in a node’s left subtree is smaller than the node, and every key in its right subtree is larger. One comparison at each node tells you which half to discard, just like binary search on a sorted array.',
      sub: 'Inorder traversal of a BST visits the keys in sorted order: 20 30 35 40 45 50 60 70 80.',
    },
    {
      type: 'diagram', title: 'Searching for 45',
      visual: { kind: 'tree', nodes: BST, hot: [0, 1, 4, 10], hotEdges: [[0, 1], [1, 4], [4, 10]], labels: [, , , , , , , , , , 'found'] },
      side: { head: 'The path', items: ['45 < 50: go left.', '45 > 30: go right.', '45 > 40: go right; found.', '4 comparisons: O(h). Missing keys end at a null child.'] },
    },
    {
      type: 'code', title: 'Lab 13: BinarySearchTree insert and search', lang: 'java', file: 'BinarySearchTree.java',
      code: `public class BinarySearchTree {
    private TreeNode root;

    public void insert(int key) { root = insert(root, key); }

    private TreeNode insert(TreeNode n, int key) {
        if (n == null) return new TreeNode(key);  // empty spot
        if (key < n.val)      n.left = insert(n.left, key);
        else if (key > n.val) n.right = insert(n.right, key);
        return n;  // duplicates ignored
    }

    public boolean search(int key) { return search(root, key); }

    private boolean search(TreeNode n, int key) {
        if (n == null) return false;
        if (key == n.val) return true;
        return key < n.val ? search(n.left, key)
                           : search(n.right, key);
    }
}`,
      points: ['insert returns the (new) subtree root.', 'Re-linking with n.left = … keeps it simple.', 'Decide duplicate handling up front.'],
    },
    {
      type: 'code', title: 'The iterative versions', lang: 'java', file: 'BinarySearchTree.java',
      code: `public boolean searchIter(int key) {
    TreeNode cur = root;
    while (cur != null) {
        if (key == cur.val) return true;
        cur = key < cur.val ? cur.left : cur.right;
    }
    return false;
}

public void insertIter(int key) {
    TreeNode node = new TreeNode(key);
    if (root == null) { root = node; return; }
    TreeNode cur = root, parent = null;
    while (cur != null) {
        parent = cur;
        if (key == cur.val) return;              // duplicate
        cur = key < cur.val ? cur.left : cur.right;
    }
    if (key < parent.val) parent.left = node;
    else parent.right = node;
}`,
      points: ['No recursion: O(1) extra space.', 'Keep the parent to attach the new node.', 'Same O(h) time.'],
    },
    {
      type: 'table', title: 'Building the example tree by insertion',
      head: ['Insert', 'Path taken', 'Attached as'],
      widths: [0.16, 0.5, 0.34],
      rows: [
        ['50', '(empty tree)', 'root'],
        ['30, 70', '50', 'left and right of 50'],
        ['20', '50 → 30', 'left of 30'],
        ['40', '50 → 30', 'right of 30'],
        ['60, 80', '50 → 70', 'left and right of 70'],
        ['35', '50 → 30 → 40', 'left of 40'],
        ['45', '50 → 30 → 40', 'right of 40'],
      ],
      note: 'Insert order decides the shape. The same keys inserted in sorted order give a chain.',
    },
    {
      type: 'diagram', title: 'Same keys, different heights',
      visual: { kind: 'split', titles: ['Inserted 40, 20, 60, 10, 30, 50, 70', 'Inserted 10, 20, 30, 40'], items: [
        { kind: 'tree', nodes: [40, 20, 60, 10, 30, 50, 70], hot: [0] },
        { kind: 'tree', nodes: [10, null, 20, null, null, null, 30, null, null, null, null, null, null, null, 40], hot: [0] },
      ] },
      caption: 'Balanced: height ≈ log₂ n, so O(log n) search. Sorted input: a chain of height n − 1, so O(n). Week 13 fixes this with AVL trees.',
    },
    {
      type: 'code', title: 'Lab 14: findMin, findMax and isValidBST', lang: 'java', file: 'BinarySearchTree.java',
      code: `public int findMin() {                  // leftmost node
    if (root == null) throw new NoSuchElementException();
    TreeNode cur = root;
    while (cur.left != null) cur = cur.left;
    return cur.val;
}

public int findMax() {                  // rightmost node
    if (root == null) throw new NoSuchElementException();
    TreeNode cur = root;
    while (cur.right != null) cur = cur.right;
    return cur.val;
}

// every node must lie strictly inside (lo, hi)
static boolean isValidBST(TreeNode n, long lo, long hi) {
    if (n == null) return true;
    if (n.val <= lo || n.val >= hi) return false;
    return isValidBST(n.left, lo, n.val)
        && isValidBST(n.right, n.val, hi);
}
// call: isValidBST(root, Long.MIN_VALUE, Long.MAX_VALUE)`,
      codeW: 8.4,
      points: ['Min is leftmost, max is rightmost.', 'Bounds narrow as you go down.', 'long avoids Integer.MIN_VALUE edge cases.'],
    },
    {
      type: 'diagram', title: 'Why checking only the children is wrong',
      visual: { kind: 'tree', nodes: [50, 30, 70, 20, 55], hot: [4], labels: [, , , , '55 > 50 ✗'] },
      side: { head: 'The trap', items: ['Every parent-child pair looks fine.', '55 sits in 50’s left subtree.', 'Bounds catch it: 55 must be in (30, 50).', 'LeetCode 98.'] },
    },
    {
      type: 'mistakes', title: 'BST search and insert mistakes',
      items: [
        { bad: 'insert(root, key) without assigning the result.', fix: 'An empty tree never gets its root. Write root = insert(root, key).' },
        { bad: 'isValidBST compares a node only with its children.', fix: 'Pass min and max bounds down; every node must fit the whole range.' },
        { bad: 'Claiming BST search is always O(log n).', fix: 'It is O(h): log n when balanced, n when skewed.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Inorder traversal of a BST gives…', options: ['Level order', 'Keys in sorted order', 'Reverse order', 'Random order'], answer: 1, why: 'Left subtree, node, right subtree = ascending.' },
      { q: 'Inserting 1, 2, 3, 4, 5 into an empty BST gives height…', options: ['2', '3', '4', '5'], answer: 2, why: 'A right-leaning chain of 5 nodes has 4 edges.' },
    ] },

    // ---------------- Session 45 ----------------
    { type: 'divider', n: 45, icon: 'LuEraser', topics: ['Deletion: three cases', 'Inorder successor', 'deleteNode in Java', 'ST1 syllabus complete'] },
    {
      type: 'table', title: 'Deleting a key: three cases',
      head: ['Case', 'Example in our tree', 'What to do'],
      widths: [0.22, 0.28, 0.5],
      rows: [
        ['Leaf', 'Delete 20', 'Remove it: parent’s link becomes null'],
        ['One child', 'Delete 70 after removing 60', 'Replace the node with its only child'],
        ['Two children', 'Delete 30', 'Copy the inorder successor (smallest key on the right) into it, then delete the successor from the right subtree'],
      ],
      note: 'The inorder successor has no left child, so deleting it is always case 1 or case 2.',
    },
    {
      type: 'diagram', title: 'Delete 30: two children',
      visual: { kind: 'split', titles: ['Before: successor of 30 is 35', 'After: 35 copied up, old 35 removed'], items: [
        { kind: 'tree', nodes: BST, hot: [1], soft: [9] },
        { kind: 'tree', nodes: [50, 35, 70, 20, 40, 60, 80, null, null, null, 45], hot: [1] },
      ] },
      caption: 'Successor = leftmost node of the right subtree: 30 → 40 → 35. Using the predecessor (45, the rightmost on the left) also works.',
    },
    {
      type: 'code', title: 'Lab 15: deleteNode for all three cases', lang: 'java', file: 'BinarySearchTree.java',
      code: `public void delete(int key) { root = delete(root, key); }

private TreeNode delete(TreeNode n, int key) {
    if (n == null) return null;              // key not found
    if (key < n.val) {
        n.left = delete(n.left, key);
    } else if (key > n.val) {
        n.right = delete(n.right, key);
    } else {
        if (n.left == null) return n.right;  // leaf or one child
        if (n.right == null) return n.left;  // one child
        TreeNode s = n.right;                // two children:
        while (s.left != null) s = s.left;   // find successor
        n.val = s.val;                       // copy it up
        n.right = delete(n.right, s.val);    // remove the copy
    }
    return n;
}`,
      points: ['Returning the child re-links the parent.', 'Leaf: n.right is null, so null is returned.', 'O(h) time.'],
    },
    {
      type: 'table', title: 'Tracing delete(root, 30)',
      head: ['Call', 'Comparison', 'Action', 'Returns'],
      widths: [0.22, 0.22, 0.36, 0.2],
      rows: [
        ['delete(50, 30)', '30 < 50', 'n.left = delete(30, 30)', 'node 50'],
        ['delete(30, 30)', 'found', 'two children; successor 35', 'node 30 (now 35)'],
        ['delete(40, 35)', '35 < 40', 'n.left = delete(35, 35)', 'node 40'],
        ['delete(35, 35)', 'found', 'leaf: return n.right', 'null'],
      ],
      note: 'Inorder afterwards: 20 35 40 45 50 60 70 80. Still sorted, so still a BST.',
    },
    {
      type: 'table', title: 'Lab 15: test every case',
      head: ['Test', 'Expected inorder after', 'Checks'],
      widths: [0.26, 0.44, 0.3],
      rows: [
        ['delete(20)', '30 35 40 45 50 60 70 80', 'Leaf'],
        ['delete(60), then delete(70)', '… 50 80', 'One child'],
        ['delete(30)', '20 35 40 45 50 …', 'Two children'],
        ['delete(50)', 'root becomes 60', 'Deleting the root'],
        ['delete(99)', 'unchanged', 'Missing key'],
      ],
    },
    {
      type: 'cards', title: 'ST1 syllabus is complete: lectures 1–15',
      cards: [
        { icon: 'LuBrackets', head: 'Module 1', text: 'Complexity, arrays, strings, recursion, searching and sorting.' },
        { icon: 'LuLink', head: 'Linked lists', text: 'Singly, doubly and circular lists; classic pointer problems.' },
        { icon: 'LuLayers', head: 'Stacks and queues', text: 'Array and list forms, expression problems, deques.' },
        { icon: 'LuGitBranch', head: 'Trees and BSTs', text: 'Traversals, tree problems, BST search, insert and delete.' },
      ],
    },
    {
      type: 'mistakes', title: 'Deletion mistakes',
      items: [
        { bad: 'Copying the successor but not deleting it.', fix: 'The key is now in the tree twice. Delete s.val from n.right.' },
        { bad: 'Searching the successor in the left subtree.', fix: 'Successor = leftmost of the right subtree. Predecessor = rightmost of the left.' },
        { bad: 'Forgetting root = delete(root, key).', fix: 'Deleting the root changes it. Always assign the result.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'The inorder successor of a node with two children is…', options: ['Its parent', 'Leftmost node of its right subtree', 'Rightmost node of its left subtree', 'Its right child always'], answer: 1, why: 'The smallest key larger than it.' },
      { q: 'Deleting a node with one child…', options: ['Is impossible', 'Replaces it with that child', 'Needs the successor', 'Rebuilds the tree'], answer: 1, why: 'The child’s subtree takes its place.' },
    ] },

    // ---------------- Session 46 ----------------
    { type: 'divider', n: 46, icon: 'LuListOrdered', topics: ['Min and max', 'k-th smallest', 'Floor and ceiling', 'TreeSet and TreeMap'] },
    {
      type: 'code', title: 'k-th smallest with an inorder counter', lang: 'java', file: 'KthSmallest.java',
      code: `class KthSmallest {
    private int count = 0, answer = -1;

    int kthSmallest(TreeNode root, int k) {
        inorder(root, k);
        return answer;
    }

    private void inorder(TreeNode n, int k) {
        if (n == null || count >= k) return;     // stop early
        inorder(n.left, k);
        if (++count == k) { answer = n.val; return; }
        inorder(n.right, k);
    }
}

// k = 3 on the example tree: 20, 30, 35 -> answer 35`,
      points: ['Inorder visits keys in order.', 'Stop as soon as count reaches k.', 'O(h + k) time. LeetCode 230.'],
    },
    {
      type: 'code', title: 'Floor and ceiling of a key', lang: 'java', file: 'FloorCeil.java',
      code: `// largest key <= x, or null
static Integer floor(TreeNode n, int x) {
    Integer best = null;
    while (n != null) {
        if (n.val == x) return x;
        if (n.val < x) { best = n.val; n = n.right; }
        else n = n.left;
    }
    return best;
}

// smallest key >= x, or null
static Integer ceiling(TreeNode n, int x) {
    Integer best = null;
    while (n != null) {
        if (n.val == x) return x;
        if (n.val > x) { best = n.val; n = n.left; }
        else n = n.right;
    }
    return best;
}`,
      points: ['Remember the best candidate so far.', 'Go right for a bigger floor.', 'Go left for a smaller ceiling.'],
    },
    {
      type: 'table', title: 'Floor and ceiling on the example tree',
      head: ['x', 'Path', 'floor(x)', 'ceiling(x)'],
      widths: [0.12, 0.44, 0.22, 0.22],
      rows: [
        ['42', '50 → 30 → 40 → 45', '40', '45'],
        ['45', '50 → 30 → 40 → 45', '45', '45'],
        ['65', '50 → 70 → 60', '60', '70'],
        ['10', '50 → 30 → 20', 'null', '20'],
        ['99', '50 → 70 → 80', '80', 'null'],
      ],
    },
    {
      type: 'code', title: 'Lab 16: TreeSet and TreeMap', lang: 'java', file: 'SortedDemo.java',
      code: `TreeSet<Integer> set = new TreeSet<>(
    List.of(50, 30, 70, 20, 40, 60, 80, 35, 45));

set.first();          // 20
set.last();           // 80
set.floor(42);        // 40
set.ceiling(42);      // 45
set.lower(40);        // 35   (strictly less)
set.higher(40);       // 45   (strictly greater)
set.headSet(40);      // [20, 30, 35]
set.tailSet(60);      // [60, 70, 80]

TreeMap<String, Integer> marks = new TreeMap<>();
marks.put("Meera", 82); marks.put("Arjun", 91);
marks.put("Kabir", 77);
marks.firstKey();                 // "Arjun" (sorted keys)
marks.floorKey("L");              // "Kabir"
marks.headMap("Kabir");           // {Arjun=91}`,
      points: ['Both are red-black trees: O(log n).', 'Use them in contests and projects.', 'Write your own BST to learn, not to ship.'],
    },
    {
      type: 'table', title: 'TreeSet and TreeMap methods you will use',
      head: ['Method', 'Returns', 'Time'],
      widths: [0.3, 0.52, 0.18],
      rows: [
        ['add, remove, contains', 'Insert, delete, search', 'O(log n)'],
        ['first, last', 'Smallest, largest', 'O(log n)'],
        ['floor, ceiling', '≤ x, ≥ x (or null)', 'O(log n)'],
        ['lower, higher', '< x, > x (or null)', 'O(log n)'],
        ['headSet, tailSet, subSet', 'Live views of a range', 'O(log n) to create'],
        ['TreeMap: floorKey, ceilingEntry', 'Same queries on keys', 'O(log n)'],
      ],
      note: 'HashSet and HashMap are O(1) on average but keep no order: they cannot answer floor or range queries.',
    },
    { type: 'quiz', questions: [
      { q: 'In our tree, floor(65) is…', options: ['60', '70', '65', 'null'], answer: 0, why: 'The largest key ≤ 65 is 60.' },
      { q: 'Which structure answers ceiling(x) in O(log n)?', options: ['HashSet', 'ArrayList', 'TreeSet', 'LinkedList'], answer: 2, why: 'TreeSet keeps keys ordered in a balanced tree.' },
    ] },
    {
      type: 'lab', title: 'Labs 13–16: a BinarySearchTree class', ref: 'M2 · Labs 13–16', time: '4 lab sessions',
      goal: 'Build and test a BinarySearchTree class with insert, search, min, max, validation, deletion and ordered queries, then compare it with TreeSet.',
      steps: [
        'Lab 13: insert and search, recursive and iterative.',
        'Lab 14: findMin, findMax and isValidBST with bounds.',
        'Lab 15: deleteNode; test leaf, one child, two children, root.',
        'Lab 16: kth, floor, ceiling; check against TreeSet.',
      ],
      deliver: 'BinarySearchTree.java with a JUnit or main-method test for every case, pushed to GitHub; trainer sign-off.',
      visual: { kind: 'terminal', title: 'BSTTest', lines: ['inorder: 20 30 35 40 45 50 ...', 'valid BST: true', 'delete 30 -> 20 35 40 45 ...', 'floor(42)=40 ceil(42)=45', 'TreeSet agrees: true'] },
    },
  ],
  recap: [
    'Tree problems: answer for null, then combine left and right; each runs in O(n).',
    'Diameter = best lh + rh + 2 over all nodes, found in one pass.',
    'BST: left < node < right; search and insert cost O(h).',
    'Validate with min and max bounds; delete with the inorder successor for two children.',
    'Inorder gives sorted order: k-th smallest, floor and ceiling; TreeSet and TreeMap do this in O(log n).',
  ],
  practice: [
    { level: 'Warm-up', items: ['Maximum Depth of Binary Tree (LeetCode 104).', 'Search in a BST (LeetCode 700).'] },
    { level: 'Core', items: ['Diameter of Binary Tree (LeetCode 543).', 'Delete Node in a BST (LeetCode 450).'] },
    { level: 'Stretch', items: ['Lowest Common Ancestor of a BST (LeetCode 235).', 'Convert Sorted Array to a balanced BST (LeetCode 108).'] },
  ],
  next: {
    cards: [
      { icon: 'LuScale', k: 'Next week', t: 'AVL trees and rotations, red-black trees, then binary heaps and heap sort.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 13–16 signed off; ST1 syllabus (lectures 1–15) complete.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Insert 10, 20, 30 into a BST. How could you rearrange three nodes to make it balanced?' },
    ],
  },
};
