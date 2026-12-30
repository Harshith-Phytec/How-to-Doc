.. _signal-fundamentals:

===================
Signal fundamentals
===================

.. START:section:1:0

.. END:section:1:0

.. START:section:1:1

Technical background
====================

.. END:section:1:1

Wiegand uses separate D0 and D1 signal lines. In this bench design the lines idle high and the receiver checks card length and parity.

.. START:section:1:2

Preparation and execution
=========================

.. END:section:1:2

Do not infer the exact 38-bit field allocation from the guide; inspect the encoder source.

Confirm the documented idle levels before sending a test card.

.. START:section:1:3

Interpretation and next action
==============================

.. END:section:1:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Do not infer the exact 38-bit field allocation from the guide; inspect the encoder source.

.. START:section:1:4

Verification record
===================

.. END:section:1:4

.. START:table:1:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "Wiegand uses separate D0 and D1 signal lines."
   "Diagnostic output or observation", "Confirm the documented idle levels before sending a test card."
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:1:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  02
