.. _startup-sequencing:

==================
Startup sequencing
==================

.. START:section:2:0

.. END:section:2:0

.. START:section:2:1

Technical background
====================

.. END:section:2:1

Start the board broker and M4 service, then the board application, controller and laptop server in the documented order. Open the STM32 console for Wiegand diagnostics.

.. START:section:2:2

Preparation and execution
=========================

.. END:section:2:2

Do not treat optional automatic startup units as validated.

.. START:code:2:2:1

.. code-block:: console

   $ systemctl status mosquitto m4-wiegand.service

.. END:code:2:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:2:3

Interpretation and next action
==============================

.. END:section:2:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Do not treat optional automatic startup units as validated.

.. START:section:2:4

Verification record
===================

.. END:section:2:4

.. START:table:2:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "Start the board broker and M4 service, then the board application, controller and laptop server in the documented order."
   "Diagnostic output or observation", "systemctl status mosquitto m4-wiegand.service"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:2:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  03
