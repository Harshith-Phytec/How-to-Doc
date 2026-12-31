.. _latency-interpretation:

======================
Latency interpretation
======================

.. START:section:2:0

.. END:section:2:0

.. START:section:2:1

Technical background
====================

.. END:section:2:1

The reported 921 ms versus 31–32 ms measures capture to encoder output, not end-to-end network playback. The maximum optimized value reported is 34 ms.

.. START:section:2:2

Preparation and execution
=========================

.. END:section:2:2

Do not compare encoder latency with VLC display latency as though they were identical.

Record the measurement endpoints for every result.

.. START:section:2:3

Interpretation and next action
==============================

.. END:section:2:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Do not compare encoder latency with VLC display latency as though they were identical.

.. START:section:2:4

Verification record
===================

.. END:section:2:4

.. START:table:2:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The reported 921 ms versus 31–32 ms measures capture to encoder output, not end-to-end network playback."
   "Diagnostic output or observation", "Record the measurement endpoints for every result."
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:2:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  03
