// Data Structures (Java), week 1: Complexity and memory. Sessions 1–4.
module.exports = {
  weekTitle: 'Complexity and memory',
  outcomes: [
    { icon: 'LuBoxes', t: 'Explain why a program’s data structure decides how fast its operations run, and classify structures as linear or non-linear.' },
    { icon: 'LuFileCode', t: 'Write an abstract data type as a Java interface and keep it separate from the class that implements it.' },
    { icon: 'LuMemoryStick', t: 'Draw stack and heap diagrams for objects and arrays, and predict aliasing, null and garbage collection.' },
    { icon: 'LuCalculator', t: 'Count the steps of a loop as a function of n and state its best, worst and average case.' },
    { icon: 'LuTrendingUp', t: 'Use O, Ω and Θ to compare algorithms, and confirm a growth rate by timing code with System.nanoTime().' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'This week', t: 'Complexity and memory', s: 'The vocabulary for the whole course: ADTs, references, step counts and Big-O.' },
    { icon: 'LuRepeat', k: 'Week 2', t: 'Recursion and arrays', s: 'Recursion on the call stack, arrays, ArrayList and three array patterns.' },
    { icon: 'LuSearch', k: 'Weeks 3–4', t: 'Search and sort', s: 'Matrices, strings, binary search variants and the sorting family. ST1 syllabus ends in week 4.' },
    { icon: 'LuLink', k: 'Weeks 5–8', t: 'Lists, stacks, queues', s: 'Linked lists and the structures built on them, then the Module 1 mini project.' },
  ],
  body: [
    // ---------------- Session 1 ----------------
    { type: 'divider', n: 1, icon: 'LuBoxes', topics: ['Why programs need data structures', 'Linear vs non-linear, primitive vs non-primitive', 'Abstract data types as Java interfaces', 'Choosing a structure from the operations a problem needs'] },
    {
      type: 'concept', title: 'Same data, different speed',
      lead: 'A data structure is a way of arranging data so that the operations you need are cheap.',
      bullets: [
        'A contact list of 1,00,000 names: an unsorted array finds a name by checking each entry, up to 1,00,000 checks.',
        'Keep the same names sorted and binary search needs at most 17 checks.',
        'Nothing about the data changed. Only the arrangement did, and with it the cost of “find”.',
        'This course is about matching the arrangement to the operations a problem needs most.',
      ],
      visual: { kind: 'split', vertical: true, titles: ['Unsorted: check one by one', 'Sorted: halve each time'], tones: ['bad', 'good'], items: [
        { kind: 'array', values: ['Ravi', 'Asha', 'Neel', 'Kiran', 'Meera'], hot: [4], dim: [], pointers: [{ i: 4, t: '5th check', tone: 'bad' }], indices: false },
        { kind: 'array', values: ['Asha', 'Kiran', 'Meera', 'Neel', 'Ravi'], hot: [2], pointers: [{ i: 2, t: '1st check', tone: 'good' }], indices: false },
      ] },
      notes: 'log2(100000) is about 16.6, so 17 comparisons. Ask the class which arrangement they would use for a phone contacts app and why.',
    },
    {
      type: 'cards', title: 'Four ways to classify a data structure',
      cards: [
        { icon: 'LuHash', head: 'Primitive', text: 'Single values the language provides: int, double, char, boolean. Stored directly, fixed size.' },
        { icon: 'LuLayers', head: 'Non-primitive', text: 'Built from primitives: arrays, strings, lists, trees. In Java these live on the heap as objects.', tone: 'sky' },
        { icon: 'LuArrowRight', head: 'Linear', text: 'Each element has one next element: arrays, linked lists, stacks, queues.', tone: 'good' },
        { icon: 'LuNetwork', head: 'Non-linear', text: 'An element can lead to many others: trees and graphs. Used for hierarchies and networks.', tone: 'warn' },
      ],
    },
    {
      type: 'diagram', title: 'The family tree of data structures',
      visual: { kind: 'boxes', nodes: [
        { id: 'r', x: 38, y: 0, w: 24, h: 15, t: 'Data structures', tone: 'dark' },
        { id: 'p', x: 8, y: 32, w: 24, h: 15, t: 'Primitive', tone: 'soft' },
        { id: 'n', x: 64, y: 32, w: 26, h: 15, t: 'Non-primitive', tone: 'acc' },
        { id: 'p1', x: 4, y: 68, w: 32, h: 20, t: 'int, char', s: 'float, boolean' },
        { id: 'l', x: 44, y: 68, w: 24, h: 20, t: 'Linear', s: 'array, list, stack, queue' },
        { id: 'nl', x: 74, y: 68, w: 24, h: 20, t: 'Non-linear', s: 'tree, graph, heap' },
      ], edges: [{ a: 'r', b: 'p' }, { a: 'r', b: 'n' }, { a: 'p', b: 'p1' }, { a: 'n', b: 'l' }, { a: 'n', b: 'nl' }] },
      side: { head: 'Where we meet them', items: ['Weeks 2–4: arrays and strings', 'Weeks 5–8: linked lists, stacks, queues', 'Module 2: trees, heaps, hashing and graphs'] },
    },
    {
      type: 'code', title: 'An ADT is a contract: write it as an interface', lang: 'java', file: 'IntStack.java',
      code: `public interface IntStack {
    void push(int x);     // add on top
    int pop();            // remove and return top
    int peek();           // read top, no removal
    boolean isEmpty();
    int size();
}

// Any class can honour the contract:
public class ArrayIntStack implements IntStack {
    private int[] data = new int[16];
    private int top = 0;
    public void push(int x) { data[top++] = x; }
    public int pop() { return data[--top]; }
    // ... peek, isEmpty, size
}`,
      points: ['The interface says **what** a stack does. It says nothing about arrays or nodes.', 'Code that uses `IntStack` keeps working if you swap in a linked-list version.', 'Java’s own `List`, `Queue` and `Deque` are ADTs written the same way.', 'Week 6 builds both versions and compares their costs.'],
      notes: 'push here does not grow the array; that is deliberate. Ask what happens on the 17th push and keep the answer for week 2 (dynamic arrays).',
    },
    {
      type: 'table', title: 'Pick the structure from the operations',
      lead: 'Write down the operations a problem repeats most, then choose the structure that makes them cheap.',
      head: ['Problem', 'Operation it repeats', 'Good fit', 'Why'],
      widths: [0.27, 0.25, 0.18, 0.30],
      rows: [
        ['Browser back button', 'Undo the last visit', 'Stack', 'Last in, first out'],
        ['Print queue', 'Serve in arrival order', 'Queue', 'First in, first out'],
        ['Marks of 60 students', 'Read the i-th value', 'Array', 'Index access in one step'],
        ['Playlist with frequent inserts', 'Insert in the middle', 'Linked list', 'No shifting of elements'],
        ['Folder hierarchy', 'Walk parent to child', 'Tree', 'Natural one-to-many shape'],
        ['Username lookup', 'Find by key', 'Hash table', 'Average O(1) search'],
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which of these is a non-linear data structure?', options: ['Queue', 'Array', 'Binary tree', 'Stack'], answer: 2, why: 'In a tree one node can lead to two or more children, so there is no single “next” element.' },
      { q: 'What does a Java interface describe when we use it for an ADT?', options: ['How the data is stored in memory', 'The operations and their meaning', 'How fast each method runs', 'The size of the structure'], answer: 1, why: 'An ADT fixes the operations and their behaviour; the implementing class decides storage and therefore speed.' },
    ] },

    // ---------------- Session 2 ----------------
    { type: 'divider', n: 2, icon: 'LuMemoryStick', topics: ['Stack memory and heap memory', 'References in place of C pointers', 'null and aliasing', 'How the garbage collector reclaims objects'] },
    {
      type: 'diagram', title: 'Where Java keeps your data',
      lead: 'Local variables live in a method’s stack frame. Every object and array lives on the heap.',
      visual: { kind: 'stack', title: 'Stack: frame of main()', frames: [{ t: 'n', s: '3' }, { t: 'marks', s: 'reference' }, { t: 's', s: 'reference' }], hot: 0,
        heap: [{ id: 'a', t: 'int[3]', s: '[72, 85, 90]' }, { id: 's', t: 'Student', s: 'name → "Asha"' }, { id: 'str', t: 'String "Asha"' }],
        refs: [[1, 'a'], [2, 's']], heapRefs: [['s', 'str']] },
      side: { head: 'Read the picture', items: ['`int n = 3;` stores 3 in the frame itself.', '`int[] marks = new int[3];` puts the array on the heap; the frame holds only a reference.', 'When main() returns, its frame disappears in one step.'] },
    },
    {
      type: 'code', title: 'A reference is not the object', lang: 'java', file: 'Alias.java',
      code: `int[] a = {1, 2, 3};
int[] b = a;          // copies the reference
b[0] = 99;
System.out.println(a[0]);   // 99

int[] c = a.clone();  // new array, same values
c[1] = 50;
System.out.println(a[1]);   // still 2

String s1 = new String("hi");
String s2 = new String("hi");
System.out.println(s1 == s2);       // false
System.out.println(s1.equals(s2));  // true`,
      points: ['`b = a` makes two names for **one** array. That is aliasing.', '`clone()` makes a second array, so changes stay separate.', '`==` compares references. `equals()` compares contents.'],
    },
    {
      type: 'concept', title: 'null and the garbage collector',
      lead: 'An object stays alive while some reference can reach it.',
      bullets: [
        '`null` means “refers to nothing”. Calling a method on it throws NullPointerException.',
        'Set the last reference to null, or let it go out of scope, and the object becomes unreachable.',
        'The garbage collector frees unreachable objects on its own schedule. There is no free() in Java.',
        'Data structures must drop references they no longer need, or memory leaks anyway.',
      ],
      visual: { kind: 'stack', title: 'Stack', frames: [{ t: 'p', s: '→ Node 2' }, { t: 'q', s: 'null' }], hot: 0, heapTitle: 'Heap',
        heap: [{ id: 'n1', t: 'Node 1', s: 'unreachable: will be collected', gc: true }, { id: 'n2', t: 'Node 2', s: 'reachable from p' }], refs: [[0, 'n2']] },
    },
    {
      type: 'mistakes', title: 'Memory mistakes that cost marks',
      items: [
        { bad: 'Comparing two strings with `==` and getting false for equal text.', fix: 'Use `s1.equals(s2)` for contents. Keep `==` for primitives and identity checks.' },
        { bad: '`Student[] arr = new Student[5];` then `arr[0].name` throws an exception.', fix: 'The array holds 5 null references. Create each object: `arr[0] = new Student();`' },
        { bad: 'Passing an array to a method and assuming the method works on a copy.', fix: 'The method receives the same reference. Clone it first if the caller’s data must not change.' },
        { bad: '`pop()` leaves the old object in the array slot.', fix: 'Set `data[top] = null` after removing, so the garbage collector can reclaim it.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'After `int[] b = a; b[2] = 7;` what is `a[2]`?', options: ['Its old value', '7', '0', 'It does not compile'], answer: 1, why: 'a and b refer to the same array, so the change through b is visible through a.' },
      { q: 'When can the garbage collector reclaim an object?', options: ['When its method returns', 'When no reference can reach it', 'Every 10 seconds', 'Only when you call System.gc()'], answer: 1, why: 'Reachability decides it. System.gc() is only a request and is never needed for correctness.' },
    ] },
    {
      type: 'lab', title: 'Lab 1–2: memory and timing warm-up', ref: 'Lab 1–2 · M1', time: '2 hours',
      goal: 'Get the tools working and see aliasing and growth with your own eyes.',
      steps: [
        'Set up the JDK; compile and run a class from the terminal with javac and java.',
        'Write Alias.java, predict each printed line, then run it and draw its stack and heap diagram.',
        'Time a single loop and a nested loop with System.nanoTime() for n = 1,000 to 64,000, doubling n.',
        'Tabulate n and both timings; mark where the nested loop becomes slow.',
      ],
      deliver: 'Alias.java, the memory diagram and the timing table, signed off in the lab register.',
      visual: { kind: 'terminal', title: 'Terminal', lines: ['$ javac Timing.java', '$ java Timing', 'n=1000    single=0.02 ms  nested=1.1 ms', 'n=2000    single=0.03 ms  nested=4.3 ms', 'n=4000    single=0.05 ms  nested=17.0 ms', 'n=8000    single=0.09 ms  nested=68.9 ms', '', '# nested time x4 when n doubles'] },
      notes: 'Timings are illustrative; students will see different absolute numbers. The ratio is what matters: about 2x for the single loop, about 4x for the nested loop.',
    },

    // ---------------- Session 3 ----------------
    { type: 'divider', n: 3, icon: 'LuCalculator', topics: ['Counting steps instead of seconds', 'Frequency count of each statement', 'Best, worst and average case', 'Worked example: linear search'] },
    {
      type: 'keyidea', title: 'Why count steps, not seconds',
      statement: 'Seconds depend on the machine. Step counts depend only on the algorithm and n.',
      sub: 'A fast laptop and a slow lab PC disagree on time, but both run the nested loop n² times. That count is what we compare.',
    },
    {
      type: 'code', title: 'Frequency count, line by line', lang: 'java', file: 'SumPairs.java',
      code: `int count = 0;                       // 1
for (int i = 0; i < n; i++) {        // n + 1 tests
    for (int j = 0; j < n; j++) {    // n(n + 1) tests
        if (a[i] + a[j] == target)   // n * n
            count++;                 // at most n * n
    }
}
return count;                        // 1`,
      points: ['Count how many times each line runs, as a function of n.', 'Adding up gives about 3n² + 2n + 3 in the worst case.', 'For large n the n² term dominates; the rest hardly matters.', 'So we say the loop grows as n², written O(n²).'],
      notes: 'Loop tests run one extra time: the test that fails ends the loop. Do not insist students memorise the constants; the point is which term dominates.',
    },
    {
      type: 'table', title: 'Loop patterns and their step counts',
      head: ['Loop shape', 'Runs about', 'Growth'],
      widths: [0.5, 0.28, 0.22],
      rows: [
        ['`for (i = 0; i < n; i++)`', 'n times', 'O(n)'],
        ['`for (i = 0; i < n; i += 2)`', 'n / 2 times', 'O(n)'],
        ['`for (i = 1; i < n; i *= 2)`', 'log₂ n times', 'O(log n)'],
        ['two nested loops, each to n', 'n × n times', 'O(n²)'],
        ['`for (j = i; j < n; j++)` inside a loop on i', 'n(n + 1) / 2 times', 'O(n²)'],
        ['two loops one after the other', 'n + n times', 'O(n)'],
      ],
      note: 'Constant factors (n / 2) and lower terms (+ n) are dropped; nesting multiplies, sequence adds.',
    },
    {
      type: 'diagram', title: 'One algorithm, three cases: linear search',
      visual: { kind: 'array', rows: [
        { label: 'Best case', values: [42, 17, 8, 29, 63, 5, 11, 90], hot: [0], pointers: [{ i: 0, t: 'found at once', tone: 'good' }] },
        { label: 'Worst case', values: [17, 8, 29, 63, 5, 11, 90, 42], hot: [7], pointers: [{ i: 7, t: 'after n checks', tone: 'bad' }] },
      ], caption: 'Searching for 42' },
      side: { head: 'The three cases', items: ['Best: the key is first, 1 comparison.', 'Worst: the key is last or missing, n comparisons.', 'Average: about n / 2 if every position is equally likely.', 'We usually quote the worst case: it is a guarantee.'] },
    },
    {
      type: 'compare', title: 'Best, worst and average: which to report?', vs: false,
      cols: [
        { head: 'Best case', icon: 'LuSmile', tone: 'good', items: ['The luckiest input', 'Linear search: 1 check', 'Rarely useful alone: it promises nothing'] },
        { head: 'Average case', icon: 'LuScale', tone: 'sky', items: ['Expected cost over all inputs', 'Linear search: about n / 2', 'Needs an assumption about the inputs'] },
        { head: 'Worst case', icon: 'LuShieldAlert', tone: 'bad', items: ['The unluckiest input', 'Linear search: n checks', 'The default in exams and interviews'] },
      ],
      verdict: 'Quote the worst case unless asked otherwise, and say which case you mean every time.',
    },

    // ---------------- Session 4 ----------------
    { type: 'divider', n: 4, icon: 'LuTrendingUp', topics: ['Big-O, Big-Omega and Big-Theta', 'The common growth rates', 'Finding the complexity of code', 'Measuring growth with System.nanoTime()'] },
    {
      type: 'concept', title: 'Growth rates pull apart quickly', textW: 4.6,
      lead: 'Big-O describes how cost grows as n grows, ignoring constants.',
      bullets: ['At n = 20 the four curves are close together.', 'By n = 100, n² is already 15 times n log n.', 'Choosing a better growth rate beats buying a faster computer.'],
      visual: { kind: 'chart', type: 'line', title: 'Steps as n grows', xTitle: 'n', yTitle: 'steps', data: [
        { name: 'log n', labels: ['20', '40', '60', '80', '100'], values: [4.3, 5.3, 5.9, 6.3, 6.6] },
        { name: 'n', labels: ['20', '40', '60', '80', '100'], values: [20, 40, 60, 80, 100] },
        { name: 'n log n', labels: ['20', '40', '60', '80', '100'], values: [86, 213, 354, 506, 664] },
        { name: 'n²', labels: ['20', '40', '60', '80', '100'], values: [400, 1600, 3600, 6400, 10000] },
      ] },
    },
    {
      type: 'table', title: 'Three notations, three promises',
      head: ['Notation', 'Read as', 'Promise', 'Linear search'],
      widths: [0.14, 0.2, 0.42, 0.24],
      rows: [
        ['O(g(n))', 'at most', 'Upper bound: cost ≤ c·g(n) for all large n', 'O(n)'],
        ['Ω(g(n))', 'at least', 'Lower bound: cost ≥ c·g(n) for all large n', 'Ω(1)'],
        ['Θ(g(n))', 'exactly', 'Both bounds hold with the same g(n)', 'Θ(n) in the worst case'],
      ],
      note: 'In everyday speech people say O when they mean Θ. In answers, use the one you can justify.',
    },
    {
      type: 'stat', title: 'What growth means at n = 10 lakh',
      lead: 'Steps needed when n = 1,000,000, at roughly 10⁸ simple steps per second:',
      stats: [
        { value: '20', label: 'O(log n): binary search. Instant.' },
        { value: '10⁶', label: 'O(n): one pass. About 0.01 seconds.' },
        { value: '2×10⁷', label: 'O(n log n): good sorting. About 0.2 seconds.' },
        { value: '10¹²', label: 'O(n²): nested loops. About 3 hours.' },
      ],
      note: 'This is why online judges reject O(n²) solutions when n reaches 10⁵ or more.',
    },
    {
      type: 'steps', title: 'Finding Big-O from code', tint: true,
      steps: [
        { head: 'Find the loops', text: 'Mark every loop and recursive call; straight-line code is O(1).' },
        { head: 'Count each loop', text: 'How many times does it run in terms of n? Watch for i *= 2 (log n).' },
        { head: 'Combine', text: 'Nested loops multiply; loops in sequence add.' },
        { head: 'Keep the top term', text: 'Drop constants and lower terms: 3n² + 5n becomes O(n²).' },
      ],
    },
    {
      type: 'code', title: 'Practise on three snippets', lang: 'java', file: 'Snippets.java',
      code: `// A
for (int i = 0; i < n; i++)
    for (int j = 0; j < 100; j++)
        sum++;

// B
for (int i = n; i > 1; i /= 2)
    sum++;

// C
for (int i = 0; i < n; i++)
    for (int j = 0; j < i; j++)
        sum++;`,
      pointsTitle: 'Answers',
      points: ['A is O(n): the inner loop runs 100 times, a constant.', 'B is O(log n): i halves each time.', 'C is O(n²): 0 + 1 + … + (n − 1) = n(n − 1) / 2.'],
      notes: 'Ask for answers before revealing; cover the right column if presenting live.',
    },
    {
      type: 'mistakes', title: 'Complexity mistakes to avoid',
      items: [
        { bad: 'Calling any nested loop O(n²).', fix: 'Count the inner loop. If it runs a fixed 100 times, the total is O(n).' },
        { bad: 'Writing O(2n) or O(n² + n) as a final answer.', fix: 'Drop constants and lower terms: O(n) and O(n²).' },
        { bad: 'Timing once, on a small n, and drawing a conclusion.', fix: 'Time several doubling values of n and compare the ratios.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What is the complexity of `for (i = 1; i < n; i *= 3)`?', options: ['O(n)', 'O(n / 3)', 'O(log n)', 'O(1)'], answer: 2, why: 'i triples each time, so the loop runs about log₃ n times, which is O(log n).' },
      { q: 'A loop runs n² / 2 + 10n times. Its Big-O is:', options: ['O(n² / 2)', 'O(n²)', 'O(10n)', 'O(n³)'], answer: 1, why: 'Drop the constant ½ and the lower term 10n.' },
    ] },
    {
      type: 'lab', title: 'Lab 3–4 preview: rotation and growth', ref: 'Lab 3–4 · M1', time: '2 hours',
      goal: 'Turn step counts into evidence: predict, measure and explain.',
      steps: [
        'Write a method that rotates an array left by k using a temporary array.',
        'Write a second version that rotates one place at a time, k times. Count its steps.',
        'Time both for n = 10⁵ and k = 1, 100, 10,000.',
        'Explain the results using O(n) and O(n·k).',
      ],
      deliver: 'Both methods, the timing table and a three-line explanation in your lab file.',
      visual: { kind: 'array', rows: [
        { label: 'Before', values: [1, 2, 3, 4, 5, 6], hot: [0, 1] },
        { label: 'Left by 2', values: [3, 4, 5, 6, 1, 2], hot: [4, 5] },
      ] },
    },
  ],
  recap: [
    'A data structure is chosen for the operations a problem repeats most.',
    'An ADT is a contract; in Java we write it as an interface and implement it in a class.',
    'Locals live in stack frames; objects and arrays live on the heap and are reached through references.',
    'Count how often each statement runs as a function of n; nesting multiplies and sequence adds.',
    'Big-O keeps only the top term. O(n log n) and O(n²) are worlds apart at n = 10⁶.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Classify ten structures you know as linear or non-linear.', 'Draw stack and heap for `String[] names = new String[3]; names[0] = "A";`'] },
    { level: 'Core', items: ['Find the Big-O of five loop snippets from the lab sheet, with working.', 'Time an O(n) and an O(n²) method for doubling n and plot both.'] },
    { level: 'Stretch', items: ['Write an IntQueue interface and an array-based class for it.', 'Show that n² + 100n is O(n²) by finding c and n₀.'] },
  ],
  next: {
    cards: [
      { icon: 'LuRepeat', k: 'Next week', t: 'Recursion on the call stack, 1D arrays, ArrayList, and the prefix-sum, two-pointer and sliding-window patterns.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 1–2 signed off by the end of this week.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Revise how a method call creates a stack frame. Week 2 starts with recursion.' },
    ],
  },
};
