// Tier 1 · Data Structures and Algorithms, week 1: Diagnostic; complexity. Lectures 1–5.
module.exports = {
  weekTitle: 'Diagnostic and complexity',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Take the diagnostic test and know your baseline score and track for the semester.' },
    { icon: 'LuTerminal', t: 'Compile and run C++ or Java on the coding platform, with fast input and output.' },
    { icon: 'LuLibrary', t: 'Use the core library: dynamic arrays, maps, sets, strings and sorting.' },
    { icon: 'LuGauge', t: 'Find the Big-O time and space of loops, nested loops and logarithmic loops.' },
    { icon: 'LuRuler', t: 'Read a problem’s constraints and pick an algorithm that will pass the time limit.' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'This week', t: 'Diagnostic and complexity', s: 'Baseline, language set-up, library tour, Big-O and constraints.' },
    { icon: 'LuRows3', k: 'Week 2', t: 'Arrays', s: 'Prefix sums, Kadane’s algorithm, 2D arrays. Contest 1.' },
    { icon: 'LuHash', k: 'Week 3', t: 'Strings and hashing', s: 'Frequency counts, hash maps and sets. Contest 2.' },
    { icon: 'LuTrophy', k: 'Weeks 4–16', t: 'Patterns to placement', s: 'Searching, recursion, lists, trees, graphs, DP and mock OAs.' },
  ],
  body: [
    // ---------------- Lecture 1 ----------------
    { type: 'divider', n: 1, icon: 'LuClipboardCheck', topics: ['Why we start with a test', 'What the diagnostic covers', 'Tracks: foundation, core and advanced', 'Setting up your platform account'] },
    {
      type: 'concept', title: 'Why the first lecture is a test',
      lead: 'The diagnostic measures where you start, so every student practises at the right level from week 1.',
      bullets: [
        '**Not graded for marks**: it sets your baseline and your track.',
        '**Three parts**: aptitude, coding and CS fundamentals, in one timed sitting.',
        '**Retaken in week 16** as a mock OA, so you can see your own progress.',
        'Answer honestly. Guessing raises the baseline and puts you on the wrong track.',
      ],
      visual: { kind: 'cycle', center: 'Your track', items: ['Diagnostic', 'Track assigned', 'Weekly practice', 'Contests', 'Mock OA'], hot: 0 },
    },
    {
      type: 'table', title: 'What the diagnostic covers',
      head: ['Part', 'Questions', 'Time', 'What it tells us'],
      widths: [0.2, 0.3, 0.12, 0.38],
      rows: [
        ['Aptitude', 'Quantitative and logical reasoning', '20 min', 'Speed and accuracy under time pressure'],
        ['Coding', '2 problems: one easy, one medium', '45 min', 'Whether you can turn an idea into working code'],
        ['CS fundamentals', 'MCQs on arrays, complexity, OOP, OS basics', '15 min', 'Gaps to fill in the first weeks'],
      ],
      note: 'Recruiter online assessments (OAs) follow the same shape: aptitude, coding and MCQs.',
    },
    {
      type: 'cards', title: 'Three tracks, one syllabus',
      lead: 'Everyone covers the same topics. The track decides the difficulty of your practice sets.',
      cards: [
        { icon: 'LuSprout', head: 'Foundation', text: 'Easy problems first, worked examples, extra drills on syntax and loops.', tone: 'good' },
        { icon: 'LuDumbbell', head: 'Core', text: 'Easy to medium problems; one contest a fortnight in recruiter format.', tone: 'acc' },
        { icon: 'LuMountain', head: 'Advanced', text: 'Medium to hard problems, company-tagged sets and harder contest problems.', tone: 'warn' },
      ],
    },
    {
      type: 'steps', title: 'After the test: set up for the semester',
      steps: [
        { icon: 'LuUserPlus', head: 'Create accounts', text: 'Coding-platform account with your college e-mail; join the course group.' },
        { icon: 'LuSettings', head: 'Pick a language', text: 'C++ or Java for the whole course. Pick one and stay with it.' },
        { icon: 'LuNotebookPen', head: 'Start a log', text: 'One line per problem: name, pattern, time taken, mistake made.' },
        { icon: 'LuRefreshCw', head: 'Re-solve', text: 'Re-solve the hardest test question untimed, then compare.' },
      ],
    },
    // ---------------- Lecture 2 ----------------
    { type: 'divider', n: 2, icon: 'LuTerminal', topics: ['Choosing C++ or Java for OAs', 'Compile, run and submit on the platform', 'Reading input until the end', 'Fast input and output'] },
    {
      type: 'compare', title: 'C++ or Java for online assessments?', vs: true,
      cols: [
        { head: 'C++', icon: 'LuZap', tone: 'acc', items: ['Fastest run times; most OA editorials use it', 'STL: vector, map, set, sort in one header', 'Watch for integer overflow and undefined behaviour'] },
        { head: 'Java', icon: 'LuCoffee', tone: 'acc', items: ['Safer: bounds checks and clear exceptions', 'Collections: ArrayList, HashMap, TreeSet', 'Slower I/O unless you use a fast reader'] },
      ],
      verdict: 'Both pass every OA in this course. Choose the one you already write fastest.',
    },
    {
      type: 'code', title: 'Fast I/O in C++', lang: 'cpp', file: 'main.cpp',
      code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);  // unhook from C stdio
    cin.tie(nullptr);             // no flush before cin
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    long long sum = 0;
    for (auto x : a) sum += x;
    cout << sum << '\\n';           // '\\n', not endl
}`,
      points: ['Two lines at the top make cin and cout fast.', 'endl flushes every time; \'\\n\' does not.', 'long long holds sums up to about 9 × 10¹⁸.', 'Reading 10⁶ numbers this way takes well under a second.'],
    },
    {
      type: 'code', title: 'Fast I/O in Java', lang: 'java', file: 'Main.java',
      code: `import java.io.*;
import java.util.*;

public class Main {
  public static void main(String[] args) throws IOException {
    BufferedReader br = new BufferedReader(
        new InputStreamReader(System.in));
    int n = Integer.parseInt(br.readLine().trim());
    StringTokenizer st = new StringTokenizer(br.readLine());
    long sum = 0;
    for (int i = 0; i < n; i++)
      sum += Long.parseLong(st.nextToken());
    PrintWriter out = new PrintWriter(System.out);
    out.println(sum);
    out.flush();                  // nothing prints without it
  }
}`,
      points: ['Scanner is easy but slow for large inputs.', 'BufferedReader reads a line; StringTokenizer splits it.', 'PrintWriter buffers output; call flush() at the end.', 'The class must be called Main on most platforms.'],
    },
    {
      type: 'diagram', title: 'What happens when you press Submit',
      visual: { kind: 'flow', steps: [
        { t: 'Your code', s: 'one file', tone: 'soft' },
        { t: 'Compile', s: 'errors stop here' },
        { t: 'Run on tests', s: 'hidden inputs' },
        { t: 'Compare output', s: 'exact match' },
        { t: 'Verdict', s: 'AC, WA, TLE, RE', tone: 'acc' },
      ], caption: 'Each hidden test runs with a time limit (often 1–2 s) and a memory limit (often 256 MB).' },
      side: { head: 'Verdicts to know', items: ['**AC**: accepted on every test.', '**WA**: wrong answer on some test.', '**TLE**: too slow; usually the algorithm, not the I/O.', '**RE**: crash, such as index out of range or divide by zero.'] },
    },
    {
      type: 'mistakes', title: 'Set-up mistakes that cost marks',
      items: [
        { bad: 'Printing extra text such as "Enter n:" in an OA.', fix: 'Print only what the problem asks, in the exact format.' },
        { bad: 'Using endl or System.out.println in a loop of 10⁵ lines.', fix: 'Use \'\\n\' in C++; a PrintWriter or StringBuilder in Java.' },
        { bad: 'Storing a sum of 10⁵ values up to 10⁹ in an int.', fix: 'Use long long or long for sums and products.' },
        { bad: 'Naming the Java class Solution when the judge expects Main.', fix: 'Read the platform’s rules once and keep a template.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'A program gives the right answer on samples but TLE on hidden tests. The most likely cause is:', options: ['A slow algorithm', 'A missing newline', 'A compile warning', 'The wrong class name'], answer: 0, why: 'TLE means too slow; the algorithm is almost always the cause.' },
        { q: 'Which line makes C++ cin and cout faster?', options: ['#include <iostream>', 'ios::sync_with_stdio(false);', 'using namespace std;', 'return 0;'], answer: 1, why: 'It unhooks C++ streams from C stdio, removing the sync cost.' },
      ],
    },
    // ---------------- Lecture 3 ----------------
    { type: 'divider', n: 3, icon: 'LuLibrary', topics: ['Dynamic arrays', 'Maps and sets: hashed and ordered', 'Strings', 'Sorting with custom order'] },
    {
      type: 'table', title: 'The library you will use every week',
      head: ['Need', 'C++ (STL)', 'Java (Collections)', 'Typical cost'],
      widths: [0.22, 0.26, 0.28, 0.24],
      rows: [
        ['Dynamic array', '`vector<int>`', '`ArrayList<Integer>`', 'Index O(1); append O(1) amortised'],
        ['Hash map', '`unordered_map<K,V>`', '`HashMap<K,V>`', 'Average O(1) per operation'],
        ['Ordered map', '`map<K,V>`', '`TreeMap<K,V>`', 'O(log n); keys kept sorted'],
        ['Hash set', '`unordered_set<T>`', '`HashSet<T>`', 'Average O(1)'],
        ['Ordered set', '`set<T>`', '`TreeSet<T>`', 'O(log n); min, max, floor'],
        ['Sort', '`sort(a.begin(), a.end())`', '`Collections.sort(list)`', 'O(n log n)'],
      ],
      note: 'Pick hashed when you only need lookup; pick ordered when you need sorted order or the nearest key.',
    },
    {
      type: 'code', title: 'Counting with a map (C++)', lang: 'cpp', file: 'count.cpp',
      code: `vector<string> words = {"ravi", "asha", "ravi",
                         "neel", "asha", "ravi"};
unordered_map<string, int> freq;
for (auto &w : words) freq[w]++;   // missing key starts at 0

for (auto &[w, c] : freq)
    cout << w << ' ' << c << '\\n';
// ravi 3, asha 2, neel 1 (in any order)

set<int> s = {5, 1, 9, 1};          // {1, 5, 9}
cout << *s.begin() << '\\n';        // 1, the smallest`,
      points: ['freq[w]++ creates the key with value 0 if it is new.', 'unordered_map has no order; map would print a, n, r.', 'A set drops duplicates and keeps values sorted.', 'Each operation is about O(1) for hashed, O(log n) for ordered.'],
    },
    {
      type: 'code', title: 'The same tasks in Java', lang: 'java', file: 'Count.java',
      code: `String[] words = {"ravi", "asha", "ravi",
                  "neel", "asha", "ravi"};
Map<String, Integer> freq = new HashMap<>();
for (String w : words)
  freq.merge(w, 1, Integer::sum);   // add 1, or start at 1

System.out.println(freq);  // {neel=1, ravi=3, asha=2}

TreeSet<Integer> s = new TreeSet<>(List.of(5, 1, 9));
System.out.println(s.first());      // 1
System.out.println(s.ceiling(6));   // 9: smallest >= 6`,
      points: ['merge() is the short way to count.', 'HashMap order is not guaranteed; TreeMap sorts keys.', 'ceiling, floor, first and last make TreeSet useful.', 'Collections store objects: int becomes Integer.'],
    },
    {
      type: 'code', title: 'Sorting with your own order', lang: 'cpp', file: 'sort.cpp',
      code: `struct Student { string name; int marks; };
vector<Student> v = {{"Kiran", 82}, {"Meera", 95},
                     {"Asha", 82}, {"Neel", 70}};

// highest marks first; ties by name A to Z
sort(v.begin(), v.end(), [](auto &a, auto &b) {
    if (a.marks != b.marks) return a.marks > b.marks;
    return a.name < b.name;
});
// Meera 95, Asha 82, Kiran 82, Neel 70

// Java: list.sort(Comparator.comparingInt((Student s)
//     -> -s.marks).thenComparing(s -> s.name));`,
      points: ['The comparator returns true when a must come before b.', 'Break ties explicitly so the order is predictable.', 'Never return true for equal items: a < b, not a <= b.', 'Sorting costs O(n log n) comparisons.'],
    },
    {
      type: 'compare', title: 'Hashed or ordered?', vs: true,
      cols: [
        { head: 'Hashed (unordered_map, HashMap)', icon: 'LuHash', tone: 'acc', items: ['O(1) average lookup, insert, delete', 'No order when you iterate', 'Best for counting and "seen before?"'] },
        { head: 'Ordered (map, TreeMap)', icon: 'LuArrowDownWideNarrow', tone: 'acc', items: ['O(log n) per operation', 'Iterates in sorted key order', 'Best for nearest key, ranges, min and max'] },
      ],
      verdict: 'Default to hashed. Switch to ordered only when the problem needs order.',
    },
    // ---------------- Lecture 4 ----------------
    { type: 'divider', n: 4, icon: 'LuGauge', topics: ['Why we count steps, not seconds', 'Big-O, Big-Theta and Big-Omega', 'Costing loops and nested loops', 'Logarithmic loops; space complexity'] },
    {
      type: 'keyidea', icon: 'LuGauge', title: 'Key idea',
      statement: 'Big-O describes how the number of steps grows as the input grows, ignoring constants and small terms.',
      sub: 'A laptop and a lab PC give different times for the same code, but both run the same number of steps.',
    },
    {
      type: 'diagram', title: 'Growth rates, side by side',
      visual: { kind: 'chart', type: 'line', title: 'Steps as n grows', xTitle: 'n', yTitle: 'steps', data: [
        { name: 'log n', labels: ['10', '20', '30', '40', '50'], values: [3, 4, 5, 5, 6] },
        { name: 'n', labels: ['10', '20', '30', '40', '50'], values: [10, 20, 30, 40, 50] },
        { name: 'n log n', labels: ['10', '20', '30', '40', '50'], values: [33, 86, 147, 213, 282] },
        { name: 'n²', labels: ['10', '20', '30', '40', '50'], values: [100, 400, 900, 1600, 2500] },
      ], legend: true },
      side: { head: 'Read it as', items: ['Doubling n doubles O(n) work.', 'Doubling n quadruples O(n²) work.', 'O(log n) barely moves: 50 items, 6 steps.', 'n log n sits just above n: the cost of good sorting.'] },
    },
    {
      type: 'table', title: 'Three notations, three promises',
      head: ['Notation', 'Says', 'Example for linear search'],
      widths: [0.18, 0.42, 0.4],
      rows: [
        ['O (Big-O)', 'Grows **no faster** than: an upper bound', 'O(n): never more than n checks'],
        ['Ω (Big-Omega)', 'Grows **at least** as fast as: a lower bound', 'Ω(1): the first item may match'],
        ['Θ (Big-Theta)', 'Grows **exactly** as fast as: both bounds', 'Θ(n) in the worst case'],
      ],
      note: 'Interviews and OAs say “Big-O” and mean the worst case. Use that unless asked otherwise.',
    },
    {
      type: 'code', title: 'Costing loops, line by line', lang: 'cpp', file: 'loops.cpp',
      code: `for (int i = 0; i < n; i++)          // n times
    total += a[i];                     // O(n)

for (int i = 0; i < n; i++)          // n times
    for (int j = 0; j < n; j++)      //   n times each
        cnt++;                         // O(n²)

for (int i = 0; i < n; i++)          // n times
    for (int j = i + 1; j < n; j++)  //   n-1, n-2, ... 0
        cnt++;                         // n(n-1)/2 → O(n²)

for (int i = 1; i < n; i *= 2)       // i = 1, 2, 4, 8 ...
    cnt++;                             // O(log n)`,
      points: ['A single loop over n items is O(n).', 'Nested loops multiply: n × n = O(n²).', 'The triangle loop is half of n², still O(n²).', 'Doubling i reaches n in log₂ n steps.'],
    },
    {
      type: 'diagram', title: 'Why doubling gives log n',
      visual: { kind: 'array', values: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], hot: [0, 1, 3, 7, 15], indices: false,
        pointers: [{ i: 0, t: 'step 1' }, { i: 1, t: '2' }, { i: 3, t: '3' }, { i: 7, t: '4' }, { i: 15, t: '5' }],
        caption: 'i = 1, 2, 4, 8, 16: n = 16 takes 5 steps, log₂ 16 + 1.' },
      side: { head: 'The pattern', items: ['Multiplying or dividing by 2 each time → O(log n).', 'Binary search halves the range: O(log n).', 'n = 10⁹ needs only about 30 steps.'] },
    },
    {
      type: 'table', title: 'Space complexity: the memory you add',
      head: ['Code does', 'Extra space', 'Why'],
      widths: [0.4, 0.18, 0.42],
      rows: [
        ['A few counters and indices', 'O(1)', 'Same memory whatever n is'],
        ['Copy of the input array', 'O(n)', 'One new slot per element'],
        ['n × n grid or table', 'O(n²)', 'Rows times columns'],
        ['Recursion n levels deep', 'O(n)', 'One stack frame per call'],
      ],
      note: 'The input itself is usually not counted. Say “O(1) extra space” to be precise.',
    },
    {
      type: 'quiz', questions: [
        { q: 'for (i = n; i > 1; i /= 2) runs how many times?', options: ['n', 'n / 2', 'about log₂ n', 'n²'], answer: 2, why: 'Halving n each step reaches 1 after about log₂ n steps.' },
        { q: 'Two separate loops, each over n items, one after the other, cost:', options: ['O(n²)', 'O(2n) = O(n)', 'O(log n)', 'O(n log n)'], answer: 1, why: 'Loops in sequence add: n + n = 2n, which is O(n).' },
      ],
    },
    // ---------------- Lecture 5 ----------------
    { type: 'divider', n: 5, icon: 'LuRuler', topics: ['About 10⁸ simple steps per second', 'From n to the complexity you can afford', 'Recurrences for recursive code', 'The warm-up problem set'] },
    {
      type: 'stat', title: 'The number to remember',
      lead: 'A judge runs about 10⁸ simple operations per second. Divide by your complexity to see if you pass.',
      stats: [
        { value: '10⁸', label: 'simple steps per second, roughly, on a typical judge' },
        { value: '10¹⁰', label: 'steps for O(n²) at n = 10⁵: about 100 seconds, so TLE' },
        { value: '1.7 × 10⁶', label: 'steps for O(n log n) at n = 10⁵: a few milliseconds' },
      ],
      note: 'Estimates are illustrative; real speed depends on the judge and the language.',
    },
    {
      type: 'table', title: 'Read the constraints, choose the algorithm',
      head: ['Largest n', 'Complexity that passes', 'Typical technique'],
      widths: [0.2, 0.3, 0.5],
      rows: [
        ['n ≤ 10–12', 'O(n!) or O(2ⁿ · n)', 'Try every order or subset'],
        ['n ≤ 20–25', 'O(2ⁿ)', 'Subsets, bitmask'],
        ['n ≤ 500', 'O(n³)', 'Three nested loops, small DP'],
        ['n ≤ 5,000', 'O(n²)', 'Two nested loops, 2D DP'],
        ['n ≤ 10⁵ to 10⁶', 'O(n log n) or O(n)', 'Sorting, binary search, hashing, two pointers'],
        ['n ≤ 10⁹ or more', 'O(log n) or O(1)', 'Binary search on the answer, maths'],
      ],
      note: 'Read the constraints before you design anything. They tell you which family of solutions to aim for.',
      firstBold: true,
    },
    {
      type: 'concept', title: 'The cost of recursive code: write a recurrence',
      lead: 'For recursion, write the cost of one call in terms of the calls it makes.',
      bullets: [
        '**T(n) = T(n − 1) + O(1)**: one smaller call, constant work → O(n). Example: factorial.',
        '**T(n) = T(n / 2) + O(1)**: halve each time → O(log n). Example: binary search.',
        '**T(n) = 2T(n / 2) + O(n)**: two halves plus a linear merge → O(n log n). Example: merge sort.',
        '**T(n) = 2T(n − 1) + O(1)**: two smaller calls each time → O(2ⁿ). Example: naive Fibonacci.',
      ],
      visual: { kind: 'tree', nodes: ['f(4)', 'f(3)', 'f(2)', 'f(2)', 'f(1)', 'f(1)', 'f(0)'], hot: [0], soft: [3], caption: 'Naive Fibonacci repeats work: f(2) is computed twice.' },
    },
    {
      type: 'steps', title: 'A routine for every problem',
      steps: [
        { icon: 'LuBookOpen', head: 'Read', text: 'Input, output and the limits. Note the largest n.' },
        { icon: 'LuCalculator', head: 'Budget', text: 'From n, decide which complexity can pass.' },
        { icon: 'LuLightbulb', head: 'Design', text: 'Brute force first, then improve until it fits the budget.' },
        { icon: 'LuBug', head: 'Test', text: 'Samples, then edge cases: n = 1, all equal, largest values.' },
      ],
    },
    {
      type: 'lab', title: 'Warm-up set: complexity and constraints', ref: 'L4–L5 practice', time: '2 lectures',
      goal: 'Practise costing code and choosing an algorithm from constraints.',
      steps: [
        'Write the Big-O of 10 code snippets your trainer shares; justify each in one line.',
        'Time an O(n) loop and an O(n²) loop for n = 10³, 10⁴ and 10⁵; tabulate the results.',
        'For 5 problem statements, write the largest n and the complexity that will pass.',
        'Solve the warm-up problems on the platform with fast I/O.',
      ],
      deliver: 'Snippet answers, the timing table and accepted warm-up submissions.',
      visual: { kind: 'terminal', title: 'timing', lines: ['$ ./timing', 'n=1000     linear 0.00s  nested 0.00s', 'n=10000    linear 0.00s  nested 0.08s', 'n=100000   linear 0.00s  nested 7.9s', '', '# nested ×100 when n ×10'] },
    },
    {
      type: 'mistakes', title: 'Complexity mistakes',
      items: [
        { bad: 'Calling a.size() or s.length() inside a loop and calling the loop O(n²).', fix: 'Both are O(1). Count what the loop body really does.' },
        { bad: 'Missing a hidden loop: string concatenation or list.contains() in a loop.', fix: 'Library calls have costs too. contains() on a list is O(n).' },
        { bad: 'Saying O(2n) or O(n² + n).', fix: 'Drop constants and smaller terms: O(n), O(n²).' },
        { bad: 'Ignoring the constraints and coding the first idea.', fix: 'Check n first. An O(n²) idea for n = 10⁵ will TLE.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'n ≤ 2 × 10⁵. Which complexity is safe?', options: ['O(n²)', 'O(n log n)', 'O(2ⁿ)', 'O(n³)'], answer: 1, why: 'n log n is about 3.5 × 10⁶ steps; n² would be 4 × 10¹⁰.' },
        { q: 'T(n) = 2T(n / 2) + O(n) solves to:', options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(n²)'], answer: 2, why: 'log n levels, each doing O(n) work in total.' },
      ],
    },
  ],
  recap: [
    'The diagnostic sets your baseline and track; you retake it as a mock OA in week 16.',
    'Pick C++ or Java and keep a fast-I/O template; print only what the problem asks.',
    'Use hashed maps and sets by default, ordered ones when you need sorted keys.',
    'Big-O counts steps: loops add in sequence and multiply when nested; halving gives log n.',
    'Read the constraints first: about 10⁸ steps a second decides which complexity passes.',
  ],
  practice: [
    { level: 'Warm-up', items: ['5 input/output drills under time limits.', 'Write the Big-O of 5 more snippets, including recursive ones.'] },
    { level: 'Core', items: ['5 library exercises: counting, sorting with a comparator, nearest key.', 'Finish the warm-up set with fast I/O.'] },
    { level: 'Stretch', items: ['2 warm-up problems with tight constraints.', 'Explain why naive Fibonacci is O(2ⁿ) using a recursion tree.'] },
  ],
  next: {
    cards: [
      { icon: 'LuRows3', k: 'Next week', t: 'Arrays: in-place updates, prefix sums, Kadane’s algorithm and 2D arrays.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Diagnostic score recorded and your track assigned.' },
      { icon: 'LuTrophy', k: 'Coming up', t: 'Contest 1 in lecture 10: a 60-minute timed contest in recruiter format.' },
    ],
  },
};
