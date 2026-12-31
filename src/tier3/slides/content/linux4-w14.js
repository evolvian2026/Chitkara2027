// Linux Administration, week 14: disk usage and LVM, lab assessment 13 on storage, network configuration and troubleshooting. Sessions 38–40.
module.exports = {
  weekTitle: 'LVM, storage assessment and networking',
  outcomes: [
    { icon: 'LuChartPie', t: 'Find what is filling a disk with df, du and find, and explain when df and du disagree.' },
    { icon: 'LuLayers', t: 'Build LVM storage: physical volumes, a volume group and logical volumes.' },
    { icon: 'LuMoveHorizontal', t: 'Grow a logical volume and its file system while it stays mounted.' },
    { icon: 'LuClipboardCheck', t: 'Pass lab assessment 13: partition, format, mount permanently, create and extend LVM.' },
    { icon: 'LuNetwork', t: 'Read and set IP, gateway, DNS and hostname, and troubleshoot a network layer by layer.' },
  ],
  roadmap: [
    { icon: 'LuHardDrive', k: 'Week 13', t: 'Debugging and disks', s: 'Strict mode, cron; partitions, mkfs.' },
    { icon: 'LuMapPin', k: 'This week', t: 'LVM and networking', s: 'df, du, LVM; assessment 13; ip, nmcli.' },
    { icon: 'LuKeyRound', k: 'Week 15', t: 'SSH, logs and backup', s: 'SSH, scp; assessment 14; monitoring.' },
    { icon: 'LuFlaskConical', k: 'Labs 13–14', t: 'Storage and network', s: 'LVM volume; two networked VMs.' },
  ],
  body: [
    // ---------------- Session 38 ----------------
    { type: 'divider', n: 38, icon: 'LuLayers', topics: ['Disk usage: df and du', 'Finding large files', 'Permanent mounts by UUID', 'LVM: PV, VG and LV', 'Creating and extending an LV'] },
    {
      type: 'keyidea', icon: 'LuChartPie',
      statement: 'When a disk fills up, first find out what is using the space, then decide whether to clean up or to grow. LVM (Logical Volume Manager) puts a flexible layer between disks and file systems, so a volume can grow by borrowing free space, even from a disk added later.',
      sub: 'Answer to last week’s question: you want to grow /data without unmounting it and without moving files. That is exactly what LVM gives you.',
    },
    {
      type: 'diagram', title: 'df: how full is each file system?',
      visual: { kind: 'terminal', title: 'df -h', lines: ['Filesystem Size Used Avail Use%', '/dev/sda2   25G  17G  6.8G  72%', '/dev/sda1  511M 6.1M  505M   2%', '/dev/sdb1  2.0G 1.9G     0 100%', 'tmpfs      1.9G    0  1.9G   0%'] },
      side: { head: 'Reading it', items: ['-h: human sizes; -T adds type.', '/data on sdb1 is full.', 'Avail can be 0 before Used = Size.', 'df -i shows inodes, not bytes.'] },
    },
    {
      type: 'code', title: 'du and find: what is using the space?', lang: 'bash', file: 'usage.sh',
      code: `# size of each folder under /data, biggest last
sudo du -sh /data/* | sort -h

# go deeper one level at a time, stay on this file system
sudo du -xh --max-depth=1 /var | sort -h | tail -5

# files over 100 MB anywhere on the root file system
sudo find / -xdev -type f -size +100M -exec ls -lh {} + 2>/dev/null

# files not changed for 30 days in a logs folder
find /data/logs -type f -mtime +30 -name '*.log' | head

# interactive browser (install once): ncdu
sudo ncdu -x /data`,
      codeW: 8.4,
      points: ['sort -h sorts 2K, 3M, 1G correctly.', '-x and -xdev skip other mounts.', 'Check before you delete anything.'],
    },
    {
      type: 'table', title: 'When df and du disagree',
      head: ['Symptom', 'Cause', 'Check and fix'],
      widths: [0.3, 0.36, 0.34],
      rows: [
        ['df says full, du finds little', 'A deleted file is still open by a process', 'sudo lsof +L1; restart that service'],
        ['Avail is 0 but Use% < 100%', '5% of ext4 is reserved for root', 'tune2fs -m 1 on data disks'],
        ['“No space left” with free GB', 'Out of inodes: millions of tiny files', 'df -i; clean up the small files'],
        ['du is bigger than expected', 'Another disk is mounted inside the folder', 'du -x stays on one file system'],
      ],
      note: 'Never delete a log that a process has open: truncate it with “> file” or use logrotate instead.',
    },
    {
      type: 'code', title: 'Lab 13: mount /data permanently by UUID', lang: 'bash', file: 'fstab.sh',
      code: `# 1. find the UUID of the file system (not the partition name)
sudo blkid /dev/sdb1
# /dev/sdb1: LABEL="data" UUID="6c1e…-9a42" TYPE="ext4"

# 2. back up fstab, then add one line
sudo cp /etc/fstab /etc/fstab.bak
echo 'UUID=6c1e…-9a42  /data  ext4  defaults,nofail  0  2' |
  sudo tee -a /etc/fstab

# 3. test WITHOUT rebooting
sudo umount /data
sudo findmnt --verify          # syntax and device check
sudo mount -a                  # mounts everything in fstab
findmnt /data                  # is it back?

# 4. only now reboot, and check again
sudo reboot`,
      points: ['UUIDs survive sdb becoming sdc.', 'nofail: boot goes on if it is missing.', 'mount -a first, reboot second.'],
    },
    {
      type: 'keyidea', icon: 'LuLayers',
      statement: 'LVM has three layers. Physical volumes (PVs) are partitions or disks handed to LVM. A volume group (VG) pools their space. Logical volumes (LVs) are carved from the pool and get file systems, like partitions that can grow, shrink, move and span disks.',
      sub: 'You format and mount the LV, never the PV. Its path is /dev/vgdata/lvlogs (also /dev/mapper/vgdata-lvlogs).',
    },
    {
      type: 'diagram', title: 'From disks to mounted folders',
      visual: { kind: 'boxes', nodes: [
        { id: 'sdb2', x: 0, y: 0, w: 22, h: 20, t: '/dev/sdb2', s: 'PV · 3 GiB' },
        { id: 'sdc', x: 0, y: 78, w: 22, h: 20, t: '/dev/sdc', s: 'PV · 5 GiB (later)', tone: 'soft' },
        { id: 'vg', x: 37, y: 36, w: 24, h: 26, t: 'vgdata', s: 'VG · pooled space', tone: 'acc' },
        { id: 'lv1', x: 76, y: 0, w: 24, h: 22, t: 'lvlogs', s: 'xfs · /srv/logs', tone: 'good' },
        { id: 'lv2', x: 76, y: 76, w: 24, h: 22, t: 'lvweb', s: 'ext4 · /srv/web', tone: 'good' },
      ], edges: [
        { a: 'sdb2', b: 'vg', t: 'pvcreate' },
        { a: 'sdc', b: 'vg', t: 'vgextend', dash: true },
        { a: 'vg', b: 'lv1', t: 'lvcreate' },
        { a: 'vg', b: 'lv2', t: 'lvcreate' },
      ] },
      side: { head: 'The layers', items: ['PV: raw space for LVM.', 'VG: one pool from many PVs.', 'LV: what you format and mount.', 'Add a disk later: vgextend.'] },
    },
    {
      type: 'table', title: 'LVM commands for each layer',
      head: ['Layer', 'Create', 'List', 'Grow'],
      widths: [0.22, 0.28, 0.2, 0.3],
      rows: [
        ['Physical volume', 'pvcreate /dev/sdb2', 'pvs, pvdisplay', '(new PV)'],
        ['Volume group', 'vgcreate vgdata /dev/sdb2', 'vgs, vgdisplay', 'vgextend vgdata /dev/sdc'],
        ['Logical volume', 'lvcreate -n lvlogs -L 1G vgdata', 'lvs, lvdisplay', 'lvextend -r -L +500M …'],
        ['File system', 'mkfs.xfs /dev/vgdata/lvlogs', 'df -hT', 'done by -r, or xfs_growfs'],
      ],
      note: 'The short list commands (pvs, vgs, lvs) are the ones to paste into your log. The display versions show every detail.',
    },
    {
      type: 'code', title: 'Lab 13: create an LVM volume on sdb2', lang: 'bash', file: 'lvm.sh',
      code: `# sdb2 was left empty last week for this
lsblk /dev/sdb                          # check: sdb2, no FSTYPE

sudo pvcreate /dev/sdb2                 # 1. physical volume
sudo vgcreate vgdata /dev/sdb2          # 2. volume group
sudo lvcreate -n lvlogs -L 1G vgdata    # 3. logical volume, 1 GiB

sudo mkfs.xfs -L logs /dev/vgdata/lvlogs
sudo mkdir -p /srv/logs
sudo mount /dev/vgdata/lvlogs /srv/logs

# permanent: LV paths are stable, so no UUID needed
echo '/dev/vgdata/lvlogs /srv/logs xfs defaults,nofail 0 2' |
  sudo tee -a /etc/fstab
sudo findmnt --verify && sudo mount -a

sudo pvs; sudo vgs; sudo lvs; df -hT /srv/logs`,
      codeW: 8.4,
      points: ['Check the device before pvcreate.', 'Format the LV, not the PV.', 'LV paths can go in fstab directly.'],
    },
    {
      type: 'diagram', title: 'pvs, vgs and lvs after the lab',
      visual: { kind: 'terminal', title: 'sudo pvs; sudo vgs; sudo lvs', lines: ['PV        VG     PSize  PFree', '/dev/sdb2 vgdata <3.00g <2.00g', 'VG     #PV #LV VSize  VFree', 'vgdata   1   1 <3.00g <2.00g', 'LV     VG     LSize', 'lvlogs vgdata  1.00g'] },
      side: { head: 'Reading it', items: ['The VG has 3 GiB, 2 GiB still free.', 'lvlogs uses 1 GiB of it.', 'VFree is what you can grow into.', '“<” means slightly under.'] },
    },
    {
      type: 'code', title: 'Growing a logical volume while mounted', lang: 'bash', file: 'extend.sh',
      code: `# grow lvlogs by 500 MiB AND its file system (-r) in one step
sudo lvextend -r -L +500M /dev/vgdata/lvlogs
df -h /srv/logs                       # about 1.5G now

# or use every free extent left in the VG
sudo lvextend -r -l +100%FREE /dev/vgdata/lvlogs

# without -r you must grow the file system yourself:
sudo xfs_growfs /srv/logs             # xfs: give the mount point
sudo resize2fs /dev/vgdata/lvweb      # ext4: give the device

# VG full? add a new disk to the pool first
sudo pvcreate /dev/sdc
sudo vgextend vgdata /dev/sdc
sudo vgs                              # VFree grows by 5 GiB`,
      codeW: 8.4,
      points: ['-r resizes the file system too.', 'No unmount, no downtime.', 'A new disk joins with vgextend.'],
    },
    {
      type: 'compare', title: 'Growing or shrinking?', vs: true,
      cols: [
        { head: 'Growing', icon: 'LuMaximize2', tone: 'good', items: ['ext4 and xfs both grow online', 'lvextend -r does it in one step', 'Safe and routine', 'Leave free space in the VG for this'] },
        { head: 'Shrinking', icon: 'LuMinimize2', tone: 'warn', items: ['xfs cannot shrink at all', 'ext4 must be unmounted first', 'Shrink the file system before the LV', 'Wrong order destroys data: back up first'] },
      ],
      verdict: 'Start volumes small and grow them when needed. Growing is easy; shrinking is risky.',
    },
    {
      type: 'cards', title: 'More that LVM can do',
      cards: [
        { icon: 'LuCamera', head: 'Snapshots', text: 'lvcreate -s freezes a volume’s state so you can back it up or roll back an upgrade.' },
        { icon: 'LuArrowRightLeft', head: 'Moving data', text: 'pvmove shifts a volume off an old disk while it stays mounted, so the disk can be removed.' },
        { icon: 'LuCopy', head: 'Mirroring', text: 'lvcreate --type raid1 keeps two copies on different disks.' },
        { icon: 'LuSparkles', head: 'Thin volumes', text: 'Promise more space than exists and allocate it only as data is written.' },
      ],
    },
    {
      type: 'mistakes', title: 'Disk usage and LVM mistakes',
      items: [
        { bad: 'rm on a huge log that a service still writes to.', fix: 'Space is not freed until the process closes it. Truncate with > file instead.' },
        { bad: 'mkfs on the PV (/dev/sdb2) after pvcreate.', fix: 'That wipes LVM. Make file systems on /dev/vgdata/lvname only.' },
        { bad: 'lvextend without -r, then wondering why df has not changed.', fix: 'The LV grew, the file system did not. Run xfs_growfs or resize2fs.' },
      ],
    },
    {
      type: 'lab', title: 'Lab 13 (part 2): permanent mounts and LVM', ref: 'T26 · Lab 13', time: '1 hour',
      goal: 'Make /data permanent in fstab by UUID, build an LVM volume on sdb2, mount it on /srv/logs, then grow it by 500 MiB while it stays mounted.',
      steps: [
        'Add /data to fstab by UUID; test with mount -a.',
        'pvcreate, vgcreate vgdata, lvcreate lvlogs 1G.',
        'mkfs.xfs, mount on /srv/logs, add to fstab.',
        'lvextend -r -L +500M; reboot; check everything.',
      ],
      deliver: 'Command log with blkid, fstab, pvs, vgs, lvs and df -hT before and after the extend; trainer sign-off.',
      visual: { kind: 'terminal', title: 'after reboot', lines: ['$ df -hT /data /srv/logs', 'Type  Size  Mounted on', 'ext4  2.0G  /data', 'xfs   1.5G  /srv/logs', '$ sudo lvs --noheadings', '  lvlogs vgdata -wi-ao 1.49g'] },
    },
    { type: 'quiz', questions: [
      { q: 'In LVM, which do you format with mkfs?', options: ['The physical volume', 'The volume group', 'The logical volume', 'The whole disk'], answer: 2, why: 'LVs hold file systems; PVs and VGs are LVM’s own layers.' },
      { q: 'df shows / at 100% but du / adds up to far less. First check?', options: ['df -h again', 'sudo lsof +L1 for deleted open files', 'Reboot at once', 'mkfs the disk'], answer: 1, why: 'Deleted files held open still use space.' },
    ] },

    // ---------------- Session 39 ----------------
    { type: 'divider', n: 39, icon: 'LuClipboardCheck', topics: ['Lab assessment 13: storage', 'The four tasks', 'Evidence and marking', 'Recovering from a bad fstab'] },
    {
      type: 'cards', title: 'Lab assessment 13: four tasks on one new disk',
      cards: [
        { icon: 'LuTable', head: 'Partition', text: 'GPT on the disk you are given (sdc): sdc1 = 1 GiB, sdc2 = the rest.' },
        { icon: 'LuHardDrive', head: 'Format', text: 'sdc1 as ext4 with the label exam; check it with blkid.' },
        { icon: 'LuPin', head: 'Mount permanently', text: 'sdc1 on /exam by UUID in fstab; prove it survives a reboot.' },
        { icon: 'LuLayers', head: 'LVM', text: 'vgexam on sdc2, lvexam 1 GiB xfs on /exam-lv, then extend it by 500 MiB.' },
      ],
    },
    {
      type: 'diagram', title: 'The layout you must end with',
      visual: { kind: 'boxes', nodes: [
        { id: 'disk', x: 0, y: 38, w: 18, h: 24, t: '/dev/sdc', s: 'GPT · 4 GiB', tone: 'acc' },
        { id: 'p1', x: 30, y: 4, w: 20, h: 22, t: 'sdc1', s: 'ext4 · exam' },
        { id: 'p2', x: 30, y: 72, w: 20, h: 22, t: 'sdc2', s: 'PV' },
        { id: 'm1', x: 78, y: 4, w: 22, h: 22, t: '/exam', s: 'fstab by UUID', tone: 'good' },
        { id: 'vg', x: 56, y: 72, w: 18, h: 22, t: 'vgexam', s: 'VG' },
        { id: 'm2', x: 80, y: 72, w: 20, h: 22, t: '/exam-lv', s: 'lvexam · 1.5G xfs', tone: 'good' },
      ], edges: [
        { a: 'disk', b: 'p1' }, { a: 'disk', b: 'p2' }, { a: 'p1', b: 'm1', t: 'mount' }, { a: 'p2', b: 'vg' }, { a: 'vg', b: 'm2' },
      ] },
      side: { head: 'Rules', items: ['Touch only the added disk.', 'sda and sdb stay as they are.', 'Both mounts survive a reboot.', 'Commands: only those listed.'] },
    },
    {
      type: 'table', title: 'The commands you may use',
      head: ['Task', 'Commands'],
      widths: [0.3, 0.7],
      rows: [
        ['Look', 'lsblk, blkid, df, du'],
        ['Partition', 'fdisk'],
        ['Format and mount', 'mkfs (ext4, xfs), mount, umount, /etc/fstab'],
        ['LVM', 'pvcreate, vgcreate, lvcreate, lvextend'],
      ],
      note: 'findmnt --verify and mount -a are allowed for testing fstab. No GUI disk tools.',
    },
    {
      type: 'code', title: 'Evidence to collect for the marker', lang: 'bash', file: 'evidence13.sh',
      code: `# save everything into one log file as you go
exec > >(tee -a ~/assessment13.log) 2>&1

# 1. partitions and file systems
lsblk -f /dev/sdc
sudo blkid /dev/sdc1

# 2. fstab lines you added (and only those)
grep -E 'exam' /etc/fstab

# 3. LVM before the extend
sudo pvs; sudo vgs; sudo lvs; df -hT /exam-lv

# 4. extend, then after
sudo lvextend -r -L +500M /dev/vgexam/lvexam
sudo lvs; df -hT /exam-lv

# 5. after reboot: both mounts are back
findmnt /exam; findmnt /exam-lv; uptime`,
      points: ['tee keeps a copy of all output.', 'Before and after for the extend.', 'uptime proves the reboot.'],
    },
    {
      type: 'table', title: 'How assessment 13 is marked',
      head: ['Part', 'Marks', 'Full marks when…'],
      widths: [0.24, 0.12, 0.64],
      rows: [
        ['Partitioning', '4', 'GPT, two partitions of the right sizes, on the added disk only'],
        ['File system', '3', 'ext4 with label exam; blkid output in the log'],
        ['Permanent mount', '5', 'UUID line in fstab, mount -a tested, survives a reboot'],
        ['LVM create', '5', 'PV, VG and LV named as asked; xfs mounted on /exam-lv'],
        ['LVM extend', '3', 'lvextend -r; lvs and df show about 1.5 GiB'],
      ],
      note: 'Total 20. Submit the log file; trainer sign-off at your VM after the reboot.',
    },
    {
      type: 'steps', title: 'Working method for a storage task',
      steps: [
        { icon: 'LuCamera', head: 'Snapshot', text: 'Snapshot before you start. A broken fstab is then one click to undo.' },
        { icon: 'LuScanSearch', head: 'Name check', text: 'Run lsblk before every write and read the device name aloud.' },
        { icon: 'LuTestTube', head: 'Test fstab', text: 'umount, findmnt --verify, mount -a. Only then reboot.' },
        { icon: 'LuFileCheck', head: 'Submit', text: 'Log file plus a live check after reboot; trainer sign-off.' },
      ],
    },
    {
      type: 'diagram', title: 'What a broken fstab looks like at boot',
      visual: { kind: 'terminal', title: 'console', lines: ['[ TIME ] Timed out waiting for', '         device /dev/disk/by-uuid/…', '[DEPEND] Failed to mount /exam', 'You are in emergency mode.', 'Give root password for', 'maintenance:'] },
      side: { head: 'Why it happens', items: ['A typo in the UUID.', 'Wrong type: xfs written as ext4.', 'Disk removed, no nofail option.', 'Fix it from the emergency shell.'] },
    },
    {
      type: 'code', title: 'Recovering from a bad fstab', lang: 'bash', file: 'emergency shell',
      code: `# at the emergency prompt: type the root password
mount -o remount,rw /          # root is read-only: make it writable

# find the bad line
findmnt --verify               # points at the broken entry
blkid                          # compare the real UUIDs

# fix it: correct the UUID, or comment the line out with #
nano /etc/fstab

# test before leaving
mount -a && echo OK
systemctl daemon-reload
exit                           # continue booting

# prevention: add nofail to non-essential mounts
# UUID=…  /exam  ext4  defaults,nofail  0  2`,
      codeW: 8.4,
      points: ['Remount / read-write first.', 'findmnt --verify finds the line.', 'nofail keeps the system booting.'],
    },
    {
      type: 'mistakes', title: 'Where marks are lost in assessment 13',
      items: [
        { bad: 'fdisk run on /dev/sdb instead of /dev/sdc.', fix: 'Last week’s /data is gone. Check lsblk; the empty disk is the new one.' },
        { bad: 'fstab uses /dev/sdc1 instead of the UUID.', fix: 'Names can change between boots. Use UUID=… from blkid.' },
        { bad: 'Rebooted without testing fstab.', fix: 'Emergency mode costs the time you have left. mount -a first.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'Which command tests every fstab line without a reboot?', options: ['lsblk', 'mount -a', 'blkid', 'df -h'], answer: 1, why: 'It mounts everything listed that is not mounted yet.' },
      { q: 'The VM boots into emergency mode after you edited fstab. First command?', options: ['mkfs again', 'mount -o remount,rw /', 'reboot', 'lvextend'], answer: 1, why: 'Root is read-only; you cannot fix fstab until it is writable.' },
    ] },

    // ---------------- Session 40 ----------------
    { type: 'divider', n: 40, icon: 'LuNetwork', topics: ['IP, netmask, gateway, DNS', 'ip addr and ip route', 'Static settings with nmcli', 'Hostname and /etc/hosts', 'Troubleshooting layer by layer'] },
    {
      type: 'keyidea', icon: 'LuNetwork',
      statement: 'Every machine on a network needs four facts: its IP address with a prefix (which network it is on), a default gateway (where to send traffic for other networks), DNS servers (how to turn names into addresses) and a hostname. Most network problems are one of these four being wrong.',
      sub: 'Troubleshoot from the bottom up: link, address, gateway, DNS, then the service. Stop at the first layer that fails.',
    },
    {
      type: 'diagram', title: 'Two VMs on a host-only network',
      visual: { kind: 'boxes', nodes: [
        { id: 'web', x: 0, y: 0, w: 26, h: 24, t: 'web01', s: '192.168.56.10/24', tone: 'acc' },
        { id: 'db', x: 0, y: 74, w: 26, h: 24, t: 'db01', s: '192.168.56.20/24', tone: 'acc' },
        { id: 'sw', x: 40, y: 37, w: 22, h: 24, t: 'vboxnet0', s: 'host-only switch' },
        { id: 'nat', x: 76, y: 37, w: 24, h: 24, t: 'NAT adapter', s: 'gateway 10.0.2.2', tone: 'warn' },
      ], edges: [
        { a: 'web', b: 'sw', noHead: true }, { a: 'db', b: 'sw', noHead: true },
        { a: 'web', b: 'nat', t: 'internet', dash: true },
      ] },
      side: { head: 'The lab set-up', items: ['Adapter 1: NAT, for the internet.', 'Adapter 2: host-only, VM to VM.', 'Same /24: they reach each other directly.', 'Other networks go via the gateway.'] },
    },
    {
      type: 'diagram', title: 'ip addr: interfaces and addresses',
      visual: { kind: 'terminal', title: 'ip -br addr; ip route', lines: ['lo      UNKNOWN 127.0.0.1/8', 'enp0s3  UP      10.0.2.15/24', 'enp0s8  UP      192.168.56.10/24', 'default via 10.0.2.2 dev enp0s3', '10.0.2.0/24 dev enp0s3', '192.168.56.0/24 dev enp0s8'] },
      side: { head: 'Reading it', items: ['-br: one brief line per interface.', 'UP means the link is up.', 'default via: the gateway.', 'Each /24 is reached directly.'] },
    },
    {
      type: 'table', title: 'Prefixes and netmasks you will meet',
      head: ['Prefix', 'Netmask', 'Usable hosts', 'Example network'],
      widths: [0.16, 0.28, 0.2, 0.36],
      rows: [
        ['/8', '255.0.0.0', '16,777,214', '10.0.0.0/8 (private)'],
        ['/16', '255.255.0.0', '65,534', '172.16.0.0/16'],
        ['/24', '255.255.255.0', '254', '192.168.56.0/24'],
        ['/28', '255.255.255.240', '14', '192.168.56.16/28'],
        ['/32', '255.255.255.255', '1 (one host)', 'A single address in a rule'],
      ],
      note: 'Two hosts talk directly only if they are in the same network. 192.168.56.10/24 and .20/24 are; .10/28 and .20/28 are not.',
    },
    {
      type: 'code', title: 'Static settings with nmcli', lang: 'bash', file: 'nmcli.sh',
      code: `nmcli device status                 # devices and connections
nmcli connection show               # saved connection profiles

# give the host-only adapter a fixed address
sudo nmcli connection modify "Wired connection 2" \\
  ipv4.method manual \\
  ipv4.addresses 192.168.56.10/24 \\
  ipv4.dns "192.168.56.1 1.1.1.1" \\
  connection.id host-only
sudo nmcli connection up host-only   # apply now

# check what is really in use
ip -br addr show enp0s8
nmcli -f ipv4 connection show host-only

# back to DHCP
sudo nmcli connection modify host-only ipv4.method auto \\
  ipv4.addresses "" ipv4.dns ""`,
      points: ['modify saves; up applies.', 'No gateway here: NAT has it.', 'Settings survive reboot.'],
    },
    {
      type: 'code', title: 'Hostname and /etc/hosts', lang: 'bash', file: 'hostname.sh',
      code: `hostnamectl                          # current name and OS
sudo hostnamectl set-hostname web01  # permanent, no reboot

# local names before DNS: add both VMs on both VMs
sudo tee -a /etc/hosts <<'EOF'
192.168.56.10  web01
192.168.56.20  db01
EOF

getent hosts db01                    # 192.168.56.20  db01
ping -c 2 db01

# who answers names? order is in /etc/nsswitch.conf
grep '^hosts' /etc/nsswitch.conf     # hosts: files dns …
resolvectl status | grep -A2 'DNS Servers'`,
      points: ['hostnamectl changes it for good.', '/etc/hosts is checked before DNS.', 'getent follows the real lookup order.'],
    },
    {
      type: 'steps', title: 'Troubleshooting layer by layer',
      steps: [
        { icon: 'LuCable', head: '1. Link', text: 'ip -br link: is the interface UP? Cable or adapter attached in VirtualBox?' },
        { icon: 'LuHash', head: '2. Address', text: 'ip -br addr: right IP and prefix? Same network as the other host?' },
        { icon: 'LuRoute', head: '3. Route and gateway', text: 'ip route: a default route? ping the gateway, then 1.1.1.1.' },
        { icon: 'LuGlobe', head: '4. DNS and service', text: 'dig a name; ss -tlnp for the port; curl the service.' },
      ],
    },
    {
      type: 'code', title: 'The troubleshooting toolkit', lang: 'bash', file: 'netcheck.sh',
      code: `ping -c 3 192.168.56.20            # reachable on the LAN?
ping -c 3 10.0.2.2                 # the gateway?
ping -c 3 1.1.1.1                  # the internet, by IP?
ping -c 3 example.com              # the internet, by name?

ip route get 1.1.1.1               # which interface and gateway?
tracepath -n 1.1.1.1               # where does it stop?

dig +short example.com             # DNS answer only
dig @1.1.1.1 example.com           # ask one server directly

ss -tlnp                           # what is listening, on which port
curl -sI http://192.168.56.10      # does the web server answer?
nc -zv 192.168.56.20 5432          # is the database port open?`,
      codeW: 8.4,
      points: ['IP works but names fail: DNS.', 'Port not in ss: service is down.', 'Listening but no reply: firewall.'],
    },
    {
      type: 'table', title: 'Symptom, likely cause, first check',
      head: ['Symptom', 'Likely cause', 'First check'],
      widths: [0.34, 0.33, 0.33],
      rows: [
        ['Interface has no IP', 'DHCP failed or connection down', 'nmcli device status'],
        ['Can ping .20 but not 1.1.1.1', 'No default route or bad gateway', 'ip route'],
        ['ping 1.1.1.1 works, names fail', 'DNS server wrong or unreachable', 'resolvectl status; dig'],
        ['Name resolves to the wrong IP', 'Old line in /etc/hosts', 'getent hosts name'],
        ['Ping works, curl refused', 'Service not running or not listening', 'ss -tlnp on the server'],
        ['curl times out', 'Firewall dropping the port', 'firewall-cmd --list-all / ufw status'],
      ],
      note: '“Connection refused” means you reached the host but nothing listens; a timeout usually means something dropped the packets.',
    },
    {
      type: 'lab', title: 'Lab 14: two networked VMs', ref: 'T27 · Lab 14', time: '1 hour',
      goal: 'Configure web01 and db01 on a host-only network with static addresses and names, then prove each layer works and diagnose two faults the trainer injects.',
      steps: [
        'Add a host-only adapter to both VMs; set hostnames.',
        'Static IPs with nmcli; add both to /etc/hosts.',
        'Test link, IP, gateway, DNS and a port with nc.',
        'Find and fix two injected faults; log each layer.',
      ],
      deliver: 'Log with ip -br addr, ip route, ping, dig and ss output from both VMs, and the two faults explained; trainer sign-off.',
      visual: { kind: 'terminal', title: 'web01', lines: ['$ ping -c1 db01', '1 packets transmitted, 1 received', '$ nc -zv db01 22', 'Connection to db01 22 port', '  [tcp/ssh] succeeded!'] },
    },
    {
      type: 'mistakes', title: 'Networking mistakes',
      items: [
        { bad: 'Setting a gateway on both adapters.', fix: 'Two default routes fight. Only the NAT adapter needs the gateway.' },
        { bad: 'Editing /etc/resolv.conf by hand.', fix: 'NetworkManager overwrites it. Set DNS with nmcli ipv4.dns.' },
        { bad: 'Jumping to the firewall when a name will not resolve.', fix: 'Work bottom up. ping the IP first; if that works, it is DNS.' },
      ],
    },
    { type: 'quiz', questions: [
      { q: 'ping 1.1.1.1 works but ping example.com fails. Which layer?', options: ['Link', 'IP address', 'Gateway', 'DNS'], answer: 3, why: 'Routing works by IP; only name lookup fails.' },
      { q: 'Are 192.168.56.10/24 and 192.168.57.10/24 on the same network?', options: ['Yes', 'No', 'Only with DNS', 'Only over IPv6'], answer: 1, why: 'With /24 the first three numbers must match.' },
    ] },
  ],
  recap: [
    'df shows space per file system, du per folder; deleted open files, reserved blocks and inodes explain gaps.',
    'Mount permanently by UUID in fstab; test with findmnt --verify and mount -a before rebooting.',
    'LVM: PVs pool into a VG; LVs are carved from it, formatted and mounted; lvextend -r grows them online.',
    'Every host needs an IP with prefix, a gateway, DNS and a hostname; nmcli sets them permanently.',
    'Troubleshoot bottom up: link, address, route, DNS, service; refused means no listener, timeout means dropped.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Find the five largest folders under /var and note their sizes.', 'Work out the network address and host range of 192.168.56.37/28.'] },
    { level: 'Core', items: ['Add a third virtual disk and use vgextend to grow lvlogs to 4 GiB.', 'Give web01 a second static IP on the host-only adapter and ping it from db01.'] },
    { level: 'Stretch', items: ['Take an LVM snapshot of lvlogs, delete files, then restore them from it.', 'Script netcheck.sh to test each layer and print the first one that fails.'] },
  ],
  next: {
    cards: [
      { icon: 'LuKeyRound', k: 'Next week', t: 'SSH keys and file transfer; lab assessment 14 on networking, SSH, logs and ufw; logs, monitoring and backup.' },
      { icon: 'LuClipboardCheck', k: 'Checkpoint', t: 'Assessment 13 submitted; Lab 14 VMs reach each other by name.' },
      { icon: 'LuBookOpen', k: 'Before class', t: 'db01 has no screen or keyboard in the server room. How would you log in, and how would you copy a file to it?' },
    ],
  },
};
