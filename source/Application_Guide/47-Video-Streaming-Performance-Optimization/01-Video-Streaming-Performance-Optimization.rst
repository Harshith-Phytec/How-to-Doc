.. START:section:0:1

Before you begin
================

.. END:section:0:1

This module belongs to the December gate access application series. Commands must be run on the host or target identified in the procedure. Replace example device names and paths with those on your system. The project archive is required wherever a project script or firmware source is referenced.

.. START:section:0:2

Understand the processing bottleneck
====================================

.. END:section:0:2

The board program builds one GStreamer pipeline: the camera (Bayer GRBG, 1920x1080), bayer2rgb, an optional colour step, then a split. One branch goes through the VPU H.264 encoder and h264parse to rtspclientsink, which publishes to MediaMTX on the board. The other branch goes to the LVDS display through the G2D scaler.

The default colour step (videobalance, saturation 1.25) takes 888 ms per frame and limits the stream to one frame per second. The option --saturation 1.0 leaves it out. --fps 22 tells the encoder the camera's real rate: the sensor delivers 22.4 fps whatever lower rate is requested.

.. START:section:0:3

Apply optimized settings
========================

.. END:section:0:3

Run the board program in a terminal on the board's desktop. Use the optimized options:

.. START:code:0:3:1

.. code-block:: console

   $ cd /opt/gate
   $ python3 vpu_process.py --saturation 1.0 --fps 22

.. END:code:0:3:1

Over SSH, add --display :0. You should see [mqtt] connected, [m4] OK, PD listening on /dev/ttymxc0, and the camera pipeline line. The live preview appears about 20 seconds after the start, because the camera needs that long for its first frame.

.. START:section:0:4

Interpret measurement scope
===========================

.. END:section:0:4

These numbers come from the stream-only pipeline. The LVDS preview branch of vpu_process.py adds a split, queues and the G2D scaler, and its cost was not measured.

.. START:section:0:5

Measured stream-only performance
================================

.. END:section:0:5

.. START:table:0:5:0

.. csv-table::
   :header: "Measured on this board", "Default run", "Optimized run"
   :align: center
   :class: align-center

   "Frame rate", "1.0 fps", "22.4 fps"
   "Capture to encoder output", "921 ms", "31 to 32 ms (maximum 34 ms)"
   "CPU of the pipeline", "99% of one core", "45% of one core"

.. END:table:0:5:0

.. START:section:0:6

Hardware encoder capabilities
=============================

.. END:section:0:6

.. START:table:0:6:0

.. csv-table::
   :header: "SoM facts (checked on the board)", "Result"
   :align: center
   :class: align-center

   "Hardware H.264 encoding", "Confirmed: the encoder holds /dev/mxc_hantro_h1 open"
   "Encoder input formats", "NV12, I420, YUY2, UYVY, RGBA, RGBx, RGB16, RGB15, BGRA, BGRx, BGR16, from 64x64 to 1920x1088"
   "Encoder speed", "74 to 78 fps at 1080p (test frames, no camera), 164 fps at 720p"
   "Stream profile", "Constrained Baseline, level 4.0 at 1080p"
   "G2D converter", "Reads YUV but writes only RGB formats"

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

   "Record frame rate, capture-to-encoder latency and CPU usage under identical conditions.", "Actual result / pass or fail"
   "Compare default settings against --saturation 1.0 --fps 22.", "Actual result / pass or fail"
   "Measure the LVDS branch separately if required.", "Actual result / pass or fail"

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

   "The stream runs at about 1 fps", "The default colour step is on", "--saturation 1.0 --fps 22"
   "No picture for about 20 seconds after the start", "The camera's first frame is slow", "Wait"

.. END:table:0:8:0

.. START:section:0:9

Reference and validation note
=============================

.. END:section:0:9

Source: Developer Guide — Gate access system: VM017 camera with VPU video, OSDP and 38-bit Wiegand; sections 8.1, 9. Illustrations and reported measurements are taken from that guide. Expected outputs are not new test results. The source archive was not supplied with this document; code-level verification and pending hardware checks must be completed before publication.

PRACTICAL WORKSHOP  /  01
