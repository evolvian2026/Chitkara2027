// Tier 1 · Advanced DSA (6th semester), week 1: Diagnostic OA; tracks. Lectures 1–4.
module.exports = {
  weekTitle: 'Diagnostic OA and tracks',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Sit a timed diagnostic OA in recruiter format and read your result by topic.' },
    { icon: 'LuRoute', t: 'Know your track and the kind of OAs that services and product companies set.' },
    { icon: 'LuGauge', t: 'Turn constraints into a target complexity before you write any code.' },
    { icon: 'LuLayers', t: 'Recall the core patterns: hashing, two pointers, sliding window, recursion, trees and graphs.' },
    { icon: 'LuNotebookPen', t: 'Upsolve after every contest and keep a mistake log that drives your practice.' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'This week', t: 'Diagnostic and review', s: 'OA strategy and a fast pass over core patterns.' },
    { icon: 'LuType', k: 'Week 2', t: 'Arrays and strings, advanced', s: 'Difference arrays, Kadane variants, KMP, Z, hashing.' },
    { icon: 'LuHash', k: 'Week 3', t: 'Hashing, pointers, windows', s: 'Hard two-pointer and sliding-window problems.' },
    { icon: 'LuBriefcase', k: 'Weeks 4–16', t: 'Patterns to offers', s: 'Trees, graphs, DP, company-format OAs, mock interviews.' },
  ],
  body: [
    // ---------------- Lecture 1 ----------------
    { type: 'divider', n: 1, icon: 'LuClipboardCheck', topics: ['Why a diagnostic OA', 'Format and rules', 'How it is scored', 'What happens with your result'] },
    {
      type: 'concept', title: 'Placement season starts now',
      lead: 'Most first-round filters are online assessments. This course trains you to clear them, then the interviews after.',
      bullets: [
        '**OA first**: 2 to 4 coding problems, often with MCQs, in 60 to 120 minutes.',
        '**Auto-graded** on hidden tests: partial credit is common, wrong output scores nothing.',
        '**Then interviews**: explain, code and test a solution while someone watches.',
        'The diagnostic shows where you stand today, in the same format.',
      ],
      visual: { kind: 'flow', vertical: true, steps: [
        { t: 'Online assessment', s: 'coding + MCQ, timed', tone: 'acc' },
        { t: 'Technical interview 1', s: 'DSA on a shared editor' },
        { t: 'Technical interview 2', s: 'deeper DSA or design' },
        { t: 'HR round', s: 'fit and offer', tone: 'good' },
      ] },
    },
    {
      type: 'table', title: 'The diagnostic OA',
      head: ['Section', 'What you get', 'Time'],
      widths: [0.26, 0.52, 0.22],
      rows: [
        ['Coding A', 'One easy problem: arrays, strings or hashing', '20 min'],
        ['Coding B', 'One medium problem: two pointers, recursion or trees', '35 min'],
        ['Coding C', 'One medium-hard problem: graphs or DP', '35 min'],
        ['MCQ', 'Output prediction, complexity, OOP and OS basics', '20 min'],
      ],
      note: 'Recruiter-style platform, no internet, any language you will use in OAs. Not graded for marks.',
    },
    {
      type: 'cards', title: 'How your result is used',
      cards: [
        { icon: 'LuChartBar', head: 'Topic profile', text: 'Your score is split by topic so you see exactly which patterns are weak.' },
        { icon: 'LuRoute', head: 'Track', text: 'Decides your practice set difficulty for the semester.', tone: 'sky' },
        { icon: 'LuTarget', head: 'Personal targets', text: 'Two weak topics become your focus for the first four weeks.', tone: 'warn' },
        { icon: 'LuRepeat', head: 'Baseline', text: 'The final mocks in weeks 15–16 are compared with this score.', tone: 'good' },
      ],
    },
    // ---------------- Lecture 2 ----------------
    { type: 'divider', n: 2, icon: 'LuRoute', topics: ['The two tracks', 'Services and product OAs', 'Constraints to complexity', 'A strategy for the 90 minutes'] },
    {
      type: 'compare', title: 'Two tracks, one syllabus', vs: false,
      cols: [
        { head: 'Services track', icon: 'LuBuilding2', tone: 'acc', items: ['Targets mass recruiters', 'Easy to medium problems, aptitude and MCQs', 'Speed and accuracy on standard patterns', 'Week 13 practises OAs in this format'] },
        { head: 'Product track', icon: 'LuRocket', tone: 'good', items: ['Targets product companies', 'Medium to hard problems, fewer MCQs', 'Depth: optimal solutions and edge cases', 'Week 14 practises OAs in this format'] },
      ],
      verdict: 'Everyone learns every topic. The track sets the difficulty of your practice and contests.',
    },
    {
      type: 'table', title: 'Read the constraints, pick the complexity',
      head: ['Largest n', 'Target complexity', 'Patterns that usually fit'],
      widths: [0.2, 0.3, 0.5],
      firstBold: true,
      rows: [
        ['n ≤ 20', 'O(2ⁿ · n)', 'Subsets, bitmask, backtracking'],
        ['n ≤ 500', 'O(n³)', 'Interval DP, Floyd–Warshall'],
        ['n ≤ 5 × 10³', 'O(n²)', '2D DP, all pairs with pruning'],
        ['n ≤ 2 × 10⁵', 'O(n log n)', 'Sorting, heaps, binary search, segment trees'],
        ['n ≤ 10⁷', 'O(n)', 'Prefix sums, two pointers, hashing, sliding window'],
        ['n ≤ 10¹⁸', 'O(log n) or O(1)', 'Binary search on the answer, maths, fast power'],
      ],
      note: 'Assumes about 10⁸ simple steps per second; real judges vary, so treat these as guides.',
    },
    {
      type: 'steps', title: 'A plan for a 90-minute OA',
      steps: [
        { icon: 'LuScanSearch', head: 'Scan all (5 min)', text: 'Read every problem. Rank them by how sure you are, not by order.' },
        { icon: 'LuCircleCheck', head: 'Bank the sure one', text: 'Solve your most certain problem fully first. Full marks early calms nerves.' },
        { icon: 'LuSplit', head: 'Partial beats nothing', text: 'Stuck? Submit a correct brute force for the small tests, then improve.' },
        { icon: 'LuTimer', head: 'Last 10 minutes', text: 'Stop new ideas. Check edge cases, overflow and the output format.' },
      ],
    },
    {
      type: 'cards', title: 'Strategy checklist before you submit',
      cards: [
        { icon: 'LuRuler', head: 'Edge cases', text: 'n = 1, all equal, all negative, empty string, maximum n.' },
        { icon: 'LuTriangleAlert', head: 'Overflow', text: 'Sums of 10⁵ values up to 10⁹ need long long or long.', tone: 'bad' },
        { icon: 'LuFileOutput', head: 'Output format', text: 'Exact spaces and new lines; no debug prints left behind.', tone: 'warn' },
        { icon: 'LuGauge', head: 'Complexity', text: 'Matches the constraints table? If not, expect TLE.', tone: 'good' },
      ],
    },
    {
      type: 'mistakes', title: 'OA mistakes that cost offers',
      items: [
        { bad: 'Spending 50 minutes on problem 1 because it came first.', fix: 'Scan all, then start with the one you are surest of.' },
        { bad: 'Submitting nothing because the optimal idea did not come.', fix: 'A correct brute force often passes half the tests.' },
        { bad: 'Coding the first idea without checking n.', fix: 'Read the constraints, write the target complexity, then design.' },
        { bad: 'Forgetting to remove a debug print.', fix: 'Wrong output scores zero even if the logic is right.' },
      ],
    },
    // ---------------- Lecture 3 ----------------
    { type: 'divider', n: 3, icon: 'LuLayers', topics: ['Hashing and two pointers', 'Sliding window', 'Recursion and backtracking', 'Trees and graphs: DFS and BFS'] },
    {
      type: 'table', title: 'Signals in the problem, and the pattern they point to',
      head: ['If the problem says…', 'Think of', 'Typical cost'],
      widths: [0.44, 0.32, 0.24],
      rows: [
        ['“Pair with sum”, “seen before”, “count of”', 'Hash map or set', 'O(n)'],
        ['Sorted array, pair or triplet', 'Two pointers', 'O(n) after sort'],
        ['Longest or shortest subarray with a condition', 'Sliding window', 'O(n)'],
        ['All combinations, subsets, arrangements', 'Backtracking', 'Exponential'],
        ['Shortest path, fewest steps, unweighted', 'BFS', 'O(V + E)'],
        ['Count islands, connected parts, cycles', 'DFS or union-find', 'O(V + E)'],
      ],
    },
    {
      type: 'code', title: 'Hashing: one pass with a map', lang: 'cpp', file: 'two_sum.cpp',
      code: `// return indices i < j with a[i] + a[j] == target
vector<int> twoSum(vector<int>& a, int target) {
    unordered_map<int, int> seen;     // value -> index
    for (int j = 0; j < (int)a.size(); j++) {
        auto it = seen.find(target - a[j]);
        if (it != seen.end()) return {it->second, j};
        seen[a[j]] = j;
    }
    return {};
}
// a = [2, 7, 11, 15], target 9  ->  {0, 1}
// O(n) time, O(n) space`,
      points: ['Ask “have I seen the partner already?” for each item.', 'Insert after checking, so an item never pairs with itself.', 'Brute force is O(n²); the map makes it O(n).', 'Java: HashMap<Integer, Integer> with the same steps.'],
    },
    {
      type: 'code', title: 'Sliding window: longest substring without repeats', lang: 'cpp', file: 'window.cpp',
      code: `int longestUnique(const string& s) {
    vector<int> last(256, -1);   // last index of each char
    int best = 0, left = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        unsigned char c = s[right];
        if (last[c] >= left) left = last[c] + 1;  // shrink
        last[c] = right;
        best = max(best, right - left + 1);
    }
    return best;
}
// "abcabcbb" -> 3 ("abc")`,
      points: ['The window [left, right] always holds unique characters.', 'right moves every step; left only jumps forward.', 'Each index enters and leaves once: O(n).', 'Same shape solves “at most k distinct”, next week.'],
    },
    {
      type: 'diagram', title: 'The window on "abcabcbb"',
      visual: { kind: 'array', values: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'], window: [1, 3], pointers: [{ i: 1, t: 'left' }, { i: 3, t: 'right' }], caption: 'At right = 3, the repeated a forces left to 1: window "bca".' },
      side: { head: 'Read it as', items: ['Grow on the right every step.', 'On a repeat, move left past the old copy.', 'Track the best width seen.', 'Answer here: 3.'] },
    },
    {
      type: 'code', title: 'Backtracking: all subsets', lang: 'cpp', file: 'subsets.cpp',
      code: `void build(int i, vector<int>& a, vector<int>& cur,
           vector<vector<int>>& out) {
    if (i == (int)a.size()) { out.push_back(cur); return; }
    build(i + 1, a, cur, out);        // skip a[i]
    cur.push_back(a[i]);              // take a[i]
    build(i + 1, a, cur, out);
    cur.pop_back();                   // undo: backtrack
}
// a = [1, 2, 3] gives 8 subsets: O(2^n · n)`,
      points: ['Each element: two choices, skip or take.', 'Undo the choice after the call returns.', 'Depth is n; leaves are 2ⁿ subsets.', 'Only viable when n is about 20 or less.'],
    },
    {
      type: 'diagram', title: 'The recursion tree for [1, 2]',
      visual: { kind: 'tree', nodes: ['{ }', '{ }', '{1}', '{ }', '{2}', '{1}', '{1,2}'], hot: [3, 4, 5, 6], labels: ['start', 'skip 1', 'take 1', 'skip 2', 'take 2', 'skip 2', 'take 2'] },
      side: { head: 'What to see', items: ['Left branch: skip. Right branch: take.', 'Every leaf is one subset.', '2 elements → 4 leaves; n → 2ⁿ.'] },
    },
    {
      type: 'code', title: 'BFS: fewest steps in a grid', lang: 'cpp', file: 'bfs.cpp',
      code: `int shortest(vector<string>& g) {         // '#' is a wall
    int R = g.size(), C = g[0].size();
    vector<vector<int>> d(R, vector<int>(C, -1));
    queue<pair<int,int>> q; q.push({0, 0}); d[0][0] = 0;
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (!q.empty()) {
        auto [r, c] = q.front(); q.pop();
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;
            if (g[nr][nc] == '#' || d[nr][nc] != -1) continue;
            d[nr][nc] = d[r][c] + 1; q.push({nr, nc});
        }
    }
    return d[R - 1][C - 1];                 // -1 if unreachable
}`,
      codeW: 7.9,
      points: ['BFS visits cells in order of distance.', 'Mark distance when you push, not when you pop.', 'O(R × C): every cell enters the queue once.', 'DFS would find a path, not the shortest one.'],
    },
    {
      type: 'compare', title: 'DFS or BFS?', vs: true,
      cols: [
        { head: 'DFS', icon: 'LuGitBranch', tone: 'acc', items: ['Goes deep first: recursion or a stack', 'Connected parts, cycles, topological order', 'Tree problems: heights, paths, subtrees', 'Watch recursion depth on large inputs'] },
        { head: 'BFS', icon: 'LuWaves', tone: 'good', items: ['Goes level by level: a queue', 'Shortest path when every edge costs 1', 'Level-order traversal of trees', 'Memory grows with the widest level'] },
      ],
      verdict: 'Shortest or fewest steps with equal costs: BFS. Explore or count structure: DFS.',
    },
    // ---------------- Lecture 4 ----------------
    { type: 'divider', n: 4, icon: 'LuNotebookPen', topics: ['The timed revision set', 'Reading an editorial', 'Upsolving', 'The mistake log'] },
    {
      type: 'steps', title: 'How to upsolve a problem you missed',
      steps: [
        { icon: 'LuTimer', head: 'Try again first', text: '20 more minutes on your own, with the clock off.' },
        { icon: 'LuLightbulb', head: 'Read one hint', text: 'Read only the first idea in the editorial, then stop.' },
        { icon: 'LuCode', head: 'Code it yourself', text: 'No copying. Get it accepted in your own words.' },
        { icon: 'LuNotebookPen', head: 'Log it', text: 'Write the pattern and the one thing you missed.' },
      ],
    },
    {
      type: 'table', title: 'A mistake log that actually helps',
      head: ['Problem', 'Pattern', 'What went wrong', 'Fix for next time'],
      widths: [0.2, 0.2, 0.32, 0.28],
      rows: [
        ['Longest unique substring', 'Sliding window', 'Moved left backwards on a repeat', 'left = max(left, last + 1)'],
        ['Pair sum count', 'Hashing', 'int overflow on the count', 'Use long long for counts'],
        ['Grid shortest path', 'BFS', 'Marked visited on pop: TLE', 'Mark when pushing'],
        ['Subsets with sum k', 'Backtracking', 'Forgot to pop after the call', 'Undo every choice'],
      ],
      note: 'Example entries. Review your log every Sunday; repeated rows show what to drill.',
    },
    {
      type: 'lab', title: 'Practice: revision set and strategy', ref: 'L2–L4 practice', time: '3 lectures',
      goal: 'Turn the diagnostic into a plan and refresh every core pattern.',
      steps: [
        'Write your strategy checklist: time plan, edge cases, overflow, output format.',
        'Solve 10 review problems: two per pattern, one easy and one medium.',
        'Sit the 60-minute timed revision set with the checklist beside you.',
        'Upsolve every problem you missed and add each to your mistake log.',
      ],
      deliver: 'Checklist, accepted submissions and at least five mistake-log entries.',
      visual: { kind: 'terminal', title: 'revision set', lines: ['Problem A  Accepted   12 min', 'Problem B  Accepted   31 min', 'Problem C  6/15 tests  partial', 'Upsolve: C (BFS, mark on push)'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'n ≤ 2 × 10⁵. Which complexity is the safe target?', options: ['O(n²)', 'O(n log n)', 'O(2ⁿ)', 'O(n³)'], answer: 1, why: 'n² would be 4 × 10¹⁰ steps; n log n is about 3.5 × 10⁶.' },
        { q: 'Fewest moves for a knight on an empty board. Which pattern?', options: ['DFS', 'BFS', 'Backtracking', 'Sliding window'], answer: 1, why: 'Every move costs 1, so BFS finds the fewest moves.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: '35 minutes left, no optimal idea for problem C. Best move?', options: ['Keep thinking', 'Submit a correct brute force', 'Skip and leave it blank', 'Rewrite problem A'], answer: 1, why: 'A correct slow solution usually earns the small tests.' },
        { q: 'In the subsets code, what does cur.pop_back() do?', options: ['Speeds it up', 'Undoes the take choice', 'Removes duplicates', 'Ends the recursion'], answer: 1, why: 'It restores cur so the next branch starts from the right state.' },
      ],
    },
  ],
  recap: [
    'OAs are the first filter: 2 to 4 problems, auto-graded on hidden tests, partial credit common.',
    'Your diagnostic gives a topic profile, a track and two focus topics for the first four weeks.',
    'Read n first and pick the target complexity before designing.',
    'Hashing, two pointers, sliding window, backtracking, DFS and BFS cover most first-round problems.',
    'Upsolve every miss and log the pattern and the mistake; review the log weekly.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Write your OA strategy checklist.', '5 easy review problems, one per pattern.'] },
    { level: 'Core', items: ['5 medium review problems.', 'Sit the timed revision set.'] },
    { level: 'Stretch', items: ['Upsolve every revision-set problem.', 'Solve one problem in both C++ and Java.'] },
  ],
  next: {
    cards: [
      { icon: 'LuType', k: 'Next week', t: 'Arrays and strings, advanced: difference arrays, Kadane variants, KMP, Z-function and rolling hash.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Diagnostic OA recorded; track and focus topics assigned.' },
      { icon: 'LuTrophy', k: 'Coming up', t: 'Contest 1 in lecture 8: 60 minutes in recruiter format.' },
    ],
  },
};
