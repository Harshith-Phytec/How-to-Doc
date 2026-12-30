.. START:section:0:1

Before you begin
================

.. END:section:0:1

This module belongs to the December gate access application series. Commands must be run on the host or target identified in the procedure. Replace example device names and paths with those on your system. The project archive is required wherever a project script or firmware source is referenced.

.. START:section:0:2

Install host tools
==================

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

.. END:code:0:2:0

.. START:section:0:3

Fetch and build the SDK
=======================

.. END:section:0:3

.. START:code:0:3:0

.. code-block:: console

   $ source ~/venv-gate/bin/activate
   $ pip install west
   $ mkdir -p ~/imx8mmini_mcu && cd ~/imx8mmini_mcu
   $ west init -m https://github.com/phytec/mcux-sdk/ --mr v2.13.0-phy2 mcuxsdk
   $ cd mcuxsdk
   $ west update mcux-sdk-phytec-examples mcux-sdk-middleware-multicore rpmsg-lite FreeRTOS-Kernel CMSIS_5
   $ cd ~/gate/gate_system_38bit_direct/imx8mmini/m4_firmware
   $ export ARMGCC_DIR=/usr
   $ bash apply_to_sdk.sh --build

.. END:code:0:3:0

The SDK download is about 1.1 GB. apply_to_sdk.sh copies the Wiegand sources into PHYTEC's rpmsg_lite_str_echo_rtos example, adds the missing FreeRTOS flag and the GPIO driver to its CMake files, and builds. If the SDK is not in ~/imx8mmini_mcu, give the path of that example as the first argument. The result is rpmsg_lite_str_echo_rtos_imxcm4.elf in the example's armgcc/release folder.

.. START:section:0:4

Deploy firmware and startup service
===================================

.. END:section:0:4

.. START:code:0:4:0

.. code-block:: console

   $ cd ~/gate/gate_system_38bit_direct/imx8mmini
   $ ssh root@192.168.10.2 "mkdir -p /opt/gate"
   $ scp -r vpu_process.py m4_link.py wiegand_send.py imx8mini_pd.py pin_doctor.py mediamtx root@192.168.10.2:/opt/gate/
   $ scp start_m4.sh m4-wiegand.service mosquitto/gate.conf root@192.168.10.2:/root/
   $ scp ~/imx8mmini_mcu/mcuxsdk/examples-phytec/phyboard-polis/multicore_examples/rpmsg_lite_str_echo_rtos/armgcc/release/rpmsg_lite_str_echo_rtos_imxcm4.elf root@192.168.10.2:/lib/firmware/

.. END:code:0:4:0

If your image does not allow root over SSH, copy to debian@192.168.10.2:/tmp/ and move the files with sudo. On the board:

.. START:code:0:4:2

.. code-block:: console

   $ install -m 755 /root/start_m4.sh /usr/local/bin/start_m4.sh
   $ install -m 644 /root/m4-wiegand.service /etc/systemd/system/
   $ systemctl daemon-reload && systemctl enable --now m4-wiegand.service
   $ cp /root/gate.conf /etc/mosquitto/conf.d/gate.conf && systemctl restart mosquitto
   $ chmod +x /opt/gate/mediamtx/mediamtx
   $ cd /opt/gate
   $ python3 wiegand_send.py --ping            # <-- PONG
   $ python3 pin_doctor.py                      # ends with: the M4 drives D0 and D1 correctly

.. END:code:0:4:2

.. START:section:0:5

Verification and expected results
=================================

.. END:section:0:5

.. START:table:0:5:0

.. csv-table::
   :header: "Check", "Result to record"
   :align: center
   :class: align-center

   "Confirm the build produces rpmsg_lite_str_echo_rtos_imxcm4.elf.", "Actual result / pass or fail"
   "Verify the firmware is copied to /lib/firmware/.", "Actual result / pass or fail"
   "Check the startup service before testing the GPIO output.", "Actual result / pass or fail"

.. END:table:0:5:0

.. START:section:0:6

Troubleshooting
===============

.. END:section:0:6

.. START:table:0:6:0

.. csv-table::
   :header: "Symptom", "Cause", "Fix"
   :align: center
   :class: align-center

   "/sys/class/remoteproc/ is empty", "The overlay name has no conf- prefix", "Section 4.3"
   "Firmware load fails with error -2", "The firmware name is lost after a reboot", "start_m4.sh"

.. END:table:0:6:0

.. START:section:0:7

Reference and validation note
=============================

.. END:section:0:7

Source: Developer Guide — Gate access system: VM017 camera with VPU video, OSDP and 38-bit Wiegand; sections 3.1, 4.5, 8.1. Illustrations and reported measurements are taken from that guide. Expected outputs are not new test results. The source archive was not supplied with this document; code-level verification and pending hardware checks must be completed before publication.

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
