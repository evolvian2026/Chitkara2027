// Advanced Data Structures, week 10: bipartite graphs and topological sort. Sessions 19–20.
module.exports = {
  weekTitle: 'Bipartite graphs and topological sort',
  outcomes: [
    { icon: 'LuSplit', t: 'Test whether a graph is bipartite by two-colouring it with BFS.' },
    { icon: 'LuListOrdered', t: 'Produce a topological order with DFS finish times and with Kahn’s algorithm.' },
    { icon: 'LuRefreshCcw', t: 'Detect that no order exists because the graph has a cycle.' },
    { icon: 'LuRoute', t: 'Run DP over a topological order: longest path, earliest finish and path counts.' },
    { icon: 'LuFlaskConical', t: 'Complete lab 10: multi-source BFS and Word Ladder, then speed it up with bidirectional BFS.' },
  ],
  roadmap: [
    { icon: 'LuRoute', k: 'Week 9', t: 'BFS, DFS and cycle detection', s: 'Traversal patterns, colours, safe states.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Bipartite and topological sort', s: 'Two-colouring, Kahn’s algorithm, DAG DP.' },
    { icon: 'LuNetwork', k: 'Week 11', t: 'DSU and spanning trees', s: 'Union-find, Kruskal, Prim.' },
    { icon: 'LuFlaskConical', k: 'Lab 10', t: 'BFS in practice', s: 'LeetCode 994 and 127, bidirectional BFS.' },
  ],
  body: [
    // ---------------- Session 19 ----------------
    { type: 'divider', n: 19, icon: 'LuSplit', topics: ['Bipartite graphs and two-colouring', 'Topological order: what and why', 'DFS finish order', 'Kahn’s algorithm and cycle checks'] },
    {
      type: 'keyidea', icon: 'LuSplit',
      statement: 'A graph is bipartite if its nodes split into two groups with every edge going between the groups, never inside one. Equivalently: you can colour it with two colours so no edge joins equal colours.',
      sub: 'A graph is bipartite exactly when it has no cycle of odd length. A triangle can never be two-coloured.',
    },
    {
      type: 'diagram', title: 'Two-colouring, and where it fails',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 0, w: 16, h: 22, t: 'Asha', s: 'red', tone: 'bad' },
        { id: 'b', x: 30, y: 0, w: 16, h: 22, t: 'Bilal', s: 'blue', tone: 'sky' },
        { id: 'c', x: 0, y: 40, w: 16, h: 22, t: 'Chen', s: 'blue', tone: 'sky' },
        { id: 'd', x: 30, y: 40, w: 16, h: 22, t: 'Dev', s: 'red', tone: 'bad' },
        { id: 'x', x: 62, y: 0, w: 16, h: 22, t: 'X', s: 'red', tone: 'bad' },
        { id: 'y', x: 84, y: 0, w: 16, h: 22, t: 'Y', s: 'blue', tone: 'sky' },
        { id: 'z', x: 73, y: 40, w: 16, h: 22, t: 'Z', s: 'red or blue?', tone: 'warn' },
        { id: 'l', x: 0, y: 78, w: 46, h: 18, t: 'Square (even cycle): bipartite', tone: 'good' },
        { id: 'r', x: 56, y: 78, w: 44, h: 18, t: 'Triangle (odd cycle): not bipartite', tone: 'bad' },
      ], edges: [{ a: 'a', b: 'b' }, { a: 'b', b: 'd' }, { a: 'd', b: 'c' }, { a: 'c', b: 'a' }, { a: 'x', b: 'y' }, { a: 'y', b: 'z' }, { a: 'z', b: 'x' }] },
      side: { head: 'Where it appears', items: ['Students and projects; jobs and machines.', 'Splitting people into two teams of non-rivals.', 'Matching problems start here.', 'Grids are bipartite: colour like a chessboard.'] },
    },
    {
      type: 'code', title: 'Is the graph bipartite? (LeetCode 785)', lang: 'cpp', file: 'bipartite.cpp',
      code: `bool isBipartite(vector<vector<int>>& g) {
    int n = g.size();
    vector<int> color(n, -1);                 // -1 = uncoloured
    for (int s = 0; s < n; s++) {             // every component
        if (color[s] != -1) continue;
        queue<int> q;
        q.push(s); color[s] = 0;
        while (!q.empty()) {
            int u = q.front(); q.pop();
            for (int v : g[u]) {
                if (color[v] == -1) {
                    color[v] = 1 - color[u];  // opposite colour
                    q.push(v);
                } else if (color[v] == color[u]) {
                    return false;  // edge inside one side
                }
            }
        }
    }
    return true;
}`,
      codeW: 8.4,
      points: ['BFS levels alternate colours.', 'A clash means an odd cycle.', 'O(V + E); DFS works just as well.'],
    },
    {
      type: 'keyidea', icon: 'LuListOrdered',
      statement: 'A topological order lists the nodes of a directed graph so that every edge u → v has u before v. It answers: in what order can I do these tasks, given that some must come first?',
      sub: 'An order exists exactly when the graph has no directed cycle: it is a DAG. Most DAGs have many valid orders.',
    },
    {
      type: 'diagram', title: 'A small course plan as a DAG',
      visual: { kind: 'boxes', nodes: [
        { id: 'p', x: 0, y: 0, w: 22, h: 22, t: 'Programming', s: 'P', tone: 'acc' },
        { id: 'm', x: 0, y: 60, w: 22, h: 22, t: 'Discrete maths', s: 'M', tone: 'acc' },
        { id: 'd', x: 36, y: 0, w: 22, h: 22, t: 'Data structures', s: 'D' },
        { id: 'a', x: 36, y: 60, w: 22, h: 22, t: 'Algorithms', s: 'A' },
        { id: 'o', x: 74, y: 0, w: 26, h: 22, t: 'Operating systems', s: 'O' },
        { id: 'c', x: 74, y: 60, w: 26, h: 22, t: 'Compilers', s: 'C', tone: 'good' },
      ], edges: [{ a: 'p', b: 'd' }, { a: 'd', b: 'a' }, { a: 'm', b: 'a' }, { a: 'd', b: 'o' }, { a: 'a', b: 'c' }, { a: 'o', b: 'c' }] },
      side: { head: 'Valid orders include', items: ['P, M, D, A, O, C', 'M, P, D, O, A, C', 'P, D, O, M, A, C', 'Never C before A or O.'] },
    },
    {
      type: 'code', title: 'Topological sort with DFS', lang: 'cpp', file: 'topo_dfs.cpp',
      code: `// reverse of DFS finish order; empty result if there is a cycle
bool dfs(int u, const vector<vector<int>>& g, vector<int>& col,
         vector<int>& order) {
    col[u] = 1;                         // grey: on the path
    for (int v : g[u]) {
        if (col[v] == 1) return false;  // back edge: cycle
        if (col[v] == 0 && !dfs(v, g, col, order)) return false;
    }
    col[u] = 2;                         // black: finished
    order.push_back(u);                 // after its children
    return true;
}

vector<int> topoSort(int n, const vector<vector<int>>& g) {
    vector<int> col(n, 0), order;
    for (int u = 0; u < n; u++)
        if (col[u] == 0 && !dfs(u, g, col, order)) return {};
    reverse(order.begin(), order.end());
    return order;
}`,
      codeW: 8.4,
      points: ['A node finishes only after all it points to.', 'So reversed finish order is a valid order.', 'Same three colours as last week.'],
    },
    {
      type: 'table', title: 'Kahn’s algorithm on the course plan',
      head: ['Step', 'Queue (in-degree 0)', 'Take', 'In-degrees that drop to 0'],
      widths: [0.12, 0.3, 0.14, 0.44],
      rows: [
        ['start', 'P, M', '', 'P and M have no prerequisites'],
        ['1', 'M, D', 'P', 'D (its only prerequisite was P)'],
        ['2', 'D', 'M', 'A still waits for D'],
        ['3', 'A, O', 'D', 'A and O'],
        ['4', 'O', 'A', 'C still waits for O'],
        ['5', 'C', 'O', 'C'],
        ['6', '', 'C', 'Done: 6 of 6 nodes output'],
      ],
      note: 'Order produced: P, M, D, A, O, C. If fewer than n nodes come out, the rest are stuck on a cycle.',
    },
    {
      type: 'code', title: 'Kahn’s algorithm (Course Schedule II, 210)', lang: 'cpp', file: 'kahn.cpp',
      code: `vector<int> findOrder(int n, vector<vector<int>>& prereq) {
    vector<vector<int>> g(n);
    vector<int> indeg(n, 0);
    for (auto& p : prereq) {             // p = {course, needs}
        g[p[1]].push_back(p[0]);
        indeg[p[0]]++;
    }
    queue<int> q;
    for (int u = 0; u < n; u++)
        if (indeg[u] == 0) q.push(u);    // no prerequisites

    vector<int> order;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : g[u])
            if (--indeg[v] == 0) q.push(v);
    }
    if ((int)order.size() < n) return {};    // cycle
    return order;
}`,
      codeW: 8.4,
      points: ['Edge direction: prerequisite → course.', 'A node is ready when its in-degree hits 0.', 'Course Schedule (207) just checks the size.'],
    },
    {
      type: 'compare', title: 'DFS order or Kahn’s algorithm?', vs: true,
      cols: [
        { head: 'DFS finish order', icon: 'LuArrowDownToLine', tone: 'sky', items: ['Recursive, short to write', 'Cycle = edge to a grey node', 'Deep graphs risk stack overflow', 'Natural when you already run DFS'] },
        { head: 'Kahn’s (BFS)', icon: 'LuListOrdered', tone: 'good', items: ['Iterative: no recursion limit', 'Cycle = fewer than n nodes output', 'Processes in “waves” or levels', 'Easy to make smallest-first with a min-heap'] },
      ],
      verdict: 'Both are O(V + E). Prefer Kahn’s when you need levels, a specific order, or very deep graphs.',
    },
    {
      type: 'mistakes', title: 'Bipartite and topological sort mistakes',
      items: [
        { bad: 'Checking only the component that contains node 0.', fix: 'Graphs may be disconnected. Start from every uncoloured or unvisited node.' },
        { bad: 'Reversing the prerequisite edges by accident.', fix: 'Write the direction down: needs → course. Then indeg counts prerequisites.' },
        { bad: 'Returning a partial order when there is a cycle.', fix: 'Check that all n nodes came out; otherwise return empty.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which graph is NOT bipartite?', options: ['A tree', 'A cycle of 6 nodes', 'A cycle of 5 nodes', 'A grid'], answer: 2, why: 'Odd cycles cannot be two-coloured.' },
      { q: 'Kahn’s algorithm outputs 7 of 9 nodes. What does that mean?', options: ['Two nodes are isolated', 'The graph has a cycle', 'The queue was too small', 'The graph is bipartite'], answer: 1, why: 'Nodes on a cycle never reach in-degree 0.' },
    ] },

    // ---------------- Session 20 ----------------
    { type: 'divider', n: 20, icon: 'LuRoute', topics: ['Build order and prerequisites', 'Longest path in a DAG', 'DP over a topological order', 'ST2 syllabus check', 'Lab 10: BFS in practice'] },
    {
      type: 'table', title: 'Where topological order shows up',
      head: ['Problem', 'Technique', 'LeetCode'],
      widths: [0.4, 0.42, 0.18],
      rows: [
        ['Can all courses be finished? In what order?', 'Kahn’s: count and order', '207, 210'],
        ['Fewest semesters if courses run in parallel', 'Kahn’s by levels', '1136'],
        ['Earliest finish time of a project', 'Longest path over topo order', '2050'],
        ['Number of paths from s to t in a DAG', 'Count DP over topo order', '–'],
        ['Letter order of an alien language', 'Build edges from word pairs, then sort', '269'],
      ],
    },
    {
      type: 'keyidea', icon: 'LuRoute',
      statement: 'In a DAG, process nodes in topological order and every node’s predecessors are already final when you reach it. So DP that is impossible on a general graph becomes one simple pass.',
      sub: 'Longest path is NP-hard in general graphs, but O(V + E) in a DAG.',
    },
    {
      type: 'diagram', title: 'Earliest finish time = longest path',
      visual: { kind: 'boxes', nodes: [
        { id: 'p', x: 0, y: 0, w: 22, h: 24, t: 'P (3 wk)', s: 'done at 3', tone: 'acc' },
        { id: 'm', x: 0, y: 60, w: 22, h: 24, t: 'M (2 wk)', s: 'done at 2', tone: 'acc' },
        { id: 'd', x: 36, y: 0, w: 22, h: 24, t: 'D (4 wk)', s: '3 + 4 = 7' },
        { id: 'a', x: 36, y: 60, w: 22, h: 24, t: 'A (3 wk)', s: 'max(7, 2) + 3 = 10' },
        { id: 'o', x: 74, y: 0, w: 26, h: 24, t: 'O (5 wk)', s: '7 + 5 = 12' },
        { id: 'c', x: 74, y: 60, w: 26, h: 24, t: 'C (2 wk)', s: 'max(10, 12) + 2 = 14', tone: 'good' },
      ], edges: [{ a: 'p', b: 'd' }, { a: 'd', b: 'a' }, { a: 'm', b: 'a' }, { a: 'd', b: 'o' }, { a: 'a', b: 'c' }, { a: 'o', b: 'c' }] },
      side: { head: 'Critical path', items: ['finish[v] = max over parents + own time.', 'Project ends at week 14.', 'Critical path: P → D → O → C.', 'Delay any of them and the project slips.'] },
    },
    {
      type: 'code', title: 'DP over a topological order', lang: 'cpp', file: 'earliest_finish.cpp',
      code: `// time[v] = weeks for task v; edges u -> v mean u before v
int earliestFinish(int n, const vector<vector<int>>& g,
                   const vector<int>& time) {
    vector<int> indeg(n, 0), finish(n, 0);
    for (int u = 0; u < n; u++)
        for (int v : g[u]) indeg[v]++;

    queue<int> q;
    for (int u = 0; u < n; u++)
        if (indeg[u] == 0) { finish[u] = time[u]; q.push(u); }

    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : g[u]) {
            finish[v] = max(finish[v], finish[u] + time[v]);
            if (--indeg[v] == 0) q.push(v);
        }
    }
    return *max_element(finish.begin(), finish.end());
}`,
      codeW: 8.4,
      points: ['Kahn’s loop with one extra line.', 'Swap max for + to count paths.', 'Weights on edges work the same way.'],
    },
    {
      type: 'code', title: 'Fewest semesters: Kahn’s by levels', lang: 'cpp', file: 'parallel_courses.cpp',
      code: `// LeetCode 1136: any number of courses per semester
int minimumSemesters(int n, vector<vector<int>>& rel) {
    vector<vector<int>> g(n + 1);
    vector<int> indeg(n + 1, 0);
    for (auto& r : rel) {
        g[r[0]].push_back(r[1]); indeg[r[1]]++;
    }

    queue<int> q;
    for (int u = 1; u <= n; u++) if (indeg[u] == 0) q.push(u);

    int semesters = 0, taken = 0;
    while (!q.empty()) {
        semesters++;
        for (int k = q.size(); k > 0; k--) {  // one semester
            int u = q.front(); q.pop(); taken++;
            for (int v : g[u])
                if (--indeg[v] == 0) q.push(v);
        }
    }
    return taken == n ? semesters : -1;       // -1: cycle
}`,
      codeW: 8.4,
      points: ['Each BFS level is one semester.', 'The same k-loop as rotting oranges.', 'Answer = length of the longest chain.'],
    },
    {
      type: 'cards', title: 'ST2 syllabus check: lectures 16–30',
      cards: [
        { icon: 'LuTextSearch', head: 'T16–21: structures', text: 'Tries, segment trees, Fenwick trees, sparse tables, binary lifting.' },
        { icon: 'LuGitFork', head: 'T22–24: trees and modelling', text: 'Tree DP, re-rooting, turning problems into graphs.' },
        { icon: 'LuRoute', head: 'T25–27: traversal', text: 'BFS and DFS patterns, multi-source BFS, cycle detection.' },
        { icon: 'LuListOrdered', head: 'T28–30: ordering', text: 'Bipartite checks, topological sort, DP over DAGs.' },
      ],
    },
    {
      type: 'diagram', title: 'Lab 10: bidirectional BFS for Word Ladder',
      visual: { kind: 'boxes', nodes: [
        { id: 's', x: 0, y: 30, w: 18, h: 26, t: 'hit', s: 'begin', tone: 'acc' },
        { id: 'a', x: 24, y: 30, w: 16, h: 26, t: 'hot' },
        { id: 'm1', x: 46, y: 0, w: 16, h: 26, t: 'dot', tone: 'warn' },
        { id: 'm2', x: 46, y: 60, w: 16, h: 26, t: 'lot' },
        { id: 'b', x: 68, y: 30, w: 14, h: 26, t: 'dog' },
        { id: 't', x: 86, y: 30, w: 14, h: 26, t: 'cog', s: 'end', tone: 'good' },
      ], edges: [{ a: 's', b: 'a' }, { a: 'a', b: 'm1' }, { a: 'a', b: 'm2' }, { a: 'm1', b: 'b', t: 'meet' }, { a: 'b', b: 't' }] },
      side: { head: 'Search from both ends', items: ['Grow the smaller frontier each step.', 'Stop when the frontiers touch.', 'b^d becomes about 2 · b^(d/2) nodes.', 'Same answer as plain BFS: 5.'] },
    },
    {
      type: 'code', title: 'Lab 10 stretch: bidirectional BFS', lang: 'cpp', file: 'ladder_bidir.cpp',
      code: `int ladderLength(string b, string e, vector<string>& words) {
    unordered_set<string> dict(words.begin(), words.end());
    if (!dict.erase(e)) return 0;          // end must be a word
    unordered_set<string> front{b}, back{e};
    dict.erase(b);
    for (int len = 2; !front.empty(); len++) {
        if (front.size() > back.size()) swap(front, back);
        unordered_set<string> next;
        for (string w : front) {
            for (char& ch : w) {
                char orig = ch;
                for (ch = 'a'; ch <= 'z'; ch++) {
                    if (back.count(w)) return len;     // met
                    if (dict.erase(w)) next.insert(w);
                }
                ch = orig;
            }
        }
        front = move(next);
    }
    return 0;
}`,
      codeW: 8.4,
      points: ['Always expand the smaller side.', 'Check the other frontier before the dictionary.', 'Often 10× faster than one-way BFS.'],
    },
    {
      type: 'mistakes', title: 'DAG DP and lab 10 mistakes',
      items: [
        { bad: 'Running longest-path DP on a graph with a cycle.', fix: 'There is no valid order. Check that Kahn’s outputs all n nodes first.' },
        { bad: 'Starting finish[] at 0 for source tasks.', fix: 'A source still takes its own time: finish[s] = time[s].' },
        { bad: 'Bidirectional BFS that always expands the start side.', fix: 'Expand the smaller frontier, or you lose most of the speed-up.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why is longest path easy in a DAG but hard in general?', options: ['DAGs are small', 'A topological order makes every predecessor final first', 'Weights are positive', 'BFS works on DAGs only'], answer: 1, why: 'One pass in topological order gives the answer; cycles break that.' },
      { q: 'In Parallel Courses, what does one BFS level represent?', options: ['One course', 'One semester', 'One cycle', 'One prerequisite'], answer: 1, why: 'Everything whose prerequisites are done can be taken together.' },
    ] },
    {
      type: 'lab', title: 'Lab 10: multi-source BFS and Word Ladder', ref: 'T30 · Lab 10', time: '2 hours',
      goal: 'Solve Rotting Oranges and Word Ladder with BFS, then make Word Ladder faster with bidirectional search and measure the gain.',
      steps: [
        'Rotting Oranges (LeetCode 994): multi-source BFS by minutes.',
        'Word Ladder (LeetCode 127): BFS over one-letter changes.',
        'Rewrite Word Ladder as bidirectional BFS.',
        'Time both on a 5,000-word list; explain the difference.',
      ],
      deliver: 'All solutions accepted, with a timing table and a short note on complexity; push to GitHub for sign-off.',
      visual: { kind: 'terminal', title: 'lab10 timing', lines: ['$ ./lab10 words5k.txt', 'oranges   4 min      ok', 'ladder    len 9   ok', 'one-way   182 ms', 'bidir      14 ms', 'speed-up  13x'] },
    },
  ],
  recap: [
    'Bipartite means two-colourable, which means no odd cycle; test with BFS.',
    'A topological order puts every u before v for each edge u → v; it exists only in a DAG.',
    'DFS: reverse finish order. Kahn’s: repeatedly take in-degree-0 nodes.',
    'Fewer than n nodes from Kahn’s means a cycle.',
    'DP over a topological order solves longest path, earliest finish and path counts in O(V + E).',
  ],
  practice: [
    { level: 'Warm-up', items: ['Possible Bipartition (LeetCode 886).', 'Find all topological orders of the six-course plan by hand.'] },
    { level: 'Core', items: ['Course Schedule II (LeetCode 210) with both methods.', 'Parallel Courses III (LeetCode 2050): weighted earliest finish.'] },
    { level: 'Stretch', items: ['Alien Dictionary (LeetCode 269).', 'Longest Increasing Path in a Matrix (LeetCode 329) as DAG DP.'] },
  ],
  next: {
    cards: [
      { icon: 'LuNetwork', k: 'Next week', t: 'Disjoint set union (union-find), then minimum spanning trees with Kruskal and Prim.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab 10 signed off; ST2 syllabus (lectures 16–30) complete.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Friends of friends form groups. How would you merge groups and ask “same group?” fast?' },
    ],
  },
};
