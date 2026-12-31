// Tier 1 · Linux (RHEL/Rocky, RHCSA-aligned), week 8: Scripting I and the mid-semester practical. Lectures 22–24.
module.exports = {
  weekTitle: 'Scripting I',
  outcomes: [
    { icon: 'LuFileCode', t: 'Write a script with a shebang, make it executable, and run it from your PATH.' },
    { icon: 'LuQuote', t: 'Use variables, command substitution and the right quotes so values with spaces stay whole.' },
    { icon: 'LuGitBranch', t: 'Make decisions with test, [ ] and if, elif and else, on numbers, strings and files.' },
    { icon: 'LuRepeat', t: 'Loop with for and while, read positional arguments, and return honest exit codes.' },
    { icon: 'LuTimer', t: 'Complete RHCSA-style timed tasks from weeks 1 to 7 that survive a reboot.' },
  ],
  roadmap: [
    { icon: 'LuHardDrive', k: 'Week 7', t: 'Local storage', s: 'Partitions, XFS, fstab by UUID, LVM, swap.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Scripting I', s: 'Variables, tests, loops; mid-semester practical.' },
    { icon: 'LuShieldCheck', k: 'Week 9', t: 'Scripting II', s: 'Functions, command output, set -e, debugging.' },
    { icon: 'LuCalendarClock', k: 'Weeks 10–16', t: 'Scheduling to the exam', s: 'cron, NFS, networking, SELinux, RHCSA.' },
  ],
  body: [
    // ---------------- Lecture 22 ----------------
    { type: 'divider', n: 22, icon: 'LuFileCode', topics: ['Shebang and running a script', 'Variables and substitution', 'Quoting', 'test and if'] },
    {
      type: 'keyidea', icon: 'LuTerminal', title: 'A script is commands you already know, saved',
      statement: 'If you can type it at the prompt, you can put it in a file. A script runs the same steps the same way every time, which is exactly what an exam task or a 2 a.m. fix needs.',
      sub: 'Start from commands that work by hand; then add variables, tests and loops.',
    },
    {
      type: 'code', title: 'Your first script', lang: 'bash', file: '~/bin/greet.sh',
      code: `#!/bin/bash
# greet.sh: print a greeting and a file count
name="Asha Verma"
today=$(date +%A)
echo "Hello, $name. Today is $today."
echo 'Single quotes keep $name as text.'
echo "Files here: $(ls | wc -l)"`,
      points: ['Line 1, the shebang, picks the interpreter.', 'No spaces around = in name="…".', '$(command) puts its output in place.', 'chmod +x, then run ./greet.sh.'],
    },
    {
      type: 'diagram', title: 'Running it',
      visual: { kind: 'terminal', title: 'student@rocky: ~/bin', lines: ['$ chmod +x greet.sh', '$ ./greet.sh', 'Hello, Asha Verma.', 'Today is Monday.', 'Single quotes keep $name', 'as text.', 'Files here: 4'] },
      side: { head: 'Three ways to run', items: ['./greet.sh: needs +x and the shebang.', 'bash greet.sh: no +x needed.', 'greet.sh: only if ~/bin is in PATH.', 'RHEL adds ~/bin to PATH for you.'] },
    },
    {
      type: 'compare', title: 'Double quotes or single quotes?',
      cols: [
        { head: '"Double"', icon: 'LuQuote', tone: 'acc', items: ['Expands $var and $(cmd)', 'Keeps spaces inside one word', 'Use around every variable', '"$file" not $file'] },
        { head: '\'Single\'', icon: 'LuQuote', tone: 'sky', items: ['Everything is literal', 'No $ expansion at all', 'Good for fixed text and regex', 'Cannot hold a single quote'] },
      ],
      verdict: 'Default to double quotes around variables; reach for single quotes when you want no expansion.',
    },
    {
      type: 'table', title: 'Why the quotes matter',
      head: ['Command', 'file="my notes.txt"', 'Result'],
      widths: [0.3, 0.3, 0.4],
      firstBold: true,
      rows: [
        ['rm $file', 'becomes rm my notes.txt', 'Tries to delete two files: my and notes.txt'],
        ['rm "$file"', 'stays one argument', 'Deletes my notes.txt, as intended'],
        ['echo \'$file\'', 'no expansion', 'Prints $file'],
        ['echo "$file"', 'expands', 'Prints my notes.txt'],
      ],
      note: 'An unquoted variable is split on spaces. That is the most common scripting bug.',
    },
    {
      type: 'code', title: 'Reading input', lang: 'bash', file: 'ask.sh',
      code: `#!/bin/bash
read -p "Your name: " name
read -s -p "Pick a PIN: " pin; echo   # -s hides typing
echo "Thanks, $name. PIN length: \${#pin}"

# defaults when a value is empty
dir=\${1:-/var/log}       # first argument, or /var/log
echo "Checking $dir"`,
      codeW: 8.4,
      points: ['read -p shows a prompt.', '-s hides the input.', '${#var} is the length.', '${1:-default} fills a gap.'],
    },
    {
      type: 'table', title: 'test and [ ]: the common checks',
      head: ['Check', 'Numbers', 'Strings', 'Files'],
      widths: [0.22, 0.26, 0.26, 0.26],
      firstBold: true,
      rows: [
        ['Equal', '[ "$a" -eq "$b" ]', '[ "$s" = "yes" ]', '[ -e "$f" ] exists'],
        ['Not equal', '-ne', '!=', '-f regular file'],
        ['Greater / less', '-gt  -ge  -lt  -le', 'avoid in [ ]', '-d directory'],
        ['Empty or not', '—', '-z empty · -n not empty', '-r -w -x permissions'],
      ],
      note: 'Spaces around [ and ] are required: [ is a command. Use -eq for numbers and = for text.',
    },
    {
      type: 'code', title: 'Decisions with if, elif and else', lang: 'bash', file: 'diskcheck.sh',
      code: `#!/bin/bash
# warn when a mount point is above a limit
mount_point=\${1:-/}
limit=\${2:-80}
used=$(df --output=pcent "$mount_point" | tail -1 | tr -dc '0-9')

if [ "$used" -ge "$limit" ]; then
    echo "WARNING: $mount_point is \${used}% full (limit \${limit}%)"
    exit 1
elif [ "$used" -ge $((limit - 10)) ]; then
    echo "NOTICE: $mount_point is \${used}% full"
else
    echo "OK: $mount_point is \${used}% full"
fi`,
      codeW: 8.4,
      points: ['$(( )) does arithmetic.', 'tr -dc keeps only the digits.', 'exit 1 signals a problem.', 'fi closes the if.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'file="week 8.txt". Which command removes exactly that file?', options: ['rm $file', 'rm "$file"', "rm '$file'", 'rm ${file}'], answer: 1, why: 'Double quotes keep the space inside one argument and still expand the variable.' },
        { q: 'Which test is correct for “count is greater than 5”?', options: ['[ $count > 5 ]', '[ "$count" -gt 5 ]', '["$count" -gt 5]', '[ "$count" = 5 ]'], answer: 1, why: '-gt compares numbers; > inside [ ] is a redirect; [ needs spaces.' },
      ],
    },
    // ---------------- Lecture 23 ----------------
    { type: 'divider', n: 23, icon: 'LuRepeat', topics: ['for loops', 'while loops', 'Positional arguments', 'Exit codes'] },
    {
      type: 'code', title: 'Loops: for and while', lang: 'bash', file: 'countdown.sh',
      code: `#!/bin/bash
n=\${1:-3}
while [ "$n" -gt 0 ]; do
    echo "$n..."
    n=$((n - 1))
done
echo "Go"

for i in {1..3}; do echo "round $i"; done

for f in /etc/*.conf; do               # a glob, not ls
    [ -r "$f" ] && echo "readable: $f"
done`,
      points: ['while repeats while the test passes.', 'for walks a list or a glob.', '{1..3} expands to 1 2 3.', 'Never loop over $(ls).'],
    },
    {
      type: 'table', title: 'Positional arguments',
      head: ['Variable', 'Holds', 'For ./mkusers.sh asha ravi'],
      widths: [0.2, 0.4, 0.4],
      firstBold: true,
      rows: [
        ['$0', 'The script name', './mkusers.sh'],
        ['$1, $2 …', 'Each argument', 'asha, ravi'],
        ['$#', 'How many arguments', '2'],
        ['"$@"', 'All arguments, each kept whole', '"asha" "ravi"'],
        ['$?', 'Exit code of the last command', '0 if it worked'],
      ],
      note: 'Always loop over "$@" in quotes, so an argument with a space stays one argument.',
    },
    {
      type: 'code', title: 'A script that takes arguments', lang: 'bash', file: 'mkusers.sh',
      code: `#!/bin/bash
# usage: mkusers.sh NAME...
if [ $# -eq 0 ]; then
    echo "Usage: $0 NAME..." >&2
    exit 2
fi
count=0
for user in "$@"; do
    if id "$user" &>/dev/null; then
        echo "skip: $user exists"
        continue
    fi
    useradd "$user" && count=$((count + 1))
done
echo "$count of $# users created"`,
      codeW: 8.2,
      points: ['No arguments: print usage, exit 2.', 'Errors go to stderr with >&2.', 'continue skips to the next user.', 'Safe to run twice.'],
    },
    {
      type: 'diagram', title: 'Running mkusers.sh',
      visual: { kind: 'terminal', title: 'root@rocky', lines: ['# ./mkusers.sh', 'Usage: ./mkusers.sh NAME...', '# echo $?', '2', '# ./mkusers.sh root asha ravi', 'skip: root exists', '2 of 3 users created'] },
      side: { head: 'What to notice', items: ['$? shows the exit code.', 'Usage errors return 2.', 'Existing users are skipped.', 'Run it again: 0 of 3 created.'] },
    },
    {
      type: 'keyidea', icon: 'LuCircleCheck', title: 'Exit code 0 means success',
      statement: 'Every command returns a number. 0 means it worked; anything else means a kind of failure. if, &&, || and while all read that number, so your scripts should return honest codes too.',
      sub: 'cmd && echo ok runs only on 0; cmd || echo failed runs only on non-zero.',
    },
    {
      type: 'table', title: 'Exit codes in practice',
      head: ['Code', 'Usual meaning', 'Example'],
      widths: [0.15, 0.4, 0.45],
      firstBold: true,
      rows: [
        ['0', 'Success', 'grep found a match'],
        ['1', 'General failure, or “no”', 'grep found nothing; disk over limit'],
        ['2', 'Wrong usage', 'Missing argument; bad option'],
        ['126', 'Found but not executable', 'Forgot chmod +x'],
        ['127', 'Command not found', 'Typo, or not in PATH'],
      ],
      note: 'grep -q pattern file && … is a common way to test for text without printing it.',
    },
    {
      type: 'mistakes', title: 'Scripting mistakes we see in the lab',
      items: [
        { bad: 'name = "Asha" (spaces round =).', fix: 'name="Asha": no spaces.' },
        { bad: 'Unquoted $file in rm or cp.', fix: 'Quote it: "$file".' },
        { bad: 'for f in $(ls *.log)', fix: 'for f in *.log: a glob handles spaces.' },
        { bad: 'Ending every script with exit 0.', fix: 'Exit non-zero when something failed.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'A script is run as ./backup.sh /etc /home. What is $#?', options: ['0', '1', '2', '3'], answer: 2, why: '$# counts arguments, not the script name.' },
        { q: 'You type a misspelt command; echo $? prints:', options: ['0', '1', '126', '127'], answer: 3, why: '127 means the command was not found.' },
      ],
    },
    // ---------------- Lecture 24 ----------------
    { type: 'divider', n: 24, icon: 'LuTimer', topics: ['How the practical runs', 'Task list, weeks 1–7', 'Time plan', 'Reboot and check'] },
    {
      type: 'table', title: 'Mid-semester practical: the format',
      head: ['Item', 'Detail'],
      widths: [0.3, 0.7],
      firstBold: true,
      rows: [
        ['Time', '2 hours, on your own lab VMs'],
        ['Tasks', 'About 12, RHCSA style, from weeks 1 to 7'],
        ['Marking', 'By a check script after the trainer reboots your VM'],
        ['Resources', 'man pages and --help only: no notes, no internet, no AI'],
        ['Rule', 'A task that does not survive the reboot scores zero'],
      ],
    },
    {
      type: 'table', title: 'What the tasks cover (illustrative)',
      head: ['Week', 'Area', 'A typical task'],
      widths: [0.12, 0.28, 0.6],
      firstBold: true,
      rows: [
        ['1–2', 'Files, links, archives', 'Archive /etc to /root/etc.tar.gz; make a symlink'],
        ['3', 'Users, groups, sudo', 'Group devs; user ravi in it; sudo for devs'],
        ['3', 'Permissions', 'Shared folder: group-owned, setgid, no access for others'],
        ['4', 'Find and text', 'Find files owned by neel; save the list to a file'],
        ['5', 'Services and boot', 'Enable a service; set the default target'],
        ['6', 'Software and logs', 'Install from a given repo; persistent journal'],
        ['7', 'Storage', 'LV of 500 MiB on /projects; 256 MiB swap; by UUID'],
      ],
    },
    {
      type: 'steps', title: 'A time plan for two hours',
      steps: [
        { icon: 'LuBookOpen', head: 'Read all (10 min)', text: 'Note which tasks depend on others.' },
        { icon: 'LuZap', head: 'Quick wins (40 min)', text: 'Users, files, services first.' },
        { icon: 'LuHardDrive', head: 'Storage (40 min)', text: 'Partitions, LVM, swap, fstab.' },
        { icon: 'LuRefreshCw', head: 'Reboot (30 min)', text: 'Reboot yourself; re-check every task.' },
      ],
    },
    {
      type: 'cards', title: 'Habits that save marks',
      cards: [
        { icon: 'LuEye', head: 'Read twice', text: 'Exact names, sizes and paths matter.' },
        { icon: 'LuShieldCheck', head: 'Make it persist', text: 'enable --now, fstab, -p for firewall.', tone: 'sky' },
        { icon: 'LuListChecks', head: 'Verify each task', text: 'id, ls -l, lvs, systemctl status.', tone: 'good' },
        { icon: 'LuPower', head: 'Reboot early', text: 'Leave time to fix what fails.', tone: 'warn' },
      ],
    },
    {
      type: 'code', title: 'A self-check script you can write now', lang: 'bash', file: '~/bin/selfcheck.sh',
      code: `#!/bin/bash
# selfcheck.sh: quick checks after a reboot
pass=0; fail=0
check() {                       # functions arrive in week 9
    if eval "$2" &>/dev/null; then
        echo "PASS $1"; pass=$((pass + 1))
    else
        echo "FAIL $1"; fail=$((fail + 1))
    fi
}
check "user ravi in devs"  'id -nG ravi | grep -qw devs'
check "/projects mounted"  'findmnt /projects'
check "swap active"        'swapon --show | grep -q .'
check "httpd enabled"      'systemctl is-enabled httpd'
echo "$pass passed, $fail failed"; [ "$fail" -eq 0 ]`,
      codeW: 8.4,
      points: ['Each check is just a command and its exit code.', 'grep -q tests silently.', 'The last test sets the exit code.', 'Adapt it to the real task list.'],
    },
    {
      type: 'lab', title: 'Scripting lab and practical warm-up', ref: 'L22–L24 practice', time: '60 min',
      goal: 'Write three short scripts, then use them to rehearse the practical on a fresh VM.',
      steps: [
        'diskcheck.sh: warn when a mount point is over a limit; exit 1 if so.',
        'mkusers.sh: create users from arguments; skip existing ones.',
        'selfcheck.sh: PASS or FAIL lines for five tasks of your choice.',
        'Do two sample tasks, reboot, and run selfcheck.sh.',
      ],
      deliver: '3 short scripts in ~/bin, each with a usage line and honest exit codes.',
      visual: { kind: 'terminal', title: 'after reboot', lines: ['$ selfcheck.sh', 'PASS user ravi in devs', 'PASS /projects mounted', 'PASS swap active', 'FAIL httpd enabled', '3 passed, 1 failed'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Your LV mounts fine, but you never added it to fstab. After the trainer reboots:', options: ['Full marks', 'Half marks', 'Zero for that task', 'The check script fixes it'], answer: 2, why: 'The practical marks only what survives a reboot.' },
        { q: 'What is the best use of the last 30 minutes?', options: ['Start the hardest task', 'Reboot and re-check every task', 'Tidy your history', 'Leave early'], answer: 1, why: 'Finding a broken fstab or a disabled service now still saves the marks.' },
      ],
    },
  ],
  recap: [
    'A script starts with #!/bin/bash, is made executable, and runs the same steps every time.',
    'name="value" with no spaces; quote every variable as "$var" so spaces stay inside one argument.',
    '[ ] needs spaces; -eq and -gt for numbers, = and -z for strings, -f and -d for files.',
    'Loop over "$@" or a glob; $# counts arguments; exit 0 only when everything worked.',
    'The practical marks what survives a reboot: verify every task, then reboot early.',
  ],
  practice: [
    { level: 'Warm-up', items: ['greet.sh with read -p.', 'Print $0, $# and "$@".'] },
    { level: 'Core', items: ['diskcheck.sh with honest exit codes.', 'mkusers.sh that is safe to run twice.'] },
    { level: 'Stretch', items: ['case for start, stop, status.', 'Parse -v with getopts.'] },
  ],
  next: {
    cards: [
      { icon: 'LuShieldCheck', k: 'Next week', t: 'Scripting II: robust scripts with functions, processing command output, set -e and debugging.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Mid-semester practical: RHCSA-style tasks from weeks 1 to 7, marked after a reboot.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Run bash -x on one of your scripts and read each traced line.' },
    ],
  },
};
