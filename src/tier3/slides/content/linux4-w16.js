// Linux Administration, week 16: security basics (ufw, firewalld, updates, least privilege), a troubleshooting method and course review, then lab assessment 15: the toolkit mini project, report and viva. Sessions 44–45.
const B = (id, x, y, w, h, t, tone) => ({ id, x, y, w, h, t, tone: tone || 'soft' });

module.exports = {
  weekTitle: 'Security, troubleshooting and the toolkit',
  outcomes: [
    { icon: 'LuShield', t: 'Build a default-deny firewall with ufw and read a firewalld configuration.' },
    { icon: 'LuRefreshCw', t: 'Keep a server patched with apt or dnf and automatic security updates.' },
    { icon: 'LuUserCheck', t: 'Apply least privilege with groups, narrow sudo rules and service accounts.' },
    { icon: 'LuSearch', t: 'Troubleshoot a slow or broken server with a repeatable method instead of guessing.' },
    { icon: 'LuTrophy', t: 'Complete, demonstrate and defend the system administration toolkit in assessment 15.' },
  ],
  roadmap: [
    { icon: 'LuKeyRound', k: 'Week 15', t: 'SSH, logs and backup', s: 'Keys, rsync; assessment 14; journalctl.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Security and the toolkit', s: 'ufw, updates, sudo; troubleshooting.' },
    { icon: 'LuClipboardCheck', k: 'Assessment 15', t: 'Mini project and viva', s: 'Toolkit, test cases, report.' },
    { icon: 'LuGraduationCap', k: 'After the course', t: 'End-term and beyond', s: 'Exams, RHCSA-style practice.' },
  ],
  body: [
    // ---------------- Session 44 ----------------
    { type: 'divider', n: 44, icon: 'LuShield', topics: ['Firewalls with ufw', 'firewalld overview', 'Updates and least privilege', 'A troubleshooting method', 'Course review; toolkit modules'] },
    {
      type: 'keyidea', icon: 'LuSearch',
      statement: 'A slow server is a symptom, not a diagnosis. Check the three resources every process competes for, in order: CPU (uptime, top), memory (free -h, then swap), and disk (df -h for space, iostat or top’s wa for I/O). Only then read the logs for the service that is slow.',
      sub: 'Answer to last week’s question: load vs cores, available memory and swap, disk space and I/O wait, then journalctl for what changed.',
    },
    {
      type: 'diagram', title: 'Security in layers',
      visual: { kind: 'boxes', nodes: [
        B('net', 0, 0, 100, 16, 'Network: firewall allows only 22, 80, 443', 'dark'),
        B('ssh', 6, 24, 88, 16, 'Access: SSH keys, no root login, no passwords', 'acc'),
        B('upd', 12, 48, 76, 16, 'System: security updates applied automatically', 'acc'),
        B('priv', 18, 72, 64, 16, 'Users: least privilege, narrow sudo, nologin', 'good'),
      ], edges: [] },
      side: { head: 'Defence in depth', items: ['No single layer is enough.', 'An attacker must beat all four.', 'Logs watch every layer.', 'Backups recover if all fail.'] },
    },
    {
      type: 'keyidea', icon: 'LuShield',
      statement: 'A firewall decides which network traffic may reach the machine. The safe policy is default deny: block every incoming connection, then allow only the ports your services need. ufw (Uncomplicated Firewall) on Ubuntu writes the underlying netfilter rules for you from short, readable commands.',
      sub: 'Always allow SSH before you enable the firewall on a remote server, or you lock yourself out.',
    },
    {
      type: 'code', title: 'A default-deny firewall with ufw', lang: 'bash', file: 'web01',
      code: `# 1. policy: block incoming, allow outgoing
sudo ufw default deny incoming
sudo ufw default allow outgoing

# 2. allow what web01 serves (SSH first!)
sudo ufw limit 22/tcp        # SSH, with brute-force rate limit
sudo ufw allow 80/tcp        # HTTP
sudo ufw allow 443/tcp       # HTTPS

# 3. database only from the app server
sudo ufw allow from 192.168.56.20 to any port 5432 proto tcp

# 4. turn it on and check
sudo ufw enable
sudo ufw status numbered
sudo ufw delete 3            # remove rule number 3`,
      points: ['limit blocks 6+ hits in 30 s.', 'Source rules narrow access.', 'status numbered before delete.'],
    },
    {
      type: 'diagram', title: 'Reading ufw status',
      visual: { kind: 'terminal', title: 'sudo ufw status numbered', lines: ['Status: active', '[1] 22/tcp   LIMIT IN  Anywhere', '[2] 80/tcp   ALLOW IN  Anywhere', '[3] 443/tcp  ALLOW IN  Anywhere', '[4] 5432/tcp ALLOW IN', '    192.168.56.20'] },
      side: { head: 'How rules are read', items: ['Top to bottom; first match wins.', 'Anything unmatched: default deny.', 'IPv6 rules are listed as (v6).', 'Logs: /var/log/ufw.log.'] },
    },
    {
      type: 'compare', title: 'ufw or firewalld?', vs: true,
      cols: [
        { head: 'ufw (Ubuntu, Debian)', icon: 'LuShield', tone: 'acc', items: ['Rules by port or app profile', 'ufw allow 80/tcp', 'Changes apply at once', 'Simple; great for one server'] },
        { head: 'firewalld (RHEL, Fedora)', icon: 'LuShieldHalf', tone: 'good', items: ['Zones: public, internal, trusted', 'Services such as http, ssh', '--permanent, then --reload', 'Interfaces belong to zones'] },
      ],
      verdict: 'Learn the idea once: default deny plus explicit allows. Then use whichever tool your distribution ships, never both at the same time.',
    },
    {
      type: 'code', title: 'The same rules with firewalld', lang: 'bash', file: 'rhel-server',
      code: `sudo systemctl enable --now firewalld
sudo firewall-cmd --get-default-zone        # usually: public

# allow services permanently, then reload
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload

# check what the zone allows
sudo firewall-cmd --list-all
sudo firewall-cmd --permanent --remove-service=http`,
      points: ['Without --permanent: lost on reboot.', 'Service names map to ports.', '--list-all shows the whole zone.'],
    },
    {
      type: 'table', title: 'Keeping the system patched',
      head: ['Task', 'Ubuntu / Debian', 'RHEL / Fedora'],
      widths: [0.28, 0.36, 0.36],
      rows: [
        ['Refresh package lists', 'sudo apt update', '(dnf does this itself)'],
        ['List pending updates', 'apt list --upgradable', 'dnf check-update'],
        ['Install updates', 'sudo apt upgrade', 'sudo dnf upgrade'],
        ['Automatic security updates', 'unattended-upgrades', 'dnf-automatic'],
        ['Is a reboot needed?', 'ls /var/run/reboot-required', 'needs-restarting -r'],
      ],
      note: 'Most break-ins use known, already-patched vulnerabilities. Patching promptly is the cheapest security you can buy.',
    },
    {
      type: 'keyidea', icon: 'LuUserCheck',
      statement: 'Least privilege means every user and every service gets exactly the access it needs, and no more. People log in as themselves and use sudo for specific commands; services run as their own system accounts with no login shell; files belong to the narrowest group that needs them.',
      sub: 'If an account is stolen, least privilege decides how much damage the attacker can do.',
    },
    {
      type: 'code', title: 'Narrow sudo rules and service accounts', lang: 'bash', file: 'web01',
      code: `# give the backup operator exactly one command as root
sudo visudo -f /etc/sudoers.d/backup
#   %backupops ALL=(root) NOPASSWD: /usr/local/bin/backup.sh

sudo groupadd backupops
sudo usermod -aG backupops ravi
sudo -l -U ravi                  # what may ravi run?

# a service account: no home login, no shell
sudo useradd --system --no-create-home \\
     --shell /usr/sbin/nologin appsvc
sudo chown -R appsvc:appsvc /srv/app
sudo chmod 750 /srv/app`,
      points: ['visudo checks syntax first.', 'Full paths in sudo rules.', 'nologin: the account cannot log in.'],
    },
    {
      type: 'table', title: 'A hardening checklist',
      head: ['Check', 'Command', 'Good result'],
      widths: [0.3, 0.4, 0.3],
      rows: [
        ['Firewall on, default deny', 'sudo ufw status verbose', 'deny (incoming)'],
        ['No password or root SSH', 'sudo sshd -T | grep -E "passw|rootl"', 'both no'],
        ['Updates applied', 'apt list --upgradable', 'nothing listed'],
        ['Who has sudo', 'getent group sudo', 'only named admins'],
        ['Listening services', 'sudo ss -tulpn', 'only what you expect'],
        ['World-writable files in /etc', 'sudo find /etc -perm -o+w -type f', 'none'],
      ],
      note: 'Run the checklist after every change and add it to your toolkit as a menu option.',
    },
    {
      type: 'steps', title: 'A troubleshooting method',
      steps: [
        { icon: 'LuEye', head: 'Observe', text: 'What exactly fails, since when, for whom? Reproduce it.' },
        { icon: 'LuLightbulb', head: 'Hypothesise', text: 'List likely causes, cheapest to check first.' },
        { icon: 'LuFlaskConical', head: 'Test', text: 'Change one thing at a time; check the result.' },
        { icon: 'LuNotebookPen', head: 'Fix and record', text: 'Fix, verify, then write down cause and fix.' },
      ],
    },
    {
      type: 'table', title: 'Symptoms and where to look',
      head: ['Symptom', 'First commands', 'Common cause'],
      widths: [0.28, 0.4, 0.32],
      rows: [
        ['Server slow', 'uptime, top, free -h, df -h', 'Runaway process, swap, full disk'],
        ['Service will not start', 'systemctl status nginx; journalctl -u nginx', 'Config typo, port in use'],
        ['Website unreachable', 'ss -tlpn, curl -I localhost, ufw status', 'Not listening, firewall rule'],
        ['Cannot SSH in', 'ping, nc -zv host 22, server console', 'Network, sshd down, key perms'],
        ['Disk full', 'df -h, du -sh /var/* | sort -h', 'Logs or old backups'],
        ['Permission denied', 'ls -l, id, namei -l path', 'Owner, group or a directory x bit'],
      ],
      note: 'Work from the outside in: is it the network, the service, the configuration, or the resources?',
    },
    {
      type: 'code', title: 'The first five minutes: triage.sh', lang: 'bash', file: 'triage.sh',
      code: `#!/usr/bin/env bash
# quick health snapshot when "the server is slow"
echo "== load (cores: $(nproc)) =="; uptime
echo "== memory =="; free -h
echo "== disk =="
df -h -x tmpfs | sort -k5 -hr | head -5
echo "== top CPU =="
ps -eo pid,user,pcpu,pmem,comm --sort=-pcpu | head -6
echo "== failed units =="; systemctl --failed --no-legend
echo "== errors, last hour =="
journalctl -p err --since "1 hour ago" --no-pager | tail -10`,
      points: ['One command, whole picture.', 'Sorted: worst things first.', 'Becomes a toolkit option.'],
    },
    {
      type: 'diagram', title: 'Course review: sixteen weeks in one picture',
      visual: { kind: 'boxes', nodes: [
        B('w1', 0, 0, 30, 20, 'Weeks 1–4: files, users, permissions', 'acc'),
        B('w2', 35, 0, 30, 20, 'Weeks 5–8: processes, grep, sed, awk', 'acc'),
        B('w3', 70, 0, 30, 20, 'Weeks 9–13: shell scripting', 'acc'),
        B('w4', 0, 40, 30, 20, 'Weeks 13–14: disks, LVM, network', 'acc'),
        B('w5', 35, 40, 30, 20, 'Week 15: SSH, logs, backup', 'acc'),
        B('w6', 70, 40, 30, 20, 'Week 16: security, troubleshooting', 'acc'),
        B('tk', 20, 80, 60, 20, 'All of it → the toolkit project', 'good'),
      ], edges: [
        { a: 'w4', b: 'tk' }, { a: 'w5', b: 'tk' }, { a: 'w6', b: 'tk' },
      ] },
      side: { head: 'What you can now do', items: ['Run a server from the shell.', 'Automate with scripts and timers.', 'Store, network and secure it.', 'Recover when it breaks.'] },
    },
    {
      type: 'code', title: 'Toolkit module: user management', lang: 'bash', file: 'toolkit.sh (users)',
      code: `users_menu() {
  echo "a) Add  d) Delete  l) Lock  u) Unlock  s) List"
  read -rp "Users> " op
  case "$op" in
    a) read -rp "New user: " u
       if id "$u" &>/dev/null; then
         echo "$u already exists"; return
       fi
       useradd -m -s /bin/bash "$u" && passwd -e "$u" \\
         && log "user added: $u" ;;
    d) read -rp "Delete user: " u
       read -rp "Really delete $u and home? (y/N) " ok
       [[ $ok == y ]] && userdel -r "$u" && log "deleted: $u" ;;
    l) read -rp "Lock: " u; usermod -L "$u" && log "lock: $u" ;;
    u) read -rp "Unlock: " u; usermod -U "$u" && log "unlock: $u" ;;
    s) awk -F: '$3>=1000 && $3<65534 {print $1}' /etc/passwd ;;
    *) echo "Invalid option: $op" ;;
  esac
}`,
      codeW: 8.4,
      points: ['Checks before acting.', 'Confirms before deleting.', 'passwd -e forces a new password.'],
    },
    {
      type: 'code', title: 'Toolkit modules: backup and monitoring', lang: 'bash', file: 'toolkit.sh (backup, monitor)',
      code: `run_backup() {
  local dest=/backup/$(date +%F) src=\${1:-/home}
  mkdir -p "$dest"
  if tar -czf "$dest/home.tar.gz" "$src" 2>>"$LOG"; then
    log "backup ok: $src -> $dest"
    find /backup -maxdepth 1 -type d -mtime +7 -exec rm -rf {} +
  else
    log "backup FAILED: $src"; echo "Backup failed, see $LOG"
  fi
}

monitor() {
  echo "Load: $(cut -d' ' -f1-3 /proc/loadavg)  cores: $(nproc)"
  free -h | awk '/Mem/ {print "Memory available:", $7}'
  df -h --output=target,pcent -x tmpfs | awk 'NR>1 && $2+0>=80'
  ps -eo pid,comm,pcpu --sort=-pcpu | head -4
}`,
      codeW: 8.4,
      points: ['Keeps 7 days of backups.', 'Failures are logged and shown.', 'Lists disks at 80% or more.'],
    },
    {
      type: 'mistakes', title: 'Security and troubleshooting mistakes',
      items: [
        { bad: 'Enabling ufw on a remote server before allowing SSH.', fix: 'You are locked out. Allow 22/tcp first, then enable.' },
        { bad: 'Giving a user full sudo to run one script.', fix: 'Use a sudoers drop-in for that one command.' },
        { bad: 'Changing three things at once to “fix” a problem.', fix: 'You will not know what worked. One change, then test.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which ufw command should come first on a remote server?', options: ['ufw enable', 'ufw default deny incoming, then allow 22/tcp', 'ufw reset', 'ufw allow 80/tcp'], answer: 1, why: 'Set the policy and allow SSH before enabling, or you lose access.' },
      { q: 'With firewalld, a rule disappears after reboot. Why?', options: ['firewalld is broken', 'It was added without --permanent', 'The zone was trusted', 'SELinux removed it'], answer: 1, why: 'Rules without --permanent only change the running configuration.' },
    ] },
    {
      type: 'lab', title: 'Lab 15: toolkit modules', ref: 'T30 · Lab 15', time: '2 hours',
      goal: 'Turn the toolkit skeleton into working modules for users, backup, monitoring and a security check, each logged and tested.',
      steps: [
        'Implement users_menu with checks and confirmations.',
        'Implement run_backup with retention and a restore test.',
        'Implement monitor and a hardening-check option.',
        'Run your test cases; fix every failure you find.',
      ],
      deliver: 'Working modules pushed to Git, with test results in the README; trainer progress check before assessment 15.',
      visual: { kind: 'terminal', title: 'toolkit.sh', lines: ['Choose: 3', 'Load: 0.42 0.38 0.30 cores: 2', 'Memory available: 1.1Gi', '/var 83%', 'Choose: q'] },
    },

    // ---------------- Session 45 ----------------
    { type: 'divider', n: 45, icon: 'LuClipboardCheck', topics: ['Assessment 15 tasks', 'Log analysis module', 'Scheduled health report', 'Test cases and report', 'Demonstration and viva'] },
    {
      type: 'keyidea', icon: 'LuTrophy',
      statement: 'Assessment 15 is the course mini project: a menu-driven system administration toolkit that a real administrator could use. You submit the script, its test cases and a short report, then demonstrate it live and answer viva questions. Everything from the course is allowed.',
      sub: 'Examiners value a toolkit that never crashes, logs what it does and explains its errors over one with many half-working features.',
    },
    {
      type: 'cards', title: 'Assessment 15: the five modules',
      cards: [
        { icon: 'LuUsers', head: 'Users', text: 'Add, delete, lock, unlock and list users, with checks and confirmation.' },
        { icon: 'LuArchive', head: 'Backup', text: 'Compressed, dated backups with retention and a tested restore.' },
        { icon: 'LuActivity', head: 'Monitoring and logs', text: 'Load, memory, disk and processes; summary of errors and failed logins.' },
        { icon: 'LuCalendarClock', head: 'Health report', text: 'A report written on a schedule by cron or a systemd timer.' },
      ],
    },
    {
      type: 'table', title: 'Requirements every module must meet',
      head: ['Requirement', 'How to show it'],
      widths: [0.36, 0.64],
      rows: [
        ['Runs as a menu until you quit', 'while loop with case; q exits cleanly'],
        ['Never crashes on bad input', 'Invalid options and empty input print a message'],
        ['Checks before changing anything', 'id, test -d, confirmation for deletes'],
        ['Logs every action', 'Timestamped lines in /var/log/toolkit/toolkit.log'],
        ['Fails loudly and clearly', 'Exit codes checked; errors shown and logged'],
        ['Readable code', 'One function per task, comments, shellcheck clean'],
      ],
      note: 'Run shellcheck toolkit.sh before submitting. It catches unquoted variables and other common bugs.',
    },
    {
      type: 'code', title: 'Log analysis module', lang: 'bash', file: 'toolkit.sh (logs)',
      code: `log_summary() {
  local since=\${1:-"24 hours ago"}
  echo "== Errors since $since =="
  journalctl -p err --since "$since" --no-pager | tail -5

  echo "== Failed SSH logins: top 5 source IPs =="
  journalctl -u ssh --since "$since" --no-pager \\
    | grep -oP 'Failed password .* from \\K[0-9.]+' \\
    | sort | uniq -c | sort -rn | head -5

  echo "== Successful logins =="
  last -n 5 -w | head -5

  echo "== Disk usage in /var/log =="
  du -sh /var/log/* 2>/dev/null | sort -h | tail -3
}`,
      points: ['Pipelines from weeks 5–8.', 'Top attacking IPs in one line.', 'On RHEL the unit is sshd.'],
    },
    {
      type: 'code', title: 'Health report on a schedule', lang: 'bash', file: 'health_report and cron',
      code: `health_report() {
  local out=/var/log/toolkit/health-$(date +%F).txt
  {
    echo "Health report for $(hostname) at $(date '+%F %T')"
    monitor
    log_summary "24 hours ago"
  } > "$out" 2>&1
  log "health report written: $out"
  echo "Saved to $out"
}

# toolkit.sh --report runs it without the menu:
[[ \${1:-} == --report ]] && { health_report; exit 0; }

# schedule daily at 07:30 (sudo crontab -e):
# 30 7 * * * /usr/local/bin/toolkit.sh --report`,
      points: ['Reuses monitor and log_summary.', 'A flag skips the menu for cron.', 'A dated file per day.'],
    },
    {
      type: 'compare', title: 'cron or a systemd timer?', vs: true,
      cols: [
        { head: 'cron', icon: 'LuClock', tone: 'acc', items: ['One line in a crontab', 'Everywhere, very simple', 'Output lost unless redirected', 'Missed runs are skipped'] },
        { head: 'systemd timer', icon: 'LuTimer', tone: 'good', items: ['A .service plus a .timer unit', 'Logs in journalctl automatically', 'Persistent=true catches up', 'systemctl list-timers to check'] },
      ],
      verdict: 'Either is accepted. A timer earns a little credit for logging and catching up after downtime; explain your choice in the viva.',
    },
    {
      type: 'table', title: 'Test cases to include',
      head: ['#', 'Test', 'Expected result'],
      widths: [0.08, 0.46, 0.46],
      rows: [
        ['1', 'Choose 9 at the main menu', '“Invalid choice: 9”; menu shown again'],
        ['2', 'Add a user who already exists', '“asha already exists”; nothing changed'],
        ['3', 'Delete a user, answer N', 'User kept; nothing logged'],
        ['4', 'Back up, then restore one file to /tmp', 'Restored file identical (diff shows nothing)'],
        ['5', 'Fill a test disk past 80%', 'Monitor lists it'],
        ['6', 'toolkit.sh --report from cron', 'Dated report file; log line added'],
      ],
      note: 'Write each test as input, expected result and actual result. Failed tests that you then fixed are worth showing.',
    },
    {
      type: 'table', title: 'The report: two to four pages',
      head: ['Section', 'What to write'],
      widths: [0.26, 0.74],
      rows: [
        ['Purpose', 'What the toolkit does and who would use it'],
        ['Design', 'Menu structure, one line per function, where logs and backups go'],
        ['Installation', 'Copy to /usr/local/bin, permissions, cron or timer set-up'],
        ['Test results', 'The test-case table with actual results'],
        ['Limitations', 'What it cannot do yet and how you would extend it'],
      ],
      note: 'Screenshots of a test run help, but the text must explain what each one shows.',
    },
    {
      type: 'table', title: 'How assessment 15 is marked',
      head: ['Part', 'Marks', 'Evidence'],
      widths: [0.32, 0.12, 0.56],
      rows: [
        ['Modules work', '8', 'Users, backup, monitoring and logs, health report (2 each)'],
        ['Robustness', '3', 'Invalid input, missing files and failures handled'],
        ['Logging and scheduling', '2', 'Action log; report runs on a schedule'],
        ['Test cases and report', '3', 'At least six tests with results; clear report'],
        ['Demonstration and viva', '4', 'Live run; explains any line the examiner points to'],
      ],
      note: 'Total 20, illustrative split. Copying another team’s script scores zero for both.',
    },
    {
      type: 'cards', title: 'Viva questions to expect',
      cards: [
        { icon: 'LuCode', head: 'Explain this line', text: 'Any line of your script: what it does and what happens if it fails.' },
        { icon: 'LuShieldCheck', head: 'Why run as root?', text: 'Which modules need root, and how you would narrow that with sudo.' },
        { icon: 'LuWrench', head: 'Break it', text: 'The examiner fills a disk or stops a service. Find and fix it live.' },
        { icon: 'LuTrendingUp', head: 'Extend it', text: 'How would you add e-mail alerts or a second server?' },
      ],
    },
    {
      type: 'mistakes', title: 'Assessment 15 mistakes',
      items: [
        { bad: 'Unquoted variables: rm -rf $dir/*.', fix: 'An empty variable deletes the wrong files. Quote and check it.' },
        { bad: 'A report that only works when run by hand.', fix: 'Cron has a tiny PATH. Use full paths and test from cron.' },
        { bad: 'A backup you have never restored.', fix: 'Restore one file in the demo and diff it with the original.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Your report works by hand but is empty when cron runs it. Most likely cause?', options: ['cron is disabled', 'cron’s minimal PATH and environment', 'The disk is full', 'bash is missing'], answer: 1, why: 'Cron runs with a small PATH; use full paths or set PATH in the script.' },
      { q: 'Which command lists the top source IPs of failed SSH logins?', options: ['last -f', 'journalctl … | grep … | sort | uniq -c | sort -rn', 'ss -tlpn', 'ufw status'], answer: 1, why: 'Extract the IPs, count duplicates with uniq -c and sort by count.' },
    ] },
    {
      type: 'lab', title: 'Lab assessment 15: toolkit, report and viva', ref: 'Lab 15 (hours 59–60)', time: '2 hours',
      goal: 'Complete the menu-driven system administration toolkit, submit the script, test cases and report, then demonstrate it and answer viva questions.',
      steps: [
        'Finish log analysis and the scheduled health report.',
        'Run all test cases; record actual results.',
        'Submit toolkit.sh, tests and the report to Git.',
        'Demonstrate live and answer the viva.',
      ],
      deliver: 'Command log or scripts for lab assessment 15 in your repository, report attached; trainer sign-off and viva marks recorded.',
      visual: { kind: 'terminal', title: 'final check', lines: ['$ shellcheck toolkit.sh', '$ sudo ./toolkit.sh --report', 'Saved to /var/log/toolkit/', '  health-2027-05-07.txt', '$ git push origin main'] },
    },
  ],
  recap: [
    'Security is layered: a default-deny firewall, key-only SSH, prompt updates and least privilege for people and services.',
    'ufw and firewalld express the same idea; allow SSH first, and make firewalld rules --permanent.',
    'Troubleshoot by observing, hypothesising, testing one change at a time and recording the fix; check CPU, memory, disk, then logs.',
    'The toolkit joins the whole course: users, backups, monitoring, log analysis and a scheduled health report.',
    'Assessment 15 rewards robustness, logging, honest test cases and being able to explain every line in the viva.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Write the ufw rules for a server that serves only HTTPS and SSH from 192.168.56.0/24.', 'List every user with sudo rights on your VM.'] },
    { level: 'Core', items: ['Turn health_report into a systemd service and timer with Persistent=true.', 'Add a hardening-check option to the toolkit using the checklist table.'] },
    { level: 'Stretch', items: ['Install fail2ban and show it banning an IP after failed SSH logins.', 'Make the toolkit run its monitor module on db01 over SSH as well.'] },
  ],
  next: {
    cards: [
      { icon: 'LuGraduationCap', k: 'After this week', t: 'The course is complete. Revise weeks 1–16 for the end-term exam, and keep practising RHCSA-style tasks on your VMs.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Assessment 15 submitted: toolkit, test cases and report in Git; demonstration and viva completed.' },
      { icon: 'LuBookOpen', k: 'Keep going', t: 'Run a small real server (a personal site or a lab service) and apply every layer of this week’s checklist to it.' },
    ],
  },
};
