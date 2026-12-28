.. _serial-access-and-handover:

==========================
Serial access and handover
==========================

.. START:section:4:0

.. END:section:4:0

.. START:section:4:1

Technical background
====================

.. END:section:4:1

The ST-LINK virtual COM port is used for receiver diagnostics. Membership in dialout takes effect after a new login session.

.. START:section:4:2

Preparation and execution
=========================

.. END:section:4:2

Confirm the actual device node before opening minicom.

.. START:code:4:2:1

.. code-block:: console

   $ id; ls -l /dev/ttyACM*

.. END:code:4:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:4:3

Interpretation and next action
==============================

.. END:section:4:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Confirm the actual device node before opening minicom.

.. START:section:4:4

Verification record
===================

.. END:section:4:4

.. START:table:4:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The ST-LINK virtual COM port is used for receiver diagnostics."
   "Diagnostic output or observation", "id; ls -l /dev/ttyACM*"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:4:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.
