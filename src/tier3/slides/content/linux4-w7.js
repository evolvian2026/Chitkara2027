// Linux Administration, week 7: Regex, grep and sed. Sessions 18–20.
module.exports = {
  weekTitle: 'Regex, grep and sed',
  outcomes: [
    { icon: 'LuCalendarClock', t: 'Schedule one-time and recurring jobs, log their output and prove from the logs that they ran on time.' },
    { icon: 'LuRegex', t: 'Write regular expressions with anchors, character classes, repetition and groups.' },
    { icon: 'LuSearch', t: 'Search files and logs with grep and its key options: -i, -v, -c, -n, -r, -o and -E.' },
    { icon: 'LuFilter', t: 'Build pipelines with cut, sort, uniq, tr, wc and paste to answer questions about data.' },
    { icon: 'LuReplace', t: 'Edit text with sed: substitute, delete and print lines, and edit files in place with a backup.' },
  ],
  roadmap: [
    { icon: 'LuTerminal', k: 'Week 6', t: 'The shell environment', s: 'Variables, start-up files, expansion and quoting.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Regex, grep and sed', s: 'Lab assessment 6, patterns, filters and stream editing.' },
    { icon: 'LuTable', k: 'Week 8', t: 'Assessment 7 and awk', s: 'Shell environment assessment; fields, patterns and reports.' },
    { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab assessment 6', s: 'Job scheduling with logs as proof.' },
  ],
  body: [
    // ---------------- Session 18 ----------------
    { type: 'divider', n: 18, icon: 'LuCalendarClock', topics: ['Lab assessment 6 brief', 'One-time jobs with at', 'Recurring jobs with cron', 'Proving each job ran'] },
    {
      type: 'cards', title: 'Lab assessment 6: what you must show',
      cards: [
        { icon: 'LuClock', head: 'One-time job', text: 'Schedule a job with at for a set time; list it with atq; remove a second one with atrm.' },
        { icon: 'LuRepeat', head: 'Recurring job', text: 'A crontab entry that runs every 5 minutes and one that runs at a fixed time.', tone: 'sky' },
        { icon: 'LuFileText', head: 'Logs', text: 'Every job appends a timestamped line, with errors, to its own log file.', tone: 'good' },
        { icon: 'LuSearchCheck', head: 'Proof', text: 'Show from the logs and the journal that each run happened at the expected minute.', tone: 'warn' },
      ],
    },
    {
      type: 'code', title: 'The assessment, step by step', lang: 'bash', file: 'lab6.sh',
      code: `# 1. a one-time job at a set time, and one to cancel
echo 'date >> ~/logs/at.log' | at 14:05
echo 'echo never' | at 14:30
atq                          # two jobs listed
atrm 2                       # remove the second

# 2. recurring jobs
crontab -e
*/5 * * * * $HOME/bin/tick.sh >> $HOME/logs/tick.log 2>&1
0 18 * * 1-5 $HOME/bin/backup.sh

# 3. prove they ran
tail -3 ~/logs/tick.log
journalctl -u cron --since "1 hour ago" | grep CMD
crontab -l > cron-evidence.txt`,
      points: ['atq and atrm prove you can manage pending jobs.', '2>&1 captures errors in the same log.', 'The journal shows cron starting each command.'],
    },
    {
      type: 'table', title: 'How the assessment is marked',
      head: ['Check', 'Evidence in your log', 'Marks'],
      widths: [0.28, 0.54, 0.18],
      rows: [
        ['One-time job', 'at, atq, atrm output and the at.log line at 14:05', '2'],
        ['Every 5 minutes', 'crontab -l, and six tick.log lines 5 minutes apart', '3'],
        ['Fixed-time job', 'The 18:00 entry and its log line or journal entry', '2'],
        ['Errors logged', 'A forced failure visible in the log', '2'],
        ['Write-up', 'Each cron field explained in one line', '1'],
      ],
      note: 'Start this lab early in the session: a 5-minute job needs 30 minutes to show six runs.',
    },
    {
      type: 'mistakes', title: 'Where marks are usually lost',
      items: [
        { bad: 'A script that runs by hand but not from cron.', fix: 'Cron has a tiny PATH: use full paths or set PATH at the top of the crontab.' },
        { bad: 'Writing date +%F straight into a crontab line.', fix: 'cron reads % as a newline: put a backslash before it, or move the command into a script.' },
        { bad: 'No redirect, so errors vanish.', fix: 'Append >> file 2>&1 to every entry.' },
      ],
    },

    // ---------------- Session 19 ----------------
    { type: 'divider', n: 19, icon: 'LuRegex', topics: ['What a regular expression is', 'Anchors, classes and repetition', 'Basic versus extended syntax', 'grep options for real work'] },
    {
      type: 'keyidea', icon: 'LuRegex',
      statement: 'A regular expression describes a shape of text, not exact text. “A line that starts with a date and contains ERROR” is one short pattern.',
      sub: 'grep, sed, awk, editors, Python and JavaScript all use the same core ideas, so the hour you spend here pays off everywhere.',
    },
    {
      type: 'table', title: 'The building blocks',
      head: ['Pattern', 'Matches', 'Example', 'Matches in'],
      widths: [0.16, 0.34, 0.2, 0.3],
      rows: [
        ['.', 'Any one character', 'r.t', 'rat, rot, r9t'],
        ['^  $', 'Start and end of the line', '^root', 'root:x:0:0 (not chroot)'],
        ['[abc]  [^abc]', 'One of these / none of these', '[0-9]', 'any digit'],
        ['*', 'Zero or more of the previous', 'ab*c', 'ac, abc, abbbc'],
        ['+  ?', 'One or more / zero or one (-E)', 'colou?r', 'color, colour'],
        ['{n,m}', 'Between n and m times (-E)', '[0-9]{3}', '404, 500'],
        ['( | )', 'Group and alternatives (-E)', '(GET|POST)', 'GET or POST'],
      ],
      note: 'Always put the pattern in single quotes so the shell does not expand *, ? or $ first.',
    },
    {
      type: 'compare', title: 'Basic or extended expressions?', vs: true,
      cols: [
        { head: 'Basic (grep)', icon: 'LuRegex', tone: 'sky', items: ['+ ? { } ( ) | are plain characters', 'Escape them to get the special meaning', "grep 'ab\\+c'", 'The default for grep and sed'] },
        { head: 'Extended (grep -E, sed -E)', icon: 'LuSparkles', tone: 'good', items: ['+ ? { } ( ) | are special as written', 'Fewer backslashes, easier to read', "grep -E 'ab+c'", 'Use this unless you have a reason not to'] },
      ],
      verdict: 'Default to grep -E and sed -E; patterns read the same as in Python or JavaScript.',
    },
    {
      type: 'table', title: 'grep options you will use every day',
      head: ['Option', 'Does', 'Example'],
      widths: [0.14, 0.38, 0.48],
      rows: [
        ['-i', 'Ignore case', "grep -i 'error' app.log"],
        ['-v', 'Lines that do NOT match', "grep -v '^#' sshd_config"],
        ['-c', 'Count matching lines', "grep -c 'Failed password' auth.log"],
        ['-n', 'Show line numbers', "grep -n 'TODO' *.js"],
        ['-r', 'Search folders recursively', "grep -rn 'listen' /etc/nginx"],
        ['-o', 'Print only the matched part', "grep -oE '[0-9.]{7,15}' access.log"],
        ['-w', 'Whole words only', "grep -w 'cat' notes.txt"],
      ],
      note: 'Combine them: grep -rinw. Add -A 2 or -B 2 to see lines after or before each match.',
    },
    {
      type: 'code', title: 'Patterns for real logs', lang: 'bash', file: 'terminal',
      code: `# failed SSH logins, then the attacking IPs
grep 'Failed password' /var/log/auth.log | grep -oE \\
  '[0-9]{1,3}(\\.[0-9]{1,3}){3}' | sort | uniq -c | sort -rn | head

# HTTP 5xx errors in an nginx log
grep -E '" 5[0-9]{2} ' /var/log/nginx/access.log | wc -l

# lines that look like an e-mail address
grep -E '[[:alnum:]._%+-]+@[[:alnum:].-]+\\.[a-z]{2,}' users.csv

# config without comments or blank lines
grep -Ev '^\\s*(#|$)' /etc/ssh/sshd_config`,
      points: ['[[:alnum:]] is a POSIX class: letters and digits in any locale.', 'Escape a literal dot as \\.', 'The IP pattern is loose: it also accepts 999.1.1.1.'],
    },
    {
      type: 'mistakes', title: 'Regex and grep mistakes',
      items: [
        { bad: "grep 'a.b' to find the literal text a.b.", fix: 'The dot matches any character. Escape it, a\\.b, or use grep -F for fixed text.' },
        { bad: "grep 'ab+c' and expecting + to mean one or more.", fix: 'In basic syntax + is literal. Use grep -E.' },
        { bad: 'grep error *.log without quotes around a pattern with spaces or $.', fix: "Quote every pattern: grep 'disk full' *.log." },
      ],
    },
    { type: 'quiz', questions: [
      { q: "Which lines does grep '^#' match?", options: ['Lines containing #', 'Lines starting with #', 'Lines ending with #', 'Lines without #'], answer: 1, why: '^ anchors the match to the start of the line.' },
      { q: "What does grep -c 'Failed' auth.log print?", options: ['The matching lines', 'The number of matching lines', 'Line numbers', 'Nothing'], answer: 1, why: '-c counts matching lines instead of printing them.' },
    ] },

    // ---------------- Session 20 ----------------
    { type: 'divider', n: 20, icon: 'LuFilter', topics: ['Filters: cut, sort, uniq, tr, wc', 'Building pipelines', 'sed substitution and deletion', 'In-place editing with a backup'] },
    {
      type: 'table', title: 'The filter toolkit',
      head: ['Command', 'Does', 'Example'],
      widths: [0.14, 0.36, 0.5],
      rows: [
        ['cut', 'Pick fields or characters', 'cut -d: -f1,7 /etc/passwd'],
        ['sort', 'Sort lines (-n numbers, -r reverse, -k field)', 'sort -t, -k3 -n marks.csv'],
        ['uniq', 'Collapse repeated adjacent lines (-c counts)', 'sort ips.txt | uniq -c'],
        ['tr', 'Translate or delete characters', "tr 'a-z' 'A-Z' < names.txt"],
        ['wc', 'Count lines, words, bytes', 'wc -l access.log'],
        ['paste', 'Join files side by side', 'paste -d, names.txt marks.txt'],
        ['head / tail', 'First or last lines; tail -f follows', 'tail -f /var/log/syslog'],
      ],
      note: 'uniq only sees neighbours, so sort first: sort | uniq -c | sort -rn is the classic “top N”.',
    },
    {
      type: 'diagram', title: 'A pipeline: the top 3 login shells',
      visual: { kind: 'flow', steps: [
        { t: 'cut -d: -f7', s: '/bin/bash …' },
        { t: 'sort', s: 'group equal lines' },
        { t: 'uniq -c', s: '12 /bin/bash' },
        { t: 'sort -rn', s: 'biggest first' },
        { t: 'head -3', s: 'top three' },
      ] },
      side: { head: 'Read it left to right', items: ['Each command reads the previous output.', 'Build it one stage at a time and look at each result.', 'cut -d: -f7 /etc/passwd starts it.', 'No temporary files needed.'] },
    },
    {
      type: 'code', title: 'Pipelines that answer questions', lang: 'bash', file: 'terminal',
      code: `$ cut -d: -f7 /etc/passwd | sort | uniq -c | sort -rn | head -3
     21 /usr/sbin/nologin
      3 /bin/bash
      1 /bin/sync

# the 5 busiest client IPs in an nginx log
$ cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head -5

# words in a file, most common first, lower case
$ tr -cs '[:alpha:]' '\\n' < essay.txt | tr 'A-Z' 'a-z' \\
    | sort | uniq -c | sort -rn | head

# how many users have bash as their shell?
$ grep -c '/bin/bash$' /etc/passwd`,
      points: ['tr -cs turns every run of non-letters into one newline.', 'A trailing backslash continues a long pipeline.', 'grep -c is often shorter than a full pipeline.'],
    },
    {
      type: 'code', title: 'sed: substitute, delete, print', lang: 'bash', file: 'terminal',
      code: `# substitute: s/pattern/replacement/flags
sed 's/http:/https:/' links.txt        # first match per line
sed 's/http:/https:/g' links.txt       # every match

# delete lines
sed '/^#/d' app.conf                   # comment lines
sed '/^$/d' notes.txt                  # blank lines

# print only some lines
sed -n '10,20p' big.log                # lines 10 to 20
sed -n '/ERROR/p' app.log              # like grep

# groups with -E: swap "Last, First" to "First Last"
sed -E 's/^([^,]+), (.+)$/\\2 \\1/' names.txt`,
      points: ['sed prints every line unless -n is given.', 'g replaces every match on the line, not just the first.', '\\1 and \\2 insert the text captured by each group.'],
    },
    {
      type: 'code', title: 'Editing files in place, safely', lang: 'bash', file: 'terminal',
      code: `# preview first: no -i, output to the screen
$ sed 's/^Port 22$/Port 2222/' /etc/ssh/sshd_config | grep Port
Port 2222

# then edit in place, keeping a backup copy
$ sudo sed -i.bak 's/^Port 22$/Port 2222/' /etc/ssh/sshd_config
$ ls /etc/ssh/sshd_config*
/etc/ssh/sshd_config  /etc/ssh/sshd_config.bak

# check the change, then validate before restarting
$ diff /etc/ssh/sshd_config.bak /etc/ssh/sshd_config
$ sudo sshd -t && sudo systemctl restart ssh`,
      points: ['-i.bak writes a backup with that suffix.', 'Preview without -i first, every time.', 'Validate configs (sshd -t, nginx -t) before restarting.'],
    },
    {
      type: 'mistakes', title: 'Filter and sed mistakes',
      items: [
        { bad: 'uniq -c without sorting first.', fix: 'uniq only merges adjacent duplicates; sort before it.' },
        { bad: "sed -i 's/…/…/' on a config with no backup or preview.", fix: 'Preview without -i, then use -i.bak so you can roll back.' },
        { bad: 'Using / inside a path in s/old/new/.', fix: 'Pick another delimiter: sed s|/var/www|/srv/www|g.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Why does sort usually come before uniq -c?', options: ['uniq needs numbers', 'uniq only merges adjacent equal lines', 'sort removes duplicates', 'It does not matter'], answer: 1, why: 'Equal lines must be next to each other for uniq to count them together.' },
      { q: "What does sed -n '5p' file print?", options: ['Every line except 5', 'Only line 5', 'Lines 1 to 5', 'Line 5 twice'], answer: 1, why: '-n stops default printing; 5p prints line 5.' },
    ] },
    {
      type: 'lab', title: 'Lab 7: shell, expansions and log hunting', ref: 'Lab 7 · T13–T14', time: '2 hours',
      goal: 'Finish the shell environment tasks, then answer five questions about a web server log with grep, filters and sed.',
      steps: [
        'Customise the shell with variables, PATH, aliases and a prompt; make them permanent and prove it.',
        'Demonstrate wildcards, quoting, brace expansion, command substitution and chaining with output.',
        'From access.log: count 404s, list the top 5 IPs, and find the busiest hour.',
        'Use sed to anonymise IPs (keep the first two parts) into a new file.',
      ],
      deliver: 'Your commands and outputs in lab7.log, with one sentence per answer; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Busiest hours', lines: [
        "$ cut -d: -f2 access.log \\",
        '    | sort | uniq -c',
        '    | sort -rn | head -3',
        '   1840 20',
        '   1712 21',
        '   1503 13',
      ] },
    },
  ],
  recap: [
    'Lab assessment 6: at for one-time jobs, cron for recurring ones, and logs as proof.',
    'Regex: . any character, ^ and $ anchors, [ ] classes, * + ? {n,m} repetition, ( | ) groups.',
    'Use grep -E with quoted patterns; -i, -v, -c, -n, -r, -o and -w cover most work.',
    'Filters chain into pipelines; sort before uniq, then sort -rn | head for a top N.',
    'sed edits streams: s///g, /pattern/d and -n …p; preview first, then edit in place with a .bak backup.',
  ],
  practice: [
    { level: 'Warm-up', items: ['List all users with UID 1000 or above from /etc/passwd.', 'Print lines 50 to 60 of any log with sed.'] },
    { level: 'Core', items: ['Find the 10 most common words in a text file.', 'Remove trailing spaces from every line of a file with sed, keeping a backup.'] },
    { level: 'Stretch', items: ['Write a regex for valid IPv4 addresses (0–255 only).', 'Turn a CSV into a Markdown table with sed alone.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTable', k: 'Next week', t: 'Lab assessment 7 on the shell environment and expansions, then awk: fields, patterns, BEGIN and END, and reports.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab assessment 6 submitted. Keep your lab 7 log: the assessment uses it.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'How would you add up the size column of ls -l output? Try it with what you know now.' },
    ],
  },
};
