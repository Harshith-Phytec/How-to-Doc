.. START:section:0:1

Before you begin
================

.. END:section:0:1

This module belongs to the December gate access application series. Commands must be run on the host or target identified in the procedure. Replace example device names and paths with those on your system. The project archive is required wherever a project script or firmware source is referenced.

.. START:section:0:2

Install development packages
============================

.. END:section:0:2

Packages
~~~~~~~~

.. START:code:0:2:1

.. code-block:: console

   $ sudo apt update
   $ sudo apt install -y git python3 python3-venv python3-pip unzip minicom vlc \
   >     gcc-arm-none-eabi binutils-arm-none-eabi libnewlib-arm-none-eabi make cmake
   $ sudo usermod -aG dialout $USER        # allows minicom on /dev/ttyACM0; log out and in again

.. END:code:0:2:1

.. START:section:0:3

Create an isolated Python environment
=====================================

.. END:section:0:3

Python environment for the server
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. START:code:0:3:1

.. code-block:: console

   $ python3 -m venv ~/venv-gate
   $ source ~/venv-gate/bin/activate
   $ pip install flask paho-mqtt

.. END:code:0:3:1

.. START:section:0:4

Extract the application package
===============================

.. END:section:0:4

Unpack the final code
~~~~~~~~~~~~~~~~~~~~~

.. START:code:0:4:1

.. code-block:: console

   $ mkdir -p ~/gate && cd ~/gate
   $ unzip -o ~/Downloads/gate_system_38bit_direct.zip
   $ ls gate_system_38bit_direct

.. END:code:0:4:1

You should see README.txt, imx6ul, imx8mmini, server, stm32 and systemd.

.. START:section:0:5

Required downloads
==================

.. END:section:0:5

.. START:table:0:5:0

.. csv-table::
   :header: "Item", "Link"
   :align: center
   :class: align-center

   "PHYTEC Qt6 prebuilt root file system (phyBOARD-Polis i.MX8MM, PD25.1.0)", "https://download.phytec.de/Software/Linux/BSP-Yocto-i.MX8MM/BSP-Yocto-NXP-i.MX8MM-PD25.1.0/images/ampliphy-vendor/phyboard-polis-imx8mm-5/phytec-vision-image-phyboard-polis-imx8mm-5.rootfs.tar.gz"
   "PHYTEC image folder (the SD card flashing image is in this folder)", "https://download.phytec.de/Software/Linux/BSP-Yocto-i.MX8MM/BSP-Yocto-NXP-i.MX8MM-PD25.1.0/images/ampliphy-vendor/phyboard-polis-imx8mm-5/"
   "Debian 13 minimal ARM64 root file system", "https://rcn-ee.com/rootfs/eewiki/minfs/debian-13-minimal-arm64-2025-03-31.tar.xz"
   "PHYTEC MCUXpresso SDK for the Cortex-M4 (tag v2.13.0-phy2)", "https://github.com/phytec/mcux-sdk/"
   "STM32CubeIDE", "https://www.st.com/en/development-tools/stm32cubeide.html"
   "NUCLEO-F446RE board page", "https://www.st.com/en/evaluation-tools/nucleo-f446re.html"
   "MediaMTX (an ARM64 build is already in the package)", "https://github.com/bluenviron/mediamtx"
   "The final code", "gate_system_38bit_direct.zip, the package this guide installs"

.. END:table:0:5:0

.. START:section:0:6

Verification and expected results
=================================

.. END:section:0:6

.. START:table:0:6:0

.. csv-table::
   :header: "Check", "Result to record"
   :align: center
   :class: align-center

   "Confirm python3 --version and arm-none-eabi-gcc --version.", "Actual result / pass or fail"
   "Activate the virtual environment and import flask and paho.mqtt.client.", "Actual result / pass or fail"
   "Check that the archive contains the five expected directories.", "Actual result / pass or fail"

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

   "scp as root is refused", "The image allows no root login over SSH", "Use the debian user and sudo"
   "minicom: permission denied", "The user is not in the dialout group", "sudo usermod -aG dialout $USER, log in again"

.. END:table:0:7:0

.. START:section:0:8

Reference and validation note
=============================

.. END:section:0:8

Source: Developer Guide — Gate access system: VM017 camera with VPU video, OSDP and 38-bit Wiegand; sections 2, 3. Illustrations and reported measurements are taken from that guide. Expected outputs are not new test results. The source archive was not supplied with this document; code-level verification and pending hardware checks must be completed before publication.

PRACTICAL WORKSHOP  /  01
