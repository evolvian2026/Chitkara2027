// Tier 1 · Linux (RHEL/Rocky, RHCSA-aligned), week 4: Text processing. Lectures 10–12.
module.exports = {
  weekTitle: 'Text processing',
  outcomes: [
    { icon: 'LuEye', t: 'View files with less, head and tail, and follow a growing log with tail -f.' },
    { icon: 'LuSearch', t: 'Search text with grep and regular expressions; find files by name, size, owner and permission.' },
    { icon: 'LuArrowRightLeft', t: 'Connect commands with pipes and redirect output and errors with >, >>, 2> and tee.' },
    { icon: 'LuListFilter', t: 'Summarise data with sort, uniq, wc and cut.' },
    { icon: 'LuWandSparkles', t: 'Edit streams with sed and build column reports with awk; pass the command-line lab test.' },
  ],
  roadmap: [
    { icon: 'LuUsers', k: 'Week 3', t: 'Users and permissions', s: 'Accounts, rwx, special bits, sudo.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Text processing', s: 'grep, find, pipes, sed, awk, lab test.' },
    { icon: 'LuCpu', k: 'Week 5', t: 'Processes, services, boot', s: 'ps, top, signals, systemctl, targets.' },
    { icon: 'LuAward', k: 'Weeks 6–16', t: 'Admin to RHCSA', s: 'Scripting, storage, networking, SELinux.' },
  ],
  body: [
    // ---------------- Lecture 10 ----------------
    { type: 'divider', n: 10, icon: 'LuSearch', topics: ['Viewing files: less, head, tail', 'Following logs with tail -f', 'grep with regular expressions', 'find by name, size, owner, permission'] },
    {
      type: 'table', title: 'Viewing files',
      head: ['Command', 'Use it for', 'Handy keys or options'],
      widths: [0.2, 0.36, 0.44],
      rows: [
        ['`less`', 'Paging through a long file', '/word search, n next, G end, q quit'],
        ['`head`', 'The first lines', '`-n 20` for twenty lines'],
        ['`tail`', 'The last lines', '`-n 50`; `-f` to follow new lines'],
        ['`cat`', 'Short files, or joining files', '`-n` numbers the lines'],
        ['`wc`', 'Counting', '`-l` lines, `-w` words, `-c` bytes'],
      ],
      note: 'tail -f /var/log/secure in one terminal, then log in from another: watch the lines appear.',
    },
    {
      type: 'code', title: 'grep: find lines that match', lang: 'bash', file: 'terminal',
      code: `grep "Failed password" /var/log/secure     # plain text
grep -i error app.log                       # ignore case
grep -n "PermitRootLogin" /etc/ssh/sshd_config
grep -v "^#" /etc/fstab                     # hide comments
grep -c sshd /var/log/messages              # count lines
grep -r "listen" /etc/nginx/                # search a tree
grep -l TODO *.sh                           # names only

# extended regex with -E
grep -E "^(root|asha):" /etc/passwd`,
      codeW: 8.4,
      points: ['-i ignore case, -n line numbers, -v invert.', '-r searches every file under a directory.', '-c counts, -l lists matching files.', 'Quote the pattern so the shell leaves it alone.'],
    },
    {
      type: 'table', title: 'Regular expressions you will use',
      head: ['Pattern', 'Matches', 'Example'],
      widths: [0.16, 0.42, 0.42],
      rows: [
        ['`^`', 'Start of a line', '`^#` comment lines'],
        ['`$`', 'End of a line', '`\\.conf$` names ending in .conf'],
        ['`.`', 'Any one character', '`h.t` hat, hit, hot'],
        ['`*`', 'Zero or more of the previous', '`ab*c` ac, abc, abbc'],
        ['`[ ]`', 'One character from a set', '`[0-9]` any digit'],
        ['`+ ? |`', 'One or more, optional, or (with -E)', '`[0-9]+` one or more digits'],
      ],
      note: 'Regular expressions are not shell globs: * means “repeat”, not “anything”.',
    },
    {
      type: 'code', title: 'find: locate files by their properties', lang: 'bash', file: 'terminal',
      code: `find /etc -name "*.conf"               # by name
find /var/log -size +10M               # bigger than 10 MB
find /home -user asha                  # owned by asha
find /srv -perm -o+w                   # writable by others
find /tmp -mtime +7                    # older than 7 days
find / -type f -perm -4000 2>/dev/null # setuid files

# act on each result
find /var/log -name "*.gz" -mtime +30 -delete
find . -name "*.sh" -exec chmod u+x {} \\;`,
      codeW: 8.2,
      points: ['find walks the tree; every test narrows the list.', '-type f files, -type d directories.', '-exec runs a command on each result; {} is the file.', 'Try without -delete first and read the list.'],
    },
    {
      type: 'compare', title: 'grep vs find', vs: true,
      cols: [
        { head: 'grep', icon: 'LuFileSearch', tone: 'acc', items: ['Looks inside files', 'Matches lines of text', '“Which lines mention sshd?”', 'Works on any text stream too'] },
        { head: 'find', icon: 'LuFolderSearch', tone: 'good', items: ['Looks at file properties', 'Matches names, sizes, owners, times', '“Which files are over 1 GB?”', 'Can run a command on each file'] },
      ],
      verdict: 'Together: find /etc -name "*.conf" -exec grep -l "Listen" {} + lists config files that mention Listen.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Show sshd_config without comment lines:', options: ['grep "#" file', 'grep -v "^#" file', 'grep -c "#" file', 'find -v "#"'], answer: 1, why: '-v inverts the match; ^# means a # at the start of the line.' },
        { q: 'Find files in /var bigger than 100 MB:', options: ['grep -size 100M /var', 'find /var -size +100M', 'ls -100M /var', 'find /var -big'], answer: 1, why: 'find tests file properties; +100M means more than 100 MB.' },
      ],
    },
    // ---------------- Lecture 11 ----------------
    { type: 'divider', n: 11, icon: 'LuArrowRightLeft', topics: ['Standard input, output and error', 'Redirection: >, >>, 2>', 'Pipes and tee', 'sort, uniq, wc and cut'] },
    {
      type: 'keyidea', icon: 'LuArrowRightLeft', title: 'The Unix philosophy',
      statement: 'Small tools that each do one job, joined by pipes, solve problems no single tool was written for.',
      sub: 'Text is the common format: every tool reads lines and writes lines, so any tool can feed any other.',
    },
    {
      type: 'diagram', title: 'Every command has three streams',
      visual: { kind: 'boxes', nodes: [
        { id: 'i', x: 0, y: 36, w: 20, h: 28, t: 'stdin (0)', s: 'keyboard or a pipe', tone: 'soft' },
        { id: 'c', x: 34, y: 30, w: 26, h: 40, t: 'command', s: 'grep, sort, awk...', tone: 'acc' },
        { id: 'o', x: 76, y: 8, w: 24, h: 28, t: 'stdout (1)', s: 'normal output', tone: 'soft' },
        { id: 'e', x: 76, y: 64, w: 24, h: 28, t: 'stderr (2)', s: 'error messages', tone: 'dark' },
      ], edges: [{ a: 'i', b: 'c' }, { a: 'c', b: 'o' }, { a: 'c', b: 'e' }] },
      side: { head: 'Why two outputs', items: ['Results and errors can go to different places.', 'Both show on the screen by default.', 'Redirect each one by its number.', '/dev/null throws output away.'] },
    },
    {
      type: 'table', title: 'Redirection',
      head: ['Syntax', 'What it does'],
      widths: [0.36, 0.64],
      rows: [
        ['`cmd > file`', 'stdout to a file, replacing it'],
        ['`cmd >> file`', 'stdout to a file, appending'],
        ['`cmd 2> errors.txt`', 'stderr to a file'],
        ['`cmd > all.txt 2>&1`', 'stdout and stderr to the same file'],
        ['`cmd 2>/dev/null`', 'Hide error messages'],
        ['`cmd < file`', 'Read stdin from a file'],
      ],
      note: '> replaces the file without asking. Use >> when you mean to add.',
    },
    {
      type: 'diagram', title: 'A pipeline: who is attacking SSH?',
      visual: { kind: 'flow', steps: [
        { t: 'grep', s: 'Failed password lines' },
        { t: 'awk', s: 'print the IP field' },
        { t: 'sort', s: 'group equal IPs' },
        { t: 'uniq -c', s: 'count each IP' },
        { t: 'sort -rn | head', s: 'top attackers' },
      ] },
      side: { head: 'The pipe |', items: ['Sends one command’s stdout to the next one’s stdin.', 'Each tool does one small job well.', 'Build left to right; check the output at each step.', 'uniq only merges neighbours: sort first.'] },
    },
    {
      type: 'code', title: 'Building the pipeline step by step', lang: 'bash', file: 'terminal',
      code: `grep "Failed password" /var/log/secure | head -3

grep "Failed password" /var/log/secure \\
  | awk '{print $(NF-3)}' | head -3

grep "Failed password" /var/log/secure \\
  | awk '{print $(NF-3)}' \\
  | sort | uniq -c | sort -rn | head -5
#   41 203.0.113.50
#   17 198.51.100.23
#    6 192.0.2.14`,
      points: ['Run the first stage alone, then add one stage at a time.', '$(NF-3) is the fourth field from the end: the IP.', 'sort -rn: numeric, largest first.', 'IP addresses here are documentation examples.'],
    },
    {
      type: 'code', title: 'sort, uniq, cut and tee', lang: 'bash', file: 'terminal',
      code: `cut -d: -f1,7 /etc/passwd          # user and shell
cut -d: -f7 /etc/passwd | sort | uniq -c
sort -t: -k3 -n /etc/passwd        # by UID, numeric
du -sh /var/* 2>/dev/null | sort -h

# see output AND save it
df -h | tee disk.txt
journalctl -p err | tee -a errors.log | wc -l`,
      points: ['cut -d sets the delimiter, -f picks fields.', 'sort -t and -k sort by a field; -n numeric; -h human sizes.', 'tee writes to a file and passes the data on.', 'tee -a appends instead of replacing.'],
    },
    {
      type: 'mistakes', title: 'Pipe and redirection mistakes',
      items: [
        { bad: 'sort file > file: the file ends up empty.', fix: 'The shell empties it first. Write to a new file, then move it.' },
        { bad: 'uniq on unsorted input.', fix: 'uniq merges only adjacent lines: sort first.' },
        { bad: 'cmd 2>&1 > file: errors still on screen.', fix: 'Order matters: cmd > file 2>&1.' },
        { bad: 'sudo echo x > /etc/file: permission denied.', fix: 'The shell does the redirect: echo x | sudo tee /etc/file.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Save output and errors to log.txt:', options: ['cmd > log.txt', 'cmd 2> log.txt', 'cmd > log.txt 2>&1', 'cmd | log.txt'], answer: 2, why: 'Send stdout to the file, then point stderr (2) at the same place (&1).' },
        { q: 'Why sort before uniq -c?', options: ['uniq needs numbers', 'uniq merges only neighbouring lines', 'It is faster', 'uniq sorts badly'], answer: 1, why: 'Equal lines must be next to each other for uniq to merge them.' },
      ],
    },
    // ---------------- Lecture 12 ----------------
    { type: 'divider', n: 12, icon: 'LuWandSparkles', topics: ['sed substitutions', 'In-place edits safely', 'awk fields and patterns', 'Command-line lab test'] },
    {
      type: 'code', title: 'sed: edit a stream of text', lang: 'bash', file: 'terminal',
      code: `# replace the first match on each line
sed 's/http/https/' urls.txt

# every match (g), case-insensitive (I)
sed 's/error/ERROR/gI' app.log

# delete comment lines and blank lines
sed '/^#/d; /^$/d' /etc/ssh/sshd_config

# print only lines 10 to 20
sed -n '10,20p' /var/log/messages`,
      points: ['s/old/new/ substitutes; add g for every match.', '/pattern/d deletes matching lines.', '-n with p prints only what you ask for.', 'Without -i, sed never changes the file.'],
    },
    {
      type: 'code', title: 'In-place edits, safely', lang: 'bash', file: 'terminal',
      code: `# 1. preview the change
sed 's/^#Port 22/Port 2222/' /etc/ssh/sshd_config | grep Port

# 2. edit in place, keeping a backup
sudo sed -i.bak 's/^#Port 22/Port 2222/' /etc/ssh/sshd_config

# 3. check the file and the service config
grep ^Port /etc/ssh/sshd_config
sudo sshd -t && echo "config OK"`,
      codeW: 8.4,
      points: ['Always preview before -i.', '-i.bak keeps the original as sshd_config.bak.', 'Validate the config before restarting the service.', 'Same habit as last week’s safe vim edits.'],
    },
    {
      type: 'diagram', title: 'awk sees every line as fields',
      visual: { kind: 'array', rows: [
        { label: 'line', values: ['asha', 'x', '1001', '1001', 'Asha', 'home', 'bash'] },
        { label: 'field', values: ['$1', '$2', '$3', '$4', '$5', '$6', '$7'], hot: [0, 2, 6] },
      ], caption: 'With -F: each colon starts a new field ($6 is /home/asha, $7 is /bin/bash). NF = 7.' },
      side: { head: 'The awk pattern', items: ['awk \'pattern { action }\' file', 'No pattern: act on every line.', 'No action: print the matching line.', 'BEGIN and END run before and after.'] },
    },
    {
      type: 'code', title: 'awk reports', lang: 'bash', file: 'terminal',
      code: `# usernames with UID 1000 and above
awk -F: '$3 >= 1000 {print $1, $3}' /etc/passwd

# disk use over 80%
df -h | awk 'NR > 1 && $5+0 > 80 {print $6, $5}'

# total size of the files in a listing
ls -l /var/log | awk '{s += $5} END {print s " bytes"}'

# requests per status code in a web log
awk '{n[$9]++} END {for (c in n) print c, n[c]}' access.log`,
      codeW: 9,
      points: ['-F: sets the field separator.', 'NR is the line number: NR > 1 skips a header.', 'Variables start at 0; END prints the total.', 'Arrays count things, like uniq -c without sorting.'],
    },
    {
      type: 'table', title: 'Which tool for the job?',
      head: ['You want to…', 'Use'],
      widths: [0.6, 0.4],
      rows: [
        ['Find lines that contain a word', '`grep`'],
        ['Find files by name, size or owner', '`find`'],
        ['Pick columns split by one character', '`cut`'],
        ['Pick columns split by spaces, with conditions', '`awk`'],
        ['Replace text or delete lines', '`sed`'],
        ['Count, sort and de-duplicate', '`wc`, `sort`, `uniq`'],
      ],
    },
    {
      type: 'lab', title: 'Command-line lab test', ref: 'L12 lab test', time: '45 min',
      goal: 'Answer each question with one command or pipeline on your Rocky VM.',
      steps: [
        'List every user with a login shell of /bin/bash, sorted by name.',
        'Find files under /etc changed in the last 2 days and save the list to ~/recent.txt.',
        'Show the five IPs with the most failed SSH logins.',
        'Change one setting in a copy of a config file with sed -i.bak, and show the diff.',
      ],
      deliver: 'Command-line lab test: commands and outputs in ~/lab4.txt, checked by the instructor.',
      visual: { kind: 'terminal', title: 'rocky-vm', lines: ['$ awk -F: \'$7=="/bin/bash"{print $1}\'', '  /etc/passwd | sort', 'asha', 'neel', 'ravi'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'sed -i.bak "s/a/b/" f.conf does what?', options: ['Prints the change only', 'Edits f.conf and keeps f.conf.bak', 'Deletes lines with a', 'Creates f.conf.bak only'], answer: 1, why: '-i edits in place; .bak is the backup suffix.' },
        { q: 'In awk -F: \'{print $1}\' /etc/passwd, $1 is:', options: ['The whole line', 'The username', 'The UID', 'The shell'], answer: 1, why: 'Fields split on colons; the first is the username.' },
      ],
    },
  ],
  recap: [
    'less, head and tail view files; tail -f follows a log as it grows.',
    'grep searches inside files with regular expressions; find searches file properties.',
    'Redirect stdout with > and >>, stderr with 2>; pipes chain small tools into a pipeline.',
    'sort before uniq; cut for simple columns, awk for columns with conditions and totals.',
    'sed substitutes and deletes; preview first, then edit in place with a backup.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Search a log directory with grep and find.', 'Ten redirection exercises.'] },
    { level: 'Core', items: ['Pipeline exercises.', 'Command-line lab test.'] },
    { level: 'Stretch', items: ['Find files by size, age and owner.', 'A five-stage pipeline and an awk report with totals.'] },
  ],
  next: {
    cards: [
      { icon: 'LuCpu', k: 'Next week', t: 'Processes, services and boot: ps, top, signals, systemctl, targets and the journal.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Command-line lab test passed.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Run top for a minute and note which process uses the most memory.' },
    ],
  },
};
