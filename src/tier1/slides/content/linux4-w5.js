// Tier 1 · Linux (RHEL/Rocky, RHCSA-aligned), week 5: Processes, services, boot. Lectures 13–15.
module.exports = {
  weekTitle: 'Processes, services, boot',
  outcomes: [
    { icon: 'LuCpu', t: 'Find and inspect processes with ps, top and pgrep, and read their state.' },
    { icon: 'LuZap', t: 'Send the right signal with kill and pkill, and change priority with nice and renice.' },
    { icon: 'LuLayers', t: 'Control jobs in the shell with &, jobs, bg, fg and Ctrl+Z.' },
    { icon: 'LuSettings', t: 'Start, stop, enable and mask services, and write a simple systemd unit file.' },
    { icon: 'LuKeyRound', t: 'Explain the boot stages, switch targets, and reset a lost root password.' },
  ],
  roadmap: [
    { icon: 'LuFileText', k: 'Week 4', t: 'Text processing', s: 'grep, sed, awk, pipes, redirection.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Processes, services, boot', s: 'Signals, systemd, targets, recovery.' },
    { icon: 'LuPackage', k: 'Week 6', t: 'Software and logs', s: 'DNF, RPM, Flatpak, journald, chrony.' },
    { icon: 'LuHardDrive', k: 'Weeks 7–16', t: 'Storage to the exam', s: 'LVM, networking, SELinux, containers, RHCSA.' },
  ],
  body: [
    // ---------------- Lecture 13 ----------------
    { type: 'divider', n: 13, icon: 'LuCpu', topics: ['What a process is', 'ps, top and pgrep', 'Signals: kill and pkill', 'nice, renice and job control'] },
    {
      type: 'keyidea', icon: 'LuCpu', title: 'A process is a running program',
      statement: 'Every process has a PID, a parent (PPID), an owner, a state, and a share of CPU and memory. systemd is PID 1, the parent of everything.',
      sub: 'One program can run as many processes: three terminals running bash are three processes.',
    },
    {
      type: 'code', title: 'Finding processes', lang: 'bash', file: 'rocky-vm',
      code: `ps aux                          # every process, BSD style
ps -ef --forest                 # with parent/child tree
ps -eo pid,ppid,user,%cpu,%mem,stat,cmd --sort=-%cpu | head

pgrep -l sshd                   # PIDs by name
pgrep -u asha                   # all of asha's processes
pidof nginx

top                             # live view; press P, M, k, q
#   P = sort by CPU, M = by memory, k = kill, 1 = per-CPU`,
      codeW: 8.4,
      points: ['ps is a snapshot; top refreshes.', '--sort=-%cpu puts the busiest first.', 'pgrep avoids “ps | grep” matching itself.', 'In top, load average is shown on the first line.'],
    },
    {
      type: 'table', title: 'Process states in the STAT column',
      head: ['Code', 'State', 'What it means'],
      widths: [0.1, 0.24, 0.66],
      firstBold: true,
      rows: [
        ['R', 'Running', 'On a CPU, or ready to run'],
        ['S', 'Sleeping', 'Waiting for something: input, a timer, the network'],
        ['D', 'Uninterruptible', 'Waiting on disk or NFS; cannot be killed until it returns'],
        ['T', 'Stopped', 'Paused by Ctrl+Z or SIGSTOP'],
        ['Z', 'Zombie', 'Finished, but the parent has not collected its exit status'],
      ],
      note: 'Extra letters: s = session leader, + = foreground, < = high priority, N = low priority.',
    },
    {
      type: 'table', title: 'Signals you must know',
      head: ['Signal', 'Number', 'Default effect', 'Typical use'],
      widths: [0.16, 0.12, 0.3, 0.42],
      firstBold: true,
      rows: [
        ['SIGHUP', '1', 'Terminate', 'Many daemons reload their config'],
        ['SIGINT', '2', 'Terminate', 'Ctrl+C in the terminal'],
        ['SIGKILL', '9', 'Kill, cannot be caught', 'Last resort for a stuck process'],
        ['SIGTERM', '15', 'Terminate, can be caught', 'Default for kill: ask nicely first'],
        ['SIGSTOP / SIGCONT', '19 / 18', 'Pause / resume', 'Ctrl+Z sends SIGTSTP (20)'],
      ],
      note: 'kill -l lists every signal. Always try SIGTERM before SIGKILL so the program can clean up.',
    },
    {
      type: 'code', title: 'Sending signals', lang: 'bash', file: 'rocky-vm',
      code: `kill 4821                  # SIGTERM to PID 4821
kill -9 4821               # SIGKILL if it ignores TERM
kill -HUP $(pidof rsyslogd)  # ask a daemon to reload

pkill -u ravi              # TERM every process of ravi
pkill -t pts/2             # everything on terminal pts/2
killall -9 runaway.sh      # by exact name

# who is using the most memory right now?
ps -eo pid,user,%mem,cmd --sort=-%mem | head -5`,
      points: ['kill takes PIDs; pkill and killall take names.', 'pkill matches patterns: check with pgrep first.', 'You can only signal your own processes unless root.', 'RHCSA asks you to find and stop a process.'],
    },
    {
      type: 'code', title: 'Priority: nice and renice', lang: 'bash', file: 'rocky-vm',
      code: `nice -n 10 ./backup.sh &       # lower priority
ps -o pid,ni,cmd -p $!         # check its nice value

renice -n 5 -p 6150            # change a running process
sudo renice -n -5 -p 6150      # higher priority needs root

top                            # r, PID, value`,
      codeW: 8.2,
      points: ['Nice runs from −20 (most favoured) to 19 (least).', 'Default is 0.', 'Users can only raise niceness; root can lower it.', 'Shown as NI in ps and top.'],
    },
    {
      type: 'diagram', title: 'Job control in one shell',
      visual: { kind: 'flow', steps: [{ t: 'sleep 600 &', s: 'background job [1]' }, { t: 'vim notes', s: 'foreground' }, { t: 'Ctrl+Z', s: 'stopped job [2]' }, { t: 'bg %2', s: 'resume in background' }, { t: 'fg %1', s: 'bring to front' }] },
      side: { head: 'Commands', items: ['jobs lists this shell’s jobs.', '& starts a job in the background.', 'Ctrl+Z stops the foreground job.', 'Jobs die with the shell: use nohup or a service for long work.'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'A process ignores kill 4821. What should you try next?', options: ['kill -15 4821 again', 'kill -9 4821', 'kill -18 4821', 'Reboot'], answer: 1, why: 'SIGKILL (9) cannot be caught or ignored.' },
        { q: 'As a normal user, which renice command will fail?', options: ['renice -n 10 -p PID', 'renice -n 19 -p PID', 'renice -n -5 -p PID', 'renice -n 5 -p PID'], answer: 2, why: 'Only root may lower niceness (raise priority).' },
      ],
    },
    // ---------------- Lecture 14 ----------------
    { type: 'divider', n: 14, icon: 'LuSettings', topics: ['systemd and units', 'systemctl: start, stop, enable, mask', 'Writing a unit file', 'Default and rescue targets'] },
    {
      type: 'cards', title: 'systemd unit types',
      cards: [
        { icon: 'LuServer', head: '.service', text: 'A daemon or a program: sshd, httpd, your API.' },
        { icon: 'LuTarget', head: '.target', text: 'A group of units: multi-user, graphical, rescue.', tone: 'sky' },
        { icon: 'LuTimer', head: '.timer', text: 'Runs a service on a schedule: a modern cron.', tone: 'good' },
        { icon: 'LuPlug', head: '.socket / .mount', text: 'Start on connection; mount a filesystem.', tone: 'warn' },
      ],
    },
    {
      type: 'code', title: 'Managing services with systemctl', lang: 'bash', file: 'rocky-vm',
      code: `systemctl status sshd            # state, PID, last log lines
sudo systemctl start httpd       # now
sudo systemctl stop httpd
sudo systemctl restart httpd
sudo systemctl reload httpd      # re-read config, keep running

sudo systemctl enable --now httpd   # at boot, and start now
sudo systemctl disable httpd
systemctl is-enabled httpd; systemctl is-active httpd

sudo systemctl mask cups         # cannot be started at all
systemctl list-units --type=service --state=failed`,
      codeW: 8.4,
      points: ['start/stop: now. enable/disable: at boot.', 'enable --now does both: the RHCSA favourite.', 'mask links the unit to /dev/null.', 'Check --state=failed after every change.'],
    },
    {
      type: 'compare', title: 'stop vs disable vs mask',
      cols: [
        { head: 'stop / disable', icon: 'LuCirclePause', tone: 'sky', items: ['stop: not running now', 'disable: not started at boot', 'Another unit can still start it', 'Reversible with start / enable'] },
        { head: 'mask', icon: 'LuBan', tone: 'bad', items: ['Cannot be started by anyone or anything', 'Even as a dependency', 'Use for services that must never run', 'Undo with systemctl unmask'] },
      ],
      verdict: 'Disable to stop it at boot; mask when it must never run, for example a conflicting service.',
    },
    {
      type: 'code', title: 'A unit file for the project API', lang: 'bash', file: '/etc/systemd/system/notes-api.service',
      code: `[Unit]
Description=Notes API (Node.js)
After=network-online.target
Wants=network-online.target

[Service]
User=notes
WorkingDirectory=/opt/notes-api
EnvironmentFile=/etc/notes-api.env
ExecStart=/usr/bin/node server.js
Restart=on-failure

[Install]
WantedBy=multi-user.target`,
      points: ['Your own units go in /etc/systemd/system.', 'Run as a dedicated user, never root.', 'Restart=on-failure brings it back after a crash.', 'Then: daemon-reload, enable --now notes-api.'],
    },
    {
      type: 'table', title: 'Targets: what state the system boots into',
      head: ['Target', 'What runs', 'When to use'],
      widths: [0.26, 0.38, 0.36],
      firstBold: true,
      rows: [
        ['graphical.target', 'Everything plus a desktop', 'Workstations'],
        ['multi-user.target', 'Full system, text login', 'Servers (usual default)'],
        ['rescue.target', 'Single user, basic services, root shell', 'Repairs with local filesystems mounted'],
        ['emergency.target', 'Root shell, / mounted read-only', 'When even rescue fails'],
      ],
      note: 'systemctl get-default · sudo systemctl set-default multi-user.target · sudo systemctl isolate rescue.target',
    },
    {
      type: 'quiz', questions: [
        { q: 'Start httpd now and at every boot, in one command:', options: ['systemctl start httpd', 'systemctl enable httpd', 'systemctl enable --now httpd', 'systemctl unmask httpd'], answer: 2, why: 'enable --now enables at boot and starts it immediately.' },
        { q: 'You edited notes-api.service. What must run before restarting it?', options: ['systemctl reload', 'systemctl daemon-reload', 'reboot', 'Nothing'], answer: 1, why: 'daemon-reload makes systemd re-read changed unit files.' },
      ],
    },
    // ---------------- Lecture 15 ----------------
    { type: 'divider', n: 15, icon: 'LuKeyRound', topics: ['Boot stages', 'GRUB and kernel arguments', 'Resetting a lost root password', 'tuned profiles'] },
    {
      type: 'diagram', title: 'From power-on to login',
      visual: { kind: 'flow', steps: [{ t: 'Firmware', s: 'UEFI or BIOS' }, { t: 'GRUB2', s: 'menu, kernel args' }, { t: 'Kernel + initramfs', s: 'drivers, find /' }, { t: 'systemd', s: 'PID 1' }, { t: 'Default target', s: 'login prompt' }] },
      side: { head: 'Where you can step in', items: ['GRUB: press e to edit kernel arguments for one boot.', 'initramfs: rd.break stops before the real root is used.', 'systemd: systemd.unit=rescue.target on the kernel line.', 'Changes made in GRUB last for one boot only.'] },
    },
    {
      type: 'steps', title: 'Reset a lost root password (RHEL 10 / Rocky 10)',
      steps: [
        { icon: 'LuPower', head: 'Interrupt GRUB', text: 'Reboot, press e on the kernel entry, add rd.break to the linux line, Ctrl+X.' },
        { icon: 'LuHardDrive', head: 'Get into the system', text: 'mount -o remount,rw /sysroot, then chroot /sysroot.' },
        { icon: 'LuKeyRound', head: 'Change it', text: 'passwd root, then touch /.autorelabel for SELinux.' },
        { icon: 'LuRotateCw', head: 'Continue booting', text: 'exit twice. The relabel runs, then the system reboots.' },
      ],
    },
    {
      type: 'code', title: 'The reset, as typed at the switch_root prompt', lang: 'bash', file: 'emergency shell',
      code: `# at GRUB: e, end of the "linux" line, add:  rd.break
# then Ctrl+X to boot

switch_root:/# mount -o remount,rw /sysroot
switch_root:/# chroot /sysroot
sh-5.2# passwd root
New password: ********
Retype new password: ********
sh-5.2# touch /.autorelabel     # SELinux labels fixed at next boot
sh-5.2# exit
switch_root:/# exit`,
      codeW: 8.4,
      points: ['/sysroot is the real root, mounted read-only.', 'chroot makes passwd edit the real /etc/shadow.', 'Skip the autorelabel and logins can fail with SELinux enforcing.', 'Practise until you can do it in under 5 minutes.'],
    },
    {
      type: 'code', title: 'tuned: performance profiles', lang: 'bash', file: 'rocky-vm',
      code: `sudo dnf install -y tuned
sudo systemctl enable --now tuned

tuned-adm list               # available profiles
tuned-adm active             # current profile
tuned-adm recommend          # best guess for this machine
sudo tuned-adm profile virtual-guest
tuned-adm verify`,
      points: ['tuned sets kernel and disk settings as a bundle.', 'virtual-guest suits a VM; throughput-performance a server.', 'RHCSA task: set the recommended profile.', 'The choice survives reboots.'],
    },
    {
      type: 'mistakes', title: 'Boot and recovery mistakes',
      items: [
        { bad: 'Forgetting touch /.autorelabel.', fix: 'Always create it after changing passwords in chroot.' },
        { bad: 'Typing passwd before chroot.', fix: 'chroot /sysroot first, or you change the initramfs copy.' },
        { bad: 'set-default instead of isolate for a quick test.', fix: 'isolate for now; set-default for every boot.' },
        { bad: 'kill -9 on a service.', fix: 'systemctl restart: systemd tracks it properly.' },
      ],
    },
    {
      type: 'lab', title: 'Root password reset drill', ref: 'L15 practice', time: '60 min',
      goal: 'Recover a VM whose root password nobody knows, then put your service under systemd.',
      steps: [
        'Snapshot the VM. Your partner sets an unknown root password.',
        'Reset it with rd.break, chroot, passwd and /.autorelabel; log in as root.',
        'Create notes-api.service, daemon-reload, enable --now, and check status.',
        'Set the tuned profile tuned-adm recommends; reboot and verify everything returns.',
      ],
      deliver: 'Lab sign-off: root login works, notes-api active after reboot, tuned profile set.',
      visual: { kind: 'terminal', title: 'rocky-vm', lines: ['$ systemctl is-active notes-api', 'active', '$ systemctl is-enabled notes-api', 'enabled', '$ tuned-adm active', 'Current: virtual-guest'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'During the reset, why remount /sysroot read-write?', options: ['To speed up boot', 'It is mounted read-only, and passwd must write /etc/shadow', 'To mount the network', 'GRUB requires it'], answer: 1, why: 'Without rw, passwd cannot save the new password.' },
        { q: 'What does touch /.autorelabel do?', options: ['Resets the password again', 'Makes SELinux relabel files at next boot', 'Deletes the chroot', 'Changes the hostname'], answer: 1, why: 'The changed /etc/shadow needs its correct SELinux label back.' },
      ],
    },
  ],
  recap: [
    'ps and top show processes; STAT tells you whether they run, sleep, stop or are zombies.',
    'Try SIGTERM (15) first; SIGKILL (9) is the last resort; nice values run from −20 to 19.',
    'systemctl start/stop act now, enable/disable act at boot, mask blocks completely.',
    'Unit files in /etc/systemd/system run your own apps; daemon-reload after each edit.',
    'Root reset: rd.break, remount /sysroot rw, chroot, passwd, touch /.autorelabel.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Find the top 5 CPU users.', 'Stop and resume a job with Ctrl+Z and bg.'] },
    { level: 'Core', items: ['Enable a service at boot.', 'Root password reset drill.'] },
    { level: 'Stretch', items: ['A .timer that runs a backup daily.', 'Boot into rescue.target from GRUB.'] },
  ],
  next: {
    cards: [
      { icon: 'LuPackage', k: 'Next week', t: 'Software and logs: DNF, RPM, repositories, Flatpak, journald, rsyslog and chrony.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Lab sign-off: root password reset and a service enabled at boot.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Run dnf history and journalctl -b | tail: what do they show?' },
    ],
  },
};
