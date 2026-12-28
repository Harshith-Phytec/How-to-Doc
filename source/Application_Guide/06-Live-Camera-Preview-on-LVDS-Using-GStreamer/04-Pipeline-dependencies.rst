.. _pipeline-dependencies:

=====================
Pipeline dependencies
=====================

.. START:section:3:0

.. END:section:3:0

.. START:section:3:1

Technical background
====================

.. END:section:3:1

Bayer conversion, queues, scaling and rendering are separate processing stages. A missing RTSP sink can leave the local preview available even when streaming is unavailable.

.. START:section:3:2

Preparation and execution
=========================

.. END:section:3:2

Inspect the named plugins individually.

.. START:code:3:2:1

.. code-block:: console

   $ gst-inspect-1.0 bayer2rgb; gst-inspect-1.0 rtspclientsink

.. END:code:3:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:3:3

Interpretation and next action
==============================

.. END:section:3:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Inspect the named plugins individually.

.. START:section:3:4

Verification record
===================

.. END:section:3:4

.. START:table:3:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "Bayer conversion, queues, scaling and rendering are separate processing stages."
   "Diagnostic output or observation", "gst-inspect-1.0 bayer2rgb; gst-inspect-1.0 rtspclientsink"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:3:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  04
