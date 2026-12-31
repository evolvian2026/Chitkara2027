// Tier 1 · Linux (RHEL/Rocky, RHCSA-aligned), week 7: Local storage. Lectures 19–21.
module.exports = {
  weekTitle: 'Local storage',
  outcomes: [
    { icon: 'LuHardDrive', t: 'List disks and partitions with lsblk and blkid, and create GPT partitions with parted.' },
    { icon: 'LuFileCog', t: 'Make XFS and ext4 file systems and mount them persistently by UUID in /etc/fstab.' },
    { icon: 'LuLayers', t: 'Build LVM: physical volumes, a volume group and logical volumes.' },
    { icon: 'LuMoveHorizontal', t: 'Extend a logical volume and its file system while it stays mounted.' },
    { icon: 'LuMemoryStick', t: 'Add swap from a partition or a file, and prove all of it survives a reboot.' },
  ],
  roadmap: [
    { icon: 'LuPackage', k: 'Week 6', t: 'Software and logs', s: 'DNF, RPM, Flatpak, journald, chrony.' },
    { icon: 'LuMapPin', k: 'This week', t: 'Local storage', s: 'Partitions, XFS, fstab by UUID, LVM, swap.' },
    { icon: 'LuTerminal', k: 'Week 8', t: 'Scripting I', s: 'Variables, tests, loops; mid-semester practical.' },
    { icon: 'LuShield', k: 'Weeks 9–16', t: 'Scheduling to the exam', s: 'cron, NFS, networking, SELinux, RHCSA.' },
  ],
  body: [
    // ---------------- Lecture 19 ----------------
    { type: 'divider', n: 19, icon: 'LuHardDrive', topics: ['Disks, partitions, file systems', 'GPT partitions with parted', 'XFS and ext4', 'Mounting by UUID in fstab'] },
    {
      type: 'diagram', title: 'From a raw disk to a folder you can use',
      visual: { kind: 'flow', steps: [{ t: 'Disk', s: '/dev/vdb' }, { t: 'Partition', s: '/dev/vdb1' }, { t: 'File system', s: 'mkfs.xfs' }, { t: 'Mount point', s: '/data' }, { t: 'fstab', s: 'survives reboot' }] },
      side: { head: 'Four layers', items: ['Disk: the device the kernel sees.', 'Partition: a slice of it, in a GPT table.', 'File system: how files are stored.', 'Mount: where it appears in the tree.'] },
    },
    {
      type: 'code', title: 'What disks do I have?', lang: 'bash', file: 'rocky-vm',
      code: `$ lsblk
NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
vda    252:0    0   20G  0 disk
├─vda1 252:1    0    1G  0 part /boot
└─vda2 252:2    0   19G  0 part /
vdb    252:16   0    5G  0 disk              <- the new, empty disk

$ lsblk -f /dev/vda          # file systems and UUIDs
$ blkid /dev/vda1            # UUID and TYPE of one device
$ df -h /                    # space used on a mounted file system`,
      codeW: 8.4,
      points: ['vdb has no partitions yet.', 'Never partition the disk that holds /.', 'lsblk -f adds FSTYPE and UUID columns.', 'In the exam, read lsblk before every change.'],
    },
    {
      type: 'code', title: 'A GPT partition and an XFS file system', lang: 'bash', file: 'rocky-vm',
      code: `# parted takes start and end positions
parted /dev/vdb mklabel gpt
parted /dev/vdb mkpart data xfs 1MiB 1GiB
udevadm settle                 # wait for /dev/vdb1 to appear

mkfs.xfs /dev/vdb1             # or: mkfs.ext4 /dev/vdb1
mkdir -p /data
mount /dev/vdb1 /data
df -h /data                    # ~1 GiB, mounted

# fdisk works too: n (new), accept defaults, +1G, w (write)`,
      codeW: 8.4,
      points: ['mklabel gpt wipes the partition table.', 'Start at 1MiB for alignment.', 'This mount is gone after a reboot.', 'gdisk and fdisk both handle GPT.'],
    },
    {
      type: 'compare', title: 'XFS or ext4?',
      cols: [
        { head: 'XFS', icon: 'LuHardDrive', tone: 'acc', items: ['Default on RHEL and Rocky', 'Large files and parallel I/O', 'Can grow while mounted', 'Cannot shrink, ever'] },
        { head: 'ext4', icon: 'LuHardDrive', tone: 'sky', items: ['Common on other distributions', 'Mature, simple tools', 'Can grow while mounted', 'Can shrink, but only unmounted'] },
      ],
      verdict: 'Use XFS unless a task says ext4, or you will need to shrink later.',
    },
    {
      type: 'code', title: 'Mount it by UUID, for good', lang: 'bash', file: '/etc/fstab',
      code: `$ blkid /dev/vdb1
/dev/vdb1: UUID="3f6c1a2e-8b7d-4c1e-9a55-0e2b7d1c4f90" TYPE="xfs"

# /etc/fstab: device  mount point  type  options  dump  fsck
UUID=3f6c1a2e-8b7d-4c1e-9a55-0e2b7d1c4f90  /data  xfs  defaults  0 0

$ umount /data
$ systemctl daemon-reload      # systemd re-reads fstab
$ mount -a                     # mounts everything in fstab
$ findmnt --verify             # checks fstab for mistakes
$ df -h /data`,
      codeW: 8.4,
      points: ['UUIDs do not change if disks are reordered.', 'Test with mount -a before rebooting.', 'findmnt --verify catches typos.', 'A broken fstab can stop the system booting.'],
    },
    {
      type: 'table', title: 'The six fields of an fstab line',
      head: ['Field', 'Example', 'Meaning'],
      widths: [0.2, 0.3, 0.5],
      firstBold: true,
      rows: [
        ['1 Device', 'UUID=3f6c…', 'What to mount: UUID, LABEL or LV path'],
        ['2 Mount point', '/data', 'Where it appears; none for swap'],
        ['3 Type', 'xfs', 'xfs, ext4, swap, nfs…'],
        ['4 Options', 'defaults', 'defaults, nofail, ro, noexec…'],
        ['5 Dump', '0', 'Legacy backup flag: leave 0'],
        ['6 fsck order', '0', '0 for XFS; 1 for / and 2 for others on ext4'],
      ],
      note: 'nofail lets the system boot even if that device is missing: useful for removable or extra disks.',
    },
    {
      type: 'quiz', questions: [
        { q: 'Why mount by UUID instead of /dev/vdb1?', options: ['It is faster', 'Device names can change between boots; UUIDs do not', 'XFS requires it', 'fstab cannot read /dev names'], answer: 1, why: 'Adding or reordering disks can rename /dev/vdX.' },
        { q: 'You edited /etc/fstab. The safest next step:', options: ['reboot', 'mount -a and findmnt --verify', 'mkfs again', 'Nothing'], answer: 1, why: 'A mistake found now is easy; after a reboot it may stop boot.' },
      ],
    },
    // ---------------- Lecture 20 ----------------
    { type: 'divider', n: 20, icon: 'LuLayers', topics: ['Why LVM', 'Physical volumes and volume groups', 'Logical volumes', 'Extending online'] },
    {
      type: 'diagram', title: 'LVM: pool the disks, then carve them',
      visual: { kind: 'layers', items: [
        { t: 'File systems', s: '/web (XFS)   ·   /db (XFS)', tone: 'acc' },
        { t: 'Logical volumes', s: 'lvweb 1 GiB   ·   lvdb 1 GiB' },
        { t: 'Volume group', s: 'vgdata: one pool of 4 MiB extents' },
        { t: 'Physical volumes', s: '/dev/vdb2   ·   /dev/vdc1 (added later)', tone: 'dark' },
      ] },
      side: { head: 'Why bother', items: ['Grow a volume without repartitioning.', 'Span several disks.', 'Add a disk to the pool any time.', 'Snapshots for backups (later).'] },
    },
    {
      type: 'code', title: 'Creating PV, VG and LV', lang: 'bash', file: 'rocky-vm',
      code: `parted /dev/vdb mkpart lvm 1GiB 4GiB
parted /dev/vdb set 2 lvm on
udevadm settle

pvcreate /dev/vdb2                      # mark for LVM
vgcreate vgdata /dev/vdb2               # make the pool
lvcreate -n lvweb -L 1G vgdata          # carve 1 GiB

mkfs.xfs /dev/vgdata/lvweb
mkdir -p /web
echo "/dev/vgdata/lvweb  /web  xfs  defaults  0 0" >> /etc/fstab
systemctl daemon-reload && mount -a

pvs; vgs; lvs                           # one-line summaries`,
      codeW: 8.4,
      points: ['LV paths are stable: /dev/vgdata/lvweb.', 'pvs, vgs, lvs show sizes and free space.', '-L sets a size; -l sets extents or %FREE.', 'Name volumes after their job.'],
    },
    {
      type: 'code', title: 'Extend a logical volume while it is mounted', lang: 'bash', file: 'rocky-vm',
      code: `$ df -h /web
/dev/mapper/vgdata-lvweb  1014M   40M  975M   4% /web

$ vgs vgdata                  # enough free space in the pool?
  VG     #PV #LV  VSize  VFree
  vgdata   1   1 <3.00g <2.00g

$ lvextend -r -L +500M /dev/vgdata/lvweb   # -r grows the FS too
$ df -h /web
/dev/mapper/vgdata-lvweb  1.5G   48M  1.4G   4% /web

# pool full? add a disk:  pvcreate /dev/vdc1; vgextend vgdata /dev/vdc1`,
      codeW: 8.6,
      points: ['-r runs xfs_growfs or resize2fs for you.', 'No unmount needed to grow.', '+500M adds; 1500M sets the total.', 'Without -r, the FS stays at the old size.'],
    },
    {
      type: 'table', title: 'LVM commands at a glance',
      head: ['Task', 'Command'],
      widths: [0.4, 0.6],
      firstBold: true,
      rows: [
        ['Mark a partition for LVM', 'pvcreate /dev/vdb2'],
        ['Create or grow the pool', 'vgcreate vgdata /dev/vdb2 · vgextend vgdata /dev/vdc1'],
        ['Create a volume', 'lvcreate -n lvweb -L 1G vgdata'],
        ['Use all free space', 'lvcreate -n lvdb -l 100%FREE vgdata'],
        ['Grow volume and file system', 'lvextend -r -L +500M /dev/vgdata/lvweb'],
        ['See everything', 'pvs · vgs · lvs · lsblk'],
      ],
    },
    {
      type: 'steps', title: 'Removing LVM cleanly, top down',
      steps: [
        { icon: 'LuFolderX', head: 'Unmount', text: 'umount /web; delete its fstab line.' },
        { icon: 'LuTrash2', head: 'lvremove', text: 'lvremove /dev/vgdata/lvweb' },
        { icon: 'LuTrash2', head: 'vgremove', text: 'vgremove vgdata' },
        { icon: 'LuEraser', head: 'pvremove', text: 'pvremove /dev/vdb2; then the partition.' },
      ],
    },
    {
      type: 'mistakes', title: 'Storage mistakes that cost exam marks',
      items: [
        { bad: 'lvextend without -r.', fix: 'Add -r, or run xfs_growfs /web after.' },
        { bad: 'Trying to shrink an XFS volume.', fix: 'XFS cannot shrink; plan sizes, or use ext4.' },
        { bad: 'A typo in fstab, then reboot.', fix: 'mount -a and findmnt --verify first.' },
        { bad: 'Mounting over a folder with data.', fix: 'Use an empty mount point; old files hide.' },
      ],
    },
    {
      type: 'quiz', questions: [
        { q: 'vgdata has 2 GiB free. Which command adds 500 MiB to lvweb and its XFS file system?', options: ['lvcreate -L 500M vgdata', 'lvextend -r -L +500M /dev/vgdata/lvweb', 'xfs_growfs -L 500M /web', 'vgextend vgdata 500M'], answer: 1, why: 'lvextend grows the LV; -r grows the file system to match.' },
        { q: 'The volume group is full. What adds space?', options: ['lvextend -r', 'pvcreate on a new disk, then vgextend', 'mkfs.xfs', 'Reboot'], answer: 1, why: 'A new PV joins the VG; then LVs can grow.' },
      ],
    },
    // ---------------- Lecture 21 ----------------
    { type: 'divider', n: 21, icon: 'LuMemoryStick', topics: ['What swap is for', 'A swap partition', 'A swap file', 'Storage lab: survive a reboot'] },
    {
      type: 'keyidea', icon: 'LuMemoryStick', title: 'Swap is overflow space for memory',
      statement: 'When RAM fills up, the kernel moves pages it has not used recently to swap on disk. That keeps programs alive under pressure, but disk is far slower than RAM.',
      sub: 'A busy, slow server with high swap use needs more RAM, not more swap.',
    },
    {
      type: 'code', title: 'Swap from a partition, and from a file', lang: 'bash', file: 'rocky-vm',
      code: `# partition
parted /dev/vdb mkpart swap1 linux-swap 4GiB 4608MiB
udevadm settle
mkswap /dev/vdb3                        # prints the UUID
swapon /dev/vdb3
echo "UUID=<uuid>  none  swap  defaults  0 0" >> /etc/fstab

# file
dd if=/dev/zero of=/swapfile bs=1M count=512
chmod 600 /swapfile
mkswap /swapfile && swapon /swapfile
echo "/swapfile  none  swap  defaults  0 0" >> /etc/fstab

swapon --show; free -h                  # check both`,
      codeW: 8.4,
      points: ['Mount point is none for swap.', 'swapon -a reads fstab, like mount -a.', 'A swap file should be chmod 600.', 'dd writes real blocks; safe on XFS.'],
    },
    {
      type: 'diagram', title: 'Checking swap',
      visual: { kind: 'terminal', title: 'swapon --show', lines: ['NAME      TYPE      SIZE', '/dev/vdb3 partition 512M', '/swapfile file      512M', '$ free -h | grep Swap', 'Swap: 1.0Gi  0B  1.0Gi'] },
      side: { head: 'What to look for', items: ['Both entries listed.', 'Total in free -h matches.', 'Used near 0 on an idle VM.', 'After reboot: still listed.'] },
    },
    {
      type: 'steps', title: 'Proving it survives a reboot',
      steps: [
        { icon: 'LuFileCheck', head: 'Check fstab', text: 'findmnt --verify reports no errors.' },
        { icon: 'LuRefreshCw', head: 'Mount all', text: 'umount, then mount -a and swapon -a.' },
        { icon: 'LuPower', head: 'Reboot', text: 'systemctl reboot; watch the console.' },
        { icon: 'LuListChecks', head: 'Verify', text: 'df -h, lsblk, swapon --show.' },
      ],
    },
    {
      type: 'cards', title: 'Rescue: the system will not boot after an fstab edit',
      cards: [
        { icon: 'LuTriangleAlert', head: 'Emergency mode', text: 'Boot stops; enter the root password.' },
        { icon: 'LuPencil', head: 'Make / writable', text: 'mount -o remount,rw /', tone: 'warn' },
        { icon: 'LuFileCog', head: 'Fix the line', text: 'vi /etc/fstab; findmnt --verify.', tone: 'sky' },
        { icon: 'LuPower', head: 'Carry on', text: 'systemctl daemon-reload; mount -a; reboot.', tone: 'good' },
      ],
    },
    {
      type: 'lab', title: 'Timed storage lab', ref: 'L21 practice', time: '45 min, timed',
      goal: 'Build the storage below on /dev/vdb, then reboot and show that every piece came back.',
      steps: [
        'A 1 GiB XFS partition mounted on /data by UUID.',
        'vgdata with lvweb (1 GiB XFS on /web); then extend lvweb by 500 MiB.',
        'A 512 MiB swap partition, active and in fstab.',
        'Reboot; show df -h, lvs and swapon --show to the trainer.',
      ],
      deliver: 'Storage lab sign-off: all mounts and swap present after a reboot.',
      visual: { kind: 'terminal', title: 'after reboot', lines: ['$ df -h /data /web', '/dev/vdb1      1014M  /data', 'vgdata-lvweb    1.5G  /web', '$ swapon --show', '/dev/vdb3 partition 512M', 'all present: signed off'] },
    },
    {
      type: 'quiz', questions: [
        { q: 'swapon warns: “insecure permissions 0644, 0600 suggested”. Fix?', options: ['chmod 600 /swapfile', 'chmod 777 /swapfile', 'mkfs.xfs /swapfile', 'Ignore it'], answer: 0, why: 'Swap can hold any process’s memory; only root should read it.' },
        { q: 'What goes in the mount-point field of a swap line in fstab?', options: ['/swap', 'none', 'swap', '/'], answer: 1, why: 'Swap is not mounted in the tree; the field is none, the type is swap.' },
      ],
    },
  ],
  recap: [
    'Disk → partition → file system → mount point → fstab.',
    'Mount by UUID in fstab, then test with mount -a and findmnt --verify before rebooting.',
    'LVM pools physical volumes into a volume group and carves logical volumes from it.',
    'lvextend -r grows the volume and its file system online; XFS never shrinks.',
    'Swap from a partition or a chmod-600 file, listed in fstab with mount point none.',
  ],
  practice: [
    { level: 'Warm-up', items: ['Read lsblk -f on your VM.', 'Create and mount a partition.'] },
    { level: 'Core', items: ['Persistent mount by UUID.', 'Create and extend a logical volume.'] },
    { level: 'Stretch', items: ['Shrink an ext4 LV safely.', 'Set a custom 8 MiB extent size.'] },
  ],
  next: {
    cards: [
      { icon: 'LuTerminal', k: 'Next week', t: 'Scripting I: variables, quoting, tests and if; loops, arguments and exit codes; then the mid-semester practical.' },
      { icon: 'LuFlag', k: 'Checkpoint', t: 'Storage lab sign-off: everything survives a reboot.' },
      { icon: 'LuLightbulb', k: 'Before class', t: 'Write down three commands you type every day; next week they become a script.' },
    ],
  },
};
