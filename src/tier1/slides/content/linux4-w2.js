// Tier 1 · Linux Administration (RHEL), week 2: Files and archives. Lectures 4–6.
module.exports = {
  weekTitle: 'Files and archives',
  outcomes: [
    { icon: 'LuFolderTree', t: 'Explain what lives in /etc, /var, /home, /usr and /tmp, and move around with absolute and relative paths.' },
    { icon: 'LuCopy', t: 'Create, copy, move and remove files and folders safely, using globs to work on many at once.' },
    { icon: 'LuLink', t: 'Tell hard links from symbolic links, and repair a broken symlink.' },
    { icon: 'LuArchive', t: 'Pack and unpack tar archives compressed with gzip, bzip2 and xz.' },
    { icon: 'LuFilePen', t: 'Edit a configuration file in vim: open, insert, save and quit with confidence.' },
  ],
  roadmap: [
    { icon: 'LuTerminal', k: 'Week 1', t: 'Lab set-up and the shell', s: 'VMs, SSH, snapshots, man pages.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Files and archives', s: 'Hierarchy, file operations, links, tar, vim.' },
    { icon: 'LuUsers', k: 'Week 3', t: 'Users and permissions', s: 'Accounts, groups, chmod, chown, sudo.' },
    { icon: 'LuServer', k: 'Weeks 4–16', t: 'Towards RHCSA', s: 'Processes, storage, networking, SELinux, mock exams.' },
  ],
  body: [
    // ---------------- Lecture 4 ----------------
    { type: 'divider', n: 4, icon: 'LuFolderTree', topics: ['One tree, starting at /', 'What each top folder holds', 'Absolute and relative paths', 'Moving around with cd and ls'] },
    {
      type: 'concept', title: 'Everything hangs from one root',
      lead: 'Linux has no C: or D: drives. Every disk, USB stick and network share appears somewhere under /.',
      bullets: [
        'The **Filesystem Hierarchy Standard** says what goes where.',
        'Every RHEL, Rocky and Ubuntu machine follows it, so skills carry over.',
        'Admins live in **/etc** (settings) and **/var** (logs and data).',
        'Your own files go in **/home/<you>**, shortened to ~.',
      ],
      visual: { kind: 'boxes', nodes: [
        { id: 'r', x: 36, y: 0, w: 28, h: 18, t: '/', s: 'root', tone: 'acc' },
        { id: 'e', x: 0, y: 40, w: 28, h: 18, t: '/etc', s: 'settings' },
        { id: 'h', x: 36, y: 40, w: 28, h: 18, t: '/home', s: 'users', tone: 'soft' },
        { id: 'v', x: 72, y: 40, w: 28, h: 18, t: '/var', s: 'logs, data' },
        { id: 'e1', x: 0, y: 80, w: 28, h: 18, t: 'ssh/', s: 'sshd_config' },
        { id: 'h1', x: 36, y: 80, w: 28, h: 18, t: 'asha/', s: '~ for Asha', tone: 'soft' },
        { id: 'v1', x: 72, y: 80, w: 28, h: 18, t: 'log/', s: 'messages, secure' },
      ], edges: [{ a: 'r', b: 'e' }, { a: 'r', b: 'h' }, { a: 'r', b: 'v' }, { a: 'e', b: 'e1' }, { a: 'h', b: 'h1' }, { a: 'v', b: 'v1' }] },
    },
    {
      type: 'table', title: 'The folders you will visit every week',
      head: ['Folder', 'What lives there', 'Example'],
      widths: [0.16, 0.46, 0.38],
      firstBold: true,
      rows: [
        ['/etc', 'System-wide configuration, as text files', '/etc/hosts, /etc/ssh/sshd_config'],
        ['/var', 'Data that changes: logs, mail, websites, caches', '/var/log/messages, /var/www'],
        ['/home', 'One folder per user', '/home/asha'],
        ['/usr', 'Installed programs and their libraries', '/usr/bin/ls, /usr/share/doc'],
        ['/tmp', 'Scratch space, cleaned up automatically', 'Temporary downloads'],
        ['/root', 'Home folder of the root user', 'Not the same as /'],
      ],
      note: 'Also worth knowing: /boot (kernel), /dev (devices), /proc (live kernel and process info), /opt (add-on software).',
    },
    {
      type: 'cards', title: 'Where would an admin look first?',
      lead: 'Most RHEL troubleshooting starts in one of these four places.',
      cards: [
        { icon: 'LuSettings', head: 'A service is misconfigured', text: 'Its file in /etc, e.g. /etc/ssh/sshd_config.' },
        { icon: 'LuScrollText', head: 'Something failed overnight', text: 'Logs in /var/log, or journalctl.', tone: 'sky' },
        { icon: 'LuHardDrive', head: 'The disk is full', text: 'Usually /var (logs) or /home (user files).', tone: 'warn' },
        { icon: 'LuPackage', head: 'Where is a program?', text: 'which or command -v; most live in /usr/bin.', tone: 'good' },
      ],
    },
    {
      type: 'compare', title: 'Absolute and relative paths', vs: true,
      cols: [
        { head: 'Absolute', icon: 'LuMapPin', tone: 'acc', items: ['Starts with /', '/etc/ssh/sshd_config', 'Means the same from anywhere', 'Use in scripts and cron jobs'] },
        { head: 'Relative', icon: 'LuNavigation', tone: 'good', items: ['Starts from where you are', 'ssh/sshd_config when in /etc', '. is here, .. is one level up', 'Quicker to type by hand'] },
      ],
      verdict: 'If a command behaves differently in another folder, you probably used a relative path.',
    },
    {
      type: 'code', title: 'Finding your way around', lang: 'bash', file: 'navigate.sh',
      code: `pwd                  # where am I?  /home/asha
cd /etc              # absolute
cd ssh               # relative: now /etc/ssh
cd ..                # up one: /etc
cd -                 # back to the previous folder
cd                   # home, same as cd ~

ls                   # list names
ls -l                # long: permissions, owner, size, date
ls -la               # include hidden dot-files
ls -lh /var/log      # human-readable sizes
ls -ltr              # oldest first, newest at the bottom`,
      points: ['cd with no argument always takes you home.', 'Files starting with . are hidden; -a shows them.', '-h prints 4.0K, 12M instead of raw bytes.', 'Tab completes names: press it twice to see choices.'],
    },
    {
      type: 'diagram', title: 'Reading ls -l, column by column',
      visual: { kind: 'boxes', nodes: [
        { id: 'l', x: 0, y: 0, w: 100, h: 22, t: '-rw-r--r--. 1 root root 158 Jan 25 09:14 hosts', tone: 'dark' },
        { id: 'a', x: 0, y: 48, w: 18, h: 40, t: 'type + mode', s: '- file, d dir, l link' },
        { id: 'b', x: 21, y: 48, w: 16, h: 40, t: 'links', s: 'hard-link count', tone: 'soft' },
        { id: 'c', x: 40, y: 48, w: 18, h: 40, t: 'owner, group', s: 'week 3' },
        { id: 'd', x: 61, y: 48, w: 16, h: 40, t: 'size', s: 'bytes', tone: 'soft' },
        { id: 'e', x: 80, y: 48, w: 20, h: 40, t: 'modified, name', s: 'last change' },
      ], edges: [{ a: 'l', b: 'a' }, { a: 'l', b: 'b' }, { a: 'l', b: 'c' }, { a: 'l', b: 'd' }, { a: 'l', b: 'e' }] },
      side: { head: 'Notice', items: ['The first letter is the file type.', 'The trailing dot means an SELinux label (week 12).', 'Permissions come in week 3.'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'You are in /var/log. Which path reaches /etc/hosts?', options: ['etc/hosts', '../etc/hosts', '../../etc/hosts', './etc/hosts'], answer: 2, why: 'Up to /var, up to /, then down into etc.' },
        { q: 'Where would you look for the SSH server’s settings?', options: ['/var', '/usr/bin', '/etc', '/home'], answer: 2, why: 'System configuration lives in /etc: /etc/ssh/sshd_config.' },
      ],
    },
    // ---------------- Lecture 5 ----------------
    { type: 'divider', n: 5, icon: 'LuCopy', topics: ['Creating files and folders', 'Copying, moving, renaming', 'Removing safely', 'Globs, hard links and symlinks'] },
    {
      type: 'code', title: 'Create, copy, move and remove', lang: 'bash', file: 'fileops.sh',
      code: `mkdir lab                    # one folder
mkdir -p lab/week2/{logs,conf}   # nested, with brace expansion
touch lab/notes.txt          # empty file, or update its time

cp /etc/hosts lab/           # copy a file into a folder
cp -r lab lab-backup         # copy a folder: needs -r
cp -p a.conf a.conf.bak      # keep owner, mode and times

mv notes.txt todo.txt        # rename
mv todo.txt lab/week2/       # move

rm lab/week2/todo.txt        # delete a file: no recycle bin
rm -ri lab-backup            # folder, asking before each file
rmdir lab/week2/logs         # only removes empty folders`,
      points: ['mkdir -p creates every missing parent and never errors.', 'cp needs -r for folders; -p keeps metadata.', 'mv renames when the target is a new name.', 'rm is permanent: use -i while you are learning.'],
    },
    {
      type: 'mistakes', title: 'File-operation mistakes that cost marks (and jobs)',
      items: [
        { bad: 'rm -rf $DIR/ when DIR is empty.', fix: 'It becomes rm -rf /. Check variables and quote them, or use rm -ri.' },
        { bad: 'Editing a config file with no copy.', fix: 'cp -p file file.bak first; restore if the service fails.' },
        { bad: 'cp folder target without -r.', fix: 'cp -r, or the folder is skipped with a warning.' },
        { bad: 'mv onto an existing file by accident.', fix: 'mv -i asks before overwriting.' },
      ],
    },
    {
      type: 'table', title: 'Globs: let the shell pick the files',
      head: ['Pattern', 'Matches', 'Example'],
      widths: [0.18, 0.44, 0.38],
      rows: [
        ['`*`', 'Any run of characters, even none', '`ls *.conf`'],
        ['`?`', 'Exactly one character', '`ls log?.txt` → log1.txt, logA.txt'],
        ['`[abc]`', 'One of the listed characters', '`ls file[12].txt`'],
        ['`[0-9]`', 'One character in a range', '`rm backup-2027-01-[0-9]*`'],
        ['`{a,b}`', 'Brace expansion: makes each word', '`mkdir {dev,test,prod}`'],
      ],
      note: 'The shell expands globs before the command runs. Test with ls or echo before using rm.',
    },
    {
      type: 'keyidea', icon: 'LuShieldAlert', title: 'Key idea',
      statement: 'Linux has no recycle bin. Look before you delete: run ls with the same pattern first.',
      sub: 'ls /var/tmp/*.log shows exactly what rm /var/tmp/*.log would remove.',
    },
    {
      type: 'diagram', title: 'Hard links and symbolic links',
      visual: { kind: 'boxes', nodes: [
        { id: 'h1', x: 0, y: 0, w: 28, h: 22, t: 'report.txt', s: 'name' },
        { id: 'h2', x: 0, y: 39, w: 28, h: 22, t: 'copy.txt', s: 'hard link', tone: 'soft' },
        { id: 'in', x: 40, y: 18, w: 24, h: 26, t: 'inode 4721', s: 'the data', tone: 'acc' },
        { id: 's', x: 0, y: 78, w: 28, h: 22, t: 'short.txt', s: 'symlink' },
        { id: 'p', x: 74, y: 78, w: 26, h: 22, t: 'path text', s: '“report.txt”', tone: 'warn' },
      ], edges: [{ a: 'h1', b: 'in' }, { a: 'h2', b: 'in' }, { a: 's', b: 'p', t: 'stores', labelBelow: true }] },
      side: { head: 'The difference', items: ['A hard link is a second name for the same data.', 'A symlink is a pointer that stores a path.', 'Delete report.txt: copy.txt still works; short.txt breaks.', 'Symlinks can cross disks and point to folders.'] },
    },
    {
      type: 'code', title: 'Making, inspecting and repairing links', lang: 'bash', file: 'links.sh',
      code: `ln report.txt copy.txt           # hard link
ln -s report.txt short.txt       # symbolic link
ls -li                           # -i shows inode numbers
# 4721 -rw-r--r--. 2 asha ... copy.txt
# 4721 -rw-r--r--. 2 asha ... report.txt
# 4790 lrwxrwxrwx. 1 asha ... short.txt -> report.txt

rm report.txt
cat short.txt          # No such file or directory
ls -l short.txt        # still points to report.txt

ln -sf copy.txt short.txt        # repair: -f replaces it
readlink -f short.txt            # show the final target`,
      points: ['Same inode number = same file under two names.', 'The link count (2) drops as names are removed.', 'A broken symlink still exists; its target does not.', 'ln -sf overwrites the old link in one step.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'Which glob matches app1.log and app2.log but not app10.log?', options: ['app*.log', 'app?.log', 'app[10].log', 'app{1,10}.log'], answer: 1, why: '? matches exactly one character.' },
        { q: 'You delete the original file. Which link still shows the data?', options: ['The symlink', 'The hard link', 'Both', 'Neither'], answer: 1, why: 'The hard link points to the same inode; the symlink only stored a name.' },
      ],
    },
    // ---------------- Lecture 6 ----------------
    { type: 'divider', n: 6, icon: 'LuArchive', topics: ['tar: pack and unpack', 'gzip, bzip2 and xz', 'vim: modes and survival keys', 'Command quiz'] },
    {
      type: 'code', title: 'tar: create, list and extract', lang: 'bash', file: 'tar.sh',
      code: `# c = create, t = list, x = extract, f = file name
tar -cvf etc.tar /etc/ssh         # pack, no compression
tar -czf etc.tar.gz /etc/ssh      # z = gzip
tar -cjf etc.tar.bz2 /etc/ssh     # j = bzip2
tar -cJf etc.tar.xz /etc/ssh      # J = xz

tar -tf etc.tar.gz                # list contents first
tar -xzf etc.tar.gz -C /tmp/restore   # extract elsewhere
tar -xf etc.tar.xz                # modern tar detects it`,
      points: ['Remember c, t, x, and always f before the file name.', 'List with -t before extracting a file you did not make.', '-C chooses where to extract.', 'Run as root to keep owners when backing up /etc.'],
    },
    {
      type: 'diagram', title: 'gzip, bzip2 or xz?',
      visual: { kind: 'chart', type: 'bar', title: 'Relative size of a 100 MB log folder (illustrative)', data: [{ name: 'size MB', labels: ['tar only', 'gzip', 'bzip2', 'xz'], values: [100, 18, 14, 11] }], yTitle: 'MB' },
      side: { head: 'Trade-off', items: ['gzip: fast, good enough; the default.', 'bzip2: smaller, slower.', 'xz: smallest, slowest to pack.', 'Text compresses well; photos and videos barely shrink.'] },
    },
    {
      type: 'diagram', title: 'vim has modes: that is why it feels strange',
      visual: { kind: 'boxes', nodes: [
        { id: 'n', x: 34, y: 0, w: 32, h: 28, t: 'Normal', s: 'move, delete, copy', tone: 'acc' },
        { id: 'i', x: 0, y: 66, w: 30, h: 28, t: 'Insert', s: 'type text', tone: 'good' },
        { id: 'c', x: 70, y: 66, w: 30, h: 28, t: 'Command', s: ':w  :q  :wq  :q!', tone: 'warn' },
      ], edges: [{ a: 'n', b: 'i', t: 'i / a / o' }, { a: 'n', b: 'c', t: ':' }] },
      side: { head: 'The one rule', items: ['Lost? Press Esc: you are back in Normal mode.', 'i to type, Esc to stop typing.', ':wq saves and quits; :q! quits without saving.', 'RHCSA has no GUI editor: vim is expected.'] },
    },
    {
      type: 'table', title: 'vim survival keys',
      head: ['Key', 'Does', 'Key', 'Does'],
      widths: [0.14, 0.36, 0.14, 0.36],
      rows: [
        ['`i`', 'Insert before the cursor', '`dd`', 'Delete (cut) the line'],
        ['`o`', 'New line below, insert', '`yy` / `p`', 'Copy line / paste below'],
        ['`gg` / `G`', 'First / last line', '`u` / `Ctrl+r`', 'Undo / redo'],
        ['`/word`', 'Search forward; n for next', '`:%s/old/new/g`', 'Replace everywhere'],
        ['`:set nu`', 'Show line numbers', '`:wq` / `:q!`', 'Save and quit / quit, discard'],
      ],
      note: 'Practise with vimtutor: about 30 minutes, already installed on Rocky Linux.',
    },
    {
      type: 'steps', title: 'Safe way to edit a configuration file',
      steps: [
        { icon: 'LuCopy', head: 'Back up', text: 'sudo cp -p /etc/ssh/sshd_config{,.bak}' },
        { icon: 'LuFilePen', head: 'Edit', text: 'sudo vim the file; change one setting at a time.' },
        { icon: 'LuShieldCheck', head: 'Check', text: 'sudo sshd -t tests the syntax before a restart.' },
        { icon: 'LuRotateCcw', head: 'Apply or undo', text: 'Restart the service; if it fails, copy .bak back.' },
      ],
    },
    {
      type: 'lab', title: 'Practice: files, links and a backup', ref: 'L4–L6 practice', time: '3 lectures',
      goal: 'Work only in the terminal on your Rocky Linux VM.',
      steps: [
        'Find five configuration files in /etc and note what each one controls.',
        'Build ~/lab/week2 with mkdir -p, then copy, rename and move files with globs.',
        'Make a symlink, delete its target, then repair it with ln -sf.',
        'Back up /etc/ssh with tar and xz, list it, and restore it into /tmp.',
      ],
      deliver: 'A text file of your commands and outputs, plus a passed command quiz.',
      visual: { kind: 'terminal', title: 'student@server: ~', lines: ['$ sudo tar -cJf ssh.tar.xz /etc/ssh', '$ tar -tf ssh.tar.xz | head -3', 'etc/ssh/', 'etc/ssh/moduli', 'etc/ssh/ssh_config'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Which command extracts backup.tar.gz into /srv?', options: ['tar -czf backup.tar.gz /srv', 'tar -xzf backup.tar.gz -C /srv', 'tar -tf backup.tar.gz /srv', 'gzip -d /srv'], answer: 1, why: 'x extracts, z handles gzip, -C picks the target folder.' },
        { q: 'In vim you typed text and want to save and exit. You press:', options: [':wq straight away', 'Esc, then :wq', 'Ctrl+S', 'Esc, then :q!'], answer: 1, why: 'Leave Insert mode with Esc first; :q! would throw the changes away.' },
      ],
    },
  ],
  recap: [
    'One tree from /: settings in /etc, changing data in /var, users in /home, programs in /usr.',
    'Absolute paths start with /; relative paths start from pwd, with . and .. as shortcuts.',
    'mkdir -p, cp -r, mv and rm -i cover file work; test globs with ls before rm.',
    'A hard link is another name for the same inode; a symlink stores a path and can break.',
    'tar c/t/x with z, j or J for gzip, bzip2, xz; vim: Esc, i to insert, :wq to save.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Find five config files in /etc.', 'vimtutor, first three lessons.'] },
    { level: 'Core', items: ['Break and repair a symlink.', 'tar backup of /etc/ssh, then restore it.'] },
    { level: 'Stretch', items: ['Compare gzip, bzip2 and xz sizes on /var/log.', 'Edit a copy of sshd_config in vim and test it with sshd -t.'] },
  ],
  next: {
    cards: [
      { icon: 'LuUsers', k: 'Next week', t: 'Users, groups and permissions: useradd, chmod, chown, umask and sudo.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Command quiz: paths, file operations, links, tar and vim.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Run ls -l in /etc and /home, and guess what each rwx group means.' },
    ],
  },
};
