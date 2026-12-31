// Linux Administration, week 1: Essentials and set-up. Sessions 1–2.
module.exports = {
  weekTitle: 'Essentials and set-up',
  outcomes: [
    { icon: 'LuLayers', t: 'Describe how the kernel, the shell and user programs work together when you run a command.' },
    { icon: 'LuGitFork', t: 'Tell the Debian and Red Hat families apart by their package tools and typical uses.' },
    { icon: 'LuShieldCheck', t: 'Explain the duties of a Linux administrator and why daily work is done as a normal user with sudo.' },
    { icon: 'LuFolderTree', t: 'Navigate the filesystem hierarchy with absolute and relative paths, and explain inodes and links.' },
    { icon: 'LuFilePen', t: 'Edit files in Vim and Nano, and find answers yourself with man, info and --help.' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'This week', t: 'Essentials and set-up', s: 'Ubuntu VM ready, the filesystem map, paths, links and editors.' },
    { icon: 'LuFileSearch', k: 'Week 2', t: 'Files and redirection', s: 'Lab assessment 1, viewing and finding files, pipes, archives, first user accounts.' },
    { icon: 'LuUsers', k: 'Weeks 3–4', t: 'Users and permissions', s: 'Passwords, sudo, ownership, chmod, umask and ACLs.' },
    { icon: 'LuClipboardCheck', k: 'Week 5', t: 'CAT1', s: 'CAT1 syllabus (L1–10) is complete by week 5.' },
  ],
  body: [
    // ---------------- Session 1 ----------------
    { type: 'divider', n: 1, icon: 'LuTerminal', topics: ['Kernel, shell, processes and the file system', 'Debian and Red Hat families', 'What a Linux administrator does', 'root vs normal users'] },
    {
      type: 'concept', title: 'Linux is a stack of layers',
      lead: 'You talk to the shell; the shell asks the kernel; the kernel drives the hardware.',
      bullets: [
        'The **kernel** manages CPU time, memory, devices and files. Programs never touch hardware directly.',
        'The **shell** (bash on Ubuntu) reads your command, finds the program and asks the kernel to run it.',
        'Utilities such as ls, cp and grep are ordinary programs, not part of the kernel.',
        'A distribution packages the kernel with tools, an installer and a package manager.',
      ],
      visual: { kind: 'layers', items: [
        { t: 'You', s: 'type commands, run scripts', tone: 'acc' },
        { t: 'Applications', s: 'ls, vim, nginx, python' },
        { t: 'Shell', s: 'bash reads and runs commands' },
        { t: 'Kernel', s: 'processes, memory, devices, files', tone: 'dark' },
        { t: 'Hardware', s: 'CPU, RAM, disk, network card' },
      ] },
    },
    {
      type: 'cards', title: 'Four jobs the kernel does all day',
      cards: [
        { icon: 'LuCpu', head: 'Processes', text: 'Starts, schedules and stops programs. Every running program is a process with a PID.' },
        { icon: 'LuMemoryStick', head: 'Memory', text: 'Gives each process its own address space and swaps pages to disk when RAM runs short.', tone: 'sky' },
        { icon: 'LuHardDrive', head: 'Devices', text: 'Drivers turn disks, keyboards and network cards into files under /dev.', tone: 'good' },
        { icon: 'LuFolderOpen', head: 'File systems', text: 'Presents ext4, xfs and others as one tree that starts at /.', tone: 'warn' },
      ],
    },
    {
      type: 'diagram', title: 'What happens when you type ls -l',
      visual: { kind: 'flow', steps: [
        { t: 'You type', s: 'ls -l /etc', tone: 'acc' },
        { t: 'Shell parses', s: 'finds /usr/bin/ls' },
        { t: 'fork + exec', s: 'new process, PID 4182' },
        { t: 'Kernel', s: 'reads the directory', tone: 'dark' },
        { t: 'Output', s: 'printed to the terminal' },
      ] },
      side: { head: 'Try it', items: ['`type ls` shows where the shell found ls.', '`echo $$` prints the PID of your shell.', '`ps -f` shows the shell as parent of the commands you run.'] },
    },
    {
      type: 'compare', title: 'Two big families of distributions', vs: true,
      cols: [
        { head: 'Debian family', icon: 'LuPackage', tone: 'acc', items: ['Debian, Ubuntu, Linux Mint', 'Packages: .deb files', 'Tools: apt, dpkg', 'Common on cloud VMs and developer laptops'] },
        { head: 'Red Hat family', icon: 'LuPackageOpen', tone: 'bad', items: ['RHEL, Fedora, Rocky, AlmaLinux', 'Packages: .rpm files', 'Tools: dnf (older: yum), rpm', 'Common in enterprises with paid support'] },
      ],
      verdict: 'This course uses Ubuntu. Almost every command carries over; package management is the main difference.',
    },
    {
      type: 'table', title: 'What a Linux administrator is responsible for',
      head: ['Duty', 'Typical task', 'Commands you will learn'],
      widths: [0.22, 0.43, 0.35],
      rows: [
        ['Accounts', 'Create users, reset passwords, manage groups', '`useradd`, `passwd`, `usermod`'],
        ['Access', 'Give the right people the right permissions', '`chmod`, `chown`, `sudo`'],
        ['Software', 'Install, update and remove packages', '`apt`, `dpkg`'],
        ['Services', 'Start, stop and enable servers', '`systemctl`, `journalctl`'],
        ['Storage', 'Add disks, check space, back up data', '`df`, `mount`, `tar`'],
        ['Monitoring', 'Watch CPU, memory, logs and network', '`top`, `free`, `ss`'],
      ],
    },
    {
      type: 'compare', title: 'root vs a normal user', vs: true,
      cols: [
        { head: 'root (UID 0)', icon: 'LuShieldAlert', tone: 'bad', items: ['Can read, change or delete anything', 'No “are you sure?”: one typo can wipe the system', 'Prompt ends in #', 'Use only for the one command that needs it'] },
        { head: 'Normal user', icon: 'LuUser', tone: 'good', items: ['Can change only their own files', 'Mistakes stay small and recoverable', 'Prompt ends in $', 'Runs `sudo command` when admin rights are needed'] },
      ],
      verdict: 'Log in as yourself and use sudo per command. sudo also logs who ran what, which root sessions do not.',
    },
    {
      type: 'code', title: 'Find out what system you are on', lang: 'bash', file: 'terminal',
      code: `uname -r            # kernel version
uname -m            # CPU architecture
hostnamectl         # host name, OS, kernel, VM type
lsb_release -a      # distribution name and release
whoami              # the user you are logged in as
id                  # your UID, GID and groups
cat /etc/os-release # the same facts as a file`,
      output: ['$ whoami', 'student', '$ id', 'uid=1000(student) gid=1000(student) groups=1000(student),27(sudo)'],
      points: ['Record these outputs in Lab 1: they prove which system you worked on.', 'Group 27(sudo) means this user may run sudo.', 'Everything here reads the system; nothing changes it.'],
    },
    {
      type: 'mistakes', title: 'Set-up mistakes to avoid',
      items: [
        { bad: 'Logging in as root “to save time” and running everything there.', fix: 'Work as your user. Prefix only the admin command with `sudo`.' },
        { bad: 'Experimenting on the VM without a snapshot.', fix: 'Take a snapshot right after install, and again before each risky lab.' },
        { bad: 'Copying commands from the web without reading them.', fix: 'Read each part first, and check it with `man` or `--help`.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which part of Linux talks to the hardware directly?', options: ['The shell', 'The kernel', 'The terminal emulator', 'The package manager'], answer: 1, why: 'Only the kernel drives hardware; programs ask it through system calls.' },
      { q: 'On Ubuntu, which tool installs packages?', options: ['dnf', 'yum', 'apt', 'rpm'], answer: 2, why: 'Ubuntu is a Debian-family distribution and uses apt and dpkg.' },
    ] },
    {
      type: 'lab', title: 'Lab 1: get your Ubuntu VM ready', ref: 'Lab 1 · T1', time: '2 hours',
      goal: 'A working Ubuntu VM with a clean snapshot and a record of its system facts.',
      steps: [
        'Create or start the Ubuntu VM in VirtualBox or VMware; give it 2 CPUs and 4 GB RAM.',
        'Log in as your normal user and update the package lists with `sudo apt update`.',
        'Take a snapshot named “fresh-install”.',
        'Record the output of uname, hostnamectl and lsb_release in your lab log.',
      ],
      deliver: 'Lab log with the three outputs and a screenshot of the snapshot list.',
      visual: { kind: 'terminal', title: 'student@ubuntu: ~', lines: ['$ hostnamectl', ' Static hostname: ubuntu', '  Virtualization: oracle', 'Operating System: Ubuntu 24.04 LTS', '          Kernel: Linux 6.8.0-45', '    Architecture: x86-64', '$ lsb_release -sc', 'noble'] },
      notes: 'Versions on the lab machines may differ; any current Ubuntu LTS works for the course.',
    },

    // ---------------- Session 2 ----------------
    { type: 'divider', n: 2, icon: 'LuFolderTree', topics: ['The filesystem hierarchy (FHS)', 'Absolute and relative paths', 'File types, inodes and links', 'man, info and --help', 'Vim and Nano'] },
    {
      type: 'diagram', title: 'One tree, starting at /',
      lead: 'Linux has no C: or D: drives. Every disk is attached somewhere inside one tree.',
      visual: { kind: 'filetree', nameW: 3.0, items: [
        { t: '/', s: 'the root of everything', hot: true },
        { t: 'etc/', d: 1, s: 'system configuration files' },
        { t: 'home/', d: 1, s: 'one folder per user' },
        { t: 'student/', d: 2, s: 'your files: ~' },
        { t: 'var/', d: 1, s: 'data that changes: logs, caches' },
        { t: 'log/', d: 2, s: 'system and service logs' },
        { t: 'usr/', d: 1, s: 'installed programs and libraries' },
        { t: 'tmp/', d: 1, s: 'temporary files, cleared on reboot' },
        { t: 'dev/', d: 1, s: 'devices shown as files' },
      ] },
      side: { head: 'Remember', items: ['/root is root’s home; / is the top of the tree.', '~ is a shortcut for your home directory.', 'The layout is standard, so it is the same on every distribution.'] },
    },
    {
      type: 'concept', title: 'Absolute and relative paths',
      lead: 'An absolute path starts at /. A relative path starts where you are now.',
      bullets: [
        '`/home/student/notes.txt` works from anywhere.',
        '`notes.txt` works only when you are already in /home/student.',
        '`.` is this directory and `..` is the parent.',
        '`cd` alone goes home; `cd -` goes back to the previous directory.',
      ],
      visual: { kind: 'terminal', title: 'student@ubuntu', lines: ['$ pwd', '/home/student', '$ cd /var/log', '$ pwd', '/var/log', '$ cd ../..', '$ pwd', '/', '$ cd -', '/var/log', '$ cd ~ && pwd', '/home/student'] },
    },
    {
      type: 'table', title: 'The first letter of ls -l tells the file type',
      lead: 'Linux treats almost everything as a file. ls -l shows which kind each one is.',
      head: ['Letter', 'Type', 'Example'],
      widths: [0.14, 0.32, 0.54],
      rows: [
        ['-', 'Regular file', '`/etc/hostname`, a text file'],
        ['d', 'Directory', '`/home`'],
        ['l', 'Symbolic link', '`/bin`, which points to usr/bin on Ubuntu'],
        ['c', 'Character device', '`/dev/tty`, the terminal'],
        ['b', 'Block device', '`/dev/sda`, a disk'],
        ['s / p', 'Socket / named pipe', 'Used by programs to talk to each other'],
      ],
      note: 'The `file` command looks inside a file and names its contents, whatever its extension says.',
    },
    {
      type: 'diagram', title: 'Inodes, hard links and symbolic links',
      visual: { kind: 'boxes', nodes: [
        { id: 'n1', x: 0, y: 4, w: 27, h: 18, t: 'notes.txt', s: 'name in a directory', tone: 'soft' },
        { id: 'n2', x: 0, y: 40, w: 27, h: 18, t: 'backup.txt', s: 'hard link', tone: 'soft' },
        { id: 'n3', x: 0, y: 76, w: 27, h: 18, t: 'short.txt', s: 'symbolic link' },
        { id: 'i', x: 40, y: 22, w: 24, h: 22, t: 'inode 52713', s: 'owner, size, links: 2', tone: 'acc' },
        { id: 'd', x: 78, y: 22, w: 22, h: 22, t: 'Data blocks', s: 'the file’s bytes', tone: 'dark' },
        { id: 'p', x: 40, y: 76, w: 24, h: 18, t: 'inode 52790', s: 'holds the path notes.txt' },
      ], edges: [{ a: 'n1', b: 'i' }, { a: 'n2', b: 'i' }, { a: 'i', b: 'd' }, { a: 'n3', b: 'p' }] },
      side: { head: 'Read the picture', items: ['A name points to an inode; the inode points to the data.', 'A hard link is a second name for the same inode.', 'A symbolic link stores a path. Delete the target and it breaks.', '`ls -i` shows inode numbers.'] },
    },
    {
      type: 'compare', title: 'Hard link or symbolic link?', vs: true,
      cols: [
        { head: 'Hard link: ln a b', icon: 'LuLink', tone: 'acc', items: ['Same inode, same data', 'Survives if the original name is deleted', 'Same file system only', 'Cannot point to a directory'] },
        { head: 'Symbolic link: ln -s a b', icon: 'LuLink2', tone: 'sky', items: ['Its own inode holding a path', 'Breaks if the target is moved or deleted', 'Can cross file systems', 'Can point to directories'] },
      ],
      verdict: 'Symbolic links are the everyday choice, for example /etc/nginx/sites-enabled entries.',
    },
    {
      type: 'cards', title: 'Find the answer yourself',
      lead: 'Admins look things up all day. These four commands are always installed.',
      cards: [
        { icon: 'LuCircleHelp', head: 'cmd --help', text: 'A short list of options. The quickest reminder.' },
        { icon: 'LuBookOpen', head: 'man cmd', text: 'The full manual page. Search inside it with /word and quit with q.', tone: 'sky' },
        { icon: 'LuSearch', head: 'man -k word', text: 'Searches manual page titles when you do not know the command name.', tone: 'good' },
        { icon: 'LuLibrary', head: 'info cmd', text: 'Longer, linked documentation for GNU tools such as coreutils.', tone: 'warn' },
      ],
    },
    {
      type: 'diagram', title: 'Vim has modes',
      lead: 'In Vim the keys do different things depending on the mode. Esc always takes you back to Normal mode.',
      visual: { kind: 'boxes', nodes: [
        { id: 'n', x: 36, y: 34, w: 28, h: 28, t: 'Normal', s: 'move, delete, copy', tone: 'acc' },
        { id: 'i', x: 0, y: 0, w: 26, h: 24, t: 'Insert', s: 'type text' },
        { id: 'c', x: 74, y: 0, w: 26, h: 24, t: 'Command-line', s: ':w  :q  :wq  :q!' },
        { id: 'v', x: 37, y: 80, w: 26, h: 20, t: 'Visual', s: 'select text' },
      ], edges: [
        { a: 'n', b: 'i', t: 'i, a, o', from: 'l', to: 'b' }, { a: 'n', b: 'c', t: ':', from: 'r', to: 'b' }, { a: 'n', b: 'v', t: 'v' },
      ] },
      side: { head: 'Get out of Vim', items: ['Press Esc first.', '`:wq` saves and quits.', '`:q!` quits without saving.', 'Run `vimtutor` for a 30-minute guided lesson.'] },
    },
    {
      type: 'table', title: 'Vim essentials for your first week',
      head: ['Keys (Normal mode)', 'What they do', 'Keys (Normal mode)', 'What they do'],
      widths: [0.17, 0.33, 0.17, 0.33],
      rows: [
        ['h j k l', 'Left, down, up, right', 'dd', 'Delete (cut) the line'],
        ['w / b', 'Next / previous word', 'yy', 'Copy the line'],
        ['gg / G', 'First / last line', 'p', 'Paste below'],
        ['0 / $', 'Start / end of line', 'u / Ctrl+r', 'Undo / redo'],
        ['/word', 'Search forward; n for next', ':%s/old/new/g', 'Replace in the whole file'],
      ],
    },
    {
      type: 'compare', title: 'Vim or Nano?',
      cols: [
        { head: 'Nano', icon: 'LuPencil', tone: 'good', items: ['Shortcuts shown at the bottom', 'Ctrl+O saves, Ctrl+X exits', 'Ctrl+W searches', 'Good for a quick one-line change'] },
        { head: 'Vim', icon: 'LuZap', tone: 'acc', items: ['On every server, even minimal ones', 'Very fast once the keys are learned', 'Powerful search and replace', 'Expected in admin interviews and labs'] },
      ],
      verdict: 'Learn enough Vim to edit and save a config file. Use Nano when speed of learning matters more.',
    },
    {
      type: 'mistakes', title: 'Filesystem mistakes to avoid',
      items: [
        { bad: 'Confusing / (the top of the tree) with /root (root’s home).', fix: 'Say them differently: “slash” and “slash root”.' },
        { bad: 'Running `rm -r` with a relative path from the wrong directory.', fix: 'Run `pwd` first, or use the absolute path.' },
        { bad: 'Making a symbolic link with a relative target from another directory.', fix: 'Use an absolute target, or check with `ls -l` that the link resolves.' },
        { bad: 'Getting stuck in Vim and closing the terminal.', fix: 'Press Esc, then type :q! and Enter.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'You are in /var/log. Where does `cd ../..` take you?', options: ['/var', '/', '/log', 'Your home directory'], answer: 1, why: 'One .. goes to /var, the second goes to /.' },
      { q: 'Which statement about a hard link is true?', options: ['It stores the path of the target', 'It breaks when the original name is deleted', 'It shares the inode of the original', 'It can cross file systems'], answer: 2, why: 'A hard link is another name for the same inode, so the data stays while any name remains.' },
    ] },
    {
      type: 'lab', title: 'Lab 1 continued: move around the tree', ref: 'Lab 1 · T2', time: '2 hours',
      goal: 'Create, copy, move and remove files and directories with full confidence in paths.',
      steps: [
        'In your home, create `projects/web/css` in one command with `mkdir -p`.',
        'Create three files with touch; copy one into css and move another into web.',
        'Make a hard link and a symbolic link to the same file; compare them with `ls -li`.',
        'Delete the original and check which link still works. Save every command in your log.',
      ],
      deliver: 'Command log with outputs, plus a one-line answer: which link survived and why.',
      visual: { kind: 'terminal', title: 'student@ubuntu: ~', lines: ['$ mkdir -p projects/web/css', '$ cd projects && touch a.txt b.txt', '$ ln a.txt hard.txt', '$ ln -s a.txt soft.txt', '$ ls -li', '52713 -rw-r--r-- 2 a.txt', '52713 -rw-r--r-- 2 hard.txt', '52790 lrwxrwxrwx 1 soft.txt -> a.txt'] },
    },
  ],
  recap: [
    'The kernel manages processes, memory, devices and files; the shell runs your commands through it.',
    'Debian-family systems use apt and .deb; Red Hat-family systems use dnf and .rpm.',
    'Work as a normal user and use sudo per command; snapshot the VM before risky work.',
    'Every file sits in one tree under /. Absolute paths start at /; relative paths start at pwd.',
    'A name points to an inode. Hard links share it; symbolic links store a path.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Draw the FHS from memory with one line on each top-level directory.', 'Finish the first 3 lessons of vimtutor.'] },
    { level: 'Core', items: ['Use man to find the ls option that sorts by size, and the one that shows human-readable sizes.', 'Create a link to /var/log in your home and list it.'] },
    { level: 'Stretch', items: ['Find the inode number of /etc/passwd and the number of links it has.', 'Explain why a directory starts with a link count of 2.'] },
  ],
  next: {
    cards: [
      { icon: 'LuFileSearch', k: 'Next week', t: 'Lab assessment 1, then viewing and searching files, redirection and pipes, archives, and creating users.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Ubuntu VM ready and lab 1 started by the end of this week.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Practise mkdir, cp, mv and rm until you can do them without notes. They are assessed in lab 1.' },
    ],
  },
};
