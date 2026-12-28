.. _rtsp-endpoint:

=============
RTSP endpoint
=============

.. START:section:2:0

.. END:section:2:0

.. START:section:2:1

Technical background
====================

.. END:section:2:1

The guide uses port 8554 and stream path board. A reachable TCP port does not prove that the publisher has registered the stream.

.. START:section:2:2

Preparation and execution
=========================

.. END:section:2:2

Inspect the server listener and application logs on the target.

.. START:code:2:2:1

.. code-block:: console

   $ ss -lnt | grep 8554

.. END:code:2:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:2:3

Interpretation and next action
==============================

.. END:section:2:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Inspect the server listener and application logs on the target.

.. START:section:2:4

Verification record
===================

.. END:section:2:4

.. START:table:2:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The guide uses port 8554 and stream path board."
   "Diagnostic output or observation", "ss -lnt | grep 8554"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:2:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  03
