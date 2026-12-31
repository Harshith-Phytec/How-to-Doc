.. _decision-verification:

=====================
Decision verification
=====================

.. START:section:4:0

.. END:section:4:0

.. START:section:4:1

Technical background
====================

.. END:section:4:1

The receiver validates length and parity and uses its own employee register. The server and firmware registers must be kept consistent for the demonstration.

.. START:section:4:2

Preparation and execution
=========================

.. END:section:4:2

Use authorized and denied synthetic test identities and record both outcomes.

Compare the receiver decision with the DWIN result, not just the UART send status.

.. START:section:4:3

Interpretation and next action
==============================

.. END:section:4:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Use authorized and denied synthetic test identities and record both outcomes.

.. START:section:4:4

Verification record
===================

.. END:section:4:4

.. START:table:4:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The receiver validates length and parity and uses its own employee register."
   "Diagnostic output or observation", "Compare the receiver decision with the DWIN result, not just the UART send status."
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:4:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.
