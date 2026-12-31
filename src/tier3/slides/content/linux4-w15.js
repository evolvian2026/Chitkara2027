// Linux Administration, week 15: SSH keys and file transfer, lab assessment 14 on networking, SSH, logs and ufw, then logs, monitoring and backup. Sessions 41–43.
module.exports = {
  weekTitle: 'SSH, assessment 14, logs and backup',
  outcomes: [
    { icon: 'LuKeyRound', t: 'Log in to a remote server with SSH keys, and turn off password and root logins safely.' },
    { icon: 'LuArrowLeftRight', t: 'Copy files and folders between machines with scp, sftp and rsync.' },
    { icon: 'LuClipboardCheck', t: 'Pass lab assessment 14: two-VM network, SSH, login records in the logs and a ufw firewall.' },
    { icon: 'LuScrollText', t: 'Filter logs with journalctl, read /var/log and keep logs in check with logrotate.' },
    { icon: 'LuArchive', t: 'Monitor CPU, memory and disk, and plan backups that you have actually tested restoring.' },
  ],
  roadmap: [
    { icon: 'LuNetwork', k: 'Week 14', t: 'LVM and networking', s: 'df, du, LVM; assessment 13; ip, nmcli.' },
    { icon: 'LuMapPin', k: 'This week', t: 'SSH, logs and backup', s: 'Keys, rsync; assessment 14; journalctl.' },
    { icon: 'LuShieldCheck', k: 'Week 16', t: 'Security and the toolkit', s: 'ufw, review; assessment 15 and viva.' },
    { icon: 'LuFlaskConical', k: 'Labs 14–15', t: 'SSH and the toolkit', s: 'Key login between VMs; project menu.' },
  ],
  body: [
    // ---------------- Session 41 ----------------
    { type: 'divider', n: 41, icon: 'LuKeyRound', topics: ['How SSH works', 'Key pairs with ssh-keygen', 'ssh-copy-id and authorized_keys', 'Hardening sshd_config', 'scp, sftp and rsync'] },
    {
      type: 'keyidea', icon: 'LuKeyRound',
      statement: 'SSH (Secure Shell) gives you an encrypted terminal on a remote machine over the network, usually on TCP port 22. Almost every Linux server is run this way: no screen, no keyboard, just sshd listening. The same channel also carries file copies (scp, sftp, rsync) and tunnels.',
      sub: 'Answer to last week’s question: you log in to db01 with ssh from web01 or your laptop, and copy files to it with scp or rsync.',
    },
    {
      type: 'diagram', title: 'Client, server and the files involved',
      visual: { kind: 'boxes', nodes: [
        { id: 'c', x: 0, y: 30, w: 26, h: 26, t: 'web01 (client)', s: 'ssh, scp, rsync', tone: 'acc' },
        { id: 'k', x: 0, y: 76, w: 26, h: 22, t: '~/.ssh/id_ed25519', s: 'private key: never share', tone: 'warn' },
        { id: 's', x: 70, y: 30, w: 30, h: 26, t: 'db01 (server)', s: 'sshd on port 22', tone: 'acc' },
        { id: 'a', x: 70, y: 76, w: 30, h: 22, t: '~/.ssh/authorized_keys', s: 'public keys allowed in', tone: 'good' },
        { id: 'h', x: 0, y: 0, w: 26, h: 20, t: '~/.ssh/known_hosts', tone: 'soft' },
        { id: 'cfg', x: 70, y: 0, w: 30, h: 20, t: '/etc/ssh/sshd_config', tone: 'soft' },
      ], edges: [
        { a: 'c', b: 's', t: 'encrypted, TCP 22' },
        { a: 'c', b: 'k', noHead: true },
        { a: 's', b: 'a', noHead: true },
        { a: 'c', b: 'h', noHead: true, dash: true },
        { a: 's', b: 'cfg', noHead: true, dash: true },
      ] },
      side: { head: 'Four files to know', items: ['known_hosts: servers you trust.', 'id_ed25519: your private key.', 'authorized_keys: who may log in.', 'sshd_config: server settings.'] },
    },
    {
      type: 'code', title: 'First login with a password', lang: 'bash', file: 'first-login.sh',
      code: `# on db01: is the server installed and running?
sudo apt install -y openssh-server      # Ubuntu
sudo systemctl enable --now ssh         # 'sshd' on RHEL family
ss -tlnp | grep :22                     # listening on port 22?

# on web01: connect as user asha
ssh asha@db01                     # or asha@192.168.56.20
# The authenticity of host 'db01' can't be established.
# ED25519 key fingerprint is SHA256:Qx3...
# Are you sure you want to continue connecting? yes

# run one command remotely and come back
ssh asha@db01 'uptime; df -h /'
exit                                    # or Ctrl-D`,
      points: ['Check the fingerprint the first time.', 'It is saved in known_hosts.', 'A quoted command runs remotely.'],
    },
    {
      type: 'keyidea', icon: 'LuLock',
      statement: 'Key-based login uses a pair of keys. The private key stays on your machine; the public key goes into authorized_keys on every server you want to reach. The server sends a challenge only the private key can answer, so no password ever crosses the network, and there is nothing for an attacker to guess.',
      sub: 'Protect the private key with a passphrase, and let ssh-agent remember it for the session.',
    },
    {
      type: 'steps', title: 'Setting up key login in four commands',
      steps: [
        { icon: 'LuKey', head: 'Generate', text: 'ssh-keygen -t ed25519 creates the pair in ~/.ssh.' },
        { icon: 'LuSend', head: 'Copy', text: 'ssh-copy-id asha@db01 appends the public key on the server.' },
        { icon: 'LuLogIn', head: 'Test', text: 'ssh asha@db01 should log in without a password prompt.' },
        { icon: 'LuShieldCheck', head: 'Harden', text: 'Only then turn off password login in sshd_config.' },
      ],
    },
    {
      type: 'code', title: 'ssh-keygen and ssh-copy-id', lang: 'bash', file: 'keys.sh',
      code: `# 1. on web01: make a key pair (Enter for the default path)
ssh-keygen -t ed25519 -C "asha@web01"
#   ~/.ssh/id_ed25519      private  (mode 600)
#   ~/.ssh/id_ed25519.pub  public   (safe to share)

# 2. copy the public key to db01 (asks for the password once)
ssh-copy-id asha@db01

# 3. log in: no password now, only the key passphrase
ssh asha@db01

# 4. remember the passphrase for this session
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
ssh-add -l                       # list loaded keys`,
      points: ['ed25519: short, fast, modern.', 'ssh-copy-id fixes permissions too.', 'ssh-agent saves retyping.'],
    },
    {
      type: 'table', title: 'Permissions SSH insists on',
      head: ['Path', 'Mode', 'If wrong'],
      widths: [0.38, 0.14, 0.48],
      rows: [
        ['~/.ssh', '700', 'Server ignores your keys'],
        ['~/.ssh/authorized_keys', '600', 'Key login silently refused'],
        ['~/.ssh/id_ed25519 (private)', '600', 'Client refuses: “UNPROTECTED KEY”'],
        ['~/.ssh/id_ed25519.pub', '644', 'Fine either way'],
        ['Home directory', '755 or tighter', 'Group-writable home blocks keys'],
      ],
      note: 'Key login falls back to a password when these are wrong. Check the server log: journalctl -u ssh shows “bad ownership or modes”.',
    },
    {
      type: 'code', title: 'Hardening sshd_config', lang: 'bash', file: 'harden-ssh.sh',
      code: `# keep a second session open while you do this!
sudo cp /etc/ssh/sshd_config /etc/ssh/sshd_config.bak

# a drop-in file is cleaner than editing the main file
sudo tee /etc/ssh/sshd_config.d/10-hardening.conf <<'EOF'
PasswordAuthentication no
PermitRootLogin no
PubkeyAuthentication yes
AllowUsers asha deploy
MaxAuthTries 3
EOF

sudo sshd -t                 # test syntax: silent means OK
sudo systemctl reload ssh    # existing sessions stay up

# from a NEW terminal, prove you can still get in
ssh asha@db01`,
      points: ['Test with sshd -t before reload.', 'Never close your only session.', 'AllowUsers is a whitelist.'],
    },
    {
      type: 'mistakes', title: 'How people lock themselves out',
      items: [
        { bad: 'Turning off passwords before testing key login.', fix: 'You cannot get back in. Test the key from a second terminal first.' },
        { bad: 'Reloading sshd with a typo in the config.', fix: 'sshd may not start. Run sudo sshd -t before every reload.' },
        { bad: 'Enabling ufw without allowing SSH first.', fix: 'Your session drops. Run ufw allow OpenSSH, then ufw enable.' },
      ],
    },
    {
      type: 'code', title: '~/.ssh/config saves typing', lang: 'bash', file: '~/.ssh/config',
      code: `Host db
    HostName 192.168.56.20
    User asha
    IdentityFile ~/.ssh/id_ed25519

Host web
    HostName 192.168.56.10
    User asha

Host *
    ServerAliveInterval 60      # keep idle sessions alive

# now these all work:
#   ssh db
#   scp report.txt db:/tmp/
#   rsync -av site/ web:/var/www/site/`,
      points: ['Short names for long hosts.', 'scp and rsync use it too.', 'Mode 600, like other ssh files.'],
    },
    {
      type: 'compare', title: 'scp or rsync?', vs: true,
      cols: [
        { head: 'scp', icon: 'LuCopy', tone: 'acc', items: ['Copies files, -r for folders', 'Always copies everything', 'Simple, on every system', 'Good for one-off small copies'] },
        { head: 'rsync', icon: 'LuRefreshCw', tone: 'good', items: ['Copies only what changed', 'Resumes and can delete extras', 'Shows progress, keeps permissions', 'Good for backups and big folders'] },
      ],
      verdict: 'Use scp for a quick single file, rsync for anything you will copy more than once. sftp gives an interactive prompt (ls, get, put) when you need to browse.',
    },
    {
      type: 'code', title: 'Copying files: scp, sftp, rsync', lang: 'bash', file: 'transfer.sh',
      code: `# scp: source then destination; host:path is remote
scp notes.txt asha@db01:/tmp/              # local -> remote
scp asha@db01:/var/log/syslog ./db-syslog  # remote -> local
scp -r site/ asha@db01:~/site/             # a whole folder

# sftp: interactive
sftp asha@db01
#   sftp> ls    sftp> get backup.tar.gz    sftp> put a.txt

# rsync: archive mode, verbose, compress, show progress
rsync -avz --progress site/ asha@db01:~/site/
# run it again: only changed files are sent
rsync -avz --delete site/ asha@db01:~/site/   # mirror exactly
rsync -avzn --delete site/ asha@db01:~/site/  # -n: dry run`,
      points: ['A trailing / means “contents of”.', '--delete removes extra files.', 'Always dry-run --delete first.'],
    },
    {
      type: 'diagram', title: 'rsync sends only the difference',
      visual: { kind: 'chart', type: 'bar', title: 'Data sent to mirror a 2 GB site folder (illustrative)', xTitle: 'Run', legend: true, data: [
        { name: 'scp -r (MB)', labels: ['1st run', '2nd run', '3rd run'], values: [2000, 2000, 2000] },
        { name: 'rsync (MB)', labels: ['1st run', '2nd run', '3rd run'], values: [2000, 14, 3] },
      ] },
      side: { head: 'Why it matters', items: ['First run: both copy everything.', 'Later runs: rsync sends only changes.', 'Nightly backups finish in seconds.', 'Numbers are illustrative.'] },
    },
    { type: 'quiz', questions: [
      { q: 'Which file on db01 lists the public keys allowed to log in as asha?', options: ['/etc/ssh/sshd_config', '~/.ssh/known_hosts', '~/.ssh/authorized_keys', '~/.ssh/id_ed25519'], answer: 2, why: 'ssh-copy-id appends your public key to authorized_keys on the server.' },
      { q: 'You set PasswordAuthentication no. What do you do before reloading?', options: ['Reboot', 'sudo sshd -t and test a key login', 'Delete known_hosts', 'Disable ufw'], answer: 1, why: 'Check the syntax and prove key login works, or you may lock yourself out.' },
    ] },
    {
      type: 'lab', title: 'Lab 14: key-based SSH between the VMs', ref: 'T28 · Lab 14', time: '1 hour',
      goal: 'Set up key login from web01 to db01, harden sshd on db01, and move files both ways with scp and rsync.',
      steps: [
        'Install and enable sshd on db01; log in once by password.',
        'ssh-keygen on web01; ssh-copy-id to db01; test.',
        'Drop-in config: no passwords, no root; sshd -t; reload.',
        'scp one file each way; rsync a folder twice; compare.',
      ],
      deliver: 'Screenshot of a password-free login, your 10-hardening.conf, and the two rsync summaries showing bytes sent; trainer sign-off.',
      visual: { kind: 'terminal', title: 'web01', lines: ['$ ssh db hostname', 'db01', '$ rsync -az site/ db:site/ --stats', 'Total bytes sent: 1.23M', '$ rsync -az site/ db:site/ --stats', 'Total bytes sent: 412'] },
    },

    // ---------------- Session 42 ----------------
    { type: 'divider', n: 42, icon: 'LuClipboardCheck', topics: ['Lab assessment 14', 'Network and SSH tasks', 'Login records in the logs', 'ufw: only SSH and web', 'CAT3 scope: lectures 21–30'] },
    {
      type: 'cards', title: 'Lab assessment 14: four tasks, two hours',
      cards: [
        { icon: 'LuNetwork', head: 'Network', text: 'web01 and db01 on 192.168.56.0/24 by name, both ways, after a reboot.' },
        { icon: 'LuKeyRound', head: 'SSH', text: 'Key login web01 → db01 only; passwords and root login off on db01.' },
        { icon: 'LuScrollText', head: 'Logs', text: 'Find today’s failed and successful SSH logins on db01, with times and source IPs.' },
        { icon: 'LuShield', head: 'Firewall', text: 'ufw on db01: allow only SSH and HTTP/HTTPS; default deny incoming.' },
      ],
    },
    {
      type: 'diagram', title: 'The setup you must end with',
      visual: { kind: 'boxes', nodes: [
        { id: 'w', x: 0, y: 36, w: 26, h: 28, t: 'web01', s: '192.168.56.10', tone: 'acc' },
        { id: 'fw', x: 40, y: 36, w: 18, h: 28, t: 'ufw', s: '22, 80, 443 only', tone: 'warn' },
        { id: 'd', x: 72, y: 36, w: 28, h: 28, t: 'db01', s: '192.168.56.20', tone: 'acc' },
        { id: 'k', x: 0, y: 0, w: 26, h: 20, t: 'id_ed25519', tone: 'soft' },
        { id: 'j', x: 72, y: 80, w: 28, h: 20, t: 'journal: sshd logins', tone: 'good' },
        { id: 'x', x: 40, y: 80, w: 18, h: 20, t: 'port 5432', tone: 'bad' },
      ], edges: [
        { a: 'w', b: 'fw', t: 'ssh' }, { a: 'fw', b: 'd' }, { a: 'w', b: 'k', noHead: true }, { a: 'd', b: 'j', noHead: true }, { a: 'x', b: 'fw', dash: true, tone: 'bad' },
      ] },
      side: { head: 'Rules', items: ['Work only on the two VMs.', 'Use only the listed commands.', 'Keep a session open on db01.', 'Log every command you run.'] },
    },
    {
      type: 'table', title: 'The commands you may use',
      head: ['Area', 'Commands'],
      widths: [0.26, 0.74],
      rows: [
        ['Network', 'ip, ping, ss, dig, nmcli, hostnamectl, /etc/hosts'],
        ['SSH', 'ssh, ssh-keygen, ssh-copy-id, scp, rsync, sshd -t'],
        ['Logs', 'journalctl, grep, last, lastb, /var/log/auth.log'],
        ['Firewall', 'ufw (status, allow, deny, default, enable, delete)'],
      ],
      note: 'CAT3 covers lectures 21–30: scripting, scheduling, disks and LVM, networking and SSH. These same commands appear in the written paper.',
    },
    {
      type: 'code', title: 'Finding SSH logins in the logs', lang: 'bash', file: 'logins.sh',
      code: `# all sshd messages since midnight (unit is 'sshd' on RHEL)
sudo journalctl -u ssh --since today

# failed attempts: wrong password or unknown user
sudo journalctl -u ssh --since today | grep -E 'Failed|Invalid'

# successful logins and how (password or publickey)
sudo journalctl -u ssh --since today | grep 'Accepted'

# top source IPs of failures
sudo journalctl -u ssh --since today | grep 'Failed' \\
  | grep -oE 'from [0-9.]+' | sort | uniq -c | sort -rn

# the classic files and tools
sudo grep 'sshd' /var/log/auth.log | tail   # Ubuntu
last -n 5        # recent successful logins
sudo lastb -n 5  # recent failed logins`,
      points: ['journalctl -u filters by unit.', 'grep, sort, uniq -c count IPs.', 'last and lastb read wtmp/btmp.'],
    },
    {
      type: 'diagram', title: 'What sshd writes to the journal',
      visual: { kind: 'terminal', title: 'journalctl -u ssh --since today', lines: ['10:02 Failed password for root', '      from 192.168.56.1 port 51122', '10:02 Invalid user admin from', '      192.168.56.1 port 51130', '10:05 Accepted publickey for asha', '      from 192.168.56.10 ED25519', '10:05 session opened for asha'] },
      side: { head: 'Reading it', items: ['Failed password: wrong password.', 'Invalid user: no such account.', 'Accepted publickey: key login.', 'Note the time and source IP.'] },
    },
    {
      type: 'keyidea', icon: 'LuShield',
      statement: 'A host firewall decides which incoming connections reach your services. ufw (Uncomplicated Firewall) is the friendly front end on Ubuntu: set the defaults to deny incoming and allow outgoing, then open only the ports you actually serve. Everything else is dropped before it reaches a program.',
      sub: 'Order matters on a remote machine: allow SSH first, then enable the firewall.',
    },
    {
      type: 'code', title: 'ufw: allow only SSH and web', lang: 'bash', file: 'firewall.sh',
      code: `sudo ufw status                     # inactive at first

# defaults: block everything coming in, allow going out
sudo ufw default deny incoming
sudo ufw default allow outgoing

# open what db01 must serve (SSH FIRST!)
sudo ufw allow OpenSSH              # same as 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# optional: SSH only from the host-only network
# sudo ufw allow from 192.168.56.0/24 to any port 22 proto tcp

sudo ufw enable
sudo ufw status numbered            # check the rules
sudo ufw delete 3                   # remove rule number 3`,
      points: ['Defaults first, then allow rules.', 'OpenSSH is an app profile.', 'status numbered helps delete.'],
    },
    {
      type: 'code', title: 'Proving it works from web01', lang: 'bash', file: 'verify14.sh',
      code: `# network and names, both directions
ping -c 2 db01 && ssh db 'ping -c 2 web01'

# key login only: password must be refused
ssh db hostname                                   # works
ssh -o PubkeyAuthentication=no asha@db01   # denied

# firewall: 22 and 80 open, 5432 blocked
nc -zv db01 22        # succeeded
nc -zv db01 80        # succeeded (if a web server runs)
nc -zv -w 3 db01 5432 # timed out

# on db01
sudo ufw status verbose
sudo journalctl -u ssh --since today | grep -cE 'Failed|Invalid'`,
      codeW: 8.4,
      points: ['Test each requirement.', 'A refused password is the proof.', 'Timeout means dropped by ufw.'],
    },
    {
      type: 'table', title: 'How assessment 14 is marked',
      head: ['Part', 'Marks', 'Evidence'],
      widths: [0.34, 0.12, 0.54],
      rows: [
        ['Network by name, both ways', '5', 'ping by name in both directions after reboot'],
        ['SSH keys and hardening', '5', 'Key login works; password login refused'],
        ['Login records', '4', 'Failed and accepted logins with times and IPs'],
        ['ufw rules', '4', 'ufw status verbose; blocked-port test'],
        ['Command log and viva', '2', 'assessment14.log; two short questions'],
      ],
      note: 'Total 20. A lock-out is not a fail: use the VM console to recover, and explain what went wrong in the viva.',
    },
    {
      type: 'mistakes', title: 'Where marks are lost in assessment 14',
      items: [
        { bad: 'Editing /etc/hosts on only one VM.', fix: 'Names resolve one way only. Add both entries on both machines.' },
        { bad: 'Showing a key login without showing passwords are refused.', fix: 'Half the SSH marks. Test with PubkeyAuthentication=no.' },
        { bad: 'Pasting log lines with no times or source IPs.', fix: 'The task asks when and from where. Keep the full lines.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'After ufw default deny incoming, which command must come before ufw enable on a remote server?', options: ['ufw reload', 'ufw allow OpenSSH', 'ufw reset', 'ufw logging on'], answer: 1, why: 'Without it the firewall blocks your own SSH session.' },
      { q: 'Which line shows a successful key login?', options: ['Failed password for asha', 'Invalid user asha', 'Accepted publickey for asha', 'Connection closed by asha'], answer: 2, why: '“Accepted publickey” means authentication by key succeeded.' },
    ] },
    {
      type: 'lab', title: 'Lab assessment 14: networking, SSH, logs, ufw', ref: 'Lab 14 (hours 55–56)', time: '2 hours',
      goal: 'Complete all four tasks on web01 and db01 within two hours, with a full command log, and answer two viva questions.',
      steps: [
        'Start logging: script or tee into assessment14.log.',
        'Network by name, then SSH keys and hardening.',
        'Extract failed and accepted logins with times, IPs.',
        'ufw on db01; run the verification commands.',
      ],
      deliver: 'assessment14.log, ufw status verbose output and the login summary uploaded to the LMS; trainer sign-off after the viva.',
      visual: { kind: 'terminal', title: 'db01', lines: ['$ sudo ufw status', 'Status: active', '22/tcp (OpenSSH)  ALLOW  Anywhere', '80/tcp            ALLOW  Anywhere', '443/tcp           ALLOW  Anywhere'] },
    },

    // ---------------- Session 43 ----------------
    { type: 'divider', n: 43, icon: 'LuScrollText', topics: ['journalctl filters', '/var/log and logrotate', 'Monitoring CPU, memory, disk', 'Backup types', 'Testing a restore'] },
    {
      type: 'keyidea', icon: 'LuScrollText',
      statement: 'Logs are the server’s diary: what started, what failed, who logged in. systemd’s journal collects messages from every service in one place, indexed by unit, time and priority, so you can ask precise questions instead of scrolling. Monitoring tells you what is happening now; logs tell you what happened.',
      sub: 'When something breaks, the first two commands are usually systemctl status and journalctl.',
    },
    {
      type: 'code', title: 'journalctl filters', lang: 'bash', file: 'journal.sh',
      code: `journalctl -u nginx                   # one unit (service)
journalctl -u nginx -f                # follow, like tail -f
journalctl --since "2027-04-26 09:00" --until "10:00"
journalctl --since "1 hour ago"
journalctl -p err -b                  # errors since this boot
journalctl -p warning..err            # a range of priorities
journalctl -b -1                      # the previous boot
journalctl _PID=1234                  # one process
journalctl -k                         # kernel messages (dmesg)
journalctl -u ssh -o short-iso -n 20  # last 20, ISO times
journalctl --disk-usage               # how much space logs use
sudo journalctl --vacuum-time=14d     # keep only 14 days`,
      points: ['Combine -u, --since and -p.', '-b limits to one boot.', 'Vacuum to cap journal size.'],
    },
    {
      type: 'table', title: 'Journal priorities',
      head: ['Number', 'Name', 'Example'],
      widths: [0.14, 0.2, 0.66],
      rows: [
        ['0–2', 'emerg, alert, crit', 'Kernel panic, disk controller failure'],
        ['3', 'err', 'Service failed to start, config error'],
        ['4', 'warning', 'Disk 90% full, retrying a connection'],
        ['5–6', 'notice, info', 'Service started, user logged in'],
        ['7', 'debug', 'Detailed tracing, normally off'],
      ],
      note: 'journalctl -p err shows priority 3 and everything more serious (0–3). Start there when diagnosing.',
    },
    {
      type: 'table', title: 'Classic files in /var/log',
      head: ['File', 'What it holds', 'Distro'],
      widths: [0.32, 0.46, 0.22],
      rows: [
        ['/var/log/syslog, messages', 'General system messages', 'Ubuntu, RHEL'],
        ['/var/log/auth.log, secure', 'Logins, sudo, SSH', 'Ubuntu, RHEL'],
        ['/var/log/kern.log', 'Kernel messages', 'Ubuntu'],
        ['/var/log/apt/, dnf.log', 'Package installs and updates', 'Ubuntu, RHEL'],
        ['/var/log/nginx/', 'access.log and error.log', 'Any'],
      ],
      note: 'Many services still write plain text files here as well as to the journal. grep, tail -f and less work on all of them.',
    },
    {
      type: 'code', title: 'logrotate keeps logs from filling the disk', lang: 'bash', file: '/etc/logrotate.d/toolkit',
      code: `/var/log/toolkit/*.log {
    daily                 # rotate once a day
    rotate 14             # keep 14 old files
    compress              # gzip old files
    delaycompress         # ...but not yesterday's
    missingok             # no error if no log yet
    notifempty            # skip empty logs
    create 0640 root adm  # new empty log with these rights
}

# test without changing anything
sudo logrotate -d /etc/logrotate.d/toolkit
# force a rotation now
sudo logrotate -f /etc/logrotate.d/toolkit
ls /var/log/toolkit/   # app.log  app.log.1  app.log.2.gz`,
      points: ['One block per set of logs.', 'Runs daily from a systemd timer.', '-d is a safe dry run.'],
    },
    {
      type: 'diagram', title: 'How rotation moves files along',
      visual: { kind: 'boxes', nodes: [
        { id: 'a', x: 0, y: 36, w: 18, h: 26, t: 'app.log', s: 'being written', tone: 'acc' },
        { id: 'b', x: 27, y: 36, w: 18, h: 26, t: 'app.log.1', s: 'yesterday', tone: 'soft' },
        { id: 'c', x: 54, y: 36, w: 18, h: 26, t: 'app.log.2.gz', s: 'compressed', tone: 'soft' },
        { id: 'd', x: 82, y: 36, w: 18, h: 26, t: 'app.log.15.gz', s: 'deleted', tone: 'bad' },
      ], edges: [
        { a: 'a', b: 'b' }, { a: 'b', b: 'c' }, { a: 'c', b: 'd', dash: true },
      ] },
      caption: 'Each night every file moves one place to the right. With rotate 14, the fifteenth is deleted, so logs never use more than about two weeks of space.',
    },
    {
      type: 'keyidea', icon: 'LuActivity',
      statement: 'Monitoring answers four questions: is the CPU busy, is memory running out, is the disk full, and is the disk slow? Each has a quick command. Look for trends and thresholds, not single numbers: load above the number of cores for a long time, available memory near zero, a file system above 90%.',
      sub: 'In week 16 your toolkit will run these checks on a schedule and write a health report.',
    },
    {
      type: 'table', title: 'Quick monitoring commands',
      head: ['Question', 'Command', 'Look at'],
      widths: [0.26, 0.3, 0.44],
      rows: [
        ['Is the CPU busy?', 'top, uptime, nproc', 'load average vs cores; %us, %sy, %wa'],
        ['Is memory short?', 'free -h', 'available column, swap used'],
        ['Is a disk full?', 'df -hT, du -sh', 'Use% above 90; inode use with df -i'],
        ['Is a disk slow?', 'iostat -xz 2', '%util and await per device'],
        ['Overall trend', 'vmstat 2 5', 'r (run queue), si/so (swapping), wa'],
      ],
      note: 'iostat comes from the sysstat package: sudo apt install sysstat. The first iostat and vmstat line is an average since boot; read the later ones.',
    },
    {
      type: 'diagram', title: 'Reading free -h',
      visual: { kind: 'terminal', title: 'free -h', lines: ['       total  used  free  avail', 'Mem:   3.8Gi  1.2G  210M  2.3Gi', 'Swap:  2.0Gi    0B  2.0G'] },
      side: { head: '“free” is not the number to watch', items: ['Linux uses spare RAM as cache.', 'So “free” looks small: that is fine.', '“available” is what apps can get.', 'Swap in use + low available = trouble.'] },
    },
    {
      type: 'code', title: 'A one-screen health check', lang: 'bash', file: 'health.sh',
      code: `#!/usr/bin/env bash
set -euo pipefail
echo "== $(hostname) $(date '+%F %T') =="

cores=$(nproc)
load=$(cut -d' ' -f1 /proc/loadavg)
echo "Load: $load on $cores cores"

avail=$(free -m | awk '/^Mem:/ {print $7}')
echo "Memory available: \${avail} MiB"

df -hP -x tmpfs -x devtmpfs | awk 'NR>1 && $5+0 > 90 {
  print "WARNING: " $6 " is " $5 " full" }'

echo "Errors in the last hour: $(journalctl -p err \\
  --since '1 hour ago' -q | wc -l)"`,
      points: ['Reuses week 12–13 scripting.', 'awk filters disks over 90%.', 'Becomes a toolkit module.'],
    },
    {
      type: 'keyidea', icon: 'LuArchive',
      statement: 'A backup you have never restored is only a hope. Good backups follow the 3-2-1 rule: three copies of the data, on two different kinds of storage, with one copy off-site. And they are tested: on a schedule, restore a file into a scratch folder and compare it with the original.',
      sub: 'RAID and snapshots are not backups: a deleted or corrupted file is deleted or corrupted on every mirror.',
    },
    {
      type: 'compare', title: 'Full, incremental or differential?', vs: false,
      cols: [
        { head: 'Full', icon: 'LuPackage', tone: 'acc', items: ['Copies everything each time', 'Slowest, uses most space', 'Restore needs just one set', 'Typically weekly'] },
        { head: 'Incremental', icon: 'LuLayers', tone: 'good', items: ['Copies changes since the last backup', 'Fastest and smallest', 'Restore needs full + every incremental', 'Typically daily'] },
      ],
      verdict: 'A differential copies everything changed since the last full: bigger than an incremental, but a restore needs only the full plus the latest differential.',
    },
    {
      type: 'code', title: 'Backups with tar and rsync', lang: 'bash', file: 'backup.sh',
      code: `#!/usr/bin/env bash
set -euo pipefail
src=/srv/data
dest=/backup
stamp=$(date +%F)

# 1. full archive, compressed, with a date in the name
sudo tar -czf "$dest/data-$stamp.tar.gz" -C "$src" .

# 2. list contents without extracting (quick check)
tar -tzf "$dest/data-$stamp.tar.gz" | head

# 3. off-site copy to db01 (keys already set up)
rsync -az "$dest/" db:/backup/web01/

# 4. keep 7 days of archives locally
find "$dest" -name 'data-*.tar.gz' -mtime +7 -delete`,
      points: ['-C keeps paths relative.', 'rsync gives the off-site copy.', 'find -mtime prunes old files.'],
    },
    {
      type: 'steps', title: 'Testing a restore',
      steps: [
        { icon: 'LuFolderOpen', head: 'Scratch', text: 'mkdir /tmp/restore-test; never restore over live data.' },
        { icon: 'LuPackageOpen', head: 'Extract', text: 'tar -xzf data-DATE.tar.gz -C /tmp/restore-test' },
        { icon: 'LuGitCompare', head: 'Compare', text: 'diff -r /srv/data /tmp/restore-test, or sha256sum.' },
        { icon: 'LuNotebookPen', head: 'Record', text: 'Log the date, size and time taken; fix anything missing.' },
      ],
    },
    {
      type: 'cards', title: 'Mini project: the sysadmin toolkit',
      cards: [
        { icon: 'LuUsers', head: 'Users', text: 'Add, lock and list users; bulk-create from a CSV file.' },
        { icon: 'LuArchive', head: 'Backup', text: 'Dated tar archive, rsync off-site, prune old copies, test restore.' },
        { icon: 'LuActivity', head: 'Monitoring', text: 'Load, memory, disk and top processes, with warnings.' },
        { icon: 'LuScrollText', head: 'Logs and report', text: 'Failed logins and errors; a scheduled daily health report.' },
      ],
    },
    {
      type: 'code', title: 'Toolkit skeleton: the main menu', lang: 'bash', file: 'toolkit.sh',
      code: `#!/usr/bin/env bash
set -uo pipefail
LOG=/var/log/toolkit/toolkit.log

log() { echo "$(date '+%F %T') $*" >> "$LOG"; }   # run as root

menu() {
  echo "1) Users   2) Backup   3) Monitor"
  echo "4) Logs    5) Health report   q) Quit"
}

while true; do
  menu; read -rp "Choose: " choice
  case "$choice" in
    1) users_menu ;;     2) run_backup ;;   3) monitor ;;
    4) log_summary ;;    5) health_report ;;
    q|Q) log "exit"; break ;;
    *) echo "Invalid choice: $choice" ;;
  esac
done`,
      points: ['One function per module.', 'Every action is logged.', 'Invalid input never crashes it.'],
    },
    {
      type: 'mistakes', title: 'Logs, monitoring and backup mistakes',
      items: [
        { bad: 'Keeping backups on the same disk as the data.', fix: 'One disk failure loses both. Copy off-site with rsync.' },
        { bad: 'Panicking because free shows little free memory.', fix: 'That is cache. Watch the available column and swap.' },
        { bad: 'Letting logs grow without logrotate.', fix: 'They fill /var and services fail. Rotate and compress.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which command shows only errors (and worse) since the current boot?', options: ['journalctl -f', 'journalctl -p err -b', 'journalctl -k', 'journalctl --disk-usage'], answer: 1, why: '-p err filters by priority, -b limits to this boot.' },
      { q: 'A restore needs the last full backup plus every backup since. Which type is this?', options: ['Full', 'Differential', 'Incremental', 'Mirror'], answer: 2, why: 'Each incremental holds only changes since the previous backup.' },
    ] },
    {
      type: 'lab', title: 'Lab 15 kick-off: design the toolkit menu', ref: 'T29 · Lab 15', time: '1 hour',
      goal: 'Plan your menu-driven administration toolkit: modules, functions, inputs, log format and test cases, and get the skeleton running.',
      steps: [
        'Sketch the menu tree and one function per action.',
        'Create toolkit.sh with the menu loop and log().',
        'Stub each function so every option prints a message.',
        'Write five test cases, including invalid input.',
      ],
      deliver: 'toolkit.sh skeleton in your Git repo with a README listing modules and test cases; trainer check at the end of class.',
      visual: { kind: 'terminal', title: 'toolkit.sh', lines: ['$ ./toolkit.sh', '1) Users   2) Backup   3) Monitor', '4) Logs    5) Health report', 'Choose: 7', 'Invalid choice: 7', 'Choose: q'] },
    },
  ],
  recap: [
    'SSH gives an encrypted remote shell; key login puts your public key in the server’s authorized_keys.',
    'Harden with a drop-in: no passwords, no root; always sshd -t and test from a second session.',
    'scp for quick copies, rsync for repeated ones: it sends only changes; dry-run --delete first.',
    'journalctl -u, --since and -p answer precise questions; logrotate keeps files from filling /var.',
    'Watch load vs cores, available memory and Use%; backups follow 3-2-1 and are tested by restoring.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Add a Host alias for both VMs in ~/.ssh/config and use it with scp.', 'Find the three most recent errors on your VM with journalctl -p err.'] },
    { level: 'Core', items: ['Write a logrotate rule for /var/log/toolkit and test it with -d and -f.', 'Back up /etc with tar, restore to /tmp and compare with diff -r.'] },
    { level: 'Stretch', items: ['Allow SSH only from 192.168.56.0/24 with ufw and prove it from the NAT side.', 'Schedule health.sh hourly with cron and keep its output in the journal.'] },
  ],
  next: {
    cards: [
      { icon: 'LuShieldCheck', k: 'Next week', t: 'Security basics, updates and least privilege, a troubleshooting method and course review; then lab assessment 15: the toolkit, report and viva.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Assessment 14 submitted; Lab 14 key login works; toolkit skeleton in Git.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'Your server was fine yesterday and is slow today. What are the first three things you would check, and in what order?' },
    ],
  },
};
