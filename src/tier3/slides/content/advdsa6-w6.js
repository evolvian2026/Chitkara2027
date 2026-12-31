// Advanced Data Structures, week 6: Tries and segment trees. Sessions 11–12.
module.exports = {
  weekTitle: 'Tries and segment trees',
  outcomes: [
    { icon: 'LuNetwork', t: 'Build a trie with array or map children, and insert, search and prefix-match in O(length of the word).' },
    { icon: 'LuTextCursorInput', t: 'Return autocomplete suggestions and solve word search on a grid with a trie.' },
    { icon: 'LuBinary', t: 'Find the maximum XOR of two numbers with a binary trie.' },
    { icon: 'LuChartColumn', t: 'Build a segment tree and answer range sum and range minimum queries in O(log n).' },
    { icon: 'LuPencil', t: 'Apply point updates to a segment tree, and compare it with prefix sums.' },
  ],
  roadmap: [
    { icon: 'LuTrees', k: 'Week 5', t: 'B-trees and heaps', s: 'Multiway trees, heap operations, top-k and median.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Tries and segment trees', s: 'Prefix trees, autocomplete, max XOR, range queries.' },
    { icon: 'LuLayers', k: 'Week 7', t: 'Fenwick trees and binary lifting', s: 'Lazy propagation, BIT, LCA; ST1.' },
    { icon: 'LuClipboardCheck', k: 'ST1', t: 'In week 7', s: 'Covers everything up to segment tree I.' },
  ],
  body: [
    // ---------------- Session 11 ----------------
    { type: 'divider', n: 11, icon: 'LuNetwork', topics: ['A tree of prefixes', 'Insert, search and startsWith', 'Autocomplete and word search', 'Max XOR with a binary trie'] },
    {
      type: 'keyidea', icon: 'LuNetwork',
      statement: 'A trie stores words letter by letter along paths from the root. Words that share a prefix share a path, so every prefix question costs O(length of the prefix), however many words are stored.',
      sub: 'A hash set answers “is this word present?” just as fast, but cannot answer “which words start with ca?” without scanning everything.',
    },
    {
      type: 'diagram', title: 'cat, car, care, do and dog in one trie',
      visual: { kind: 'boxes', nodes: [
        { id: 'r', x: 42, y: 0, w: 16, h: 14, t: 'root', tone: 'acc' },
        { id: 'c', x: 20, y: 22, w: 12, h: 14, t: 'c' },
        { id: 'd', x: 68, y: 22, w: 12, h: 14, t: 'd' },
        { id: 'a', x: 20, y: 43, w: 12, h: 14, t: 'a' },
        { id: 'o', x: 68, y: 43, w: 12, h: 14, t: 'o', s: 'end', tone: 'good' },
        { id: 't', x: 2, y: 64, w: 12, h: 14, t: 't', s: 'end', tone: 'good' },
        { id: 'rr', x: 36, y: 64, w: 12, h: 14, t: 'r', s: 'end', tone: 'good' },
        { id: 'g', x: 68, y: 64, w: 12, h: 14, t: 'g', s: 'end', tone: 'good' },
        { id: 'e', x: 36, y: 86, w: 12, h: 14, t: 'e', s: 'end', tone: 'good' },
      ], edges: [{ a: 'r', b: 'c' }, { a: 'r', b: 'd' }, { a: 'c', b: 'a' }, { a: 'd', b: 'o' }, { a: 'a', b: 't' }, { a: 'a', b: 'rr' }, { a: 'o', b: 'g' }, { a: 'rr', b: 'e' }] },
      side: { head: 'How to read it', items: ['Each edge is one letter.', 'Green nodes end a word: “do” and “dog” both exist.', '“ca” is a prefix of three words, so one path serves all three.', 'Eight nodes hold all fifteen letters of the five words.'] },
    },
    {
      type: 'compare', title: 'Children as an array or a map?', vs: true,
      cols: [
        { head: 'array<Node*, 26>', icon: 'LuLayoutGrid', tone: 'sky', items: ['O(1) child lookup by c − \'a\'', 'Children come out in sorted order for free', '26 pointers per node, mostly null', 'Best for lowercase-only problems'] },
        { head: 'unordered_map<char, Node*>', icon: 'LuMap', tone: 'good', items: ['Stores only the children that exist', 'Any alphabet: Unicode, digits, URLs', 'Hashing makes each step slower', 'Use std::map if you need sorted output'] },
      ],
      verdict: 'LeetCode-style lowercase input: use the array. Real text or large alphabets: use a map.',
    },
    {
      type: 'code', title: 'A trie in C++ (LeetCode 208)', lang: 'cpp', file: 'trie.cpp',
      code: `struct Node { Node* next[26] = {}; bool end = false; };
class Trie {
    Node* root = new Node();
public:
    Node* walk(const string& s) const {   // nullptr: no path
        Node* cur = root;
        for (char ch : s)
            if (!(cur = cur->next[ch - 'a'])) return nullptr;
        return cur;
    }
    void insert(const string& w) {
        Node* cur = root;
        for (char ch : w) {
            Node*& k = cur->next[ch - 'a'];
            cur = k ? k : (k = new Node());   // create if missing
        }
        cur->end = true;
    }
    bool search(const string& w) const
        { Node* n = walk(w); return n && n->end; }
    bool startsWith(const string& p) const { return walk(p); }
};`,
      codeW: 8.4,
      points: ['One shared walk() serves search, startsWith and autocomplete.', 'search needs the end flag; startsWith does not.', 'Each operation is O(L) for a word of length L.'],
    },
    {
      type: 'code', title: 'Autocomplete: the first k words under a prefix', lang: 'cpp', file: 'autocomplete.cpp',
      code: `// collect words in sorted order with DFS
void collect(Node* n, string& path, vector<string>& out, int k) {
    if ((int)out.size() == k) return;
    if (n->end) out.push_back(path);
    for (int i = 0; i < 26; i++) {
        if (!n->next[i]) continue;
        path.push_back('a' + i);
        collect(n->next[i], path, out, k);
        path.pop_back();                  // backtrack
    }
}

vector<string> suggest(Trie& t, string prefix, int k = 3) {
    vector<string> out;
    Node* n = t.walk(prefix);
    if (n) collect(n, prefix, out, k);
    return out;
}
// prefix "car" -> car, card, care`,
      codeW: 8.4,
      points: ['Walk to the prefix node, then DFS below it.', 'Children in index order give alphabetical results.', 'LeetCode 1268 asks for this after every typed letter.'],
    },
    {
      type: 'steps', title: 'Word search II: many words, one grid (LeetCode 212)',
      steps: [
        { head: 'Build', text: 'Insert every word into a trie; store the full word at its end node.' },
        { head: 'Start', text: 'Run DFS from every cell, following the trie child for that letter.' },
        { head: 'Prune', text: 'Stop as soon as no trie child matches: no word has this prefix.' },
        { head: 'Collect', text: 'At an end node, record the word and clear it so it is found once.' },
      ],
    },
    {
      type: 'diagram', title: 'Max XOR: go for the opposite bit',
      visual: { kind: 'array', rows: [
        { label: 'x = 25', values: [1, 1, 0, 0, 1], hot: [], indices: false },
        { label: 'want', values: [0, 0, 1, 1, 0], hot: [0, 1, 2, 3, 4], indices: false },
        { label: 'best = 5', values: [0, 0, 1, 0, 1], hot: [0, 1, 2], indices: false },
        { label: 'XOR = 28', values: [1, 1, 1, 0, 0], hot: [0, 1, 2], indices: false },
      ], caption: 'Numbers {3, 10, 5, 25, 2, 8} in a binary trie, highest bit first. At each bit, take the opposite child if it exists.' },
      side: { head: 'Why it works', items: ['A 1 in a higher bit beats every lower bit combined.', 'So decide greedily from the top bit down.', 'Each query is O(bits), 32 for an int.', 'Answer for the whole set: 5 XOR 25 = 28 (LeetCode 421).'] },
    },
    {
      type: 'code', title: 'Maximum XOR of two numbers', lang: 'cpp', file: 'maxxor.cpp',
      code: `struct BNode { BNode* kid[2] = {}; };
int findMaximumXOR(vector<int>& nums) {
    BNode* root = new BNode();
    for (int x : nums) {                   // 1. insert every number
        BNode* cur = root;
        for (int b = 30; b >= 0; b--) {
            BNode*& k = cur->kid[(x >> b) & 1];
            cur = k ? k : (k = new BNode());
        }
    }
    int best = 0;
    for (int x : nums) {                   // 2. best partner for x
        BNode* cur = root; int val = 0;
        for (int b = 30; b >= 0; b--) {
            int w = !((x >> b) & 1);       // the opposite bit
            if (cur->kid[w]) val |= 1 << b; else w = !w;
            cur = cur->kid[w];
        }
        best = max(best, val);
    }
    return best;
}`,
      codeW: 8.4,
      points: ['Insert everything first, so every query finds a full path.', 'O(n × 31) time instead of O(n²).', 'Bit 30 is enough for non-negative 32-bit ints.'],
    },
    {
      type: 'table', title: 'Trie, hash set or sorted array?',
      head: ['Question', 'Trie', 'Hash set', 'Sorted array'],
      widths: [0.31, 0.23, 0.23, 0.23],
      rows: [
        ['Is word w present?', 'O(L)', 'O(L) average', 'O(L log n)'],
        ['Any word starting with p?', 'O(L)', 'O(n · L) scan', 'O(L log n)'],
        ['All words with prefix p', 'O(L + output)', 'O(n · L)', 'O(L log n + output)'],
        ['Memory', 'High: a node per letter', 'Medium', 'Low'],
        ['Insert a word', 'O(L)', 'O(L) average', 'O(n) shift'],
      ],
      note: 'Tries pay in memory for fast prefix work. Compressed tries (radix trees) merge single-child chains to save space.',
    },
    { type: 'quiz', questions: [
      { q: 'You insert “car” and “card”. What does search(“ca”) return?', options: ['true', 'false', 'It crashes', 'Depends on order'], answer: 1, why: 'The path exists, but the node for “a” is not marked as the end of a word.' },
      { q: 'In max XOR, x has bit 1 at the current level. Which child do you try first?', options: ['The 1 child', 'The 0 child', 'Both', 'Neither'], answer: 1, why: '1 XOR 0 gives 1 in this bit, the largest possible gain.' },
    ] },

    // ---------------- Session 12 ----------------
    { type: 'divider', n: 12, icon: 'LuChartColumn', topics: ['Why prefix sums are not enough', 'Building a segment tree', 'Range query and point update', 'Lab 6: trie autocomplete'] },
    {
      type: 'stat', title: 'Prefix sums break when values change',
      lead: 'An array of 100,000 values, with 100,000 operations mixing range sums and updates:',
      stats: [
        { value: 'O(1)', label: 'Prefix-sum range query' },
        { value: 'O(n)', label: 'Prefix-sum update: rebuild everything after i' },
        { value: '10¹⁰', label: 'Steps in the worst case with prefix sums' },
        { value: '≈ 3.4M', label: 'Steps with a segment tree: O(log n) for both' },
      ],
      note: 'A segment tree gives up O(1) queries to make updates cheap as well.',
    },
    {
      type: 'diagram', title: 'A segment tree over [5, 8, 6, 3, 2, 7, 2, 6]',
      visual: { kind: 'tree', nodes: [39, 22, 17, 13, 9, 9, 8, 5, 8, 6, 3, 2, 7, 2, 6], hot: [0, 1], soft: [7, 8, 9, 10, 11, 12, 13, 14] },
      side: { head: 'Structure', items: ['Leaves hold the array values.', 'Each parent holds the sum of its two children.', 'Root: the sum of the whole range [0, 7] = 39.', 'Sum of [0, 3] = 22: one node, no adding needed.'] },
    },
    {
      type: 'code', title: 'Build and query: range sum', lang: 'cpp', file: 'segtree.cpp',
      code: `struct SegTree {
    int n; vector<long long> t;
    SegTree(const vector<int>& a) : n(a.size()), t(4 * n) {
        build(a, 1, 0, n - 1);
    }
    void build(const vector<int>& a, int v, int l, int r) {
        if (l == r) { t[v] = a[l]; return; }
        int m = (l + r) / 2;
        build(a, 2 * v, l, m);
        build(a, 2 * v + 1, m + 1, r);
        t[v] = t[2 * v] + t[2 * v + 1];
    }
    long long query(int v, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;          // no overlap
        if (ql <= l && r <= qr) return t[v];     // fully inside
        int m = (l + r) / 2;                     // partial: split
        return query(2 * v, l, m, ql, qr)
             + query(2 * v + 1, m + 1, r, ql, qr);
    }
};`,
      codeW: 8.4,
      points: ['Node v has children 2v and 2v + 1, like a heap.', '4n slots are always enough for the array.', 'Three cases: no overlap, full overlap, partial overlap.'],
    },
    {
      type: 'diagram', title: 'Query sum(2, 6) touches few nodes',
      visual: { kind: 'tree', nodes: ['0–7', '0–3', '4–7', '0–1', '2–3', '4–5', '6–7', 0, 1, 2, 3, 4, 5, 6, 7], hot: [4, 5, 13], soft: [0, 1, 2, 6] },
      side: { head: 'Fully inside: use as is', items: ['[2–3] = 9, [4–5] = 9, [6] = 2.', 'Total = 20, from three nodes.', 'Grey nodes were split; the rest were never visited.', 'At most about 4 nodes per level: O(log n).'] },
    },
    {
      type: 'code', title: 'Point update and range minimum', lang: 'cpp', file: 'segtree.cpp',
      code: `// set a[pos] = val, then fix every ancestor
void update(int v, int l, int r, int pos, int val) {
    if (l == r) { t[v] = val; return; }
    int m = (l + r) / 2;
    if (pos <= m) update(2 * v, l, m, pos, val);
    else          update(2 * v + 1, m + 1, r, pos, val);
    t[v] = t[2 * v] + t[2 * v + 1];       // recompute going up
}

// range minimum: change the merge and the neutral value
long long qmin(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return LLONG_MAX;   // neutral for min
    if (ql <= l && r <= qr) return mn[v];
    int m = (l + r) / 2;
    return min(qmin(2 * v, l, m, ql, qr),
               qmin(2 * v + 1, m + 1, r, ql, qr));
}`,
      codeW: 8.4,
      points: ['An update walks one root-to-leaf path: O(log n).', 'Any associative merge works: sum, min, max, gcd.', 'The neutral value must not change the answer: 0 for sum, +∞ for min.'],
    },
    {
      type: 'table', title: 'Segment tree costs and choices',
      head: ['Operation', 'Segment tree', 'Prefix sums', 'Plain array'],
      widths: [0.28, 0.24, 0.24, 0.24],
      rows: [
        ['Build', 'O(n)', 'O(n)', '–'],
        ['Range sum or min', 'O(log n)', 'O(1) sum only', 'O(n)'],
        ['Point update', 'O(log n)', 'O(n)', 'O(1)'],
        ['Range update', 'O(log n) with lazy (week 7)', 'O(n)', 'O(n)'],
        ['Memory', '4n', 'n', 'n'],
      ],
      note: 'Static array with only queries: prefix sums. Updates mixed with queries: segment tree or Fenwick tree.',
    },
    {
      type: 'mistakes', title: 'Trie and segment tree mistakes',
      items: [
        { bad: 'Treating “path exists” as “word exists” in a trie.', fix: 'Check the end flag; only startsWith ignores it.' },
        { bad: 'Allocating 2n slots for a recursive segment tree.', fix: 'Use 4n; 2n is only enough for the iterative bottom-up version.' },
        { bad: 'Returning 0 for no overlap in a range-minimum tree.', fix: 'Return the neutral value of the merge: LLONG_MAX for min.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A segment tree over 8 values: how many nodes does a point update change?', options: ['1', '4: one per level', '8', '15'], answer: 1, why: 'The leaf and each ancestor up to the root: log₂ 8 + 1 = 4.' },
      { q: 'Which merge cannot be used directly in a segment tree?', options: ['min', 'gcd', 'median', 'sum'], answer: 2, why: 'The median of two halves cannot be computed from their medians alone.' },
    ] },
    {
      type: 'lab', title: 'Lab 6: trie autocomplete', ref: 'Lab 6 · T16–T18', time: '2 hours',
      goal: 'Implement a trie, then build a search-suggestions system and test it on large inputs.',
      steps: [
        'LeetCode 208: Trie with insert, search and startsWith; add your own tests with shared prefixes.',
        'LeetCode 1268: three suggestions after each typed letter, in lexicographic order.',
        'LeetCode 421: maximum XOR with a binary trie; compare its time with the O(n²) version.',
        'Build a segment tree for range sums with point updates; check it against brute force on random data.',
      ],
      deliver: 'Accepted submissions for 208, 1268 and 421, plus the segment tree with a random-test log.',
      visual: { kind: 'chart', type: 'bar', title: 'Max XOR on 20,000 numbers (ms)', legend: false, data: [
        { name: 'Time', labels: ['Brute force', 'Binary trie'], values: [1450, 9] },
      ] },
    },
  ],
  recap: [
    'A trie shares common prefixes; insert, search and startsWith all cost O(length).',
    'Autocomplete: walk to the prefix node, then DFS in child order for sorted suggestions.',
    'Word search II prunes the grid DFS as soon as no word has the current prefix.',
    'A binary trie finds maximum XOR greedily from the highest bit, O(bits) per number.',
    'A segment tree answers range queries and point updates in O(log n) with any associative merge.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Longest common prefix of a list of words with a trie (LeetCode 14).', 'Range sum query, mutable (LeetCode 307) with a segment tree.'] },
    { level: 'Core', items: ['Design add and search words with "." wildcards (LeetCode 211).', 'Word search II on a grid (LeetCode 212).'] },
    { level: 'Stretch', items: ['Maximum XOR with an element from an array, offline (LeetCode 1707).', 'Count of smaller numbers after self with a segment tree (LeetCode 315).'] },
  ],
  next: {
    cards: [
      { icon: 'LuLayers', k: 'Next week', t: 'Fenwick trees, binary lifting for LCA, and segment trees with lazy propagation for range updates.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 6 signed off. ST1 is in week 7 and covers everything up to today.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'How would you add 5 to every value in [2, 6] without updating each leaf?' },
    ],
  },
};
