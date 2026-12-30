.. _streaming-failure-isolation:

===========================
Streaming failure isolation
===========================

.. START:section:4:0

.. END:section:4:0

.. START:section:4:1

Technical background
====================

.. END:section:4:1

Distinguish a missing rtspclientsink, an inactive server and a failed network connection. Browser playback is explicitly unconfirmed in the guide.

.. START:section:4:2

Preparation and execution
=========================

.. END:section:4:2

Keep the local preview test separate from RTSP and browser tests.

.. START:code:4:2:1

.. code-block:: console

   $ gst-inspect-1.0 rtspclientsink; ss -lnt

.. END:code:4:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:4:3

Interpretation and next action
==============================

.. END:section:4:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Keep the local preview test separate from RTSP and browser tests.

.. START:section:4:4

Verification record
===================

.. END:section:4:4

.. START:table:4:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "Distinguish a missing rtspclientsink, an inactive server and a failed network connection."
   "Diagnostic output or observation", "gst-inspect-1.0 rtspclientsink; ss -lnt"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:4:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.
