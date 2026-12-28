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

Firmware context
================

.. END:section:0:2

The SDK download is about 1.1 GB. apply_to_sdk.sh copies the Wiegand sources into PHYTEC's rpmsg_lite_str_echo_rtos example, adds the missing FreeRTOS flag and the GPIO driver to its CMake files, and builds. If the SDK is not in ~/imx8mmini_mcu, give the path of that example as the first argument. The result is rpmsg_lite_str_echo_rtos_imxcm4.elf in the example's armgcc/release folder.

.. START:section:0:3

Connect the Wiegand link
========================

.. END:section:0:3

Switch every board off while wiring.

Module 2: Wiegand, phyBOARD X8 to the STM32. Check: minicom shows READY,wiegand and both lines at 1 while idle.

.. START:image:0:3:2

.. image:: _images/selection-8.png
   :width: 80%
   :align: center

.. END:image:0:3:2

|

Reference illustration • Developer Guide

Rules: use three separate wires for D0, D1 and ground, and never one wire to both PA0 and PA1. Join every ground. Power the MAX3232 from 3.3 V. The DWIN display is wired to one source at a time: the MAX3232 (W7 to W9) in Wiegand mode, or P4 (W13 to W15) in OSDP mode.

.. START:section:0:4

Verify transmitter readiness
============================

.. END:section:0:4

.. START:code:0:4:0

.. code-block:: console

   $ install -m 755 /root/start_m4.sh /usr/local/bin/start_m4.sh
   $ install -m 644 /root/m4-wiegand.service /etc/systemd/system/
   $ systemctl daemon-reload && systemctl enable --now m4-wiegand.service
   $ cp /root/gate.conf /etc/mosquitto/conf.d/gate.conf && systemctl restart mosquitto
   $ chmod +x /opt/gate/mediamtx/mediamtx
   $ cd /opt/gate
   $ python3 wiegand_send.py --ping            # <-- PONG
   $ python3 pin_doctor.py                      # ends with: the M4 drives D0 and D1 correctly

.. END:code:0:4:0

.. START:section:0:5

Transmit a test card
====================

.. END:section:0:5

.. START:code:0:5:0

.. code-block:: console

   $ cd /opt/gate
   $ python3 wiegand_send.py --card 1 19

.. END:code:0:5:0

Expected receiver output: CARD,38,1,19 followed by a valid parity report and the access decision for the test record.

.. START:section:0:6

Connection reference
====================

.. END:section:0:6

.. START:table:0:6:0

.. csv-table::
   :header: "Wire", "From", "To", "Used in"
   :align: center
   :class: align-center

   "W1", "phyBOARD X8 pin 25 (D0)", "STM32 PA0", "Wiegand mode"
   "W2", "phyBOARD X8 pin 27 (D1)", "STM32 PA1", "Wiegand mode"
   "W3", "phyBOARD X8 pin 24 (GND)", "STM32 GND", "Wiegand mode"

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

   "Run python3 wiegand_send.py --ping.", "Actual result / pass or fail"
   "Run python3 pin_doctor.py.", "Actual result / pass or fail"
   "Run python3 wiegand_send.py --card 1 19; expect a 38-bit card with valid parity at the receiver.", "Actual result / pass or fail"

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

   "pin_doctor.py shows pad control 0x116 and level 0", "Old firmware without the pull-up", "Rebuild, then start_m4.sh --restart"
   "minicom floods with ERR,0,noise", "One wire on both PA0 and PA1, or no ground", "Three separate wires and GND"

.. END:table:0:8:0

.. START:section:0:9

Reference and validation note
=============================

.. END:section:0:9

Source: Developer Guide — Gate access system: VM017 camera with VPU video, OSDP and 38-bit Wiegand; sections 4.5, 7, 8, 10. Illustrations and reported measurements are taken from that guide. Expected outputs are not new test results. The source archive was not supplied with this document; code-level verification and pending hardware checks must be completed before publication.

PRACTICAL WORKSHOP  /  01
