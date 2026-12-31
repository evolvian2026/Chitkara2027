// Linux Administration, week 2: Files, redirection and users. Sessions 3–5.
module.exports = {
  weekTitle: 'Files, redirection and users',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Complete lab assessment 1: a working Ubuntu VM, a snapshot, system details and a full command log.' },
    { icon: 'LuFileSearch', t: 'View large files with less, head and tail, and find files by name, size, type and age.' },
    { icon: 'LuArrowRightLeft', t: 'Redirect stdin, stdout and stderr, and chain commands into pipelines with | and tee.' },
    { icon: 'LuArchive', t: 'Create, list and extract tar.gz and zip archives, and edit a file in Vim without getting stuck.' },
    { icon: 'LuUsers', t: 'Read /etc/passwd, /etc/shadow and /etc/group, and create, modify and delete users and groups.' },
  ],
  roadmap: [
    { icon: 'LuTerminal', k: 'Week 1', t: 'Essentials and set-up', s: 'What Linux is, the VM, the file system and core commands.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Files, redirection and users', s: 'Lab assessment 1, finding and redirecting, archives, Vim, users and groups.' },
    { icon: 'LuShieldCheck', k: 'Week 3', t: 'Users, sudo and permissions', s: 'Lab assessment 2, password ageing, sudo, chmod, chown and umask.' },
    { icon: 'LuCpu', k: 'Weeks 4–5', t: 'Processes and packages', s: 'ps, top, signals, systemd, apt and the ST1 syllabus.' },
  ],
  body: [
    // ---------------- Session 3 ----------------
    { type: 'divider', n: 3, icon: 'LuClipboardCheck', topics: ['What lab assessment 1 checks', 'Recording a command log', 'Command review: system information', 'Command review: files and directories'] },
    {
      type: 'lab', title: 'Lab assessment 1: Linux set-up and command review', ref: 'Lab 1 · hours 3–4', time: '2 hours',
      goal: 'Show a working Linux machine and fluent use of the week 1 commands, with evidence.',
      steps: [
        'Start the Ubuntu VM, take a snapshot named “clean-install”, and start a command log.',
        'Record the kernel, hostname and release with uname -a, hostnamectl and lsb_release -a.',
        'Build the directory tree on the right with mkdir -p, then copy, move and rename files in it.',
        'Use file and man to identify three files and look up two options you used; stop the log.',
      ],
      deliver: 'The command log file and a screenshot of the snapshot list; trainer sign-off.',
      visual: { kind: 'filetree', nameW: 2.4, items: [
        { t: 'lab1/', hot: true },
        { t: 'docs/', d: 1 },
        { t: 'notes.txt', d: 2 },
        { t: 'scripts/', d: 1 },
        { t: 'hello.sh', d: 2 },
        { t: 'backup/', d: 1 },
      ] },
    },
    {
      type: 'code', title: 'Recording a command log', lang: 'bash', file: 'terminal',
      code: `script -a lab1-$(whoami).log      # start recording
uname -a
hostnamectl
lsb_release -a
mkdir -p lab1/{docs,scripts,backup}
...
exit                               # stop recording

history | tail -30 > lab1-history.txt`,
      points: ['`script` saves everything that appears in the terminal, commands and output.', '`-a` appends, so a restarted session does not wipe earlier work.', '`history` keeps only the commands: a useful backup.', 'Brace expansion `{a,b,c}` creates several folders in one command.'],
    },
    {
      type: 'table', title: 'Command review for the assessment',
      head: ['Command', 'What it shows or does', 'Useful option'],
      widths: [0.2, 0.5, 0.3],
      rows: [
        ['uname', 'Kernel name, release and machine type', '`-a` for everything'],
        ['hostnamectl', 'Hostname, OS, kernel, virtualisation', '`set-hostname name`'],
        ['lsb_release', 'Distribution name and version', '`-a`'],
        ['ls', 'List a directory', '`-lah`: long, all, human sizes'],
        ['mkdir / cp / mv', 'Create, copy, move or rename', '`mkdir -p`, `cp -r`, `mv -i`'],
        ['rm', 'Delete files or directories', '`-r` for directories; `-i` asks first'],
        ['file / man', 'Identify a file type / read the manual', '`man -k keyword` searches'],
      ],
    },
    {
      type: 'cards', title: 'What the trainer checks',
      cards: [
        { icon: 'LuCamera', head: 'Snapshot', text: 'A named snapshot exists, so you can roll back after any mistake.' },
        { icon: 'LuFileText', head: 'Complete log', text: 'Every task appears in the log with its output, in order.', tone: 'sky' },
        { icon: 'LuCircleCheck', head: 'Correct result', text: 'The directory tree and files match the task exactly.', tone: 'good' },
        { icon: 'LuMessageCircle', head: 'Explain it', text: 'You can say what two of your commands and options do.', tone: 'warn' },
      ],
    },

    // ---------------- Session 4 ----------------
    { type: 'divider', n: 4, icon: 'LuFileSearch', topics: ['Viewing files: less, head, tail -f', 'Finding files: find and locate', 'Redirection: stdin, stdout, stderr', 'Pipes, tee, and archives with tar and zip'] },
    {
      type: 'table', title: 'Look inside files without opening an editor',
      head: ['Command', 'Use it for', 'Example'],
      widths: [0.18, 0.4, 0.42],
      rows: [
        ['cat', 'Short files, printed in full', '`cat /etc/hostname`'],
        ['less', 'Long files: scroll, / to search, q to quit', '`less /var/log/syslog`'],
        ['head', 'The first lines', '`head -n 5 /etc/passwd`'],
        ['tail', 'The last lines', '`tail -n 20 app.log`'],
        ['tail -f', 'Follow a log as new lines arrive', '`tail -f /var/log/auth.log`'],
        ['wc', 'Count lines, words, bytes', '`wc -l /etc/passwd`'],
      ],
      note: 'Never cat a multi-gigabyte log: use less, head or tail instead.',
    },
    {
      type: 'code', title: 'Finding files with find and locate', lang: 'bash', file: 'terminal',
      code: `find ~ -name "*.txt"            # by name; quote it
find / -type f -size +100M 2>/dev/null   # > 100 MB
find /var/log -mtime -1         # changed < 1 day ago
find . -type d -name "backup*"  # directories only
find /tmp -name "*.tmp" -mtime +7 -delete

sudo updatedb                   # refresh the index
locate sshd_config`,
      points: ['find walks the real directory tree: slow but always current.', 'locate searches a prebuilt index: instant but can be stale.', '`-mtime -1` means less than one day ago; `+7` means more than seven.', 'Run a find without `-delete` first to see what it would remove.'],
    },
    {
      type: 'diagram', title: 'Every process has three standard streams',
      visual: { kind: 'boxes', nodes: [
        { id: 'k', x: 0, y: 38, w: 18, h: 24, t: 'Keyboard', icon: 'LuKeyboard' },
        { id: 'p', x: 38, y: 34, w: 24, h: 32, t: 'Process', s: 'e.g. grep', tone: 'acc' },
        { id: 'o', x: 82, y: 6, w: 18, h: 26, t: 'Terminal', s: 'normal output' },
        { id: 'e', x: 82, y: 68, w: 18, h: 26, t: 'Terminal', s: 'error messages', tone: 'bad' },
      ], edges: [{ a: 'k', b: 'p', t: 'stdin (0)' }, { a: 'p', b: 'o', t: 'stdout (1)', tone: 'good' }, { a: 'p', b: 'e', t: 'stderr (2)', tone: 'bad' }] },
      side: { head: 'File descriptors', items: ['0 is stdin, 1 is stdout, 2 is stderr.', 'By default all three are attached to the terminal.', 'Redirection reattaches them to files or to other commands.'] },
    },
    {
      type: 'table', title: 'Redirection operators',
      head: ['Operator', 'Meaning', 'Example'],
      widths: [0.16, 0.42, 0.42],
      rows: [
        ['`>`', 'Send stdout to a file, overwriting it', '`ls > files.txt`'],
        ['`>>`', 'Append stdout to a file', '`date >> log.txt`'],
        ['`2>`', 'Send stderr to a file', '`find / -name x 2> err.txt`'],
        ['`2>&1`', 'Send stderr to wherever stdout goes', '`cmd > all.txt 2>&1`'],
        ['`<`', 'Read stdin from a file', '`wc -l < /etc/passwd`'],
        ['`|`', 'Connect stdout of one command to stdin of the next', '`ps aux | grep ssh`'],
        ['`tee`', 'Write to a file and pass the data on', '`ls | tee list.txt | wc -l`'],
      ],
    },
    {
      type: 'diagram', title: 'A pipeline: top five visitors in a web log',
      visual: { kind: 'flow', steps: [
        { t: 'cut -d" " -f1', s: 'keep the IP column', tone: 'soft' },
        { t: 'sort', s: 'group equal IPs' },
        { t: 'uniq -c', s: 'count each IP' },
        { t: 'sort -nr', s: 'biggest count first' },
        { t: 'head -5', s: 'top five', tone: 'acc' },
      ] },
      caption: 'cut -d" " -f1 access.log | sort | uniq -c | sort -nr | head -5',
    },
    {
      type: 'code', title: 'Redirection in practice', lang: 'bash', file: 'terminal',
      code: `# /nope does not exist, so ls writes an error
ls /etc /nope > out.txt            # error on screen
ls /etc /nope > out.txt 2> err.txt # split them
ls /etc /nope > all.txt 2>&1       # both in one file
ls /etc /nope 2>&1 > all.txt       # wrong order

find / -name "*.conf" 2>/dev/null | wc -l
sudo apt update 2>&1 | tee update.log`,
      points: ['Redirections are read left to right: put `2>&1` after `>`.', '/dev/null swallows anything written to it.', '`tee` lets you see output and keep a copy.'],
    },
    {
      type: 'code', title: 'Archives with tar and zip', lang: 'bash', file: 'terminal',
      code: `tar -czvf project.tar.gz project/    # create
tar -tzvf project.tar.gz             # list
tar -xzvf project.tar.gz -C /tmp/restore

zip -r project.zip project/
unzip -l project.zip                 # list
unzip project.zip -d /tmp/restore`,
      points: ['c = create, x = extract, t = list, z = gzip, f = file name next.', 'tar keeps permissions and ownership: the Linux default.', 'zip is handy for sharing with Windows users.', 'Always list an archive before extracting someone else’s.'],
    },
    {
      type: 'table', title: 'Vim survival guide',
      lead: 'Vim has modes. Most “I’m stuck” moments are being in the wrong one: press Esc first.',
      head: ['To do this', 'In mode', 'Type'],
      widths: [0.44, 0.22, 0.34],
      rows: [
        ['Start typing text', 'Normal', '`i` (insert before cursor)'],
        ['Stop typing', 'Insert', '`Esc`'],
        ['Save / quit / save and quit', 'Normal', '`:w`  `:q`  `:wq`'],
        ['Quit without saving', 'Normal', '`:q!`'],
        ['Delete a line / copy a line / paste', 'Normal', '`dd`  `yy`  `p`'],
        ['Search forward / undo', 'Normal', '`/word`  `u`'],
      ],
      note: 'Practise with vimtutor: it takes about 30 minutes and is installed with Vim.',
    },
    {
      type: 'mistakes', title: 'Redirection and archive mistakes',
      items: [
        { bad: '`sort file.txt > file.txt` and the file ends up empty.', fix: 'The shell truncates the file before sort reads it. Write to a new file, then move it.' },
        { bad: 'Using `>` when you meant `>>` on a log.', fix: '`>` overwrites. Use `>>` to append, or `set -o noclobber` to block overwrites.' },
        { bad: 'Extracting a tar file straight into your home folder.', fix: 'List it with `tar -tzf` first, or extract with `-C` into a new directory.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which command sends both output and errors of cmd into all.txt?', options: ['cmd 2>&1 > all.txt', 'cmd > all.txt 2>&1', 'cmd >> all.txt', 'cmd | all.txt'], answer: 1, why: 'Redirect stdout to the file first, then point stderr at the same place.' },
      { q: 'Find regular files under /var bigger than 50 MB:', options: ['find /var -size 50M', 'find /var -type f -size +50M', 'locate /var +50M', 'ls -S /var'], answer: 1, why: '`-type f` limits to files and `+50M` means more than 50 MB.' },
    ] },

    // ---------------- Session 5 ----------------
    { type: 'divider', n: 5, icon: 'LuUsers', topics: ['Users, groups, UID and GID', '/etc/passwd, /etc/shadow and /etc/group', 'useradd, usermod, userdel, groupadd', 'Home directories and /etc/skel'] },
    {
      type: 'concept', title: 'Who is who on a Linux system',
      lead: 'Every process and file belongs to a user and a group. Linux tracks them by number, not by name.',
      bullets: [
        '**UID 0** is root: no permission checks apply.',
        '**UIDs 1–999** are system accounts for services such as www-data and sshd.',
        '**UIDs 1000 and up** are people. Your first user is usually 1000.',
        'Each user has one **primary group** and any number of **supplementary groups**.',
      ],
      visual: { kind: 'icons', cols: 2, items: [
        { icon: 'LuCrown', t: 'root', s: 'UID 0', hot: true },
        { icon: 'LuServerCog', t: 'www-data', s: 'UID 33 · system' },
        { icon: 'LuUser', t: 'asha', s: 'UID 1001 · person' },
        { icon: 'LuUsers', t: 'developers', s: 'GID 1500 · group' },
      ] },
    },
    {
      type: 'diagram', title: 'Reading a line of /etc/passwd',
      visual: { kind: 'fields', value: 'asha:x:1001:1001:Asha Verma:/home/asha:/bin/bash', sep: ':', labels: ['user', 'password', 'UID', 'GID', 'comment', 'home', 'shell'], hot: [2, 3],
        caption: 'The x means the password hash is kept in /etc/shadow.' },
      side: { head: 'Facts', items: ['Readable by everyone: no secrets here.', 'One line per account, seven fields.', 'A shell of /usr/sbin/nologin blocks logins.'] },
    },
    {
      type: 'diagram', title: '/etc/shadow and /etc/group',
      visual: { kind: 'split', vertical: true, titles: ['/etc/shadow (root only)', '/etc/group'], items: [
        { kind: 'fields', value: 'asha:$y$j9T…:20089:0:90:7', sep: ':', labels: ['user', 'hash', 'last change', 'min', 'max', 'warn'], hot: [1] },
        { kind: 'fields', value: 'developers:x:1500:asha,ravi', sep: ':', labels: ['group', 'password', 'GID', 'members'], hot: [3] },
      ] },
      caption: 'Shadow has three more fields (inactive, expire, reserved). Ageing fields are set with chage next week.',
    },
    {
      type: 'code', title: 'Creating and managing accounts', lang: 'bash', file: 'terminal',
      code: `sudo groupadd developers
sudo useradd -m -s /bin/bash -G developers asha
sudo passwd asha               # set a password
id asha                        # uid, gid, groups

sudo usermod -aG docker asha   # ADD a group
sudo usermod -s /bin/zsh asha  # change shell
sudo usermod -L asha           # lock account

sudo userdel -r asha           # user + home
sudo groupdel developers`,
      points: ['`-m` creates the home directory; `-s` sets the shell.', '`-aG` appends a group; `-G` alone replaces all of them.', 'New group membership applies at the next login.', '`adduser` is Ubuntu’s friendlier interactive wrapper.'],
    },
    {
      type: 'diagram', title: 'Where a new home directory comes from',
      visual: { kind: 'filetree', nameW: 2.6, items: [
        { t: '/etc/skel/', hot: true, s: 'template copied for every new user' },
        { t: '.bashrc', d: 1, s: 'shell settings and aliases' },
        { t: '.profile', d: 1, s: 'runs at login' },
        { t: '/home/asha/', hot: true, s: 'created by useradd -m' },
        { t: '.bashrc', d: 1, s: 'copied from /etc/skel' },
        { t: '.profile', d: 1, s: 'copied from /etc/skel' },
      ] },
      side: { head: 'Use it', items: ['Put a welcome file or default aliases in /etc/skel.', 'Every user created afterwards gets a copy.', 'Existing users are not changed.'] },
    },
    {
      type: 'mistakes', title: 'Account management mistakes',
      items: [
        { bad: '`usermod -G docker asha` and asha loses every other group.', fix: 'Always use `-aG` to add a group.' },
        { bad: 'Editing /etc/passwd or /etc/shadow in a normal editor.', fix: 'Use the commands, or `vipw` and `vigr`, which lock and check the files.' },
        { bad: '`userdel asha` and the home folder is left behind.', fix: 'Add `-r`, or archive the folder first if the data matters.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Where is a user’s password hash stored?', options: ['/etc/passwd', '/etc/shadow', '/etc/group', '/home/user/.password'], answer: 1, why: '/etc/shadow is readable only by root; /etc/passwd just shows x.' },
      { q: 'Which command adds asha to the docker group and keeps her other groups?', options: ['usermod -G docker asha', 'usermod -aG docker asha', 'groupadd docker asha', 'useradd -G docker asha'], answer: 1, why: '`-a` means append; without it `-G` replaces the supplementary groups.' },
    ] },
    {
      type: 'lab', title: 'Lab 2 tasks from this week', ref: 'Lab 2 · T3–T4', time: 'In lab',
      goal: 'Practise the session 4 and 5 skills ahead of lab assessment 2 in week 3.',
      steps: [
        'Edit a configuration-style file in Vim: change two values, add a comment, save.',
        'Find files by size and by modification time; save the results with tee.',
        'Create a hard link and a symbolic link; compare their inode numbers with ls -li.',
        'Build a three-command pipeline with redirection, then archive the folder and restore it in /tmp.',
      ],
      deliver: 'Command log covering all four tasks.',
      visual: { kind: 'terminal', title: 'Links check', lines: ['$ ln notes.txt hard.txt', '$ ln -s notes.txt soft.txt', '$ ls -i1', '52790 hard.txt', '52790 notes.txt', '52811 soft.txt'] },
    },
  ],
  recap: [
    'Lab assessment 1 needs a snapshot, a complete command log and correct results.',
    'Use less, head and tail -f for big files; find for live searches and locate for fast ones.',
    'stdin is 0, stdout is 1, stderr is 2; put 2>&1 after the > redirection.',
    'tar -czf creates, -tzf lists, -xzf extracts; in Vim press Esc, then :wq or :q!.',
    'Accounts live in /etc/passwd, hashes in /etc/shadow, groups in /etc/group; use usermod -aG.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Finish vimtutor.', 'Count the accounts with a login shell: grep bash /etc/passwd | wc -l.'] },
    { level: 'Core', items: ['Find the ten largest files in /usr and save the list.', 'Create three users and a shared group; check with id and getent group.'] },
    { level: 'Stretch', items: ['Write a one-line pipeline that lists the five most used commands in your history.', 'Archive /etc to a dated file: etc-$(date +%F).tar.gz.'] },
  ],
  next: {
    cards: [
      { icon: 'LuShieldCheck', k: 'Next week', t: 'Lab assessment 2, passwords and sudo, ownership and permissions with chmod, chown and umask.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab assessment 2 (files, editors, redirection, archives) in the first session of week 3.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Repeat this week’s lab 2 tasks without notes; they are what assessment 2 marks.' },
    ],
  },
};
