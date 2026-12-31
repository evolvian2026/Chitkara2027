// Linux Administration, week 8: Assessment 7 and awk. Sessions 21–22.
module.exports = {
  weekTitle: 'Assessment 7 and awk',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Pass lab assessment 7: a persistent shell environment and every kind of expansion, with recorded output.' },
    { icon: 'LuColumns3', t: 'Explain how awk splits input into records and fields, and use NR, NF, FS and OFS.' },
    { icon: 'LuFilter', t: 'Write awk programs as pattern { action } pairs, with BEGIN and END blocks.' },
    { icon: 'LuCalculator', t: 'Sum, count, average and group data with awk variables and associative arrays.' },
    { icon: 'LuFileText', t: 'Produce small reports from /etc/passwd and web server logs.' },
  ],
  roadmap: [
    { icon: 'LuRegex', k: 'Week 7', t: 'Regex, grep and sed', s: 'Assessment 6, patterns, filters, stream editing.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Assessment 7 and awk', s: 'Shell environment assessment; fields and reports.' },
    { icon: 'LuFileCode', k: 'Week 9', t: 'Shell scripts', s: 'First scripts, assessment 8, arithmetic and parameters.' },
    { icon: 'LuFlaskConical', k: 'Lab 8', t: 'Log extraction', s: 'Matching records from a web server log.' },
  ],
  body: [
    // ---------------- Session 21 ----------------
    { type: 'divider', n: 21, icon: 'LuClipboardCheck', topics: ['Lab assessment 7 brief', 'Persisting the environment', 'Demonstrating each expansion', 'How it is marked'] },
    {
      type: 'cards', title: 'Lab assessment 7: what you must show',
      cards: [
        { icon: 'LuSettings2', head: 'Environment', text: 'Variables, PATH, aliases and a prompt that survive logging out and back in.' },
        { icon: 'LuSparkles', head: 'Expansions', text: 'Brace, tilde, parameter, command substitution, arithmetic and wildcards.', tone: 'sky' },
        { icon: 'LuLink', head: 'Chaining', text: 'Show ;, && and || behaving differently on success and failure.', tone: 'good' },
        { icon: 'LuSearch', head: 'Know your commands', text: 'Use type and which to tell an alias, a builtin and a program apart.', tone: 'warn' },
      ],
    },
    {
      type: 'code', title: 'Part 1: persist the environment', lang: 'bash', file: '~/.bashrc (end of file)',
      code: `# lab 7 additions
export EDITOR=nano
export PROJECTS="$HOME/projects"
export PATH="$HOME/bin:$PATH"

alias ll='ls -alF'
alias gs='git status'
alias ..='cd ..'

PS1='\\u@\\h:\\w\\$ '

# prove it in a NEW terminal:
#   echo $PROJECTS; type ll; echo $PATH | tr ':' '\\n' | head -2`,
      points: ['Edit ~/.bashrc, then source ~/.bashrc to apply it now.', 'A new terminal proves the change is permanent.', 'Prepend to PATH; never replace it.'],
    },
    {
      type: 'code', title: 'Part 2: every expansion, with output', lang: 'bash', file: 'terminal',
      code: `$ echo report_{jan,feb,mar}.csv          # brace
report_jan.csv report_feb.csv report_mar.csv
$ echo ~ ~root                            # tilde
/home/student /root
$ name=world; echo "hi $name, \${#name}"   # parameter
hi world, 5
$ echo "today is $(date +%A)"             # command
today is Monday
$ echo $(( 7 * 6 ))                       # arithmetic
42
$ ls *.csv                                # wildcard
report_jan.csv  report_feb.csv
$ mkdir -p demo && cd demo || echo "failed"   # chaining`,
      points: ['${#name} is the length of the value.', 'Brace expansion makes text; wildcards match existing files.', 'Record each command with its output in lab7.log.'],
    },
    {
      type: 'table', title: 'type, which and friends',
      head: ['Command', 'Tells you', 'Example output'],
      widths: [0.18, 0.4, 0.42],
      rows: [
        ['type ll', 'What the shell will run, and what kind it is', 'll is aliased to `ls -alF\''],
        ['type cd', 'Builtins live inside bash', 'cd is a shell builtin'],
        ['which python3', 'The program file found on PATH', '/usr/bin/python3'],
        ['env', 'Exported variables only', 'HOME=/home/student …'],
        ['history 5', 'Your last five commands', '  501  type ll …'],
      ],
      note: 'which knows nothing about aliases or builtins; type does. Prefer type in the assessment.',
    },
    {
      type: 'table', title: 'How assessment 7 is marked',
      head: ['Check', 'Evidence', 'Marks'],
      widths: [0.26, 0.56, 0.18],
      rows: [
        ['Persistence', 'A new terminal shows the variables, aliases and prompt', '3'],
        ['Expansions', 'Six expansion types, each with output', '3'],
        ['Chaining', '&& and || shown on both success and failure', '2'],
        ['Explanation', 'One line per item on what the shell did', '2'],
      ],
    },
    {
      type: 'mistakes', title: 'Where marks are lost in assessment 7',
      items: [
        { bad: 'Setting variables at the prompt and calling them permanent.', fix: 'They vanish with the terminal. Put them in ~/.bashrc and show a new shell.' },
        { bad: 'echo *.txt in a folder with no .txt files, without noticing.', fix: 'bash prints *.txt literally. Explain why, or create the files first.' },
        { bad: 'Single quotes around "$name" when demonstrating parameters.', fix: 'Single quotes stop expansion. Use double quotes.' },
      ],
    },

    // ---------------- Session 22 ----------------
    { type: 'divider', n: 22, icon: 'LuColumns3', topics: ['Records and fields', 'Patterns and actions', 'NR, NF, FS, OFS, BEGIN and END', 'Reports from passwd and logs'] },
    {
      type: 'keyidea', icon: 'LuColumns3',
      statement: 'awk reads input one line (record) at a time, splits it into fields $1, $2 … $NF, and runs your pattern { action } pairs on each line. It is cut, grep and a calculator in one.',
      sub: 'Where cut picks columns and grep picks lines, awk picks lines by a condition on columns, and can add them up.',
    },
    {
      type: 'diagram', title: 'One line, as awk sees it',
      visual: { kind: 'array', rows: [
        { label: 'line', values: ['IP', '-', '-', 'date', 'zone', 'GET', 'URL', 'HTTP', '404', '512'], hot: [0, 8, 9] },
        { label: 'field', values: ['$1', '$2', '$3', '$4', '$5', '$6', '$7', '$8', '$9', '$10'], hot: [0, 8, 9] },
      ], caption: '203.0.113.9 - - [10/Mar/2027:20:14:03 +0530] "GET /cart HTTP/1.1" 404 512: NF = 10, so $NF is the size.' },
      side: { head: 'Built-in names', items: ['$0: the whole line.', '$1 … $NF: the fields.', 'NR: the line number so far.', 'NF: the number of fields on this line.'] },
    },
    {
      type: 'code', title: 'First awk programs', lang: 'bash', file: 'terminal',
      code: `# print fields 1 and 9 of every line
awk '{ print $1, $9 }' access.log

# only lines where field 9 is 404 (a pattern, no action:
# the default action is print)
awk '$9 == 404' access.log

# a regex pattern on the whole line
awk '/POST/ { print NR": "$7 }' access.log

# the last field, and the field count
awk '{ print NF, $NF }' access.log | head -3

# combine conditions
awk '$9 >= 500 && $7 ~ /^\\/api/' access.log`,
      points: ['Always use single quotes around the program.', 'Comparisons are numeric when both sides look like numbers.', '~ means “matches the regex”; !~ means “does not”.'],
    },
    {
      type: 'code', title: 'FS and OFS: reading /etc/passwd', lang: 'bash', file: 'terminal',
      code: `# passwd fields are separated by colons
$ awk -F: '{ print $1, $7 }' /etc/passwd | head -3
root /bin/bash
daemon /usr/sbin/nologin
bin /usr/sbin/nologin

# users with UID 1000 or more (real people)
$ awk -F: '$3 >= 1000 { print $1, $6 }' /etc/passwd
student /home/student

# choose the output separator too
$ awk 'BEGIN { FS = ":"; OFS = " | " } { print $1, $3, $7 }' \\
    /etc/passwd | head -2
root | 0 | /bin/bash
daemon | 1 | /usr/sbin/nologin`,
      points: ['-F: is the same as FS = ":".', 'OFS is placed between print arguments separated by commas.', 'Set FS in BEGIN, before the first line is read.'],
    },
    { type: 'quiz', questions: [
      { q: "What does awk -F: '{ print $NF }' /etc/passwd print?", options: ['The user name', 'The number of fields', 'The login shell (last field)', 'The UID'], answer: 2, why: 'NF is the field count, so $NF is the last field: the shell.' },
      { q: "What does awk '$3 >= 1000' /etc/passwd print without -F:?", options: ['Real users', 'Nothing useful: fields are split on spaces', 'An error', 'Every UID'], answer: 1, why: 'Without -F: the whole passwd line is $1, and $3 is empty.' },
    ] },
    {
      type: 'diagram', title: 'BEGIN, the main rules, then END',
      visual: { kind: 'flow', steps: [
        { t: 'BEGIN { }', s: 'once, before input' },
        { t: 'read line 1', s: 'split into fields' },
        { t: 'pattern { action }', s: 'for every line' },
        { t: 'read line N', s: 'until the end' },
        { t: 'END { }', s: 'once, after input' },
      ] },
      side: { head: 'Use each block for', items: ['BEGIN: set FS, print a header, set counters.', 'Main rules: test and accumulate.', 'END: print totals, averages and summaries.', 'Variables start as 0 or "" without declaring.'] },
    },
    {
      type: 'code', title: 'Sums, counts and averages', lang: 'bash', file: 'terminal',
      code: `# total bytes served (field 10)
$ awk '{ bytes += $10 } END { print bytes }' access.log
48211904

# count 404s and print a percentage
$ awk '$9 == 404 { n++ }
    END { printf "%d (%.1f%%)\\n", n, 100*n/NR }' access.log
1312 (2.6%)

# average response size, in KB
$ awk '{ s += $10 } END { printf "%.1f KB\\n", s / NR / 1024 }' \\
    access.log
0.9 KB

# total size of files in a folder, from ls -l (field 5)
$ ls -l | awk 'NR > 1 { t += $5 } END { print t " bytes" }'`,
      points: ['Uninitialised variables start at 0.', 'printf gives control over decimals; %% prints a % sign.', 'NR > 1 skips the “total” header line of ls -l.'],
    },
    {
      type: 'code', title: 'Grouping with associative arrays', lang: 'bash', file: 'terminal',
      code: `# requests per status code
$ awk '{ c[$9]++ } END { for (s in c) print s, c[s] }' \\
    access.log | sort -k2 -rn
200 43120
304 4210
404 1312
500 58

# bytes per client IP, top 3
$ awk '{ b[$1] += $10 } END { for (ip in b) print b[ip], ip }' \\
    access.log | sort -rn | head -3

# users per login shell, from /etc/passwd
$ awk -F: '{ sh[$7]++ } END { for (s in sh) print sh[s], s }' \\
    /etc/passwd`,
      points: ['Arrays use any text as the index: count["404"].', 'for (k in a) visits keys in no fixed order: pipe to sort.', 'One awk replaces cut | sort | uniq -c, and can also sum.'],
    },
    {
      type: 'compare', title: 'cut, sed or awk?', vs: true,
      cols: [
        { head: 'cut / grep / sed', icon: 'LuScissors', tone: 'sky', items: ['cut: fixed columns, one delimiter', 'grep: keep lines that match', 'sed: edit text, substitute, delete', 'Short, fast and easy to read'] },
        { head: 'awk', icon: 'LuColumns3', tone: 'good', items: ['Conditions on fields: $9 >= 500', 'Arithmetic: sums, averages, ratios', 'Grouping with arrays', 'Formatted reports with printf'] },
      ],
      verdict: 'Reach for awk as soon as you need to compare, add up or group by a column.',
    },
    {
      type: 'code', title: 'A small report script', lang: 'bash', file: 'report.awk',
      code: `# run: awk -f report.awk access.log
BEGIN {
    printf "%-16s %8s %10s\\n", "IP", "REQS", "KB"
}
{
    reqs[$1]++
    kb[$1] += $10 / 1024
    if ($9 >= 500) errors++
}
END {
    for (ip in reqs)
        if (reqs[ip] > 100)
            printf "%-16s %8d %10.1f\\n", ip, reqs[ip], kb[ip]
    printf "\\nLines: %d   5xx errors: %d\\n", NR, errors
}`,
      points: ['-f runs a program from a file: easier to edit.', '%-16s left-aligns in 16 columns.', 'This is a preview of week 9’s scripts.'],
    },
    {
      type: 'mistakes', title: 'awk mistakes',
      items: [
        { bad: 'Double quotes around the program: awk "{ print $1 }".', fix: 'The shell expands $1 first, usually to nothing. Use single quotes.' },
        { bad: 'Forgetting -F: on /etc/passwd.', fix: 'Default splitting is on spaces, so $1 is the whole line.' },
        { bad: 'print $1 $2 and expecting a space between them.', fix: 'Adjacent values are joined. Use a comma: print $1, $2.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'When does an END block run?', options: ['Before the first line', 'After every line', 'Once, after all input is read', 'Only on errors'], answer: 2, why: 'END runs once at the end: the place for totals.' },
      { q: 'Which pattern selects lines where field 7 starts with /api?', options: ["$7 == '/api'", '$7 ~ /^\\/api/', '/api/ { }', '$7 !~ /api/'], answer: 1, why: '~ tests a regex; ^ anchors it to the start of the field.' },
    ] },
    {
      type: 'lab', title: 'Lab 8: matching records from a web server log', ref: 'Lab 8 · T15', time: '2 hours',
      goal: 'Answer six questions about access.log with grep, regular expressions and awk, and save each command and answer.',
      steps: [
        'grep: all requests from one IP, and all lines with a 5xx status.',
        'grep -oE: extract every requested URL ending in .php.',
        'awk: requests per status code, and total MB served.',
        'awk: the five busiest IPs with their request count and KB.',
      ],
      deliver: 'lab8.log with each command, its output and one sentence per answer; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Status codes', lines: [
        "$ awk '{c[$9]++} END {",
        "    for (s in c)",
        "    print s, c[s]}' log",
        '200 43120',
        '404 1312',
        '500 58',
      ] },
    },
  ],
  recap: [
    'Assessment 7: persist the environment in ~/.bashrc and show each expansion with output.',
    'awk splits each line into fields $1 … $NF; NR counts lines, NF counts fields.',
    'Programs are pattern { action } pairs; BEGIN runs first and END runs last.',
    'Variables and associative arrays need no declaration: ideal for sums and grouping.',
    'Use -F to set the input separator and OFS or printf to shape the output.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Print the user names and home folders of real users from /etc/passwd.', 'Print the line count of a file with awk alone.'] },
    { level: 'Core', items: ['Find the busiest hour in access.log with awk and an array.', 'Print every line longer than 120 characters with its line number.'] },
    { level: 'Stretch', items: ['Report the average response size per status code, with printf columns.', 'Convert a CSV of marks into totals and grades with one awk program.'] },
  ],
  next: {
    cards: [
      { icon: 'LuFileCode', k: 'Next week', t: 'First shell scripts, lab assessment 8 on grep, sed and awk, then arithmetic and script parameters.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Assessment 7 submitted and lab 8 signed off. Keep lab8.log for assessment 8.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Which of your lab commands do you retype most often? That is your first script.' },
    ],
  },
};
