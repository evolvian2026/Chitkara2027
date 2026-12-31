// Linux Administration, week 12: functions, lab assessment 11, arrays and strings. Sessions 32–34.
module.exports = {
  weekTitle: 'Functions, arrays and strings',
  outcomes: [
    { icon: 'LuBraces', t: 'Write shell functions with arguments, return status and local variables.' },
    { icon: 'LuLibrary', t: 'Build a function library and source it into several scripts.' },
    { icon: 'LuClipboardCheck', t: 'Pass lab assessment 11: bulk users, bulk rename and a disk-usage warning.' },
    { icon: 'LuList', t: 'Use indexed and associative arrays, and loop over them safely.' },
    { icon: 'LuType', t: 'Slice, measure, replace and default strings with parameter expansion.' },
  ],
  roadmap: [
    { icon: 'LuRepeat', k: 'Week 11', t: 'Loops', s: 'for, while, until, select; assessment 10.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Functions and arrays', s: 'Libraries, arrays, strings; assessment 11.' },
    { icon: 'LuBug', k: 'Week 13', t: 'Debugging and disks', s: 'set -euo pipefail, trap, cron, partitions.' },
    { icon: 'LuFlaskConical', k: 'Lab 12', t: 'Backup script', s: 'Functions and an array of directories.' },
  ],
  body: [
    // ---------------- Session 32 ----------------
    { type: 'divider', n: 32, icon: 'LuBraces', topics: ['Why functions', 'Arguments and return status', 'Local and global variables', 'Sourcing a function library', 'Lab 11: bulk rename'] },
    {
      type: 'keyidea', icon: 'LuBraces',
      statement: 'A function gives a block of commands a name. Write the logic once, call it many times, and test it on its own. In bash a function behaves like a small command: it takes arguments in $1, $2 …, and reports success or failure through its exit status.',
      sub: 'Functions return a status (0–255), not a value. To hand back data, print it and capture it with $(…).',
    },
    {
      type: 'code', title: 'Defining and calling functions', lang: 'bash', file: 'functions.sh',
      code: `#!/bin/bash
greet() {                               # define before you call
    echo "Hello, $1! You passed $# argument(s)."
}

is_root() {
    [[ $EUID -eq 0 ]]  # status of the last command
}

backup_name() {
    local base=\${1:?need a name}
    echo "\${base}-$(date +%F).tar.gz"  # print = "return" data
}

greet "Asha" extra
if is_root; then echo "running as root"; fi
file=$(backup_name projects)
echo "will write $file"  # projects-2027-04-12.tar.gz`,
      points: ['$1, $2, $#, "$@" work as in scripts.', 'Status comes from the last command.', 'Print data, capture with $(…).'],
    },
    {
      type: 'table', title: 'Return status vs output',
      head: ['You want to…', 'Use', 'Caller writes'],
      widths: [0.32, 0.36, 0.32],
      rows: [
        ['Report success or failure', 'return 0 / return 1', 'if check_disk; then …'],
        ['Hand back a string or number', 'echo "$result"', 'x=$(get_size /home)'],
        ['Report an error message', 'echo "msg" >&2; return 1', 'msg goes to the screen, not into x'],
        ['Stop the whole script', 'exit 1 (careful!)', 'Script ends, even from inside a function'],
      ],
      note: 'return 300 wraps to 44: statuses are 0–255. Never use return for data.',
    },
    {
      type: 'code', title: 'local keeps variables inside', lang: 'bash', file: 'scope.sh',
      code: `#!/bin/bash
count=10

without_local() {
    count=99                     # changes the global!
}

with_local() {
    local count=1                # a new variable, only in here
    echo "inside: $count"
}

with_local                       # inside: 1
echo "after with_local: $count"  # 10
without_local
echo "after without_local: $count" # 99`,
      points: ['Variables are global by default.', 'Declare every function variable local.', 'local is only valid inside a function.'],
    },
    {
      type: 'code', title: 'A function library', lang: 'bash', file: 'lib/common.sh',
      code: `# lib/common.sh: source this file, do not run it
[[ -n \${_COMMON_SH:-} ]] && return  # load only once
_COMMON_SH=1

_msg() { printf '%s [%s] %s\\n' "$(date +%T)" "$1" "\${*:2}"; }
log()  { _msg INFO "$@"; }
warn() { _msg WARN "$@" >&2; }
die()  { _msg ERROR "$@" >&2; exit 1; }

require_root() {
    [[ $EUID -eq 0 ]] || die "run this with sudo"
}

require_cmd() {
    local c
    for c in "$@"; do
        command -v "$c" >/dev/null || die "missing command: $c"
    done
}`,
      points: ['One error format for every script.', 'The guard stops double loading.', 'Answers last week’s “before class” question.'],
    },
    {
      type: 'code', title: 'Sourcing the library', lang: 'bash', file: 'cleanup.sh',
      code: `#!/bin/bash
# find lib/ relative to this script, wherever it is run from
here=$(dirname "$(readlink -f "$0")")
source "$here/lib/common.sh"  # same as: . "$here/lib/common.sh"

require_root
require_cmd find du

log "cleaning /tmp files older than 7 days"
n=$(find /tmp -type f -mtime +7 | wc -l)
find /tmp -type f -mtime +7 -delete
log "removed $n file(s)"
(( n == 0 )) && warn "nothing to clean"`,
      points: ['source runs the file in this shell.', 'readlink -f finds the real script folder.', './lib/common.sh would run it in a subshell: no functions.'],
    },
    {
      type: 'code', title: 'Lab 11: bulk-rename files', lang: 'bash', file: 'bulkrename.sh',
      code: `#!/bin/bash
# usage: bulkrename.sh DIR OLD_EXT NEW_EXT [--dry-run]
source "$(dirname "$(readlink -f "$0")")/lib/common.sh"

rename_one() {
    local src=$1 new_ext=$2 dry=$3
    local dst="\${src%.*}.$new_ext"  # strip old extension
    [[ -e $dst ]] && { warn "exists, skipped: $dst"; return 1; }
    if [[ $dry == yes ]]; then log "would rename $src -> $dst"
    else mv -- "$src" "$dst" && log "renamed $src -> $dst"; fi
}

dir=\${1:?usage}; old=\${2:?usage}; new=\${3:?usage}
dry=no; [[ \${4:-} == --dry-run ]] && dry=yes
shopt -s nullglob
done_n=0
for f in "$dir"/*."$old"; do
    rename_one "$f" "$new" "$dry" && ((done_n++))
done
log "$done_n file(s) processed"`,
      codeW: 8.4,
      points: ['A dry run before any mv.', 'Never overwrite: check first.', '\${src%.*} removes the extension.'],
    },
    {
      type: 'mistakes', title: 'Function mistakes',
      items: [
        { bad: 'return "$total" to hand back a number.', fix: 'Statuses stop at 255. Print it with echo and capture with $(…).' },
        { bad: 'Function variables without local.', fix: 'They overwrite globals with the same name. Declare them local.' },
        { bad: 'Calling a function before its definition.', fix: 'bash reads top to bottom. Define functions first, or put them in a library.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'How does a function hand back a filename to its caller?', options: ['return "$name"', 'echo "$name", caller uses $(…)', 'export name', 'exit "$name"'], answer: 1, why: 'Output is captured; return only carries a status.' },
      { q: 'Why use source instead of running the library?', options: ['It is faster', 'Functions load into the current shell', 'It needs no permissions', 'It runs as root'], answer: 1, why: 'Running it would define functions in a subshell that then exits.' },
    ] },

    // ---------------- Session 33 ----------------
    { type: 'divider', n: 33, icon: 'LuClipboardCheck', topics: ['Lab assessment 11 brief', 'Bulk user creation', 'Bulk rename', 'Disk-usage warning', 'Testing on the lab VM'] },
    {
      type: 'cards', title: 'Lab assessment 11: three scripts',
      cards: [
        { icon: 'LuUsers', head: 'bulkusers.sh', text: 'Create users and groups from a CSV; skip existing users; safe to run twice.' },
        { icon: 'LuFileType', head: 'bulkrename.sh', text: 'Change one extension to another in a folder; dry-run option; never overwrite.' },
        { icon: 'LuHardDrive', head: 'diskwarn.sh', text: 'Warn when any file system is above a threshold; exit 1 if any is.' },
        { icon: 'LuClock', head: 'Two hours', text: 'Commands: for, while, until, select, break, continue, df, useradd.' },
      ],
    },
    {
      type: 'code', title: 'Script 3: diskwarn.sh', lang: 'bash', file: 'diskwarn.sh',
      code: `#!/bin/bash
# usage: diskwarn.sh [THRESHOLD%]   default 80
limit=\${1:-80}
[[ $limit =~ ^[0-9]+$ ]] && (( limit <= 100 )) ||
    { echo "threshold must be 0-100" >&2; exit 2; }

alerts=0
while read -r use mount; do
    use=\${use%\\%}  # "91%" -> 91
    if (( use >= limit )); then
        echo "WARNING: $mount is at \${use}% (limit \${limit}%)"
        ((alerts++))
    fi
done < <(df --output=pcent,target -x tmpfs | tail -n +2)

if (( alerts == 0 )); then
    echo "OK: all file systems below \${limit}%"
fi
exit $(( alerts > 0 ))`,
      points: ['Validate the argument first.', 'done < <(…) keeps alerts in this shell.', 'Exit status suits cron and monitoring.'],
    },
    {
      type: 'diagram', title: 'diskwarn.sh on the lab VM',
      visual: { kind: 'terminal', title: 'bash', lines: ['$ ./diskwarn.sh 50', 'WARNING: / is at 63% (limit 50%)', '$ echo $?', '1', '$ ./diskwarn.sh', 'OK: all file systems below 80%', '$ ./diskwarn.sh abc   # exit 2'] },
      side: { head: 'Test it with', items: ['A low limit to force a warning.', 'The default limit.', 'Bad input: letters, 150.', 'echo $? after each run.'] },
    },
    {
      type: 'table', title: 'Test plan for assessment 11',
      head: ['Script', 'Test', 'Expected'],
      widths: [0.2, 0.42, 0.38],
      rows: [
        ['bulkusers.sh', 'Run on users.csv, then run again', '3 created; second run skips all'],
        ['bulkusers.sh', 'Line with a new group', 'Group created first'],
        ['bulkrename.sh', '--dry-run on 5 .jpeg files', '5 “would rename” lines; nothing moved'],
        ['bulkrename.sh', 'a.jpg already exists', 'a.jpeg skipped with a warning'],
        ['diskwarn.sh', 'Limit 50, then 80, then abc', 'Exit 1, exit 0, exit 2'],
      ],
      note: 'Paste every run and its exit status into your command log. Run user tests only on the lab VM.',
    },
    {
      type: 'table', title: 'How assessment 11 is marked',
      head: ['Part', 'What earns the marks', 'Marks'],
      widths: [0.22, 0.6, 0.18],
      rows: [
        ['bulkusers.sh', 'Reads the CSV safely; skips existing; creates groups; idempotent', '4'],
        ['bulkrename.sh', 'Dry run; no overwrite; handles spaces in names', '3'],
        ['diskwarn.sh', 'Threshold argument validated; correct exit codes', '2'],
        ['Log and style', 'Test runs logged; functions and quoting used well', '1'],
      ],
    },
    {
      type: 'steps', title: 'Working method for the assessment',
      steps: [
        { icon: 'LuCamera', head: 'Snapshot', text: 'Snapshot the VM so a bad useradd loop costs one click to undo.' },
        { icon: 'LuFlaskConical', head: 'Dry run', text: 'echo the commands first; switch to the real ones when output is right.' },
        { icon: 'LuTestTube', head: 'Test', text: 'Follow the test plan, including bad input and a second run.' },
        { icon: 'LuFileCheck', head: 'Submit', text: 'Scripts, CSV and the command log with exit codes; trainer sign-off.' },
      ],
    },
    {
      type: 'mistakes', title: 'Where marks are lost in assessment 11',
      items: [
        { bad: 'for f in $(ls *.jpeg) in the rename script.', fix: 'Breaks on spaces. Use a glob with nullglob and quote "$f".' },
        { bad: 'bulkusers.sh fails or duplicates on the second run.', fix: 'Check id "$user" first and skip; the script must be idempotent.' },
        { bad: 'diskwarn.sh pipes df into while and loses the count.', fix: 'Use done < <(df …) so the counter lives in the main shell.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Running bulkusers.sh twice should…', options: ['Fail the second time', 'Create duplicates', 'Skip existing users', 'Delete and recreate'], answer: 2, why: 'Idempotent scripts are safe to re-run.' },
      { q: 'What does \${use%\\%} do to "91%"?', options: ['Doubles it', 'Removes the trailing %', 'Adds a %', 'Nothing'], answer: 1, why: '% removes the shortest match from the end.' },
    ] },

    // ---------------- Session 34 ----------------
    { type: 'divider', n: 34, icon: 'LuList', topics: ['Indexed arrays', 'Associative arrays', 'Looping over arrays', 'String length, slices and replacement', 'Lab 12: backup script skeleton'] },
    {
      type: 'code', title: 'Indexed arrays', lang: 'bash', file: 'arrays.sh',
      code: `#!/bin/bash
dirs=(/etc /home "/srv/my data")     # declare -a is optional
dirs+=(/var/www)                     # append

echo "\${dirs[0]}"          # /etc
echo "\${#dirs[@]}"         # 4 elements
echo "\${dirs[-1]}"         # /var/www   (last)
echo "\${!dirs[@]}"         # 0 1 2 3    (indexes)

for d in "\${dirs[@]}"; do  # quoted: "/srv/my data" stays whole
    echo "backing up: $d"
done

unset 'dirs[1]'            # remove /home; indexes now 0 2 3
mapfile -t users < <(cut -d: -f1 /etc/passwd)   # file -> array
echo "\${#users[@]} accounts"`,
      points: ['Always "\${arr[@]}" with quotes.', '\${#arr[@]} is the count.', 'mapfile reads lines into an array.'],
    },
    {
      type: 'code', title: 'Associative arrays', lang: 'bash', file: 'assoc.sh',
      code: `#!/bin/bash
declare -A quota                 # -A is required
quota[asha]=5G
quota[bilal]=2G
quota["chen li"]=10G

echo "asha: \${quota[asha]}"
for user in "\${!quota[@]}"; do   # keys (order not guaranteed)
    printf '%-8s %s\\n' "$user" "\${quota[$user]}"
done

# count log lines per level
declare -A count
while read -r _ _ level _; do
    ((count[$level]++))
done < app.log
for lvl in "\${!count[@]}"; do echo "$lvl \${count[$lvl]}"; done`,
      points: ['declare -A first, or keys become 0.', '\${!arr[@]} lists the keys.', 'Perfect for counting.'],
    },
    {
      type: 'table', title: 'String handling with parameter expansion',
      head: ['Expression', 'With f="report.final.pdf"', 'Meaning'],
      widths: [0.28, 0.32, 0.4],
      rows: [
        ['\${#f}', '16', 'Length'],
        ['\${f:0:6}', 'report', 'Substring: offset 0, length 6'],
        ['\${f%.*}', 'report.final', 'Remove shortest suffix matching .*'],
        ['\${f##*.}', 'pdf', 'Remove longest prefix matching *.'],
        ['\${f/final/v2}', 'report.v2.pdf', 'Replace first match (// for all)'],
        ['\${name:-guest}', 'guest if name unset or empty', 'Default value'],
        ['\${f^^}', 'REPORT.FINAL.PDF', 'Upper case (,, for lower)'],
      ],
      note: 'All of these run inside bash: no sed, cut or awk process needed.',
    },
    {
      type: 'code', title: 'Strings in practice', lang: 'bash', file: 'strings.sh',
      code: `#!/bin/bash
path=/var/log/nginx/access.log.2
echo "dir:  \${path%/*}"          # /var/log/nginx
echo "file: \${path##*/}"         # access.log.2
echo "ext:  \${path##*.}"         # 2

name=" Meera Iyer  "
trimmed=\${name#"\${name%%[![:space:]]*}"}       # trim left
trimmed=\${trimmed%"\${trimmed##*[![:space:]]}"} # trim right
user=\${trimmed,,}; user=\${user// /.}            # meera.iyer
echo "login: $user"

: "\${BACKUP_DIR:=/backups}"      # set a default if unset
echo "saving to $BACKUP_DIR"

if [[ \${#user} -gt 16 ]]; then
    echo "login too long" >&2
fi`,
      points: ['%/* and ##*/ replace dirname and basename.', ':= sets a default for later use.', 'Trimming looks odd but needs no tools.'],
    },
    {
      type: 'compare', title: 'Indexed or associative?', vs: true,
      cols: [
        { head: 'Indexed: declare -a', icon: 'LuListOrdered', tone: 'sky', items: ['Keys are 0, 1, 2 …', 'Keeps insertion order', 'Lists: directories, hosts, files', 'Works in bash 3 too'] },
        { head: 'Associative: declare -A', icon: 'LuKeyRound', tone: 'good', items: ['Keys are strings', 'No guaranteed order', 'Lookups and counts: user → quota', 'Needs bash 4 or later'] },
      ],
      verdict: 'Need order: indexed. Need lookup by name: associative.',
    },
    {
      type: 'code', title: 'Lab 12: backup script skeleton', lang: 'bash', file: 'backup.sh',
      code: `#!/bin/bash
source "$(dirname "$(readlink -f "$0")")/lib/common.sh"

DEST=\${BACKUP_DIR:-/backups}
SOURCES=(/etc /home/student/projects "/srv/shared docs")
check_sources() {
    local s ok=()
    for s in "\${SOURCES[@]}"; do
        [[ -d $s ]] && ok+=("$s") || warn "missing: $s"
    done
    SOURCES=("\${ok[@]}")
    (( \${#SOURCES[@]} > 0 )) || die "nothing to back up"
}
make_archive() {
    local out="$DEST/backup-$(date +%F_%H%M).tar.gz"
    mkdir -p "$DEST"
    tar -czf "$out" "\${SOURCES[@]}" 2>/dev/null && echo "$out"
}

require_root; check_sources
archive=$(make_archive) || die "tar failed"
log "wrote $archive ($(du -h "$archive" | cut -f1))"`,
      codeW: 8.4,
      points: ['An array lists the folders.', 'Functions keep each step testable.', 'Week 13 adds trap, logging and cron.'],
    },
    {
      type: 'mistakes', title: 'Array and string mistakes',
      items: [
        { bad: 'for d in \${dirs[@]} without quotes.', fix: '"/srv/my data" splits into two words. Write "\${dirs[@]}".' },
        { bad: 'quota[asha]=5G without declare -A.', fix: 'bash treats it as an indexed array and asha as 0. Declare it first.' },
        { bad: 'echo $arr to print an array.', fix: 'That prints only element 0. Use declare -p arr, or loop over "\${arr[@]}".' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'f=photo.jpeg. What is \${f%.*}.jpg?', options: ['photo.jpeg.jpg', 'photo.jpg', '.jpg', 'jpeg.jpg'], answer: 1, why: '%.* removes ".jpeg".' },
      { q: 'Given arr=(a "b c" d), what does echo \${#arr[@]} print?', options: ['3', '4', '5', '1'], answer: 0, why: '"b c" is one element.' },
    ] },
    {
      type: 'lab', title: 'Lab 12: backup script skeleton', ref: 'T23 · Lab 12', time: '1 hour',
      goal: 'Write backup.sh with functions and an array of source directories, using the shared library for logging and errors.',
      steps: [
        'Create lib/common.sh with log, warn, die, require_root.',
        'List source folders in an array, one with a space.',
        'Write check_sources and make_archive as functions.',
        'Run it; list the archive with tar -tzf to check.',
      ],
      deliver: 'backup.sh and lib/common.sh committed, with a run log and tar -tzf output; trainer sign-off.',
      visual: { kind: 'terminal', title: 'backup.sh', lines: ['$ sudo ./backup.sh', '10:02 [WARN] missing: /srv/old', '10:02 [INFO] wrote /backups/', '  backup-2027-04-14_1002.tar.gz', '  (4.1M)', '$ tar -tzf /backups/b*.gz | wc -l', '1873'] },
    },
  ],
  recap: [
    'Functions take $1 … and "$@", report success with a status, and hand back data by printing.',
    'Declare function variables local; source a shared library for common helpers.',
    'Idempotent, dry-run-first scripts are the standard for bulk user and file changes.',
    'Indexed arrays keep ordered lists; associative arrays map names to values. Quote "\${arr[@]}".',
    'Parameter expansion trims, slices, replaces and defaults strings without extra tools.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Write is_number() that returns 0 for digits only.', 'Print the last element and the count of an array.'] },
    { level: 'Core', items: ['Count HTTP status codes in an access log with an associative array.', 'Turn bulkusers.sh into functions in a sourced library.'] },
    { level: 'Stretch', items: ['A menu (select) that runs functions from your library.', 'Rename “IMG_0012.JPG” files to “2027-04-14_0012.jpg” using string expansion.'] },
  ],
  next: {
    cards: [
      { icon: 'LuBug', k: 'Next week', t: 'Debugging with bash -x, set -euo pipefail, trap, ShellCheck and cron; assessment 12; then disks and file systems.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Assessment 11 submitted; backup.sh skeleton committed for lab 12.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Your backup script fails halfway at 2 a.m. How would you know, and what is left behind?' },
    ],
  },
};
