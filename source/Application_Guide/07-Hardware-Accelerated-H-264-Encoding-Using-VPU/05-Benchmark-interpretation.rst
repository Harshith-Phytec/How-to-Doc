.. _benchmark-interpretation:

========================
Benchmark interpretation
========================

.. START:section:4:0

.. END:section:4:0

.. START:section:4:1

Technical background
====================

.. END:section:4:1

Synthetic test frames reached 74–78 fps at 1080p, whereas the real camera delivered 22.4 fps. These measure different limits.

.. START:section:4:2

Preparation and execution
=========================

.. END:section:4:2

Do not advertise synthetic throughput as the live camera frame rate.

Record input source, resolution, profile and observed frame rate.

.. START:section:4:3

Interpretation and next action
==============================

.. END:section:4:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Do not advertise synthetic throughput as the live camera frame rate.

.. START:section:4:4

Verification record
===================

.. END:section:4:4

.. START:table:4:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "Synthetic test frames reached 74–78 fps at 1080p, whereas the real camera delivered 22.4 fps."
   "Diagnostic output or observation", "Record input source, resolution, profile and observed frame rate."
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:4:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.
