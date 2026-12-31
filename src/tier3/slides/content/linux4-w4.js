// Linux Administration, week 4: Permissions, ACLs and packages. Sessions 9–11.
module.exports = {
  weekTitle: 'Special permissions, ACLs and packages',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Complete lab assessment 3: set up a department’s users and groups, with password ageing and limited sudo.' },
    { icon: 'LuShieldAlert', t: 'Explain SUID, SGID and the sticky bit, spot them in ls -l, and judge their security risk.' },
    { icon: 'LuFolderLock', t: 'Build a shared project directory with SGID and the sticky bit.' },
    { icon: 'LuListChecks', t: 'Grant one extra user access with setfacl, set default ACLs, and read the ACL mask.' },
    { icon: 'LuPackage', t: 'Install, remove, search and update software with apt and dpkg, and recognise dnf and rpm.' },
  ],
  roadmap: [
    { icon: 'LuUserCog', k: 'Week 3', t: 'Users, sudo and permissions', s: 'Passwords, sudo, chmod, chown and umask.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Special permissions, ACLs and packages', s: 'Lab assessment 3, SUID, SGID, sticky bit, ACLs and apt.' },
    { icon: 'LuCpu', k: 'Week 5', t: 'Processes and services', s: 'Lab assessment 4, processes and signals, systemd and scheduling.' },
    { icon: 'LuClipboardCheck', k: 'Week 5', t: 'CAT 1', s: 'Covers everything up to and including this week.' },
  ],
  body: [
    // ---------------- Session 9 ----------------
    { type: 'divider', n: 9, icon: 'LuClipboardCheck', topics: ['What lab assessment 3 checks', 'Users, groups and membership', 'Password ageing and locking', 'Limited sudo and verification'] },
    {
      type: 'concept', title: 'Lab assessment 3: the brief',
      lead: 'You are the administrator for a small department. Set it up from a fresh snapshot in two hours.',
      bullets: [
        'Groups **dev** and **qa**; users **asha** and **ravi** in dev, **meera** in qa, **kabir** in both.',
        'Every user gets a home directory, Bash as the shell and a temporary password they must change at first login.',
        'Passwords expire after 90 days with 7 days of warning; **kabir**’s account expires on 30 June.',
        'Lock **ravi** (on leave) and unlock him again; let **asha** restart Nginx with sudo, and nothing else.',
      ],
      visual: { kind: 'icons', cols: 2, items: [
        { icon: 'LuUsers', t: 'Groups', s: 'dev · qa', hot: true },
        { icon: 'LuUserPlus', t: 'Users', s: '4 accounts' },
        { icon: 'LuCalendarClock', t: 'Ageing', s: '90 days · warn 7' },
        { icon: 'LuShieldCheck', t: 'sudo', s: 'one command' },
      ] },
    },
    {
      type: 'code', title: 'One way to do it', lang: 'bash', file: 'lab3.sh',
      code: `sudo groupadd dev && sudo groupadd qa
sudo useradd -m -s /bin/bash -G dev asha
sudo useradd -m -s /bin/bash -G dev ravi
sudo useradd -m -s /bin/bash -G qa meera
sudo useradd -m -s /bin/bash -G dev,qa kabir

for u in asha ravi meera kabir; do
  echo "$u:Temp@123" | sudo chpasswd
  sudo chage -d 0 -M 90 -W 7 "$u"   # new password at login
done
sudo chage -E 2027-06-30 kabir

sudo usermod -L ravi && sudo usermod -U ravi

echo 'asha ALL=(root) /usr/bin/systemctl restart nginx' |
  sudo EDITOR='tee' visudo -f /etc/sudoers.d/asha`,
      codeW: 8.4,
      points: ['chage -d 0 forces a new password at the next login.', 'A file in /etc/sudoers.d keeps rules separate and easy to remove.', 'Writing it through visudo still checks the syntax.'],
    },
    {
      type: 'table', title: 'How the trainer verifies each part',
      head: ['Check', 'Command', 'Expected'],
      widths: [0.28, 0.36, 0.36],
      rows: [
        ['Group membership', 'id kabir', 'groups include dev and qa'],
        ['Home and shell', 'getent passwd meera', '/home/meera and /bin/bash'],
        ['Ageing', 'sudo chage -l asha', 'Maximum 90, warning 7'],
        ['Account expiry', 'sudo chage -l kabir', 'Account expires Jun 30, 2027'],
        ['Lock state', 'sudo passwd -S ravi', 'P (usable), not L'],
        ['Limited sudo', 'sudo -l -U asha', 'Only systemctl restart nginx'],
      ],
      note: 'Submit the script or the command log from script(1), plus the output of every check above.',
    },
    {
      type: 'mistakes', title: 'Lab assessment 3 mistakes',
      items: [
        { bad: 'usermod -G qa kabir, which removes kabir from dev.', fix: 'Use -aG to append: usermod -aG qa kabir.' },
        { bad: 'Editing /etc/sudoers with nano and locking everyone out of sudo.', fix: 'Always use visudo; it refuses to save a broken file.' },
        { bad: 'Granting asha ALL=(ALL) ALL “to be quick”.', fix: 'Name the exact command with its full path.' },
      ],
    },

    // ---------------- Session 10 ----------------
    { type: 'divider', n: 10, icon: 'LuShieldAlert', topics: ['SUID: run as the file’s owner', 'SGID on files and directories', 'The sticky bit on shared directories', 'Access control lists and the mask'] },
    {
      type: 'diagram', title: 'Three special bits sit in front of the usual nine',
      visual: { kind: 'array', rows: [
        { label: 'passwd', values: ['-', 'r', 'w', 's', 'r', '-', 'x', 'r', '-', 'x'], hot: [3], pointers: [{ i: 3, t: 'SUID', tone: 'bad' }], indices: false },
        { label: 'shared dir', values: ['d', 'r', 'w', 'x', 'r', 'w', 's', 'r', '-', 'x'], hot: [6], pointers: [{ i: 6, t: 'SGID' }], indices: false },
        { label: '/tmp', values: ['d', 'r', 'w', 'x', 'r', 'w', 'x', 'r', 'w', 't'], hot: [9], pointers: [{ i: 9, t: 'sticky', tone: 'good' }], indices: false },
      ], caption: 'A lowercase s or t means the x bit is also set; uppercase S or T means it is not.' },
      side: { head: 'Octal values', items: ['SUID = 4, SGID = 2, sticky = 1.', 'They form a fourth digit in front: chmod 4755, 2775, 1777.', 'Symbolic: chmod u+s, g+s, o+t.'] },
    },
    {
      type: 'table', title: 'What each special bit does',
      head: ['Bit', 'On a file', 'On a directory', 'Example'],
      widths: [0.14, 0.3, 0.32, 0.24],
      rows: [
        ['SUID (4)', 'Runs with the file owner’s rights', 'No effect on Linux', '/usr/bin/passwd'],
        ['SGID (2)', 'Runs with the file group’s rights', 'New files inherit the directory’s group', 'Team project folder'],
        ['Sticky (1)', 'No effect today', 'Only the owner can delete or rename their files', '/tmp'],
      ],
      note: 'passwd needs SUID root so that an ordinary user can write their new hash into /etc/shadow.',
    },
    {
      type: 'keyidea', title: 'SUID root is a security risk', icon: 'LuShieldAlert',
      statement: 'A SUID-root program runs as root for whoever starts it. One bug in it can hand an attacker a root shell.',
      sub: 'Audit regularly: sudo find / -perm -4000 -type f 2>/dev/null. Never set SUID on scripts or editors.',
    },
    {
      type: 'code', title: 'A shared project directory', lang: 'bash', file: 'terminal',
      code: `sudo mkdir -p /srv/project
sudo chgrp dev /srv/project
sudo chmod 2770 /srv/project   # SGID + rwx owner, group
sudo chmod +t /srv/project     # sticky: now 3770

ls -ld /srv/project
# drwxrws--T 2 root dev 4096 Feb 10 /srv/project

# as asha:
touch /srv/project/plan.md
ls -l /srv/project/plan.md
# -rw-rw-r-- 1 asha dev ... plan.md  (group dev)
# as ravi:
rm /srv/project/plan.md
# rm: cannot remove: Operation not permitted`,
      points: ['SGID makes every new file belong to the dev group.', 'The sticky bit stops ravi deleting asha’s files.', 'T is uppercase because others have no x bit.'],
    },
    {
      type: 'compare', title: 'Why ACLs?', vs: true,
      cols: [
        { head: 'Classic permissions', icon: 'LuUsers', tone: 'sky', items: ['Exactly one owner and one group', 'Everyone else falls into “others”', 'Adding one user means a new group', 'Simple, and understood by every tool'] },
        { head: 'Access control lists', icon: 'LuListChecks', tone: 'acc', items: ['Extra entries for named users and groups', 'Give meera read access without a new group', 'Default ACLs apply to new files in a directory', 'A + at the end of ls -l shows an ACL'] },
      ],
      verdict: 'Use groups first. Use an ACL when one extra person or group needs access that the group model cannot express.',
    },
    {
      type: 'code', title: 'getfacl and setfacl', lang: 'bash', file: 'terminal',
      code: `setfacl -m u:meera:r-x /srv/project   # named user
setfacl -m g:qa:rx /srv/project       # named group
setfacl -d -m g:qa:rx /srv/project    # default ACL

getfacl /srv/project
# user::rwx
# user:meera:r-x
# group::rwx
# group:qa:r-x
# mask::rwx
# other::---
# default:group:qa:r-x

setfacl -x u:meera /srv/project       # remove one
setfacl -b /srv/project               # remove all`,
      points: ['-m modifies, -x removes one entry, -b removes them all.', '-d sets a default ACL on a directory.', 'ls -ld now shows drwxrws---+'],
    },
    {
      type: 'diagram', title: 'The mask caps every named entry',
      visual: { kind: 'array', rows: [
        { label: 'user:meera', values: ['r', 'w', 'x'], hot: [0, 1, 2], indices: false },
        { label: 'mask', values: ['r', '-', 'x'], hot: [0, 2], indices: false },
        { label: 'Effective', values: ['r', '-', 'x'], hot: [0, 2], pointers: [{ i: 1, t: 'w removed', tone: 'bad' }], indices: false },
      ], indices: false, caption: 'meera is granted rwx, but the mask r-x removes w: getfacl prints #effective:r-x.' },
      side: { head: 'About the mask', items: ['It limits named users, named groups and the owning group.', 'It does not limit the owner or others.', 'chmod g=… on a file with an ACL changes the mask, not the group entry.', 'setfacl recalculates it unless you use -n.'] },
    },
    { type: 'quiz', questions: [
      { q: 'ls -ld shows drwxrwxrwt on /tmp. What does the t mean?', options: ['Temporary files are deleted on reboot', 'Only a file’s owner can delete it', 'Files run as root', 'New files inherit the group'], answer: 1, why: 'The sticky bit protects each user’s files in a shared directory.' },
      { q: 'Which command lets meera read a file without changing its group?', options: ['chmod o+r file', 'chgrp meera file', 'setfacl -m u:meera:r file', 'chmod u+s file'], answer: 2, why: 'A named-user ACL entry adds one person without widening access for others.' },
    ] },

    // ---------------- Session 11 ----------------
    { type: 'divider', n: 11, icon: 'LuPackage', topics: ['Repositories, packages and dependencies', 'Working with apt', 'Low-level work with dpkg', 'An overview of dnf and rpm'] },
    {
      type: 'diagram', title: 'From a repository to your disk',
      visual: { kind: 'flow', steps: [
        { t: 'Repository', s: 'signed index on a mirror', tone: 'dark' },
        { t: 'apt update', s: 'fetch the latest index' },
        { t: 'apt install', s: 'resolve and download .deb files' },
        { t: 'dpkg', s: 'unpack, configure, record', tone: 'acc' },
      ] },
      caption: 'apt is the friendly front end that handles dependencies; dpkg does the actual install of each .deb file.',
    },
    {
      type: 'table', title: 'Everyday apt commands',
      head: ['Command', 'What it does'],
      widths: [0.42, 0.58],
      rows: [
        ['sudo apt update', 'Refresh the package lists (installs nothing)'],
        ['sudo apt install nginx', 'Install a package and its dependencies'],
        ['sudo apt remove nginx', 'Remove the program, keep its config files'],
        ['sudo apt purge nginx', 'Remove the program and its config files'],
        ['sudo apt autoremove', 'Remove dependencies nothing needs any more'],
        ['apt search ssh / apt show nginx', 'Find packages; show version, size and dependencies'],
        ['sudo apt upgrade', 'Upgrade every installed package to the latest version'],
      ],
      note: 'Always run apt update before install or upgrade, or apt may try to fetch versions the mirror has already removed.',
    },
    {
      type: 'code', title: 'dpkg: the low-level tool', lang: 'bash', file: 'terminal',
      code: `dpkg -l | grep nginx           # installed? version?
dpkg -L nginx-core | head      # files the package installed
dpkg -S /usr/sbin/nginx        # which package owns this file?

sudo dpkg -i google-chrome.deb # install a downloaded .deb
# dpkg: dependency problems ... leaving unconfigured
sudo apt -f install            # let apt fetch what is missing

apt-cache policy nginx         # installed vs candidate version`,
      points: ['dpkg -l status ii means installed correctly.', 'dpkg never downloads dependencies; apt -f install fixes them.', 'dpkg -S answers “where did this file come from?”.'],
    },
    {
      type: 'table', title: 'Debian family and Red Hat family',
      head: ['Task', 'Ubuntu / Debian', 'RHEL / Fedora / Rocky'],
      widths: [0.28, 0.36, 0.36],
      rows: [
        ['Package format', '.deb', '.rpm'],
        ['High-level tool', 'apt', 'dnf (yum on older systems)'],
        ['Low-level tool', 'dpkg', 'rpm'],
        ['Install Apache', 'apt install apache2', 'dnf install httpd'],
        ['List installed', 'dpkg -l', 'rpm -qa'],
        ['Which package owns a file', 'dpkg -S /path', 'rpm -qf /path'],
        ['Refresh metadata', 'apt update', 'dnf makecache (automatic)'],
      ],
      note: 'Package names can differ between families: apache2 on Ubuntu is httpd on Red Hat.',
    },
    {
      type: 'cards', title: 'Keeping a server updated safely',
      cards: [
        { icon: 'LuCamera', head: 'Snapshot first', text: 'Take a VM snapshot or backup before a large upgrade.' },
        { icon: 'LuEye', head: 'Read the list', text: 'apt list --upgradable shows what will change before you agree.', tone: 'sky' },
        { icon: 'LuShieldCheck', head: 'Security updates', text: 'unattended-upgrades installs security fixes automatically.', tone: 'good' },
        { icon: 'LuPin', head: 'Hold a version', text: 'sudo apt-mark hold nginx stops a critical package changing.', tone: 'warn' },
      ],
    },
    {
      type: 'mistakes', title: 'Package mistakes',
      items: [
        { bad: 'apt install fails with “Unable to locate package”.', fix: 'Run sudo apt update first, and check the spelling with apt search.' },
        { bad: 'Using remove and expecting the old config to be gone.', fix: 'Use purge to delete configuration files too.' },
        { bad: 'Installing a random .deb from a website as root.', fix: 'Prefer the official repositories; check the source and signature.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which command tells you which package installed /usr/bin/curl?', options: ['dpkg -L curl', 'dpkg -S /usr/bin/curl', 'apt show curl', 'which curl'], answer: 1, why: 'dpkg -S searches the installed file lists for a path.' },
      { q: 'What is the dnf equivalent of apt install?', options: ['rpm -qa', 'dnf install', 'dnf makecache', 'yum update'], answer: 1, why: 'dnf install resolves dependencies like apt install.' },
    ] },
    {
      type: 'lab', title: 'Lab 4: special bits, ACLs and packages', ref: 'Lab 4 · T7–T8', time: '2 hours',
      goal: 'Build a shared team directory with the right permissions, prove each rule, and manage a package.',
      steps: [
        'Create /srv/team for group dev with SGID and the sticky bit; prove new files get group dev.',
        'Prove that ravi cannot delete asha’s file, but asha can delete her own.',
        'Give meera read access with an ACL and a default ACL; set umask 007 and test new files.',
        'Install, inspect (dpkg -L, apt show), hold, and purge a package such as tree.',
      ],
      deliver: 'Command log, getfacl output and ls -l listings for every test; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Verification', lines: [
        '$ ls -ld /srv/team',
        'drwxrws--T+ 2 root dev /srv/team',
        '$ getfacl -p /srv/team | grep meera',
        'user:meera:r-x',
        'default:user:meera:r-x',
        '$ sudo -u ravi rm /srv/team/a.txt',
        'rm: Operation not permitted',
      ] },
    },
  ],
  recap: [
    'Lab assessment 3: groups, users, ageing with chage, locking, and one exact sudo rule, all verified.',
    'SUID runs a file as its owner, SGID makes new files inherit a directory’s group, and the sticky bit protects files in shared directories.',
    'Audit SUID-root files regularly: each one is a possible route to root.',
    'ACLs add named users and groups; default ACLs cover new files; the mask caps the effective rights.',
    'apt resolves dependencies and dpkg installs .deb files; dnf and rpm do the same jobs on Red Hat systems.',
  ],
  practice: [
    { level: 'Warm-up', items: ['List every SUID and SGID file on your VM and look up why two of them need it.', 'Install and purge three packages; check dpkg -l before and after.'] },
    { level: 'Core', items: ['Set up /srv/shared for two groups with ACLs so each can read but not write the other’s files.', 'Find which package owns /bin/ls, /usr/bin/vim and /etc/ssh/sshd_config.'] },
    { level: 'Stretch', items: ['Write a script that reports new SUID files compared with yesterday’s list.', 'Configure unattended-upgrades for security updates only.'] },
  ],
  next: {
    cards: [
      { icon: 'LuCpu', k: 'Next week', t: 'Lab assessment 4 (permissions, special bits and ACLs), processes and signals, systemd services and scheduling with cron.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab assessment 3 done; lab 4 signed off before lab assessment 4. CAT 1 is in week 5.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Run ps aux and top on your VM. Which process uses the most memory?' },
    ],
  },
};
