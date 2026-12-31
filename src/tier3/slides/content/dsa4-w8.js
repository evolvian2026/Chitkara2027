// Data Structures, week 8: Polynomials, java.util.LinkedList and the Module 1 review. Sessions 28–30.
module.exports = {
  weekTitle: 'Polynomials and Module 1 review',
  outcomes: [
    { icon: 'LuSigma', t: 'Store a polynomial as a linked list of terms and add two polynomials in one pass.' },
    { icon: 'LuX', t: 'Multiply two polynomials and combine like terms.' },
    { icon: 'LuLibrary', t: 'Use java.util.LinkedList and know the cost of each of its methods.' },
    { icon: 'LuRepeat', t: 'Traverse and edit lists safely with Iterator and ListIterator, without ConcurrentModificationException.' },
    { icon: 'LuScale', t: 'Choose between an array, ArrayList and LinkedList from the operations a problem needs.' },
  ],
  roadmap: [
    { icon: 'LuArrowLeftRight', k: 'Week 7', t: 'Doubly and circular lists', s: 'Two-way links, O(1) deletion, round robin, playlist.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Polynomials and Module 1 review', s: 'Term lists, library lists, iterators, mini-project.' },
    { icon: 'LuLayers', k: 'Week 9', t: 'Stacks', s: 'Module 2 begins: stack ADT, Java stacks, applications.' },
    { icon: 'LuClipboardCheck', k: 'Evaluation', t: 'Module 1 practical', s: 'Mini-project demonstration and viva.' },
  ],
  body: [
    // ---------------- Session 28 ----------------
    { type: 'divider', n: 28, icon: 'LuSigma', topics: ['A polynomial as a list of terms', 'Keeping terms sorted by exponent', 'Adding two polynomials in one pass', 'Multiplication'] },
    {
      type: 'keyidea', icon: 'LuSigma',
      statement: 'A polynomial is a list of terms. Storing only the non-zero terms, sorted by exponent from high to low, lets us add two polynomials the way we merge two sorted lists.',
      sub: '5x¹⁰⁰⁰ + 1 needs two nodes in a list; an array indexed by exponent would need 1,001 slots.',
    },
    {
      type: 'diagram', title: '5x³ + 2x + 7 as a linked list',
      visual: { kind: 'boxes', nodes: [
        { id: 'h', x: 0, y: 34, w: 12, h: 26, t: 'head', tone: 'acc' },
        { id: 'a', x: 20, y: 30, w: 20, h: 34, t: '5 | 3', s: 'coef | exp' },
        { id: 'b', x: 48, y: 30, w: 20, h: 34, t: '2 | 1', s: 'coef | exp', tone: 'sky' },
        { id: 'c', x: 76, y: 30, w: 20, h: 34, t: '7 | 0', s: 'next = null' },
      ], edges: [{ a: 'h', b: 'a' }, { a: 'a', b: 'b' }, { a: 'b', b: 'c' }] },
      side: { head: 'Design choices', items: ['Each node: coefficient, exponent, next.', 'Exponents strictly decreasing.', 'No x² node: zero terms are not stored.', 'Equal exponents are always merged.'] },
    },
    {
      type: 'code', title: 'The term node and inserting in order', lang: 'java', file: 'Polynomial.java',
      code: `private static class Term {
    int coef, exp; Term next;
    Term(int c, int e) { coef = c; exp = e; }
}
private Term head;

// add c·x^e, keeping exponents in decreasing order
public void addTerm(int c, int e) {
    if (c == 0) return;
    Term dummy = new Term(0, Integer.MAX_VALUE);
    dummy.next = head;
    Term p = dummy;
    while (p.next != null && p.next.exp > e) p = p.next;
    if (p.next != null && p.next.exp == e) {
        p.next.coef += c;                  // merge like terms
        if (p.next.coef == 0) p.next = p.next.next;
    } else {
        Term t = new Term(c, e);
        t.next = p.next; p.next = t;
    }
    head = dummy.next;
}`,
      codeW: 8.4,
      points: ['The dummy node removes head special cases.', 'Equal exponents merge; a zero result is removed.', 'O(n) per insert: fine for building.'],
    },
    {
      type: 'diagram', title: 'Adding (5x³ + 2x + 7) and (4x³ − 2x² − 2x)',
      visual: { kind: 'array', rows: [
        { label: 'P exps', values: ['3', '1', '0'], hot: [0], pointers: [{ i: 0, t: 'p' }] },
        { label: 'Q exps', values: ['3', '2', '1'], hot: [0], pointers: [{ i: 0, t: 'q' }] },
        { label: 'Result', values: ['9x³', '−2x²', '7'], hot: [0, 1, 2] },
      ], caption: 'Equal exponents add (5 + 4 = 9; 2x − 2x = 0 is dropped). Otherwise copy the larger exponent.' },
      side: { head: 'Merge rule', items: ['p.exp > q.exp: copy p, move p.', 'q.exp > p.exp: copy q, move q.', 'Equal: add; keep only if non-zero.', 'Result: 9x³ − 2x² + 7.'] },
    },
    {
      type: 'code', title: 'Add two polynomials in one pass', lang: 'java', file: 'Polynomial.java',
      code: `public Polynomial plus(Polynomial other) {
    Polynomial r = new Polynomial();
    Term tail = new Term(0, 0), dummy = tail;
    Term p = this.head, q = other.head;

    while (p != null || q != null) {
        int c, e;
        if (q == null || (p != null && p.exp > q.exp)) {
            c = p.coef; e = p.exp; p = p.next;
        } else if (p == null || q.exp > p.exp) {
            c = q.coef; e = q.exp; q = q.next;
        } else {                                // same exponent
            c = p.coef + q.coef; e = p.exp;
            p = p.next; q = q.next;
        }
        if (c != 0) tail = tail.next = new Term(c, e);
    }
    r.head = dummy.next;
    return r;
}`,
      codeW: 8.4,
      points: ['O(m + n): each term is looked at once.', 'Appending at a tail keeps the order for free.', 'The inputs are not modified.'],
    },
    {
      type: 'code', title: 'Multiply: every term by every term', lang: 'java', file: 'Polynomial.java',
      code: `public Polynomial times(Polynomial other) {
    Polynomial r = new Polynomial();
    for (Term p = head; p != null; p = p.next)
        for (Term q = other.head; q != null; q = q.next)
            r.addTerm(p.coef * q.coef, p.exp + q.exp);
    return r;
}

@Override public String toString() {
    StringBuilder sb = new StringBuilder();
    for (Term t = head; t != null; t = t.next)
        sb.append(t.coef >= 0 && sb.length() > 0 ? " + " : " ")
          .append(t.coef).append("x^").append(t.exp);
    return sb.length() == 0 ? "0" : sb.toString().trim();
}
// (x + 1)(x − 1)  ->  1x^2 -1x^0`,
      points: ['m × n products, merged by addTerm.', 'Like terms combine; x terms cancel to zero and vanish.', 'Cost O(m·n·k), k = result length; fine at lab sizes.'],
    },
    { type: 'quiz', questions: [
      { q: 'In the add loop, p.exp = 4 and q.exp = 6. What happens?', options: ['Add the coefficients', 'Copy q’s term and move q', 'Copy p’s term and move p', 'Stop'], answer: 1, why: 'The larger exponent comes first in a decreasing list.' },
      { q: 'Why not store a polynomial as an array indexed by exponent?', options: ['Arrays cannot hold ints', 'Sparse polynomials waste space: x¹⁰⁰⁰ + 1 needs 1,001 slots', 'Arrays are slower to read', 'Java forbids it'], answer: 1, why: 'A list stores only the non-zero terms.' },
    ] },

    // ---------------- Session 29 ----------------
    { type: 'divider', n: 29, icon: 'LuLibrary', topics: ['java.util.LinkedList and its costs', 'Iterator and ListIterator', 'ConcurrentModificationException', 'Your list or the library’s?'] },
    {
      type: 'table', title: 'java.util.LinkedList: what each method costs',
      head: ['Method', 'Cost', 'Why'],
      widths: [0.34, 0.14, 0.52],
      rows: [
        ['addFirst, addLast, add(x)', 'O(1)', 'Doubly linked with head and tail references'],
        ['removeFirst, removeLast, poll', 'O(1)', 'Same reason: both ends are known'],
        ['getFirst, getLast, peek', 'O(1)', 'Read an end node'],
        ['get(i), set(i, x)', 'O(n)', 'Walks from the nearer end, like your nodeAt()'],
        ['add(i, x), remove(i)', 'O(n)', 'Walk O(n), then link or unlink O(1)'],
        ['contains, indexOf, remove(Object)', 'O(n)', 'Linear search'],
        ['iterator.remove(), listIterator.add()', 'O(1)', 'The iterator already holds the node'],
      ],
      note: 'It implements both List and Deque, so it works as a queue or a stack, though ArrayDeque is usually faster.',
    },
    {
      type: 'code', title: 'The classic O(n²) trap', lang: 'java', file: 'Traps.java',
      code: `LinkedList<Integer> list = new LinkedList<>();
for (int i = 0; i < 100_000; i++) list.add(i);

// SLOW: get(i) walks the list every time -> O(n²)
long sum = 0;
for (int i = 0; i < list.size(); i++) sum += list.get(i);

// FAST: one walk -> O(n)
sum = 0;
for (int x : list) sum += x;      // uses an Iterator

// On ArrayList both loops are O(n): get(i) is O(1) there`,
      points: ['Index loops on a LinkedList are quadratic.', 'for-each uses an iterator and stays linear.', 'With 100,000 items the slow loop does about 2.5 billion steps.'],
    },
    {
      type: 'code', title: 'Iterator: remove while you walk', lang: 'java', file: 'Iterators.java',
      code: `List<String> names = new LinkedList<>(
        List.of("Aman", "Bela", "Chirag", "Divya"));

// WRONG: throws ConcurrentModificationException
for (String n : names)
    if (n.startsWith("B")) names.remove(n);

// RIGHT: remove through the iterator
Iterator<String> it = names.iterator();
while (it.hasNext())
    if (it.next().startsWith("B")) it.remove();

// SHORTEST (Java 8+): same thing inside
names.removeIf(n -> n.startsWith("B"));`,
      points: ['The list counts modifications; the iterator checks the count.', 'Changing the list behind the iterator’s back makes them disagree.', 'it.remove() updates both, in O(1) on a LinkedList.'],
    },
    {
      type: 'diagram', title: 'ListIterator: a cursor between elements',
      visual: { kind: 'array', rows: [
        { label: 'list', values: ['Intro', 'Verse', 'Chorus', 'Outro'], hot: [1, 2], pointers: [{ i: 2, t: 'cursor ↓ before' }] },
      ], caption: 'previous() returns Verse; next() returns Chorus. add(x) inserts at the cursor.' },
      side: { head: 'Methods', items: ['hasNext(), next(), hasPrevious(), previous().', 'add(x): insert at the cursor, O(1).', 'set(x): replace what next/previous last returned.', 'remove(): delete what was last returned.'] },
    },
    {
      type: 'code', title: 'The playlist again, with ListIterator', lang: 'java', file: 'Playlist.java',
      code: `LinkedList<String> songs = new LinkedList<>(
        List.of("Monsoon Drive", "City Lights", "Old Roads"));
ListIterator<String> cur = songs.listIterator();
String now = cur.next();                  // "Monsoon Drive"

// next song
if (cur.hasNext()) now = cur.next();

// previous song: step back over the current one first
if (cur.hasPrevious()) cur.previous();
if (cur.hasPrevious()) now = cur.previous();

// remove the current song, O(1)
cur.remove();

// add a song after the current position, O(1)
cur.add("Night Train");`,
      points: ['Compare with your DoublyLinkedList from last week.', 'The cursor model makes “previous” fiddly at first.', 'Less code, fewer bugs, but less control.'],
    },
    {
      type: 'compare', title: 'Your own list or java.util.LinkedList?', vs: true,
      cols: [
        { head: 'Write your own', icon: 'LuWrench', tone: 'sky', items: ['To learn how links work (this module)', 'When you need node references, as in an LRU cache', 'In interviews that ban the library', 'You own every bug'] },
        { head: 'Use the library', icon: 'LuLibrary', tone: 'good', items: ['In real projects, almost always', 'Tested, generic and well documented', 'Works with Collections, streams and for-each', 'Hides nodes, so no O(1) delete by node'] },
      ],
      verdict: 'Build it once to understand it; use the library afterwards. For most lists, ArrayList beats both.',
    },
    { type: 'quiz', questions: [
      { q: 'What is the cost of list.get(50_000) on a LinkedList of 100,000?', options: ['O(1)', 'O(log n)', 'About 50,000 steps', 'O(n²)'], answer: 2, why: 'It walks from the nearer end: index 50,000 is exactly the middle.' },
      { q: 'Which call avoids ConcurrentModificationException inside a loop?', options: ['list.remove(x)', 'iterator.remove()', 'list.clear()', 'list.add(x)'], answer: 1, why: 'Removing through the iterator keeps it in step with the list.' },
    ] },

    // ---------------- Session 30 ----------------
    { type: 'divider', n: 30, icon: 'LuScale', topics: ['Array vs ArrayList vs LinkedList', 'Mixed problem set', 'Mini-project walkthrough', 'ST2 syllabus check'] },
    {
      type: 'table', title: 'Array, ArrayList or LinkedList?',
      head: ['Operation', 'Array', 'ArrayList', 'LinkedList'],
      widths: [0.31, 0.21, 0.24, 0.24],
      rows: [
        ['Read by index', 'O(1)', 'O(1)', 'O(n)'],
        ['Add at the end', 'Fixed size', 'O(1) amortised', 'O(1)'],
        ['Add or remove at the front', 'O(n)', 'O(n)', 'O(1)'],
        ['Add or remove in the middle', 'O(n)', 'O(n) shift', 'O(n) walk + O(1)'],
        ['Memory per element', '4 bytes (int)', 'About 4–16 bytes', 'About 24–40 bytes'],
        ['Cache friendliness', 'Excellent', 'Excellent', 'Poor (scattered nodes)'],
      ],
      note: 'Byte figures are typical for a 64-bit JVM with compressed references; ArrayList of Integer also boxes each value.',
    },
    {
      type: 'diagram', title: 'Measured: summing 1,000,000 integers',
      visual: { kind: 'chart', type: 'bar', title: 'Time in ms (lower is better)', data: [{ name: 'ms', labels: ['int[]', 'ArrayList', 'LinkedList (for-each)'], values: [1, 6, 14] }] },
      side: { head: 'Same O(n), different speed', items: ['All three are linear here.', 'Arrays are contiguous, so the CPU cache helps.', 'Linked nodes are scattered in memory.', 'Illustrative laptop timings; run the lab to see yours.'] },
    },
    {
      type: 'steps', title: 'Choosing a structure in four questions',
      steps: [
        { icon: 'LuHash', head: 'Size known?', text: 'Fixed and small: an array. Growing: a list.' },
        { icon: 'LuSearch', head: 'Random access?', text: 'Need list.get(i) often: ArrayList.' },
        { icon: 'LuArrowLeftRight', head: 'Edits at the ends?', text: 'Queue or deque work: ArrayDeque or LinkedList.' },
        { icon: 'LuIterationCcw', head: 'Edits while walking?', text: 'Many inserts or deletes through an iterator: LinkedList.' },
      ],
    },
    {
      type: 'table', title: 'Mixed problem set: which structure?',
      head: ['Problem', 'Best choice', 'Reason'],
      widths: [0.4, 0.2, 0.4],
      rows: [
        ['Marks of 60 students, sorted once, read often', 'int[] or ArrayList', 'Random access, no inserts'],
        ['A printer queue: add at back, take from front', 'ArrayDeque / LinkedList', 'O(1) at both ends'],
        ['Undo history with back and forward', 'Doubly linked list', 'Move both ways in O(1)'],
        ['Remove every student below 40% while scanning', 'LinkedList + iterator', 'O(1) removals during the walk'],
        ['Look up a student by roll number', 'HashMap (week 15)', 'O(1) average lookup by key'],
      ],
    },
    {
      type: 'cards', title: 'Mini-project: Student Record and Ranking System',
      cards: [
        { icon: 'LuUserPlus', head: 'Records', text: 'Add, update and delete students (roll number, name, marks in five subjects).' },
        { icon: 'LuTrophy', head: 'Ranking', text: 'Rank by total, breaking ties by roll number; show the top N.', tone: 'good' },
        { icon: 'LuFilter', head: 'Queries', text: 'Students below a cut-off, subject toppers and class average.', tone: 'sky' },
        { icon: 'LuFileText', head: 'Report', text: 'One page explaining which structure you used for each feature, and its cost.', tone: 'warn' },
      ],
    },
    {
      type: 'code', title: 'Mini-project: one way to start', lang: 'java', file: 'StudentRanking.java',
      code: `record Student(int roll, String name, int[] marks) {
    int total() { return Arrays.stream(marks).sum(); }
}

class StudentRanking {
    private final List<Student> students = new ArrayList<>();

    void add(Student s) { students.add(s); }

    boolean removeBelow(int cutoff) {           // O(n)
        return students.removeIf(s -> s.total() < cutoff);
    }

    List<Student> top(int n) {                  // O(n log n)
        return students.stream()
            .sorted(Comparator.comparingInt(Student::total)
                .reversed().thenComparingInt(Student::roll))
            .limit(n).toList();
    }
}`,
      points: ['ArrayList fits: reads and sorts dominate.', 'Defend that choice in the viva with costs.', 'Add a LinkedList version and time both for extra credit.'],
    },
    {
      type: 'table', title: 'Module 1 practical evaluation',
      head: ['Part', 'What the evaluator checks', 'Marks'],
      widths: [0.24, 0.58, 0.18],
      rows: [
        ['Demo', 'All features run on the evaluator’s test data', '4'],
        ['Code', 'Clear classes, no copy-paste, edge cases handled', '2'],
        ['Complexity', 'Big-O of each feature stated and correct', '2'],
        ['Viva', 'Two questions on arrays, sorting or linked lists', '2'],
      ],
      note: 'ST2 syllabus (lectures 16–30) is now complete: recursion, sorting and all linked lists.',
    },
    {
      type: 'mistakes', title: 'Module 1 mistakes to fix before the viva',
      items: [
        { bad: 'Saying “LinkedList insert is O(1)” without qualification.', fix: 'Only at a known node or an end. Finding the position is O(n).' },
        { bad: 'Using list.get(i) in a loop over a LinkedList.', fix: 'Iterate with for-each or an Iterator: O(n), not O(n²).' },
        { bad: 'Calling a sort stable or in-place without checking.', fix: 'Merge sort: stable, O(n) space. Quick sort: in-place, not stable.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'You read element i a million times and rarely insert. Which structure?', options: ['LinkedList', 'ArrayList', 'Circular list', 'Doubly linked list'], answer: 1, why: 'ArrayList gives O(1) access by index.' },
      { q: 'Which is the true cost of inserting at index n/2 in a LinkedList?', options: ['O(1)', 'O(log n)', 'O(n), for the walk', 'O(n²)'], answer: 2, why: 'Linking is O(1), but reaching the position takes O(n).' },
    ] },
    {
      type: 'lab', title: 'Labs 29–30: library lists and the mini-project', ref: 'Labs 29–30', time: '2 hours per lab',
      goal: 'Rebuild the playlist with java.util.LinkedList, then build and present the Student Record and Ranking System.',
      steps: [
        'Rewrite the playlist using LinkedList and ListIterator; compare the line counts.',
        'Time int[], ArrayList and LinkedList for summing and for front inserts.',
        'Build the mini-project: records, ranking, queries and the report.',
        'Demonstrate it and answer the viva for the Module 1 practical evaluation.',
      ],
      deliver: 'Mini-project code, the one-page report and the timing table; evaluated in the lab.',
      visual: { kind: 'terminal', title: 'Ranking', lines: [
        '> top 3',
        '1. R114 Ishita  473',
        '2. R102 Kabir   468',
        '3. R131 Meera   468',
        '> below 200',
        'R120 Tanvir 187',
      ] },
    },
  ],
  recap: [
    'Polynomials: sorted lists of non-zero terms; add by merging in O(m + n).',
    'Multiplication: every pair of terms, merged with addTerm.',
    'java.util.LinkedList: O(1) at the ends and through iterators; O(n) by index.',
    'Edit while walking only through the iterator, or with removeIf.',
    'Choose array, ArrayList or LinkedList from the operations you need. ST2 syllabus is complete.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Evaluate a polynomial list at x = 2 using Horner’s method.', 'Rewrite an index loop over a LinkedList as a for-each loop.'] },
    { level: 'Core', items: ['Subtract two polynomials using plus() and a negate() method.', 'Remove every second element of a LinkedList with a ListIterator.'] },
    { level: 'Stretch', items: ['Differentiate a polynomial list in place.', 'Design Linked List (LeetCode 707) and compare it with java.util.LinkedList.'] },
  ],
  next: {
    cards: [
      { icon: 'LuLayers', k: 'Next week', t: 'Module 2 begins: the stack ADT, implementing stacks in Java, and stack applications.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Module 1 practical evaluation done; ST2 syllabus (lectures 16–30) complete.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Your browser’s back button, undo in an editor and function calls: what do they have in common?' },
    ],
  },
};
