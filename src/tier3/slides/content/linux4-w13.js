// Linux Administration, week 13: debugging and good practice, lab assessment 12, disks and file systems. Sessions 35–37.
module.exports = {
  weekTitle: 'Debugging scripts, disks and file systems',
  outcomes: [
    { icon: 'LuBug', t: 'Trace a script with bash -x and make it fail loudly with set -euo pipefail.' },
    { icon: 'LuShieldCheck', t: 'Clean up with trap, log to a file and the journal, and fix ShellCheck warnings.' },
    { icon: 'LuClock', t: 'Schedule a script with cron and check that it really ran.' },
    { icon: 'LuClipboardCheck', t: 'Pass lab assessment 12: a debugged, checked and scheduled backup script.' },
    { icon: 'LuHardDrive', t: 'Partition a new disk, create ext4 or xfs, and mount it permanently with a UUID.' },
  ],
  roadmap: [
    { icon: 'LuBraces', k: 'Week 12', t: 'Functions and arrays', s: 'Libraries, arrays, strings; assessment 11.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Debugging and disks', s: 'Strict mode, trap, cron; partitions, mkfs.' },
    { icon: 'LuLayers', k: 'Week 14', t: 'LVM and networking', s: 'df, du, LVM; assessment 13; ip, nmcli.' },
    { icon: 'LuFlaskConical', k: 'Labs 12–13', t: 'Backup and storage', s: 'Scheduled backup; a second disk.' },
  ],
  body: [
    // ---------------- Session 35 ----------------
    { type: 'divider', n: 35, icon: 'LuBug', topics: ['Tracing with bash -x', 'Strict mode: set -euo pipefail', 'trap for clean-up', 'Logging and ShellCheck', 'Scheduling with cron'] },
    {
      type: 'keyidea', icon: 'LuBug',
      statement: 'By default bash keeps going after a command fails, treats a misspelt variable as empty, and hides failures inside pipes. A script that runs at 2 a.m. with nobody watching must do the opposite: stop at the first error, say where it stopped, and clean up after itself.',
      sub: 'Answer to last week’s question: without strict mode and a log, a half-finished backup looks exactly like a good one.',
    },
    {
      type: 'diagram', title: 'bash -x shows every command before it runs',
      visual: { kind: 'terminal', title: 'bash -x backup.sh', lines: ['+ DEST=/backups', '+ SOURCES=(/etc /home/student)', '+ for s in "${SOURCES[@]}"', '+ [[ -d /etc ]]', '+ ok+=("$s")', '+ tar -czf /backups/b.tar.gz /etc', 'tar: /backups: Permission denied'] },
      side: { head: 'How to use it', items: ['bash -x script.sh traces the whole run.', 'set -x … set +x traces one part only.', 'Lines start with + after expansion.', 'PS4=\'+ ${LINENO}: \' adds line numbers.'] },
    },
    {
      type: 'table', title: 'Strict mode: what each option catches',
      head: ['Option', 'Without it', 'With it', 'Watch out'],
      widths: [0.17, 0.27, 0.27, 0.29],
      rows: [
        ['set -e', 'A failed cp is ignored; the script carries on', 'The script stops at the first failing command', 'Not triggered inside if, while or after || and &&'],
        ['set -u', '$DEST misspelt as $DSET expands to nothing', 'Unset variable is an error', 'Use ${1:-} for optional arguments'],
        ['set -o pipefail', 'false | sort succeeds (sort’s status)', 'The pipe fails if any part fails', 'grep finding nothing is a failure too'],
      ],
      note: 'Put set -euo pipefail on the second line of every new script. It turns silent mistakes into visible stops.',
    },
    {
      type: 'code', title: 'Strict mode in action', lang: 'bash', file: 'strict.sh',
      code: `#!/bin/bash
set -euo pipefail
PS4='+ \${LINENO}: '                  # line numbers in -x output

dest=/backups
echo "writing to \${dset}"           # -u: dset: unbound variable

cp /etc/hosts /nonexistent/         # -e: script stops here

grep student /etc/passwd | sort     # pipefail: fails if no match

# allowed failures must be explicit
rm -f /tmp/old.lock || true         # never stops the script
if ! id kiran &>/dev/null; then     # a test inside if is fine
    echo "kiran does not exist"
fi
count=$(grep -c ERROR app.log || true)   # 0 matches is not fatal`,
      codeW: 8.4,
      points: ['Each mistake now stops the run.', '|| true marks an allowed failure.', 'if tests never stop the script.'],
    },
    {
      type: 'code', title: 'trap: clean up on exit and report errors', lang: 'bash', file: 'trap.sh',
      code: `#!/bin/bash
set -euo pipefail

tmp=$(mktemp -d)                         # scratch folder
lock=/run/backup.lock

cleanup() {
    rm -rf "$tmp" "$lock"
}
on_error() {
    echo "FAILED at line $1 (status $2)" >&2
}

trap cleanup EXIT                        # always, even on error
trap 'on_error $LINENO $?' ERR           # when a command fails
trap 'echo "interrupted"; exit 130' INT TERM

[[ -e $lock ]] && { echo "already running" >&2; exit 1; }
touch "$lock"
tar -czf "$tmp/part.tar.gz" /etc
mv "$tmp/part.tar.gz" /backups/`,
      codeW: 8.4,
      points: ['EXIT runs on every exit.', 'ERR reports the failing line.', 'A lock file stops double runs.'],
    },
    {
      type: 'code', title: 'Logging to a file and the journal', lang: 'bash', file: 'lib/log.sh',
      code: `LOG_FILE=\${LOG_FILE:-/var/log/backup.log}

_log() {   # level message...
    local level=$1; shift
    local line
    line="$(date '+%F %T') [$level] $*"
    echo "$line" | tee -a "$LOG_FILE" >&2
    logger -t backup -p "user.\${level,,}" -- "$*"
}
log()  { _log INFO "$@"; }
warn() { _log WARNING "$@"; }
die()  { _log ERR "$@"; exit 1; }

# usage
log "started by $USER, pid $$"
warn "missing: /srv/old"
# later:  journalctl -t backup --since today`,
      points: ['Timestamp and level on every line.', 'tee writes the file and the screen.', 'logger sends a copy to the journal.'],
    },
    {
      type: 'table', title: 'ShellCheck warnings you will meet',
      head: ['Code', 'Example', 'Fix'],
      widths: [0.12, 0.38, 0.5],
      rows: [
        ['SC2086', 'cp $file $dest', 'Quote it: cp "$file" "$dest". Spaces break words'],
        ['SC2164', 'cd /backups', 'cd /backups || exit 1. Otherwise later rm runs in the wrong folder'],
        ['SC2045', 'for f in $(ls *.log)', 'Use a glob: for f in *.log'],
        ['SC2155', 'local out=$(make_archive)', 'Split: local out; out=$(make_archive). Keeps the exit status'],
      ],
      note: 'Run shellcheck script.sh before every commit. Each code has a wiki page explaining why it matters.',
    },
    {
      type: 'diagram', title: 'ShellCheck finds bugs before they run',
      visual: { kind: 'terminal', title: 'shellcheck backup.sh', lines: ['In backup.sh line 14:', 'cd $DEST', '^-- SC2164: Use cd ... || exit', '   ^-- SC2086: Double quote', '', 'In backup.sh line 22:', 'for f in $(ls $DEST/*.gz)'] },
      side: { head: 'Workflow', items: ['sudo apt install shellcheck.', 'Fix every warning, or explain it.', 'Disable one line: # shellcheck disable=SC2086.', 'Editors show the same hints as you type.'] },
    },
    {
      type: 'table', title: 'cron: five time fields, then the command',
      head: ['Line', 'Runs', 'Note'],
      widths: [0.4, 0.3, 0.3],
      rows: [
        ['30 2 * * * /opt/backup.sh', 'Every day at 02:30', 'min hour day month weekday'],
        ['0 */6 * * * /opt/check.sh', 'Every 6 hours, on the hour', '*/6 = every sixth value'],
        ['15 9 * * 1-5 /opt/report.sh', 'Weekdays at 09:15', '1 = Monday, 0 or 7 = Sunday'],
        ['0 3 1 * * /opt/monthly.sh', '1st of the month, 03:00', 'Day-of-month field = 1'],
        ['@reboot /opt/mount-check.sh', 'Once at every boot', 'Shortcuts: @daily, @weekly'],
      ],
      note: 'crontab -e edits your table; sudo crontab -e edits root’s. crontab -l lists it.',
    },
    {
      type: 'code', title: 'Scheduling the backup with cron', lang: 'bash', file: 'crontab (root)',
      code: `# cron runs with a tiny PATH and no terminal: be explicit
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
MAILTO=""

# m  h  dom mon dow  command
30   2  *   *   *    /opt/backup/backup.sh >> /var/log/bk.cron 2>&1

# check that it ran
#   grep CRON /var/log/syslog | tail          (Ubuntu)
#   journalctl -u cron --since "today 02:00"
#   tail /var/log/backup.log

# test the exact cron environment once, by hand
#   sudo env -i PATH=/usr/bin:/bin /opt/backup/backup.sh`,
      codeW: 8.4,
      points: ['Use full paths everywhere.', 'Redirect output, or it is lost.', 'Test with the same minimal environment.'],
    },
    {
      type: 'code', title: 'Lab 12: backup.sh with archives, trap and a log', lang: 'bash', file: 'backup.sh',
      code: `#!/bin/bash
set -euo pipefail
source "$(dirname "$(readlink -f "$0")")/lib/common.sh"  # log, die
DEST=\${BACKUP_DIR:-/backups}; KEEP=\${KEEP:-7}
SOURCES=(/etc /home/student/projects "/srv/shared docs")
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
trap 'die "failed at line $LINENO"' ERR

make_archive() {
    local name
    name="backup-$(date +%F_%H%M).tar.gz"        # date-stamped
    tar -czf "$tmp/$name" "\${SOURCES[@]}"
    mv "$tmp/$name" "$DEST/$name"                # all or nothing
    echo "$DEST/$name"
}
prune() {          # keep the newest $KEEP archives
    ls -1t "$DEST"/backup-*.tar.gz | tail -n +"$((KEEP + 1))" |
        xargs -r rm --
}
require_root; mkdir -p "$DEST"
archive=$(make_archive); prune
log "wrote $archive ($(du -h "$archive" | cut -f1)), kept $KEEP"`,
      codeW: 8.4,
      points: ['Build in tmp, then move.', 'prune keeps the newest seven.', 'Every run ends with a log line.'],
    },
    {
      type: 'mistakes', title: 'Debugging and cron mistakes',
      items: [
        { bad: 'Script works by hand but does nothing in cron.', fix: 'cron has a short PATH and no $HOME tricks. Use full paths and log output.' },
        { bad: 'set -e and then cmd; if [ $? -ne 0 ]…', fix: 'The script stops before the check. Write if ! cmd; then … instead.' },
        { bad: 'Writing the archive straight into /backups.', fix: 'A crash leaves a broken file that looks valid. Build in a temp folder, then mv.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which option makes false | sort fail?', options: ['set -e', 'set -u', 'set -o pipefail', 'set -x'], answer: 2, why: 'pipefail uses the first failing status in the pipe.' },
      { q: 'What does 0 */6 * * * mean in cron?', options: ['Every 6 minutes', 'Every 6 hours on the hour', 'At 06:00 daily', 'On the 6th of the month'], answer: 1, why: 'Minute 0, every sixth hour.' },
    ] },

    // ---------------- Session 36 ----------------
    { type: 'divider', n: 36, icon: 'LuClipboardCheck', topics: ['Lab assessment 12', 'What to submit', 'Debugging under time pressure', 'Marking and evidence'] },
    {
      type: 'cards', title: 'Lab assessment 12: four tasks',
      cards: [
        { icon: 'LuArchive', head: 'Finish backup.sh', text: 'Functions, an array of sources, date-stamped archives, pruning and a log file.' },
        { icon: 'LuBug', head: 'Debug it', text: 'Run with bash -x, find the planted bug in the given copy, explain the fix.' },
        { icon: 'LuShieldCheck', head: 'ShellCheck', text: 'Zero warnings, or a one-line reason for each one you keep.' },
        { icon: 'LuClock', head: 'Schedule it', text: 'Root crontab at 02:30; prove a test run at a time you choose.' },
      ],
    },
    {
      type: 'diagram', title: 'What a good run looks like',
      visual: { kind: 'boxes', nodes: [
        { id: 'cron', x: 0, y: 0, w: 22, h: 20, t: 'cron', s: '30 2 * * *', tone: 'acc' },
        { id: 'chk', x: 26, y: 0, w: 22, h: 20, t: 'check_sources', s: 'skip missing' },
        { id: 'tar', x: 52, y: 0, w: 22, h: 20, t: 'make_archive', s: 'tmp, then mv' },
        { id: 'prune', x: 78, y: 0, w: 22, h: 20, t: 'prune', s: 'keep 7' },
        { id: 'log', x: 78, y: 70, w: 22, h: 22, t: 'log', s: 'file + journal', tone: 'good' },
        { id: 'trap', x: 26, y: 70, w: 30, h: 22, t: 'trap ERR / EXIT', s: 'report line, remove tmp', tone: 'warn' },
      ], edges: [
        { a: 'cron', b: 'chk' }, { a: 'chk', b: 'tar' }, { a: 'tar', b: 'prune' }, { a: 'prune', b: 'log' },
        { a: 'tar', b: 'trap', t: 'on failure', dash: true },
        { a: 'trap', b: 'log', dash: true },
      ] },
      side: { head: 'Every path ends in the log', items: ['Success: one INFO line with size.', 'Failure: an ERR line with the line number.', 'tmp is removed either way.', 'The next run is never blocked.'] },
    },
    {
      type: 'code', title: 'Evidence to collect for the marker', lang: 'bash', file: 'evidence.sh',
      code: `# 1. a traced run, saved
sudo bash -x ./backup.sh 2> trace.txt

# 2. the archive really contains the files
tar -tzf /backups/backup-*.tar.gz | head
tar -tzf "$(ls -1t /backups/backup-*.tar.gz | head -1)" | wc -l

# 3. pruning: run 9 times, expect 7 archives
for i in {1..9}; do sudo ./backup.sh; sleep 61; done
ls -1 /backups/backup-*.tar.gz | wc -l        # 7

# 4. clean ShellCheck
shellcheck backup.sh lib/*.sh && echo "clean"

# 5. cron entry and proof it ran
sudo crontab -l | grep backup
journalctl -t backup --since today | tail -3`,
      points: ['Show it works, not only that it exists.', 'sleep 61 gives each archive a new minute.', 'The journal proves cron ran it.'],
    },
    {
      type: 'table', title: 'How assessment 12 is marked',
      head: ['Part', 'Marks', 'Full marks when…'],
      widths: [0.26, 0.12, 0.62],
      rows: [
        ['backup.sh works', '8', 'Archives every source, prunes to KEEP, logs size; skips a missing folder'],
        ['Robustness', '4', 'set -euo pipefail, trap clean-up, no half-written archives'],
        ['Debugging task', '3', 'Bug found with bash -x; fix and reason written in the log'],
        ['ShellCheck', '2', 'No warnings, or each kept warning justified'],
        ['cron', '3', 'Correct entry, full paths, output redirected, proof of a run'],
      ],
      note: 'Total 20. Commands: function, local, declare -a, trap, set -e, bash -x, tar, crontab.',
    },
    {
      type: 'steps', title: 'Working method under time pressure',
      steps: [
        { icon: 'LuCamera', head: 'Snapshot', text: 'Snapshot the VM. A wrong rm in prune then costs one click.' },
        { icon: 'LuBug', head: 'Trace first', text: 'For the planted bug, run bash -x before reading the code line by line.' },
        { icon: 'LuTestTube', head: 'Small tests', text: 'Use KEEP=2 and a tiny source folder so each run takes seconds.' },
        { icon: 'LuFileCheck', head: 'Submit', text: 'Scripts, trace.txt, crontab -l and journal lines; trainer sign-off.' },
      ],
    },
    {
      type: 'diagram', title: 'A typical planted bug',
      visual: { kind: 'terminal', title: 'bash -x backup-buggy.sh', lines: ['+ KEEP=7', '+ ls -1t /backups/backup-*.tar.gz', '+ tail -n +7', '+ xargs -r rm --', '$ ls /backups | wc -l', '6'] },
      side: { head: 'Find and fix', items: ['Seven archives were wanted; six remain.', 'tail -n +7 starts at the 7th line.', 'The fix: tail -n +$((KEEP + 1)).', 'Write the reason in your log.'] },
    },
    {
      type: 'mistakes', title: 'Where marks are lost in assessment 12',
      items: [
        { bad: 'prune uses rm on an unquoted, maybe empty, glob.', fix: 'Use xargs -r and quote paths. Test with an empty /backups first.' },
        { bad: 'crontab line uses ./backup.sh.', fix: 'cron starts in $HOME. Use /opt/backup/backup.sh, the full path.' },
        { bad: 'No proof that cron ran.', fix: 'Set a test time two minutes ahead, then show the journal or log line.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'With KEEP=7, which tail keeps the newest seven of ls -1t?', options: ['tail -n 7', 'tail -n +7', 'tail -n +8', 'head -n 7'], answer: 2, why: 'Lines 8 onwards are the old ones to delete.' },
      { q: 'Why build the archive in a temp folder first?', options: ['It is faster', 'A failed run never leaves a broken archive in /backups', 'tar needs it', 'cron requires it'], answer: 1, why: 'mv within one file system is atomic.' },
    ] },

    // ---------------- Session 37 ----------------
    { type: 'divider', n: 37, icon: 'LuHardDrive', topics: ['Block devices and lsblk', 'MBR and GPT', 'Partitioning with fdisk', 'ext4 and xfs', 'Mounting, /etc/fstab and swap'] },
    {
      type: 'keyidea', icon: 'LuHardDrive',
      statement: 'A new disk is just a row of blocks. To store files on it you partition it (cut it into regions), make a file system on a partition (mkfs), and mount that file system on a folder. Linux joins every mounted file system into one tree under /.',
      sub: 'Disk → partition → file system → mount point. Each step has one main command: fdisk, mkfs, mount.',
    },
    {
      type: 'diagram', title: 'lsblk: what disks does this machine have?',
      visual: { kind: 'terminal', title: 'lsblk -f', lines: ['NAME   FSTYPE MOUNTPOINTS', 'sda', '├─sda1 vfat   /boot/efi', '├─sda2 ext4   /', '└─sda3 swap   [SWAP]', 'sdb', 'sr0'] },
      side: { head: 'Reading it', items: ['sda is the system disk, three partitions.', 'sdb is the new disk: no partitions yet.', 'lsblk -f adds file system type and UUID.', 'NVMe disks show as nvme0n1, nvme0n1p1.'] },
    },
    {
      type: 'compare', title: 'MBR or GPT partition table?', vs: true,
      cols: [
        { head: 'MBR (msdos)', icon: 'LuArchive', tone: 'warn', items: ['From 1983, BIOS boot', 'Disks up to 2 TiB', '4 primary partitions (or extended)', 'One copy of the table'] },
        { head: 'GPT', icon: 'LuTable', tone: 'good', items: ['Part of UEFI', 'Disks far beyond 2 TiB', '128 partitions by default', 'Backup table at the end of the disk'] },
      ],
      verdict: 'Use GPT for every new disk unless an old BIOS-only system needs MBR.',
    },
    {
      type: 'steps', title: 'Lab 13: add a second disk to the VM',
      steps: [
        { icon: 'LuCamera', head: 'Snapshot', text: 'Take a VM snapshot first. Storage mistakes can stop the VM from booting.' },
        { icon: 'LuCirclePlus', head: 'Add disk', text: 'Power off; in VirtualBox Storage add a new 5 GB VDI to the SATA controller.' },
        { icon: 'LuSearch', head: 'Find it', text: 'Boot and run lsblk. The new, empty disk appears as sdb.' },
        { icon: 'LuTriangleAlert', head: 'Double-check', text: 'Every command from now on names /dev/sdb. Never touch sda.' },
      ],
    },
    {
      type: 'code', title: 'Partitioning /dev/sdb with fdisk', lang: 'bash', file: 'fdisk session',
      code: `sudo fdisk /dev/sdb          # nothing is written until w

g          # new empty GPT partition table
n          # new partition 1
<Enter>    #   number 1
<Enter>    #   first sector: default
+2G        #   size 2 GiB
n          # new partition 2 (we will use it for LVM next week)
<Enter>
<Enter>
<Enter>    #   rest of the disk
p          # print the table and check it
w          # write and quit

lsblk /dev/sdb               # sdb1 2G, sdb2 3G
sudo partprobe /dev/sdb      # kernel re-reads the table`,
      codeW: 8.4,
      points: ['g creates a GPT table.', 'p before w: check, then write.', 'q quits without saving.'],
    },
    {
      type: 'table', title: 'ext4 or xfs?',
      head: ['', 'ext4', 'xfs'],
      widths: [0.28, 0.36, 0.36],
      rows: [
        ['Default on', 'Ubuntu, Debian', 'RHEL, Rocky, Alma'],
        ['Grow while mounted', 'Yes (resize2fs)', 'Yes (xfs_growfs)'],
        ['Shrink', 'Yes, unmounted only', 'No'],
        ['Strong at', 'General use, small volumes', 'Large files, many parallel writes'],
        ['Check and repair', 'fsck.ext4 (e2fsck)', 'xfs_repair'],
      ],
      note: 'Both are journaling file systems: after a crash they replay the journal instead of scanning the whole disk.',
    },
    {
      type: 'code', title: 'Make a file system and mount it', lang: 'bash', file: 'storage.sh',
      code: `sudo mkfs.ext4 -L data /dev/sdb1     # label "data"
sudo mkdir -p /data
sudo mount /dev/sdb1 /data
df -h /data                          # 2.0G, mounted on /data

sudo blkid /dev/sdb1
# /dev/sdb1: LABEL="data" UUID="3f6c1e2a-..." TYPE="ext4"

# make it permanent: one line in /etc/fstab, by UUID
echo 'UUID=3f6c1e2a-...  /data  ext4  defaults  0  2' |
    sudo tee -a /etc/fstab

sudo umount /data
sudo mount -a                        # test fstab now, not at boot
findmnt /data                        # mounted again: fstab is good
sudo systemctl daemon-reload         # let systemd see the change`,
      codeW: 8.4,
      points: ['Label and UUID survive disk renames.', 'mount -a tests fstab before a reboot.', 'findmnt shows what is mounted where.'],
    },
    {
      type: 'table', title: 'The six fields of an /etc/fstab line',
      head: ['Field', 'Example', 'Meaning'],
      widths: [0.2, 0.3, 0.5],
      rows: [
        ['Device', 'UUID=3f6c…', 'Use UUID or LABEL, not /dev/sdb1: names can change'],
        ['Mount point', '/data', 'An existing, empty folder'],
        ['Type', 'ext4', 'ext4, xfs, swap, vfat, nfs …'],
        ['Options', 'defaults,nofail', 'nofail: boot even if this disk is missing'],
        ['Dump', '0', 'Legacy backup flag: leave 0'],
        ['Pass', '2', 'fsck order at boot: 1 for /, 2 for others, 0 to skip'],
      ],
      note: 'A typo in fstab can drop the VM into emergency mode. Always run sudo mount -a before rebooting.',
    },
    {
      type: 'code', title: 'Adding swap space', lang: 'bash', file: 'swap.sh',
      code: `free -h                                  # current memory and swap
swapon --show

# option 1: a spare partition (not used in this lab)
sudo mkswap /dev/sdc1
sudo swapon /dev/sdc1

# option 2: a swap file (no repartitioning)
sudo fallocate -l 1G /swapfile
sudo chmod 600 /swapfile                 # only root may read it
sudo mkswap /swapfile
sudo swapon /swapfile

# permanent
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
swapon --show                            # both listed`,
      codeW: 8.4,
      points: ['Swap is overflow for RAM, not a replacement.', 'A swap file needs mode 600.', 'Add it to fstab to keep it after reboot.'],
    },
    {
      type: 'lab', title: 'Lab 13 (part 1): a second disk', ref: 'T25 · Lab 13', time: '1 hour',
      goal: 'Add a virtual disk, give it a GPT table with two partitions, format the first as ext4 and mount it on /data.',
      steps: [
        'Snapshot the VM; add a 5 GB disk; find it with lsblk.',
        'fdisk: GPT, sdb1 = 2 GiB, sdb2 = the rest.',
        'mkfs.ext4 -L data /dev/sdb1; mount on /data.',
        'Save lsblk -f and df -h output in your log.',
      ],
      deliver: 'Command log with lsblk -f, blkid and df -h output. fstab and LVM come next week; trainer sign-off.',
      visual: { kind: 'terminal', title: 'lsblk -f /dev/sdb', lines: ['NAME   FSTYPE LABEL MOUNTPOINTS', 'sdb', '├─sdb1 ext4   data  /data', '└─sdb2'] },
    },
    {
      type: 'mistakes', title: 'Storage mistakes',
      items: [
        { bad: 'Running mkfs on /dev/sda1 instead of /dev/sdb1.', fix: 'That erases the system. Check lsblk before every mkfs, and snapshot first.' },
        { bad: 'Writing /dev/sdb1 in /etc/fstab.', fix: 'Device names can change between boots. Use UUID= or LABEL=.' },
        { bad: 'Rebooting straight after editing fstab.', fix: 'Run sudo mount -a and findmnt first. Fix errors while you still have a shell.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which command creates an ext4 file system?', options: ['fdisk', 'mkfs.ext4', 'mount', 'blkid'], answer: 1, why: 'fdisk partitions; mkfs formats; mount attaches.' },
      { q: 'Why use UUID= in /etc/fstab?', options: ['It is shorter', 'It stays the same if disk names change', 'It is faster', 'It is required for ext4'], answer: 1, why: 'sdb can become sdc when disks are added.' },
    ] },
  ],
  recap: [
    'bash -x traces a script; set -euo pipefail stops it at the first real error.',
    'trap EXIT cleans up on every exit; trap ERR reports the failing line; log to a file and the journal.',
    'ShellCheck catches quoting, cd and ls bugs; cron needs full paths and redirected output.',
    'A disk is partitioned (fdisk, GPT), formatted (mkfs.ext4 or xfs) and mounted on a folder.',
    'Make mounts permanent in /etc/fstab by UUID, and test with mount -a before rebooting.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Add set -euo pipefail to an old script; fix whatever breaks.', 'Write cron lines for 23:45 daily and every Monday at 08:00.'] },
    { level: 'Core', items: ['Run ShellCheck on all your week 10–12 scripts and fix every warning.', 'Create a 512 MB swap file and make it permanent.'] },
    { level: 'Stretch', items: ['Make backup.sh send a journal warning when free space in /backups is below 20%.', 'Format sdb1 as xfs instead and compare df -h and mkfs output.'] },
  ],
  next: {
    cards: [
      { icon: 'LuLayers', k: 'Next week', t: 'df, du and LVM; lab assessment 13 on storage; then network configuration and troubleshooting.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Assessment 12 submitted; second disk partitioned and mounted on /data.' },
      { icon: 'LuBookOpen', k: 'Before class', t: '/data is full and you cannot buy a bigger disk today. What would you want to be able to do?' },
    ],
  },
};
