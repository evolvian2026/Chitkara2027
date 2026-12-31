// Linux Administration, week 3: Users, groups and sudo. Sessions 6–8.
module.exports = {
  weekTitle: 'Users, sudo and permissions',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Complete lab assessment 2: editing, finding, linking, piping and archiving files with a full command log.' },
    { icon: 'LuKeyRound', t: 'Set passwords and password ageing with passwd and chage, and lock and unlock accounts.' },
    { icon: 'LuShieldCheck', t: 'Explain su vs sudo, edit sudoers safely with visudo, and grant one user limited rights.' },
    { icon: 'LuLockKeyhole', t: 'Read a permission string, and change modes with chmod in symbolic and octal form.' },
    { icon: 'LuUserCog', t: 'Change ownership with chown and chgrp, and predict default permissions from the umask.' },
  ],
  roadmap: [
    { icon: 'LuFileSearch', k: 'Week 2', t: 'Files, redirection and users', s: 'find, pipes, tar, Vim, and the account files.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Users, sudo and permissions', s: 'Lab assessment 2, passwords, sudo, chmod, chown and umask.' },
    { icon: 'LuShieldHalf', k: 'Week 4', t: 'Special permissions and packages', s: 'Lab assessment 3, SUID, SGID, sticky bit, ACLs and apt.' },
    { icon: 'LuCpu', k: 'Week 5', t: 'Processes and services', s: 'ps, top, signals, systemd and the ST1 syllabus.' },
  ],
  body: [
    // ---------------- Session 6 ----------------
    { type: 'divider', n: 6, icon: 'LuClipboardCheck', topics: ['What lab assessment 2 checks', 'Editing with Vim or Nano', 'Finding, linking and piping', 'Archiving and restoring a directory'] },
    {
      type: 'lab', title: 'Lab assessment 2: files, editors, redirection and archives', ref: 'Lab 2 · hours 7–8', time: '2 hours',
      goal: 'Show that you can manage files from the command line, with a log of every step.',
      steps: [
        'Start a log with script. Create report.txt in Vim, add five lines, save; fix one line in Nano.',
        'Find files under /etc changed in the last 7 days and files over 1 MB under /var; save both lists.',
        'Create a hard link and a symbolic link to report.txt; show the difference with ls -li.',
        'Archive your project folder to a .tar.gz, extract it to /tmp/restore and compare with diff -r.',
      ],
      deliver: 'Command log, both find lists and the archive; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Restore check', lines: ['$ tar -czf proj.tar.gz project/', '$ mkdir -p /tmp/restore', '$ tar -xzf proj.tar.gz -C /tmp/restore', '$ diff -r project /tmp/restore/project', '$ echo $?', '0'] },
    },
    {
      type: 'code', title: 'The assessment tasks as commands', lang: 'bash', file: 'terminal',
      code: `script -a lab2-$(whoami).log
vim report.txt              # i: insert; Esc :wq: save
nano report.txt             # Ctrl+O save; Ctrl+X exit

find /etc -type f -mtime -7 2>/dev/null > recent.txt
find /var -type f -size +1M 2>/dev/null | tee var-big.txt

ln report.txt report.hard
ln -s report.txt report.soft
ls -li report*              # compare inode numbers

tar -czf proj.tar.gz project/
tar -tzf proj.tar.gz | head # list before extracting
exit`,
      points: ['`2>/dev/null` hides “Permission denied” noise, so the list stays clean.', '`tee` shows the output and saves it at the same time.', 'A hard link shares the inode number; a symbolic link has its own.'],
    },
    {
      type: 'compare', title: 'Hard links and symbolic links', vs: true,
      cols: [
        { head: 'Hard link', icon: 'LuLink', tone: 'sky', items: ['Another name for the same inode', 'Same inode number in ls -li', 'Still works if the original name is deleted', 'Same file system only; not for directories'] },
        { head: 'Symbolic link', icon: 'LuExternalLink', tone: 'acc', items: ['A small file holding a path', 'Its own inode; shown as l in ls -l', 'Breaks (dangles) if the target is deleted', 'Can cross file systems and point to directories'] },
      ],
      verdict: 'Use symbolic links for shortcuts and versions (current → app-2.1); hard links are rare in daily admin work.',
    },
    {
      type: 'table', title: 'find tests the assessment uses',
      head: ['Test', 'Matches', 'Example'],
      widths: [0.2, 0.42, 0.38],
      rows: [
        ['-name', 'File name, with wildcards (quote them)', '`find ~ -name "*.log"`'],
        ['-type', 'f file, d directory, l link', '`find /etc -type l`'],
        ['-size', '+ bigger than, - smaller than', '`find /var -size +1M`'],
        ['-mtime', 'Modified n days ago (-7: within 7 days)', '`find /etc -mtime -7`'],
        ['-user', 'Owned by a user', '`find /home -user asha`'],
        ['-exec', 'Run a command on each match', '`find . -name "*.tmp" -exec rm {} \\;`'],
      ],
    },
    {
      type: 'cards', title: 'What the trainer checks',
      cards: [
        { icon: 'LuFileText', head: 'Complete log', text: 'Every task appears in order, with its output.' },
        { icon: 'LuFilter', head: 'Clean lists', text: 'The find results are correct and free of error lines.', tone: 'sky' },
        { icon: 'LuLink2', head: 'Links explained', text: 'You can show and explain the inode numbers.', tone: 'good' },
        { icon: 'LuArchiveRestore', head: 'Verified restore', text: 'diff -r prints nothing: the copy matches.', tone: 'warn' },
      ],
    },
    {
      type: 'mistakes', title: 'Slips that cost marks in assessment 2',
      items: [
        { bad: '`find / -name *.conf` without quotes matches files in the current folder first.', fix: 'Quote the pattern: `-name "*.conf"`.' },
        { bad: 'Extracting the archive on top of the original and calling it restored.', fix: 'Extract into a new folder with `-C /tmp/restore`, then compare.' },
        { bad: 'Closing the terminal before typing `exit`, so the log is cut short.', fix: 'Always end `script` with `exit`, then check the log with `less`.' },
      ],
    },

    // ---------------- Session 7 ----------------
    { type: 'divider', n: 7, icon: 'LuKeyRound', topics: ['Setting passwords with passwd and chage', 'Password ageing fields', 'Locking and unlocking accounts', 'Comparing su and sudo; visudo'] },
    {
      type: 'code', title: 'Set passwords and ageing', lang: 'bash', file: 'terminal',
      code: `sudo passwd asha                # set or reset
passwd                          # change your own

sudo chage -M 90 -m 1 -W 7 asha # max, min, warn
sudo chage -E 2027-06-30 asha   # account expiry
sudo chage -d 0 asha            # change at next login
sudo chage -l asha              # show settings`,
      points: ['`-M` maximum days a password is valid; `-m` minimum days before it can change again.', '`-W` days of warning before it expires.', '`-d 0` marks the password as expired: good for new accounts.'],
    },
    {
      type: 'diagram', title: 'Reading chage -l',
      visual: { kind: 'terminal', title: 'sudo chage -l asha', lines: ['Last password change                : Jan 25, 2027', 'Password expires                    : Apr 25, 2027', 'Password inactive                   : never', 'Account expires                     : Jun 30, 2027', 'Minimum number of days between change : 1', 'Maximum number of days between change : 90', 'Number of days of warning before expiry : 7'] },
      side: { head: 'Where it is stored', items: ['These values are fields 3 to 8 of the user’s line in /etc/shadow.', 'Dates are stored as days since 1 Jan 1970.', 'Password expiry forces a change; account expiry blocks the login completely.'] },
    },
    {
      type: 'table', title: 'Locking, unlocking and disabling accounts',
      head: ['Command', 'Effect', 'Check with'],
      widths: [0.3, 0.42, 0.28],
      rows: [
        ['`sudo usermod -L asha`', 'Puts ! before the hash: password login fails', '`sudo passwd -S asha` (L)'],
        ['`sudo usermod -U asha`', 'Removes the !: login works again', '`sudo passwd -S asha` (P)'],
        ['`sudo chage -E 0 asha`', 'Expires the account: no login of any kind', '`sudo chage -l asha`'],
        ['`sudo usermod -s /usr/sbin/nologin asha`', 'No interactive shell', '`getent passwd asha`'],
      ],
      note: 'A locked password does not stop SSH key logins. To block a leaver completely, expire the account too.',
    },
    {
      type: 'compare', title: 'su and sudo', vs: true,
      cols: [
        { head: 'su', icon: 'LuUserRound', tone: 'sky', items: ['Switch to another user, root by default', 'Asks for the target user’s password', 'Everything after runs as that user', '`su -` loads the target’s full login environment'] },
        { head: 'sudo', icon: 'LuShieldCheck', tone: 'acc', items: ['Run one command as root (or another user)', 'Asks for your own password', 'Rules in /etc/sudoers say who may run what', 'Every command is logged with your name'] },
      ],
      verdict: 'Ubuntu locks the root password and uses sudo: no shared root password, and a record of who did what.',
    },
    {
      type: 'code', title: 'Granting limited sudo rights', lang: 'bash', file: '/etc/sudoers.d/helpdesk',
      code: `# edit only with:  sudo visudo -f /etc/sudoers.d/helpdesk

# user  hosts=(as user)  commands
asha    ALL=(root)  /usr/bin/systemctl restart nginx

# a group: names start with %
%helpdesk ALL=(root) /usr/bin/passwd, /usr/sbin/usermod -U *

# full rights (the Ubuntu default for the sudo group)
%sudo   ALL=(ALL:ALL)  ALL`,
      points: ['visudo checks the syntax before saving: a typo cannot lock everyone out.', 'Always give full paths to commands.', 'List only what the job needs; `sudo -l` shows a user what they may run.'],
    },
    {
      type: 'mistakes', title: 'Password and sudo mistakes',
      items: [
        { bad: 'Editing /etc/sudoers with nano and saving a syntax error.', fix: 'Use visudo. If it is too late, boot to recovery mode and fix the file.' },
        { bad: 'Giving a user `ALL` because one command did not work.', fix: 'Add the exact command with its full path; check with `sudo -l -U user`.' },
        { bad: 'Locking a leaver’s password and assuming they are locked out.', fix: 'Also expire the account (`chage -E 0`) and remove their SSH keys.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which command forces asha to change her password at the next login?', options: ['passwd -l asha', 'chage -d 0 asha', 'usermod -L asha', 'chage -M 0 asha'], answer: 1, why: 'Setting the last-change date to 0 marks the password as expired.' },
      { q: 'Why edit sudo rules with visudo?', options: ['It is the only editor allowed', 'It checks the syntax before saving', 'It encrypts the file', 'It restarts sudo'], answer: 1, why: 'A broken sudoers file can remove everyone’s admin access.' },
    ] },

    // ---------------- Session 8 ----------------
    { type: 'divider', n: 8, icon: 'LuLockKeyhole', topics: ['Owner, group and others', 'Read, write and execute on directories', 'Symbolic and octal modes with chmod', 'Ownership with chown and chgrp; umask'] },
    {
      type: 'diagram', title: 'Reading a permission string',
      visual: { kind: 'array', rows: [
        { label: 'deploy.sh', values: ['-', 'r', 'w', 'x', 'r', '-', 'x', '-', '-', '-'], hot: [1, 2, 3], indices: false,
          pointers: [{ i: 0, t: 'type' }, { i: 2, t: 'owner' }, { i: 5, t: 'group' }, { i: 8, t: 'others' }] },
      ], caption: 'ls -l shows: -rwxr-x--- 1 asha dev 2048 Feb 1 deploy.sh' },
      side: { head: 'How Linux decides', items: ['Type: - file, d directory, l link.', 'If you are the owner, only the owner bits apply.', 'Else, if you are in the group, only the group bits apply.', 'Otherwise, the others bits apply. root bypasses most checks.'] },
    },
    {
      type: 'table', title: 'r, w and x mean different things on directories',
      head: ['Bit', 'On a file', 'On a directory'],
      widths: [0.14, 0.38, 0.48],
      rows: [
        ['r', 'Read the contents', 'List the names inside (ls)'],
        ['w', 'Change the contents', 'Create, delete or rename files inside'],
        ['x', 'Run it as a program', 'Enter it (cd) and reach files inside'],
      ],
      note: 'Deleting a file needs w on the directory, not on the file. That is why the sticky bit exists (week 4).',
    },
    {
      type: 'diagram', title: 'Octal modes: add up the bits',
      visual: { kind: 'grid', colHead: ['r = 4', 'w = 2', 'x = 1', 'total'], rowHead: ['owner', 'group', 'others'], rows: [['r', 'w', 'x', 7], ['r', '-', 'x', 5], ['-', '-', '-', 0]], hot: [[0, 3], [1, 3], [2, 3]], caption: 'rwxr-x--- = 750' },
      side: { head: 'Modes to know', items: ['**644** rw-r--r--: ordinary files.', '**755** rwxr-xr-x: scripts and directories.', '**600** rw-------: private keys, secrets.', '**700** rwx------: a private directory.', 'Avoid **777**: anyone can change or replace it.'] },
    },
    {
      type: 'code', title: 'chmod: symbolic and octal', lang: 'bash', file: 'terminal',
      code: `chmod 750 deploy.sh          # rwxr-x---
chmod u+x script.sh          # add execute for the owner
chmod go-w notes.txt         # remove write from group, others
chmod a=r,u+w file.txt       # everyone read, owner also write
chmod -R g+rX project/       # X: execute only on directories

ls -l deploy.sh
stat -c "%A %a %U:%G %n" deploy.sh`,
      points: ['Symbolic: who (u, g, o, a), then + − =, then r w x.', 'Octal sets all nine bits at once.', 'Capital X adds execute to directories but not to plain files.'],
    },
    {
      type: 'code', title: 'Changing owner and group', lang: 'bash', file: 'terminal',
      code: `sudo chown asha report.txt          # new owner
sudo chown asha:dev report.txt      # owner and group
sudo chgrp dev report.txt           # group only
sudo chown -R www-data:www-data /var/www/site

id asha                             # groups asha belongs to
newgrp dev                          # switch primary group now`,
      points: ['Only root can give a file away to another user.', 'An owner may change the group to one they belong to.', 'Group membership changes apply at the next login (or with newgrp).'],
    },
    {
      type: 'stat', title: 'umask: permissions taken away from new files',
      lead: 'New files start at 666 and new directories at 777. The umask removes bits.',
      stats: [
        { value: '022', label: 'The usual umask: remove write for group and others.' },
        { value: '644', label: 'A new file: 666 minus 022.' },
        { value: '755', label: 'A new directory: 777 minus 022.' },
        { value: '077', label: 'A private umask: files 600, directories 700.' },
      ],
      note: 'Type umask to see yours; set it in ~/.bashrc. Strictly, the umask bits are masked off, not subtracted, but subtraction gives the same answer for these values.',
    },
    {
      type: 'mistakes', title: 'Permission mistakes',
      items: [
        { bad: '`chmod -R 777` to make an error go away.', fix: 'Find who needs access, then set the owner or group and a tight mode.' },
        { bad: 'A script with 644 fails with “Permission denied”.', fix: 'It needs execute: `chmod u+x script.sh`, or run it with `bash script.sh`.' },
        { bad: 'Users cannot open files inside a directory that has r but no x.', fix: 'Directories need x to be entered: use 755 or `g+rX`.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'What is the octal mode of rwxr-x--x?', options: ['751', '755', '741', '711'], answer: 0, why: 'rwx = 7, r-x = 5, --x = 1.' },
      { q: 'With umask 027, what permissions does a new file get?', options: ['640', '750', '644', '600'], answer: 0, why: '666 with 027 masked off: rw-r----- = 640.' },
    ] },
    {
      type: 'lab', title: 'Lab 3: a small department', ref: 'Lab 3 · T5–T6', time: '2 hours',
      goal: 'Set up users, groups, ageing, sudo rights and permissions for a three-person team.',
      steps: [
        'Create group finance and users ravi, meera and john; add all three to finance.',
        'Set 90-day password ageing with a 7-day warning; force a change at first login.',
        'Lock john’s account, check with passwd -S, then unlock it. Let meera restart cron only.',
        'Make /srv/finance owned by root:finance with mode 770; test access as each user.',
      ],
      deliver: 'Command log and screenshots of id, chage -l and ls -ld; trainer sign-off. This is what lab assessment 3 marks.',
      visual: { kind: 'icons', cols: 2, items: [
        { icon: 'LuUsers', t: 'finance', s: 'GID 1600', hot: true },
        { icon: 'LuUser', t: 'ravi', s: 'member' },
        { icon: 'LuUserCheck', t: 'meera', s: 'sudo: restart cron' },
        { icon: 'LuUserX', t: 'john', s: 'lock, then unlock' },
      ] },
    },
  ],
  recap: [
    'Lab assessment 2 needs a full log, clean find lists, explained links and a verified restore.',
    'chage sets password ageing; usermod -L locks a password; chage -E 0 expires the whole account.',
    'sudo runs single commands with your own password and logs them; edit rules only with visudo.',
    'Permissions are owner, group, others; on directories x means enter and w means create or delete.',
    'chmod sets modes (750 = rwxr-x---), chown and chgrp set ownership, and umask 022 gives 644 and 755.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Convert five permission strings to octal and back.', 'Show your umask, change it to 077, create a file and check its mode.'] },
    { level: 'Core', items: ['Let one user run only apt update with sudo; test with sudo -l.', 'Find every file in your home directory writable by others.'] },
    { level: 'Stretch', items: ['Write a script that creates users from a CSV file and forces a password change.', 'Find all files under /usr/bin with the SUID bit set (preview of week 4).'] },
  ],
  next: {
    cards: [
      { icon: 'LuShieldHalf', k: 'Next week', t: 'Lab assessment 3, SUID, SGID and the sticky bit, ACLs with setfacl, and package management with apt.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab assessment 3 (user and group administration) in the first session of week 4.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Repeat lab 3 from a fresh snapshot without notes.' },
    ],
  },
};
