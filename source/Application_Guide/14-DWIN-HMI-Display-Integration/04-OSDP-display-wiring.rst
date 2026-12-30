.. _osdp-display-wiring:

===================
OSDP display wiring
===================

.. START:section:3:0

.. END:section:3:0

.. START:section:3:1

Technical background
====================

.. END:section:3:1

RuggedBoard P4 is a true RS232 interface, so the converter is not needed in this mode. Connect only one display driver at a time.

.. START:section:3:2

Preparation and execution
=========================

.. END:section:3:2

Disconnect the previous source before changing modes.

.. START:code:3:2:1

.. code-block:: console

   $ ls -l /dev/ttymxc1

.. END:code:3:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:3:3

Interpretation and next action
==============================

.. END:section:3:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Disconnect the previous source before changing modes.

.. START:section:3:4

Verification record
===================

.. END:section:3:4

.. START:table:3:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "RuggedBoard P4 is a true RS232 interface, so the converter is not needed in this mode."
   "Diagnostic output or observation", "ls -l /dev/ttymxc1"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:3:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  04
