.. _first-boot-and-recovery:

=======================
First boot and recovery
=======================

.. START:section:4:0

.. END:section:4:0

.. START:section:4:1

Technical background
====================

.. END:section:4:1

The guide reports a Debian desktop boot but the BeagleBone service workarounds were validated on Debian 12. Apply only after diagnosing the corresponding failure on Debian 13.

.. START:section:4:2

Preparation and execution
=========================

.. END:section:4:2

Capture failed services and boot logs before modifying the card. Avoid enabling passwordless sudo for production.

.. START:code:4:2:1

.. code-block:: console

   $ systemctl --failed; journalctl -b -p err

.. END:code:4:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:4:3

Interpretation and next action
==============================

.. END:section:4:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Capture failed services and boot logs before modifying the card. Avoid enabling passwordless sudo for production.

.. START:section:4:4

Verification record
===================

.. END:section:4:4

.. START:table:4:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The guide reports a Debian desktop boot but the BeagleBone service workarounds were validated on Debian 12."
   "Diagnostic output or observation", "systemctl --failed; journalctl -b -p err"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:4:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.
