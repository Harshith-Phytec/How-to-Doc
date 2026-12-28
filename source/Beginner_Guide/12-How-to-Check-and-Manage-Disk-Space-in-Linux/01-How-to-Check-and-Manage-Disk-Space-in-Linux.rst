.. _how-to-check-and-manage-disk-space-in-linux:

===========================================
How to Check and Manage Disk Space in Linux
===========================================

.. START:section:0:0

.. END:section:0:0

LINUX SYSTEM ADMINISTRATION

Customer Technical Guide

This guide explains how to inspect storage capacity, identify large files and directories, understand disk-usage output, and safely reclaim space on a Linux system. Commands are suitable for Ubuntu host computers and many Embedded Linux targets. Exact utilities and filesystem layouts can vary by distribution, BusyBox build, board, and Board Support Package (BSP).

.. START:table:0:0:3

.. note::

   Purpose  Use a repeatable inspect → locate → verify → clean → recheck workflow. Avoid deleting system files simply because they appear large.

.. END:table:0:0:3

.. START:section:0:1

1. Understand Linux Storage
===========================

.. END:section:0:1

Linux stores files in a single directory tree beginning at the root directory, written as /. Different storage devices or partitions can be mounted at locations such as /, /home, /boot, /media, or /mnt. On embedded boards, writable storage may include eMMC, NAND flash, SD card, USB storage, or a RAM-backed filesystem.

Disk-space checks answer two different questions: how much capacity is available on a filesystem, and which files or directories are consuming that capacity. The first is normally checked with df; the second with du and file-search tools.

Key terms
---------

Filesystem — The structure and rules used to store files on a storage volume, for example ext4, FAT, or a read-only SquashFS image.

Mount point — A directory where a filesystem is attached to the Linux directory tree.

Capacity / Used / Available — Total filesystem space, space currently used, and space available to ordinary users. Reserved filesystem blocks may mean the available value is lower than the unused total.

Disk usage — Space consumed by files and directories. It can differ from apparent file size because of filesystem allocation, sparse files, hard links, and mount boundaries.

Root filesystem — The filesystem mounted at /. On embedded products it may be a fixed image, a writable partition, or a read-only image with a writable overlay.

Temporary files — Short-lived data often stored under /tmp, /var/tmp, or application-specific cache locations. Whether it is safe to remove depends on what is running.

.. START:section:0:2

2. Check Available Storage
==========================

.. END:section:0:2

2.1 View filesystem capacity with df
------------------------------------

.. START:code:0:2:1

df means disk free. It reports capacity and free space for mounted filesystems. The -h option prints values in human-readable units such as KiB, MiB, GiB, or TiB.

.. END:code:0:2:1

.. START:table:0:2:2

.. code-block:: console

   $ df -h

.. END:table:0:2:2

Example output:

.. START:table:0:2:4

.. code-block:: bash

   Filesystem      Size  Used Avail Use% Mounted on
   /dev/mmcblk0p2  3.8G  2.6G  1.0G  73% /
   tmpfs           96M  1.2M   95M   2% /run
   /dev/mmcblk0p1  64M   18M   46M  29% /boot

.. END:table:0:2:4

Read the output by checking the Mounted on column first. The row mounted at / represents the root filesystem. Use the Use% column to quickly spot filesystems nearing capacity. A tmpfs row is RAM-backed storage, not necessarily physical flash.

2.2 Check a particular path
---------------------------

.. START:table:0:2:7

.. code-block:: console

   $ df -h /var/log
   $ df -h /home

.. END:table:0:2:7

This reports the filesystem containing the selected path. It is useful when /var/log or an application directory is suspected of filling a different partition from the root filesystem.

2.3 Show block and inode availability
-------------------------------------

.. START:table:0:2:10

.. code-block:: console

   $ df -i

.. END:table:0:2:10

The -i option reports inode usage. An inode is filesystem metadata used to represent a file or directory. A filesystem can run out of inodes even when it still has free bytes, usually when it contains a very large number of small files. If IUse% reaches 100%, new files may fail to be created.

.. START:table:0:2:12

.. note::

   Embedded Linux note  On a small target, df -h may show several small tmpfs mounts. Identify the mount point and filesystem type before treating every row as flash storage.

.. END:table:0:2:12

.. START:section:0:3

3. Find Large Directories and Files
===================================

.. END:section:0:3

3.1 Summarize directory sizes with du
-------------------------------------

du means disk usage. It estimates the storage consumed by files and directories. The -s option gives a summary instead of listing every item; -h makes the result human-readable.

.. START:table:0:3:2

.. code-block:: console

   $ du -sh /home

.. END:table:0:3:2

To compare the immediate directories under a location:

.. START:table:0:3:4

.. code-block:: console

   $ du -h --max-depth=1 /var

.. END:table:0:3:4

The --max-depth option is supported by GNU du, commonly available on Ubuntu. Some embedded systems use BusyBox du, which may not support it. On such targets, use du -h on a specific directory or consult the command's help.

3.2 Sort directory usage
------------------------

.. START:table:0:3:7

.. code-block:: console

   $ du -h --max-depth=1 /var 2>/dev/null | sort -h

.. END:table:0:3:7

sort -h orders human-readable sizes, placing smaller entries before larger entries. The redirection 2>/dev/null suppresses permission-denied messages; it does not make the scan complete if directories were inaccessible. Remove the redirection when you need to see scan errors.

3.3 Locate large individual files
---------------------------------

.. START:table:0:3:10

.. code-block:: console

   $ find / -type f -size +100M -print 2>/dev/null

.. END:table:0:3:10

This searches from the root directory for regular files larger than 100 MiB. Change +100M to +500M, +1G, or another threshold. The command can take time and may cross mounted filesystems.

3.4 Show file sizes in a readable listing
-----------------------------------------

.. START:table:0:3:13

.. code-block:: console

   $ ls -lh /var/log

.. END:table:0:3:13

.. START:code:0:3:14

ls -lh lists files in a directory with readable sizes. It is a quick inspection tool, but it does not recursively calculate the total size of subdirectories.

.. END:code:0:3:14

.. START:table:0:3:15

.. warning::

   Permission and mount caution  A scan of / can report errors or include mounted USB, network, or RAM filesystems. For a root-filesystem-only scan, GNU tools support options such as du -x; verify compatibility on the target.

.. END:table:0:3:15

.. START:section:0:4

4. Understand Common Storage Consumers
======================================

.. END:section:0:4

Large usage is often caused by normal system activity. Inspect the contents and purpose before cleanup.

/var/log — System and application logs. Logs may grow when a service repeatedly reports errors. Check the responsible service and log rotation before deleting.

/var/cache — Package manager and application caches. Some cache content can be rebuilt, but target-specific package tools and policies should be followed.

/tmp and /var/tmp — Temporary working files. Check whether applications or update processes are currently using them.

/home or /root — User files, downloaded archives, build outputs, and diagnostic bundles.

/usr — Installed programs, libraries, and data. Avoid manual deletion; use the distribution's package manager or rebuild the image.

/opt — Optional or vendor application payloads, often including large application binaries or data.

/mnt and /media — Mount points. A large amount shown here may belong to a mounted external or network filesystem rather than internal storage.

Build and update artifacts — Kernel images, root filesystem images, SDKs, debug symbols, and unpacked build directories can be large, especially on a development host.

.. START:section:0:5

5. Manage Disk Space Safely
===========================

.. END:section:0:5

5.1 Inspect first, then choose a cleanup action
-----------------------------------------------

Do not start by deleting files from /usr, /lib, /etc, /boot, or vendor-specific directories. First identify the full path, owning application or package, whether the file is active, and whether the storage is persistent or part of a read-only image.

5.2 Review and reduce log usage
-------------------------------

.. START:table:0:5:3

.. code-block:: console

   $ du -sh /var/log
   $ ls -lh /var/log

.. END:table:0:5:3

If a log is growing unusually quickly, investigate the service generating it. On systems using systemd journal, administrators may inspect journal usage with:

.. START:table:0:5:5

.. code-block:: console

   $ journalctl --disk-usage
   $ sudo journalctl --vacuum-size=100M

.. END:table:0:5:5

The vacuum command removes archived journal files to keep stored journal data within a size target. It does not fix the source of repeated errors. These commands require systemd journal support and may not exist on compact Embedded Linux images.

5.3 Remove known, unnecessary user files
----------------------------------------

.. START:table:0:5:8

.. code-block:: console

   $ du -sh /home/user/Downloads
   $ ls -lh /home/user/Downloads

.. END:table:0:5:8

After confirming that downloaded installers, old archives, or duplicate diagnostic bundles are no longer needed, remove only the specific files or folders. Use rm carefully; it does not normally provide a recycle bin.

.. START:table:0:5:10

.. code-block:: console

   $ rm /home/user/Downloads/old_bundle.tar.gz
   # Remove a directory only after confirming its contents:
   $ rm -r /home/user/Downloads/old_test_folder

.. END:table:0:5:10

.. START:table:0:5:11

.. warning::

   Dangerous command  Avoid broad commands such as rm -rf /\*, rm -rf /var/\*, or wildcard deletion when the target path has not been carefully checked. A typo or wrong mount can destroy system or customer data.

.. END:table:0:5:11

5.4 Ubuntu host cleanup
-----------------------

On an Ubuntu development PC, package-manager cleanup may reclaim cached package files. Review the system's package management policy and confirm the command is appropriate before running it.

.. START:table:0:5:14

.. code-block:: console

   $ sudo apt clean
   $ sudo apt autoremove

.. END:table:0:5:14

.. START:code:0:5:15

apt clean clears downloaded package archives from the local cache. apt autoremove proposes removal of packages that were installed as dependencies and are no longer required; review the proposed package list before confirming. These commands are for Debian/Ubuntu systems, not generic embedded targets.

.. END:code:0:5:15

5.5 External storage and transfer
---------------------------------

If a target supports USB storage or network transfer, move approved logs, test captures, or application data to an external destination after verifying the copy. Do not move boot-critical files or runtime dependencies without a deployment plan. Check available space on both source and destination first.

.. START:table:0:5:18

.. code-block:: console

   $ df -h /path/to/source /path/to/destination
   $ sync

.. END:table:0:5:18

sync requests that pending filesystem writes be flushed. Before removing USB storage, unmount its mount point with umount and confirm the command completes successfully.

.. START:section:0:6

6. Embedded Linux and PHYTEC Target Considerations
==================================================

.. END:section:0:6

Embedded Linux devices often use a compact root filesystem image and separate writable storage. Some systems mount a read-only SquashFS root with a writable overlay; others use ext4 on eMMC or SD card. Deleting a file from a read-only image may be impossible, and deleting a file from an overlay may not reduce the underlying image size.

A development board may also have limited RAM-backed /tmp or /run. A full tmpfs can cause application failures even when the flash filesystem has plenty of free space. Always use df -h and identify the mount point associated with the reported problem.

.. START:table:0:6:2

.. code-block:: console

   $ df -h
   $ mount
   $ cat /proc/mounts

.. END:table:0:6:2

.. START:code:0:6:3

mount or /proc/mounts shows active mount points and filesystem types. Some compact images may not include the full mount utility or GNU command options. If a command is missing, use the available BusyBox applet or the BSP's documented tools.

.. END:code:0:6:3

.. START:table:0:6:4

.. note::

   Production-device practice  Before removing logs or files from a customer device, capture required diagnostics, confirm the file is not being used, and follow the product's data-retention and recovery procedure.

.. END:table:0:6:4

.. START:section:0:7

7. Practical Troubleshooting Workflow
=====================================

.. END:section:0:7

Use this sequence when an application reports “no space left on device” or storage appears nearly full:

.. START:list:0:7:1

.. LIST_META: {"type": "enumerated", "head": "", "items": ["Check all mounted filesystems: df -h", "Check inode availability: df -i", "Identify the affected path and its filesystem: df -h /affected/path", "Summarize the largest immediate directories: du -h --max-depth=1 /affected/path (GNU du)", "Inspect the largest directory or files in more detail using du, ls -lh, or find", "Determine whether the data is a log, cache, temporary file, user data, or system image content", "Back up required data and remove only verified, nonessential content using the appropriate method", "Recheck capacity and confirm the application or service works: df -h"]}

#. Check all mounted filesystems: df -h
#. Check inode availability: df -i
#. Identify the affected path and its filesystem: df -h /affected/path
#. Summarize the largest immediate directories: du -h --max-depth=1 /affected/path (GNU du)
#. Inspect the largest directory or files in more detail using du, ls -lh, or find
#. Determine whether the data is a log, cache, temporary file, user data, or system image content
#. Back up required data and remove only verified, nonessential content using the appropriate method
#. Recheck capacity and confirm the application or service works: df -h

.. END:list:0:7:1

Example diagnostic session
--------------------------

.. START:table:0:7:3

.. code-block:: console

   # 1. Check overall filesystem capacity
   $ df -h

   # 2. Inspect the filesystem holding application data
   $ df -h /var

   # 3. Compare top-level usage (GNU du)
   $ du -h --max-depth=1 /var 2>/dev/null | sort -h

   # 4. Search for files larger than 100 MiB
   $ find /var -type f -size +100M -print 2>/dev/null

   # 5. Check capacity again after approved cleanup
   $ df -h

.. END:table:0:7:3

The commands above are diagnostic examples. The directory to inspect and the cleanup action must be chosen based on the actual board configuration, application, and data-retention requirements.

.. START:section:0:8

8. Command Quick Reference
==========================

.. END:section:0:8

.. START:code:0:8:0

.. code-block:: console

   $ df -h  # Filesystem capacity in readable units

.. END:code:0:8:0

.. START:code:0:8:1

.. code-block:: console

   $ df -h /path  # Capacity of filesystem containing a selected path

.. END:code:0:8:1

.. START:code:0:8:2

.. code-block:: console

   $ df -i  # Inode usage and availability

.. END:code:0:8:2

du -sh /path  — Total disk usage summary for a directory

du -h --max-depth=1 /path  — Sizes of immediate subdirectories (GNU du)

.. START:code:0:8:5

.. code-block:: console

   $ find /path -type f -size +100M -print  # Find files larger than 100 MiB

.. END:code:0:8:5

.. START:code:0:8:6

.. code-block:: console

   $ ls -lh /path  # Readable sizes in a directory listing

.. END:code:0:8:6

mount  — Show active mounts and filesystem details

sync  — Flush pending filesystem writes

.. START:code:0:8:9

.. code-block:: console

   $ umount /mountpoint  # Detach a mounted filesystem safely

.. END:code:0:8:9

.. START:section:0:9

9. Important Notes
==================

.. END:section:0:9

Commands that inspect storage are generally safe, but scans can take time and may require elevated permissions. Commands that delete files, change package state, or alter mounts can affect system stability. Use sudo only when required, and do not use it to bypass uncertainty about what a file does.

This guide provides general Linux guidance. PHYTEC board-specific storage layout, available utilities, mount strategy, and cleanup policy depend on the hardware platform, Linux distribution, BSP release, and customer image. Validate commands on the intended target before using them in production.

.. START:section:0:10

Further Reading
===============

.. END:section:0:10

Linux manual pages: df(1), du(1), find(1), ls(1), mount(8), umount(8), sync(1), rm(1), journalctl(1)

PHYTEC documentation portal: https://docs.phytec.com/

GNU Coreutils manual (df, du, sort): https://www.gnu.org/software/coreutils/manual/

Ubuntu documentation: https://help.ubuntu.com/
