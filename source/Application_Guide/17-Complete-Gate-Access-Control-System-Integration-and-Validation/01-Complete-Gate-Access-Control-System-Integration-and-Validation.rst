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

Review the wiring
=================

.. END:section:0:2

Switch every board off while wiring.

.. START:image:0:2:1

.. image:: _images/selection-5.png
   :width: 80%
   :align: center

.. END:image:0:2:1

|

Reference illustration • Developer Guide

Rules: use three separate wires for D0, D1 and ground, and never one wire to both PA0 and PA1. Join every ground. Power the MAX3232 from 3.3 V. The DWIN display is wired to one source at a time: the MAX3232 (W7 to W9) in Wiegand mode, or P4 (W13 to W15) in OSDP mode.

.. START:section:0:3

Deployment overview
===================

.. END:section:0:3

.. START:image:0:3:0

.. image:: _images/selection-9.png
   :width: 80%
   :align: center

.. END:image:0:3:0

|

Reference illustration • Developer Guide

.. START:section:0:4

Start the system
================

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
   $ cd ~/gate/gate_system_38bit_direct/server
   $ source ~/venv-gate/bin/activate
   $ python3 gate_server.py --broker-host 192.168.10.2

.. END:code:0:4:3

Open http://localhost:5000. The first lines are [employees] 20 employees: 14 authorized, 6 not authorized and [mode] OSDP. [mqtt] connected appears once the board's broker is up. The server creates employees.json, acl_imx6ul.json and mode.json next to itself.

.. START:section:0:5

Optional startup automation
===========================

.. END:section:0:5

The package has three unit files in systemd/. They are untested. The board unit starts vpu_process.py without options: add --saturation 1.0 --fps 22 to its ExecStart line before you enable it.

.. START:code:0:5:1

.. code-block:: console

   $ scp ~/gate/gate_system_38bit_direct/systemd/gate-board.service root@192.168.10.2:/etc/systemd/system/
   $ ssh root@192.168.10.2 "sed -i 's#vpu_process.py\$#vpu_process.py --saturation 1.0 --fps 22#' /etc/systemd/system/gate-board.service && systemctl daemon-reload && systemctl enable --now gate-board.service"

.. END:code:0:5:1

The i.MX6UL uses gate-cp.service, and the laptop uses gate-server.service (copy gate_server.py to /opt/gate/ first).

.. START:section:0:6

Outstanding confirmations
=========================

.. END:section:0:6

To confirm once on your hardware, then write it into this guide:

The exact S1 switch positions for UART1 on RS485 (the manual names pads 3 and 5).

The pin order of the DWIN User interface terminal and the supply of the display, from the DWIN specification.

That the SD-card first-boot fixes (section 4.1, step 6) are needed and correct on Debian 13.

The file name of the PHYTEC SD card image, and whether the root partition is emptied before Debian is extracted.

The link of the Linux image for the i.MX6UL Rugged Board.

That the DWIN display really changes when the STM32 sends through the MAX3232.

.. START:section:0:7

Startup sequence
================

.. END:section:0:7

.. START:table:0:7:0

.. csv-table::
   :header: "Order", "Where", "Action"
   :align: center
   :class: align-center

   "1", "Laptop", "The cable is in and 192.168.10.1 is set"
   "2", "phyBOARD", "Power on. The M4 service and the broker start by themselves"
   "3", "phyBOARD", "python3 vpu_process.py --saturation 1.0 --fps 22"
   "4", "i.MX6UL", "python3 imx6ul_cp.py"
   "5", "Laptop", "python3 gate_server.py --broker-host 192.168.10.2"
   "6", "Laptop", "minicom -D /dev/ttyACM0 -b 115200 to watch the Wiegand decisions"

.. END:table:0:7:0

.. START:section:0:8

Acceptance test matrix
======================

.. END:section:0:8

.. START:table:0:8:0

.. csv-table::
   :header: "Step", "Action", "Expected"
   :align: center
   :class: align-center

   "1", "Laptop: ping 192.168.10.2", "Replies"
   "2", "Board: python3 wiegand_send.py --ping", "PONG"
   "3", "Board: python3 pin_doctor.py", "The last line says the M4 drives D0 and D1 correctly"
   "4", "STM32 RESET, in minicom", "READY,wiegand and LINES,PA0(D0)=1,PA1(D1)=1"
   "5", "Board: python3 wiegand_send.py --card 1 19", "minicom: CARD,38,1,19, WIEGAND CARD RECEIVED (38-bit, parity OK), Harish Kumar, ACCESS GRANTED"
   "6", "Board: python3 vpu_process.py --saturation 1.0 --fps 22", "The lines in section 8.1 and the live preview on the LVDS display"
   "7", "Laptop: VLC on rtsp://192.168.10.2:8554/board", "The live video"
   "8", "i.MX6UL: python3 imx6ul_cp.py --demo granted, then python3 imx6ul_cp.py", "The DWIN shows Harish Kumar, then [OSDP] polling the PD"
   "9", "Console, OSDP: send employee 19", "The LVDS card and the DWIN show Harish Kumar GRANTED"
   "10", "Console, Wiegand: send employee 19", "minicom: ACCESS GRANTED and DWIN,SENT,19,GRANTED"
   "11", "Console, Wiegand: send employee 4 with the Authorized flag", "DENIED: the STM32's own register decides"

.. END:table:0:8:0

.. START:section:0:9

Troubleshooting matrix
======================

.. END:section:0:9

.. START:table:0:9:0

.. csv-table::
   :header: "Symptom", "Cause", "Fix"
   :align: center
   :class: align-center

   "The board stops at ""Welcome to Debian GNU/Linux""", "BeagleBone services in the Debian image", "Section 4.1, step 6"
   "/sys/class/remoteproc/ is empty", "The overlay name has no conf- prefix", "Section 4.3"
   "Firmware load fails with error -2", "The firmware name is lost after a reboot", "start_m4.sh"
   "pin_doctor.py shows pad control 0x116 and level 0", "Old firmware without the pull-up", "Rebuild, then start_m4.sh --restart"
   "minicom floods with ERR,0,noise", "One wire on both PA0 and PA1, or no ground", "Three separate wires and GND"
   "The stream runs at about 1 fps", "The default colour step is on", "--saturation 1.0 --fps 22"
   "The board says rtspclientsink is not installed", "The RTSP sink is missing", "apt install gstreamer1.0-rtsp"
   "No picture for about 20 seconds after the start", "The camera's first frame is slow", "Wait"
   "The DWIN is blank in Wiegand mode although minicom shows DWIN,SENT", "SENT only means the STM32's UART accepted the bytes", "Check 3.3 V on the MAX3232, PA9 to its TTL input, its output to the DWIN RX, and the common ground. With the RX wire, key P tells"
   "The board counts RS485 bytes but polls=0", "A and B swapped, or no common ground", "Swap A and B at one end only"
   "The console says Board link: not connected", "The board's broker is down or the address is wrong", "systemctl status mosquitto, --broker-host"
   "scp as root is refused", "The image allows no root login over SSH", "Use the debian user and sudo"
   "minicom: permission denied", "The user is not in the dialout group", "sudo usermod -aG dialout $USER, log in again"

.. END:table:0:9:0

.. START:section:0:10

Validation status
=================

.. END:section:0:10

.. START:table:0:10:0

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

.. END:table:0:10:0

.. START:section:0:11

Verification and expected results
=================================

.. END:section:0:11

.. START:table:0:11:0

.. csv-table::
   :header: "Check", "Result to record"
   :align: center
   :class: align-center

   "Record actual results for each acceptance test rather than assuming a pass.", "Actual result / pass or fail"
   "Verify granted and denied decisions in both modes.", "Actual result / pass or fail"
   "Confirm all outstanding hardware and service checks before release.", "Actual result / pass or fail"

.. END:table:0:11:0

.. START:section:0:12

Troubleshooting
===============

.. END:section:0:12

Use the troubleshooting matrix above to isolate failures before repeating the full acceptance test.

.. START:section:0:13

Reference and validation note
=============================

.. END:section:0:13

Source: Developer Guide — Gate access system: VM017 camera with VPU video, OSDP and 38-bit Wiegand; sections 7–12. Illustrations and reported measurements are taken from that guide. Expected outputs are not new test results. The source archive was not supplied with this document; code-level verification and pending hardware checks must be completed before publication.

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
