// Linux Administration, week 10: decision making, lab assessment 9, case and menus. Sessions 26–28.
module.exports = {
  weekTitle: 'Decision making in scripts',
  outcomes: [
    { icon: 'LuSquareCheck', t: 'Write numeric, string and file tests with test, [ ] and [[ ]].' },
    { icon: 'LuGitBranch', t: 'Branch with if, elif and else, and combine conditions with &&, || and !.' },
    { icon: 'LuShieldCheck', t: 'Validate arguments and input, and exit with a meaningful status.' },
    { icon: 'LuClipboardCheck', t: 'Pass lab assessment 9: three first scripts, tested and explained.' },
    { icon: 'LuListChecks', t: 'Build menu-driven scripts with case, and check paths and permissions (lab 10).' },
  ],
  roadmap: [
    { icon: 'LuFileCode', k: 'Week 9', t: 'First shell scripts', s: 'Assessment 8, arithmetic, parameters.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Decision making', s: 'test, if, case, menus; assessment 9.' },
    { icon: 'LuRepeat', k: 'Week 11', t: 'Loops', s: 'for, while, until; processing many files.' },
    { icon: 'LuFlaskConical', k: 'Lab 10', t: 'Path inspector', s: 'File or directory, and its permissions.' },
  ],
  body: [
    // ---------------- Session 26 ----------------
    { type: 'divider', n: 26, icon: 'LuSquareCheck', topics: ['How if uses exit status', 'The test command, [ ] and [[ ]]', 'Numeric, string and file tests', 'Branching with elif, &&, || and !'] },
    {
      type: 'keyidea', icon: 'LuSquareCheck',
      statement: 'In bash, if does not evaluate an expression. It runs a command and looks at its exit status: 0 means true, anything else means false. [ is simply a command that exits 0 when its test passes.',
      sub: 'That is why if grep -q root /etc/passwd works with no brackets at all.',
    },
    {
      type: 'table', title: 'test, [ ] and [[ ]]',
      head: ['Form', 'What it is', 'Strengths', 'Watch out'],
      widths: [0.16, 0.24, 0.32, 0.28],
      rows: [
        ['test EXPR', 'A builtin command', 'Portable to any POSIX shell', 'Easy to misread'],
        ['[ EXPR ]', 'The same command, named [', 'Portable; the classic form', 'Spaces and quotes required'],
        ['[[ EXPR ]]', 'Bash keyword', 'No word splitting; &&, ||, patterns, =~', 'Bash only, not sh'],
        ['(( EXPR ))', 'Arithmetic test', 'Natural maths: (( a > b ))', 'Integers only'],
      ],
      note: 'In bash scripts, prefer [[ ]] for strings and files, and (( )) for numbers.',
    },
    {
      type: 'table', title: 'The tests you will use most',
      head: ['Numbers', 'Meaning', 'Strings', 'Meaning', 'Files', 'Meaning'],
      widths: [0.12, 0.18, 0.12, 0.2, 0.1, 0.28],
      rows: [
        ['-eq', 'equal', '=', 'equal', '-e', 'exists'],
        ['-ne', 'not equal', '!=', 'not equal', '-f', 'regular file'],
        ['-lt / -le', 'less (or equal)', '-z', 'empty', '-d', 'directory'],
        ['-gt / -ge', 'greater (or equal)', '-n', 'not empty', '-r -w -x', 'readable, writable, executable'],
        ['', '', '=~', 'regex match ([[ ]] only)', '-s', 'exists and not empty'],
      ],
      note: '= compares text and -eq compares numbers: [ 010 = 10 ] is false, [ 010 -eq 10 ] is true.',
    },
    {
      type: 'code', title: 'if, elif and else', lang: 'bash', file: 'grade.sh',
      code: `#!/usr/bin/env bash
# grade.sh MARKS: print a grade for marks out of 100

read -rp "Marks (0-100): " m

if [[ ! $m =~ ^[0-9]+$ ]]; then
    echo "Not a whole number: $m" >&2
    exit 1
elif (( m > 100 )); then
    echo "Marks cannot exceed 100" >&2
    exit 1
elif (( m >= 75 )); then
    grade="A"
elif (( m >= 60 )); then
    grade="B"
elif (( m >= 40 )); then
    grade="C"
else
    grade="F"
fi
printf "Marks %d: grade %s\\n" "$m" "$grade"`,
      points: ['Validate first, then decide.', 'Errors go to stderr with >&2.', 'Order matters: highest band first.'],
    },
    {
      type: 'code', title: 'Combining conditions', lang: 'bash', file: 'logic.sh',
      code: `file="report.txt"; user=$(whoami)

# inside [[ ]]: && || ! and grouping with ( )
if [[ -f $file && -r $file ]]; then echo "can read $file"; fi
if [[ $user == root || $user == admin ]]; then echo "admin"; fi
if [[ ! -d backup ]]; then mkdir backup; fi

# with [ ]: one test per bracket, joined by the shell
if [ -f "$file" ] && [ -s "$file" ]; then echo "has data"; fi

# commands as conditions, no brackets
if grep -q "^$user:" /etc/passwd; then echo "local user"; fi

# short forms for one-line guards
[[ -d logs ]] || mkdir logs
cd /opt/app || exit 1`,
      points: ['Avoid -a and -o inside [ ]: ambiguous.', 'cmd || exit 1 stops on failure.', 'Quote variables in [ ]; [[ ]] does not split.'],
    },
    {
      type: 'code', title: 'Lab: arithmetic with validated input', lang: 'bash', file: 'calc.sh',
      code: `#!/usr/bin/env bash
# calc.sh A B: sum, difference, product and quotient

if (( $# != 2 )); then
    echo "Usage: $0 A B" >&2
    exit 2                              # 2 = usage error
fi
a=$1; b=$2
for n in "$a" "$b"; do
    if [[ ! $n =~ ^-?[0-9]+$ ]]; then
        echo "Not an integer: $n" >&2
        exit 1
    fi
done
echo "$a + $b = $(( a + b ))"
echo "$a - $b = $(( a - b ))"
echo "$a * $b = $(( a * b ))"
(( b == 0 )) && { echo "cannot divide by zero" >&2; exit 1; }
echo "$a / $b = $(( a / b )) remainder $(( a % b ))"`,
      codeW: 8.4,
      points: ['Check $# before touching $1.', 'Regex rejects 3.5 and abc.', 'Distinct exit codes help callers.'],
    },
    {
      type: 'mistakes', title: 'Test mistakes',
      items: [
        { bad: '[$x -gt 5] with no spaces.', fix: '[ is a command: write [ "$x" -gt 5 ] with spaces around everything.' },
        { bad: '[ $name = admin ] when name is empty.', fix: 'It becomes [ = admin ]: an error. Quote it, or use [[ ]].' },
        { bad: '[ $a > $b ] to compare numbers.', fix: '> redirects to a file named after $b. Use -gt or (( a > b )).' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What does if actually check?', options: ['A boolean expression', 'The exit status of a command', 'Whether output is empty', 'The value of $1'], answer: 1, why: 'Exit status 0 means true; [ is just a command.' },
      { q: 'Which test is true when "path" is a directory?', options: ['[ -f path ]', '[ -d path ]', '[ -s path ]', '[ -x path ]'], answer: 1, why: '-d tests for a directory; -f for a regular file.' },
    ] },

    // ---------------- Session 27 ----------------
    { type: 'divider', n: 27, icon: 'LuClipboardCheck', topics: ['Lab assessment 9 brief', 'Script 1: system summary', 'Script 2: arithmetic on input', 'Script 3: file arguments and exit status'] },
    {
      type: 'cards', title: 'Lab assessment 9: three scripts',
      cards: [
        { icon: 'LuMonitor', head: 'sysinfo.sh', text: 'Host, user, kernel, uptime, memory and disk in a neat summary.' },
        { icon: 'LuCalculator', head: 'calc.sh', text: 'Read two numbers, validate them and print all four operations.' },
        { icon: 'LuFiles', head: 'fileinfo.sh', text: 'Take file names as arguments, check each one, set the exit status.' },
        { icon: 'LuFileText', head: 'Evidence', text: 'Scripts plus a log of test runs, including the failure cases.' },
      ],
    },
    {
      type: 'code', title: 'Script 3: file arguments with validation', lang: 'bash', file: 'fileinfo.sh',
      code: `#!/usr/bin/env bash
# fileinfo.sh FILE...: report size and lines for each file
# exit 0 = all fine, 1 = some file missing, 2 = usage

if (( $# == 0 )); then
    echo "Usage: $0 FILE..." >&2
    exit 2
fi
status=0
for f in "$@"; do
    if [[ ! -e $f ]]; then
        echo "missing: $f" >&2; status=1
    elif [[ ! -f $f ]]; then
        echo "not a regular file: $f" >&2; status=1
    else
        printf "%-20s %8d bytes %6d lines\\n" \\
            "$f" "$(stat -c %s "$f")" "$(wc -l < "$f")"
    fi
done
exit "$status"`,
      codeW: 8.4,
      points: ['Keep going after a bad file; report at the end.', '"$@" keeps names with spaces intact.', 'echo $? after a run proves the status.'],
    },
    {
      type: 'diagram', title: 'Test like the marker will',
      visual: { kind: 'terminal', title: 'fileinfo.sh tests', lines: ['$ ./fileinfo.sh; echo $?', 'Usage: ./fileinfo.sh FILE...', '2', '$ ./fileinfo.sh a.txt nope', 'a.txt   1204 bytes   38 lines', 'missing: nope', '$ echo $?  ->  1'] },
      side: { head: 'Cases to show', items: ['No arguments: usage and exit 2.', 'One good file: exit 0.', 'A missing file mixed with good ones.', 'A directory passed by mistake.'] },
    },
    {
      type: 'table', title: 'How assessment 9 is marked',
      head: ['Check', 'Evidence', 'Marks'],
      widths: [0.22, 0.6, 0.18],
      rows: [
        ['sysinfo.sh', 'Runs cleanly; values correct; neat printf layout', '3'],
        ['calc.sh', 'Validates count and integers; handles divide by zero', '3'],
        ['fileinfo.sh', 'Loops over arguments; correct messages and exit codes', '3'],
        ['Testing', 'Log shows good and bad runs with echo $?', '1'],
      ],
    },
    {
      type: 'steps', title: 'Working method for the assessment',
      steps: [
        { icon: 'LuFilePlus', head: 'Skeleton first', text: 'Shebang, usage comment, argument check and exit codes.' },
        { icon: 'LuPlay', head: 'Run often', text: 'Add one feature, run it, then add the next.' },
        { icon: 'LuBug', head: 'Debug with -x', text: 'bash -x ./calc.sh 7 0 shows every expanded command.' },
        { icon: 'LuScrollText', head: 'Record', text: 'script lab9.log captures your whole test session.' },
      ],
    },
    {
      type: 'mistakes', title: 'Where marks are lost in assessment 9',
      items: [
        { bad: 'Every path ends in exit 0.', fix: 'Return 1 or 2 on errors; the marker checks echo $?.' },
        { bad: 'Unquoted "$f" breaking on “my notes.txt”.', fix: 'Quote every variable that holds a file name.' },
        { bad: 'Only testing the happy path.', fix: 'Show no arguments, bad numbers and missing files too.' },
      ],
    },

    // ---------------- Session 28 ----------------
    { type: 'divider', n: 28, icon: 'LuListChecks', topics: ['Nested conditions and guard clauses', 'The case statement and patterns', 'Menu-driven scripts', 'Validating user input', 'CAT2 syllabus check'] },
    {
      type: 'code', title: 'Nested if, and when to flatten it', lang: 'bash', file: 'access.sh',
      code: `# nested: hard to follow past two levels
if [[ -e $path ]]; then
    if [[ -r $path ]]; then
        if [[ -f $path ]]; then
            cat "$path"
        fi
    else
        echo "no read permission" >&2
    fi
else
    echo "no such path" >&2
fi

# flattened with early exits: same logic
[[ -e $path ]] || { echo "no such path" >&2; exit 1; }
[[ -r $path ]] || { echo "no read permission" >&2; exit 1; }
[[ -f $path ]] && cat "$path"`,
      points: ['Guard clauses read top to bottom.', '{ …; } groups commands without a subshell.', 'Nesting is fine for two genuine levels.'],
    },
    {
      type: 'code', title: 'case: matching one value against patterns', lang: 'bash', file: 'filetype.sh',
      code: `#!/usr/bin/env bash
# filetype.sh NAME: guess a file's kind from its name
[[ -n $1 ]] || { echo "Usage: $0 NAME" >&2; exit 2; }

case "$1" in
    *.jpg|*.jpeg|*.png|*.gif)  echo "image" ;;
    *.mp3|*.wav)               echo "audio" ;;
    *.tar.gz|*.tgz|*.zip)      echo "archive" ;;
    *.sh)                      echo "shell script" ;;
    [Rr][Ee][Aa][Dd][Mm][Ee]*) echo "readme" ;;
    *)                         echo "unknown" ;;
esac

# ./filetype.sh photo.png   -> image
# ./filetype.sh README.md   -> readme
# ./filetype.sh data.csv    -> unknown`,
      points: ['Patterns are globs, not regex.', 'First match wins; *) is the default.', 'Each branch ends with ;;.'],
    },
    {
      type: 'table', title: 'case pattern syntax',
      head: ['Pattern', 'Matches', 'Example'],
      widths: [0.2, 0.4, 0.4],
      rows: [
        ['*', 'Anything, including nothing', '*.log'],
        ['?', 'Exactly one character', 'file?.txt'],
        ['[abc] / [0-9]', 'One character from the set', '[yY]'],
        ['a|b', 'Either pattern', 'start|begin'],
        ['[yY]*', 'y or Y followed by anything', 'yes, Yeah, y'],
      ],
      note: 'Quote the value being tested: case "$1" in. Patterns themselves stay unquoted so * and ? work.',
    },
    {
      type: 'code', title: 'A menu-driven script', lang: 'bash', file: 'menu.sh',
      code: `#!/usr/bin/env bash
while true; do
    echo "---- Admin menu ----"
    echo "1) Disk usage   2) Logged-in users"
    echo "3) Top memory   4) Quit"
    read -rp "Choose 1-4: " choice

    case "$choice" in
        1) df -h / ;;
        2) who ;;
        3) ps aux --sort=-%mem | head -6 ;;
        4|q|Q) echo "Bye"; break ;;
        *) echo "Invalid choice: $choice" >&2 ;;
    esac
    echo
done`,
      points: ['while true repeats until break.', 'Accept extra spellings: 4, q or Q.', 'Invalid input loops back, no crash.'],
    },
    {
      type: 'code', title: 'Asking until the input is valid', lang: 'bash', file: 'ask.sh',
      code: `# keep asking until we get a yes or a no
while true; do
    read -rp "Delete old logs? [y/n] " ans
    case "$ans" in
        [yY]|[yY][eE][sS]) confirm=yes; break ;;
        [nN]|[nN][oO])     confirm=no;  break ;;
        *) echo "Please answer y or n." ;;
    esac
done

# keep asking until we get a port number 1024-65535
while true; do
    read -rp "Port: " port
    [[ $port =~ ^[0-9]+$ ]] \\
        && (( port >= 1024 && port <= 65535 )) && break
    echo "Enter a number from 1024 to 65535." >&2
done
echo "confirm=$confirm port=$port"`,
      codeW: 8.4,
      points: ['Never trust input on the first try.', 'case for choices, regex plus (( )) for numbers.', 'Clear messages say what is allowed.'],
    },
    {
      type: 'code', title: 'Lab 10: what is this path?', lang: 'bash', file: 'pathinfo.sh',
      code: `#!/usr/bin/env bash
# pathinfo.sh PATH: type and permissions for the current user

(( $# == 1 )) || { echo "Usage: $0 PATH" >&2; exit 2; }
p=$1
[[ -e $p ]] || { echo "$p: does not exist" >&2; exit 1; }

if   [[ -L $p ]]; then kind="symbolic link"
elif [[ -d $p ]]; then kind="directory"
elif [[ -f $p ]]; then kind="regular file"
else                   kind="special file"
fi

perms=""
[[ -r $p ]] && perms+="read "
[[ -w $p ]] && perms+="write "
[[ -x $p ]] && perms+="execute"
echo "$p is a $kind"
echo "You can: \${perms:-nothing}"
echo "Mode: $(stat -c '%A %a, owner %U' "$p")"`,
      points: ['Test -L first: -d follows links.', '-r, -w and -x check YOUR access.', '${perms:-nothing} gives a default.'],
    },
    {
      type: 'cards', title: 'CAT2 syllabus check: lectures 11–20',
      cards: [
        { icon: 'LuSettings', head: 'T11–12: the shell', text: 'Variables, PATH, aliases, .bashrc; expansions, quoting, chaining.' },
        { icon: 'LuSearch', head: 'T13–14: grep and sed', text: 'Regular expressions, filters and sed substitutions.' },
        { icon: 'LuColumns3', head: 'T15: awk', text: 'Fields, patterns, BEGIN and END, formatted reports.' },
        { icon: 'LuFileCode', head: 'T16–20: scripting', text: 'Scripts, parameters, arithmetic, tests, case; loops next session.' },
      ],
    },
    {
      type: 'mistakes', title: 'case and menu mistakes',
      items: [
        { bad: 'Forgetting ;; at the end of a branch.', fix: 'bash reports a syntax error near the next pattern. End every branch with ;;.' },
        { bad: 'Putting *) first.', fix: 'It matches everything, so later branches never run. Keep it last.' },
        { bad: 'Quoting the pattern: "*.txt")', fix: 'That matches the literal text *.txt only. Leave patterns unquoted.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which case pattern matches y, Y, yes and Yes?', options: ['y*', '[yY]*', '"[yY]*"', 'y|Y'], answer: 1, why: 'A bracket set for the first letter, then anything. (Also matches “yellow”: fine for a prompt.)' },
      { q: 'Why test -L before -d in pathinfo.sh?', options: ['-L is faster', '-d follows a link to a directory', '-L checks permissions', 'Order never matters'], answer: 1, why: 'A link to a directory passes -d; testing -L first reports it as a link.' },
    ] },
    {
      type: 'lab', title: 'Lab 10: path inspector', ref: 'T19 · Lab 10', time: '1 hour',
      goal: 'Write pathinfo.sh: report whether a path is a file, directory, link or special file, and what the current user may do with it.',
      steps: [
        'Check the argument count; exit 2 with a usage line.',
        'Exit 1 with a message if the path does not exist.',
        'Classify with -L, -d and -f using if and elif.',
        'Report read, write and execute access and the octal mode.',
      ],
      deliver: 'pathinfo.sh committed with test runs on a file, a directory, a link and a missing path; trainer sign-off.',
      visual: { kind: 'terminal', title: 'pathinfo.sh', lines: ['$ ./pathinfo.sh /etc/shadow', '/etc/shadow is a regular file', 'You can: nothing', 'Mode: -rw-r----- 640, owner root', '$ ./pathinfo.sh ~/bin', 'You can: read write execute'] },
    },
  ],
  recap: [
    'if runs a command and branches on its exit status; [ is a command too.',
    'Use [[ ]] for strings and files, (( )) for numbers; quote variables in [ ].',
    'Validate arguments first and exit with 0, 1 or 2 so callers can react.',
    'case matches one value against glob patterns; *) is the default branch.',
    'Menus are while true plus read plus case; loop until input is valid.',
  ],
  practice: [
    { level: 'Warm-up', items: ['leap.sh YEAR: print whether the year is a leap year.', 'Rewrite grade.sh with case on the tens digit.'] },
    { level: 'Core', items: ['A menu script for service status, start and stop (echo the commands).', 'compare.sh A B: say which file is newer with -nt.'] },
    { level: 'Stretch', items: ['Add a -q flag to fileinfo.sh that prints nothing and only sets the exit status.', 'Use select to build the admin menu and compare with while + case.'] },
  ],
  next: {
    cards: [
      { icon: 'LuRepeat', k: 'Next week', t: 'Loops: for, while and until, processing many files and reading files line by line.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Assessment 9 submitted; pathinfo.sh committed for lab 10.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'How would you rename every .jpeg file in a folder to .jpg with one script?' },
    ],
  },
};
