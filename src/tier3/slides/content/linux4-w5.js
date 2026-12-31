// Linux Administration, week 5: Processes, services and scheduling. Sessions 12–14.
module.exports = {
  weekTitle: 'Processes, services and scheduling',
  outcomes: [
    { icon: 'LuClipboardCheck', t: 'Complete lab assessment 4: a shared directory secured with umask, SGID, the sticky bit and an ACL.' },
    { icon: 'LuActivity', t: 'Inspect processes with ps, top and htop, and read PID, state, CPU and memory columns.' },
    { icon: 'LuZap', t: 'Send the right signal with kill and pkill, change priority with nice and renice, and control jobs.' },
    { icon: 'LuPower', t: 'Trace the boot sequence and manage services with systemctl and journalctl.' },
    { icon: 'LuCalendarClock', t: 'Schedule recurring jobs with cron and one-time jobs with at.' },
  ],
  roadmap: [
    { icon: 'LuShieldAlert', k: 'Week 4', t: 'Special permissions, ACLs and packages', s: 'SUID, SGID, sticky bit, ACLs and apt.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Processes, services and scheduling', s: 'Lab assessment 4, signals and jobs, systemd, cron and at.' },
    { icon: 'LuTerminal', k: 'Week 6', t: 'Services lab and the shell', s: 'Lab assessment 5, shell variables, expansions and chaining.' },
    { icon: 'LuClipboardCheck', k: 'After this week', t: 'CAT 1', s: 'The syllabus (lectures 1–10) is complete: start revising.' },
  ],
  body: [
    // ---------------- Session 12 ----------------
    { type: 'divider', n: 12, icon: 'LuClipboardCheck', topics: ['What lab assessment 4 checks', 'A collaborative project directory', 'Special bits and a default ACL', 'Proving every rule'] },
    {
      type: 'concept', title: 'Lab assessment 4: the brief',
      lead: 'Team dev shares /srv/project. Members collaborate, but nobody may delete someone else’s files.',
      bullets: [
        'Users **asha**, **ravi** and **kabir** are in group **dev**; **meera** (qa) needs read-only access.',
        'New files in /srv/project must belong to group **dev** automatically.',
        'Members can edit one another’s files but cannot delete or rename them.',
        'A default umask of 002 for the team; prove each rule with stat and getfacl.',
      ],
      visual: { kind: 'icons', cols: 2, items: [
        { icon: 'LuFolderLock', t: 'Directory', s: '/srv/project', hot: true },
        { icon: 'LuUsers', t: 'SGID', s: 'group dev inherited' },
        { icon: 'LuPin', t: 'Sticky bit', s: 'no cross-deletes' },
        { icon: 'LuEye', t: 'ACL', s: 'meera: read only' },
      ] },
    },
    {
      type: 'code', title: 'One way to do it', lang: 'bash', file: 'lab4.sh',
      code: `sudo mkdir -p /srv/project
sudo chown root:dev /srv/project
sudo chmod 2770 /srv/project          # rwx for group + SGID
sudo chmod +t /srv/project            # sticky bit: 3770

# meera (not in dev) may read and enter, nothing more
sudo setfacl -m u:meera:rx /srv/project
sudo setfacl -d -m u:meera:rx /srv/project    # new files too
sudo setfacl -d -m g:dev:rwx /srv/project

# team umask, so new files are group-writable
echo 'umask 002' | sudo tee /etc/profile.d/team-umask.sh

stat -c '%A %U:%G' /srv/project       # drwxrws--T+ root:dev
getfacl /srv/project`,
      codeW: 8.4,
      points: ['The leading 2 in 2770 is SGID; +t adds the sticky bit.', 'A capital T means sticky without execute for others: expected here.', '-d sets a default ACL that new files inherit.'],
    },
    {
      type: 'table', title: 'How the trainer verifies each rule',
      head: ['Rule', 'Test', 'Expected'],
      widths: [0.27, 0.43, 0.3],
      rows: [
        ['Group inherited', 'asha: touch /srv/project/a; ls -l', 'Group is dev'],
        ['Team can edit', 'ravi: echo hi >> /srv/project/a', 'Succeeds'],
        ['No cross-delete', 'ravi: rm /srv/project/a', 'Operation not permitted'],
        ['Read-only guest', 'meera: cat a; touch b', 'cat works; touch is denied'],
        ['Outsiders blocked', 'guest: ls /srv/project', 'Permission denied'],
        ['ACL present', 'getfacl /srv/project', 'user:meera:r-x and default entries'],
      ],
      note: 'Switch users with su - name (or sudo -iu name) for each test, and keep the whole session with script lab4.log.',
    },
    {
      type: 'mistakes', title: 'Lab assessment 4 mistakes',
      items: [
        { bad: 'chmod 770 after setting SGID, which silently clears it.', fix: 'Use the four-digit form (2770) or g+s; then check with ls -ld.' },
        { bad: 'Setting the ACL only on the directory itself.', fix: 'Add a default ACL with setfacl -d so new files get it too.' },
        { bad: 'Testing everything as root.', fix: 'Root ignores permissions. Test as each user with su - or sudo -iu.' },
      ],
    },

    // ---------------- Session 13 ----------------
    { type: 'divider', n: 13, icon: 'LuActivity', topics: ['Processes and PIDs', 'Watching with ps, top and htop', 'Signals with kill and pkill', 'Priority, and foreground and background jobs'] },
    {
      type: 'diagram', title: 'Every process has a parent',
      visual: { kind: 'tree', nodes: ['systemd (1)', 'sshd (812)', 'nginx (900)', 'bash (2041)', null, 'nginx worker', 'nginx worker', 'vim (2107)', 'sleep (2110)'], hot: [0], soft: [3], labels: {} },
      side: { head: 'What to know', items: ['PID 1 is systemd: the ancestor of every process.', 'Each process has a PID and a parent PID (PPID).', 'Commands you type are children of your shell.', 'pstree -p draws this tree on your machine.'] },
    },
    {
      type: 'code', title: 'Looking at processes', lang: 'bash', file: 'terminal',
      code: `ps aux | head -5     # every process, BSD style
ps -ef --forest      # with parents, as a tree
ps -o pid,ppid,stat,%cpu,cmd -p $$   # your shell

pgrep -a nginx       # find PIDs by name
top                  # live: P = CPU, M = memory, q = quit
htop                 # friendlier top (apt install htop)

# STAT column
#  R running   S sleeping   D waiting on disk
#  T stopped   Z zombie (done, not yet reaped)`,
      codeW: 8.4,
      points: ['$$ is the PID of the current shell.', 'Load average in top: runnable processes averaged over 1, 5 and 15 minutes.', 'A zombie uses no CPU; its parent must reap it.'],
    },
    {
      type: 'table', title: 'The signals you will actually use',
      head: ['Signal', 'Number', 'Meaning', 'Can it be caught?'],
      widths: [0.17, 0.13, 0.46, 0.24],
      rows: [
        ['SIGTERM', '15', 'Please finish cleanly: the default for kill', 'Yes'],
        ['SIGKILL', '9', 'Stop now; the kernel removes the process', 'No'],
        ['SIGHUP', '1', 'Terminal closed; many daemons reload config on it', 'Yes'],
        ['SIGINT', '2', 'Ctrl+C in the terminal', 'Yes'],
        ['SIGSTOP / SIGTSTP', '19 / 20', 'Pause; SIGTSTP is Ctrl+Z', 'STOP no, TSTP yes'],
        ['SIGCONT', '18', 'Resume a stopped process', 'Yes'],
      ],
      note: 'Try SIGTERM first and wait a few seconds. SIGKILL skips clean-up: temporary files and locks may be left behind.',
    },
    {
      type: 'keyidea', icon: 'LuZap',
      statement: 'A signal is a message to a process. Ask politely with SIGTERM before you force it with SIGKILL.',
      sub: 'SIGTERM lets a program close files, release locks and save state. SIGKILL is handled by the kernel: the program gets no chance to clean up.',
    },
    {
      type: 'code', title: 'kill, pkill and priorities', lang: 'bash', file: 'terminal',
      code: `kill 2107                 # SIGTERM to one PID
kill -9 2107              # SIGKILL if it ignores TERM
kill -HUP $(pgrep -o nginx)  # nginx: reload
pkill -u ravi sleep       # by name, only ravi's processes
killall firefox           # every process with that name

nice -n 10 tar czf b.tgz /home  # lower priority
renice -n 5 -p 2110       # lower an existing process
sudo renice -n -5 -p 900  # raising needs root`,
      points: ['Niceness runs from −20 (most favoured) to 19 (least).', 'Ordinary users can only make processes nicer, never less nice.', 'pgrep -o picks the oldest matching process: the master.'],
    },
    {
      type: 'diagram', title: 'Foreground and background jobs',
      visual: { kind: 'boxes', nodes: [
        { id: 'fg', x: 0, y: 36, w: 26, h: 26, t: 'Foreground', s: 'owns the terminal', tone: 'acc' },
        { id: 'st', x: 37, y: 0, w: 26, h: 26, t: 'Stopped', s: 'paused, in memory', tone: 'warn' },
        { id: 'bg', x: 74, y: 36, w: 26, h: 26, t: 'Background', s: 'runs, terminal free', tone: 'good' },
        { id: 'end', x: 37, y: 76, w: 26, h: 22, t: 'Finished', tone: 'soft' },
      ], edges: [{ a: 'fg', b: 'st', t: 'Ctrl+Z' }, { a: 'st', b: 'bg', t: 'bg %1' }, { a: 'bg', b: 'fg', t: 'fg %1' }, { a: 'fg', b: 'end', t: 'Ctrl+C' }] },
      side: { head: 'Commands', items: ['cmd & starts a job in the background.', 'jobs lists jobs with numbers: %1, %2.', 'Ctrl+Z stops the foreground job; bg resumes it in the background.', 'nohup cmd & keeps it alive after you log out.'] },
    },
    { type: 'quiz', questions: [
      { q: 'A process ignores kill 2107. What should you send next?', options: ['SIGHUP', 'SIGKILL with kill -9', 'SIGCONT', 'SIGINT'], answer: 1, why: 'SIGKILL cannot be caught or ignored.' },
      { q: 'You pressed Ctrl+Z on a long copy. How do you let it continue without blocking the terminal?', options: ['fg', 'bg', 'kill -STOP', 'nohup'], answer: 1, why: 'bg resumes the stopped job in the background.' },
    ] },

    // ---------------- Session 14 ----------------
    { type: 'divider', n: 14, icon: 'LuPower', topics: ['From power button to login', 'Units, targets and systemctl', 'Reading logs with journalctl', 'Scheduling with cron and at'] },
    {
      type: 'diagram', title: 'The boot sequence',
      visual: { kind: 'flow', steps: [
        { t: 'Firmware', s: 'UEFI or BIOS checks hardware' },
        { t: 'GRUB', s: 'boot loader picks a kernel' },
        { t: 'Kernel', s: 'drivers, mounts root, starts PID 1' },
        { t: 'systemd', s: 'starts units in parallel', tone: 'acc' },
        { t: 'Target', s: 'multi-user or graphical' },
      ] },
      side: { head: 'Useful commands', items: ['systemd-analyze: how long boot took.', 'systemd-analyze blame: the slowest units.', 'systemctl get-default: the boot target.', 'dmesg | less: kernel messages.'] },
    },
    {
      type: 'table', title: 'systemctl in one table',
      head: ['Task', 'Command', 'Effect'],
      widths: [0.24, 0.42, 0.34],
      rows: [
        ['Start or stop now', 'sudo systemctl start nginx', 'Changes the running state only'],
        ['Restart or reload', 'sudo systemctl reload nginx', 'Reload re-reads config without dropping clients'],
        ['Start at boot', 'sudo systemctl enable --now nginx', 'Enables and starts in one step'],
        ['Check health', 'systemctl status nginx', 'Active state, PID and the last log lines'],
        ['Is it enabled?', 'systemctl is-enabled nginx', 'enabled or disabled'],
        ['List failures', 'systemctl --failed', 'Units that did not start'],
      ],
      note: 'start does not survive a reboot; enable does not start it now. You usually want both: enable --now.',
    },
    {
      type: 'code', title: 'A unit file and its logs', lang: 'bash', file: '/etc/systemd/system/notes.service',
      code: `[Unit]
Description=Notes API
After=network.target

[Service]
User=notes
WorkingDirectory=/opt/notes
ExecStart=/usr/bin/node server.js
Restart=on-failure

[Install]
WantedBy=multi-user.target

# then, in the terminal
sudo systemctl daemon-reload
sudo systemctl enable --now notes
journalctl -u notes -f          # follow its logs
journalctl -u notes --since "1 hour ago"`,
      points: ['daemon-reload makes systemd read new or edited unit files.', 'Restart=on-failure restarts the service if it crashes.', 'WantedBy decides which target starts it at boot.'],
    },
    {
      type: 'table', title: 'Reading a crontab line',
      lead: 'Five time fields, then the command. Read 30 2 * * 1-5 /home/asha/backup.sh field by field:',
      head: ['Field', 'Range', 'In the example', 'Meaning'],
      widths: [0.2, 0.2, 0.2, 0.4],
      rows: [
        ['Minute', '0–59', '30', 'At minute 30'],
        ['Hour', '0–23', '2', 'At 2 am, so 02:30'],
        ['Day of month', '1–31', '*', 'Any day'],
        ['Month', '1–12', '*', 'Any month'],
        ['Day of week', '0–7 (0 and 7 = Sunday)', '1-5', 'Monday to Friday only'],
      ],
      note: '* means every value, */15 every 15th, 1-5 a range and 1,3,5 a list. crontab.guru checks a line for you.',
    },
    {
      type: 'code', title: 'cron and at in practice', lang: 'bash', file: 'terminal',
      code: `crontab -e                    # edit your own crontab
# m  h  dom mon dow  command
30 2  *   *   1-5  ~/backup.sh >> ~/backup.log 2>&1
*/15 * *  *   *    /usr/local/bin/check.sh
@reboot             /home/asha/start-notes.sh

crontab -l                    # list it
sudo crontab -u ravi -l       # another user's (root only)

echo "systemctl restart nginx" | sudo at 23:30
at now + 10 minutes < job.sh  # one-time, from file
atq                           # queue; atrm 3 removes #3`,
      codeW: 8.4,
      points: ['cron has a tiny PATH: use full paths in scripts.', 'Redirect output to a log, or cron mails it (or loses it).', 'at runs once; cron repeats.'],
    },
    {
      type: 'mistakes', title: 'Service and scheduling mistakes',
      items: [
        { bad: 'Editing a unit file and restarting without daemon-reload.', fix: 'systemd keeps the old definition until systemctl daemon-reload.' },
        { bad: 'A cron job that works in the terminal but never runs from cron.', fix: 'cron has a minimal PATH and no profile: use full paths and log stderr with 2>&1.' },
        { bad: 'Reading only systemctl status when a service fails.', fix: 'journalctl -u name -n 50 shows the real error lines.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'You ran systemctl start nginx. After a reboot nginx is down. Why?', options: ['nginx crashed', 'start does not enable it at boot', 'The unit file is missing', 'systemd was reset'], answer: 1, why: 'Use systemctl enable --now to start it and enable it at boot.' },
      { q: 'What does 0 */6 * * * mean in a crontab?', options: ['Every 6 minutes', 'At minute 0 of every 6th hour', 'On the 6th of each month', 'Six times a minute'], answer: 1, why: 'At 00:00, 06:00, 12:00 and 18:00.' },
    ] },
    {
      type: 'lab', title: 'Lab 5: packages, processes and services', ref: 'Lab 5 · T9–T10', time: '2 hours',
      goal: 'Manage packages, control processes, run a service at boot and schedule jobs, recording every command.',
      steps: [
        'Install, query, upgrade and remove a package with apt and dpkg (htop, tree, cowsay).',
        'Start three sleep jobs; move them between foreground and background; renice one; kill one with SIGTERM.',
        'Install nginx, enable it at boot, reboot, and prove it is running with systemctl and curl.',
        'Add a cron job every 5 minutes and an at job in 10 minutes; log both outputs to files.',
      ],
      deliver: 'Command log (script lab5.log) with the output of systemctl status, crontab -l and atq; trainer sign-off.',
      visual: { kind: 'terminal', title: 'Checks', lines: [
        '$ systemctl is-enabled nginx',
        'enabled',
        '$ curl -sI localhost | head -1',
        'HTTP/1.1 200 OK',
        '$ crontab -l | tail -1',
        '*/5 * * * * ~/tick.sh >> ~/tick.log',
      ] },
    },
  ],
  recap: [
    'SGID, the sticky bit and a default ACL together make a safe shared directory; always test as each user.',
    'Every process has a PID and a parent; ps, top and htop show state, CPU and memory.',
    'Send SIGTERM first, SIGKILL only if needed; nice and renice set priority from −20 to 19.',
    'systemd starts units into a target; systemctl enable --now runs a service now and at every boot.',
    'cron repeats jobs on a five-field schedule; at runs a job once; always use full paths and log output.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Find the PID and parent of your shell with ps -o pid,ppid -p $$.', 'Write crontab lines for 07:45 daily and for every Sunday at midnight.'] },
    { level: 'Core', items: ['Write a unit file for a Python http.server on port 8000 and enable it.', 'Use journalctl -p err -b to list this boot’s errors and explain two.'] },
    { level: 'Stretch', items: ['Make a process a zombie with a tiny C or Python program, then reap it.', 'Replace a cron job with a systemd timer unit.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTerminal', k: 'Next week', t: 'Lab assessment 5 (packages, processes and services), the shell environment, expansions, quoting and chaining.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Lab assessment 4 and lab 5 signed off. CAT 1 covers lectures 1–10: revise this week.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Run echo $PATH and env | wc -l. Where do these variables come from?' },
    ],
  },
};
