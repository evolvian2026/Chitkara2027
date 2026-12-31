// Tier 1 · Data Structures and Algorithms, week 6: Recursion, backtracking. Lectures 26–30.
module.exports = {
  weekTitle: 'Recursion, backtracking',
  outcomes: [
    { icon: 'LuRepeat', t: 'Write a recursive function with a correct base case, and trace it with a recursion tree.' },
    { icon: 'LuLayers', t: 'Explain the call stack, and why deep recursion can overflow it.' },
    { icon: 'LuListTree', t: 'Generate all subsets, subsequences and permutations, with and without duplicates.' },
    { icon: 'LuCrown', t: 'Solve combination sum, N-Queens and rat in a maze with backtracking and pruning.' },
    { icon: 'LuTrophy', t: 'Sit Contest 5 and upsolve every problem you missed.' },
  ],
  roadmap: [
    { icon: 'LuSearch', k: 'Week 5', t: 'Searching and sorting', s: 'Binary search, search on the answer, sorts.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Recursion, backtracking', s: 'Recursion trees, subsets, permutations, N-Queens.' },
    { icon: 'LuLink', k: 'Week 7', t: 'Linked lists', s: 'Reversal, cycles, merging, fast and slow pointers.' },
    { icon: 'LuTrophy', k: 'Weeks 8–16', t: 'Patterns to placement', s: 'Stacks, trees, graphs, DP, mocks.' },
  ],
  body: [
    // ---------------- Lecture 26 ----------------
    { type: 'divider', n: 26, icon: 'LuRepeat', topics: ['Base case and recursive case', 'Recursion trees', 'The call stack', 'Fast power'] },
    {
      type: 'keyidea', icon: 'LuRepeat', title: 'Recursion: solve a smaller copy of the same problem',
      statement: 'Trust that the function works for n − 1, use that answer to build the answer for n, and stop at a case small enough to answer directly.',
      sub: 'Two parts, always: a base case that stops, and a recursive case that moves towards it.',
    },
    {
      type: 'code', title: 'Factorial: the smallest recursive function', lang: 'java', file: 'Factorial.java',
      code: `static long factorial(int n) {
    if (n <= 1) return 1;            // base case
    return n * factorial(n - 1);     // smaller copy
}
// factorial(4)
//   = 4 * factorial(3)
//   = 4 * 3 * factorial(2)
//   = 4 * 3 * 2 * factorial(1)
//   = 4 * 3 * 2 * 1 = 24`,
      points: ['The base case stops the calls.', 'Each call works on a smaller n.', 'Missing base case: StackOverflowError.', 'long overflows after 20!; use BigInteger beyond.'],
    },
    {
      type: 'diagram', title: 'The call stack for factorial(4)',
      visual: { kind: 'stack', title: 'Call stack (top first)', frames: [{ t: 'factorial(1)', s: 'returns 1' }, { t: 'factorial(2)', s: 'waits: 2 × ?' }, { t: 'factorial(3)', s: 'waits: 3 × ?' }, { t: 'factorial(4)', s: 'waits: 4 × ?' }, { t: 'main()', s: 'waits' }], hot: 0, caption: 'Each call gets a stack frame until the base case returns.' },
      side: { head: 'What the stack holds', items: ['Each call’s parameters and local variables.', 'Frames pop in reverse order as answers return.', 'Depth n means O(n) stack space.', 'Default Java stack: a few thousand to tens of thousands of frames.'] },
    },
    {
      type: 'diagram', title: 'Recursion tree for naive Fibonacci',
      visual: { kind: 'tree', nodes: ['f(5)', 'f(4)', 'f(3)', 'f(3)', 'f(2)', 'f(2)', 'f(1)'], hot: [0], soft: [3, 5], caption: 'f(5) makes 15 calls; f(3) and f(2) are computed again and again.' },
      side: { head: 'Reading the tree', items: ['Each node is one call; children are its recursive calls.', 'Two children per node: about 2ⁿ calls.', 'Repeated subtrees mean wasted work.', 'Week 13 fixes this with memoisation.'] },
    },
    {
      type: 'code', title: 'Fast power: halve the exponent', lang: 'cpp', file: 'fast_power.cpp',
      code: `// x^n in O(log n) multiplications
long long power(long long x, long long n, long long mod) {
    if (n == 0) return 1;
    long long half = power(x, n / 2, mod);
    long long res = half * half % mod;
    if (n % 2 == 1) res = res * x % mod;
    return res;
}
// power(2, 10, 1e9 + 7) = 1024
// 2^10 = (2^5)^2, 2^5 = 2 * (2^2)^2, ...`,
      points: ['Compute the half once, then square it.', 'O(log n) instead of O(n).', 'Calling power(x, n / 2) twice would be O(n) again.', 'Used in modular inverse and hashing.'],
    },
    {
      type: 'steps', title: 'Writing any recursive function',
      steps: [
        { icon: 'LuTarget', head: 'Define it in words', text: '“sum(a, i) returns the sum of a[i..n−1].”' },
        { icon: 'LuCircleStop', head: 'Base case', text: 'The smallest input you can answer directly.' },
        { icon: 'LuRepeat', head: 'Recursive case', text: 'Use the answer for a smaller input.' },
        { icon: 'LuListChecks', head: 'Check progress', text: 'Every call must move closer to the base case.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'How many calls does naive fib(5) make in total?', options: ['5', '9', '15', '32'], answer: 2, why: 'calls(n) = calls(n−1) + calls(n−2) + 1: 1, 1, 3, 5, 9, 15.' },
        { q: 'Why does fast power compute half only once?', options: ['Style', 'Calling it twice doubles the calls and loses the O(log n) speed-up', 'To save memory only', 'Java requires it'], answer: 1, why: 'Two calls per level gives n calls again.' },
      ],
    },
    // ---------------- Lecture 27 ----------------
    { type: 'divider', n: 27, icon: 'LuListTree', topics: ['Recursion on arrays', 'Checking if an array is sorted', 'Reversing a string recursively', 'Pick or skip: subsequences'] },
    {
      type: 'code', title: 'Recursion on an array: index as the shrinking input', lang: 'java', file: 'ArrayRec.java',
      code: `// is a[i..n-1] sorted?
static boolean isSorted(int[] a, int i) {
    if (i >= a.length - 1) return true;          // 0 or 1 item
    return a[i] <= a[i + 1] && isSorted(a, i + 1);
}
// sum of a[i..n-1]
static int sum(int[] a, int i) {
    if (i == a.length) return 0;
    return a[i] + sum(a, i + 1);
}`,
      points: ['Pass an index instead of copying the array.', 'Copying sub-arrays makes it O(n²).', 'The base case is the empty or one-item range.', 'Same shape as a loop, written as a definition.'],
    },
    {
      type: 'code', title: 'Reverse a string with two indices', lang: 'cpp', file: 'reverse.cpp',
      code: `void reverseRec(string& s, int l, int r) {
    if (l >= r) return;               // met in the middle
    swap(s[l], s[r]);
    reverseRec(s, l + 1, r - 1);
}
bool isPalindrome(const string& s, int l, int r) {
    if (l >= r) return true;
    return s[l] == s[r] && isPalindrome(s, l + 1, r - 1);
}
// reverseRec("recursion") -> "noisrucer"`,
      points: ['Two pointers from week 4, written recursively.', 'Depth n / 2: fine for short strings.', 'For 10⁶ characters, use the loop.', 'Pass by reference: no copies.'],
    },
    {
      type: 'diagram', title: 'Subsequences: pick or skip each character',
      visual: { kind: 'tree', nodes: ['""', '""', '"a"', '""', '"b"', '"a"', '"ab"'], hot: [3, 4, 5, 6], labels: ['start', 'skip a', 'pick a', 'skip b', 'pick b', 'skip b', 'pick b'] },
      side: { head: '"ab" has 4 subsequences', items: ['At each character: two choices.', 'Leaves are the answers: "", "b", "a", "ab".', 'n characters give 2ⁿ subsequences.', 'This tree is the template for subsets.'] },
    },
    {
      type: 'code', title: 'Print every subsequence', lang: 'cpp', file: 'subsequences.cpp',
      code: `void subseq(const string& s, int i, string& cur, vector<string>& out) {
    if (i == (int)s.size()) { out.push_back(cur); return; }
    subseq(s, i + 1, cur, out);        // skip s[i]
    cur.push_back(s[i]);
    subseq(s, i + 1, cur, out);        // pick s[i]
    cur.pop_back();                    // undo the choice
}
// "abc" -> "", "c", "b", "bc", "a", "ac", "ab", "abc"`,
      codeW: 8.6,
      points: ['One shared cur string: push, recurse, pop.', 'The pop is the “undo” of backtracking.', '2ⁿ results, each up to n long: O(n · 2ⁿ).', 'n ≤ 20 is the usual limit.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'A string of length 10 has how many subsequences, including the empty one?', options: ['10', '100', '1,024', '3,628,800'], answer: 2, why: 'Two choices per character: 2¹⁰ = 1,024.' },
        { q: 'Why pass an index rather than a.subarray(1) in recursive array code?', options: ['It is shorter', 'Copying the rest of the array each call makes it O(n²)', 'Java has no subarray', 'Indices are faster to type'], answer: 1, why: 'Each copy is O(n), repeated n times.' },
      ],
    },
    // ---------------- Lecture 28 ----------------
    { type: 'divider', n: 28, icon: 'LuShuffle', topics: ['All subsets', 'Subsets with duplicates', 'All permutations', 'Permutations with duplicates'] },
    {
      type: 'code', title: 'Subsets with a loop of choices', lang: 'java', file: 'Subsets.java',
      code: `static void subsets(int[] a, int start, List<Integer> cur,
                    List<List<Integer>> out) {
    out.add(new ArrayList<>(cur));            // every node is a subset
    for (int i = start; i < a.length; i++) {
        cur.add(a[i]);
        subsets(a, i + 1, cur, out);
        cur.remove(cur.size() - 1);           // backtrack
    }
}
// [1, 2, 3] -> [], [1], [1,2], [1,2,3], [1,3], [2], [2,3], [3]`,
      codeW: 8.4,
      points: ['Every call adds the current subset.', 'start stops reuse and stops reordering.', 'Copy cur when saving: it keeps changing.', '8 subsets for 3 items.'],
    },
    {
      type: 'compare', title: 'Handling duplicates: [1, 2, 2]',
      cols: [
        { head: 'Without care', icon: 'LuX', tone: 'bad', items: ['[2] appears twice', '[1, 2] appears twice', '8 results, only 6 distinct', 'A set of lists hides the bug but is slow'] },
        { head: 'Sort, then skip', icon: 'LuCheck', tone: 'good', items: ['Sort so equal values sit together', 'In the loop: if i > start and a[i] == a[i−1], skip', 'Each value chosen once per level', '6 distinct subsets, no extra set'] },
      ],
      verdict: 'The same “sort, then skip equal neighbours at the same level” trick works for subsets, combinations and permutations.',
    },
    {
      type: 'code', title: 'Permutations by swapping', lang: 'cpp', file: 'permutations.cpp',
      code: `void permute(vector<int>& a, int i, vector<vector<int>>& out) {
    if (i == (int)a.size()) { out.push_back(a); return; }
    for (int j = i; j < (int)a.size(); j++) {
        swap(a[i], a[j]);          // choose a[j] for position i
        permute(a, i + 1, out);
        swap(a[i], a[j]);          // undo
    }
}
// [1, 2, 3] -> 6 permutations`,
      points: ['Position i takes each remaining value in turn.', 'Swap back so the next choice starts clean.', 'n! results: n ≤ 8 or 9 in contests.', 'Alternative: a used[] array and a cur list.'],
    },
    {
      type: 'code', title: 'Permutations with duplicates: a used[] array', lang: 'java', file: 'PermDup.java',
      code: `// a must be sorted first
static void permute(int[] a, boolean[] used, List<Integer> cur,
                    List<List<Integer>> out) {
    if (cur.size() == a.length) { out.add(new ArrayList<>(cur)); return; }
    for (int i = 0; i < a.length; i++) {
        if (used[i]) continue;
        if (i > 0 && a[i] == a[i - 1] && !used[i - 1]) continue;
        used[i] = true; cur.add(a[i]);
        permute(a, used, cur, out);
        used[i] = false; cur.remove(cur.size() - 1);
    }
}
// [1, 1, 2] -> [1,1,2], [1,2,1], [2,1,1]`,
      codeW: 8.6,
      points: ['Equal values are used in index order only.', 'That removes the repeats at the source.', '3 results instead of 6.', 'Asked often in interviews.'],
    },
    {
      type: 'table', title: 'How big does the output get?',
      head: ['Problem', 'Results for n items', 'n = 10', 'Practical limit'],
      widths: [0.28, 0.26, 0.2, 0.26],
      firstBold: true,
      rows: [
        ['Subsets', '2ⁿ', '1,024', 'n ≤ 20'],
        ['Permutations', 'n!', '3,628,800', 'n ≤ 9'],
        ['Choose k of n', 'n! / (k! (n−k)!)', '252 (k = 5)', 'depends on k'],
        ['Binary strings', '2ⁿ', '1,024', 'n ≤ 20'],
      ],
      note: 'If n is much larger than these limits, the problem wants a smarter idea, not full enumeration.',
    },
    {
      type: 'quiz', questions: [
        { q: 'How many distinct permutations does [1, 1, 2] have?', options: ['2', '3', '6', '9'], answer: 1, why: '3! / 2! = 3.' },
        { q: 'Why copy cur into a new list when saving a subset?', options: ['Lists are immutable', 'cur keeps changing as we backtrack, so saved references would change too', 'To sort it', 'Copying is faster'], answer: 1, why: 'Without a copy every saved entry points to the same list.' },
      ],
    },
    // ---------------- Lecture 29 ----------------
    { type: 'divider', n: 29, icon: 'LuCrown', topics: ['Choose, explore, undo', 'Combination sum', 'N-Queens', 'Rat in a maze and pruning'] },
    {
      type: 'diagram', title: 'Backtracking: choose, explore, undo',
      visual: { kind: 'cycle', items: [{ t: 'Choose', s: 'Make one choice' }, { t: 'Check', s: 'Is it still valid?' }, { t: 'Explore', s: 'Recurse deeper' }, { t: 'Undo', s: 'Take the choice back' }], center: 'Backtrack' },
      side: { head: 'Why it is faster than brute force', items: ['Brute force builds every full answer, then checks it.', 'Backtracking checks as it builds.', 'A bad partial choice cuts off its whole subtree.', 'That cut is called pruning.'] },
    },
    {
      type: 'code', title: 'Combination sum', lang: 'cpp', file: 'combination_sum.cpp',
      code: `// each candidate may be used many times
void comb(const vector<int>& c, int target, int start,
          vector<int>& cur, vector<vector<int>>& out) {
    if (target == 0) { out.push_back(cur); return; }
    for (int i = start; i < (int)c.size(); i++) {
        if (c[i] > target) break;          // c is sorted: prune
        cur.push_back(c[i]);
        comb(c, target - c[i], i, cur, out);   // i, not i + 1
        cur.pop_back();
    }
}
// c = [2, 3, 6, 7], target 7 -> [2, 2, 3], [7]`,
      codeW: 8.4,
      points: ['Pass i (not i + 1) to allow reuse.', 'Sorted candidates let us break early.', 'start keeps [2, 2, 3] from also appearing as [3, 2, 2].', 'Combination sum II: i + 1 and skip duplicates.'],
    },
    {
      type: 'diagram', title: 'N-Queens: one queen per row',
      visual: { kind: 'grid', rows: [['·', 'Q', '·', '·'], ['·', '·', '·', 'Q'], ['Q', '·', '·', '·'], ['·', '·', 'Q', '·']], hot: [[0, 1], [1, 3], [2, 0], [3, 2]], caption: 'One of the 2 solutions for n = 4.' },
      side: { head: 'The search', items: ['Place a queen in row r, try each column.', 'Skip a column, or a diagonal, that is already attacked.', 'Row r + 1 next; if no column works, undo and move on.', 'n = 4: 2 solutions; n = 8: 92.'] },
    },
    {
      type: 'code', title: 'N-Queens with O(1) safety checks', lang: 'java', file: 'NQueens.java',
      code: `static int n, count = 0;
static boolean[] col, d1, d2;      // d1: r - c + n, d2: r + c

static void place(int r) {
    if (r == n) { count++; return; }
    for (int c = 0; c < n; c++) {
        if (col[c] || d1[r - c + n] || d2[r + c]) continue;
        col[c] = d1[r - c + n] = d2[r + c] = true;
        place(r + 1);
        col[c] = d1[r - c + n] = d2[r + c] = false;   // undo
    }
}
// n = 4 -> 2, n = 8 -> 92`,
      codeW: 8.6,
      points: ['Cells on one “\\” diagonal share r − c.', 'Cells on one “/” diagonal share r + c.', 'Three boolean arrays: O(1) per check.', 'Far faster than scanning the board.'],
    },
    {
      type: 'code', title: 'Rat in a maze', lang: 'cpp', file: 'maze.cpp',
      code: `int dr[] = {1, 0, 0, -1}, dc[] = {0, -1, 1, 0};
string dir = "DLRU";
void solve(vector<vector<int>>& m, int r, int c, string& path,
           vector<string>& out) {
    int n = m.size();
    if (r == n - 1 && c == n - 1) { out.push_back(path); return; }
    m[r][c] = 0;                              // mark visited
    for (int k = 0; k < 4; k++) {
        int nr = r + dr[k], nc = c + dc[k];
        bool ok = nr >= 0 && nc >= 0 && nr < n && nc < n;
        if (!ok || !m[nr][nc]) continue;
        path.push_back(dir[k]);
        solve(m, nr, nc, path, out);
        path.pop_back();
    }
    m[r][c] = 1;                              // unmark on the way back
}`,
      codeW: 8.6,
      points: ['1 = open cell, 0 = wall or visited.', 'Mark before exploring, unmark after.', 'DLRU order gives paths in sorted order.', 'Start only if m[0][0] is open.'],
    },
    {
      type: 'mistakes', title: 'Backtracking bugs we see most',
      items: [
        { bad: 'Forgetting to undo a choice.', fix: 'Every push needs a pop; every mark an unmark.' },
        { bad: 'Saving cur without copying.', fix: 'out.push_back(cur) copies in C++; in Java use new ArrayList<>(cur).' },
        { bad: 'Duplicate answers.', fix: 'Sort, then skip equal values at the same level.' },
        { bad: 'No pruning: timeouts.', fix: 'Reject bad partial answers as early as possible.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'In combination sum, why recurse with i instead of i + 1?', options: ['To go faster', 'So the same candidate can be used again', 'To avoid duplicates', 'It is a bug'], answer: 1, why: 'Staying at i allows [2, 2, 3].' },
        { q: 'Two queens at (1, 3) and (2, 2) share which value?', options: ['r − c', 'r + c', 'Row', 'Column'], answer: 1, why: '1 + 3 = 2 + 2 = 4: the same “/” diagonal.' },
      ],
    },
    // ---------------- Lecture 30 ----------------
    { type: 'divider', n: 30, icon: 'LuTrophy', topics: ['Contest 5: 60 minutes, AI-free', 'Reading the constraints', 'Editorial walkthrough', 'Upsolving'] },
    {
      type: 'table', title: 'Constraints tell you the approach',
      head: ['If n is about', 'Allowed complexity', 'Likely approach'],
      widths: [0.22, 0.3, 0.48],
      firstBold: true,
      rows: [
        ['n ≤ 10', 'O(n!)', 'All permutations'],
        ['n ≤ 20', 'O(2ⁿ · n)', 'All subsets, backtracking'],
        ['n ≤ 5,000', 'O(n²)', 'Two loops, simple DP'],
        ['n ≤ 10⁶', 'O(n log n) or O(n)', 'Sorting, binary search, two pointers'],
      ],
      note: 'About 10⁸ simple steps run in one second: a rough guide, not a rule.',
    },
    {
      type: 'lab', title: 'Contest 5 and upsolving', ref: 'L30 practice', time: '60 min + editorial',
      goal: 'Solve recursion and backtracking problems under time pressure, then close every gap.',
      steps: [
        'Read all problems first; check n to see whether full search is allowed.',
        'Draw the recursion tree for small input before coding.',
        'Test with n = 0, n = 1 and inputs with duplicates.',
        'After the editorial, upsolve every unsolved problem and log the mistake.',
      ],
      deliver: 'Contest 5 submissions plus an upsolve log: problem, mistake, fix.',
      visual: { kind: 'terminal', title: 'upsolve-log.md', lines: ['# Contest 5 upsolve log', 'P1 WA: missing base case n = 0', 'P2 duplicates: forgot to sort', 'P3 TLE: no pruning on sum', '   fix: break when c[i] > t'] },
    },
  ],
  recap: [
    'Every recursive function needs a base case and a step that moves towards it.',
    'A recursion tree shows the calls; repeated subtrees mean wasted work.',
    'Pick or skip gives 2ⁿ subsets; choosing each position gives n! permutations.',
    'Backtracking is choose, check, explore, undo; pruning cuts whole subtrees.',
    'Sort, then skip equal neighbours at the same level, to remove duplicate answers.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Power set of [1, 2, 3].', 'Recursive palindrome check.'] },
    { level: 'Core', items: ['Subsets II and permutations II.', 'Combination sum and N-Queens.'] },
    { level: 'Stretch', items: ['Sudoku solver.', 'Word search in a grid.'] },
  ],
  next: {
    cards: [
      { icon: 'LuLink', k: 'Next week', t: 'Linked lists: reversal, cycle detection, merging, fast and slow pointers.' },
      { icon: 'LuTrophy', k: 'Checkpoint', t: 'Contest 5: 60 minutes, AI-free, then upsolve every unsolved problem.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Write a recursive function that reverses an array, then trace its call stack.' },
    ],
  },
};
