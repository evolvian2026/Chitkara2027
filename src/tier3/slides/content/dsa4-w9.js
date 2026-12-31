// Data Structures, week 9: the stack ADT and its applications. Sessions 31–34 (Module 2 begins).
module.exports = {
  weekTitle: 'Stacks and expression evaluation',
  outcomes: [
    { icon: 'LuLayers', t: 'Describe the stack ADT (LIFO) and its operations: push, pop, peek and isEmpty.' },
    { icon: 'LuBoxes', t: 'Implement a stack with an array and with linked nodes, including a generic Stack<T>.' },
    { icon: 'LuBraces', t: 'Check balanced brackets and build undo and redo with stacks.' },
    { icon: 'LuCalculator', t: 'Convert infix expressions to postfix and evaluate postfix with a stack.' },
    { icon: 'LuCoffee', t: 'Choose ArrayDeque over the legacy java.util.Stack, and say why.' },
  ],
  roadmap: [
    { icon: 'LuLink', k: 'Week 8', t: 'Polynomials and Module 1 review', s: 'Linked-list problems, iterators, ST2 syllabus.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Stacks', s: 'ADT, two implementations, brackets, expressions.' },
    { icon: 'LuArrowRightLeft', k: 'Week 10', t: 'Queues and deques', s: 'Monotonic stack, circular queue, sliding window.' },
    { icon: 'LuFlaskConical', k: 'Labs 1–4', t: 'Stack labs', s: 'ArrayStack, LinkedStack, brackets, postfix.' },
  ],
  body: [
    // ---------------- Session 31 ----------------
    { type: 'divider', n: 31, icon: 'LuLayers', topics: ['Module 1 in one slide', 'The stack ADT: last in, first out', 'Overflow and underflow', 'Where stacks hide in real software'] },
    {
      type: 'cards', title: 'Module 1 in four cards',
      cards: [
        { icon: 'LuRows3', head: 'Arrays', text: 'O(1) access by index; fixed size; shifting costs O(n).' },
        { icon: 'LuListPlus', head: 'ArrayList', text: 'Grows by copying; amortised O(1) add at the end.' },
        { icon: 'LuLink', head: 'Linked lists', text: 'O(1) insert and delete at a known node; O(n) to find it.' },
        { icon: 'LuLayers', head: 'Module 2', text: 'Restricted structures built on these: stacks, queues, trees, heaps.' },
      ],
    },
    {
      type: 'keyidea', icon: 'LuLayers',
      statement: 'A stack lets you touch only its top. The last item pushed is the first one popped: last in, first out (LIFO), like a pile of plates.',
      sub: 'Restricting access is the point: every operation is O(1), and the order of work is undone in reverse.',
    },
    {
      type: 'diagram', title: 'push and pop, step by step',
      visual: { kind: 'array', rows: [
        { label: 'push 10, 20, 30', values: [10, 20, 30, '', ''], hot: [2], pointers: [{ i: 2, t: 'top = 2' }] },
        { label: 'pop() → 30', values: [10, 20, '', '', ''], hot: [1], pointers: [{ i: 1, t: 'top = 1' }] },
        { label: 'push 40', values: [10, 20, 40, '', ''], hot: [2], pointers: [{ i: 2, t: 'top = 2' }] },
      ], caption: 'An array of capacity 5. top is the index of the last item; an empty stack has top = −1.' },
      side: { head: 'The rules', items: ['push: top++, then store.', 'pop: read, then top−−.', 'Full when top == capacity − 1.', 'Empty when top == −1.'] },
    },
    {
      type: 'table', title: 'The stack ADT',
      head: ['Operation', 'Does', 'Cost', 'Fails when'],
      widths: [0.2, 0.36, 0.14, 0.3],
      rows: [
        ['push(x)', 'Put x on top', 'O(1)', 'Full: overflow (array version)'],
        ['pop()', 'Remove and return the top', 'O(1)', 'Empty: underflow'],
        ['peek()', 'Return the top without removing it', 'O(1)', 'Empty: underflow'],
        ['isEmpty()', 'true if no items', 'O(1)', 'Never'],
        ['size()', 'Number of items', 'O(1)', 'Never'],
      ],
      note: 'An ADT says what the operations do, not how. Arrays and linked nodes both meet this contract.',
    },
    {
      type: 'code', title: 'ArrayStack with overflow checks', lang: 'java', file: 'ArrayStack.java',
      code: `public class ArrayStack {
    private final int[] data;
    private int top = -1;                 // empty
    public ArrayStack(int cap) { data = new int[cap]; }

    public void push(int x) {
        if (top == data.length - 1)
            throw new IllegalStateException("Stack overflow");
        data[++top] = x;
    }

    public int pop() { int x = peek(); top--; return x; }

    public int peek() {
        if (isEmpty())
            throw new IllegalStateException("Stack underflow");
        return data[top];
    }

    public boolean isEmpty() { return top == -1; }
}`,
      points: ['++top increments first, then stores.', 'pop() reuses peek() for the empty check.', 'Throwing beats returning a magic −1.'],
    },
    {
      type: 'cards', title: 'Stacks you use every day',
      cards: [
        { icon: 'LuUndo2', head: 'Undo', text: 'Each edit is pushed; Ctrl+Z pops the latest one.' },
        { icon: 'LuArrowLeft', head: 'Browser back', text: 'Visited pages pile up; Back pops to the previous page.' },
        { icon: 'LuCpu', head: 'Call stack', text: 'Every method call pushes a frame; return pops it.' },
        { icon: 'LuBraces', head: 'Parsers', text: 'Compilers match brackets and evaluate expressions with stacks.' },
      ],
    },

    // ---------------- Session 32 ----------------
    { type: 'divider', n: 32, icon: 'LuBoxes', topics: ['Array-backed vs linked-node stacks', 'A generic Stack<T>', 'Why java.util.Stack is legacy', 'ArrayDeque as a stack'] },
    {
      type: 'diagram', title: 'A linked stack: the head is the top',
      visual: { kind: 'boxes', nodes: [
        { id: 't', x: 0, y: 30, w: 14, h: 22, t: 'top', tone: 'acc' },
        { id: 'a', x: 22, y: 26, w: 18, h: 30, t: '30', s: 'pushed last', tone: 'sky' },
        { id: 'b', x: 48, y: 26, w: 18, h: 30, t: '20' },
        { id: 'c', x: 74, y: 26, w: 18, h: 30, t: '10', s: 'next = null' },
      ], edges: [{ a: 't', b: 'a' }, { a: 'a', b: 'b', t: 'next' }, { a: 'b', b: 'c', t: 'next' }] },
      side: { head: 'Why the head', items: ['push = insert at the head: O(1).', 'pop = remove the head: O(1).', 'No capacity, so no overflow.', 'Each node costs extra memory for next.'] },
    },
    {
      type: 'code', title: 'A generic LinkedStack<T>', lang: 'java', file: 'LinkedStack.java',
      code: `public class LinkedStack<T> {
    private static class Node<T> {
        final T value; final Node<T> next;
        Node(T v, Node<T> n) { value = v; next = n; }
    }
    private Node<T> top;
    private int size;

    public void push(T x) { top = new Node<>(x, top); size++; }

    public T pop() {
        if (top == null)
            throw new java.util.NoSuchElementException("empty");
        T v = top.value;
        top = top.next;           // old top becomes garbage
        size--;
        return v;
    }
    public T peek() { return top == null ? null : top.value; }
    public boolean isEmpty() { return top == null; }
}`,
      points: ['<T> lets one class hold Integer, String or anything.', 'push links the new node in front of the old top.', 'Every operation is O(1).'],
    },
    {
      type: 'compare', title: 'Array stack or linked stack?', vs: true,
      cols: [
        { head: 'Array-backed', icon: 'LuRows3', tone: 'sky', items: ['Contiguous memory: cache-friendly and fast', 'Fixed capacity, or resize by doubling', 'No per-item pointer overhead', 'Overflow possible if not resized'] },
        { head: 'Linked nodes', icon: 'LuLink', tone: 'warn', items: ['Grows one node at a time', 'Never full until memory runs out', 'Extra next reference per item', 'Scattered memory: slower in practice'] },
      ],
      verdict: 'Both are O(1) per operation. A resizable array usually wins on speed; that is what ArrayDeque does.',
    },
    {
      type: 'table', title: 'java.util.Stack or ArrayDeque?',
      head: ['', 'java.util.Stack', 'ArrayDeque'],
      widths: [0.24, 0.38, 0.38],
      rows: [
        ['Since', 'Java 1.0 (extends Vector)', 'Java 6 (implements Deque)'],
        ['Synchronised', 'Yes: slower, even single-threaded', 'No: fast'],
        ['Breaks LIFO?', 'Yes: get(i), insertElementAt(…)', 'No index access'],
        ['Iteration order', 'Bottom to top (surprising)', 'Top to bottom'],
        ['null items', 'Allowed', 'Not allowed (NullPointerException)'],
      ],
      note: 'The Java documentation itself recommends Deque<Integer> stack = new ArrayDeque<>();',
    },
    {
      type: 'code', title: 'ArrayDeque as a stack', lang: 'java', file: 'DequeStackDemo.java',
      code: `import java.util.ArrayDeque;
import java.util.Deque;

public class DequeStackDemo {
    public static void main(String[] args) {
        Deque<String> pages = new ArrayDeque<>();

        pages.push("home");          // addFirst
        pages.push("courses");
        pages.push("week-9");

        System.out.println(pages.peek());   // week-9
        System.out.println(pages.pop());    // week-9  (Back)
        System.out.println(pages.pop());    // courses
        System.out.println(pages);          // [home]

        // pop() on an empty deque throws NoSuchElementException
        // pollFirst() returns null instead
        System.out.println(pages.size());   // 1
    }
}`,
      points: ['push, pop and peek all work at the front.', 'Program to the Deque interface.', 'Use pollFirst() when empty is normal, not an error.'],
    },
    { type: 'quiz', questions: [
      { q: 'Push 1, 2, 3, then pop twice. What is on top?', options: ['1', '2', '3', 'Nothing'], answer: 0, why: 'Pops remove 3 then 2, leaving 1 on top.' },
      { q: 'Why prefer ArrayDeque to java.util.Stack?', options: ['It allows null', 'It is unsynchronised and keeps LIFO strict', 'It has get(i)', 'It is older'], answer: 1, why: 'Stack extends Vector: synchronised and allows index access that breaks LIFO.' },
    ] },

    // ---------------- Session 33 ----------------
    { type: 'divider', n: 33, icon: 'LuBraces', topics: ['Balanced brackets: ( ) [ ] { }', 'Tracing the stack by hand', 'Reversing a string', 'Undo and redo with two stacks'] },
    {
      type: 'diagram', title: 'Checking “{ [ ( ) ] }” with a stack',
      visual: { kind: 'array', rows: [
        { label: 'input', values: ['{', '[', '(', ')', ']', '}'], hot: [3], pointers: [{ i: 3, t: 'i' }] },
        { label: 'stack before', values: ['{', '[', '('], hot: [2] },
        { label: 'stack after', values: ['{', '['], hot: [1] },
      ], caption: 'At i = 3 the closer “)” matches the top “(”, so pop. At the end the stack is empty: balanced.' },
      side: { head: 'Algorithm', items: ['Opener: push it.', 'Closer: stack empty or top does not match? Unbalanced.', 'Otherwise pop.', 'At the end: balanced only if the stack is empty.'] },
    },
    {
      type: 'code', title: 'Balanced-brackets validator', lang: 'java', file: 'Brackets.java',
      code: `public static boolean isBalanced(String s) {
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);
        } else if (c == ')' || c == ']' || c == '}') {
            if (st.isEmpty()) return false;    // no opener
            if (!matches(st.pop(), c)) return false;
        }                                      // ignore others
    }
    return st.isEmpty();                       // unclosed?
}

static boolean matches(char open, char close) {
    return (open == '(' && close == ')')
        || (open == '[' && close == ']')
        || (open == '{' && close == '}');
}

// "{[()]}" true    "([)]" false
// "((" false       "a(b)c" true`,
      codeW: 8.4,
      points: ['“([)]” fails: “)” meets “[” on top.', '“((” fails at the end: stack not empty.', 'O(n) time, O(n) space in the worst case.'],
    },
    {
      type: 'diagram', title: 'Undo and redo with two stacks',
      visual: { kind: 'boxes', nodes: [
        { id: 'e', x: 0, y: 0, w: 30, h: 22, t: 'New edit', s: 'push to undo; clear redo', tone: 'sky' },
        { id: 'u', x: 36, y: 0, w: 28, h: 46, t: 'undo stack', s: 'type “b” · type “a” · bold', tone: 'acc' },
        { id: 'r', x: 72, y: 0, w: 28, h: 46, t: 'redo stack', s: '(empty until you undo)' },
        { id: 'z', x: 36, y: 62, w: 28, h: 22, t: 'Ctrl+Z', s: 'pop undo → push redo' },
        { id: 'y', x: 72, y: 62, w: 28, h: 22, t: 'Ctrl+Y', s: 'pop redo → push undo' },
      ], edges: [{ a: 'e', b: 'u' }, { a: 'u', b: 'z' }, { a: 'r', b: 'y' }] },
      side: { head: 'The one tricky rule', items: ['A new edit after undoing clears the redo stack.', 'Otherwise redo would replay a dead branch.', 'Store commands, not whole documents.', 'Same idea: browser back and forward.'] },
    },
    {
      type: 'code', title: 'Undo and redo in a tiny editor', lang: 'java', file: 'Editor.java',
      code: `class Editor {
    private final StringBuilder text = new StringBuilder();
    private final Deque<String> undo = new ArrayDeque<>();
    private final Deque<String> redo = new ArrayDeque<>();

    void type(String s) {
        undo.push(text.toString());     // snapshot before
        redo.clear();                   // new branch
        text.append(s);
    }

    void undo() { move(undo, redo); }
    void redo() { move(redo, undo); }

    private void move(Deque<String> from, Deque<String> to) {
        if (from.isEmpty()) return;
        to.push(text.toString());
        text.setLength(0);
        text.append(from.pop());
    }
}`,
      codeW: 8.4,
      points: ['Undo and redo are mirror images: one helper.', 'A new edit clears the redo stack.', 'Reversing a string is the same idea: push all, pop all.'],
    },

    // ---------------- Session 34 ----------------
    { type: 'divider', n: 34, icon: 'LuCalculator', topics: ['Infix, prefix and postfix', 'Precedence and associativity', 'Infix to postfix (shunting-yard)', 'Evaluating postfix'] },
    {
      type: 'table', title: 'Three ways to write the same expression',
      head: ['Notation', 'Operator goes', 'Example', 'Needs brackets?'],
      widths: [0.18, 0.24, 0.34, 0.24],
      rows: [
        ['Infix', 'Between operands', '(A + B) * C', 'Yes, to override precedence'],
        ['Prefix (Polish)', 'Before operands', '* + A B C', 'Never'],
        ['Postfix (reverse Polish)', 'After operands', 'A B + C *', 'Never'],
      ],
      note: 'Postfix is easy for a machine: read left to right, push operands, apply each operator to the top two. No precedence rules needed.',
    },
    {
      type: 'table', title: 'Precedence and associativity',
      head: ['Operators', 'Precedence', 'Associativity', 'So'],
      widths: [0.18, 0.18, 0.22, 0.42],
      rows: [
        ['^', 'Highest (3)', 'Right to left', '2 ^ 3 ^ 2 = 2 ^ 9 = 512'],
        ['*  /  %', '2', 'Left to right', '8 / 4 / 2 = (8 / 4) / 2 = 1'],
        ['+  −', 'Lowest (1)', 'Left to right', '9 − 4 − 2 = (9 − 4) − 2 = 3'],
        ['( )', 'Overrides all', '—', '(9 − 4) * 2 = 10'],
      ],
    },
    {
      type: 'table', title: 'Trace: A + B * C − D to postfix',
      head: ['Read', 'Action', 'Stack', 'Output'],
      widths: [0.12, 0.42, 0.18, 0.28],
      rows: [
        ['A', 'Operand: output it', '', 'A'],
        ['+', 'Stack empty: push', '+', 'A'],
        ['B', 'Operand: output it', '+', 'A B'],
        ['*', '* beats + on top: push', '+ *', 'A B'],
        ['C', 'Operand: output it', '+ *', 'A B C'],
        ['−', 'Pop * and + (≥ precedence), then push −', '−', 'A B C * +'],
        ['D, end', 'Output D, then pop the rest', '', 'A B C * + D −'],
      ],
    },
    {
      type: 'code', title: 'Infix to postfix', lang: 'java', file: 'Postfix.java',
      code: `static String toPostfix(String infix) {
    StringJoiner out = new StringJoiner(" ");
    Deque<Character> ops = new ArrayDeque<>();
    for (char c : infix.replace(" ", "").toCharArray()) {
        if (Character.isLetterOrDigit(c)) out.add("" + c);
        else if (c == '(') ops.push(c);
        else if (c == ')') {
            while (ops.peek() != '(') out.add("" + ops.pop());
            ops.pop();                            // drop '('
        } else {
            while (!ops.isEmpty() && popsBefore(ops.peek(), c))
                out.add("" + ops.pop());
            ops.push(c);
        }
    }
    while (!ops.isEmpty()) out.add("" + ops.pop());
    return out.toString();
}
static boolean popsBefore(char top, char c) {
    return prec(top) > prec(c) || (prec(top) == prec(c) && c != '^');
}`,
      codeW: 8.4,
      points: ['prec: ^ = 3, * and / = 2, + and − = 1, “(” = 0.', 'Equal precedence pops too, except right-associative ^.', 'Single-character operands keep it short.'],
    },
    {
      type: 'code', title: 'Evaluate a postfix expression', lang: 'java', file: 'Postfix.java',
      code: `static int evalPostfix(String postfix) {
    Deque<Integer> st = new ArrayDeque<>();
    for (String tok : postfix.trim().split("\\\\s+")) {
        if (tok.matches("-?\\\\d+")) {
            st.push(Integer.parseInt(tok));
            continue;
        }
        int b = st.pop(), a = st.pop();      // order matters!
        st.push(switch (tok) {
            case "+" -> a + b;
            case "-" -> a - b;
            case "*" -> a * b;
            case "/" -> a / b;
            case "^" -> (int) Math.pow(a, b);
            default -> throw new IllegalArgumentException(tok);
        });
    }
    if (st.size() != 1) throw new IllegalStateException("bad");
    return st.pop();
}
// evalPostfix("5 1 2 + 4 * + 3 -")  ->  14`,
      points: ['Pop b first, then a: a − b, not b − a.', 'One value must remain at the end.', 'Each token is handled once: O(n).'],
    },
    {
      type: 'mistakes', title: 'Stack mistakes',
      items: [
        { bad: 'Calling pop() without checking isEmpty().', fix: 'Underflow throws. Check first, or use pollFirst() and test for null.' },
        { bad: 'Computing b − a when evaluating postfix.', fix: 'The first pop is the right operand. a = second pop, b = first pop.' },
        { bad: 'Popping equal-precedence ^ operators.', fix: '^ is right-associative: 2 ^ 3 ^ 2 must give 2 3 2 ^ ^.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What is the postfix form of (A + B) * C?', options: ['A B C + *', 'A B + C *', '* + A B C', 'A + B C *'], answer: 1, why: 'The brackets make A + B happen first, then multiply by C.' },
      { q: 'What does “6 2 / 3 *” evaluate to?', options: ['1', '9', '4', '36'], answer: 1, why: '6 / 2 = 3, then 3 * 3 = 9.' },
    ] },
    {
      type: 'lab', title: 'Labs 1–4: stacks in Java', ref: 'M2 · Labs 1–4', time: '4 × 1 hour',
      goal: 'Build both stack implementations, then use them for brackets and expressions, tested on at least 10 inputs each.',
      steps: [
        'ArrayStack: push, pop, peek and display, with overflow and underflow checks.',
        'LinkedStack and a generic Stack<T>; reuse the same tests.',
        'Balanced-brackets validator with ArrayDeque<Character>.',
        'Infix-to-postfix converter and postfix evaluator on 10 expressions.',
      ],
      deliver: 'A Java project with a main() test table per lab; push to GitHub for sign-off.',
      visual: { kind: 'terminal', title: 'java Postfix', lines: ['A+B*C-D', ' -> A B C * + D -', '(A+B)*C', ' -> A B + C *', '5 1 2 + 4 * + 3 -', ' = 14', '10/10 passed'] },
    },
  ],
  recap: [
    'A stack is LIFO: push, pop and peek all work on the top in O(1).',
    'Array stacks are fast but can overflow; linked stacks grow freely.',
    'Use Deque<T> with ArrayDeque; java.util.Stack is legacy.',
    'Brackets: push openers, pop and match closers, end with an empty stack.',
    'Postfix needs no brackets: convert with an operator stack, evaluate with a value stack.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Convert five infix expressions to postfix on paper.', 'Add a resizing push() that doubles the array.'] },
    { level: 'Core', items: ['Valid Parentheses (LeetCode 20).', 'Evaluate Reverse Polish Notation (LeetCode 150).'] },
    { level: 'Stretch', items: ['Min Stack (LeetCode 155): getMin() in O(1).', 'Extend the converter to multi-digit numbers.'] },
  ],
  next: {
    cards: [
      { icon: 'LuArrowRightLeft', k: 'Next week', t: 'Monotonic stacks, the queue ADT, circular queues, deques and the sliding-window maximum.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Labs 1–4 signed off: two stacks, the bracket validator and the expression tools.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'For each day’s price, how many days until a higher price? Can you do it in one pass?' },
    ],
  },
};
