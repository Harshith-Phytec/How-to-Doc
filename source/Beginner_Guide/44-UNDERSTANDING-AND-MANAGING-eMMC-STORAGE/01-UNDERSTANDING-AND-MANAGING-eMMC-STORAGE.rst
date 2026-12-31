.. START:section:0:1

1. What is eMMC?
================

.. END:section:0:1

eMMC (embedded MultiMediaCard) is non-volatile flash storage soldered onto an embedded computer board. It retains data without power and commonly stores bootloader components, Linux kernel, device tree, root filesystem, applications and user data. Its built-in controller manages the flash memory and presents logical block devices to Linux.

Unlike a removable SD card, eMMC is normally fitted permanently to the board. Capacity, partition layout and boot configuration depend on the board design and BSP (Board Support Package).

.. START:section:0:2

2. Main eMMC areas
==================

.. END:section:0:2

.. START:table:0:2:0

.. csv-table::
   :header: "Area", "Purpose", "Typical Linux name"
   :align: center
   :class: align-center

   "User area", "Main storage for OS, partitions and files.", "/dev/mmcblkX"
   "Boot area 1", "Dedicated hardware boot region.", "/dev/mmcblkXboot0"
   "Boot area 2", "Second dedicated hardware boot region.", "/dev/mmcblkXboot1"
   "RPMB", "Authenticated/replay-protected storage use cases.", "Not a normal filesystem device"

.. END:table:0:2:0

.. START:table:0:2:1

.. code-block:: text

   Important  Names such as mmcblk0 are examples. eMMC may appear as mmcblk1 or another index. Identify the device before using any command that writes data.

.. END:table:0:2:1

.. START:section:0:3

3. How Linux represents eMMC
============================

.. END:section:0:3

The user area appears as a block device such as /dev/mmcblk0. Its partitions appear as /dev/mmcblk0p1, /dev/mmcblk0p2, etc. Dedicated boot areas, when exposed by the kernel, appear as mmcblk0boot0 and mmcblk0boot1.

.. START:code:0:3:1

.. code-block:: console

   $ lsblk -o NAME,SIZE,TYPE,FSTYPE,LABEL,MOUNTPOINTS

.. END:code:0:3:1

This read-only command lists disks, partitions, filesystems and mount points.

.. START:section:0:4

4. Identify the eMMC device and partitions
==========================================

.. END:section:0:4

Begin with read-only inspection from the Linux console or SSH session.

Step 1 – List block devices
---------------------------

.. START:code:0:4:2

.. code-block:: console

   $ lsblk

.. END:code:0:4:2

.. START:code:0:4:3

.. code-block:: console

   $ lsblk -f

.. END:code:0:4:3

.. START:code:0:4:4

.. code-block:: console

   $ cat /proc/partitions

.. END:code:0:4:4

Compare device capacity with the eMMC fitted to the board. An SD card may also appear as an mmcblk device; do not assume mmcblk0 is always eMMC.

Step 2 – Inspect device nodes and partition layout
--------------------------------------------------

.. START:code:0:4:7

.. code-block:: console

   $ ls -l /dev/mmcblk*

.. END:code:0:4:7

.. START:code:0:4:8

.. code-block:: console

   $ sudo fdisk -l /dev/mmcblk0

.. END:code:0:4:8

.. START:code:0:4:9

.. code-block:: console

   $ sudo parted -s /dev/mmcblk0 print

.. END:code:0:4:9

These commands display device nodes and partition information. Do not enter partition-editing mode or save changes during inspection.

Step 3 – Check eMMC identification data
---------------------------------------

.. START:code:0:4:12

.. code-block:: console

   $ sudo mmc extcsd read /dev/mmcblk0

.. END:code:0:4:12

The mmc command is supplied by mmc-utils on many distributions. EXT_CSD output reports eMMC configuration and capability information. Change the device path if necessary.

Step 4 – Identify the root filesystem
-------------------------------------

.. START:code:0:4:15

.. code-block:: console

   $ findmnt /

.. END:code:0:4:15

.. START:code:0:4:16

.. code-block:: console

   $ cat /proc/cmdline

.. END:code:0:4:16

The root= parameter may identify a partition, UUID or PARTUUID. Some systems use a different boot or root-storage arrangement.

.. START:table:0:4:18

.. code-block:: text

   PHYTEC example  A phyBOARD-Pollux may use eMMC as its primary boot and storage device. However, partition names and boot layout vary by SoC, board revision, image and BSP release. Use the documentation for the exact product and release.

.. END:table:0:4:18

.. START:section:0:5

5. Read data from eMMC
======================

.. END:section:0:5

Reading files normally means accessing a mounted filesystem. First check whether the required partition is already mounted.

Check current mounts and capacity
---------------------------------

findmnt

.. START:code:0:5:3

.. code-block:: console

   $ df -hT

.. END:code:0:5:3

Mount a data partition – example
--------------------------------

.. START:code:0:5:5

.. code-block:: console

   $ sudo mkdir -p /mnt/emmc-data

.. END:code:0:5:5

.. START:code:0:5:6

.. code-block:: console

   $ sudo mount /dev/mmcblk0p4 /mnt/emmc-data

.. END:code:0:5:6

.. START:code:0:5:7

.. code-block:: console

   $ ls -lah /mnt/emmc-data

.. END:code:0:5:7

Replace the example partition with the confirmed data partition. It must contain a supported filesystem. Do not mount a partition that is already mounted elsewhere.

Unmount safely
--------------

.. START:code:0:5:10

.. code-block:: console

   $ sync

.. END:code:0:5:10

.. START:code:0:5:11

.. code-block:: console

   $ sudo umount /mnt/emmc-data

.. END:code:0:5:11

If the system reports that the mount point is busy, close applications and terminal sessions using it. Avoid force-unmounting during active writes.

.. START:section:0:6

6. Write files to an eMMC filesystem
====================================

.. END:section:0:6

For normal application files, logs and customer data, use filesystem-level copy operations through the mounted directory. This is safer than writing directly to a raw block device.

.. START:code:0:6:1

.. code-block:: console

   $ sudo cp application.tar.gz /mnt/emmc-data/

.. END:code:0:6:1

.. START:code:0:6:2

.. code-block:: console

   $ sync

.. END:code:0:6:2

.. START:code:0:6:3

.. code-block:: console

   $ df -h /mnt/emmc-data

.. END:code:0:6:3

Check the destination path and available space before copying. Keep important backups on a separate computer or external storage—not only on the same eMMC.

.. START:section:0:7

7. Create a simple data backup
==============================

.. END:section:0:7

.. START:code:0:7:0

.. code-block:: console

   $ sudo tar -czf /tmp/emmc-data-backup.tar.gz -C /mnt/emmc-data .

.. END:code:0:7:0

Copy the archive off the board and verify that it can be read. A backup stored only on the same eMMC will not protect against eMMC failure or accidental image erasure.

.. START:table:0:7:2

.. code-block:: text

   Good practice  Use normal file operations for day-to-day data. Raw block-device writes are for controlled image programming or recovery—not routine file storage.

.. END:table:0:7:2

.. START:section:0:8

8. Write an operating-system image to eMMC
==========================================

.. END:section:0:8

Programming an image is different from copying a file. It may overwrite the partition table, bootloader, operating system and user data. Use only the image and programming method supplied for the exact board and BSP release.

.. START:table:0:8:1

.. code-block:: text

   Destructive operation  A wrong device path can erase the host PC's disk or another attached drive. Do not run a write command until the target is positively identified and required data is backed up.

.. END:table:0:8:1

Before programming
------------------

.. START:list:0:8:3

.. LIST_META: {"type": "bullet", "head": "", "items": ["Confirm board model, hardware revision, SoC and BSP/image version.", "Confirm that the image is intended for eMMC, not SD card or another medium.", "Identify the target with lsblk and verify its capacity and model.", "Back up required data and maintain stable power during programming.", "Prefer the official PHYTEC flashing procedure for that board and release."]}

- Confirm board model, hardware revision, SoC and BSP/image version.
- Confirm that the image is intended for eMMC, not SD card or another medium.
- Identify the target with lsblk and verify its capacity and model.
- Back up required data and maintain stable power during programming.
- Prefer the official PHYTEC flashing procedure for that board and release.

.. END:list:0:8:3

Generic raw-image example – only when the image instructions specify it
-----------------------------------------------------------------------

.. START:code:0:8:5

.. code-block:: console

   $ lsblk -o NAME,SIZE,MODEL,TYPE,MOUNTPOINTS

.. END:code:0:8:5

# Example only: replace DEVICE with the confirmed whole eMMC device

.. START:code:0:8:7

.. code-block:: console

   $ sudo dd if=system-image.wic of=/dev/DEVICE bs=4M status=progress conv=fsync

.. END:code:0:8:7

.. START:code:0:8:8

.. code-block:: console

   $ sync

.. END:code:0:8:8

Use a whole-device path (for example /dev/mmcblk0) only when the image documentation specifies a full-disk image write. Do not add a partition number unless the official procedure requires it. Some PHYTEC image formats require a dedicated tool or a specific sequence instead of dd.

.. START:section:0:9

9. Understand eMMC boot partitions
==================================

.. END:section:0:9

Many eMMC devices provide two dedicated boot areas in addition to the user area. Hardware configuration determines whether the SoC boot ROM reads boot code from one of these areas. Other platforms may boot from the user area or follow a different boot chain.

.. START:code:0:9:1

.. code-block:: console

   $ ls -l /dev/mmcblk0boot*

.. END:code:0:9:1

.. START:code:0:9:2

.. code-block:: console

   $ cat /sys/block/mmcblk0boot0/force_ro

.. END:code:0:9:2

.. START:code:0:9:3

.. code-block:: console

   $ cat /sys/block/mmcblk0boot1/force_ro

.. END:code:0:9:3

A force_ro value of 1 commonly indicates that Linux is protecting the boot area from writes. These nodes and paths depend on the kernel and device.

.. START:section:0:10

10. Read and write eMMC boot areas
==================================

.. END:section:0:10

Boot areas are raw storage regions, not ordinary filesystems. They may contain bootloader stages or other boot-critical data. Reading them can help authorized engineers diagnose boot problems; writing them can make a board unbootable.

Read-only backup example
------------------------

.. START:code:0:10:2

.. code-block:: console

   $ sudo dd if=/dev/mmcblk0boot0 of=boot0-backup.bin bs=4K status=progress

.. END:code:0:10:2

.. START:code:0:10:3

.. code-block:: console

   $ sudo dd if=/dev/mmcblk0boot1 of=boot1-backup.bin bs=4K status=progress

.. END:code:0:10:3

These examples assume the boot-region nodes exist and are readable. Save the resulting files securely and copy them off the target. Confirm the device and region before proceeding.

Writing boot areas – support escalation only
--------------------------------------------

Writing boot0 or boot1 may require changing kernel read-only protection and can overwrite the only valid bootloader. The correct process depends on the SoC boot ROM, board design, eMMC configuration and BSP. Customers should not change force_ro, boot-partition configuration, boot bus settings or write boot areas without an exact board-specific procedure from PHYTEC.

.. START:section:0:11

11. Common problems and first checks
====================================

.. END:section:0:11

.. START:table:0:11:0

.. csv-table::
   :header: "Symptom", "Safe first check"
   :align: center
   :class: align-center

   "eMMC is not listed", "Check power and boot logs; run dmesg | grep -i mmc."
   "Partition is missing", "Run lsblk and fdisk -l on the confirmed device; verify the image layout."
   "Filesystem will not mount", "Check filesystem type and kernel logs; do not repair the only copy of important data."
   "No space left", "Run df -h and du -xhd1 <mount-point> to locate large directories."
   "Board does not boot after flashing", "Stop repeated writes; capture serial-console logs and confirm image/BSP compatibility."

.. END:table:0:11:0

.. START:section:0:12

12. Information to provide PHYTEC Support
=========================================

.. END:section:0:12

.. START:list:0:12:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Board name, hardware revision and SoC.", "BSP release/version and image filename.", "Outputs of lsblk -f, df -hT and cat /proc/cmdline.", "Relevant dmesg output, especially MMC, filesystem and I/O errors.", "Description of the operation performed immediately before the issue."]}

- Board name, hardware revision and SoC.
- BSP release/version and image filename.
- Outputs of lsblk -f, df -hT and cat /proc/cmdline.
- Relevant dmesg output, especially MMC, filesystem and I/O errors.
- Description of the operation performed immediately before the issue.

.. END:list:0:12:0

.. START:table:0:12:1

.. code-block:: text

   Customer safety reminder  Do not run mkfs, partition-table write commands, raw dd writes, boot-area writes or eMMC configuration changes as troubleshooting guesses. These operations can erase data or prevent booting. Escalate boot-critical storage issues to PHYTEC Support.

.. END:table:0:12:1

.. START:section:0:13

13. References
==============

.. END:section:0:13

.. START:list:0:13:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["PHYTEC documentation portal: https://docs.phytec.com/", "PHYTEC product information: https://www.phytec.com/", "Linux manual pages: lsblk(8), findmnt(8), mount(8), umount(8), dd(1), fdisk(8).", "Linux kernel MMC documentation: https://docs.kernel.org/driver-api/mmc/index.html"]}

- PHYTEC documentation portal: https://docs.phytec.com/
- PHYTEC product information: https://www.phytec.com/
- Linux manual pages: lsblk(8), findmnt(8), mount(8), umount(8), dd(1), fdisk(8).
- Linux kernel MMC documentation: https://docs.kernel.org/driver-api/mmc/index.html

.. END:list:0:13:0

All command examples are generic Linux examples. Device names, partition numbers, image formats and boot procedures must be verified against the documentation for the specific PHYTEC board and BSP release.
