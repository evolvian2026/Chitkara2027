// Linux Administration, week 6: The shell environment. Sessions 15–17.
module.exports = {
  weekTitle: 'The shell environment',
  outcomes: [
    { icon: 'LuServer', t: 'Run a web server as a service that starts at boot, and prove it survives a reboot.' },
    { icon: 'LuTerminal', t: 'Tell login, non-login, interactive and non-interactive shells apart, and know which start-up files each reads.' },
    { icon: 'LuVariable', t: 'Use shell and environment variables, export, PATH, aliases and history.' },
    { icon: 'LuBraces', t: 'Predict wildcard, brace, variable and command expansion, and control it with quotes.' },
    { icon: 'LuLink2', t: 'Chain commands with ;, && and ||, and send scheduled job output to log files.' },
  ],
  roadmap: [
    { icon: 'LuCpu', k: 'Week 5', t: 'Processes, services and scheduling', s: 'ps, signals, systemd units, cron and at.' },
    { icon: 'LuMapPin', k: 'This week', t: 'The shell environment', s: 'Lab assessment 5, variables, start-up files, expansion and quoting.' },
    { icon: 'LuSearchCode', k: 'Week 7', t: 'Regex, grep and sed', s: 'Lab assessment 6, regular expressions and text filters.' },
    { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab assessment 5', s: 'Packages, processes and services.' },
  ],
  body: [
    // ---------------- Session 15 ----------------
    { type: 'divider', n: 15, icon: 'LuClipboardCheck', topics: ['Lab assessment 5 brief', 'Install and serve a web page', 'Enable at boot and reboot', 'Process control evidence'] },
    {
      type: 'cards', title: 'Lab assessment 5: what you must show',
      cards: [
        { icon: 'LuPackage', head: 'Install', text: 'Install nginx (or Apache) with the package manager and show the installed version.' },
        { icon: 'LuPower', head: 'Enable', text: 'Start the service and enable it so it starts at every boot.', tone: 'sky' },
        { icon: 'LuRotateCcw', head: 'Survive a reboot', text: 'Reboot the VM; prove the service is active and the page loads.', tone: 'good' },
        { icon: 'LuActivity', head: 'Control processes', text: 'Find the worker processes, renice one job and stop a runaway one cleanly.', tone: 'warn' },
      ],
    },
    {
      type: 'code', title: 'The assessment, step by step', lang: 'bash', file: 'lab5.sh',
      code: `# 1. install and check the version
sudo apt update && sudo apt install -y nginx && nginx -v

# 2. your own page
echo "<h1>Lab 5 - $(hostname)</h1>" |
  sudo tee /var/www/html/index.html

# 3. start now and at every boot
sudo systemctl enable --now nginx
systemctl is-enabled nginx          # enabled
curl -s localhost | head -1         # <h1>Lab 5 - ...

# 4. reboot, log back in, check again
sudo reboot
systemctl is-active nginx           # active

# 5. process control
ps -o pid,ni,cmd -C nginx
sleep 600 & renice +10 -p $!
kill -TERM %1`,
      points: ['enable --now starts the service and enables it in one command.', 'journalctl -u nginx -b shows log lines from this boot only.', '$! is the PID of the last background job.'],
    },
    {
      type: 'table', title: 'How the assessment is marked',
      head: ['Check', 'Evidence in your log', 'Marks'],
      widths: [0.28, 0.54, 0.18],
      rows: [
        ['Installed', 'nginx -v output and the apt or dnf transcript', '2'],
        ['Serving', 'curl localhost shows your heading with the hostname', '2'],
        ['Enabled at boot', 'systemctl is-enabled, then is-active after the reboot', '3'],
        ['Process control', 'ps with nice values, renice and a clean SIGTERM', '2'],
        ['Write-up', 'One line per step: what you ran and why', '1'],
      ],
      note: 'Record the whole session with script lab5.log, then submit the log with your write-up.',
    },
    {
      type: 'mistakes', title: 'Where marks are usually lost',
      items: [
        { bad: 'systemctl start but never enable: the service is gone after the reboot.', fix: 'Use enable --now, and check is-enabled before you reboot.' },
        { bad: 'Port 80 already taken by Apache, so nginx fails to start.', fix: 'Read systemctl status and ss -tlnp; stop or remove the other server.' },
        { bad: 'Using kill -9 first on the runaway job.', fix: 'Send SIGTERM first so it can clean up; SIGKILL only if it ignores that.' },
      ],
    },

    // ---------------- Session 16 ----------------
    { type: 'divider', n: 16, icon: 'LuTerminal', topics: ['Shells and shell types', 'Shell variables and environment variables', 'PATH, aliases and history', 'Start-up files and their order'] },
    {
      type: 'keyidea', icon: 'LuTerminal',
      statement: 'Every shell starts with a copy of its parent’s environment, then reads a few start-up files. Change those files and every new shell changes; change a variable and only this shell does.',
      sub: 'Most “it works in my terminal but not in cron” problems come down to which environment each one started with.',
    },
    {
      type: 'table', title: 'Four kinds of shell session',
      head: ['Session', 'Example', 'Reads'],
      widths: [0.3, 0.38, 0.32],
      rows: [
        ['Login, interactive', 'SSH in, or a text console login', '/etc/profile, then ~/.profile'],
        ['Non-login, interactive', 'A new terminal tab; typing bash', '~/.bashrc'],
        ['Non-interactive', 'bash script.sh', 'Nothing (only BASH_ENV if set)'],
        ['Cron job', 'A crontab entry', 'Nothing: a tiny PATH and HOME only'],
      ],
      note: 'On Ubuntu, ~/.profile sources ~/.bashrc, so login shells get your aliases too. Check yours with: shopt -q login_shell && echo login.',
    },
    {
      type: 'code', title: 'Shell variables and environment variables', lang: 'bash', file: 'terminal',
      code: `$ city=Rajpura               # shell variable: this shell only
$ echo "$city"
Rajpura
$ bash -c 'echo "child sees: $city"'
child sees:                   # not inherited

$ export city                 # now an environment variable
$ bash -c 'echo "child sees: $city"'
child sees: Rajpura

$ LANG=C sort names.txt       # set for one command only
$ env | grep -E '^(HOME|USER|SHELL|PATH)='
$ unset city                  # remove it
$ set | less                  # every variable and function`,
      points: ['No spaces around = in an assignment.', 'export copies the variable into every child process.', 'A prefix assignment affects only that one command.'],
    },
    {
      type: 'diagram', title: 'How the shell finds a command',
      visual: { kind: 'flow', steps: [
        { t: 'Alias?', s: 'alias ll=…' },
        { t: 'Function?', s: 'defined in .bashrc' },
        { t: 'Built-in?', s: 'cd, echo, export' },
        { t: 'Search PATH', s: 'left to right' },
        { t: 'Not found', s: 'command not found' },
      ] },
      side: { head: 'Try it', items: ['type -a ls shows every match, in order.', 'echo "$PATH" | tr : "\\n" lists each folder.', 'Add your own: export PATH="$HOME/bin:$PATH".', 'Never put . in PATH: a planted ls would run.'] },
    },
    {
      type: 'code', title: 'Aliases, history and a tidy .bashrc', lang: 'bash', file: '~/.bashrc',
      code: `# aliases: short names for long commands
alias ll='ls -lah --color=auto'
alias ports='ss -tlnp'
alias update='sudo apt update && sudo apt upgrade'

# your own scripts first in PATH
export PATH="$HOME/bin:$PATH"
export EDITOR=vim

# history: bigger, no duplicates, timestamps
HISTSIZE=5000
HISTCONTROL=ignoreboth   # skip duplicates and space-led lines
HISTTIMEFORMAT='%F %T  '

# a prompt with user, host and folder
PS1='\\u@\\h:\\w\\$ '`,
      points: ['Reload without logging out: source ~/.bashrc.', 'history | grep ssh finds old commands; !42 reruns number 42.', 'Ctrl+R searches history as you type.'],
    },
    {
      type: 'diagram', title: 'Which file runs when you log in',
      visual: { kind: 'boxes', nodes: [
        { id: 'l', x: 0, y: 6, w: 26, h: 26, t: 'Login shell', s: 'SSH, console', tone: 'acc' },
        { id: 'n', x: 0, y: 66, w: 26, h: 26, t: 'New terminal', s: 'non-login', tone: 'sky' },
        { id: 'ep', x: 37, y: 6, w: 26, h: 26, t: '/etc/profile', s: 'system-wide' },
        { id: 'p', x: 74, y: 6, w: 26, h: 26, t: '~/.profile', s: 'or .bash_profile' },
        { id: 'b', x: 74, y: 66, w: 26, h: 26, t: '~/.bashrc', s: 'aliases, prompt', tone: 'good' },
      ], edges: [{ a: 'l', b: 'ep' }, { a: 'ep', b: 'p' }, { a: 'p', b: 'b', t: 'sources' }, { a: 'n', b: 'b' }] },
      side: { head: 'Where to put things', items: ['Environment variables (PATH, EDITOR): ~/.profile.', 'Aliases, functions, prompt: ~/.bashrc.', 'For every user: /etc/profile.d/*.sh.', 'If ~/.bash_profile exists, bash skips ~/.profile.'] },
    },
    {
      type: 'code', title: 'Lab 6, part 1: at and cron with a real environment', lang: 'bash', file: 'terminal',
      code: `# a one-off job in 5 minutes
$ echo 'df -h / > ~/disk.txt' | at now + 5 minutes
$ atq                         # list pending jobs

# cron runs with PATH=/usr/bin:/bin and no .bashrc
$ crontab -e
PATH=/usr/local/bin:/usr/bin:/bin
MAILTO=""
*/15 * * * * $HOME/bin/backup.sh

# see exactly what cron sees
* * * * * env > /tmp/cron-env.txt
$ diff <(env | sort) <(sort /tmp/cron-env.txt)`,
      points: ['Set PATH at the top of the crontab, or use full paths.', 'Dumping env from cron shows the difference at once.', 'Remove the env line once you have looked.'],
    },
    { type: 'quiz', questions: [
      { q: 'You set city=Rajpura and run a script. The script prints an empty $city. Why?', options: ['Scripts cannot read variables', 'city was not exported', 'The value has a capital letter', 'Scripts need sudo'], answer: 1, why: 'Only exported variables are copied into child processes.' },
      { q: 'You add an alias to ~/.bashrc, then open a new terminal tab. Is it there?', options: ['Yes: a non-login shell reads ~/.bashrc', 'No: you must reboot', 'Only for root', 'Only after export'], answer: 0, why: 'Interactive non-login shells read ~/.bashrc at start-up.' },
    ] },

    // ---------------- Session 17 ----------------
    { type: 'divider', n: 17, icon: 'LuBraces', topics: ['Wildcards (globbing)', 'Brace and variable expansion', 'Quoting and escaping', 'Command substitution and chaining'] },
    {
      type: 'steps', title: 'The order the shell expands a line',
      steps: [
        { head: 'Braces', text: 'file{1..3}.txt becomes three words, before anything else.' },
        { head: 'Variables, $( )', text: 'Tilde, $var, $(command) and $((maths)) are replaced next.' },
        { head: 'Word splitting', text: 'Unquoted results are split on spaces, tabs and newlines.' },
        { head: 'Wildcards', text: '*, ? and [ ] are matched against file names last.' },
      ],
    },
    {
      type: 'table', title: 'Wildcards and braces',
      head: ['Pattern', 'Means', 'Example match'],
      widths: [0.24, 0.42, 0.34],
      rows: [
        ['*.log', 'Any characters, then .log', 'app.log, error.log'],
        ['report?.pdf', 'Exactly one character', 'report1.pdf, reportA.pdf'],
        ['[abc]*', 'Starts with a, b or c', 'apache.conf, cron.d'],
        ['[!0-9]*', 'Does not start with a digit', 'notes.txt'],
        ['{jan,feb,mar}.csv', 'Each word, files exist or not', 'jan.csv feb.csv mar.csv'],
        ['img{01..03}.png', 'A sequence with padding', 'img01.png img02.png img03.png'],
      ],
      note: 'Wildcards only match files that exist; braces always expand. Try echo first: echo rm *.tmp shows what rm would get.',
    },
    {
      type: 'compare', title: 'Single quotes, double quotes, backslash', vs: false,
      cols: [
        { head: "'single'", icon: 'LuLock', tone: 'warn', items: ['Everything is literal', "echo '$HOME'  →  $HOME", 'Use for regex, awk and sed scripts'] },
        { head: '"double"', icon: 'LuQuote', tone: 'good', items: ['$var, $( ) and \\ still work', 'Stops word splitting and wildcards', 'echo "$HOME"  →  /home/ravi'] },
        { head: '\\ backslash', icon: 'LuSlash', tone: 'sky', items: ['Escapes the next character only', 'echo \\$HOME  →  $HOME', 'touch my\\ file.txt'] },
      ],
      verdict: 'Rule of thumb: always write "$var" in double quotes unless you want splitting.',
    },
    {
      type: 'code', title: 'Why quoting matters', lang: 'bash', file: 'terminal',
      code: `$ f="my report.txt"
$ touch "$f"
$ ls -l $f                    # split into two words
ls: cannot access 'my': No such file or directory
ls: cannot access 'report.txt': No such file or directory
$ ls -l "$f"                  # one word: works
-rw-r--r-- 1 ravi ravi 0 Feb 25 10:12 'my report.txt'

$ echo "Today is $(date +%A)" # command substitution
Today is Thursday
$ echo "Files: $(ls | wc -l)"
$ echo "Next year: $(( $(date +%Y) + 1 ))"

$ echo '$(date)'              # single quotes: literal
$(date)`,
      points: ['Unquoted variables split on spaces and expand wildcards.', '$( ) runs a command and inserts its output.', '$(( )) does integer arithmetic.'],
    },
    {
      type: 'table', title: 'Chaining commands',
      head: ['Operator', 'Runs the next command', 'Example'],
      widths: [0.16, 0.38, 0.46],
      rows: [
        [';', 'Always', 'cd /tmp; ls'],
        ['&&', 'Only if the last one succeeded (exit 0)', 'make && sudo make install'],
        ['||', 'Only if the last one failed', 'ping -c1 host || echo "down"'],
        ['|', 'At the same time, output into input', 'ps aux | grep nginx'],
        ['&', 'In the background, without waiting', 'long-job &'],
        ['( )', 'In a subshell; a cd inside does not stick', '(cd /var/log && ls)'],
      ],
      note: 'Every command returns an exit status in $?: 0 means success, anything else is an error code.',
    },
    {
      type: 'code', title: 'Lab 6, part 2: scheduled jobs that log', lang: 'bash', file: 'backup.sh',
      code: `#!/usr/bin/env bash
# run from cron: */15 * * * * $HOME/bin/backup.sh
LOG="$HOME/logs/backup-$(date +%F).log"
mkdir -p "$HOME/logs"

{
  echo "== $(date '+%F %T') start"
  tar -czf "$HOME/backup/n-$(date +%H%M).tgz" "$HOME/notes" \\
    && echo "ok: archive written" \\
    || echo "FAIL: tar exited $?"
  df -h "$HOME" | tail -1
} >> "$LOG" 2>&1              # stdout and stderr, appended

# keep 7 days of logs
find "$HOME/logs" -name 'backup-*.log' -mtime +7 -delete`,
      points: ['{ … } groups commands so one redirect covers them all.', '>> appends; 2>&1 sends errors to the same file.', 'One log file per day, named with date +%F.'],
    },
    {
      type: 'mistakes', title: 'Expansion and quoting mistakes',
      items: [
        { bad: 'DIR is unset, so rm -rf $DIR/* deletes from the root folder.', fix: 'Guard it: "${DIR:?not set}" stops the script when DIR is empty.' },
        { bad: 'for f in $(ls *.txt) breaks on names with spaces.', fix: 'Let the shell glob: for f in *.txt; do …; done, and quote "$f".' },
        { bad: "echo 'Hello $USER' prints $USER literally.", fix: 'Use double quotes when you want the variable expanded.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What does echo file{1..3}.txt print in an empty folder?', options: ['Nothing', 'file1.txt file2.txt file3.txt', 'file{1..3}.txt', 'An error'], answer: 1, why: 'Brace expansion does not look at the file system.' },
      { q: 'mkdir /backup && cp data /backup. mkdir fails. What happens?', options: ['cp runs anyway', 'cp does not run', 'The shell exits', 'mkdir retries'], answer: 1, why: '&& runs the next command only when the previous one exits with 0.' },
    ] },
    {
      type: 'lab', title: 'Lab 6: environment, cron and logs', ref: 'Lab 6 · T11–T12', time: '2 hours',
      goal: 'Build a tidy shell environment and two scheduled jobs whose output always lands in a log.',
      steps: [
        'Add three aliases, ~/bin in PATH and a history setup to ~/.bashrc; prove each in a new tab.',
        'Schedule a one-off at job and a cron job; dump cron’s env and compare it with yours.',
        'Write backup.sh with a grouped redirect, && and ||, and a dated log file.',
        'Run it from cron for an hour, then show the logs and one forced failure.',
      ],
      deliver: 'Your .bashrc changes, crontab -l, backup.sh and two log files with a success and a failure.',
      visual: { kind: 'terminal', title: 'backup-2027-02-25.log', lines: [
        '== 2027-02-25 10:15 start',
        'ok: archive written',
        '/dev/sda2  40G  12G  26G',
        '== 2027-02-25 10:30 start',
        'tar: notes: No such file',
        'FAIL: tar exited 2',
      ] },
    },
  ],
  recap: [
    'Lab assessment 5: install, enable --now, reboot and prove the service is still active.',
    'Login shells read /etc/profile and ~/.profile; new terminals read ~/.bashrc; cron reads nothing.',
    'Only exported variables reach child processes; PATH is searched left to right.',
    'Expansion order: braces, variables and $( ), word splitting, then wildcards.',
    'Quote "$var" by default; chain with && and ||; group commands to log both stdout and stderr.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Create report{01..12}.txt in one command, then list only report0?.txt.', 'Write an alias that shows the five biggest files in a folder.'] },
    { level: 'Core', items: ['Find out which start-up files your SSH login reads, with an echo in each.', 'Make a cron job that fails, and capture the error in its log.'] },
    { level: 'Stretch', items: ['Add a prompt that shows the current git branch.', 'Write a script that refuses to run when a required variable is unset.'] },
  ],
  next: {
    cards: [
      { icon: 'LuSearchCode', k: 'Next week', t: 'Lab assessment 6 on job scheduling, regular expressions with grep, and text filters with sed.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab assessment 5 submitted. Lab 6 logs are needed for next week’s assessment.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'grep your auth log for failed SSH logins. How would you count them per IP address?' },
    ],
  },
};
