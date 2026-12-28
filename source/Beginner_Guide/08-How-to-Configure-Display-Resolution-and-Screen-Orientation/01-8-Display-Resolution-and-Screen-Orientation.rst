.. _8-display-resolution-and-screen-orientation:

============================================
8. Display Resolution and Screen Orientation
============================================

.. START:section:0:0

.. END:section:0:0

Customer configuration and validation guide | Example platform: PHYTEC phyBOARD-Pollux with phyCORE-i.MX 8M Plus

.. START:section:0:1

1. Purpose
==========

.. END:section:0:1

This guide provides practical Linux commands to identify display connectors, inspect supported display modes, read the active framebuffer resolution, configure display output and troubleshoot common display issues. It uses the PHYTEC phyBOARD-Pollux / phyCORE-i.MX 8M Plus as an illustrative hardware platform. The commands are not universal across all PHYTEC products or BSP releases.

.. START:section:0:2

2. Platform and display interfaces
==================================

.. END:section:0:2

PHYTEC’s official Pollux product information lists HDMI, LVDS and MIPI DSI display interfaces. Connector availability and routing depend on the board revision, carrier configuration and BSP device tree. Confirm the exact connector in the Pollux Quick Start Guide before connecting a panel or adapter.

.. START:image:0:2:1

.. figure:: _images/selection-6.png
   :width: 80%
   :align: center

   Figure 1. Simplified interface locator for orientation only. This is an explanatory schematic, not a PHYTEC product photograph or connector-layout drawing.

.. END:image:0:2:1

|

.. START:section:0:3

3. Prerequisites
================

.. END:section:0:3

.. START:list:0:3:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Pollux board with a supported PHYTEC Linux Yocto BSP booted successfully.", "Display connected to a supported output (HDMI, LVDS or MIPI DSI) and powered as required.", "Access to a Linux shell through the USB debug serial console, SSH, or a local terminal.", "Administrative access if changing the bootloader environment or system configuration.", "Record the current boot arguments and configuration before applying changes."]}

- Pollux board with a supported PHYTEC Linux Yocto BSP booted successfully.
- Display connected to a supported output (HDMI, LVDS or MIPI DSI) and powered as required.
- Access to a Linux shell through the USB debug serial console, SSH, or a local terminal.
- Administrative access if changing the bootloader environment or system configuration.
- Record the current boot arguments and configuration before applying changes.

.. END:list:0:3:0

Technical note: The output snippets in this guide are examples to help interpret command results. Actual output may differ by BSP, kernel, display EDID, connector, and installed tools.

.. START:section:0:4

4. Identify display connectors and check available modes
========================================================

.. END:section:0:4

4.1 List DRM devices and connectors
-----------------------------------

Run the following on the target Linux system:

.. START:table:0:4:2

.. code-block:: console

   $ ls -1 /sys/class/drm/

.. END:table:0:4:2

Expected output (sample): card0\ncard0-HDMI-A-1\ncard0-LVDS-1\ncard1\nrenderD128\nversion

This sample indicates that HDMI-A-1 and LVDS-1 connector entries exist. The names are examples; your system may expose different connector identifiers. A connector directory may exist even when the display is disconnected.

4.2 Inspect connector status
----------------------------

.. START:table:0:4:6

.. code-block:: console

   $ cat /sys/class/drm/card0-HDMI-A-1/status

.. END:table:0:4:6

Expected output (sample): connected

Common values are connected or disconnected. If the file or connector path does not exist, inspect the connector names returned by the previous command and use the correct path.

4.3 Read display modes advertised by the monitor
------------------------------------------------

.. START:table:0:4:10

.. code-block:: console

   $ cat /sys/class/drm/card0-HDMI-A-1/modes

.. END:table:0:4:10

Expected output (sample): 1920x1080\n1280x720\n1024x768\n800x600\n640x480

Each line represents a mode advertised by the connected display through the display interface. This list is not a promise that every mode will work with every cable, adapter, panel or BSP. Select a mode supported by the entire display signal chain.

4.4 Use modetest when installed
-------------------------------

.. START:table:0:4:14

.. code-block:: console

   $ modetest -c

.. END:table:0:4:14

Expected output (sample): DRM connector information and mode listings are printed. Review the connector name, connection status and listed modes.

The modetest utility is provided by DRM test tools and may not be installed in a production image. If the command is not found, use the sysfs modes/status files or install the utility in a development image as permitted by the BSP.

Technical note: Do not use card0-HDMI-A-1 literally unless it appears on your target. Replace it with the actual connector directory discovered on the board.

.. START:section:0:5

5. Read current display and framebuffer settings
================================================

.. END:section:0:5

5.1 Query framebuffer geometry
------------------------------

On BSPs that expose a Linux framebuffer device, run:

.. START:table:0:5:2

.. code-block:: console

   $ fbset

.. END:table:0:5:2

Expected output (sample): mode "800x600-0"\ngeometry 800 600 800 600 32\ntimings 0 0 0 0 0 0 0\naccel true\nrgba 8/16,8/8,8/0,0/0\nendmode

The geometry fields are visible width, visible height, virtual width, virtual height and bits per pixel. In this sample, the framebuffer is 800 × 600 pixels and uses 32 bits per pixel. Your BSP may use DRM/KMS without a conventional fb device; in that case fbset may be unavailable or not reflect the display pipeline.

5.2 Read bits per pixel
-----------------------

.. START:table:0:5:6

.. code-block:: console

   $ cat /sys/class/graphics/fb0/bits_per_pixel

.. END:table:0:5:6

Expected output (sample): 32

This file reports the configured framebuffer pixel depth. The value is a property of the framebuffer, not necessarily the HDMI color format negotiated with the monitor.

5.3 Confirm the current DRM connector state
-------------------------------------------

.. START:table:0:5:10

.. code-block:: console

   $ cat /sys/class/drm/card0-HDMI-A-1/status
   $ cat /sys/class/drm/card0-HDMI-A-1/modes

.. END:table:0:5:10

Expected output (sample): connected\n1920x1080\n1280x720\n1024x768

Compare the connector’s available modes with the requested resolution and the framebuffer state. These two interfaces report related but not identical aspects of the display configuration.

.. START:section:0:6

6. Configure resolution through boot arguments
==============================================

.. END:section:0:6

PHYTEC BSP guides document display configuration through Linux kernel video arguments on applicable systems. The following is an example of the video argument format; use the bootloader command syntax documented for your specific PHYTEC board and BSP.

6.1 Example mode argument
-------------------------

.. START:table:0:6:2

.. code-block:: bash

   video=HDMI-A-1:1024x768-32

.. END:table:0:6:2

This argument requests a 1024 × 768 mode on HDMI-A-1 with a 32-bit framebuffer format. The connector name, resolution and color depth must be supported by the platform and display.

6.2 Example PHYTEC nv environment command
-----------------------------------------

.. START:table:0:6:5

.. code-block:: bash

   nv linux.bootargs.video="video=HDMI-A-1:1024x768-32"
   saveenv

.. END:table:0:6:5

This command style applies only to BSP/bootloader environments that provide the PHYTEC nv interface. After saving the setting, reboot and verify the mode using the commands in Sections 4 and 5.

Technical note: Do not overwrite the complete kernel bootargs unless instructed by the board manual. Preserve the existing root filesystem, console, device-tree and other required arguments.

.. START:section:0:7

7. Configure or disable display output
======================================

.. END:section:0:7

7.1 Configure an output mode in Weston
--------------------------------------

For PHYTEC Yocto systems using Weston/Wayland, the output mode may be configured in the Weston configuration file. The PHYTEC phyCORE-i.MX 8X HDMI guide provides an example using /etc/xdg/weston/weston.ini; check the Pollux BSP release notes and filesystem layout before using the same path.

.. START:table:0:7:2

.. code-block:: console

   $ vi /etc/xdg/weston/weston.ini

.. END:table:0:7:2

Example configuration:

.. START:table:0:7:4

.. code-block:: bash

   [output]
   name=HDMI-A-1
   mode=1024x768@60

.. END:table:0:7:4

This selects the named output and requests a 1024 × 768 mode at 60 Hz. The output name and supported mode must match the running compositor and display. Save the file and restart Weston or reboot according to the BSP guide.

7.2 Disable an unused connector using a video argument
------------------------------------------------------

On systems supporting the Linux DRM video argument syntax, a connector can be disabled with the “d” mode. Example:

.. START:table:0:7:8

.. code-block:: bash

   video=LVDS-1:d

.. END:table:0:7:8

For PHYTEC boot environments using the nv command interface, the documented style may be:

.. START:table:0:7:10

.. code-block:: bash

   nv linux.bootargs.video="video=LVDS-1:d"
   saveenv

.. END:table:0:7:10

Reboot to apply the boot-time configuration. Verify the connector name and confirm that disabling it will not remove the only active console or required product display.

7.3 X11 screen rotation (only when using X11)
---------------------------------------------

If the target runs X11 with RandR support, query outputs and modes:

.. START:table:0:7:14

.. code-block:: console

   $ xrandr

.. END:table:0:7:14

Expected output (sample): A list of output names, current mode and supported modes; for example HDMI-1.

Apply one of the following commands, replacing HDMI-1 with the output name reported by xrandr:

.. START:table:0:7:17

.. code-block:: console

   $ xrandr --output HDMI-1 --rotate normal
   $ xrandr --output HDMI-1 --rotate left
   $ xrandr --output HDMI-1 --rotate right
   $ xrandr --output HDMI-1 --rotate inverted

.. END:table:0:7:17

Normal restores default orientation; left and right rotate 90 degrees; inverted rotates 180 degrees. This method is not applicable to Weston/Wayland or direct DRM/KMS systems.

Technical note: PHYTEC board support and display rotation are BSP/framework-dependent. Do not treat xrandr as a universal PHYTEC rotation command. If a touchscreen is attached, check touch-coordinate mapping and calibration after rotation.

.. START:section:0:8

8. Troubleshooting and verification
===================================

.. END:section:0:8

.. START:table:0:8:0

.. csv-table::
   :header: "Issue", "Checks and recommended action"
   :align: center
   :class: align-center

   "Connector not listed", "Confirm BSP device tree and driver support, board revision and correct physical interface. Inspect /sys/class/drm/."
   "Status is disconnected", "Check cable, monitor power, adapter and input selection. Re-run the connector status command."
   "Resolution is not listed", "Check monitor EDID, cable/adapter limits, display panel specification and BSP mode support."
   "Mode request ignored", "Verify exact connector name, bootloader syntax, saved environment and Weston configuration. Reboot if the setting is boot-time."
   "No display after changing boot args", "Restore known-good boot arguments through the documented bootloader recovery process; avoid removing console/rootfs arguments."
   "Incorrect colors or image format", "Check framebuffer pixel depth, display interface settings and driver-supported formats."
   "Rotation command unavailable", "Identify the graphics stack first: X11/RandR, Weston/Wayland or direct DRM/KMS. Follow the BSP-specific method."
   "Touch position is wrong", "Review touchscreen calibration, input mapping and orientation settings; validate touch in all screen corners."
   "fbset unavailable", "The BSP may use DRM/KMS without fbdev. Use DRM connector status/modes and compositor tools instead."

.. END:table:0:8:0

.. START:section:0:9

9. Recommended customer verification checklist
==============================================

.. END:section:0:9

.. START:list:0:9:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Record board model, carrier revision, BSP release and kernel version.", "Capture connector list, connector status and supported modes before changing configuration.", "Confirm the selected resolution and refresh rate are supported by the display and adapters.", "Apply the configuration using the correct BSP method and reboot/restart as required.", "Re-run status/mode checks and confirm visual output, image quality and touch alignment.", "Keep the original configuration available for recovery."]}

- Record board model, carrier revision, BSP release and kernel version.
- Capture connector list, connector status and supported modes before changing configuration.
- Confirm the selected resolution and refresh rate are supported by the display and adapters.
- Apply the configuration using the correct BSP method and reboot/restart as required.
- Re-run status/mode checks and confirm visual output, image quality and touch alignment.
- Keep the original configuration available for recovery.

.. END:list:0:9:0

.. START:section:0:10

10. PHYTEC official references
==============================

.. END:section:0:10

Board/platform overview and display interfaces:

phyBOARD-Pollux product page — `https://www.phytec.in/en/produkte/single-board-computer/phyboard-pollux/ <https://www.phytec.in/en/produkte/single-board-computer/phyboard-pollux/>`__

Pollux Rapid Development Kit — `https://www.phytec.in/en/produkte/development-kits/phyboard-pollux-kit/ <https://www.phytec.in/en/produkte/development-kits/phyboard-pollux-kit/>`__

PHYTEC phyCORE-i.MX 8X HDMI guide (Weston mode example) — `https://docs.phytec.com/projects/yocto-phycore-imx8x/en/latest/interfaceguides/hdmi.html <https://docs.phytec.com/projects/yocto-phycore-imx8x/en/latest/interfaceguides/hdmi.html>`__
