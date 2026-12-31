// Tier 1 · Linux (RHEL, RHCSA track), week 1: Diagnostic; RHEL lab set-up. Lectures 1–3.
module.exports = {
  weekTitle: 'Diagnostic and RHEL lab set-up',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Take the diagnostic and explain how the kernel, the shell and a distribution fit together.' },
    { icon: 'LuBadgeCheck', t: 'Name the RHEL family members and describe what the RHCSA exam tests and how.' },
    { icon: 'LuServer', t: 'Install two RHEL-family VMs, a server and a client, and reach both over SSH.' },
    { icon: 'LuCamera', t: 'Take and restore VM snapshots so a broken lab costs minutes, not hours.' },
    { icon: 'LuBookOpen', t: 'Read command syntax, use history and tab completion, and find answers in man and info.' },
  ],
  roadmap: [
    { icon: 'LuMapPin', k: 'This week', t: 'RHEL lab set-up', s: 'Linux basics, two VMs, shell and documentation.' },
    { icon: 'LuFolderTree', k: 'Week 2', t: 'Files and archives', s: 'The hierarchy, file operations, links, tar and vim.' },
    { icon: 'LuUsers', k: 'Week 3', t: 'Users and permissions', s: 'Accounts, groups, rwx, sudo.' },
    { icon: 'LuBadgeCheck', k: 'Weeks 4–16', t: 'Towards the RHCSA', s: 'Processes, storage, scripting, networking, SELinux, mocks.' },
  ],
  body: [
    // ---------------- Lecture 1 ----------------
    { type: 'divider', n: 1, icon: 'LuClipboardCheck', topics: ['The diagnostic test', 'Kernel and shell', 'Distributions and the RHEL family', 'What the RHCSA exam tests'] },
    {
      type: 'table', title: 'The diagnostic and what it tells us',
      head: ['Part', 'Sample question', 'What it shows'],
      widths: [0.22, 0.44, 0.34],
      rows: [
        ['OS concepts', 'What is the difference between a process and a program?', 'Theory you can build on'],
        ['Commands', 'Which command shows the current directory?', 'How much shell you already know'],
        ['Hands-on task', 'Create a folder, a file inside it, then list it', 'Comfort at a real prompt'],
        ['Networking basics', 'What is an IP address? What does SSH do?', 'Readiness for remote labs'],
      ],
      note: 'Not graded for marks. It decides which stretch labs you get first.',
    },
    {
      type: 'concept', title: 'Linux is built in layers',
      lead: 'You type into the shell, the shell asks the kernel, and the kernel drives the hardware.',
      bullets: [
        'The **kernel** shares the CPU, memory, disks and network between programs.',
        'The **shell** (bash) reads your command and starts the matching program.',
        'Commands such as ls, cp and useradd are ordinary programs on disk.',
        'A **distribution** bundles the kernel, tools, an installer and a package manager.',
      ],
      visual: { kind: 'layers', items: [
        { t: 'You', s: 'commands and scripts', tone: 'acc' },
        { t: 'Programs', s: 'ls, vim, httpd, sshd' },
        { t: 'Shell', s: 'bash' },
        { t: 'Kernel', s: 'processes, memory, devices, files', tone: 'dark' },
        { t: 'Hardware or VM', s: 'CPU, RAM, disk, network' },
      ] },
    },
    {
      type: 'diagram', title: 'The RHEL family',
      lead: 'One code base, several builds. What you learn on one works on the others.',
      visual: { kind: 'flow', steps: [
        { t: 'Fedora', s: 'fast-moving; new features first', tone: 'soft' },
        { t: 'CentOS Stream', s: 'preview of the next RHEL update' },
        { t: 'RHEL', s: 'supported, certified, paid', tone: 'acc' },
        { t: 'Rocky, AlmaLinux', s: 'free rebuilds compatible with RHEL' },
      ], caption: 'Packages move from left to right as they become stable.' },
      side: { head: 'For this course', items: ['Use RHEL 10 with a free developer subscription, or Rocky Linux or AlmaLinux.', 'Commands, files and services are the same.', 'The RHCSA exam runs on RHEL.'] },
    },
    {
      type: 'cards', title: 'What the RHCSA exam is like',
      lead: 'Red Hat Certified System Administrator: a hands-on exam, not multiple choice.',
      cards: [
        { icon: 'LuMonitor', head: 'Performance based', text: 'You get live systems and a list of tasks. A script checks the end state.' },
        { icon: 'LuTimer', head: 'Timed', text: 'About 2.5 to 3 hours. Speed at the prompt matters as much as knowledge.', tone: 'warn' },
        { icon: 'LuRefreshCw', head: 'Must survive a reboot', text: 'Changes that vanish after a reboot score zero. Make them persistent.', tone: 'bad' },
        { icon: 'LuBookOpen', head: 'No internet', text: 'Only man pages and local docs. That is why we practise man from week 1.', tone: 'good' },
      ],
    },
    {
      type: 'table', title: 'RHCSA objective areas and where we cover them',
      head: ['Objective area', 'Examples', 'Weeks'],
      widths: [0.32, 0.48, 0.2],
      firstBold: true,
      rows: [
        ['1 Essential tools', 'Shell, files, links, archives, vim, man', '1–4'],
        ['4 Operate running systems', 'Boot, processes, logs, VMs', '1, 5–6'],
        ['5 Local storage', 'Partitions, LVM, swap', '7'],
        ['8 Users and groups', 'Accounts, passwords, sudo', '3'],
        ['2–3, 6–7, 9–10', 'Scripting, file systems, deployment, networking, security, containers', '8–15'],
      ],
      note: 'Objective numbers follow the published RHCSA objective list; check it again before you book the exam.',
    },
    // ---------------- Lecture 2 ----------------
    { type: 'divider', n: 2, icon: 'LuServer', topics: ['Why two virtual machines', 'Installing RHEL or a rebuild', 'Console and SSH access', 'Snapshots'] },
    {
      type: 'concept', title: 'The lab you will use all semester',
      lead: 'Two VMs on your laptop: one plays the server, the other the client.',
      bullets: [
        '**server**: runs services such as SSH, web and NFS.',
        '**client**: connects to the server, just like a user would.',
        'Both on a private network so they can reach each other by IP.',
        'Break things freely: a snapshot puts them back.',
      ],
      visual: { kind: 'boxes', nodes: [
        { id: 'h', x: 0, y: 0, w: 100, h: 14, t: 'Your laptop: VirtualBox, VMware or KVM', tone: 'soft' },
        { id: 's', x: 4, y: 36, w: 38, h: 32, t: 'server', s: '192.168.56.10 · 2 GB RAM', tone: 'acc', icon: 'LuServer' },
        { id: 'c', x: 58, y: 36, w: 38, h: 32, t: 'client', s: '192.168.56.11 · 2 GB RAM', icon: 'LuMonitor' },
      ], edges: [{ a: 'c', b: 's', t: 'ssh' }], caption: 'Addresses are examples; use the ones your hypervisor gives you.' },
    },
    {
      type: 'steps', title: 'Install the server VM',
      steps: [
        { icon: 'LuDownload', head: 'Get the ISO', text: 'RHEL 10 from the developer portal, or Rocky or AlmaLinux.' },
        { icon: 'LuSettings', head: 'Create the VM', text: '2 CPUs, 2 GB RAM, 20 GB disk, NAT plus host-only network.' },
        { icon: 'LuHardDrive', head: 'Install', text: 'Minimal or Server install; set the hostname; enable the network.' },
        { icon: 'LuKeyRound', head: 'Accounts', text: 'Set a root password and create your own user as administrator.' },
      ],
    },
    {
      type: 'code', title: 'First checks after the install', lang: 'bash', file: 'server console',
      code: `cat /etc/redhat-release   # which release?
hostnamectl               # host, kernel, arch
sudo hostnamectl set-hostname server.lab.example
ip -br addr               # IP addresses
systemctl status sshd     # running?
sudo dnf -y update        # update packages
sudo reboot`,
      points: ['Confirm the release and kernel before anything else.', 'ip -br addr gives a one-line summary per interface.', 'sshd must be running for remote access.', 'Repeat on the client with hostname client.lab.example.'],
    },
    {
      type: 'diagram', title: 'Reaching the VMs over SSH',
      visual: { kind: 'seq', actors: ['Your laptop', 'client VM', 'server VM'], msgs: [
        { a: 0, b: 1, t: 'ssh asha@192.168.56.11' },
        { a: 1, b: 0, t: 'host key fingerprint: accept once', dash: true },
        { a: 1, b: 2, t: 'ssh asha@192.168.56.10' },
        { a: 2, b: 1, t: 'password, then a shell on server', dash: true },
      ] },
      side: { head: 'Why SSH', items: ['Copy and paste works, unlike the VM console.', 'It is how you will manage real servers.', 'Week 10 adds key-based login.'] },
    },
    {
      type: 'compare', title: 'Console or SSH?', vs: true,
      cols: [
        { head: 'VM console', icon: 'LuMonitor', tone: 'warn', items: ['Works even when the network is broken', 'Needed to fix boot problems', 'No copy and paste, small window'] },
        { head: 'SSH session', icon: 'LuTerminal', tone: 'good', items: ['Your own terminal, resizable', 'Copy, paste and many tabs', 'Needs the network and sshd running'] },
      ],
      verdict: 'Work over SSH day to day. Keep the console for when SSH cannot reach the machine.',
    },
    {
      type: 'diagram', title: 'Snapshots: a safety net for every lab',
      visual: { kind: 'flow', steps: [
        { t: 'Clean install', s: 'snapshot: base', tone: 'good' },
        { t: 'Lab work', s: 'users, files, services' },
        { t: 'Something breaks', s: 'will not boot', tone: 'bad' },
        { t: 'Restore', s: 'back to base in a minute', tone: 'acc' },
      ] },
      side: { head: 'Good habits', items: ['Snapshot both VMs right after set-up.', 'Name snapshots by date and state.', 'Shut down the VM before taking one when you can.', 'Snapshots are not backups of your notes: keep those in Git.'] },
    },
    {
      type: 'mistakes', title: 'Lab set-up mistakes',
      items: [
        { bad: 'Giving the VM 512 MB of RAM and wondering why the installer hangs.', fix: 'Give at least 2 GB; close other apps while the lab runs.' },
        { bad: 'Using only NAT, so the two VMs cannot see each other.', fix: 'Add a host-only or internal network adapter to both.' },
        { bad: 'Working as root all the time.', fix: 'Log in as your own user and use sudo when needed.' },
        { bad: 'No snapshot, then a broken boot the night before a lab.', fix: 'Snapshot after set-up and before every risky change.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Which is a free rebuild that is compatible with RHEL?', options: ['Ubuntu', 'Rocky Linux', 'Debian', 'Arch Linux'], answer: 1, why: 'Rocky Linux and AlmaLinux are rebuilt from RHEL sources.' },
        { q: 'An RHCSA task works but is gone after a reboot. The score for it is:', options: ['Full marks', 'Half marks', 'Zero', 'Depends on the grader'], answer: 2, why: 'The exam checks the system after a reboot, so changes must persist.' },
      ],
    },
    // ---------------- Lecture 3 ----------------
    { type: 'divider', n: 3, icon: 'LuTerminal', topics: ['Commands, options and arguments', 'History and tab completion', 'Reading man pages and sections', 'The info pages and /usr/share/doc'] },
    {
      type: 'diagram', title: 'Reading a command line',
      visual: { kind: 'boxes', nodes: [
        { id: 'c', x: 0, y: 25, w: 22, h: 34, t: 'ls', s: 'command', tone: 'acc' },
        { id: 'o', x: 26, y: 25, w: 22, h: 34, t: '-l -h', s: 'options', tone: 'soft' },
        { id: 'a', x: 52, y: 25, w: 48, h: 34, t: '/etc /var/log', s: 'arguments: what to act on' },
      ], caption: 'Options change how a command behaves; arguments say what it works on.' },
      side: { head: 'Option styles', items: ['Short: -l -h, or combined -lh.', 'Long: --human-readable.', 'Some take a value: -n 5 or --lines=5.', 'Linux is case sensitive: -r and -R can differ.'] },
    },
    {
      type: 'code', title: 'Shell basics you will use every day', lang: 'bash', file: 'terminal',
      code: `whoami ; id                # who am I, which groups
date ; uptime              # time and load
ls -lh /etc/hosts          # long listing, human sizes
echo $SHELL $HOME          # environment variables
type ls cd                 # program, alias or built-in?

history | tail -5          # last five commands
!42                        # run command 42 again
!!                         # run the last command again
sudo !!                    # ...this time with sudo
Ctrl+R  then type  ssh     # search history backwards`,
      points: ['; runs commands one after another on one line.', 'type tells you if a command is a built-in or a program.', 'sudo !! repeats a command that failed for lack of permission.', 'Ctrl+R is the fastest way to find an old command.'],
    },
    {
      type: 'cards', title: 'Keys that make you fast at the prompt',
      cards: [
        { icon: 'LuArrowRightToLine', head: 'Tab', text: 'Completes commands, paths and even options. Press twice to see all choices.' },
        { icon: 'LuHistory', head: 'Up and Ctrl+R', text: 'Bring back earlier commands instead of retyping them.', tone: 'sky' },
        { icon: 'LuCircleStop', head: 'Ctrl+C', text: 'Stops the running command and returns the prompt.', tone: 'bad' },
        { icon: 'LuEraser', head: 'Ctrl+A, Ctrl+E, Ctrl+U', text: 'Jump to the start, the end, or clear the line.', tone: 'good' },
      ],
    },
    {
      type: 'keyidea', icon: 'LuBookOpen', title: 'Key idea',
      statement: 'In the exam and on real servers there is no search engine. The answer is already on the machine: man, info and /usr/share/doc.',
      sub: 'Learning to read a man page quickly is a skill worth more than memorising options.',
    },
    {
      type: 'table', title: 'man page sections',
      head: ['Section', 'Contains', 'Example'],
      widths: [0.16, 0.5, 0.34],
      rows: [
        ['1', 'User commands', '`man 1 passwd` (the command)'],
        ['5', 'File formats and configuration files', '`man 5 passwd` (/etc/passwd)'],
        ['8', 'System administration commands', '`man 8 useradd`'],
        ['7', 'Overviews and conventions', '`man 7 signal`'],
      ],
      note: 'The same name can exist in several sections. Ask for the section you need.',
    },
    {
      type: 'code', title: 'Finding answers on the system', lang: 'bash', file: 'terminal',
      code: `man ls                  # q quit, /word search
man -k password         # search summaries
man -k passwd | grep 8  # admin commands only
man 5 passwd            # the file format
ls --help | less        # short option list
info coreutils          # longer manuals
ls /usr/share/doc/      # docs per package
sudo mandb              # rebuild the man -k index`,
      points: ['man -k (or apropos) finds a command when you only know the topic.', 'Inside man: /word to search, n for next, q to quit.', 'The SYNOPSIS line shows required and optional parts.', 'If man -k finds nothing, rebuild the index with mandb.'],
    },
    {
      type: 'diagram', title: 'How to read a man page synopsis',
      visual: { kind: 'boxes', nodes: [
        { id: 's', x: 0, y: 0, w: 100, h: 22, t: 'useradd [options] LOGIN', tone: 'acc' },
        { id: 'a', x: 0, y: 48, w: 30, h: 30, t: 'useradd', s: 'type exactly' },
        { id: 'b', x: 35, y: 48, w: 30, h: 30, t: '[options]', s: 'square brackets: optional', tone: 'soft' },
        { id: 'c', x: 70, y: 48, w: 30, h: 30, t: 'LOGIN', s: 'capitals: replace with a value' },
      ], edges: [{ a: 's', b: 'a' }, { a: 's', b: 'b' }, { a: 's', b: 'c' }] },
      side: { head: 'Also look for', items: ['... means you may repeat it.', 'a | b means choose one.', 'EXAMPLES near the end: often the quickest help.', 'FILES lists the config files involved.'] },
    },
    {
      type: 'lab', title: 'Practice: 10 command drills', ref: 'L2–L3 practice', time: '2 lectures',
      goal: 'Finish with two working VMs and confidence at the prompt.',
      steps: [
        'Install the server and client VMs; set hostnames; snapshot both as base.',
        'From your laptop, SSH to the client, then from the client to the server.',
        'Complete the 10 command drills your trainer shares, using only man and --help for help.',
        'Find the man page section for /etc/shadow and the command that changes password ageing.',
      ],
      deliver: 'A screenshot of both SSH sessions and your drill answers in your lab notebook.',
      visual: { kind: 'terminal', title: 'client', lines: ['$ ssh asha@192.168.56.10', '[asha@server ~]$ hostname', 'server.lab.example', '[asha@server ~]$ man -k shadow'] },
    },
    {
      type: 'mistakes', title: 'Shell habits to fix early',
      items: [
        { bad: 'Typing long paths by hand and making typos.', fix: 'Press Tab after the first few letters every time.' },
        { bad: 'Searching the web for every option.', fix: 'Try --help, then man, then man -k: the exam allows only these.' },
        { bad: 'Pasting commands you do not understand as root.', fix: 'Read each part first; run as your user with sudo only where needed.' },
        { bad: 'Reading man 1 passwd when you wanted the file format.', fix: 'Ask for the section: man 5 passwd.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'You need the format of /etc/passwd. Which command?', options: ['man passwd', 'man 5 passwd', 'passwd --help', 'info passwd'], answer: 1, why: 'Section 5 holds file formats; plain man passwd opens section 1, the command.' },
        { q: 'You remember only that a command “lists open files”. How do you find it?', options: ['man open', 'man -k "open files"', 'history', 'help open'], answer: 1, why: 'man -k searches page summaries for the words you give.' },
      ],
    },
  ],
  recap: [
    'The kernel runs the hardware, the shell runs your commands, and a distribution packages both.',
    'RHEL, Rocky and AlmaLinux share commands; the RHCSA is a hands-on exam where changes must survive a reboot.',
    'Your lab is two VMs, server and client, on a private network, reached over SSH.',
    'Snapshot after set-up and before risky changes; restoring takes a minute.',
    'Use Tab, history and Ctrl+R for speed, and man, man -k and info for answers.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Create Red Hat Academy and developer accounts.', '10 command drills at the prompt.'] },
    { level: 'Core', items: ['Two working VMs reachable over SSH.', 'Snapshot both and note the IP addresses.'] },
    { level: 'Stretch', items: ['Explore man pages for 5 more commands.', 'Break a VM on purpose, then restore it from a snapshot.'] },
  ],
  next: {
    cards: [
      { icon: 'LuFolderTree', k: 'Next week', t: 'Files and archives: the hierarchy, file operations, links, tar and vim.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Environment check: both VMs running, reachable over SSH, snapshots taken.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Run ls / on the server and note five directories you do not recognise.' },
    ],
  },
};
