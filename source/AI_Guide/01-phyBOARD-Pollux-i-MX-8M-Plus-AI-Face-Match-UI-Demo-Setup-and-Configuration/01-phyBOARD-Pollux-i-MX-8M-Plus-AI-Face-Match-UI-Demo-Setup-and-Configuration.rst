.. _phyboard-pollux-i-mx-8m-plus-ai-face-match-ui-demo-setup-and-configuration:

============================================================================
phyBOARD-Pollux i.MX 8M Plus – AI Face Match UI Demo Setup and Configuration
============================================================================

.. START:section:0:0

.. END:section:0:0

.. START:section:0:1

Introduction
============

.. END:section:0:1

Set up the four-category Face Match demo on phyBOARD-Pollux. Start with HDMI, check the live camera feed and try each category. If your kit includes an LVDS panel, switch displays after verifying HDMI.

.. START:image:0:1:1

.. figure:: _images/selection-3.png
   :width: 60%
   :align: center

   Figure 1. PHYTEC phyBOARD-Pollux development kit with phyCORE-i.MX 8M Plus (supplied product image).

.. END:image:0:1:1

|

Get the AI Face Match UI Demo Setup package
-------------------------------------------

Request the latest Pollux i.MX 8M Plus release from the PHYTEC AI team. Ask for the download link, installation notes, supported camera and display settings, and the launch command or service name.

.. START:note:0:1:5

.. note::

   The earlier German and Indian celebrity demos use different content. Request the version with Celebrities, Military Personnel, Women Achievers and Freedom Fighters.

.. END:note:0:1:5

.. START:section:0:2

Hardware and software requirements
==================================

.. END:section:0:2

Prepare the following components before downloading or flashing the image. Keep the board disconnected from power while assembling the camera and LVDS hardware.

.. START:table:0:2:1

.. csv-table:: Table 1. Hardware and software needed for the demo.
   :header: "Component", "Requirement / purpose"
   :align: center
   :class: align-center

   "Development board", "phyBOARD-Pollux with phyCORE-i.MX 8M Plus"
   "Storage", "microSD card large enough for the extracted image, plus a card reader"
   "Development host", "Ubuntu/Linux PC; administrator access; GParted and GNU dd"
   "Power", "Approved Pollux 24 V DC adapter for X23"
   "Debug", "USB data cable for X1; Minicom or Picocom"
   "Camera", "Compatible phyCAM-M MIPI CSI-2 camera; AI Kit example VM-016-COL-M and ribbon cable"
   "HDMI", "Monitor and HDMI cable for X20"
   "LVDS (optional)", "PEB-AV-10 adapter and compatible KPEB-AV-010 display kit"
   "Input", "USB mouse if the display is not touch-enabled"

.. END:table:0:2:1

Choose the installation method
------------------------------

Save the files supplied by the PHYTEC AI team in ~/Downloads on the Ubuntu PC. Confirm the board variant and check the supplied checksum if available.

.. START:list:0:2:5

.. LIST_META: {"type": "enumerated", "head": "", "items": ["Full SD image — Extract the bootable .sdcard or .wic image. Follow the microSD preparation and flashing steps, then proceed to the hardware connections.", "Application update — Confirm the required base image with the AI team. If the card already contains that version, skip flashing and go to “Install an application update”. Otherwise flash the approved base image first.", "Installer or other format — Follow the release instructions for that package, then continue with the hardware connections."]}

#. Full SD image — Extract the bootable .sdcard or .wic image. Follow the microSD preparation and flashing steps, then proceed to the hardware connections.
#. Application update — Confirm the required base image with the AI team. If the card already contains that version, skip flashing and go to “Install an application update”. Otherwise flash the approved base image first.
#. Installer or other format — Follow the release instructions for that package, then continue with the hardware connections.

.. END:list:0:2:5

.. START:important:0:2:6

.. important::

   Do not write a ZIP archive, an application directory or a root filesystem archive directly to the card with dd.

.. END:important:0:2:6

.. START:section:0:3

Prepare and flash the microSD card
==================================

.. END:section:0:3

Follow this section only when writing a complete bootable image. For an update to an existing compatible card, skip to “Install an application update”.

Identify the SD card on the Linux host
--------------------------------------

.. START:code:0:3:2

.. code-block:: console

   $ sudo apt install gparted
   $ lsblk -o NAME,SIZE,MODEL,TYPE,MOUNTPOINT

.. END:code:0:3:2

.. START:list:0:3:3

.. LIST_META: {"type": "enumerated", "head": "", "items": ["Insert the microSD card into the host card reader and repeat lsblk.", "Identify the SD card by its size. In this guide /dev/sdb is an example of the whole SD card. Your device name may be different.", "Back up all required data from the card. Close file managers or applications using the card."]}

#. Insert the microSD card into the host card reader and repeat lsblk.
#. Identify the SD card by its size. In this guide /dev/sdb is an example of the whole SD card. Your device name may be different.
#. Back up all required data from the card. Close file managers or applications using the card.

.. END:list:0:3:3

.. START:warning:0:3:4

.. warning::

   Deleting partitions and writing with dd destroys data on the selected device. Never use the host system disk or a partition such as /dev/sdb1 as the output device. Recheck the whole-disk name immediately before flashing.

.. END:warning:0:3:4

Clear old partitions in GParted
-------------------------------

.. START:code:0:3:6

.. code-block:: console

   $ sudo gparted

.. END:code:0:3:6

.. START:list:0:3:7

.. LIST_META: {"type": "enumerated", "head": "", "items": ["Select the verified SD card in the device drop-down at the top right of GParted. Check its capacity again.", "Unmount every mounted partition on that SD card using the context menu. If a partition is swap, disable swap on that partition before deleting it.", "Delete each existing partition on the selected card, then apply the pending operations with the Apply button.", "Verify that the device is unallocated and close GParted. Do not create a new filesystem; the disk image provides its own partitions."]}

#. Select the verified SD card in the device drop-down at the top right of GParted. Check its capacity again.
#. Unmount every mounted partition on that SD card using the context menu. If a partition is swap, disable swap on that partition before deleting it.
#. Delete each existing partition on the selected card, then apply the pending operations with the Apply button.
#. Verify that the device is unallocated and close GParted. Do not create a new filesystem; the disk image provides its own partitions.

.. END:list:0:3:7

.. START:note:0:3:8

.. note::

   A raw full-disk image normally overwrites the existing partition table, so pre-deletion is not a technical requirement for dd. It is included here as the project-specified preparation workflow.

.. END:note:0:3:8

.. START:section:0:4

Write the image and verify the SD card
======================================

.. END:section:0:4

Perform the following commands on the Linux development host, not on the Pollux target. The dollar sign and following space represent the terminal prompt; do not type them.

Select the downloaded image and target disk
-------------------------------------------

.. START:code:0:4:2

.. code-block:: console

   $ cd ~/Downloads
   $ ls
   $ lsblk

.. END:code:0:4:2

Replace IMAGE.sdcard with the actual extracted filename, including its extension. Replace /dev/sdX with the whole card identified above. These are placeholders.

.. START:warning:0:4:4

.. warning::

   Confirm the SD card in lsblk and unmount all its partitions before flashing. dd overwrites the entire selected disk. Never select the Ubuntu system disk or an individual partition such as /dev/sdb1.

.. END:warning:0:4:4

Flash the bootable image
------------------------

.. START:code:0:4:6

.. code-block:: console

   $ sudo dd if=IMAGE.sdcard of=/dev/sdX bs=1M conv=fsync status=progress
   $ sync

.. END:code:0:4:6

Wait until both commands finish. If dd reports an error, resolve it before attempting to boot.

Verify and remove the card
--------------------------

.. START:code:0:4:9

.. code-block:: console

   $ lsblk -f

.. END:code:0:4:9

Safely eject and reconnect the card. Compare the partitions with the release instructions. If an application update is required, keep the card mounted on the host. Otherwise eject it and proceed to the board connections.

Expected result — The card contains the partition layout of the image supplied or approved by the PHYTEC AI team.

.. START:section:0:5

Install an application update
=============================

.. END:section:0:5

Skip this section if the complete image already includes the four-category UI. Use these commands only if the AI team confirms a drop-in replacement for the existing demo-celebrity-face-match folder with the same launcher and dependencies.

Locate the source folder on Ubuntu
----------------------------------

Extract the approved archive using the file manager. Open the folder containing the new demo-celebrity-face-match directory and choose Open in Terminal. Check that the application and all category data are present.

.. START:code:0:5:3

.. code-block:: console

   $ ls -la demo-celebrity-face-match
   $ lsblk -f
   $ ROOT="/media/$USER/root"
   $ findmnt --mountpoint "$ROOT"
   $ ls "$ROOT/usr/share/demo-celebrity-face-match"

.. END:code:0:5:3

.. START:warning:0:5:4

.. warning::

   Verify that the mount source is the SD card’s writable root partition. Adjust ROOT to the actual mount point. Stop if any check fails. Never use the PC’s /usr/share directory.

.. END:warning:0:5:4

Keep a backup and install the update
------------------------------------

Use the same terminal. The following commands save a copy on the host before removing the old folder from the card. Use a new backup name if the file exists. Check free space and stop at the first error.

.. START:code:0:5:7

.. code-block:: console

   $ df -h "$HOME" "$ROOT"
   $ APP=demo-celebrity-face-match
   $ BACKUP="$HOME/face-match-backup-$(date +%Y%m%d-%H%M%S).tar"
   $ sudo tar -cf "$BACKUP" -C "$ROOT/usr/share" "$APP"
   $ sudo tar -tf "$BACKUP" | head

.. END:code:0:5:7

Check that the backup contains the original files. Continue only if the card has room for both versions and no .previous folder exists. The rename preserves the old copy.

.. START:code:0:5:9

.. code-block:: console

   $ findmnt --mountpoint "$ROOT"
   $ sudo mv -T "$ROOT/usr/share/$APP" "$ROOT/usr/share/$APP.previous"
   $ sudo cp -a "$APP" "$ROOT/usr/share/"
   $ sync
   $ ls -la "$ROOT/usr/share/$APP"

.. END:code:0:5:9

Recovery only — After a successful copy, eject the card and skip the next commands. If copying fails, move any partial folder aside before restoring the host backup.

.. START:code:0:5:11

.. code-block:: console

   $ sudo tar -xf "$BACKUP" -C "$ROOT/usr/share"
   $ sync

.. END:code:0:5:11

.. START:section:0:6

Connect the Pollux board and HDMI display
=========================================

.. END:section:0:6

Use the front-side connector photograph to locate the USB debug port, HDMI, microSD slot, boot switch and power input.

.. START:image:0:6:1

.. figure:: _images/selection-61.png
   :width: 80%
   :align: center

   Figure 2. phyBOARD-Pollux front side with connector and switch labels (supplied image).

.. END:image:0:6:1

|

.. START:table:0:6:3

.. csv-table:: Table 2. Front-side connectors used during HDMI setup.
   :header: "Connector", "Connection"
   :align: center
   :class: align-center

   "X1", "USB debug connection to the host PC"
   "X20", "HDMI cable to an external monitor"
   "X7", "Flashed microSD card"
   "X23", "24 V DC power adapter (connect last)"
   "S3", "Boot-source DIP switch"
   "S2", "Board on/off control, if needed"
   "X5", "USB mouse or keyboard, if needed"

.. END:table:0:6:3

.. START:list:0:6:5

.. LIST_META: {"type": "enumerated", "head": "", "items": ["Keep X23 disconnected during assembly. Insert the flashed card into X7.", "Connect the USB debug cable from X1 to the host. Connect the HDMI monitor to X20, power on the monitor and select the matching HDMI input.", "Connect an input device at X5 if required. Do not connect power to X22 and X23 simultaneously."]}

#. Keep X23 disconnected during assembly. Insert the flashed card into X7.
#. Connect the USB debug cable from X1 to the host. Connect the HDMI monitor to X20, power on the monitor and select the matching HDMI input.
#. Connect an input device at X5 if required. Do not connect power to X22 and X23 simultaneously.

.. END:list:0:6:5

.. START:section:0:7

Connect the MIPI CSI-2 camera
=============================

.. END:section:0:7

The official Pollux AI Kit uses a compatible VM-016-COL-M camera through CSI1. The rear-side photograph shows both camera connectors and the LVDS0 interface.

.. START:image:0:7:1

.. figure:: _images/selection-70.png
   :width: 60%
   :align: center

   Figure 3. phyBOARD-Pollux rear side showing CSI1 (X11), CSI2 (X12), and LVDS0 (X25/X15).

.. END:image:0:7:1

|

Camera assembly
---------------

.. START:list:0:7:4

.. LIST_META: {"type": "enumerated", "head": "", "items": ["With the board powered off, locate X11 (CSI1) on the rear side.", "Open the ribbon-cable connector latch carefully. Insert the compatible camera ribbon straight into X11, with the blue stiffener facing up as shown in the official AI Kit quickstart for that cable.", "Close the latch. Attach the other end to the camera module using its documented orientation. Fit the lens, if not already fitted, and place the camera facing the user.", "Inspect that both cable ends are fully seated and the camera is securely supported."]}

#. With the board powered off, locate X11 (CSI1) on the rear side.
#. Open the ribbon-cable connector latch carefully. Insert the compatible camera ribbon straight into X11, with the blue stiffener facing up as shown in the official AI Kit quickstart for that cable.
#. Close the latch. Attach the other end to the camera module using its documented orientation. Fit the lens, if not already fitted, and place the camera facing the user.
#. Inspect that both cable ends are fully seated and the camera is securely supported.

.. END:list:0:7:4

.. START:warning:0:7:5

.. warning::

   Do not insert or remove camera cables while powered. Connector and cable orientation can vary with the camera assembly; use the matching quickstart and never force a latch.

.. END:warning:0:7:5

Camera verification after boot
------------------------------

.. START:code:0:7:7

.. code-block:: console

   $ ls /dev/video*

.. END:code:0:7:7

Run this command on the target after booting. Verify the live camera preview in the demo; the correct video device may differ by BSP.

.. START:section:0:8

Select SD boot mode and run the demo
====================================

.. END:section:0:8

Use S3 to select SD boot mode while power is disconnected. The supplied switch image and the PHYTEC AI Kit quickstart show the SD-card setting.

.. START:image:0:8:1

.. figure:: _images/selection-83.png
   :width: 50%
   :align: center

   Figure 4. S3 SD-card boot selection: switch 1 ON; switches 2, 3 and 4 OFF (supplied image).

.. END:image:0:8:1

|

Open the debug terminal
-----------------------

On the host, identify the USB serial device before starting Picocom. Use the confirmed port in place of the example /dev/ttyUSB0.

.. START:code:0:8:5

.. code-block:: console

   $ ls /dev/ttyUSB* /dev/ttyACM*
   $ sudo picocom -b 115200 /dev/ttyUSB0

.. END:code:0:8:5

Use 115200 baud, 8 data bits, no parity, one stop bit and no flow control for the standard debug connection. If Picocom is missing, install it with sudo apt install picocom.

Power on and verify HDMI output
-------------------------------

.. START:list:0:8:8

.. LIST_META: {"type": "enumerated", "head": "", "items": ["Connect the approved 24 V adapter to X23 and apply power. Use S2 if the board requires switching on.", "Observe boot messages in the serial terminal. Log in using the credentials supplied with the image if target access is needed.", "Wait for the desktop and the Face Match UI. If the UI does not open automatically, use the launch instructions provided with this release.", "Check that the preview follows your movements. On a systemd image, the following command helps identify possible demo units. Confirm the exact name with the release notes."]}

#. Connect the approved 24 V adapter to X23 and apply power. Use S2 if the board requires switching on.
#. Observe boot messages in the serial terminal. Log in using the credentials supplied with the image if target access is needed.
#. Wait for the desktop and the Face Match UI. If the UI does not open automatically, use the launch instructions provided with this release.
#. Check that the preview follows your movements. On a systemd image, the following command helps identify possible demo units. Confirm the exact name with the release notes.

.. END:list:0:8:8

.. START:code:0:8:9

.. code-block:: console

   $ systemctl list-unit-files | grep -Ei 'face|match|demo'

.. END:code:0:8:9

Expected result — The category selector and a live preview are available in the demo. If only the earlier celebrity application opens, verify the installed package and its startup path.

.. START:section:0:9

Use the four Face Match categories
==================================

.. END:section:0:9

Open the category menu using the touchscreen or a USB mouse. Use a consenting participant and keep one face in view. The result is a visual similarity suggestion and does not establish identity.

Run a match
-----------

.. START:list:0:9:2

.. LIST_META: {"type": "enumerated", "head": "", "items": ["Select Celebrities and wait for the live preview. Centre the face in even light and keep the camera steady.", "Use the capture control if one appears. For automatic capture, hold still until a result appears.", "Check that the result belongs to the selected category. Return to the category menu and repeat with the other three groups.", "For a consistent comparison, use the same participant and lighting. Confirm that a new capture replaces the previous result."]}

#. Select Celebrities and wait for the live preview. Centre the face in even light and keep the camera steady.
#. Use the capture control if one appears. For automatic capture, hold still until a result appears.
#. Check that the result belongs to the selected category. Return to the category menu and repeat with the other three groups.
#. For a consistent comparison, use the same participant and lighting. Confirm that a new capture replaces the previous result.

.. END:list:0:9:2

.. START:table:0:9:3

.. csv-table:: Table 3. Expected results for each category.
   :header: "Category", "What to verify"
   :align: center
   :class: align-center

   "Celebrities", "The result comes from the celebrity collection."
   "Military Personnel", "After switching, the result uses the military collection."
   "Women Achievers", "The UI loads the women achievers collection and shows a new match."
   "Freedom Fighters", "The result comes from the freedom fighters collection. Return to the menu for another session."

.. END:table:0:9:3

If the result does not change
-----------------------------

Check whether the category label changes and whether the preview is live. If a collection is missing, verify the installed release and its data folders. A repeated match in one category can be normal. A stale camera frame or the wrong collection needs investigation.

.. START:note:0:9:6

.. note::

   Category names follow the December plan. Use the equivalent controls in the installed version. Record the release identifier and any failing category when reporting an issue.

.. END:note:0:9:6

.. START:section:0:10

Set up the LVDS display hardware
================================

.. END:section:0:10

The alternate display path uses the Pollux rear-side LVDS0 connectors X25 and X15, a PEB-AV-10 adapter and the compatible KPEB-AV-010 display kit specified by the project.

.. START:image:0:10:1

.. figure:: _images/selection-110.png
   :width: 60%
   :align: center

   Figure 5. PHYTEC LVDS display and adapter assembly (supplied display kit image; exact part revision must match the hardware).

.. END:image:0:10:1

|

Attach the LVDS display
-----------------------

.. START:list:0:10:4

.. LIST_META: {"type": "enumerated", "head": "", "items": ["Shut the running target down cleanly with systemctl poweroff and disconnect the 24 V input.", "Align the PEB-AV-10 adapter with both rear-side connectors X25 and X15 shown in Figure 3. Install the adapter evenly in the correct orientation, using suitable mechanical support.", "Connect the matching LVDS panel and its backlight/touch connections to the adapter as specified by the display kit. Do not use the front-side LVDS1 connectors X24/X26 for this procedure.", "Keep the debug cable attached and reconnect the power supply. Boot from the same SD card."]}

#. Shut the running target down cleanly with systemctl poweroff and disconnect the 24 V input.
#. Align the PEB-AV-10 adapter with both rear-side connectors X25 and X15 shown in Figure 3. Install the adapter evenly in the correct orientation, using suitable mechanical support.
#. Connect the matching LVDS panel and its backlight/touch connections to the adapter as specified by the display kit. Do not use the front-side LVDS1 connectors X24/X26 for this procedure.
#. Keep the debug cable attached and reconnect the power supply. Boot from the same SD card.

.. END:list:0:10:4

.. START:warning:0:10:5

.. warning::

   Only connect an approved matching panel and adapter; pin assignments, supply voltages and panel revisions differ. Do not hot-plug LVDS or force the connectors.

.. END:warning:0:10:5

.. START:section:0:11

Switch the display from HDMI to LVDS
====================================

.. END:section:0:11

Use this procedure only if the image runs Weston with /etc/xdg/weston/weston.ini. Keep the serial terminal open so you can restore HDMI if the LVDS panel remains blank.

Stop the demo and back up the configuration
-------------------------------------------

Close the UI. In a root shell, stop the confirmed service. Replace the older service name below or skip that command for a manual launch.

.. START:code:0:11:3

.. code-block:: console

   $ systemctl stop demo-celebrity-face-match.service
   $ cd /etc/xdg/weston
   $ cp -i weston.ini weston.ini.hdmi
   $ ls /sys/class/drm/

.. END:code:0:11:3

Check the actual LVDS connector name in the output before editing Weston. Use LVDS-0 or LVDS-1 as reported by the target.

Edit weston.ini
---------------

.. START:code:0:11:6

.. code-block:: console

   $ vi /etc/xdg/weston/weston.ini

.. END:code:0:11:6

Modify the relevant existing [output] sections without deleting unrelated settings. The project-supplied configuration is shown below. In vi, press i to edit, Esc and :wq to save.

.. START:code:0:11:8

.. code-block:: bash

   [output]
   name=HDMI-A-1
   mode=off
   
   [output]
   name=LVDS-0
   mode=current

.. END:code:0:11:8

.. START:important:0:11:9

.. important::

   Use the detected LVDS name, such as LVDS-1. If there is no LVDS output, check the panel overlay before disabling HDMI.

.. END:important:0:11:9

Apply the display configuration
-------------------------------

Keep the working HDMI backup. Reboot to apply the Weston changes and log in again through the serial console.

.. START:code:0:11:12

.. code-block:: console

   $ sync
   $ reboot

.. END:code:0:11:12

If the UI does not start, use the release launcher. The following command applies only to the example service.

.. START:code:0:11:14

.. code-block:: console

   $ systemctl start demo-celebrity-face-match.service

.. END:code:0:11:14

.. START:section:0:12

Verify operation and troubleshoot
=================================

.. END:section:0:12

Confirm the display, camera and demo service independently. The following commands are executed on the target.

.. START:code:0:12:1

.. code-block:: console

   $ ls /dev/video*
   $ systemctl --failed
   $ journalctl -b --no-pager | grep -Ei 'face|camera|weston' | tail -40

.. END:code:0:12:1

.. START:table:0:12:2

.. csv-table:: Table 4. Common setup issues and checks.
   :header: "Observation", "Check / corrective action"
   :align: center
   :class: align-center

   "No boot messages", "Verify X1 serial device, 24 V power, S3 setting and flashed SD card."
   "Linux boots, HDMI blank", "Check monitor input, cable, Weston status and HDMI output mode. Try another compatible monitor."
   "LVDS blank", "Check X25/X15 seating, backlight, panel compatibility, active overlay and actual Weston output name."
   "No camera preview", "Check X11 ribbon, camera type, camera overlay and device nodes. Power off before reseating."
   "Demo does not start", "Check the release notes, launcher and journal. Confirm that the installed folder contains the expected application and data."

.. END:table:0:12:2

Restore the HDMI configuration
------------------------------

If LVDS fails, use the serial console to restore the saved configuration.

.. START:code:0:12:6

.. code-block:: console

   $ cd /etc/xdg/weston
   $ cp weston.ini.hdmi weston.ini
   $ reboot

.. END:code:0:12:6

After reboot, start the demo service if necessary and verify HDMI output.

Setup completion checklist
--------------------------

.. START:list:0:12:9

.. LIST_META: {"type": "bullet", "head": "", "items": ["Correct image written to the SD card; board boots from SD.", "The camera preview responds and all four categories produce a result on HDMI.", "If fitted, the LVDS panel shows the same UI and accepts input.", "Record board revision, image filename, display name and test evidence."]}

- Correct image written to the SD card; board boots from SD.
- The camera preview responds and all four categories produce a result on HDMI.
- If fitted, the LVDS panel shows the same UI and accepts input.
- Record board revision, image filename, display name and test evidence.

.. END:list:0:12:9

.. START:section:0:13

References and further reading
==============================

.. END:section:0:13

Use the AI team’s release notes for package-specific installation and startup. The hardware references below cover the Pollux kit, camera and display.

.. START:list:0:13:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["`PHYTEC phyCORE-i.MX 8M Plus AI Kit Quickstart (L-1016e.A3) <https://download.phytec.de/Products/phyBOARD-Pollux-iMX8M_Plus/Quickstart/phyCORE-i.MX%208M%20Plus%20AI-KIT_L-1016e.A3_web.pdf>`_ — camera ribbon connection, boot switch and HDMI setup.", "`PHYTEC Pollux AI Kit <https://www.phytec.in/en/produkte/development-kits/phyboard-pollux-ki-kit/>`_ — supported platform and camera information.", "`PHYTEC i.MX8MP BSP documentation <https://phytec.github.io/doc-bsp-yocto/bsp/imx8/imx8mp/head.html>`_ — display hardware, device-tree overlays and Weston output configuration. This describes a different BSP release; verify actual target names.", "`PHYTEC Pollux hardware documentation <https://www.phytec.de/cdocuments/?doc=fAC7E>`_ — A/V connector functions and board interface references.", "`GNU dd documentation <https://www.gnu.org/software/coreutils/manual/html_node/dd-invocation.html>`_ — command options and raw disk image writing.", "`GParted manual <https://gparted.org/display-doc.php?name=help-manual>`_ — selecting devices, unmounting, deleting partitions and applying changes.", "Project-provided images: Pollux board front and rear, development kit product image, SD boot switch and LVDS display assembly."]}

- `PHYTEC phyCORE-i.MX 8M Plus AI Kit Quickstart (L-1016e.A3) <https://download.phytec.de/Products/phyBOARD-Pollux-iMX8M_Plus/Quickstart/phyCORE-i.MX%208M%20Plus%20AI-KIT_L-1016e.A3_web.pdf>`_ — camera ribbon connection, boot switch and HDMI setup.
- `PHYTEC Pollux AI Kit <https://www.phytec.in/en/produkte/development-kits/phyboard-pollux-ki-kit/>`_ — supported platform and camera information.
- `PHYTEC i.MX8MP BSP documentation <https://phytec.github.io/doc-bsp-yocto/bsp/imx8/imx8mp/head.html>`_ — display hardware, device-tree overlays and Weston output configuration. This describes a different BSP release; verify actual target names.
- `PHYTEC Pollux hardware documentation <https://www.phytec.de/cdocuments/?doc=fAC7E>`_ — A/V connector functions and board interface references.
- `GNU dd documentation <https://www.gnu.org/software/coreutils/manual/html_node/dd-invocation.html>`_ — command options and raw disk image writing.
- `GParted manual <https://gparted.org/display-doc.php?name=help-manual>`_ — selecting devices, unmounting, deleting partitions and applying changes.
- Project-provided images: Pollux board front and rear, development kit product image, SD boot switch and LVDS display assembly.

.. END:list:0:13:1

Verification status
-------------------

The four-category release archive, launch method and screen labels still need confirmation from the PHYTEC AI team. Hardware operation has not been verified. The photographs show the setup hardware.
