.. START:section:0:1

Before you begin
================

.. END:section:0:1

This module belongs to the December gate access application series. Commands must be run on the host or target identified in the procedure. Replace example device names and paths with those on your system. The project archive is required wherever a project script or firmware source is referenced.

.. START:section:0:2

Prepare Python environment
==========================

.. END:section:0:2

.. START:code:0:2:0

.. code-block:: console

   $ sudo apt update
   $ sudo apt install -y git python3 python3-venv python3-pip unzip minicom vlc \
   >     gcc-arm-none-eabi binutils-arm-none-eabi libnewlib-arm-none-eabi make cmake
   $ sudo usermod -aG dialout $USER        # allows minicom on /dev/ttyACM0; log out and in again
   $ python3 -m venv ~/venv-gate
   $ source ~/venv-gate/bin/activate
   $ pip install flask paho-mqtt
   $ mkdir -p ~/gate && cd ~/gate
   $ unzip -o ~/Downloads/gate_system_38bit_direct.zip
   $ ls gate_system_38bit_direct

.. END:code:0:2:0

You should see README.txt, imx6ul, imx8mmini, server, stm32 and systemd.

.. START:section:0:3

Deploy broker configuration
===========================

.. END:section:0:3

.. START:code:0:3:0

.. code-block:: console

   $ cd ~/gate/gate_system_38bit_direct/imx8mmini
   $ ssh root@192.168.10.2 "mkdir -p /opt/gate"
   $ scp -r vpu_process.py m4_link.py wiegand_send.py imx8mini_pd.py pin_doctor.py mediamtx root@192.168.10.2:/opt/gate/
   $ scp start_m4.sh m4-wiegand.service mosquitto/gate.conf root@192.168.10.2:/root/
   $ scp ~/imx8mmini_mcu/mcuxsdk/examples-phytec/phyboard-polis/multicore_examples/rpmsg_lite_str_echo_rtos/armgcc/release/rpmsg_lite_str_echo_rtos_imxcm4.elf root@192.168.10.2:/lib/firmware/

.. END:code:0:3:0

If your image does not allow root over SSH, copy to debian@192.168.10.2:/tmp/ and move the files with sudo. On the board:

.. START:code:0:3:2

.. code-block:: console

   $ install -m 755 /root/start_m4.sh /usr/local/bin/start_m4.sh
   $ install -m 644 /root/m4-wiegand.service /etc/systemd/system/
   $ systemctl daemon-reload && systemctl enable --now m4-wiegand.service
   $ cp /root/gate.conf /etc/mosquitto/conf.d/gate.conf && systemctl restart mosquitto
   $ chmod +x /opt/gate/mediamtx/mediamtx
   $ cd /opt/gate
   $ python3 wiegand_send.py --ping            # <-- PONG
   $ python3 pin_doctor.py                      # ends with: the M4 drives D0 and D1 correctly

.. END:code:0:3:2

.. START:section:0:4

Start the web console
=====================

.. END:section:0:4

.. START:code:0:4:0

.. code-block:: console

   $ cd ~/gate/gate_system_38bit_direct/server
   $ source ~/venv-gate/bin/activate
   $ python3 gate_server.py --broker-host 192.168.10.2

.. END:code:0:4:0

Open http://localhost:5000. The first lines are [employees] 20 employees: 14 authorized, 6 not authorized and [mode] OSDP. [mqtt] connected appears once the board's broker is up. The server creates employees.json, acl_imx6ul.json and mode.json next to itself.

.. START:section:0:5

Understand the two access paths
===============================

.. END:section:0:5

OSDP process: the console sends the employee over MQTT to the board. The board's OSDP peripheral device (PD) sends it over RS485 to the i.MX6UL, the OSDP controller (CP), which decides and writes the DWIN display.

Wiegand process: the board's Cortex-M4 sends a 38-bit Wiegand card on two wires (D0, D1) to an STM32, which looks the employee up in its own register, decides, and writes the DWIN display through a MAX3232 module.

.. START:image:0:5:2

.. image:: _images/selection-15.png
   :width: 80%
   :align: center

.. END:image:0:5:2

|

Reference illustration • Developer Guide

.. START:section:0:6

Verification and expected results
=================================

.. END:section:0:6

.. START:table:0:6:0

.. csv-table::
   :header: "Check", "Result to record"
   :align: center
   :class: align-center

   "Open http://localhost:5000 on the laptop.", "Actual result / pass or fail"
   "Confirm the MQTT connection message.", "Actual result / pass or fail"
   "Check that the expected JSON files are created; verify both access modes using test records.", "Actual result / pass or fail"

.. END:table:0:6:0

.. START:section:0:7

Troubleshooting
===============

.. END:section:0:7

.. START:table:0:7:0

.. csv-table::
   :header: "Symptom", "Cause", "Fix"
   :align: center
   :class: align-center

   "The console says Board link: not connected", "The board's broker is down or the address is wrong", "systemctl status mosquitto, --broker-host"
   "scp as root is refused", "The image allows no root login over SSH", "Use the debian user and sudo"

.. END:table:0:7:0

.. START:section:0:8

Reference and validation note
=============================

.. END:section:0:8

Source: Developer Guide — Gate access system: VM017 camera with VPU video, OSDP and 38-bit Wiegand; sections 3, 8. Illustrations and reported measurements are taken from that guide. Expected outputs are not new test results. The source archive was not supplied with this document; code-level verification and pending hardware checks must be completed before publication.

PRACTICAL WORKSHOP  /  01
