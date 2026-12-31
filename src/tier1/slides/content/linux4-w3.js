// Tier 1 · Linux (RHEL/Rocky, RHCSA-aligned), week 3: Users and permissions. Lectures 7–9.
module.exports = {
  weekTitle: 'Users and permissions',
  outcomes: [
    { icon: 'LuUsers', t: 'Create and manage users and groups with useradd, usermod, groupadd and passwd.' },
    { icon: 'LuFileText', t: 'Read /etc/passwd, /etc/shadow and /etc/group, and set password ageing with chage.' },
    { icon: 'LuLock', t: 'Set permissions with chmod (symbolic and octal), chown and umask.' },
    { icon: 'LuFolderLock', t: 'Build a shared team directory with the setgid bit and the sticky bit.' },
    { icon: 'LuShieldCheck', t: 'Grant limited admin rights with sudo and /etc/sudoers.d; lock and expire accounts.' },
  ],
  roadmap: [
    { icon: 'LuFolderTree', k: 'Week 2', t: 'Files and archives', s: 'FHS, file operations, links, tar, vim.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Users and permissions', s: 'Accounts, rwx, special bits, sudo, lab sign-off.' },
    { icon: 'LuSearch', k: 'Week 4', t: 'Text processing', s: 'grep, find, pipes, sed, awk, lab test.' },
    { icon: 'LuAward', k: 'Weeks 5–16', t: 'Admin to RHCSA', s: 'Processes, services, storage, networking, SELinux.' },
  ],
  body: [
    // ---------------- Lecture 7 ----------------
    { type: 'divider', n: 7, icon: 'LuUsers', topics: ['Users, UIDs and groups', 'The account files in /etc', 'Creating and changing users', 'Password ageing with chage'] },
    {
      type: 'cards', title: 'Three kinds of account',
      cards: [
        { icon: 'LuCrown', head: 'root (UID 0)', text: 'Can do anything. Log in as yourself and use sudo instead.', tone: 'warn' },
        { icon: 'LuCog', head: 'System accounts (UID 1–999)', text: 'Run services such as sshd and apache; no login shell.', tone: 'sky' },
        { icon: 'LuUser', head: 'Regular users (UID 1000+)', text: 'People. Each has a home directory and a primary group.', tone: 'good' },
        { icon: 'LuUsers', head: 'Groups', text: 'Share access: one primary group, any number of supplementary groups.' },
      ],
    },
    {
      type: 'diagram', title: 'Reading a line of /etc/passwd',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 30, w: 13, h: 40, t: 'asha', s: 'username', tone: 'acc' },
        { id: 'b', x: 15, y: 30, w: 8, h: 40, t: 'x', s: 'hash' },
        { id: 'c', x: 25, y: 30, w: 11, h: 40, t: '1001', s: 'UID', tone: 'soft' },
        { id: 'd', x: 38, y: 30, w: 11, h: 40, t: '1001', s: 'GID', tone: 'soft' },
        { id: 'e', x: 51, y: 30, w: 14, h: 40, t: 'Asha R', s: 'comment' },
        { id: 'f', x: 67, y: 30, w: 16, h: 40, t: '/home/asha', s: 'home', tone: 'soft' },
        { id: 'g', x: 85, y: 30, w: 15, h: 40, t: '/bin/bash', s: 'shell', tone: 'dark' },
      ], edges: [] },
      side: { head: 'Seven fields, colon-separated', items: ['Everyone can read /etc/passwd.', 'The x means the hash is in /etc/shadow (root only).', 'Groups live in /etc/group.', 'Never edit these by hand: use the commands.'] },
    },
    {
      type: 'code', title: 'Creating users and groups', lang: 'bash', file: 'terminal',
      code: `# a group for the team
sudo groupadd devteam

# a user with a comment, in devteam as a supplementary group
sudo useradd -c "Asha R" -G devteam asha
sudo passwd asha

# add an existing user to a group (-a appends!)
sudo usermod -aG devteam ravi

# check
id asha
getent group devteam`,
      points: ['useradd creates the home directory and a private group on RHEL.', '-G sets supplementary groups; -g sets the primary group.', 'usermod -G without -a removes all other groups.', 'id shows UID, GID and every group.'],
    },
    {
      type: 'table', title: 'User and group commands',
      head: ['Task', 'Command'],
      widths: [0.42, 0.58],
      rows: [
        ['Create a user', '`useradd -c "Name" -G group user`'],
        ['Set or change a password', '`passwd user`'],
        ['Change the login shell', '`usermod -s /sbin/nologin user`'],
        ['Add to a supplementary group', '`usermod -aG group user`'],
        ['Delete a user and their home', '`userdel -r user`'],
        ['Create or rename a group', '`groupadd name` / `groupmod -n new old`'],
      ],
      note: 'RHCSA objective 8: create, delete and modify local user accounts and groups.',
    },
    {
      type: 'code', title: 'Password ageing with chage', lang: 'bash', file: 'terminal',
      code: `# show the current policy for asha
sudo chage -l asha

# change at least every 90 days, warn 7 days before
sudo chage -M 90 -W 7 asha

# force a new password at next login
sudo chage -d 0 asha

# account stops working on a date
sudo chage -E 2027-06-30 asha

# defaults for NEW users: /etc/login.defs`,
      points: ['-M max days, -m min days, -W warning days.', '-d 0 makes the password expired now.', '-E sets the account expiry date.', 'Edit PASS_MAX_DAYS in /etc/login.defs for future users.'],
    },
    {
      type: 'quiz', questions: [
        { q: 'ravi is in groups wheel and qa. usermod -G devteam ravi leaves him in:', options: ['wheel, qa, devteam', 'devteam only', 'wheel and qa', 'No groups'], answer: 1, why: 'Without -a, -G replaces every supplementary group.' },
        { q: 'Where are password hashes stored?', options: ['/etc/passwd', '/etc/shadow', '/etc/group', '/home/user'], answer: 1, why: '/etc/shadow is readable only by root; /etc/passwd shows an x.' },
      ],
    },
    // ---------------- Lecture 8 ----------------
    { type: 'divider', n: 8, icon: 'LuLock', topics: ['Read, write and execute', 'Symbolic and octal chmod', 'Ownership and umask', 'Setgid and the sticky bit'] },
    {
      type: 'diagram', title: 'Reading permissions in ls -l',
      visual: { kind: 'boxes', nodes: [
        { id: 't', x: 0, y: 30, w: 10, h: 40, t: '-', s: 'type', tone: 'dark' },
        { id: 'u', x: 13, y: 30, w: 18, h: 40, t: 'rwx', s: 'user (owner)', tone: 'acc' },
        { id: 'g', x: 34, y: 30, w: 18, h: 40, t: 'r-x', s: 'group', tone: 'soft' },
        { id: 'o', x: 55, y: 30, w: 18, h: 40, t: 'r--', s: 'others' },
        { id: 'n', x: 76, y: 30, w: 24, h: 40, t: 'asha devteam', s: 'owner and group', tone: 'soft' },
      ], edges: [] },
      side: { head: 'How Linux decides', items: ['If you are the owner: use the user bits.', 'Else if you are in the group: group bits.', 'Else: the others bits.', 'Only the first match counts.'] },
    },
    {
      type: 'table', title: 'What r, w and x mean',
      head: ['Bit', 'On a file', 'On a directory'],
      widths: [0.14, 0.4, 0.46],
      rows: [
        ['r (4)', 'Read the contents', 'List the names inside (ls)'],
        ['w (2)', 'Change the contents', 'Create, delete or rename files inside'],
        ['x (1)', 'Run it as a program', 'Enter it (cd) and reach files inside'],
      ],
      note: 'Deleting a file needs w on the directory, not on the file. This surprises many students.',
    },
    {
      type: 'code', title: 'chmod: symbolic and octal', lang: 'bash', file: 'terminal',
      code: `# symbolic: who (u g o a), + - =, what (r w x)
chmod u+x deploy.sh         # owner can run it
chmod go-w report.txt       # no writes by group, others
chmod g=rx,o= shared/       # exact bits; none for others

# octal: add r=4, w=2, x=1 for each of u, g, o
chmod 755 deploy.sh         # rwx r-x r-x
chmod 640 notes.txt         # rw- r-- ---
chmod 600 ~/.ssh/id_ed25519 # private key: owner only

chmod -R g+w project/       # recursive`,
      points: ['Symbolic changes some bits and keeps the rest.', 'Octal sets all nine bits at once.', '7 = rwx, 6 = rw-, 5 = r-x, 4 = r--, 0 = ---.', 'Be careful with -R: it touches every file.'],
    },
    {
      type: 'stat', title: 'Common octal modes',
      lead: 'Learn these four by sight; they cover most real files.',
      stats: [
        { value: '755', label: 'scripts and directories: everyone reads, owner writes' },
        { value: '644', label: 'ordinary files: owner writes, others read' },
        { value: '600', label: 'secrets such as SSH keys' },
        { value: '2770', label: 'shared team directory with setgid' },
      ],
    },
    {
      type: 'code', title: 'Ownership and umask', lang: 'bash', file: 'terminal',
      code: `# change owner, group, or both
sudo chown ravi report.txt
sudo chown :devteam report.txt
sudo chown -R asha:devteam /srv/project

# umask removes bits from new files
umask             # 0022 for users on RHEL
touch a.txt       # 666 - 022 = 644
mkdir d           # 777 - 022 = 755

umask 027         # this shell: new files 640, dirs 750`,
      points: ['Only root can give a file to another user.', 'chgrp also changes the group.', 'New files start at 666, directories at 777, minus the umask.', 'Make a umask permanent in ~/.bashrc.'],
    },
    {
      type: 'diagram', title: 'A shared team directory',
      visual: { kind: 'boxes', nodes: [
        { id: 'd', x: 28, y: 0, w: 44, h: 26, t: '/srv/devteam', s: 'root:devteam  drwxrws--T  (2770 + sticky)', tone: 'acc' },
        { id: 'a', x: 0, y: 64, w: 30, h: 30, t: 'plan.md', s: 'asha:devteam', tone: 'soft' },
        { id: 'r', x: 35, y: 64, w: 30, h: 30, t: 'api.js', s: 'ravi:devteam', tone: 'soft' },
        { id: 'n', x: 70, y: 64, w: 30, h: 30, t: 'test.sh', s: 'neel:devteam', tone: 'soft' },
      ], edges: [{ a: 'd', b: 'a' }, { a: 'd', b: 'r' }, { a: 'd', b: 'n' }] },
      side: { head: 'Two special bits', items: ['setgid (2) on a directory: new files get the directory’s group.', 'Sticky (1): you can delete only your own files.', 'Together: everyone shares, nobody deletes others’ work.', '/tmp uses the sticky bit.'] },
    },
    {
      type: 'code', title: 'Build the shared directory', lang: 'bash', file: 'terminal',
      code: `sudo mkdir /srv/devteam
sudo chown root:devteam /srv/devteam
sudo chmod 2770 /srv/devteam      # setgid, rwx for group
sudo chmod +t /srv/devteam        # sticky bit

ls -ld /srv/devteam
# drwxrws--T. 2 root devteam 6 Feb  3 10:12 /srv/devteam

# test as two users
sudo -u asha touch /srv/devteam/plan.md
sudo -u ravi rm /srv/devteam/plan.md
# rm: Operation not permitted`,
      points: ['s in the group x position means setgid.', 'T (capital) means sticky without x for others.', 'This is the week’s practice task.', 'Setuid (4) on programs: know it exists, avoid setting it.'],
    },
    {
      type: 'mistakes', title: 'Permission mistakes',
      items: [
        { bad: 'chmod 777 to “fix” an access error.', fix: 'Find who needs access; give that group the bits it needs.' },
        { bad: 'chmod -R 644 on a directory tree.', fix: 'Directories need x: use chmod -R u=rwX,go=rX (capital X).' },
        { bad: 'Expecting group access before logging in again.', fix: 'New group membership applies at the next login (or newgrp).' },
        { bad: 'Forgetting w on the directory when a delete fails.', fix: 'Check ls -ld on the parent directory.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'chmod 640 file gives the group:', options: ['rw-', 'r--', 'r-x', '---'], answer: 1, why: '6 = rw- for the user, 4 = r-- for the group, 0 = --- for others.' },
        { q: 'To delete a file you need w on:', options: ['The file', 'The directory holding it', 'Both', 'Neither, as owner'], answer: 1, why: 'Deleting changes the directory’s list of names.' },
      ],
    },
    // ---------------- Lecture 9 ----------------
    { type: 'divider', n: 9, icon: 'LuShieldCheck', topics: ['Why sudo, not root', 'Files in /etc/sudoers.d', 'Switching users with su', 'Locking and expiring accounts'] },
    {
      type: 'keyidea', icon: 'LuShieldCheck', title: 'Least privilege',
      statement: 'Give each person and each service the smallest set of rights that lets them do their job, and nothing more.',
      sub: 'A mistake or a stolen password then does limited damage. RHCSA tasks and real audits both check for this.',
    },
    {
      type: 'compare', title: 'su vs sudo', vs: true,
      cols: [
        { head: 'su -', icon: 'LuKeyRound', tone: 'warn', items: ['Becomes another user (root by default)', 'Needs that user’s password', 'Everything after runs as root', 'No record of which commands ran'] },
        { head: 'sudo', icon: 'LuShieldCheck', tone: 'good', items: ['Runs one command with privileges', 'Needs your own password', 'Rights can be limited per command', 'Every command logged to the journal'] },
      ],
      verdict: 'On RHEL, members of the wheel group may use sudo for everything. Give narrower rights with files in /etc/sudoers.d.',
    },
    {
      type: 'code', title: 'Limited sudo rights in /etc/sudoers.d', lang: 'bash', file: 'terminal',
      code: `# full admin: join wheel
sudo usermod -aG wheel meera

# limited: devteam may only restart the web server
sudo visudo -f /etc/sudoers.d/devteam
#   %devteam ALL=(root) /usr/bin/systemctl restart httpd

# check what a user may run
sudo -l -U ravi

# syntax check every sudoers file
sudo visudo -c`,
      points: ['Always edit with visudo: it refuses a broken file.', 'A % before a name means a group.', 'Format: who where=(as whom) which commands.', 'A typo in sudoers can lock everyone out of sudo.'],
    },
    {
      type: 'code', title: 'Locking and expiring accounts', lang: 'bash', file: 'terminal',
      code: `# lock and unlock the password
sudo usermod -L neel
sudo usermod -U neel
sudo passwd -S neel        # shows LK when locked

# expire the account now (blocks SSH keys too)
sudo chage -E 0 neel

# service account that can never log in
sudo useradd -r -s /sbin/nologin backupsvc`,
      points: ['-L locks only the password; SSH keys still work.', 'chage -E 0 expires the whole account.', 'nologin shells for service accounts.', 'Lock, do not delete, when someone leaves: keep their files.'],
    },
    {
      type: 'lab', title: 'Lab sign-off: users and permissions', ref: 'L9 lab', time: '60 min',
      goal: 'Set up accounts and access for a three-person team on your Rocky VM.',
      steps: [
        'Create group devteam and users asha, ravi and neel; set passwords that expire every 90 days.',
        'Build /srv/devteam with setgid and the sticky bit; prove a user cannot delete another’s file.',
        'Let devteam restart httpd with sudo, and nothing else.',
        'Lock neel’s account and show the locked status.',
      ],
      deliver: 'Lab sign-off: show the instructor the directory listing, each user’s groups, the sudo rules and the locked account.',
      visual: { kind: 'terminal', title: 'rocky-vm', lines: ['$ ls -ld /srv/devteam', 'drwxrws--T. root devteam', '$ sudo -l -U ravi', '(root) /usr/bin/systemctl restart httpd', '$ sudo passwd -S neel', 'neel LK 2027-02-03'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'Why edit sudoers with visudo?', options: ['It is faster', 'It checks syntax before saving', 'Only it can open the file', 'It logs changes'], answer: 1, why: 'A syntax error can break sudo for everyone; visudo refuses to save it.' },
        { q: 'A directory is drwxrws---. What does the s mean?', options: ['Setuid', 'Sticky', 'Setgid: new files get the group', 'Shared mount'], answer: 2, why: 's in the group execute position is setgid.' },
      ],
    },
  ],
  recap: [
    'Accounts live in /etc/passwd, /etc/shadow and /etc/group; manage them with useradd, usermod and groupadd.',
    'usermod -aG adds a group; without -a you remove all the others.',
    'Permissions are rwx for user, group and others; set them with chmod (symbolic or octal) and chown.',
    'setgid plus the sticky bit make a safe shared directory.',
    'Use sudo with narrow rules in /etc/sudoers.d, edited only with visudo.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Create two users and a group.', 'Five chmod conversions between symbolic and octal.'] },
    { level: 'Core', items: ['Shared team directory with setgid and sticky bit.', 'Lab sign-off.'] },
    { level: 'Stretch', items: ['Password ageing rules for a team.', 'Five extra permission scenarios; limited sudo for a group.'] },
  ],
  next: {
    cards: [
      { icon: 'LuSearch', k: 'Next week', t: 'Text processing: less, grep, find, pipes and redirection, sed and awk, then a lab test.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Lab sign-off for users, permissions and sudo.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Look around /var/log on your VM: next week we search those files.' },
    ],
  },
};
