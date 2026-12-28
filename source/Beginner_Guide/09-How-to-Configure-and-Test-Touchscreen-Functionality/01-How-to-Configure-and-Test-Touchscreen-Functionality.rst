.. _how-to-configure-and-test-touchscreen-functionality:

===================================================
How to Configure and Test Touchscreen Functionality
===================================================

.. START:section:0:0

.. END:section:0:0

Customer Engineering Guide | PHYTEC Embedded Linux | Example platform: phyBOARD-Pollux (i.MX 8M Plus)

.. START:section:0:1

1. Purpose and Scope
====================

.. END:section:0:1

This guide explains how to identify a touchscreen on a PHYTEC Linux target, confirm that the kernel detects it, validate raw touch events, check coordinate mapping, and perform calibration where supported. The procedures are intended for engineering validation and customer troubleshooting.

Touch support depends on the display module, touch controller, device-tree configuration, kernel driver, input stack, and graphical framework. Commands and sample outputs below are examples: device names, event numbers, calibration tools, and configuration paths may differ between BSP releases.

.. START:section:0:2

2. Example Hardware and Connection Overview
===========================================

.. END:section:0:2

The phyBOARD-Pollux supports display interfaces including LVDS, MIPI-DSI, and HDMI. PHYTEC's Pollux Display Kit application note describes an LVDS display connection and a separate USB touch connection for its referenced display kit. Always verify the exact kit revision and wiring against the official kit instructions before connecting cables.

.. START:table:0:2:1

PHYTEC SBC (Pollux example) → Display panel (LVDS / DSI / HDMI) → Touch controller (USB / I²C)

.. END:table:0:2:1

.. START:important:0:2:2

.. important::

   HDMI or LVDS carries display video; touch input usually arrives separately through USB or a touch-controller bus such as I²C. A visible image alone does not prove that touch input is connected or configured.

.. END:important:0:2:2

.. START:section:0:3

3. Prerequisites and Safety
===========================

.. END:section:0:3

.. START:list:0:3:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Boot the target using the intended PHYTEC BSP image and access a Linux shell through the serial console, SSH, or terminal.", "Connect the display and touch cable according to the kit manual; avoid force on fine-pitch display connectors.", "Confirm stable power and a working graphical session if using GUI-based tests.", "Use root privileges only where required. Do not modify device-tree, udev, or calibration files until the baseline test is recorded."]}

- Boot the target using the intended PHYTEC BSP image and access a Linux shell through the serial console, SSH, or terminal.
- Connect the display and touch cable according to the kit manual; avoid force on fine-pitch display connectors.
- Confirm stable power and a working graphical session if using GUI-based tests.
- Use root privileges only where required. Do not modify device-tree, udev, or calibration files until the baseline test is recorded.

.. END:list:0:3:0

.. START:section:0:4

4. Identify the Touchscreen Device
==================================

.. END:section:0:4

Linux exposes touchscreen controllers through the input subsystem. Identify the device by its name, bus, capabilities, and event node rather than assuming that a fixed /dev/input/event number is always used.

4.1 List input devices
----------------------

.. START:code:0:4:2

.. code-block:: console

   Target$ cat /proc/bus/input/devices

.. END:code:0:4:2

Expected / illustrative: Look for a block whose Name resembles the panel/controller model (for example, an EDT FT5x06-family capacitive controller or a USB HID touchscreen). The block includes a Handler line such as `eventN` and may include `ABS` capabilities.

4.2 Enumerate event nodes
-------------------------

.. START:code:0:4:5

.. code-block:: console

   Target$ ls -l /dev/input/

.. END:code:0:4:5

.. START:code:0:4:6

.. code-block:: console

   Target$ ls -l /dev/input/by-id/ /dev/input/by-path/ 2>/dev/null

.. END:code:0:4:6

Expected / illustrative: One or more `eventN` character devices should be present. Stable symlinks under by-id/by-path may be available; use them when possible. The exact event index can change after reboot or when other input devices are connected.

4.3 Inspect the device using evtest
-----------------------------------

.. START:code:0:4:9

.. code-block:: console

   Target$ evtest

.. END:code:0:4:9

Select the touchscreen event device from the interactive list. If evtest is not installed in the image, install/include the evtest package in the development image or use the BSP's available input-debugging tools.

Expected / illustrative: The selected device should report touchscreen-related capabilities, typically EV_ABS, ABS_X/ABS_Y or ABS_MT_POSITION_X/ABS_MT_POSITION_Y, and touch/contact events such as BTN_TOUCH or ABS_MT_TRACKING_ID. Exact event sets depend on the controller and driver.

4.4 Device not listed?
----------------------

.. START:list:0:4:13

.. LIST_META: {"type": "bullet", "head": "", "items": ["For a USB touch device: check cable/USB port and run `dmesg | tail -n 80` after reconnecting.", "For an I²C touch controller: verify board wiring, interrupt/reset GPIOs, pinmux, I²C address, and enabled device-tree node.", "Check kernel driver and device-tree support for the exact touch controller; display panel configuration alone may not enable the touch controller.", "Compare detected hardware with the PHYTEC kit's component and connector documentation."]}

- For a USB touch device: check cable/USB port and run `dmesg | tail -n 80` after reconnecting.
- For an I²C touch controller: verify board wiring, interrupt/reset GPIOs, pinmux, I²C address, and enabled device-tree node.
- Check kernel driver and device-tree support for the exact touch controller; display panel configuration alone may not enable the touch controller.
- Compare detected hardware with the PHYTEC kit's component and connector documentation.

.. END:list:0:4:13

.. START:section:0:5

5. Test Touch Input and Raw Coordinates
=======================================

.. END:section:0:5

The first test should validate the input path before changing calibration. Use evtest to confirm that touching the panel produces events and that raw values change consistently.

5.1 Capture touch events
------------------------

.. START:code:0:5:2

.. code-block:: console

   Target$ evtest /dev/input/eventN

.. END:code:0:5:2

Replace `eventN` with the event node identified in Section 4. Touch and release several locations: center, corners, and edges. Do not copy a sample event number into a script; select the actual device.

Expected / illustrative: A working device produces event records such as `EV_ABS`, `ABS_X` / `ABS_Y` or multitouch position events, followed by a synchronization marker. Values should change when the finger/stylus moves. These are illustrative event names, not a guaranteed transcript.

5.2 Validate coordinate range
-----------------------------

.. START:code:0:5:6

.. code-block:: console

   Target$ cat /sys/class/input/eventN/device/name

.. END:code:0:5:6

.. START:code:0:5:7

.. code-block:: console

   Target$ cat /sys/class/input/eventN/device/capabilities/abs 2>/dev/null

.. END:code:0:5:7

For detailed axis limits, use evtest's reported Abs Info section. Record the minimum and maximum for X and Y, and compare them with the configured panel resolution. Raw sensor coordinates may not equal display pixels.

5.3 Functional test matrix
--------------------------

.. START:table:0:5:10

.. csv-table::
   :header: "Test position/action", "Expected behavior", "Record / pass criteria"
   :align: center
   :class: align-center

   "Single tap: center", "One press/contact followed by release", "No missed or stuck contact"
   "Tap: four corners", "Each touch registers near the intended corner", "No opposite-side or large offset"
   "Drag horizontally/vertically", "Coordinates change smoothly along the gesture", "No jumps, dead zones, or axis swap"
   "Edge and bezel test", "Active area responds up to panel boundary", "No systematic edge clipping"
   "Two-finger test (if supported)", "Separate contact IDs / multitouch events", "Only claim pass if controller and app support multitouch"

.. END:table:0:5:10

If raw events are correct but the GUI cursor or application touch target is misplaced, investigate coordinate transformation/calibration in the input or compositor layer rather than the physical connection first.

.. START:section:0:6

6. Coordinate Mapping and Calibration
=====================================

.. END:section:0:6

Coordinate mapping converts controller coordinates to the display's pixel coordinate space. Common issues include X/Y swap, horizontal or vertical inversion, rotation mismatch, scaling, and offsets. Calibration is required when the raw input is valid but the displayed pointer/touch location is inaccurate.

6.1 Check display orientation and input ranges
----------------------------------------------

.. START:code:0:6:2

.. code-block:: console

   Target$ evtest /dev/input/eventN

.. END:code:0:6:2

.. START:code:0:6:3

.. code-block:: console

   Target$ cat /sys/class/graphics/fb0/virtual_size 2>/dev/null

.. END:code:0:6:3

.. START:code:0:6:4

.. code-block:: console

   Target$ cat /sys/class/graphics/fb0/modes 2>/dev/null

.. END:code:0:6:4

Framebuffer files may not exist on DRM/KMS-based systems. In Weston/Wayland systems, use the BSP's compositor configuration and diagnostic tools. Confirm whether the panel is landscape or portrait and whether the input controller reports the same orientation.

6.2 PHYTEC resistive touchscreen calibration (tslib)
----------------------------------------------------

For BSP images that use tslib and a supported resistive touchscreen, PHYTEC documentation describes the calibration and test utilities below. These commands are not universal for capacitive USB/I²C touchscreens.

.. START:code:0:6:8

.. code-block:: console

   Target$ ts_calibrate

.. END:code:0:6:8

Expected / illustrative: A calibration interface displays target points/crosshairs. Touch each target as accurately as possible. The utility calculates a mapping matrix and saves calibration data, commonly to the tslib calibration file such as `/etc/pointercal` or the path configured by TSLIB_CALIBFILE.

.. START:code:0:6:10

.. code-block:: console

   Target$ ts_test

.. END:code:0:6:10

Expected / illustrative: A test screen or drawing area appears; touch and drag to verify that the reported/drawn location follows the contact accurately. Tool availability and behavior depend on BSP packages.

6.3 PHYTEC Weston / libinput calibration
----------------------------------------

For capacitive touchscreens integrated with Weston/libinput, calibration may be configured through the compositor's device settings or udev environment. PHYTEC documents a BSP-provided script for certain resistive touchscreen configurations:

.. START:code:0:6:14

.. code-block:: console

   Target$ calibrate-res-touchscreen.sh

.. END:code:0:6:14

Expected / illustrative: The script may launch a calibration crosshair tool, calculate a matrix, and update a udev rule containing `LIBINPUT_CALIBRATION_MATRIX`. This script is BSP-specific; verify that it exists and applies to the actual display/input driver before running.

Do not apply tslib calibration and libinput calibration simultaneously unless the BSP explicitly requires both. Double calibration can create new coordinate errors.

.. START:section:0:7

7. Orientation, Persistence, and Troubleshooting
================================================

.. END:section:0:7

7.1 Rotation and mapping
------------------------

When the display is rotated, the touch coordinates must be transformed to the same orientation. The supported method depends on the input stack and BSP version: compositor output rotation, libinput/udev calibration matrix, device-tree/controller configuration, or application-level mapping. Avoid hardcoding a generic matrix without validating the exact rotation and axis ranges.

After changing configuration, restart the relevant input/compositor service or reboot as instructed by the BSP, then repeat corner, edge, and drag tests. Confirm the change survives reboot if persistence is required.

7.2 Troubleshooting table
-------------------------

.. START:table:0:7:4

.. csv-table::
   :header: "Symptom", "Likely cause", "Recommended check"
   :align: center
   :class: align-center

   "No input device", "Cable, USB/I²C, driver, DT, power", "Check wiring, `dmesg`, input list, driver/DT status"
   "Device detected, no events", "Wrong event node, blocked input, controller fault", "Select device in `evtest`; verify raw contact events"
   "Touch offset consistently", "Calibration or scaling mismatch", "Check raw axis limits and calibration matrix"
   "X/Y reversed or inverted", "Orientation transform mismatch", "Check panel rotation and input mapping"
   "Edge taps not registered", "Active area/range clipping or panel configuration", "Test raw values at edges; verify panel/controller config"
   "Works in test tool, not GUI", "Compositor/app input integration", "Check Weston/libinput/Qt configuration and app support"
   "Calibration resets after reboot", "Config not persistent or BSP overwrites it", "Check calibration file, udev rule, image customization"

.. END:table:0:7:4

8. Verification Checklist
-------------------------

.. START:list:0:7:6

.. LIST_META: {"type": "bullet", "head": "", "items": ["Touch controller appears in `/proc/bus/input/devices` and has a valid event node.", "evtest reports touch/contact events for taps and drags.", "X/Y minimum and maximum ranges are recorded and stable.", "Center, corners, edges, and drag tests pass in the target GUI.", "Orientation and coordinate mapping match the display.", "Calibration is saved using the BSP-supported mechanism and persists after restart.", "Test record includes board revision, display/touch part number, BSP release, kernel version, event node, and result."]}

- Touch controller appears in `/proc/bus/input/devices` and has a valid event node.
- evtest reports touch/contact events for taps and drags.
- X/Y minimum and maximum ranges are recorded and stable.
- Center, corners, edges, and drag tests pass in the target GUI.
- Orientation and coordinate mapping match the display.
- Calibration is saved using the BSP-supported mechanism and persists after restart.
- Test record includes board revision, display/touch part number, BSP release, kernel version, event node, and result.

.. END:list:0:7:6

9. PHYTEC Reference Documentation
---------------------------------

.. START:list:0:7:8

.. LIST_META: {"type": "bullet", "head": "", "items": ["phyBOARD-Pollux product overview: https://www.phytec.in/en/produkte/single-board-computer/phyboard-pollux/", "PHYTEC Pollux Display Kit Application Note (LAN-099e): https://www.phytec.de/cdocuments/?doc=hgC0Dw", "PHYTEC touchscreen calibration and input testing notes: https://www.phytec.de/cdocuments/?doc=f4BvOQ and https://www.phytec.de/cdocuments/?doc=owDfKw", "PHYTEC framebuffer/display and tslib test notes: https://www.phytec.de/cdocuments/?doc=Y48GR", "tslib upstream calibration and test reference: https://github.com/libts/tslib/blob/master/README.md"]}

- phyBOARD-Pollux product overview: https://www.phytec.in/en/produkte/single-board-computer/phyboard-pollux/
- PHYTEC Pollux Display Kit Application Note (LAN-099e): https://www.phytec.de/cdocuments/?doc=hgC0Dw
- PHYTEC touchscreen calibration and input testing notes: https://www.phytec.de/cdocuments/?doc=f4BvOQ and https://www.phytec.de/cdocuments/?doc=owDfKw
- PHYTEC framebuffer/display and tslib test notes: https://www.phytec.de/cdocuments/?doc=Y48GR
- tslib upstream calibration and test reference: https://github.com/libts/tslib/blob/master/README.md

.. END:list:0:7:8

.. START:note:0:7:9

.. note::

   This guide is a general customer procedure based on PHYTEC documentation and Linux input tools. Exact commands and calibration workflow must be confirmed for the selected PHYTEC board, display kit, and BSP release.

.. END:note:0:7:9
