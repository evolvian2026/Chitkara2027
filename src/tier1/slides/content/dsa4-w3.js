// Tier 1 · Data Structures and Algorithms, week 3: Strings and hashing. Lectures 11–15.
module.exports = {
  weekTitle: 'Strings and hashing',
  outcomes: [
    { icon: 'LuType', t: 'Build, compare and reverse strings efficiently, knowing the cost of immutability in Java.' },
    { icon: 'LuChartColumn', t: 'Count characters with a 26-slot frequency array: anagrams, first unique character.' },
    { icon: 'LuHash', t: 'Explain how a hash map works and use maps and sets for two-sum, duplicates and counting.' },
    { icon: 'LuLayers', t: 'Apply hashing patterns: group anagrams, longest substring without repeats, naive matching.' },
    { icon: 'LuTrophy', t: 'Sit Contest 2 and upsolve every problem you missed.' },
  ],
  roadmap: [
    { icon: 'LuGrid3X3', k: 'Week 2', t: 'Arrays', s: 'In place, prefix sums, Kadane, matrices, Contest 1.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Strings and hashing', s: 'Frequency arrays, maps, sets, patterns, Contest 2.' },
    { icon: 'LuArrowLeftRight', k: 'Week 4', t: 'Two pointers and windows', s: 'Pairs, three-sum, fixed and variable windows.' },
    { icon: 'LuTrophy', k: 'Weeks 5–16', t: 'Patterns to placement', s: 'Searching, recursion, lists, trees, graphs, DP, mocks.' },
  ],
  body: [
    // ---------------- Lecture 11 ----------------
    { type: 'divider', n: 11, icon: 'LuType', topics: ['Strings in C++ and Java', 'Building strings without slowdowns', 'Comparing and reversing', 'Palindromes with two indices'] },
    {
      type: 'compare', title: 'Strings in your OA language', vs: true,
      cols: [
        { head: 'C++ std::string', icon: 'LuCode', tone: 'acc', items: ['Mutable: s[i] = \'x\' works', 's += c is amortised O(1)', 'Compare with ==, <', 'substr(pos, len) copies: O(len)'] },
        { head: 'Java String', icon: 'LuCoffee', tone: 'warn', items: ['Immutable: every change makes a new string', 's = s + c in a loop is O(n²)', 'Compare with .equals(), never ==', 'Use StringBuilder to build strings'] },
      ],
      verdict: 'Most string TLEs in Java come from + inside a loop. Build with StringBuilder, then call toString() once.',
    },
    {
      type: 'code', title: 'Building strings the fast way', lang: 'java', file: 'Build.java',
      code: `// slow: creates n new strings, O(n²) characters copied
String s = "";
for (int i = 0; i < n; i++) s = s + i;

// fast: one growing buffer, O(n)
StringBuilder sb = new StringBuilder();
for (int i = 0; i < n; i++) sb.append(i).append(' ');
String out = sb.toString();

// C++ equivalent is already fast
// string t; for (int i = 0; i < n; i++) t += to_string(i);`,
      points: ['For n = 10⁵, the slow loop copies about 5 × 10⁹ characters.', 'StringBuilder also has reverse(), insert(), setCharAt().', 'Print large outputs with one StringBuilder.', 'In C++, avoid s = s + c (copies); use s += c.'],
    },
    {
      type: 'code', title: 'Palindrome check with two indices', lang: 'cpp', file: 'palindrome.cpp',
      code: `bool isPal(const string& s) {
    int l = 0, r = (int)s.size() - 1;
    while (l < r) {
        if (!isalnum(s[l])) { l++; continue; }
        if (!isalnum(s[r])) { r--; continue; }
        if (tolower(s[l]) != tolower(s[r])) return false;
        l++; r--;
    }
    return true;
}
// "A man, a plan, a canal: Panama" -> true`,
      points: ['Skip characters that do not count (spaces, commas).', 'Compare case-insensitively with tolower.', 'O(n) time, O(1) space: no reversed copy.', 'The same skeleton handles “valid after one deletion”.'],
    },
    {
      type: 'table', title: 'String operations and their real cost',
      head: ['Operation', 'C++', 'Java', 'Cost'],
      widths: [0.28, 0.25, 0.27, 0.2],
      rows: [
        ['Length', '`s.size()`', '`s.length()`', 'O(1)'],
        ['Character at i', '`s[i]`', '`s.charAt(i)`', 'O(1)'],
        ['Substring', '`s.substr(i, len)`', '`s.substring(i, j)`', 'O(len)'],
        ['Compare', '`a == b`', '`a.equals(b)`', 'O(n)'],
        ['Find a pattern', '`s.find(p)`', '`s.indexOf(p)`', 'O(n·m) worst'],
        ['Reverse', '`reverse(begin, end)`', '`new StringBuilder(s).reverse()`', 'O(n)'],
      ],
      note: 'A substring inside a loop is a hidden O(n) step: it can turn an O(n) idea into O(n²).',
    },
    {
      type: 'quiz', questions: [
        { q: 'In Java, a == b for two equal strings read from input usually gives:', options: ['true', 'false', 'A compile error', 'It depends on length'], answer: 1, why: '== compares references; strings read separately are different objects. Use equals.' },
        { q: 'Appending n characters with s = s + c in Java costs:', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(1)'], answer: 2, why: 'Each + copies the whole string so far: 1 + 2 + … + n.' },
      ],
    },
    // ---------------- Lecture 12 ----------------
    { type: 'divider', n: 12, icon: 'LuChartColumn', topics: ['Frequency arrays', 'First unique character', 'Anagram checks', 'When to use an array, not a map'] },
    {
      type: 'diagram', title: 'A frequency array: one slot per letter',
      visual: { kind: 'array', rows: [
        { label: 'letter', values: ['a', 'b', 'c', 'd', 'e', '…', 'n', '…', 'z'] },
        { label: 'count', values: [3, 1, 0, 0, 0, '', 2, '', 0], hot: [0, 1, 6] },
      ], caption: 'For "banana": a = 3, b = 1, n = 2. Index = c − \'a\'.' },
      side: { head: 'Why an array', items: ['Lowercase letters: exactly 26 slots.', 'Index arithmetic: no hashing, very fast.', 'O(n) to fill, O(26) to scan.', 'For all ASCII use 128 or 256 slots.'] },
    },
    {
      type: 'code', title: 'Anagram check and first unique character', lang: 'cpp', file: 'freq.cpp',
      code: `bool isAnagram(const string& a, const string& b) {
    if (a.size() != b.size()) return false;
    int cnt[26] = {0};
    for (char c : a) cnt[c - 'a']++;
    for (char c : b) if (--cnt[c - 'a'] < 0) return false;
    return true;
}

int firstUnique(const string& s) {
    int cnt[26] = {0};
    for (char c : s) cnt[c - 'a']++;
    for (int i = 0; i < (int)s.size(); i++)
        if (cnt[s[i] - 'a'] == 1) return i;
    return -1;
}`,
      points: ['Anagrams: add for one string, subtract for the other.', 'A count going negative means b has an extra letter.', 'First unique: count first, then scan in order.', 'Both O(n) time, O(1) space (26 is a constant).'],
    },
    {
      type: 'compare', title: 'Anagram check: sort or count?', vs: true,
      cols: [
        { head: 'Sort both', icon: 'LuArrowDownUp', tone: 'warn', items: ['sort(a), sort(b), compare', 'O(n log n)', 'Short to write', 'Works for any characters'] },
        { head: 'Count letters', icon: 'LuChartColumn', tone: 'good', items: ['26 counters, add and subtract', 'O(n)', 'Slightly longer', 'Needs a known, small alphabet'] },
      ],
      verdict: 'Both pass for n ≤ 10⁵. Counting wins when you must check many pairs.',
    },
    {
      type: 'mistakes', title: 'Frequency-array mistakes',
      items: [
        { bad: 'cnt[c - \'a\'] with uppercase or digits in the input.', fix: 'Read the constraints; use 128 slots or a map if unsure.' },
        { bad: 'Declaring int cnt[26]; without = {0} inside a function.', fix: 'Local arrays start with garbage in C++: initialise them.' },
        { bad: 'Scanning the counts to find the first unique.', fix: 'Scan the string in order; the counts have lost the order.' },
        { bad: 'Skipping the length check for anagrams.', fix: 'Different lengths can never be anagrams: return early.' },
      ],
    },
    // ---------------- Lecture 13 ----------------
    { type: 'divider', n: 13, icon: 'LuHash', topics: ['How hashing works', 'Collisions, as a concept', 'Two-sum and duplicates', 'Counting with maps'] },
    {
      type: 'diagram', title: 'How a hash map finds a key in O(1)',
      visual: { kind: 'boxes', nodes: [
        { id: 'k', x: 0, y: 36, w: 20, h: 28, t: '"neel"', s: 'key', tone: 'acc' },
        { id: 'h', x: 28, y: 36, w: 20, h: 28, t: 'hash()', s: '→ 7342', tone: 'soft' },
        { id: 'm', x: 56, y: 36, w: 16, h: 28, t: '% 8', s: '→ bucket 6' },
        { id: 'b', x: 80, y: 18, w: 20, h: 64, t: 'bucket 6', s: '("neel", 91) → ("ravi", 74)', tone: 'dark' },
      ], edges: [{ a: 'k', b: 'h' }, { a: 'h', b: 'm' }, { a: 'm', b: 'b' }] },
      side: { head: 'The idea', items: ['A hash function turns the key into a number.', 'The number picks a bucket in an array.', 'Two keys in one bucket is a collision: the bucket holds a short list.', 'Average O(1); worst case O(n) if everything collides.'] },
    },
    {
      type: 'table', title: 'Maps and sets in C++ and Java',
      head: ['Need', 'C++', 'Java', 'Cost'],
      widths: [0.26, 0.26, 0.26, 0.22],
      rows: [
        ['Key → value, fast', '`unordered_map`', '`HashMap`', 'O(1) average'],
        ['Key → value, sorted', '`map`', '`TreeMap`', 'O(log n)'],
        ['Unique values, fast', '`unordered_set`', '`HashSet`', 'O(1) average'],
        ['Unique values, sorted', '`set`', '`TreeSet`', 'O(log n)'],
        ['Count occurrences', '`m[x]++`', '`m.merge(x, 1, Integer::sum)`', 'O(1) average'],
      ],
      note: 'Use the sorted versions only when you need order or floor/ceiling queries.',
    },
    {
      type: 'code', title: 'Two-sum in one pass', lang: 'cpp', file: 'two_sum.cpp',
      code: `vector<int> twoSum(const vector<int>& a, int target) {
    unordered_map<int, int> seen;   // value -> index
    for (int i = 0; i < (int)a.size(); i++) {
        int need = target - a[i];
        auto it = seen.find(need);
        if (it != seen.end()) return {it->second, i};
        seen[a[i]] = i;
    }
    return {};
}
// a = [2, 7, 11, 15], target = 9 -> [0, 1]`,
      points: ['For each number, ask: have I seen its partner?', 'Check before inserting, so a number never pairs with itself.', 'O(n) time, O(n) space, versus O(n²) for all pairs.', 'The same “seen” idea finds duplicates.'],
    },
    {
      type: 'diagram', title: 'Two-sum step by step',
      visual: { kind: 'array', rows: [
        { label: 'a', values: [3, 8, 4, 6, 1] },
        { label: 'need', values: [7, 2, 6, 4, 9], hot: [3] },
      ], caption: 'target = 10. At index 3, need 4: seen at index 2. Answer [2, 3].' },
      side: { head: 'Map after each step', items: ['i = 0: {3:0}', 'i = 1: {3:0, 8:1}', 'i = 2: {3:0, 8:1, 4:2}', 'i = 3: 4 is in the map: done.'] },
    },
    {
      type: 'code', title: 'Counting with a map: most frequent element', lang: 'java', file: 'MostFrequent.java',
      code: `static int mostFrequent(int[] a) {
    Map<Integer, Integer> cnt = new HashMap<>();
    for (int x : a) cnt.merge(x, 1, Integer::sum);

    int best = a[0], bestCount = 0;
    for (Map.Entry<Integer, Integer> e : cnt.entrySet()) {
        if (e.getValue() > bestCount) {
            best = e.getKey();
            bestCount = e.getValue();
        }
    }
    return best;
}`,
      points: ['merge(x, 1, Integer::sum) adds 1 or starts at 1.', 'Use a map when values are large (up to 10⁹).', 'An array works only when values are small and non-negative.', 'Iteration order of a HashMap is not sorted.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'Values up to 10⁹, n = 10⁵. To count occurrences, use:', options: ['int cnt[1000000001]', 'A hash map', 'Sort then count', 'Either a map or sort-then-count'], answer: 3, why: 'An array that size is too big; a map is O(n), sort-then-count O(n log n): both pass.' },
        { q: 'Why check the map before inserting a[i] in two-sum?', options: ['Speed', 'So a[i] cannot pair with itself', 'To keep it sorted', 'Maps need it'], answer: 1, why: 'If target = 2·a[i], inserting first would wrongly match a[i] with itself.' },
      ],
    },
    // ---------------- Lecture 14 ----------------
    { type: 'divider', n: 14, icon: 'LuLayers', topics: ['Group anagrams', 'Longest substring without repeats', 'Naive pattern matching', 'Choosing a key'] },
    {
      type: 'code', title: 'Group anagrams with a signature key', lang: 'cpp', file: 'group.cpp',
      code: `using Groups = vector<vector<string>>;
Groups groupAnagrams(vector<string>& words) {
    unordered_map<string, vector<string>> groups;
    for (const string& w : words) {
        string key = w;
        sort(key.begin(), key.end());   // "eat" -> "aet"
        groups[key].push_back(w);
    }
    Groups out;
    for (auto& [k, g] : groups) out.push_back(g);
    return out;
}
// [eat, tea, tan, ate, nat, bat]
// -> [eat, tea, ate], [tan, nat], [bat]`,
      points: ['The trick is the key: all anagrams share one signature.', 'Sorted letters is the simplest signature.', 'Faster: the 26 counts joined into a string.', 'O(n · k log k) for n words of length k.'],
    },
    {
      type: 'diagram', title: 'Longest substring without repeating characters',
      visual: { kind: 'array', values: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'], window: [1, 3], pointers: [{ i: 1, t: 'left' }, { i: 3, t: 'right' }], caption: 'At right = 3, "a" was last seen at 0, so left jumps to 1.' },
      side: { head: 'The idea', items: ['Keep a window with no repeats.', 'Store each character’s last index in a map.', 'On a repeat inside the window, move left past it.', 'Answer = longest window seen: 3 here.'] },
    },
    {
      type: 'code', title: 'Longest substring without repeats', lang: 'cpp', file: 'longest.cpp',
      code: `int longestUnique(const string& s) {
    vector<int> last(256, -1);   // last index of each char
    int best = 0, left = 0;
    int n = s.size();
    for (int right = 0; right < n; right++) {
        unsigned char c = s[right];
        if (last[c] >= left) left = last[c] + 1;
        last[c] = right;
        best = max(best, right - left + 1);
    }
    return best;
}
// "abcabcbb" -> 3   "pwwkew" -> 3`,
      points: ['last[c] >= left: the repeat is inside the window.', 'left only moves forward, so the loop is O(n).', 'A small array replaces the map for ASCII.', 'Next week this becomes the sliding-window pattern.'],
    },
    {
      type: 'code', title: 'Naive pattern matching', lang: 'cpp', file: 'naive.cpp',
      code: `vector<int> findAll(const string& t, const string& p) {
    vector<int> pos;
    int n = t.size(), m = p.size();
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && t[i + j] == p[j]) j++;
        if (j == m) pos.push_back(i);
    }
    return pos;
}
// t = "abababa", p = "aba" -> [0, 2, 4]`,
      points: ['Try every start; stop at the first mismatch.', 'Usually fast; worst case O(n · m), e.g. “aaaa…a” and “aa…ab”.', 'Fine when n · m ≤ about 10⁷.', 'KMP and hashing remove the worst case (6th-semester course).'],
    },
    {
      type: 'table', title: 'Which tool for which string problem?',
      head: ['Problem says…', 'Reach for', 'Typical cost'],
      widths: [0.42, 0.34, 0.24],
      rows: [
        ['Same letters, any order', 'Frequency array or sorted key', 'O(n)'],
        ['Have I seen this before?', 'Hash set', 'O(1) per check'],
        ['How many times does each appear?', 'Hash map counts', 'O(n)'],
        ['Group things that are “the same”', 'Map from signature to list', 'O(n · key)'],
        ['Longest / shortest substring with a rule', 'Window + map (week 4)', 'O(n)'],
      ],
    },
    // ---------------- Lecture 15 ----------------
    { type: 'divider', n: 15, icon: 'LuTrophy', topics: ['Contest 2 format', 'Reading for the pattern', 'Editorial walk-through', 'Upsolving and your log'] },
    {
      type: 'table', title: 'Contest 2: what to expect',
      head: ['Item', 'Detail'],
      widths: [0.26, 0.74],
      firstBold: true,
      rows: [
        ['Format', '60 minutes, 3 problems, recruiter-style platform, AI-free'],
        ['Topics', 'Weeks 1–3, mostly strings, frequency counts and hashing'],
        ['Rules', 'No AI tools or internet; your own template only'],
        ['Scoring', 'Hidden tests; partial credit per test; ties broken by time'],
        ['After', 'Editorial in class, then upsolve every problem you missed'],
      ],
    },
    {
      type: 'cards', title: 'Spot the pattern in the problem statement',
      cards: [
        { icon: 'LuShuffle', head: '“Rearrange to form…”', text: 'Same letters, any order: frequency counts.' },
        { icon: 'LuCopy', head: '“Contains a duplicate”', text: 'Insert into a set; stop at the first repeat.', tone: 'sky' },
        { icon: 'LuPlus', head: '“Two numbers that add to…”', text: 'Map of values seen so far.', tone: 'good' },
        { icon: 'LuGroup', head: '“Group the strings that…”', text: 'Map from a signature key to a list.', tone: 'warn' },
      ],
    },
    {
      type: 'lab', title: 'Practice: strings and hashing set', ref: 'L11–L14 practice', time: '4 lectures',
      goal: 'Solve each pattern on the platform under time limits.',
      steps: [
        '4 string problems: reverse words, palindrome, compare versions, compress.',
        '4 frequency problems: anagram, first unique, ransom note, sort by frequency.',
        '4 hashing problems: two-sum, contains duplicate, intersection, top-k frequent.',
        '3 pattern problems: group anagrams, longest unique substring, find all matches.',
      ],
      deliver: '15 accepted submissions, Contest 2 upsolved, and your log updated.',
      visual: { kind: 'terminal', title: 'log.txt', lines: ['anagram     count 26    6 min', 'two-sum     seen map    9 min', 'group anag  sorted key  18 min', 'longest     last index  27 min'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Best key for grouping anagrams of lowercase words:', options: ['The word itself', 'Its length', 'Its sorted letters', 'Its first letter'], answer: 2, why: 'All anagrams sort to the same string; nothing else does.' },
        { q: 'Naive matching of a 10⁵ text with a 10⁴ pattern, worst case:', options: ['10⁵ steps', '10⁹ steps', '10⁴ steps', '2 × 10⁵ steps'], answer: 1, why: 'Up to n × m = 10⁵ × 10⁴ = 10⁹ comparisons: too slow.' },
      ],
    },
  ],
  recap: [
    'C++ strings are mutable; Java strings are not, so build with StringBuilder and compare with equals.',
    'A 26-slot frequency array solves anagram and unique-character problems in O(n).',
    'Hash maps and sets give O(1) average lookups; two-sum asks “have I seen the partner?”.',
    'Group by a signature key; track last positions for the longest unique substring.',
    'Naive matching is O(n · m) in the worst case; check the constraints before using it.',
  ],
  practice: [
    { level: 'Warm-up', items: ['4 string problems.', '4 frequency problems.'] },
    { level: 'Core', items: ['4 hashing problems.', '3 pattern problems.'] },
    { level: 'Stretch', items: ['2 extra medium problems per topic.', 'Upsolve the hardest contest problem.'] },
  ],
  next: {
    cards: [
      { icon: 'LuArrowLeftRight', k: 'Next week', t: 'Two pointers and sliding windows: pair sums, three-sum, fixed and variable windows, Contest 3.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Contest 2 submitted and every unsolved problem upsolved.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Revise sorting: two-pointer problems often start with sort().' },
    ],
  },
};
