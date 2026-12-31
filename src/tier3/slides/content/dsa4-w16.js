// Data Structures, week 16: open addressing and rehashing, java.util.HashMap and HashSet, Module 2 review and capstone viva. Sessions 58–60.
const B = (id, x, y, w, h, t, tone) => ({ id, x, y, w, h, t, tone: tone || 'soft' });
const E = '·';

module.exports = {
  weekTitle: 'Open addressing, HashMap and Module 2 review',
  outcomes: [
    { icon: 'LuHash', t: 'Insert, search and delete in an open-addressing table with linear probing and tombstones.' },
    { icon: 'LuShuffle', t: 'Compare linear probing, quadratic probing and double hashing, and explain clustering.' },
    { icon: 'LuMaximize2', t: 'Rehash a table when its load factor grows, for both chaining and open addressing.' },
    { icon: 'LuBoxes', t: 'Explain how java.util.HashMap works and use it for counting, two-sum and grouping.' },
    { icon: 'LuListChecks', t: 'Choose the right Module 2 structure for a problem and defend the choice in the capstone viva.' },
  ],
  roadmap: [
    { icon: 'LuGitBranch', k: 'Week 15', t: 'DFS, MST, Dijkstra, hashing', s: 'Traversals, spanning trees, chaining.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Hash maps and review', s: 'Open addressing, HashMap, Module 2.' },
    { icon: 'LuFlaskConical', k: 'Labs 28–30', t: 'Hashing labs', s: 'Probing, rehashing, HashMap patterns.' },
    { icon: 'LuGraduationCap', k: 'Evaluation', t: 'Capstone viva and ST2', s: 'Module 2 capstone; lectures 16–30.' },
  ],
  body: [
    // ---------------- Session 58 ----------------
    { type: 'divider', n: 58, icon: 'LuHash', topics: ['Open addressing', 'Linear probing and clustering', 'Quadratic probing and double hashing', 'Deletion with tombstones', 'Rehashing'] },
    {
      type: 'keyidea', icon: 'LuHash',
      statement: 'Open addressing stores every entry directly in the array, with no linked lists. When a key’s home slot is taken, the table probes other slots in a fixed order until it finds an empty one. Search follows the same probe order and stops at the key or at an empty slot.',
      sub: 'Answer to last week’s question: with no linked lists, a colliding key goes into another slot of the same array, found by probing.',
    },
    {
      type: 'diagram', title: 'Linear probing: try the next slot',
      visual: { kind: 'array', rows: [
        { label: 'After 22, 15, 26', values: [22, E, E, E, 15, 26, E, E, E, E, E], hot: [5], pointers: [{ i: 5, t: '26: 4 taken → 5', tone: 'warn' }] },
        { label: 'After 37, 8, 48', values: [22, E, E, E, 15, 26, 37, 48, 8, E, E], hot: [4, 5, 6, 7], pointers: [{ i: 7, t: '48: 4,5,6 → 7', tone: 'bad' }] },
      ], caption: 'h(k) = k mod 11. Keys 15, 26, 37 and 48 all hash to 4.' },
      side: { head: 'Probes per key', items: ['22, 15 and 8: one probe each.', '26: two probes; 37: three.', '48: four probes, slots 4 to 7.', 'Slots 4 to 8 now form one cluster.'] },
    },
    {
      type: 'keyidea', icon: 'LuMerge',
      statement: 'Linear probing suffers from primary clustering: occupied slots join into long runs, and any key that hashes anywhere into a run must walk to its end, which makes the run even longer. The table still works, but searches slow down sharply as it fills.',
      sub: 'Linear probing is still popular because neighbouring slots sit together in memory, which caches love.',
    },
    {
      type: 'table', title: 'Three probe sequences',
      head: ['Method', 'i-th probe (mod m)', 'Example: 48 in the table', 'Weakness'],
      widths: [0.2, 0.26, 0.28, 0.26],
      rows: [
        ['Linear', 'h(k) + i', '4, 5, 6, 7 → slot 7', 'Primary clustering'],
        ['Quadratic', 'h(k) + i²', '4, 5, 8, 13 mod 11 = 2 → slot 2', 'May miss slots if α > 0.5'],
        ['Double hashing', 'h(k) + i · h₂(k)', 'h₂ = 7 − (k mod 7) = 1 → like linear', 'Two hash computations'],
      ],
      note: 'With double hashing, keys that share a home slot usually get different step sizes, so they stop following each other. 37 has h₂ = 5: it probes 4, then 9.',
    },
    {
      type: 'code', title: 'Lab 28: a linear-probing table', lang: 'java', file: 'ProbingTable.java',
      code: `public class ProbingTable<K, V> {
    static final Object TOMB = new Object();   // deleted
    private Object[] keys = new Object[11], vals = new Object[11];
    private int size, used;        // used counts tombstones

    private int home(Object k) {
        return Math.floorMod(k.hashCode(), keys.length);
    }
    public void put(K key, V value) {
        if (used + 1 > keys.length / 2)
            rehash(2 * keys.length + 1);
        int i = home(key), tomb = -1;
        while (keys[i] != null) {
            if (keys[i] == TOMB) { if (tomb < 0) tomb = i; }
            else if (keys[i].equals(key)) {
                vals[i] = value; return;
            }
            i = (i + 1) % keys.length;     // linear probe
        }
        if (tomb >= 0) i = tomb; else used++;
        keys[i] = key; vals[i] = value; size++;
    }`,
      codeW: 8.4,
      points: ['Keep α ≤ 0.5 for short probes.', 'Reuse the first tombstone seen.', 'Update in place if the key exists.'],
    },
    {
      type: 'diagram', title: 'Why deletion cannot just empty a slot',
      visual: { kind: 'array', rows: [
        { label: 'Delete 26, empty it', values: [22, E, E, E, 15, E, 37, 48, 8, E, E], hot: [5], pointers: [{ i: 5, t: '37 lost', tone: 'bad' }] },
        { label: 'Delete 26, tombstone', values: [22, E, E, E, 15, '✕', 37, 48, 8, E, E], hot: [6], pointers: [{ i: 6, t: 'found', tone: 'good' }] },
      ], caption: 'Searching for 37 starts at slot 4' },
      side: { head: 'Tombstones', items: ['An empty slot ends a search.', 'So a hole hides every key after it.', '✕ means “keep probing”.', 'put may reuse a ✕ slot.'] },
    },
    {
      type: 'code', title: 'get, remove and rehash', lang: 'java', file: 'ProbingTable.java (continued)',
      code: `    private int find(Object key) {     // slot of key, or -1
        int i = home(key);
        for (; keys[i] != null; i = (i + 1) % keys.length)
            if (keys[i] != TOMB && keys[i].equals(key))
                return i;
        return -1;
    }
    public V get(K key) {
        int i = find(key); return i < 0 ? null : (V) vals[i];
    }
    public void remove(K key) {
        int i = find(key);
        if (i >= 0) { keys[i] = TOMB; vals[i] = null; size--; }
    }
    private void rehash(int cap) {     // also drops tombstones
        Object[] ok = keys, ov = vals;
        keys = new Object[cap]; vals = new Object[cap];
        size = used = 0;
        for (int j = 0; j < ok.length; j++)
            if (ok[j] != null && ok[j] != TOMB)
                put((K) ok[j], (V) ov[j]);
    }`,
      codeW: 8.4,
      points: ['find skips tombstones.', 'remove leaves a ✕ behind.', 'rehash reinserts live keys only.'],
    },
    {
      type: 'diagram', title: 'How full is too full?',
      visual: { kind: 'chart', type: 'bar', title: 'Expected probes for a miss, linear probing', xTitle: 'Load factor α', data: [
        { name: 'Probes', labels: ['0.25', '0.5', '0.75', '0.9'], values: [1.4, 2.5, 8.5, 50.5] },
      ] },
      side: { head: 'Knuth’s estimate', items: ['Miss: ½(1 + 1/(1 − α)²).', 'α = 0.5: about 2.5 probes.', 'α = 0.9: about 50 probes.', 'So resize before half full.'] },
    },
    {
      type: 'compare', title: 'Chaining or open addressing?', vs: true,
      cols: [
        { head: 'Separate chaining', icon: 'LuLink', tone: 'acc', items: ['Lists hang off each slot', 'Works even with α above 1', 'Simple deletion', 'Extra node objects and pointers'] },
        { head: 'Open addressing', icon: 'LuLayoutGrid', tone: 'good', items: ['Everything in one array', 'Needs α well below 1', 'Deletion needs tombstones', 'Cache-friendly, no extra objects'] },
      ],
      verdict: 'Java’s HashMap uses chaining; Python’s dict and many fast C++ tables use open addressing. Both are O(1) on average when the load factor is controlled.',
    },
    {
      type: 'code', title: 'Lab 28: rehashing the chained table', lang: 'java', file: 'ChainedHashTable.java (from week 15)',
      code: `    // call at the end of put(): grow once load factor > 0.75
    private void maybeResize() {
        if (size <= 0.75 * table.length) return;
        Node<K, V>[] old = table;
        table = (Node<K, V>[]) new Node[old.length * 2];
        for (Node<K, V> head : old) {
            for (Node<K, V> n = head; n != null; n = n.next) {
                int i = idx(n.key);      // uses the new length
                table[i] = new Node<>(n.key, n.value, table[i]);
            }
        }
    }`,
      points: ['Every key needs a new index.', 'Doubling keeps puts O(1) amortised.', 'One resize is O(n), but rare.'],
    },
    {
      type: 'mistakes', title: 'Open-addressing mistakes',
      items: [
        { bad: 'Setting a deleted slot back to null.', fix: 'Later keys become unreachable. Use a tombstone.' },
        { bad: 'Letting the table fill to 90% or more.', fix: 'Probes explode. Rehash once α passes 0.5.' },
        { bad: 'Copying the old array on resize, slot for slot.', fix: 'Indices depend on the length. Reinsert every live key.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Table size 11, h(k) = k mod 11, linear probing. Slots 3 and 4 are full. Where does 14 go?', options: ['3', '4', '5', '14'], answer: 2, why: '14 mod 11 = 3; slots 3 and 4 are taken, so it lands in 5.' },
      { q: 'Why does open addressing need tombstones?', options: ['To save memory', 'An empty slot would end searches too early', 'To speed up put', 'Java requires them'], answer: 1, why: 'Keys placed after the deleted slot must stay reachable.' },
    ] },
    {
      type: 'lab', title: 'Lab 28: rehashing and linear probing', ref: 'M2 T28 · Lab 27–28', time: '1 lab session',
      goal: 'Add rehashing to last week’s chained table, then build an open-addressing version with linear probing and tombstones, and compare them.',
      steps: [
        'Add maybeResize() to the chained table at α > 0.75.',
        'Write ProbingTable with put, get, remove, rehash.',
        'JUnit: collisions, delete-then-find, resize keeps keys.',
        'Insert 100,000 keys in each; print time and probes.',
      ],
      deliver: 'Both tables with passing JUnit tests and a short table of timings and average probes; trainer sign-off.',
      visual: { kind: 'terminal', title: 'java Compare', lines: ['n = 100000', 'chained   put 41 ms', 'probing   put 28 ms', 'avg probes 1.6 (α ≤ 0.5)', 'all 9 tests passed'] },
    },

    // ---------------- Session 59 ----------------
    { type: 'divider', n: 59, icon: 'LuBoxes', topics: ['Inside java.util.HashMap', 'Treeified bins and resizing', 'HashSet', 'Counting, two-sum and grouping', 'Average vs worst case'] },
    {
      type: 'keyidea', icon: 'LuBoxes',
      statement: 'java.util.HashMap is a chained hash table like the one you wrote, tuned for speed. Its array length is always a power of two, it mixes the high bits of hashCode into the low bits, it doubles when size passes three quarters of capacity, and it turns a very long chain into a small red-black tree.',
      sub: 'Everything you learned this module appears inside one class you will use for the rest of your career.',
    },
    {
      type: 'diagram', title: 'HashMap’s bucket array',
      visual: { kind: 'boxes', nodes: [
        B('t', 0, 0, 16, 100, 'table[16]', 'dark'),
        B('a', 26, 2, 18, 18, '"asha" → 91', 'acc'),
        B('b', 26, 30, 18, 18, '"neel" → 77', 'acc'),
        B('c', 54, 30, 18, 18, '"ravi" → 84', 'acc'),
        B('r', 30, 64, 16, 16, 'tree root', 'warn'),
        B('l', 54, 84, 14, 16, 'node', 'warn'),
        B('m', 76, 84, 14, 16, 'node', 'warn'),
      ], edges: [
        { a: 't', b: 'a' }, { a: 't', b: 'b' }, { a: 'b', b: 'c' }, { a: 't', b: 'r' }, { a: 'r', b: 'l' }, { a: 'r', b: 'm' },
      ] },
      side: { head: 'Three kinds of bucket', items: ['One entry: the usual case.', 'A short linked chain.', 'A tree once a chain reaches 8.', 'Empty buckets cost one null.'] },
    },
    {
      type: 'table', title: 'HashMap’s numbers (Java 8 and later)',
      head: ['Setting', 'Value', 'Why'],
      widths: [0.32, 0.16, 0.52],
      rows: [
        ['Default capacity', '16', 'Always a power of two, so index = hash & (n − 1)'],
        ['Load factor', '0.75', 'Resize when size > capacity × 0.75 (12 for 16)'],
        ['On resize', '× 2', 'Each entry stays put or moves up by exactly n'],
        ['Treeify a bin at', '8 entries', 'Long chains become red-black trees: O(log n)'],
        ['Only if capacity ≥', '64', 'Smaller tables resize instead of treeifying'],
        ['Untreeify at', '6 entries', 'Shrunk bins go back to linked lists'],
      ],
      note: 'If you know roughly how many entries you will store, pass an initial capacity to skip several resizes.',
    },
    {
      type: 'code', title: 'How HashMap picks a bucket (simplified)', lang: 'java', file: 'from java.util.HashMap',
      code: `// mix the high 16 bits into the low 16 bits
static int hash(Object key) {
    int h;
    if (key == null) return 0;
    h = key.hashCode();
    return h ^ (h >>> 16);
}

// n is a power of two, so this equals hash mod n, only faster
int index = (n - 1) & hash(key);

// e.g. "cat".hashCode() = 98262, n = 16
// 98262 ^ (98262 >>> 16) = 98263
// 98263 & 15 = 7   -> bucket 7`,
      points: ['One null key is allowed: bucket 0.', '& replaces the slower %.', 'XOR spreads poor hashCodes.'],
    },
    {
      type: 'table', title: 'HashMap methods worth knowing',
      head: ['Method', 'What it does', 'Typical use'],
      widths: [0.3, 0.4, 0.3],
      rows: [
        ['getOrDefault(k, d)', 'Value, or d if k is absent', 'Counts that start at 0'],
        ['merge(k, 1, Integer::sum)', 'Insert 1, or add 1 to the old value', 'Frequency counting'],
        ['computeIfAbsent(k, f)', 'Create the value only if missing', 'Map of lists (grouping)'],
        ['putIfAbsent(k, v)', 'Insert only if k is new', 'First occurrence wins'],
        ['entrySet()', 'Key–value pairs for a loop', 'Iterate without extra get calls'],
      ],
      note: 'Iteration order of a HashMap is not defined. Use LinkedHashMap for insertion order or TreeMap for sorted order.',
    },
    {
      type: 'code', title: 'Pattern 1: counting frequencies', lang: 'java', file: 'WordCount.java',
      code: `import java.util.*;

public static Map<String, Integer> count(String text) {
    Map<String, Integer> freq = new HashMap<>();
    for (String w : text.toLowerCase().split("\\\\W+")) {
        if (w.isEmpty()) continue;
        freq.merge(w, 1, Integer::sum);       // 1 or old + 1
    }
    return freq;
}

// top 3 words: sort the entries by count, descending
List<Map.Entry<String, Integer>> top =
    new ArrayList<>(count(text).entrySet());
top.sort((a, b) -> b.getValue() - a.getValue());
System.out.println(top.subList(0, Math.min(3, top.size())));`,
      codeW: 8.4,
      points: ['One pass: O(n) for n words.', 'merge replaces get + put.', 'For top-k of many, use a heap.'],
    },
    {
      type: 'code', title: 'Pattern 2: two-sum in one pass', lang: 'java', file: 'TwoSum.java',
      code: `// indices i < j with a[i] + a[j] == target, or null
public static int[] twoSum(int[] a, int target) {
    Map<Integer, Integer> seen = new HashMap<>(); // value -> i
    for (int j = 0; j < a.length; j++) {
        Integer i = seen.get(target - a[j]);
        if (i != null) return new int[] { i, j };
        seen.put(a[j], j);
    }
    return null;
}

// twoSum([7, 2, 11, 15], 9)
// j=0: need 2, not seen; store 7->0
// j=1: need 7, seen at 0  -> [0, 1]`,
      points: ['Brute force is O(n²).', 'HashMap makes it O(n).', 'Look up before you store.'],
    },
    {
      type: 'code', title: 'Pattern 3: grouping anagrams', lang: 'java', file: 'Anagrams.java',
      code: `public static Collection<List<String>> group(String[] words) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String w : words) {
        char[] c = w.toCharArray();
        Arrays.sort(c);
        String key = new String(c);     // "listen" -> "eilnst"
        groups.computeIfAbsent(key, k -> new ArrayList<>())
              .add(w);
    }
    return groups.values();
}

// group(["listen", "silent", "rat", "enlist", "tar"])
// [[listen, silent, enlist], [rat, tar]]`,
      points: ['A canonical key per group.', 'computeIfAbsent builds lists.', 'O(n · k log k) for k-letter words.'],
    },
    {
      type: 'code', title: 'HashSet: a HashMap without values', lang: 'java', file: 'FirstRepeat.java',
      code: `// HashSet stores each element as a key in a private HashMap
public static Integer firstRepeat(int[] a) {
    Set<Integer> seen = new HashSet<>();
    for (int x : a)
        if (!seen.add(x)) return x;   // false if already there
    return null;
}

// firstRepeat([4, 9, 2, 9, 4]) -> 9

// set algebra in one line each
Set<String> both = new HashSet<>(java); both.retainAll(py);
Set<String> any  = new HashSet<>(java); any.addAll(py);
Set<String> only = new HashSet<>(java); only.removeAll(py);`,
      codeW: 8.4,
      points: ['add() tells you if it was new.', 'contains is O(1) on average.', 'retainAll = intersection.'],
    },
    {
      type: 'table', title: 'HashMap, LinkedHashMap or TreeMap?',
      head: ['Map', 'Order of iteration', 'get / put', 'Choose it when'],
      widths: [0.2, 0.26, 0.2, 0.34],
      rows: [
        ['HashMap', 'None you can rely on', 'O(1) average', 'You only need look-ups'],
        ['LinkedHashMap', 'Insertion (or access) order', 'O(1) average', 'Order matters; LRU caches'],
        ['TreeMap', 'Sorted by key', 'O(log n)', 'Ranges, floor, ceiling, first'],
      ],
      note: 'The same choice exists for sets: HashSet, LinkedHashSet and TreeSet.',
    },
    {
      type: 'keyidea', icon: 'LuTriangleAlert',
      statement: 'A key must never change in a way that changes its hashCode while it is inside a map. The entry stays in the bucket for its old hash, so get and remove look in the wrong bucket and the entry is lost. Use immutable keys such as String, Integer or a record, and always override equals and hashCode together.',
      sub: 'Worst case: if every key had the same hashCode, a Java 8+ map would fall back to tree bins, O(log n), instead of O(n).',
    },
    {
      type: 'stat', title: 'Average versus worst case',
      lead: 'Cost of get or put in java.util.HashMap:',
      stats: [
        { value: 'O(1)', label: 'average, with a decent hashCode' },
        { value: 'O(log n)', label: 'worst case in a treeified bin (Java 8+)' },
        { value: 'O(n)', label: 'one resize, amortised over many puts' },
      ],
    },
    {
      type: 'mistakes', title: 'HashMap mistakes',
      items: [
        { bad: 'Overriding equals in a key class but not hashCode.', fix: 'Equal keys land in different buckets. Override both.' },
        { bad: 'Expecting a HashMap to print in insertion order.', fix: 'Order is undefined. Use LinkedHashMap or TreeMap.' },
        { bad: 'Changing a field of a key object after putting it.', fix: 'The entry is lost. Use immutable keys.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'A HashMap has capacity 16 and the default load factor. When does it first resize?', options: ['At 8 entries', 'When a 13th entry is added', 'At 16 entries', 'Never'], answer: 1, why: '16 × 0.75 = 12; adding the 13th entry exceeds the threshold.' },
      { q: 'Which call counts word frequencies most cleanly?', options: ['put(w, get(w) + 1)', 'merge(w, 1, Integer::sum)', 'putIfAbsent(w, 1)', 'computeIfAbsent(w, k -> 1)'], answer: 1, why: 'merge inserts 1 or adds 1 to the existing count, with no null check.' },
    ] },
    {
      type: 'lab', title: 'Lab 29: HashMap patterns', ref: 'M2 T29 · Lab 29–30', time: '1 lab session',
      goal: 'Solve three classic problems with HashMap and HashSet, test them, and explain each one’s complexity against the brute-force version.',
      steps: [
        'Two-sum in one pass; JUnit with no-answer cases.',
        'Group anagrams with computeIfAbsent.',
        'Top 5 words in a text file with merge.',
        'Time brute force vs HashMap for n = 10⁵.',
      ],
      deliver: 'Three methods with JUnit tests and a table of brute-force vs HashMap timings; trainer sign-off.',
      visual: { kind: 'terminal', title: 'java Lab29', lines: ['twoSum n=100000', '  brute force 2.9 s', '  HashMap     11 ms', 'anagram groups: 4', 'top word: "the" (312)'] },
    },

    // ---------------- Session 60 ----------------
    { type: 'divider', n: 60, icon: 'LuListChecks', topics: ['Choosing a data structure', 'Clues in the problem statement', 'Mixed Module 2 problems', 'ST2 syllabus: lectures 16–30', 'Capstone evaluation and viva'] },
    {
      type: 'keyidea', icon: 'LuListChecks',
      statement: 'Choosing a data structure starts with the operations, not the structure. List what the program must do (add, remove the newest, remove the smallest, find by key, list in order, follow connections) and how often. The structure that makes the most frequent operations cheap is the answer.',
      sub: 'In the viva, “I chose X because operation Y happens most and X does it in O(…)” is the sentence examiners want to hear.',
    },
    {
      type: 'table', title: 'Module 2 at a glance',
      head: ['Structure', 'Best at', 'Key costs', 'Java class'],
      widths: [0.2, 0.32, 0.24, 0.24],
      rows: [
        ['Stack', 'Newest first: undo, brackets, DFS', 'push / pop O(1)', 'ArrayDeque'],
        ['Queue', 'Oldest first: scheduling, BFS', 'offer / poll O(1)', 'ArrayDeque'],
        ['Balanced BST', 'Sorted data, ranges, floor/ceiling', 'O(log n)', 'TreeMap, TreeSet'],
        ['Heap', 'Smallest or largest next, top-k', 'O(log n), peek O(1)', 'PriorityQueue'],
        ['Graph', 'Connections, routes, dependencies', 'BFS/DFS O(V + E)', 'Map of lists'],
        ['Hash table', 'Find by key, count, seen-before', 'O(1) average', 'HashMap, HashSet'],
      ],
      note: 'Avoid Stack and Vector in new code; ArrayDeque is faster and is the recommended stack and queue.',
    },
    {
      type: 'table', title: 'Clues in the problem statement',
      head: ['If the problem says…', 'Think of', 'Example'],
      widths: [0.36, 0.26, 0.38],
      rows: [
        ['undo, back, matching brackets, nearest greater', 'Stack', 'Browser back button'],
        ['first come first served, level by level', 'Queue, BFS', 'Printer queue, fewest hops'],
        ['top k, the next most urgent, merge sorted lists', 'Heap', 'Emergency triage'],
        ['sorted, range, closest smaller or larger', 'TreeMap', 'Bookings between two dates'],
        ['routes, prerequisites, networks', 'Graph: BFS, DFS, Dijkstra, MST', 'Course planner'],
        ['count, duplicate, seen before, look up by id', 'HashMap, HashSet', 'Two-sum, anagrams'],
      ],
      note: 'Many problems combine two: a HashMap plus a heap, or a graph plus a priority queue.',
    },
    {
      type: 'steps', title: 'A routine for any problem',
      steps: [
        { icon: 'LuListTodo', head: 'Operations', text: 'Write down every operation and which one happens most.' },
        { icon: 'LuRuler', head: 'Constraints', text: 'Read n: 10³ allows O(n²); 10⁵ needs O(n log n) or better.' },
        { icon: 'LuBoxes', head: 'Choose', text: 'Pick the structure that makes the frequent operation cheap.' },
        { icon: 'LuTestTube', head: 'Check', text: 'Trace a small example and an edge case before coding.' },
      ],
    },
    {
      type: 'cards', title: 'Mixed problems: which structure?',
      cards: [
        { icon: 'LuMessageSquare', head: 'First unique character', text: 'In a stream of letters, report the first one seen only once. Queue + HashMap of counts.' },
        { icon: 'LuMapPin', head: 'K closest stores', text: 'From 10⁵ stores, the 5 nearest to a user. Max-heap of size 5.' },
        { icon: 'LuCalendarRange', head: 'Free meeting room', text: 'Is any room booked between 2 and 3 pm? TreeMap of start times.' },
        { icon: 'LuGitFork', head: 'Build order', text: 'Modules with dependencies: a valid build order. Graph + topological sort.' },
      ],
    },
    {
      type: 'code', title: 'Problem 1: first unique character in a stream', lang: 'java', file: 'FirstUnique.java',
      code: `import java.util.*;

public class FirstUnique {
    private final Map<Character, Integer> count =
        new HashMap<>();
    private final Deque<Character> queue = new ArrayDeque<>();

    public void add(char c) {
        count.merge(c, 1, Integer::sum);
        queue.offer(c);
        // drop repeated letters from the front
        while (!queue.isEmpty() && count.get(queue.peek()) > 1)
            queue.poll();
    }

    public Character first() {           // null if none
        return queue.peek();
    }
}
// stream a a b c b  -> first(): a, -, b, b, c`,
      codeW: 8.4,
      points: ['HashMap counts, queue keeps order.', 'Each letter leaves the queue once.', 'O(1) amortised per letter.'],
    },
    {
      type: 'code', title: 'Problem 2: the k closest stores', lang: 'java', file: 'KClosest.java',
      code: `record Store(String name, int x, int y) {
    long dist2() { return (long) x * x + (long) y * y; }
}

public static List<Store> closest(List<Store> stores, int k) {
    // max-heap: the farthest of the best k sits on top
    PriorityQueue<Store> heap = new PriorityQueue<>(
        Comparator.comparingLong(Store::dist2).reversed());
    for (Store s : stores) {
        heap.offer(s);
        if (heap.size() > k) heap.poll();   // drop farthest
    }
    List<Store> out = new ArrayList<>(heap);
    out.sort(Comparator.comparingLong(Store::dist2));
    return out;
}`,
      codeW: 8.4,
      points: ['Heap never grows past k.', 'O(n log k), not O(n log n).', 'Squared distance avoids sqrt.'],
    },
    {
      type: 'table', title: 'ST2 syllabus: lectures 16–30',
      head: ['Lectures', 'Topics', 'Be ready to'],
      widths: [0.14, 0.42, 0.44],
      rows: [
        ['16–18', 'BST queries, AVL trees, red-black overview', 'Find floor/ceiling; draw AVL rotations'],
        ['19–21', 'Binary heaps, heap sort, PriorityQueue', 'Trace insert, delete-min and heapify'],
        ['22–24', 'Graphs, representations, BFS', 'Build lists and a matrix; BFS distances'],
        ['25–26', 'DFS, topological sort, MST, Dijkstra', 'Run Prim, Kruskal and Dijkstra by hand'],
        ['27–30', 'Hashing, chaining, open addressing, HashMap', 'Insert with probing; explain load factor'],
      ],
      note: 'Expect hand tracing as well as code: practise drawing each structure after every operation.',
    },
    {
      type: 'diagram', title: 'Hand-tracing checklist for the exam',
      visual: { kind: 'cycle', center: 'Trace by hand', hot: 2, items: ['AVL rotations', 'Heap sift up/down', 'BFS and DFS order', 'Prim, Kruskal, Dijkstra', 'Probing and rehash'] },
      side: { head: 'How to practise', items: ['Pick 6–8 random keys.', 'Draw after every operation.', 'Check with your own code.', 'Time yourself: 10 minutes each.'] },
    },
    {
      type: 'table', title: 'Module 2 capstone: how it is marked',
      head: ['Part', 'Marks', 'What examiners look for'],
      widths: [0.26, 0.12, 0.62],
      rows: [
        ['Custom structures', '6', 'Your own implementation works for normal and edge cases'],
        ['java.util version', '3', 'The same features rebuilt with library classes'],
        ['JUnit tests', '4', 'Tests for empty, one item, duplicates and large inputs'],
        ['Complexity report', '3', 'Big-O for each operation, with timings that support it'],
        ['Demo and viva', '4', 'You run it live and explain every choice you made'],
      ],
      note: 'Total 20, illustrative split. The dual implementation (custom, then java.util) is what the handouts ask for.',
    },
    {
      type: 'cards', title: 'Viva questions to prepare',
      cards: [
        { icon: 'LuCircleHelp', head: 'Why this structure?', text: 'Name the most frequent operation and its cost in your structure and in one alternative.' },
        { icon: 'LuGauge', head: 'What is the worst case?', text: 'When does your code slow down, and how did you guard against it?' },
        { icon: 'LuBug', head: 'What broke?', text: 'Describe one bug, how a test found it and how you fixed it.' },
        { icon: 'LuTrendingUp', head: 'What if n were 10⁷?', text: 'Which part would fail first: time, memory or the structure itself?' },
      ],
    },
    {
      type: 'mistakes', title: 'Viva and exam mistakes',
      items: [
        { bad: 'Saying “HashMap is always O(1)”.', fix: 'Say average O(1); explain load factor and the worst case.' },
        { bad: 'Running only the happy path in the demo.', fix: 'Show an empty input, a duplicate and a large test too.' },
        { bad: 'Drawing a final tree without the steps.', fix: 'Marks are for each step. Draw after every operation.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'You need the 10 highest scores from a stream of a million. Best structure?', options: ['Sorted ArrayList', 'Min-heap of size 10', 'HashMap', 'Stack'], answer: 1, why: 'A size-10 min-heap keeps the best 10 in O(n log 10).' },
      { q: 'Students ask for all bookings between two dates. Best structure?', options: ['HashMap', 'Queue', 'TreeMap keyed by date', 'HashSet'], answer: 2, why: 'TreeMap supports ordered range queries such as subMap.' },
    ] },
    {
      type: 'lab', title: 'Module 2 capstone evaluation and viva', ref: 'M2 T30 · Lab 29–30', time: '1 lab session',
      goal: 'Demonstrate your Module 2 capstone (custom structures, the java.util version, tests and complexity report) and answer viva questions on your choices.',
      steps: [
        'Run the test suite live; all tests green.',
        'Demo the main features, plus one edge case.',
        'Walk through the complexity report and timings.',
        'Answer viva questions on structure choices.',
      ],
      deliver: 'Final repository with code, JUnit tests and report; capstone marks and viva recorded by the trainer.',
      visual: { kind: 'terminal', title: 'mvn test', lines: ['Tests run: 24, Failures: 0', 'BUILD SUCCESS', 'report.pdf  ✓', 'demo ready'] },
    },
  ],
  recap: [
    'Open addressing keeps every entry in one array and probes for a free slot: linear, quadratic or double hashing.',
    'Deletions leave tombstones so searches keep going; rehash into a bigger table before the load factor passes 0.5.',
    'java.util.HashMap is a chained table with power-of-two capacity, load factor 0.75, doubling and tree bins at 8.',
    'HashMap and HashSet turn counting, two-sum, grouping and duplicate checks from O(n²) into O(n).',
    'Pick structures by their most frequent operation; ST2 covers lectures 16–30, and the capstone viva tests your choices.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Insert 10, 21, 32, 5, 16 into a size-11 table with linear probing; then delete 21 and find 32.', 'Explain in three lines why HashMap capacity is a power of two.'] },
    { level: 'Core', items: ['Longest substring without repeating characters, using a HashMap of last positions.', 'Implement an LRU cache of size k with LinkedHashMap.'] },
    { level: 'Stretch', items: ['Add double hashing to ProbingTable and compare average probes at α = 0.5 and 0.8.', 'Solve “subarray sum equals k” in O(n) with a HashMap of prefix sums.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGraduationCap', k: 'After this week', t: 'Module 2 is complete. Revise lectures 16–30 for ST2 and the end-term exam, with hand tracing for every structure.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 28–30 signed off; Module 2 capstone demonstrated and viva completed.' },
      { icon: 'LuBookOpen', k: 'Keep going', t: 'Solve two problems a day from the clue table, naming the structure before you write any code.' },
    ],
  },
};
