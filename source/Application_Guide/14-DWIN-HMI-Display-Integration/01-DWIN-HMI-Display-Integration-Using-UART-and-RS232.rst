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

Electrical interface and safety
===============================

.. END:section:0:2

Switch every board off while wiring.

Rules: use three separate wires for D0, D1 and ground, and never one wire to both PA0 and PA1. Join every ground. Power the MAX3232 from 3.3 V. The DWIN display is wired to one source at a time: the MAX3232 (W7 to W9) in Wiegand mode, or P4 (W13 to W15) in OSDP mode.

.. START:section:0:3

Wiegand mode display wiring
===========================

.. END:section:0:3

Module 3: STM32 to MAX3232 to DWIN (Wiegand mode). The DWIN port is RS232 and the STM32 pins are 3.3 V, so the module is required.

.. START:image:0:3:1

.. image:: _images/selection-8.png
   :width: 80%
   :align: center

.. END:image:0:3:1

|

Reference illustration • Developer Guide

.. START:section:0:4

OSDP mode display wiring
========================

.. END:section:0:4

Module 5: i.MX6UL P4 to DWIN (OSDP mode). P4 is a true RS232 port, so no MAX3232 is needed.

.. START:image:0:4:1

.. image:: _images/selection-12.png
   :width: 80%
   :align: center

.. END:image:0:4:1

|

Reference illustration • Developer Guide

.. START:section:0:5

Display test
============

.. END:section:0:5

About 3 seconds later the DWIN display shows STM32 READY.

.. START:code:0:5:1

.. code-block:: console

   $ scp ~/gate/gate_system_38bit_direct/imx6ul/imx6ul_cp.py root@<imx6ul-address>:/opt/gate/
   # on the i.MX6UL:
   $ cd /opt/gate
   $ python3 imx6ul_cp.py --demo granted        # the display alone: Harish Kumar appears on the DWIN
   $ python3 imx6ul_cp.py                       # the OSDP process: [OSDP] polling the PD

.. END:code:0:5:1

.. START:section:0:6

Connection reference
====================

.. END:section:0:6

.. START:table:0:6:0

.. csv-table::
   :header: "Wire", "From", "To", "Used in"
   :align: center
   :class: align-center

   "W4", "STM32 PA9 (USART1 TX)", "MAX3232 TTL RX", "Wiegand mode"
   "W5", "STM32 3V3", "MAX3232 VCC", "Wiegand mode"
   "W6", "STM32 GND", "MAX3232 GND (TTL side)", "Wiegand mode"
   "W7", "MAX3232 TX (RS232 side)", "DWIN RX", "Wiegand mode"
   "W8", "DWIN TX", "MAX3232 RX (RS232 side)", "Wiegand mode"
   "W9", "MAX3232 GND (RS232 side)", "DWIN GND", "Wiegand mode"
   "W13", "i.MX6UL P4 pin 1 (UART2 TX)", "DWIN RX", "OSDP mode"
   "W14", "i.MX6UL P4 pin 2 (UART2 RX)", "DWIN TX", "OSDP mode"
   "W15", "i.MX6UL P4 pin 3 (GND)", "DWIN GND", "OSDP mode"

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

   "Confirm display supply and terminal pin order against its specification.", "Actual result / pass or fail"
   "Use only one RS232 source at a time.", "Actual result / pass or fail"
   "Verify an actual display update; a UART SENT message alone is insufficient.", "Actual result / pass or fail"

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

.. END:table:0:8:0

.. START:section:0:9

Reference and validation note
=============================

.. END:section:0:9

Source: Developer Guide — Gate access system: VM017 camera with VPU video, OSDP and 38-bit Wiegand; sections 6, 7, 8.2. Illustrations and reported measurements are taken from that guide. Expected outputs are not new test results. The source archive was not supplied with this document; code-level verification and pending hardware checks must be completed before publication.

PRACTICAL WORKSHOP  /  01
