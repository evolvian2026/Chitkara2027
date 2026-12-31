// Linux Administration, week 9: first shell scripts, lab assessment 8, arithmetic and parameters. Sessions 23–25.
module.exports = {
  weekTitle: 'First shell scripts',
  outcomes: [
    { icon: 'LuFileCode', t: 'Write a script with a shebang, comments and variables, and run it three ways.' },
    { icon: 'LuMessageSquare', t: 'Talk to the user with read, echo and printf.' },
    { icon: 'LuClipboardCheck', t: 'Pass lab assessment 8: extract, correct and summarise text with grep, sed and awk.' },
    { icon: 'LuCalculator', t: 'Do integer arithmetic with $(( )), let and expr.' },
    { icon: 'LuTerminal', t: 'Use positional parameters, $#, "$@", shift and exit codes in your own scripts.' },
  ],
  roadmap: [
    { icon: 'LuColumns3', k: 'Week 8', t: 'Assessment 7 and awk', s: 'Shell environment; fields and reports.' },
    { icon: 'LuMapPin', k: 'This week', t: 'First shell scripts', s: 'Assessment 8, arithmetic, parameters.' },
    { icon: 'LuGitBranch', k: 'Week 10', t: 'Decision making', s: 'test, if, case, menus; assessment 9.' },
    { icon: 'LuFlaskConical', k: 'Lab 9', t: 'System summary script', s: 'Your first useful admin script.' },
  ],
  body: [
    // ---------------- Session 23 ----------------
    { type: 'divider', n: 23, icon: 'LuFileCode', topics: ['Why script at all?', 'Shebang, comments and structure', 'Running with bash, ./ and source', 'Variables, read, echo and printf'] },
    {
      type: 'keyidea', icon: 'LuFileCode',
      statement: 'A shell script is the commands you already type, saved in a file and run in order. If you have typed the same five commands twice, it is time to write a script.',
      sub: 'Scripts are repeatable, reviewable and shareable: the same steps, the same way, every time.',
    },
    {
      type: 'diagram', title: 'From idea to running script',
      visual: { kind: 'flow', steps: [
        { t: 'Write', s: 'nano hello.sh' },
        { t: 'Shebang', s: '#!/usr/bin/env bash' },
        { t: 'Permit', s: 'chmod +x hello.sh' },
        { t: 'Run', s: './hello.sh' },
        { t: 'Check', s: 'echo $?' },
      ] },
      side: { head: 'What each step does', items: ['The shebang picks the interpreter.', 'chmod +x makes the file executable.', './ is needed: . is not on PATH.', '$? is 0 for success, anything else for failure.'] },
    },
    {
      type: 'code', title: 'Anatomy of a script', lang: 'bash', file: 'hello.sh',
      code: `#!/usr/bin/env bash
# hello.sh: greet the user and show where they are
# usage: ./hello.sh

readonly APP="hello"          # a constant
greeting="Good morning"       # no spaces around =
today=$(date +%A)             # command substitution

echo "$APP: $greeting, $USER"
echo "Today is $today and you are in $(pwd)"

# printf gives exact formatting
printf "%-10s %s\\n" "Shell:" "$SHELL"
printf "%-10s %d files here\\n" "Count:" "$(ls | wc -l)"

exit 0                        # success`,
      points: ['Comments start with #; the first line is special.', 'Quote every variable: "$name".', 'readonly stops a value being changed.'],
    },
    {
      type: 'table', title: 'Three ways to run a script',
      head: ['Command', 'Needs +x?', 'Runs in', 'Use it for'],
      widths: [0.22, 0.14, 0.28, 0.36],
      rows: [
        ['bash hello.sh', 'No', 'A new bash process', 'Quick tests; ignores the shebang'],
        ['./hello.sh', 'Yes', 'A new process, interpreter from the shebang', 'Normal use'],
        ['source hello.sh  (or . hello.sh)', 'No', 'Your current shell', 'Loading variables, functions, .bashrc'],
      ],
      note: 'A script run with ./ cannot change your current directory or variables: it runs in a child process. source can.',
    },
    {
      type: 'table', title: 'Variable rules that trip people up',
      head: ['Write', 'Result', 'Why'],
      widths: [0.32, 0.26, 0.42],
      rows: [
        ['name=Asha', 'Works', 'No spaces around ='],
        ['name = Asha', 'name: command not found', 'bash runs “name” with arguments “=” and “Asha”'],
        ['echo "$name"', 'Asha', 'Double quotes expand variables'],
        ["echo '$name'", '$name', 'Single quotes are literal'],
        ['echo "${name}_backup"', 'Asha_backup', 'Braces mark where the name ends'],
        ['readonly PI=3', 'PI=4 fails', 'Constants cannot be reassigned'],
      ],
    },
    {
      type: 'code', title: 'read, echo and printf', lang: 'bash', file: 'register.sh',
      code: `#!/usr/bin/env bash
# register.sh: ask for details and print a neat card

read -rp "Your name: " name
read -rp "Roll number: " roll
read -rsp "Choose a PIN: " pin      # -s hides typing
echo                          # newline after -s input

echo "Thanks, $name."
printf "\\n%-8s | %s\\n" "Name" "$name"
printf "%-8s | %s\\n" "Roll" "$roll"
printf "%-8s | %s\\n" "PIN" "\${#pin} digits (hidden)"

# $ ./register.sh
# Your name: Asha
# Roll number: 2310991234
# Choose a PIN:
# Thanks, Asha.`,
      points: ['-r keeps backslashes; -p shows a prompt.', 'printf never adds a newline you did not ask for.', '%-8s left-aligns in 8 columns.'],
    },
    {
      type: 'mistakes', title: 'First-script mistakes',
      items: [
        { bad: './hello.sh: Permission denied', fix: 'The file is not executable. Run chmod +x hello.sh once.' },
        { bad: 'Writing count = 5.', fix: 'Spaces turn it into a command. Write count=5.' },
        { bad: 'cp $file /backup with a file named “my notes.txt”.', fix: 'Unquoted, it splits into two words. Write cp "$file" /backup.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which run can change your current shell’s directory?', options: ['./go.sh', 'bash go.sh', 'source go.sh', 'sh go.sh'], answer: 2, why: 'source runs the commands in your current shell, not a child process.' },
      { q: 'What does echo \'$HOME\' print?', options: ['/home/student', '$HOME', 'Nothing', 'An error'], answer: 1, why: 'Single quotes stop all expansion.' },
    ] },

    // ---------------- Session 24 ----------------
    { type: 'divider', n: 24, icon: 'LuClipboardCheck', topics: ['Lab assessment 8 brief', 'The two data files', 'Extract, correct, summarise', 'How it is marked'] },
    {
      type: 'cards', title: 'Lab assessment 8: what you must show',
      cards: [
        { icon: 'LuSearch', head: 'Extract', text: 'grep with regular expressions: matching log lines and student records.' },
        { icon: 'LuPencil', head: 'Correct', text: 'sed: fix misspelt branch names and bad dates, keeping a .bak copy.' },
        { icon: 'LuSigma', head: 'Summarise', text: 'awk: counts, totals and averages in a printf-formatted report.' },
        { icon: 'LuFileText', head: 'Record', text: 'Every command and its output in lab8.log or lab8.sh.' },
      ],
    },
    {
      type: 'code', title: 'A worked path through the assessment', lang: 'bash', file: 'lab8.sh',
      code: `#!/usr/bin/env bash
# lab8.sh: lab assessment 8 (access.log and students.csv)

# 1. extract: all 4xx and 5xx requests to /api
grep -E '" [45][0-9]{2} ' access.log | grep '/api/' > errors.txt
wc -l < errors.txt

# 2. extract: students whose roll number is not 10 digits
grep -vE '^[0-9]{10},' students.csv

# 3. correct: "Comp Sci" -> "CSE"; dd/mm/yyyy -> yyyy-mm-dd
sed -E -i.bak \\
  -e 's/Comp Sci/CSE/g' \\
  -e 's#([0-9]{2})/([0-9]{2})/([0-9]{4})#\\3-\\2-\\1#g' \\
  students.csv

# 4. summarise: average marks per branch ($3 branch, $4 marks)
awk -F, 'NR > 1 { s[$3] += $4; n[$3]++ }
  END { for (b in s)
          printf "%-6s %3d %6.1f\\n", b, n[b], s[b] / n[b] }' \\
  students.csv | sort`,
      codeW: 8.4,
      points: ['Test each command on head first.', 'sed -i.bak keeps the original.', 'NR > 1 skips the CSV header.'],
    },
    {
      type: 'table', title: 'How assessment 8 is marked',
      head: ['Check', 'Evidence', 'Marks'],
      widths: [0.22, 0.6, 0.18],
      rows: [
        ['Extraction', 'Correct regex for each grep question, with output', '3'],
        ['Correction', 'sed edits applied, .bak kept, diff shown', '3'],
        ['Summary', 'awk report with correct totals and formatting', '3'],
        ['Explanation', 'One line per command on what it does', '1'],
      ],
    },
    {
      type: 'steps', title: 'Working method for a two-hour lab',
      steps: [
        { icon: 'LuCopy', head: 'Copy the data', text: 'Work on copies in ~/lab8; never edit the only original.' },
        { icon: 'LuEye', head: 'Look first', text: 'head, wc -l and cut -d, -f1-4 | head to learn the layout.' },
        { icon: 'LuTestTube', head: 'Build up', text: 'Grow each pipeline one command at a time, checking output.' },
        { icon: 'LuSave', head: 'Save as you go', text: 'Paste each working command into lab8.sh with a comment.' },
      ],
    },
    {
      type: 'mistakes', title: 'Where marks are lost in assessment 8',
      items: [
        { bad: 'sed -i without a backup, then a wrong pattern.', fix: 'The data is gone. Preview with sed -n "s/…/…/p" first, then use -i.bak.' },
        { bad: 'Averages that include the header row.', fix: 'awk treats the header as a record. Skip it with NR > 1.' },
        { bad: 'grep 404 matching a byte count like 14040.', fix: 'Test the status field only, for example with awk \'$9 == 404\'.' },
      ],
    },

    // ---------------- Session 25 ----------------
    { type: 'divider', n: 25, icon: 'LuCalculator', topics: ['Arithmetic: $(( )), let and expr', 'Positional parameters $0–$9', '$#, "$@", $* and $?', 'shift and exit codes'] },
    {
      type: 'table', title: 'Three ways to do arithmetic',
      head: ['Form', 'Example', 'Notes'],
      widths: [0.2, 0.36, 0.44],
      rows: [
        ['$(( ))', 'total=$(( a + b * 2 ))', 'Modern and preferred; no $ needed inside'],
        ['let', 'let "count += 1"', 'Assigns; quote it if it contains spaces'],
        ['expr', 'expr $a \\* $b', 'Old and external; * must be escaped'],
        ['(( ))', '(( count++ ))', 'Arithmetic as a command; also a true/false test'],
      ],
      note: 'bash arithmetic is integer only: $(( 7 / 2 )) is 3. For decimals use awk or bc.',
    },
    {
      type: 'code', title: 'Integer arithmetic in practice', lang: 'bash', file: 'calc.sh',
      code: `#!/usr/bin/env bash
read -rp "First number: " a
read -rp "Second number: " b

echo "Sum:        $(( a + b ))"
echo "Difference: $(( a - b ))"
echo "Product:    $(( a * b ))"
echo "Quotient:   $(( a / b ))   remainder $(( a % b ))"
echo "Power:      $(( a ** 2 ))"

(( big = a > b ? a : b ))           # ternary works too
echo "Larger:     $big"

# decimals need awk (or bc)
awk -v x="$a" -v y="$b" \\
  'BEGIN { printf "Exact:      %.2f\\n", x / y }'`,
      points: ['Division by zero stops the script with an error.', '** is power; % is remainder.', 'awk -v passes shell values in safely.'],
    },
    {
      type: 'diagram', title: 'How a command line becomes parameters',
      visual: { kind: 'array', rows: [
        { label: 'you type', values: ['copy', 'a', 'b', 'c'], hot: [0] },
        { label: 'the script sees', values: ['$0', '$1', '$2', '$3'], hot: [0] },
      ], caption: 'For ./copy.sh a b c: $# = 3 (not counting $0), and "$@" expands to "a" "b" "c".' },
      side: { head: 'Special parameters', items: ['$0: the script’s name.', '$1 … $9, then ${10}: arguments.', '$#: how many arguments.', '$?: exit status of the last command.'] },
    },
    {
      type: 'code', title: 'Looping over arguments with shift', lang: 'bash', file: 'args.sh',
      code: `#!/usr/bin/env bash
# args.sh: show every argument, then process them with shift

echo "Script: $0"
echo "Count:  $#"
echo "All:    $*"

n=1
while (( $# > 0 )); do           # until no arguments are left
  echo "Arg $n: $1"
  shift                           # $2 becomes $1, $# drops by 1
  (( n++ ))
done

# $ ./args.sh red "light blue" green
# Script: ./args.sh
# Count:  3
# Arg 1: red
# Arg 2: light blue
# Arg 3: green`,
      points: ['shift throws $1 away and renumbers the rest.', '"light blue" stays one argument because it was quoted.', 'Next week: for loops over "$@".'],
    },
    {
      type: 'compare', title: '"$@" or "$*"?', vs: true,
      cols: [
        { head: '"$@"', icon: 'LuList', tone: 'good', items: ['Each argument stays a separate word', '"light blue" stays one argument', 'Use it to pass arguments on: cp "$@" /tmp', 'Almost always what you want'] },
        { head: '"$*"', icon: 'LuText', tone: 'warn', items: ['All arguments joined into one string', 'Joined with the first character of IFS (a space)', 'Use it for messages: echo "Got: $*"', 'Wrong for passing arguments on'] },
      ],
      verdict: 'Pass arguments with "$@"; print them with "$*". Unquoted $@ and $* both break on spaces.',
    },
    {
      type: 'code', title: 'Validate arguments and set exit codes', lang: 'bash', file: 'need2.sh',
      code: `#!/usr/bin/env bash
# need2.sh: copy SOURCE to DEST, with proper exit codes

if (( $# != 2 )); then
  echo "usage: $0 SOURCE DEST" >&2     # errors go to stderr
  exit 2                               # 2 = wrong usage
fi

src=$1
dest=$2

cp -- "$src" "$dest"
status=$?
if (( status != 0 )); then
  echo "copy failed (status $status)" >&2
  exit 1                               # 1 = general failure
fi
echo "copied $src -> $dest"            # exit status 0`,
      points: ['>&2 keeps errors out of piped output.', '0 means success; 1 to 255 are failures.', '-- stops a file named -r being read as an option.'],
    },
    {
      type: 'code', title: 'Lab 9 preview: a system summary script', lang: 'bash', file: 'sysinfo.sh',
      code: `#!/usr/bin/env bash
# sysinfo.sh: one-screen summary of this machine

printf "%-12s %s\\n" "Host:"    "$(hostname)"
printf "%-12s %s\\n" "User:"    "$USER"
printf "%-12s %s\\n" "Kernel:"  "$(uname -r)"
printf "%-12s %s\\n" "Uptime:"  "$(uptime -p)"

mem_total=$(free -m | awk '/Mem:/ { print $2 }')
mem_used=$(free -m | awk '/Mem:/ { print $3 }')
printf "%-12s %d / %d MB (%d%%)\\n" "Memory:" \\
  "$mem_used" "$mem_total" $(( mem_used * 100 / mem_total ))

disk=$(df -h / | awk 'NR == 2 { print $5 }')
printf "%-12s %s used\\n" "Disk (/):" "$disk"
printf "%-12s %d\\n" "Processes:" "$(ps -e --no-headers | wc -l)"`,
      points: ['Each line: a command inside $( ).', 'awk picks one number out of free and df.', 'Integer % with $(( )).'],
    },
    {
      type: 'mistakes', title: 'Arithmetic and parameter mistakes',
      items: [
        { bad: 'echo $(( 7 / 2 )) and expecting 3.5.', fix: 'bash only does integers. Use awk or bc for decimals.' },
        { bad: 'Reading $10 as the tenth argument.', fix: '$10 is $1 followed by 0. Write ${10}.' },
        { bad: 'exit 1 on success, or no exit code at all after an error.', fix: '0 is success. Callers and cron rely on the status.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'For ./s.sh a "b c" d, what is $#?', options: ['3', '4', '5', '2'], answer: 0, why: '"b c" is one quoted argument, so there are three.' },
      { q: 'What is $(( 17 % 5 ))?', options: ['3', '2', '3.4', '12'], answer: 1, why: '17 = 3 × 5 + 2, so the remainder is 2.' },
    ] },
    {
      type: 'lab', title: 'Lab 9: system information summary', ref: 'T17 · Lab 9', time: '1 hour',
      goal: 'Write sysinfo.sh: a neat one-screen summary of host, user, kernel, uptime, memory, disk and processes.',
      steps: [
        'Shebang, usage comment and readonly constants.',
        'Collect each value with command substitution.',
        'Compute memory use as a percentage with $(( )).',
        'Accept an optional -s flag ($1) for a one-line summary.',
      ],
      deliver: 'sysinfo.sh committed to your lab repository, with sample output; trainer sign-off.',
      visual: { kind: 'terminal', title: 'sysinfo.sh', lines: ['$ ./sysinfo.sh', 'Host:      lab-12', 'Kernel:    6.8.0-generic', 'Memory:    2140/7820 MB (27%)', 'Disk (/):  41% used', 'Processes: 213'] },
    },
  ],
  recap: [
    'A script starts with a shebang, is made executable with chmod +x and runs with ./.',
    'No spaces around =; quote every variable; readonly for constants.',
    'read -rp asks; echo prints; printf formats exactly.',
    'Arithmetic is integer: $(( )) is the modern form.',
    '$1…$9, $#, "$@", shift and exit codes make scripts behave like real commands.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Write age.sh: read a birth year and print the age.', 'Print $0, $# and "$@" for three different command lines.'] },
    { level: 'Core', items: ['rect.sh LENGTH WIDTH: print area and perimeter; exit 2 on bad usage.', 'Sum any number of arguments with a shift loop.'] },
    { level: 'Stretch', items: ['Add a percentage bar (#####-----) to the memory line of sysinfo.sh.', 'Make lab8.sh print a summary header with the date and line counts.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGitBranch', k: 'Next week', t: 'test, [ ] and [[ ]], if and case, menu scripts, and lab assessment 9 on first scripts.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Assessment 8 submitted; sysinfo.sh committed for lab 9.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Your script needs exactly two arguments. How should it react to one, or to three?' },
    ],
  },
};
