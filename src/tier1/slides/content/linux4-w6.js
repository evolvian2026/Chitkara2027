// Tier 1 · Linux (RHEL/Rocky, RHCSA-aligned), week 6: Software and logs. Lectures 16–18.
module.exports = {
  weekTitle: 'Software and logs',
  outcomes: [
    { icon: 'LuPackage', t: 'Install, remove, search and roll back software with dnf, and read its history.' },
    { icon: 'LuFileSearch', t: 'Query packages with rpm: which package owns a file, what a package installed.' },
    { icon: 'LuFolderCog', t: 'Configure a repository with a .repo file and GPG checking.' },
    { icon: 'LuBoxes', t: 'Install desktop apps with Flatpak, and the project stack (Node.js, PostgreSQL) from AppStream.' },
    { icon: 'LuScrollText', t: 'Search logs with journalctl, make the journal persistent, and keep time in sync with chrony.' },
  ],
  roadmap: [
    { icon: 'LuCpu', k: 'Week 5', t: 'Processes, services, boot', s: 'Signals, systemd, targets, recovery.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Software and logs', s: 'DNF, RPM, Flatpak, journald, chrony.' },
    { icon: 'LuHardDrive', k: 'Week 7', t: 'Local storage', s: 'Partitions, XFS, fstab by UUID, LVM, swap.' },
    { icon: 'LuShield', k: 'Weeks 8–16', t: 'Network to the exam', s: 'Networking, SELinux, containers, RHCSA.' },
  ],
  body: [
    // ---------------- Lecture 16 ----------------
    { type: 'divider', n: 16, icon: 'LuPackage', topics: ['Packages and repositories', 'dnf: install, remove, search, history', 'rpm queries', '.repo files and GPG keys'] },
    {
      type: 'diagram', title: 'How software reaches your machine',
      visual: { kind: 'flow', steps: [{ t: 'Repository', s: 'BaseOS, AppStream' }, { t: 'Metadata', s: 'what exists, versions' }, { t: 'dnf', s: 'resolves dependencies' }, { t: 'rpm', s: 'installs files' }, { t: 'RPM database', s: 'what is installed' }] },
      side: { head: 'The two tools', items: ['rpm installs one file and checks nothing else.', 'dnf finds packages, pulls in dependencies, checks signatures.', 'BaseOS: the core OS. AppStream: apps, languages, databases.', 'Use dnf for installs; use rpm to ask questions.'] },
    },
    {
      type: 'code', title: 'Everyday dnf', lang: 'bash', file: 'rocky-vm',
      code: `dnf search nginx                  # find by name or summary
dnf info nginx                    # version, repo, size
sudo dnf install -y nginx
sudo dnf remove -y nginx
sudo dnf upgrade                  # everything
dnf provides /usr/bin/semanage    # which package gives this file?
dnf repolist                      # enabled repositories

dnf history                       # every transaction, numbered
dnf history info 7
sudo dnf history undo 7           # roll back transaction 7`,
      codeW: 8.4,
      points: ['dnf provides finds a missing command’s package.', 'history undo reverses an install or removal.', 'dnf group list / group install for bundles.', '-y answers yes; leave it off while learning.'],
    },
    {
      type: 'code', title: 'Asking questions with rpm', lang: 'bash', file: 'rocky-vm',
      code: `rpm -qa | grep -i ssh             # installed packages
rpm -qi openssh-server            # details
rpm -ql openssh-server            # every file it installed
rpm -qc openssh-server            # only its config files
rpm -qf /etc/ssh/sshd_config      # which package owns this file?
rpm -qd openssh-server            # its documentation

rpm -K package.rpm                # check its signature
rpm -V openssh-server             # changed since install?`,
      codeW: 8.2,
      points: ['-q queries the RPM database.', '-qf answers “where did this file come from?”.', '-qc finds config files to edit.', '-V shows files that differ from the package.'],
    },
    {
      type: 'code', title: 'A repository file', lang: 'bash', file: '/etc/yum.repos.d/lab.repo',
      code: `[lab-baseos]
name=Lab BaseOS
baseurl=http://repo.lab.example/rhel10/BaseOS
enabled=1
gpgcheck=1
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-redhat-release

[lab-appstream]
name=Lab AppStream
baseurl=http://repo.lab.example/rhel10/AppStream
enabled=1
gpgcheck=1
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-redhat-release`,
      points: ['One file can hold several repositories.', 'gpgcheck=1: refuse packages that are not signed.', 'Or: dnf config-manager --add-repo URL.', 'Then dnf repolist to confirm.'],
    },
    {
      type: 'keyidea', icon: 'LuShieldCheck', title: 'Signed packages are why you can trust dnf',
      statement: 'Every RHEL package is signed. With gpgcheck=1, dnf refuses anything whose signature does not match a key you imported.',
      sub: 'Turning the check off to “make it work” means installing whatever a mirror or attacker sends you.',
    },
    {
      type: 'mistakes', title: 'Package mistakes we see most',
      items: [
        { bad: 'gpgcheck=0 to “make it work”.', fix: 'Import the right key; keep checking on.' },
        { bad: 'rpm -i for a package with dependencies.', fix: 'sudo dnf install ./package.rpm resolves them.' },
        { bad: 'Downloading binaries from random sites.', fix: 'Use the official repositories first.' },
        { bad: 'A typo in baseurl.', fix: 'dnf repolist -v and dnf clean all, then retry.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'semanage: command not found. Fastest way to learn which package provides it?', options: ['rpm -qa', 'dnf provides */semanage', 'dnf history', 'rpm -qc semanage'], answer: 1, why: 'dnf provides searches the repositories for the file.' },
        { q: 'Which command shows the package that installed /etc/chrony.conf?', options: ['rpm -ql /etc/chrony.conf', 'rpm -qf /etc/chrony.conf', 'dnf info chrony.conf', 'rpm -qi /etc'], answer: 1, why: 'rpm -qf maps a file back to its package.' },
      ],
    },
    // ---------------- Lecture 17 ----------------
    { type: 'divider', n: 17, icon: 'LuBoxes', topics: ['Flatpak remotes and apps', 'Installing Node.js', 'Installing and starting PostgreSQL', 'Checking the project stack'] },
    {
      type: 'compare', title: 'RPM packages vs Flatpak apps',
      cols: [
        { head: 'RPM (dnf)', icon: 'LuPackage', tone: 'acc', items: ['Part of the OS, shared libraries', 'Servers, tools, languages, databases', 'Updated with the system', 'Needs root to install'] },
        { head: 'Flatpak', icon: 'LuBoxes', tone: 'sky', items: ['Desktop apps in a sandbox', 'Bundles its own runtime', 'Same app on any distribution', 'Can install per user (--user)'] },
      ],
      verdict: 'Servers and the project stack come from dnf; desktop apps can come from Flatpak.',
    },
    {
      type: 'code', title: 'Flatpak in practice', lang: 'bash', file: 'rocky-vm',
      code: `sudo dnf install -y flatpak
flatpak remote-add --if-not-exists flathub \\
  https://dl.flathub.org/repo/flathub.flatpakrepo
flatpak remotes                       # configured remotes

flatpak search calculator
flatpak install -y flathub org.gnome.Calculator
flatpak list --app
flatpak run org.gnome.Calculator
flatpak update
flatpak uninstall org.gnome.Calculator`,
      points: ['A remote is Flatpak’s repository.', 'Apps are named in reverse-DNS form.', 'RHCSA may ask you to add a remote and install an app.', '--user installs only for you, no sudo.'],
    },
    {
      type: 'code', title: 'Installing the project stack from AppStream', lang: 'bash', file: 'rocky-vm',
      code: `sudo dnf install -y nodejs npm git
node --version; npm --version

sudo dnf install -y postgresql-server postgresql
sudo postgresql-setup --initdb            # create the data directory
sudo systemctl enable --now postgresql
sudo -u postgres psql -c "SELECT version();"

sudo -u postgres createuser --pwprompt notes
sudo -u postgres createdb -O notes notesdb`,
      codeW: 8.4,
      points: ['Both come from AppStream: no third-party repos.', 'initdb only once, before the first start.', 'enable --now from week 5.', 'A database user per app, never postgres itself.'],
    },
    {
      type: 'steps', title: 'Is the stack really working?',
      steps: [
        { icon: 'LuTerminal', head: 'Versions', text: 'node --version and psql --version print versions.' },
        { icon: 'LuActivity', head: 'Service', text: 'systemctl is-active postgresql says active.' },
        { icon: 'LuPlug', head: 'Port', text: 'ss -tlnp shows 5432 listening on localhost.' },
        { icon: 'LuDatabase', head: 'Login', text: 'psql -U notes -h localhost notesdb connects.' },
      ],
    },
    {
      type: 'table', title: 'Where things live after installing',
      head: ['What', 'Path', 'Why it matters'],
      widths: [0.22, 0.42, 0.36],
      firstBold: true,
      rows: [
        ['PostgreSQL data', '/var/lib/pgsql/data', 'Back this up; owned by postgres'],
        ['PostgreSQL config', '/var/lib/pgsql/data/postgresql.conf', 'Listen address, memory'],
        ['Client auth rules', '/var/lib/pgsql/data/pg_hba.conf', 'Who may log in, and how'],
        ['Node.js binary', '/usr/bin/node', 'Used in ExecStart of your unit'],
        ['Global npm packages', '/usr/local/lib/node_modules', 'Avoid: install per project'],
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'Why run postgresql-setup --initdb before starting PostgreSQL?', options: ['It installs the package', 'It creates the empty data directory the server needs', 'It opens the firewall', 'It sets the root password'], answer: 1, why: 'The service cannot start without an initialised data directory.' },
        { q: 'A desktop calculator app is best installed with:', options: ['rpm -i', 'Flatpak', 'npm', 'pip'], answer: 1, why: 'Flatpak is designed for sandboxed desktop apps.' },
      ],
    },
    // ---------------- Lecture 18 ----------------
    { type: 'divider', n: 18, icon: 'LuScrollText', topics: ['journalctl', 'A persistent journal', 'rsyslog and /var/log', 'chrony time sync'] },
    {
      type: 'diagram', title: 'Where log messages go',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 8, w: 24, h: 22, t: 'Services', s: 'stdout, stderr' },
        { id: 'k', x: 0, y: 39, w: 24, h: 22, t: 'Kernel', s: 'dmesg messages' },
        { id: 'l', x: 0, y: 70, w: 24, h: 22, t: 'logger / syslog()', s: 'apps and scripts' },
        { id: 'j', x: 36, y: 34, w: 26, h: 32, t: 'systemd-journald', s: 'binary journal', tone: 'acc' },
        { id: 'r', x: 74, y: 14, w: 26, h: 30, t: 'rsyslog', s: 'text files in /var/log', tone: 'dark' },
        { id: 'q', x: 74, y: 56, w: 26, h: 30, t: 'journalctl', s: 'search and filter' },
      ], edges: [{ a: 'a', b: 'j' }, { a: 'k', b: 'j' }, { a: 'l', b: 'j' }, { a: 'j', b: 'r', t: 'forwards' }, { a: 'j', b: 'q', t: 'reads' }] },
      side: { head: 'Two systems, working together', items: ['journald collects everything first.', 'rsyslog writes classic text files.', '/var/log/messages: general; /var/log/secure: logins.', 'journalctl reads the journal directly.'] },
    },
    {
      type: 'code', title: 'Finding the right lines with journalctl', lang: 'bash', file: 'rocky-vm',
      code: `journalctl -u sshd                  # one service
journalctl -u notes-api -f          # follow live, like tail -f
journalctl -b                       # this boot only
journalctl -b -1                    # previous boot
journalctl -p err                   # priority err and worse
journalctl --since "10 min ago"
journalctl --since today -u httpd -p warning
journalctl _PID=4821
journalctl -o verbose -n 1          # all fields, last entry`,
      codeW: 8.4,
      points: ['Combine filters: unit, boot, priority, time.', 'Priorities: emerg, alert, crit, err, warning, notice, info, debug.', '-f is how you watch a service start.', '-b -1 needs a persistent journal.'],
    },
    {
      type: 'code', title: 'Make the journal survive reboots', lang: 'bash', file: 'rocky-vm',
      code: `sudo mkdir -p /etc/systemd/journald.conf.d
sudo tee /etc/systemd/journald.conf.d/persistent.conf <<'EOF'
[Journal]
Storage=persistent
SystemMaxUse=500M
EOF
sudo systemctl restart systemd-journald

ls /var/log/journal/              # a folder per machine ID
journalctl --list-boots           # older boots now kept
journalctl --disk-usage`,
      points: ['By default the journal may live in /run and vanish at reboot.', 'Storage=persistent writes to /var/log/journal.', 'A drop-in file survives package updates.', 'SystemMaxUse caps the disk space.'],
    },
    {
      type: 'code', title: 'rsyslog: classic text logs', lang: 'bash', file: 'rocky-vm',
      code: `# /etc/rsyslog.d/notes.conf
local0.*    /var/log/notes-api.log

sudo systemctl restart rsyslog
logger -p local0.info "notes-api: backup finished"
tail -n 3 /var/log/notes-api.log

sudo tail -f /var/log/secure        # logins and sudo
sudo grep -i fail /var/log/messages | tail`,
      points: ['facility.priority  destination.', 'local0 to local7 are free for your own apps.', 'logger sends a test message from the shell.', 'Log rotation: /etc/logrotate.d/.'],
    },
    {
      type: 'code', title: 'chrony: keeping time in sync', lang: 'bash', file: 'rocky-vm',
      code: `timedatectl                          # time, zone, NTP status
sudo timedatectl set-timezone Asia/Kolkata

# /etc/chrony.conf: use the lab time server
server time.lab.example iburst

sudo systemctl restart chronyd
chronyc sources -v                   # ^* marks the server in use
chronyc tracking                     # offset from true time`,
      codeW: 8.2,
      points: ['Wrong time breaks TLS, logins and log order.', 'iburst syncs fast at start-up.', '^* in chronyc sources = synchronised.', 'RHCSA task: point chrony at a given server.'],
    },
    {
      type: 'mistakes', title: 'Log and time mistakes we see most',
      items: [
        { bad: 'Reading all of /var/log/messages.', fix: 'Filter: journalctl -u, -p, --since.' },
        { bad: 'Editing the packaged journald.conf.', fix: 'Use a drop-in in journald.conf.d.' },
        { bad: 'Changing chrony.conf without restarting.', fix: 'systemctl restart chronyd, then chronyc sources.' },
        { bad: 'Debugging with the wrong time zone.', fix: 'Check timedatectl first.' },
      ],
    },
    {
      type: 'lab', title: 'Install the stack, keep the logs', ref: 'L17–18 practice', time: '75 min',
      goal: 'The VM runs Node.js and PostgreSQL from AppStream, keeps its journal across reboots, and syncs time with the lab server.',
      steps: [
        'Configure lab.repo with gpgcheck=1; confirm with dnf repolist.',
        'Install Node.js and PostgreSQL; initdb, enable --now, create the notes user and database.',
        'Make the journal persistent; reboot; show journalctl -b -1 works.',
        'Point chrony at the lab server; show ^* in chronyc sources.',
      ],
      deliver: 'Lab sign-off: working stack, persistent journal, chrony synchronised.',
      visual: { kind: 'terminal', title: 'rocky-vm', lines: ['$ systemctl is-active postgresql', 'active', '$ journalctl --list-boots | wc -l', '3', '$ chronyc sources | tail -1', '^* time.lab.example  2  6'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Show only errors from the notes-api service since this boot:', options: ['journalctl -u notes-api -b -p err', 'journalctl -f', 'tail /var/log/secure', 'dmesg | grep err'], answer: 0, why: 'Unit, boot and priority filters combined.' },
        { q: 'In chronyc sources, what does ^* mean?', options: ['The server is unreachable', 'The server is currently used for synchronisation', 'A new server', 'Time is wrong'], answer: 1, why: '* marks the selected source.' },
      ],
    },
  ],
  recap: [
    'dnf installs and resolves dependencies; dnf history undo rolls back.',
    'rpm -qf, -ql and -qc answer which package, which files, which config.',
    'Repositories are .repo files with gpgcheck=1; Flatpak covers sandboxed desktop apps.',
    'journalctl filters by unit, boot, priority and time; a drop-in makes it persistent.',
    'chrony keeps time right: server line, restart, then check ^* in chronyc sources.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Find the owner of 5 files with rpm -qf.', 'Undo one dnf transaction.'] },
    { level: 'Core', items: ['Install Node.js and PostgreSQL.', 'Persistent journal and chrony.'] },
    { level: 'Stretch', items: ['A logrotate rule for notes-api.log.', 'A local repository with createrepo.'] },
  ],
  next: {
    cards: [
      { icon: 'LuHardDrive', k: 'Next week', t: 'Local storage: partitions, XFS and ext4, fstab by UUID, LVM and swap.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Lab sign-off: project stack installed and a persistent journal.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Add a second 5 GB virtual disk to your VM; we partition it next week.' },
    ],
  },
};
