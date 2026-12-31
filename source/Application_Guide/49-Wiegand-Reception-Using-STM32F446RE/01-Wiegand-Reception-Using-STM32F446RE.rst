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

Install and configure CubeIDE
=============================

.. END:section:0:2

Download the Linux installer from the link in section 2 and run it. Accept the ST-LINK components it offers, then connect the Nucleo's USB cable to the laptop.

.. START:image:0:2:1

.. image:: _images/selection-5.png
   :width: 70%
   :align: center

.. END:image:0:2:1

|

Reference illustration • Developer Guide

File, New, STM32 Project. Open the Board Selector tab, choose NUCLEO-F446RE, name the project (for example gate_stm32) and finish. Let CubeIDE initialize the peripherals in their default mode.

Open the .ioc file, then Pinout and Configuration, Connectivity, USART1: mode Asynchronous. In Parameter Settings set 115200 baud, 8 bits, no parity, 1 stop bit. The pins are PA9 (TX) and PA10 (RX).

USART2: check that it is Asynchronous, 115200 8N1. This is the ST-LINK virtual COM port that carries the console.

Click pin PA0 and choose GPIO_Input. Do the same for PA1.

Do not enable EXTI lines 0 and 1. main.c defines their interrupt handlers itself, and a second definition fails to link.

Save the file and let CubeIDE generate the code.

.. START:section:0:3

Build and flash
===============

.. END:section:0:3

Open Core/Src/main.c, select everything, delete it, and paste the whole content of ~/gate/gate_system_38bit_direct/stm32/main.c. Save. Click Build (the hammer): 0 errors. Click Run (the green button).

.. START:section:0:4

Connect and inspect the console
===============================

.. END:section:0:4

.. START:code:0:4:0

.. code-block:: console

   $ minicom -D /dev/ttyACM0 -b 115200

.. END:code:0:4:0

In minicom press Ctrl-A then Z, then O, open Serial port setup, and set Hardware Flow Control to No. Press the black RESET button. The LED blinks twice, then:

.. START:code:0:4:2

.. code-block:: bash

   READY,wiegand
   LINES,PA0(D0)=1,PA1(D1)=1

.. END:code:0:4:2

About 3 seconds later the DWIN display shows STM32 READY.

.. START:section:0:5

Wire the receiver
=================

.. END:section:0:5

Module 2: Wiegand, phyBOARD X8 to the STM32. Check: minicom shows READY,wiegand and both lines at 1 while idle.

.. START:image:0:5:1

.. image:: _images/selection-22.png
   :width: 80%
   :align: center

.. END:image:0:5:1

|

Reference illustration • Developer Guide

.. START:section:0:6

Receiver controls and settings
==============================

.. END:section:0:6

.. START:table:0:6:0

.. csv-table::
   :header: "Item", "What it does"
   :align: center
   :class: align-center

   "Keys 1 and 0", "LED on and off (a bench pulse on D1 and D0)"
   "Key L", "Shows the D0 and D1 levels"
   "Key D, key B", "Send a test update to the display, repeat it"
   "Key R", "Prints the USART1 report"
   "Key P", "Probe: asks the display to read a value back. Needs the optional RX wire (PA10)"
   "Card formats", "26, 34 and 38 bits are decoded. A group is a card only if the length and both parity bits are right"
   "Employee register", "The table employees[] in main.c: the same 20 people as the server. Change both, then rebuild and flash"
   "Display driver", "DWIN_ENABLE is on and CP_LINK is off by default"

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

   "Confirm READY,wiegand after reset.", "Actual result / pass or fail"
   "Confirm PA0 and PA1 are high while idle.", "Actual result / pass or fail"
   "Send a known test card and verify length, parity and decision.", "Actual result / pass or fail"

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

   "minicom floods with ERR,0,noise", "One wire on both PA0 and PA1, or no ground", "Three separate wires and GND"
   "minicom: permission denied", "The user is not in the dialout group", "sudo usermod -aG dialout $USER, log in again"

.. END:table:0:8:0

.. START:section:0:9

Reference and validation note
=============================

.. END:section:0:9

Source: Developer Guide — Gate access system: VM017 camera with VPU video, OSDP and 38-bit Wiegand; sections 6, 7, 10. Illustrations and reported measurements are taken from that guide. Expected outputs are not new test results. The source archive was not supplied with this document; code-level verification and pending hardware checks must be completed before publication.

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
