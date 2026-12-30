.. _access-decision-walkthrough:

===========================
Access decision walkthrough
===========================

.. START:section:3:0

.. END:section:3:0

.. START:section:3:1

Technical background
====================

.. END:section:3:1

An employee selection is an input to the system, not proof of authorization. The STM32 uses its local employee register in Wiegand mode; the RuggedBoard is the OSDP controller.

.. START:section:3:2

Preparation and execution
=========================

.. END:section:3:2

Compare a known allowed and denied test identity in the isolated bench setup.

Record the selected mode, controller decision and visible display result.

.. START:section:3:3

Interpretation and next action
==============================

.. END:section:3:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Compare a known allowed and denied test identity in the isolated bench setup.

.. START:section:3:4

Verification record
===================

.. END:section:3:4

.. START:table:3:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "An employee selection is an input to the system, not proof of authorization."
   "Diagnostic output or observation", "Record the selected mode, controller decision and visible display result."
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:3:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  04
