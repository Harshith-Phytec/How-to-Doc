.. START:section:0:1

Before you begin
================

.. END:section:0:1

This module belongs to the December gate access application series. Commands must be run on the host or target identified in the procedure. Replace example device names and paths with those on your system. The project archive is required wherever a project script or firmware source is referenced.

.. START:important:0:1:1

.. important::

   Disconnect power before changing hardware connections. Verify connector pinouts and voltage levels against the applicable hardware manuals. For SD card operations, confirm the selected device and mount point before any destructive command.

.. END:important:0:1:1

.. START:section:0:2

Preparation workflow
====================

.. END:section:0:2

.. START:image:0:2:0

.. image:: _images/selection-4.png
   :width: 80%
   :align: center

.. END:image:0:2:0

|

Reference illustration • Developer Guide

All commands in this section run on the laptop. Check the device name with lsblk before every command that writes to a disk: a wrong name destroys that disk.

.. START:section:0:3

Flash and mount the SD card
===========================

.. END:section:0:3

Step 1. Flash the PHYTEC Qt6 image. It provides the boot files, the kernel and the device trees. If the image ends in .xz, decompress it first.

.. START:code:0:3:1

.. code-block:: console

   $ lsblk                                  # find the SD card, for example /dev/sdX
   $ sudo umount /dev/sdX?* 2>/dev/null
   $ sudo dd if=<qt6-sd-card-image> of=/dev/sdX bs=4M conv=fsync status=progress
   $ sync

.. END:code:0:3:1

Step 2. Mount the root partition. Remove and insert the card, then:

.. START:code:0:3:3

.. code-block:: console

   $ lsblk                                  # the root partition is the larger one, usually the second
   $ sudo mkdir -p /mnt/sdroot
   $ sudo mount /dev/sdX2 /mnt/sdroot

.. END:code:0:3:3

Step 3. Extract the PHYTEC root file system on the laptop. It is used in step 5.

.. START:code:0:3:5

.. code-block:: console

   $ mkdir -p ~/phytec-rootfs
   $ sudo tar xpf phytec-vision-image-phyboard-polis-imx8mm-5.rootfs.tar.gz -C ~/phytec-rootfs

.. END:code:0:3:5

.. START:section:0:4

Install Debian and merge vendor files
=====================================

.. END:section:0:4

Step 4. Put Debian 13 on the root partition. Emptying the root partition first leaves a clean Debian tree (see the note below).

.. START:code:0:4:1

.. code-block:: console

   $ sudo rm -rf /mnt/sdroot/*              # optional, see the note
   $ tar xf debian-13-minimal-arm64-2025-03-31.tar.xz
   $ ls debian-13-minimal-arm64-2025-03-31/             # shows the root file system tarball
   $ sudo tar xfp debian-13-minimal-arm64-2025-03-31/arm64-rootfs-*.tar -C /mnt/sdroot/
   $ sync

.. END:code:0:4:1

Step 5. Add the missing PHYTEC files (kernel modules, firmware, the VPU and camera libraries). --ignore-existing keeps every Debian file and adds only what is absent.

.. START:code:0:4:3

.. code-block:: console

   $ sudo rsync -av --ignore-existing ~/phytec-rootfs/ /mnt/sdroot/
   $ sync

.. END:code:0:4:3

.. START:section:0:5

Conditional first-boot recovery
===============================

.. END:section:0:5

Step 6. First-boot fixes. Do this only if the board stops at "Welcome to Debian GNU/Linux". The Debian image carries BeagleBone services that need a boot partition and hardware this board does not have. These fixes were validated on a Debian 12 build: confirm them on your Debian 13 card.

.. START:code:0:5:1

.. code-block:: console

   $ ROOT=/mnt/sdroot
   $ sudo grep -rl "boot-firmware" $ROOT/lib/systemd/        # finds bbbio-set-sysconf.service
   $ sudo rm -f $ROOT/etc/systemd/system/multi-user.target.wants/bbbio-set-sysconf.service
   $ sudo rm -f $ROOT/etc/systemd/system/bbbio-set-sysconf.service
   $ sudo tee $ROOT/etc/systemd/system/bbbio-set-sysconf.service > /dev/null << 'EOF'
   > [Unit]
   > Description=No-op stub for bbbio-set-sysconf (not BeagleBone hardware)
   > [Service]
   > Type=oneshot
   > ExecStart=/bin/true
   > RemainAfterExit=yes
   > [Install]
   > WantedBy=multi-user.target
   > EOF
   $ sudo ln -sf /dev/null $ROOT/etc/systemd/system/beagle-camera-setup.service
   $ sudo blkid /dev/sdX1                                      # the UUID of the boot partition
   $ echo 'UUID=<boot-partition-uuid>  /boot/firmware  vfat  defaults,nofail  0  2' | sudo tee -a $ROOT/etc/fstab
   $ sync

.. END:code:0:5:1

Step 7. Unmount.

.. START:code:0:5:3

.. code-block:: console

   $ sudo umount /mnt/sdroot

.. END:code:0:5:3

Note on step 4: the project notes do not record whether the root partition was emptied before Debian was extracted. The merge in step 5 works either way.

.. START:section:0:6

Boot and establish login
========================

.. END:section:0:6

Insert the card and power the board. The LVDS display shows the Debian 13 desktop. Log in as user debian with the one-time password temppwd, then:

.. START:code:0:6:1

.. code-block:: console

   $ sudo chage -M -1 -d $(date +%Y-%m-%d) debian          # no forced password rotation
   $ sudo passwd debian                                      # set a permanent password
   $ echo "debian ALL=(ALL) NOPASSWD:ALL" | sudo tee /etc/sudoers.d/debian-nopasswd
   $ sudo chmod 440 /etc/sudoers.d/debian-nopasswd
   $ sudo visudo -c                                          # must say: parsed OK
   $ sudo reboot                                             # use sudo: a plain reboot asks for polkit

.. END:code:0:6:1

.. START:section:0:7

Verification and expected results
=================================

.. END:section:0:7

.. START:table:0:7:0

.. csv-table::
   :header: "Check", "Result to record"
   :align: center
   :class: align-center

   "Check lsblk before writing any device.", "Actual result / pass or fail"
   "Confirm Debian boots and the LVDS desktop appears.", "Actual result / pass or fail"
   "Record the exact image filename and whether the original root partition was cleared.", "Actual result / pass or fail"

.. END:table:0:7:0

.. START:section:0:8

Troubleshooting
===============

.. END:section:0:8

.. START:table:0:8:0

.. csv-table::
   :header: "Symptom", "Cause", "Fix"
   :align: center
   :class: align-center

   "The board stops at ""Welcome to Debian GNU/Linux""", "BeagleBone services in the Debian image", "Section 4.1, step 6"
   "scp as root is refused", "The image allows no root login over SSH", "Use the debian user and sudo"

.. END:table:0:8:0

.. START:section:0:9

Reference and validation note
=============================

.. END:section:0:9

Source: Developer Guide — Gate access system: VM017 camera with VPU video, OSDP and 38-bit Wiegand; sections 4.1, 4.2. Illustrations and reported measurements are taken from that guide. Expected outputs are not new test results. The source archive was not supplied with this document; code-level verification and pending hardware checks must be completed before publication.

Download references from the source guide:

PHYTEC Qt6 prebuilt root file system (phyBOARD-Polis i.MX8MM, PD25.1.0): https://download.phytec.de/Software/Linux/BSP-Yocto-i.MX8MM/BSP-Yocto-NXP-i.MX8MM-PD25.1.0/images/ampliphy-vendor/phyboard-polis-imx8mm-5/phytec-vision-image-phyboard-polis-imx8mm-5.rootfs.tar.gz

PHYTEC image folder (the SD card flashing image is in this folder): https://download.phytec.de/Software/Linux/BSP-Yocto-i.MX8MM/BSP-Yocto-NXP-i.MX8MM-PD25.1.0/images/ampliphy-vendor/phyboard-polis-imx8mm-5/

Debian 13 minimal ARM64 root file system: https://rcn-ee.com/rootfs/eewiki/minfs/debian-13-minimal-arm64-2025-03-31.tar.xz

PHYTEC MCUXpresso SDK for the Cortex-M4 (tag v2.13.0-phy2): https://github.com/phytec/mcux-sdk/

STM32CubeIDE: https://www.st.com/en/development-tools/stm32cubeide.html

NUCLEO-F446RE board page: https://www.st.com/en/evaluation-tools/nucleo-f446re.html

MediaMTX (an ARM64 build is already in the package): https://github.com/bluenviron/mediamtx

The final code: gate_system_38bit_direct.zip, the package this guide installs

PRACTICAL WORKSHOP  /  01
