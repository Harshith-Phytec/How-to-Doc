.. _controlled-card-test:

====================
Controlled card test
====================

.. START:section:4:0

.. END:section:4:0

.. START:section:4:1

Technical background
====================

.. END:section:4:1

Use the documented test card facility 1, card 19 in the isolated project bench. The receiver should report a 38-bit card with parity OK.

.. START:section:4:2

Preparation and execution
=========================

.. END:section:4:2

Record receiver output and compare it with the test identity; do not use live access credentials.

.. START:code:4:2:1

.. code-block:: console

   $ cd /opt/gate; python3 wiegand_send.py --card 1 19

.. END:code:4:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:4:3

Interpretation and next action
==============================

.. END:section:4:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Record receiver output and compare it with the test identity; do not use live access credentials.

.. START:section:4:4

Verification record
===================

.. END:section:4:4

.. START:table:4:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "Use the documented test card facility 1, card 19 in the isolated project bench."
   "Diagnostic output or observation", "cd /opt/gate; python3 wiegand_send.py --card 1 19"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:4:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.
