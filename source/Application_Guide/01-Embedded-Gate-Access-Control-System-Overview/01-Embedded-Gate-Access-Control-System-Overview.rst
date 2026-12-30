.. START:section:0:1

System architecture
===================

.. END:section:0:1

A VM017 camera on a phyBOARD-Polis streams live video over one Ethernet cable to a laptop. An employee is sent from the laptop's web console and travels one of two ways. The access decision appears on a DWIN display and on the LVDS screen.

OSDP process: the console sends the employee over MQTT to the board. The board's OSDP peripheral device (PD) sends it over RS485 to the i.MX6UL, the OSDP controller (CP), which decides and writes the DWIN display.

Wiegand process: the board's Cortex-M4 sends a 38-bit Wiegand card on two wires (D0, D1) to an STM32, which looks the employee up in its own register, decides, and writes the DWIN display through a MAX3232 module.

Video (always): the board encodes H.264 with the VPU and serves RTSP from its own MediaMTX. The laptop only connects.

.. START:image:0:1:4

.. image:: _images/selection-5.png
   :width: 60%
   :align: center

.. END:image:0:1:4

|

Reference illustration • Developer Guide

.. START:section:0:2

Signal flow
===========

.. END:section:0:2

.. START:image:0:2:0

.. image:: _images/selection-8.png
   :width: 60%
   :align: center

.. END:image:0:2:0

|

Reference illustration • Developer Guide

.. START:section:0:3

Physical integration
====================

.. END:section:0:3

Switch every board off while wiring.

.. START:image:0:3:1

.. image:: _images/selection-12.png
   :width: 60%
   :align: center

.. END:image:0:3:1

|

Reference illustration • Developer Guide

Rules: use three separate wires for D0, D1 and ground, and never one wire to both PA0 and PA1. Join every ground. Power the MAX3232 from 3.3 V. The DWIN display is wired to one source at a time: the MAX3232 (W7 to W9) in Wiegand mode, or P4 (W13 to W15) in OSDP mode.

.. START:section:0:4

Validation boundaries
=====================

.. END:section:0:4

.. START:section:0:5

System roles and network endpoints
==================================

.. END:section:0:5

.. START:table:0:5:0

.. csv-table::
   :header: "Machine", "Role", "Address and ports"
   :align: center
   :class: align-center

   "Laptop (Ubuntu)", "Server: web console, MQTT client, video viewer. Also the build PC", "192.168.10.1 on the direct cable. Console on port 5000"
   "phyBOARD-Polis (i.MX8M Mini)", "Camera, VPU H.264, MediaMTX, MQTT broker, OSDP PD, Wiegand through the Cortex-M4, LVDS display", "192.168.10.2. RTSP 8554, web player 8889, MQTT 1883"
   "i.MX6UL Rugged Board", "OSDP CP, and the DWIN driver in OSDP mode", "RS485 to the board. The link needs no network"
   "STM32 NUCLEO-F446RE", "Wiegand receiver, decision, and the DWIN driver in Wiegand mode", "USB to the laptop (console)"
   "DWIN DMG10600C101_15WTR", "Shows the access result", "RS232"

.. END:table:0:5:0

.. START:section:0:6

Validation status
=================

.. END:section:0:6

.. START:table:0:6:0

.. csv-table::
   :header: "Area", "Status"
   :align: center
   :class: align-center

   "VM017 and VPU video", "Measured on the board: 22.4 fps, 31 to 32 ms, hardware encoding confirmed"
   "Debian 13 on the board", "Boots to the LVDS desktop (your photo)"
   "STM32 decoder", "Your photo shows a 38-bit card with parity OK and the decision printed"
   "38-bit encoder and decoder, server, board program, whole chain", "Tested on a PC with simulated hardware (23, 17, 16 and 7 checks, see the package README)"
   "The programs of this package on the boards, the ARM64 MediaMTX on the board, the browser picture from the board's web player", "Not yet confirmed on the hardware: use the acceptance test"
   "The systemd units", "Untested"

.. END:table:0:6:0

.. START:section:0:7

Verification and expected results
=================================

.. END:section:0:7

.. START:table:0:7:0

.. csv-table::
   :header: "Check", "Result to record"
   :align: center
   :class: align-center

   "Trace the video path from camera to laptop.", "Actual result / pass or fail"
   "Identify which controller makes the access decision in each mode.", "Actual result / pass or fail"
   "Confirm that the DWIN is connected to only one controller.", "Actual result / pass or fail"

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

   "The DWIN is blank in Wiegand mode although minicom shows DWIN,SENT", "SENT only means the STM32's UART accepted the bytes", "Check 3.3 V on the MAX3232, PA9 to its TTL input, its output to the DWIN RX, and the common ground. With the RX wire, key P tells"
   "The board counts RS485 bytes but polls=0", "A and B swapped, or no common ground", "Swap A and B at one end only"

.. END:table:0:8:0

.. START:section:0:9

Reference and validation note
=============================

.. END:section:0:9

Source: Developer Guide — Gate access system: VM017 camera with VPU video, OSDP and 38-bit Wiegand; sections 1, 7, 12. Illustrations and reported measurements are taken from that guide. Expected outputs are not new test results. The source archive was not supplied with this document; code-level verification and pending hardware checks must be completed before publication.

PRACTICAL WORKSHOP  /  01
