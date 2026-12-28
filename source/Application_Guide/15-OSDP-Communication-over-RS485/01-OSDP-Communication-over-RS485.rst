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

Prepare the controller
======================

.. END:section:0:2

The Rugged Board is the OSDP controller. It needs Python 3, pyserial and two serial ports.

Boot it with the Linux image supplied with the board.

Check the ports with ls /dev/ttymxc*. ttymxc1 is the RS232 header P4 (the DWIN display). ttymxc5 is the RS485 port P9 (UART6).

Install pyserial: pip install pyserial.

Create the folder: mkdir -p /opt/gate.

Stop any older imx6ul_cp_dwin.py: both programs use /dev/ttymxc1.

The OSDP link itself needs no network. To copy the file, use scp over any network the board has, or a USB stick. The copy command is in section 8.

.. START:section:0:3

Connect RS485
=============

.. END:section:0:3

Switch every board off while wiring.

Module 4: OSDP, X9 to P9 (RS485). First set the multi-port switch S1 on the phyBOARD so that UART1 goes to RS485 (Hardware Manual, page 78). Without it the board reads 0 bytes.

.. START:image:0:3:2

.. image:: _images/selection-14.png
   :width: 80%
   :align: center

.. END:image:0:3:2

|

Reference illustration • Developer Guide

.. START:section:0:4

Start the peripheral and controller
===================================

.. END:section:0:4

Run the board program in a terminal on the board's desktop. Use the optimized options:

.. START:code:0:4:1

.. code-block:: console

   $ cd /opt/gate
   $ python3 vpu_process.py --saturation 1.0 --fps 22

.. END:code:0:4:1

Over SSH, add --display :0. You should see [mqtt] connected, [m4] OK, PD listening on /dev/ttymxc0, and the camera pipeline line. The live preview appears about 20 seconds after the start, because the camera needs that long for its first frame.

.. START:code:0:4:3

.. code-block:: console

   $ scp ~/gate/gate_system_38bit_direct/imx6ul/imx6ul_cp.py root@<imx6ul-address>:/opt/gate/
   # on the i.MX6UL:
   $ cd /opt/gate
   $ python3 imx6ul_cp.py --demo granted        # the display alone: Harish Kumar appears on the DWIN
   $ python3 imx6ul_cp.py                       # the OSDP process: [OSDP] polling the PD

.. END:code:0:4:3

.. START:section:0:5

Start the host console
======================

.. END:section:0:5

.. START:code:0:5:0

.. code-block:: console

   $ cd ~/gate/gate_system_38bit_direct/server
   $ source ~/venv-gate/bin/activate
   $ python3 gate_server.py --broker-host 192.168.10.2

.. END:code:0:5:0

Open http://localhost:5000. The first lines are [employees] 20 employees: 14 authorized, 6 not authorized and [mode] OSDP. [mqtt] connected appears once the board's broker is up. The server creates employees.json, acl_imx6ul.json and mode.json next to itself.

.. START:section:0:6

Connection reference
====================

.. END:section:0:6

.. START:table:0:6:0

.. csv-table::
   :header: "Wire", "From", "To", "Used in"
   :align: center
   :class: align-center

   "W10", "phyBOARD X9 pin 7 (RS485 A)", "i.MX6UL P9 pin 5 (A)", "OSDP mode"
   "W11", "phyBOARD X9 pin 8 (RS485 B)", "i.MX6UL P9 pin 4 (B)", "OSDP mode"
   "W12", "phyBOARD X9 pin 9 (GND)", "i.MX6UL P9 pin 3 (GND)", "OSDP mode"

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

   "Confirm the S1 switch position from the hardware manual before wiring.", "Actual result / pass or fail"
   "Check that the controller polls the PD.", "Actual result / pass or fail"
   "Send a known employee from the console and verify the displayed decision.", "Actual result / pass or fail"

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

   "The board counts RS485 bytes but polls=0", "A and B swapped, or no common ground", "Swap A and B at one end only"

.. END:table:0:8:0

.. START:section:0:9

Reference and validation note
=============================

.. END:section:0:9

Source: Developer Guide — Gate access system: VM017 camera with VPU video, OSDP and 38-bit Wiegand; sections 5, 7, 8. Illustrations and reported measurements are taken from that guide. Expected outputs are not new test results. The source archive was not supplied with this document; code-level verification and pending hardware checks must be completed before publication.

PRACTICAL WORKSHOP  /  01
