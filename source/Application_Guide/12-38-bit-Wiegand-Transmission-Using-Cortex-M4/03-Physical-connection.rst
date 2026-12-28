.. _physical-connection:

===================
Physical connection
===================

.. START:section:2:0

.. END:section:2:0

.. START:section:2:1

Technical background
====================

.. END:section:2:1

Polis X8 pins 25 and 27 connect to STM32 PA0 and PA1; pin 24 is ground. The reference specifies separate wires and common ground.

.. START:section:2:2

Preparation and execution
=========================

.. END:section:2:2

Verify logic voltage and board revision before powering on.

Inspect continuity with power removed.

.. START:section:2:3

Interpretation and next action
==============================

.. END:section:2:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Verify logic voltage and board revision before powering on.

.. START:section:2:4

Verification record
===================

.. END:section:2:4

.. START:table:2:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "Polis X8 pins 25 and 27 connect to STM32 PA0 and PA1; pin 24 is ground."
   "Diagnostic output or observation", "Inspect continuity with power removed."
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:2:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  03
