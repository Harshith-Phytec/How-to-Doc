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

Camera connection
=================

.. END:section:0:2

Switch every board off while wiring.

Module 1: camera, display and network. Connect the VM017 to the phyCAM-M connector X10, the LVDS display with its flat cable, and the Ethernet cable to X1.

.. START:image:0:2:2

.. image:: _images/selection-6.png
   :width: 80%
   :align: center

.. END:image:0:2:2

|

Reference illustration • Developer Guide

.. START:section:0:3

Enable boot overlays
====================

.. END:section:0:3

The image boots a fitImage, so the overlay names start with conf-. In /boot/bootenv.txt the overlays= line must carry the camera and the RPMsg overlay:

.. START:code:0:3:1

.. code-block:: bash

   overlays=conf-imx8mm-phyboard-polis-peb-eval-01.dtbo#conf-imx8mm-phyboard-polis-peb-av-10.dtbo#conf-imx8mm-phyboard-polis-vm017.dtbo#conf-imx8mm-phycore-rpmsg.dtbo

.. END:code:0:3:1

To add only the RPMsg overlay to an existing line (safe to run twice):

.. START:code:0:3:3

.. code-block:: console

   $ sudo cp /boot/bootenv.txt /root/bootenv.txt.backup
   $ sudo sed -i -E -e '/^overlays=/{s/[[:space:]]+$//;s/#?(conf-)?imx8mm-phycore-rpmsg\.dtbo//g;s/^overlays=#+/overlays=/;s/#+/#/g;s/#$//;s/$/#conf-imx8mm-phycore-rpmsg.dtbo/;s/^overlays=#/overlays=/}' /boot/bootenv.txt
   $ grep '^overlays=' /boot/bootenv.txt
   $ sudo reboot

.. END:code:0:3:3

After the reboot, ls /sys/class/remoteproc/ must show remoteproc0. An empty list means the overlay name has no conf- prefix.

.. START:section:0:4

Install and inspect multimedia components
=========================================

.. END:section:0:4

.. START:code:0:4:0

.. code-block:: console

   $ sudo apt update
   $ sudo apt install -y python3 python3-pip python3-serial python3-paho-mqtt python3-tk v4l-utils mosquitto \
   >     gstreamer1.0-tools gstreamer1.0-plugins-base gstreamer1.0-plugins-good gstreamer1.0-plugins-bad gstreamer1.0-rtsp
   $ sudo pip install pyserial paho-mqtt --break-system-packages     # only if the apt versions are missing or too old
   $ gst-inspect-1.0 vpuenc_h264 | head -3          # the VPU encoder, from the PHYTEC files merged in step 5
   $ gst-inspect-1.0 imxvideoconvert_g2d | head -3
   $ gst-inspect-1.0 bayer2rgb | head -3
   $ gst-inspect-1.0 rtspclientsink | head -3       # must print the element, not an error
   $ v4l2-ctl --list-devices                        # the VM017 appears as a capture device

.. END:code:0:4:0

The board program needs the GStreamer elements vpuenc_h264, bayer2rgb, imxvideoconvert_g2d, ximagesink, videobalance and rtspclientsink, and the desktop running on the LVDS display. Without rtspclientsink the program says so and shows only the LVDS preview.

.. START:section:0:5

Run the camera application
==========================

.. END:section:0:5

Run the board program in a terminal on the board's desktop. Use the optimized options:

.. START:code:0:5:1

.. code-block:: console

   $ cd /opt/gate
   $ python3 vpu_process.py --saturation 1.0 --fps 22

.. END:code:0:5:1

Over SSH, add --display :0. You should see [mqtt] connected, [m4] OK, PD listening on /dev/ttymxc0, and the camera pipeline line. The live preview appears about 20 seconds after the start, because the camera needs that long for its first frame.

.. START:section:0:6

Verification and expected results
=================================

.. END:section:0:6

.. START:table:0:6:0

.. csv-table::
   :header: "Check", "Result to record"
   :align: center
   :class: align-center

   "Run v4l2-ctl --list-devices.", "Actual result / pass or fail"
   "Confirm bayer2rgb and vpuenc_h264 are available.", "Actual result / pass or fail"
   "Allow approximately 20 seconds for the first frame.", "Actual result / pass or fail"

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

   "/sys/class/remoteproc/ is empty", "The overlay name has no conf- prefix", "Section 4.3"
   "The board says rtspclientsink is not installed", "The RTSP sink is missing", "apt install gstreamer1.0-rtsp"
   "No picture for about 20 seconds after the start", "The camera's first frame is slow", "Wait"

.. END:table:0:7:0

.. START:section:0:8

Reference and validation note
=============================

.. END:section:0:8

Source: Developer Guide — Gate access system: VM017 camera with VPU video, OSDP and 38-bit Wiegand; sections 4.3, 4.4, 7.3. Illustrations and reported measurements are taken from that guide. Expected outputs are not new test results. The source archive was not supplied with this document; code-level verification and pending hardware checks must be completed before publication.

PRACTICAL WORKSHOP  /  01
