.. _format-negotiation:

==================
Format negotiation
==================

.. START:section:2:0

.. END:section:2:0

.. START:section:2:1

Technical background
====================

.. END:section:2:1

The reference lists NV12, I420 and several RGB/YUV formats accepted by the encoder. The camera Bayer format is not itself a listed encoder input.

.. START:section:2:2

Preparation and execution
=========================

.. END:section:2:2

Inspect negotiated caps and avoid assuming that the G2D converter outputs YUV.

.. START:code:2:2:1

.. code-block:: console

   $ gst-inspect-1.0 imxvideoconvert_g2d

.. END:code:2:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:2:3

Interpretation and next action
==============================

.. END:section:2:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Inspect negotiated caps and avoid assuming that the G2D converter outputs YUV.

.. START:section:2:4

Verification record
===================

.. END:section:2:4

.. START:table:2:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The reference lists NV12, I420 and several RGB/YUV formats accepted by the encoder."
   "Diagnostic output or observation", "gst-inspect-1.0 imxvideoconvert_g2d"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:2:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  03
