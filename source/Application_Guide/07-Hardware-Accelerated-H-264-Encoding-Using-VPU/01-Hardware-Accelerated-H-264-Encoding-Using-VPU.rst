.. START:section:0:1

Before you begin
================

.. END:section:0:1

This module belongs to the December gate access application series. Commands must be run on the host or target identified in the procedure. Replace example device names and paths with those on your system. The project archive is required wherever a project script or firmware source is referenced.

.. START:section:0:2

Verify the encoder
==================

.. END:section:0:2

.. START:code:0:2:0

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

.. END:code:0:2:0

The board program needs the GStreamer elements vpuenc_h264, bayer2rgb, imxvideoconvert_g2d, ximagesink, videobalance and rtspclientsink, and the desktop running on the LVDS display. Without rtspclientsink the program says so and shows only the LVDS preview.

.. START:section:0:3

Encoding pipeline
=================

.. END:section:0:3

The board program builds one GStreamer pipeline: the camera (Bayer GRBG, 1920x1080), bayer2rgb, an optional colour step, then a split. One branch goes through the VPU H.264 encoder and h264parse to rtspclientsink, which publishes to MediaMTX on the board. The other branch goes to the LVDS display through the G2D scaler.

The default colour step (videobalance, saturation 1.25) takes 888 ms per frame and limits the stream to one frame per second. The option --saturation 1.0 leaves it out. --fps 22 tells the encoder the camera's real rate: the sensor delivers 22.4 fps whatever lower rate is requested.

.. START:section:0:4

Run the optimized application
=============================

.. END:section:0:4

Run the board program in a terminal on the board's desktop. Use the optimized options:

.. START:code:0:4:1

.. code-block:: console

   $ cd /opt/gate
   $ python3 vpu_process.py --saturation 1.0 --fps 22

.. END:code:0:4:1

Over SSH, add --display :0. You should see [mqtt] connected, [m4] OK, PD listening on /dev/ttymxc0, and the camera pipeline line. The live preview appears about 20 seconds after the start, because the camera needs that long for its first frame.

.. START:section:0:5

Interpret the benchmark
=======================

.. END:section:0:5

These numbers come from the stream-only pipeline. The LVDS preview branch of vpu_process.py adds a split, queues and the G2D scaler, and its cost was not measured.

.. START:section:0:6

Measured stream-only performance
================================

.. END:section:0:6

.. START:table:0:6:0

.. csv-table::
   :header: "Measured on this board", "Default run", "Optimized run"
   :align: center
   :class: align-center

   "Frame rate", "1.0 fps", "22.4 fps"
   "Capture to encoder output", "921 ms", "31 to 32 ms (maximum 34 ms)"
   "CPU of the pipeline", "99% of one core", "45% of one core"

.. END:table:0:6:0

.. START:section:0:7

Hardware encoder capabilities
=============================

.. END:section:0:7

.. START:table:0:7:0

.. csv-table::
   :header: "SoM facts (checked on the board)", "Result"
   :align: center
   :class: align-center

   "Hardware H.264 encoding", "Confirmed: the encoder holds /dev/mxc_hantro_h1 open"
   "Encoder input formats", "NV12, I420, YUY2, UYVY, RGBA, RGBx, RGB16, RGB15, BGRA, BGRx, BGR16, from 64x64 to 1920x1088"
   "Encoder speed", "74 to 78 fps at 1080p (test frames, no camera), 164 fps at 720p"
   "Stream profile", "Constrained Baseline, level 4.0 at 1080p"
   "G2D converter", "Reads YUV but writes only RGB formats"

.. END:table:0:7:0

.. START:section:0:8

Verification and expected results
=================================

.. END:section:0:8

.. START:table:0:8:0

.. csv-table::
   :header: "Check", "Result to record"
   :align: center
   :class: align-center

   "Run gst-inspect-1.0 vpuenc_h264.", "Actual result / pass or fail"
   "Check whether the encoder process opens /dev/mxc_hantro_h1.", "Actual result / pass or fail"
   "Distinguish synthetic encoder throughput from actual camera frame rate.", "Actual result / pass or fail"

.. END:table:0:8:0

.. START:section:0:9

Troubleshooting
===============

.. END:section:0:9

.. START:table:0:9:0

.. csv-table::
   :header: "Symptom", "Cause", "Fix"
   :align: center
   :class: align-center

   "The stream runs at about 1 fps", "The default colour step is on", "--saturation 1.0 --fps 22"
   "The board says rtspclientsink is not installed", "The RTSP sink is missing", "apt install gstreamer1.0-rtsp"

.. END:table:0:9:0

.. START:section:0:10

Reference and validation note
=============================

.. END:section:0:10

Source: Developer Guide — Gate access system: VM017 camera with VPU video, OSDP and 38-bit Wiegand; sections 4.4, 9. Illustrations and reported measurements are taken from that guide. Expected outputs are not new test results. The source archive was not supplied with this document; code-level verification and pending hardware checks must be completed before publication.

PRACTICAL WORKSHOP  /  01
