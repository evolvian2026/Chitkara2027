// Data Structures, week 11: binary trees, representations and traversals. Sessions 39–42.
module.exports = {
  weekTitle: 'Binary trees and traversals',
  outcomes: [
    { icon: 'LuGitBranch', t: 'Use tree vocabulary correctly: root, edge, degree, depth, height, leaf.' },
    { icon: 'LuCalculator', t: 'Apply binary tree properties: maximum nodes at level k and for height h.' },
    { icon: 'LuNetwork', t: 'Recognise full, complete, perfect and skewed trees, and store a tree in linked or array form.' },
    { icon: 'LuRoute', t: 'Trace and code preorder, inorder, postorder and level-order traversals.' },
    { icon: 'LuLayers', t: 'Rewrite traversals iteratively with a stack, and print left and right views with a queue.' },
  ],
  roadmap: [
    { icon: 'LuArrowLeftRight', k: 'Week 10', t: 'Queues and deques', s: 'Circular queue, monotonic deque.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Binary trees', s: 'Terms, types, representations, traversals.' },
    { icon: 'LuSearch', k: 'Week 12', t: 'Binary search trees', s: 'Tree problems, BST insert, search, delete.' },
    { icon: 'LuFlaskConical', k: 'Labs 9–12', t: 'Tree labs', s: 'Build, traverse, level order, views.' },
  ],
  body: [
    // ---------------- Session 39 ----------------
    { type: 'divider', n: 39, icon: 'LuGitBranch', topics: ['Linear and non-linear structures', 'Tree vocabulary', 'Binary tree properties', 'A TreeNode class in Java'] },
    {
      type: 'keyidea', icon: 'LuGitBranch',
      statement: 'Arrays, lists, stacks and queues are linear: each item has one next item. A tree is non-linear: each node can lead to several children, which lets us model hierarchies and reach any of n items in about log n steps.',
      sub: 'Folders on your laptop, a company org chart, the HTML of a web page and a tournament bracket are all trees.',
    },
    {
      type: 'diagram', title: 'Our example tree for the week',
      visual: { kind: 'tree', nodes: ['A', 'B', 'C', 'D', 'E', null, 'F', null, null, 'G', 'H'], hot: [0], soft: [3, 9, 10, 6], caption: 'Root A (filled). Leaves D, G, H and F (tinted). 8 nodes, 7 edges.' },
      side: { head: 'Read it like this', items: ['A is the root: no parent.', 'B and C are children of A.', 'D, G, H and F have no children: leaves.', 'n nodes always have n − 1 edges.'] },
    },
    {
      type: 'table', title: 'Tree vocabulary',
      head: ['Term', 'Meaning', 'In our tree'],
      widths: [0.2, 0.46, 0.34],
      rows: [
        ['Root', 'The only node with no parent', 'A'],
        ['Edge', 'A link from a parent to a child', 'A–B, B–E, E–G …'],
        ['Degree', 'Number of children of a node', 'B: 2, C: 1, D: 0'],
        ['Leaf', 'A node with degree 0', 'D, G, H, F'],
        ['Depth of a node', 'Edges from the root down to it', 'A: 0, E: 2, G: 3'],
        ['Height of the tree', 'Edges on the longest root-to-leaf path', '3 (A → B → E → G)'],
        ['Subtree', 'A node and all its descendants', 'Subtree at E: E, G, H'],
      ],
      note: 'Some books count height in nodes, not edges. This course counts edges, so a single node has height 0.',
    },
    {
      type: 'table', title: 'Binary tree properties',
      head: ['Property', 'Formula', 'Check with h = 3'],
      widths: [0.4, 0.28, 0.32],
      rows: [
        ['Most nodes on level k (root is level 0)', '2ᵏ', 'level 3: 8 nodes'],
        ['Most nodes in a tree of height h', '2ʰ⁺¹ − 1', '15 nodes'],
        ['Fewest nodes in a tree of height h', 'h + 1', '4 nodes (a chain)'],
        ['Least height for n nodes', '⌈log₂(n + 1)⌉ − 1', 'n = 8 → height 3'],
        ['Leaves in a full binary tree', 'internal nodes + 1', '7 internal → 8 leaves'],
      ],
      note: 'A binary tree is one where every node has at most two children, called left and right.',
    },
    {
      type: 'stat', title: 'Why height matters',
      lead: 'A balanced binary tree stays shallow even when it holds a huge number of nodes.',
      stats: [
        { value: '20', label: 'levels (height 19)' },
        { value: '1,048,575', label: 'nodes it can hold' },
        { value: '20 steps', label: 'root to any node' },
      ],
      note: 'The same million items in a linked list could need a million steps. Keeping trees balanced is the topic of week 13.',
    },
    {
      type: 'code', title: 'A TreeNode class, built by hand', lang: 'java', file: 'TreeNode.java',
      code: `class TreeNode {
    char data;
    TreeNode left, right;          // null means "no child"
    TreeNode(char data) { this.data = data; }
}

public class BuildTree {
    public static void main(String[] args) {
        TreeNode a = new TreeNode('A');
        a.left = new TreeNode('B');
        a.right = new TreeNode('C');
        a.left.left = new TreeNode('D');
        a.left.right = new TreeNode('E');
        a.right.right = new TreeNode('F');
        a.left.right.left = new TreeNode('G');
        a.left.right.right = new TreeNode('H');
        Traversals.preorder(a);    // A B D E G H C F
    }
}`,
      points: ['Each node owns two references.', 'The whole tree is reached from the root.', 'Lab 9 builds this exact tree.'],
    },
    {
      type: 'code', title: 'Recursive preorder: node, left, right', lang: 'java', file: 'Traversals.java',
      code: `static void preorder(TreeNode node) {
    if (node == null) return;  // base case: empty subtree
    System.out.print(node.data + " "); // 1. visit the node
    preorder(node.left);       // 2. whole left subtree
    preorder(node.right);      // 3. whole right subtree
}

// call stack while printing G:
// preorder(A) → preorder(B) → preorder(E) → preorder(G)
// depth of the stack = depth of the node + 1`,
      points: ['The null check is the base case.', 'Each node is visited once: O(n).', 'Stack depth is at most height + 1.'],
    },
    { type: 'quiz', questions: [
      { q: 'What is the height of a tree with only a root?', options: ['0', '1', '−1', 'Undefined'], answer: 0, why: 'Height counts edges, and there are none.' },
      { q: 'At most how many nodes fit in a binary tree of height 4?', options: ['16', '31', '15', '32'], answer: 1, why: '2⁴⁺¹ − 1 = 31.' },
    ] },

    // ---------------- Session 40 ----------------
    { type: 'divider', n: 40, icon: 'LuNetwork', topics: ['Full, complete, perfect and skewed', 'Linked representation', 'Array representation and index formulas', 'Building a tree from level-order input'] },
    {
      type: 'table', title: 'Four shapes of binary tree',
      head: ['Type', 'Rule', 'Why it matters'],
      widths: [0.16, 0.48, 0.36],
      rows: [
        ['Full', 'Every node has 0 or 2 children', 'Expression trees and Huffman trees are full'],
        ['Complete', 'Every level full except the last, which fills from the left', 'Fits in an array with no gaps: heaps (week 13)'],
        ['Perfect', 'All internal nodes have 2 children; all leaves on one level', 'Exactly 2ʰ⁺¹ − 1 nodes'],
        ['Skewed', 'Every node has at most one child, all on one side', 'Height n − 1: as slow as a linked list'],
      ],
      note: 'Our example tree is none of these: C has one child, so it is not full, and it has gaps, so it is not complete.',
    },
    {
      type: 'diagram', title: 'Complete versus skewed',
      visual: { kind: 'split', titles: ['Complete: 6 nodes, height 2', 'Right-skewed: 4 nodes, height 3'], items: [
        { kind: 'tree', nodes: [1, 2, 3, 4, 5, 6], hot: [3, 4, 5] },
        { kind: 'tree', nodes: [1, null, 2, null, null, null, 3, null, null, null, null, null, null, null, 4], hot: [0, 2, 6, 14] },
      ] },
      caption: 'The complete tree fills its last level left to right. The skewed tree is really a linked list with extra null pointers.',
    },
    {
      type: 'compare', title: 'Linked or array representation?', vs: true,
      cols: [
        { head: 'Linked: TreeNode(left, data, right)', icon: 'LuLink', tone: 'good', items: ['Any shape, no wasted slots', 'Easy to insert and delete subtrees', 'Two references per node of overhead', 'The usual choice for general trees'] },
        { head: 'Array: index formulas', icon: 'LuTable2', tone: 'sky', items: ['No pointers; parent and child by arithmetic', 'Perfect for complete trees and heaps', 'Skewed trees waste most slots', 'Cache friendly: one block of memory'] },
      ],
      verdict: 'Use linked nodes for general binary trees and BSTs; use an array when the tree is guaranteed complete.',
    },
    {
      type: 'diagram', title: 'Our tree stored in an array',
      visual: { kind: 'array', rows: [
        { label: 'tree', values: ['A', 'B', 'C', 'D', 'E', '–', 'F', '–', '–', 'G', 'H'], hot: [1], window: [3, 4], pointers: [{ i: 1, t: 'i' }, { i: 3, t: '2i+1' }, { i: 4, t: '2i+2' }] },
      ], caption: 'For B at index 1: left child at 2·1 + 1 = 3 (D), right child at 2·1 + 2 = 4 (E), parent at (1 − 1) / 2 = 0 (A).' },
      side: { head: 'Index formulas (0-based)', items: ['left(i) = 2i + 1', 'right(i) = 2i + 2', 'parent(i) = (i − 1) / 2', '“–” marks a missing node.'] },
    },
    {
      type: 'code', title: 'Build a tree from level-order input', lang: 'java', file: 'TreeBuilder.java',
      code: `// input: "A B C D E null F null null G H"
static TreeNode build(String[] vals) {
    if (vals.length == 0 || vals[0].equals("null")) return null;
    TreeNode root = new TreeNode(vals[0].charAt(0));
    Queue<TreeNode> q = new LinkedList<>();
    q.add(root);
    int i = 1;
    while (!q.isEmpty() && i < vals.length) {
        TreeNode cur = q.remove();
        if (!vals[i].equals("null")) {          // left child
            cur.left = new TreeNode(vals[i].charAt(0));
            q.add(cur.left);
        }
        i++;
        if (i < vals.length && !vals[i].equals("null")) {
            cur.right = new TreeNode(vals[i].charAt(0));
            q.add(cur.right);
        }
        i++;
    }
    return root;
}`,
      codeW: 8.4,
      points: ['The queue holds nodes waiting for children.', 'Two input values per parent: left, right.', 'This is how LeetCode reads tree tests.'],
    },
    {
      type: 'code', title: 'Recursive inorder and postorder', lang: 'java', file: 'Traversals.java',
      code: `static void inorder(TreeNode node) {     // left, node, right
    if (node == null) return;
    inorder(node.left);
    System.out.print(node.data + " ");
    inorder(node.right);
}

static void postorder(TreeNode node) {   // left, right, node
    if (node == null) return;
    postorder(node.left);
    postorder(node.right);
    System.out.print(node.data + " ");
}

// inorder:   D B G E H A C F
// postorder: D G H E B F C A`,
      points: ['Only the position of the print moves.', 'Postorder visits the root last.', 'Lab 10 prints all three orders.'],
    },
    {
      type: 'mistakes', title: 'Representation mistakes',
      items: [
        { bad: 'Using 1-based formulas (2i, 2i + 1) on a 0-based array.', fix: 'Pick one convention. With index 0 as the root: 2i + 1 and 2i + 2.' },
        { bad: 'Calling a tree complete because every level has nodes.', fix: 'Complete means no gaps when read level by level, left to right.' },
        { bad: 'Storing a skewed tree in an array.', fix: 'A right-skewed tree of n nodes needs 2ⁿ − 1 slots. Use linked nodes.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'In a 0-based array tree, where is the right child of index 4?', options: ['8', '9', '10', '5'], answer: 2, why: '2 · 4 + 2 = 10.' },
      { q: 'Which tree type always fits in an array with no gaps?', options: ['Full', 'Skewed', 'Complete', 'Any binary tree'], answer: 2, why: 'Its levels fill from the left with no holes.' },
    ] },

    // ---------------- Session 41 ----------------
    { type: 'divider', n: 41, icon: 'LuRoute', topics: ['Preorder, inorder and postorder', 'What each order is for', 'Tracing on paper', 'Level-order with a queue'] },
    {
      type: 'keyidea', icon: 'LuRoute',
      statement: 'A depth-first traversal goes all the way down one branch before backing up. The three orders differ only in when the node itself is visited: before its subtrees (pre), between them (in) or after them (post).',
      sub: 'A memory trick: the prefix tells you where the N goes. Pre = N L R, in = L N R, post = L R N.',
    },
    {
      type: 'diagram', title: 'Preorder, step by step',
      visual: { kind: 'tree', nodes: ['A', 'B', 'C', 'D', 'E', null, 'F', null, null, 'G', 'H'], hot: [0, 1, 3, 4], soft: [9, 10, 2, 6], labels: ['1', '2', '7', '3', '4', , '8', , , '5', '6'] },
      side: { head: 'Visit order', items: ['Numbers show when each node prints.', 'A, then all of B’s subtree, then C’s.', 'Result: A B D E G H C F.', 'Highlighted: the first four visits.'] },
    },
    {
      type: 'table', title: 'The four traversals of our tree',
      head: ['Traversal', 'Rule', 'Result'],
      widths: [0.2, 0.3, 0.5],
      rows: [
        ['Preorder', 'Node, left, right', 'A B D E G H C F'],
        ['Inorder', 'Left, node, right', 'D B G E H A C F'],
        ['Postorder', 'Left, right, node', 'D G H E B F C A'],
        ['Level order', 'Level by level, left to right', 'A | B C | D E F | G H'],
      ],
      note: 'Check: the root is first in preorder and last in postorder. In inorder, everything left of A is in A’s left subtree.',
    },
    {
      type: 'table', title: 'Which order for which job?',
      head: ['Job', 'Order', 'Why'],
      widths: [0.34, 0.18, 0.48],
      rows: [
        ['Copy or serialise a tree', 'Preorder', 'The parent is created before its children need it'],
        ['Sorted output of a BST', 'Inorder', 'Left subtree (smaller) → node → right (larger)'],
        ['Delete a tree, or compute sizes', 'Postorder', 'Children are finished before the parent uses them'],
        ['Print floor by floor; shortest depth', 'Level order', 'Visits by distance from the root'],
      ],
    },
    {
      type: 'diagram', title: 'Expression trees: the link to stacks',
      visual: { kind: 'tree', nodes: ['*', '+', '−', '3', '4', '5', '2'], hot: [0], soft: [1, 2] },
      side: { head: '(3 + 4) * (5 − 2)', items: ['Preorder: * + 3 4 − 5 2 (prefix).', 'Inorder: 3 + 4 * 5 − 2 (needs brackets).', 'Postorder: 3 4 + 5 2 − * (postfix).', 'Evaluate postfix with a stack: 21.'] },
    },
    {
      type: 'table', title: 'Tracing inorder on paper',
      head: ['Step', 'Call', 'Action', 'Printed so far'],
      widths: [0.1, 0.24, 0.36, 0.3],
      rows: [
        ['1', 'inorder(A)', 'go left to B', ''],
        ['2', 'inorder(B)', 'go left to D', ''],
        ['3', 'inorder(D)', 'left is null; print D; right null', 'D'],
        ['4', 'back in B', 'print B; go right to E', 'D B'],
        ['5', 'inorder(E)', 'go left to G; print G; print E', 'D B G E'],
        ['6', 'inorder(E)', 'go right to H; print H', 'D B G E H'],
        ['7', 'back in A', 'print A; go right to C …', 'D B G E H A'],
      ],
      note: 'On paper, draw the tree and walk around it. Print a node when you pass under it for inorder.',
    },
    {
      type: 'code', title: 'Level order, printed line by line', lang: 'java', file: 'LevelOrder.java',
      code: `static void levelOrder(TreeNode root) {
    if (root == null) return;
    Queue<TreeNode> q = new ArrayDeque<>();
    q.add(root);
    while (!q.isEmpty()) {
        int size = q.size();             // nodes on this level
        for (int k = 0; k < size; k++) {
            TreeNode cur = q.remove();
            System.out.print(cur.data + " ");
            if (cur.left != null) q.add(cur.left);
            if (cur.right != null) q.add(cur.right);
        }
        System.out.println();            // end of the level
    }
}
// A
// B C
// D E F
// G H`,
      points: ['The queue gives FIFO: level by level.', 'size freezes the count for one level.', 'Lab 11 task.'],
    },
    {
      type: 'mistakes', title: 'Traversal mistakes',
      items: [
        { bad: 'Forgetting the null check, then calling node.left on null.', fix: 'Start every recursive traversal with if (node == null) return;' },
        { bad: 'Using a stack for level order.', fix: 'Level order needs FIFO. A stack gives a depth-first order.' },
        { bad: 'Reading q.size() inside the loop condition.', fix: 'Store it first: the queue grows as children are added.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which traversal of a BST prints the keys in sorted order?', options: ['Preorder', 'Inorder', 'Postorder', 'Level order'], answer: 1, why: 'Left (smaller), node, right (larger).' },
      { q: 'Postorder of the tree * + 3 4 − 5 2 (root *) gives…', options: ['* + 3 4 − 5 2', '3 + 4 * 5 − 2', '3 4 + 5 2 − *', '+ * − 3 4 5 2'], answer: 2, why: 'Left subtree, right subtree, then the root: postfix.' },
    ] },

    // ---------------- Session 42 ----------------
    { type: 'divider', n: 42, icon: 'LuLayers', topics: ['Recursion uses a hidden stack', 'Iterative preorder', 'Iterative inorder', 'Left and right views'] },
    {
      type: 'keyidea', icon: 'LuLayers',
      statement: 'Recursion is not magic: each call waits on the call stack. Replace that hidden stack with your own Deque and the same traversal runs iteratively, with no risk of StackOverflowError on a very deep tree.',
      sub: 'Both versions are O(n) time and O(h) extra space, where h is the height.',
    },
    {
      type: 'code', title: 'Iterative preorder', lang: 'java', file: 'Iterative.java',
      code: `static List<Character> preorder(TreeNode root) {
    List<Character> out = new ArrayList<>();
    if (root == null) return out;
    Deque<TreeNode> stack = new ArrayDeque<>();
    stack.push(root);
    while (!stack.isEmpty()) {
        TreeNode cur = stack.pop();
        out.add(cur.data);  // visit
        if (cur.right != null) stack.push(cur.right);
        if (cur.left != null) stack.push(cur.left); // left on top
    }
    return out;
}
// [A, B, D, E, G, H, C, F]`,
      points: ['Push right first so left pops first.', 'ArrayDeque, not the old Stack class.', 'Same order as the recursive version.'],
    },
    {
      type: 'code', title: 'Iterative inorder', lang: 'java', file: 'Iterative.java',
      code: `static List<Character> inorder(TreeNode root) {
    List<Character> out = new ArrayList<>();
    Deque<TreeNode> stack = new ArrayDeque<>();
    TreeNode cur = root;
    while (cur != null || !stack.isEmpty()) {
        while (cur != null) {  // slide down to the left
            stack.push(cur);
            cur = cur.left;
        }
        cur = stack.pop();     // leftmost unvisited node
        out.add(cur.data);
        cur = cur.right;       // then its right subtree
    }
    return out;
}
// [D, B, G, E, H, A, C, F]`,
      points: ['Go left as far as possible, pushing.', 'Pop, visit, then turn right.', 'Loop ends when both are empty.'],
    },
    {
      type: 'table', title: 'Iterative inorder, traced',
      head: ['Step', 'Stack (top on right)', 'cur', 'Output'],
      widths: [0.12, 0.34, 0.18, 0.36],
      rows: [
        ['slide', 'A B D', 'null', ''],
        ['pop D', 'A B', 'D → right null', 'D'],
        ['pop B', 'A', 'B → right E', 'D B'],
        ['slide', 'A E G', 'null', 'D B'],
        ['pop G, E', 'A', 'E → right H', 'D B G E'],
        ['push, pop H', 'A', 'H → right null', 'D B G E H'],
        ['pop A', '', 'A → right C', 'D B G E H A'],
      ],
      note: 'The stack holds the path of ancestors still waiting to be printed.',
    },
    {
      type: 'diagram', title: 'Left view and right view',
      visual: { kind: 'tree', nodes: ['A', 'B', 'C', 'D', 'E', null, 'F', null, null, 'G', 'H'], hot: [0, 1, 3, 9], soft: [2, 6, 10] },
      side: { head: 'What you would see', items: ['Left view: first node per level.', 'A, B, D, G (filled).', 'Right view: last node per level.', 'A, C, F, H (A, then tinted).'] },
    },
    {
      type: 'code', title: 'Left and right views with a queue', lang: 'java', file: 'Views.java',
      code: `static List<Character> view(TreeNode root, boolean left) {
    List<Character> out = new ArrayList<>();
    if (root == null) return out;
    Queue<TreeNode> q = new ArrayDeque<>();
    q.add(root);
    while (!q.isEmpty()) {
        int size = q.size();
        for (int k = 0; k < size; k++) {
            TreeNode cur = q.remove();
            boolean first = k == 0, last = k == size - 1;
            if (left ? first : last) out.add(cur.data);
            if (cur.left != null) q.add(cur.left);
            if (cur.right != null) q.add(cur.right);
        }
    }
    return out;
}
// view(root, true)  -> [A, B, D, G]
// view(root, false) -> [A, C, F, H]`,
      points: ['Level order plus one test per level.', 'Lab 12 task.', 'LeetCode 199 is the right view.'],
    },
    {
      type: 'compare', title: 'Recursive or iterative?', vs: true,
      cols: [
        { head: 'Recursive', icon: 'LuRepeat', tone: 'good', items: ['Short and close to the definition', 'Easy to read and to prove correct', 'Uses the call stack, often limited to ~10,000 frames', 'A skewed tree of 100,000 nodes overflows'] },
        { head: 'Iterative', icon: 'LuLayers', tone: 'sky', items: ['Explicit Deque on the heap', 'Safe for very deep trees', 'Longer; easier to get wrong', 'Needed for level order anyway'] },
      ],
      verdict: 'Write the recursive version first. Switch to iterative when the tree can be very deep or an interviewer asks.',
    },
    { type: 'quiz', questions: [
      { q: 'In iterative preorder, why push the right child before the left?', options: ['It is faster', 'So the left child is popped and visited first', 'To save memory', 'It does not matter'], answer: 1, why: 'A stack is LIFO: the last pushed is processed first.' },
      { q: 'What is the extra space of a traversal on a tree of height h?', options: ['O(1)', 'O(h)', 'O(n²)', 'O(log n) always'], answer: 1, why: 'The stack holds at most one path from the root.' },
    ] },
    {
      type: 'table', title: 'Labs 9–12: what the marker checks',
      head: ['Lab', 'Task', 'Evidence'],
      widths: [0.12, 0.48, 0.4],
      rows: [
        ['9', 'TreeNode class; build the example tree; recursive preorder', 'Prints A B D E G H C F'],
        ['10', 'Inorder and postorder; build from level-order input', 'Three orders match the table'],
        ['11', 'Level order printed line by line with Queue', 'Four lines: A / B C / D E F / G H'],
        ['12', 'Left and right views', 'Both views on two test trees'],
      ],
    },
    {
      type: 'lab', title: 'Labs 9–12: building and traversing trees', ref: 'M2 · Labs 9–12', time: '4 × 1 hour',
      goal: 'Build binary trees by hand and from level-order input, then print every traversal recursively and iteratively, plus the left and right views.',
      steps: [
        'Lab 9: TreeNode, the example tree, recursive preorder.',
        'Lab 10: inorder, postorder, build from level-order input.',
        'Lab 11: level order line by line with java.util.Queue.',
        'Lab 12: left and right views; test on a skewed tree too.',
      ],
      deliver: 'Java files pushed to GitHub with sample runs as comments; trainer sign-off for each lab.',
      visual: { kind: 'terminal', title: 'java TreeLab', lines: ['pre : A B D E G H C F', 'in  : D B G E H A C F', 'post: D G H E B F C A', 'left : [A, B, D, G]', 'right: [A, C, F, H]'] },
    },
  ],
  recap: [
    'A tree is non-linear: n nodes, n − 1 edges, one root, and leaves with no children.',
    'Height h allows at most 2ʰ⁺¹ − 1 nodes; level k holds at most 2ᵏ.',
    'Complete trees fit an array with 2i + 1 and 2i + 2; general trees use linked nodes.',
    'Pre, in and post differ only in when the node is visited; level order uses a queue.',
    'Iterative traversals swap the call stack for an explicit Deque: O(n) time, O(h) space.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Draw the tree for level-order input 1 2 3 null 4 5 and list all four traversals.', 'Find the array index of every node in that tree.'] },
    { level: 'Core', items: ['Binary Tree Level Order Traversal (LeetCode 102).', 'Binary Tree Right Side View (LeetCode 199).'] },
    { level: 'Stretch', items: ['Iterative postorder with one stack.', 'Rebuild a tree from its preorder and inorder (LeetCode 105).'] },
  ],
  next: {
    cards: [
      { icon: 'LuSearch', k: 'Next week', t: 'Tree problems (height, diameter, mirror), then binary search trees: search, insert, delete and queries.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 9–12 signed off; ST1 syllabus finishes next week.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'If every left child were smaller than its parent, how would you search for a key?' },
    ],
  },
};
