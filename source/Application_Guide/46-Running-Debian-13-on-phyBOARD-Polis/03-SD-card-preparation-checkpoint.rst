.. _sd-card-preparation-checkpoint:

==============================
SD card preparation checkpoint
==============================

.. START:section:2:0

.. END:section:2:0

.. START:section:2:1

Technical background
====================

.. END:section:2:1

Identify the removable disk by size and model. The root partition is not the whole disk. Never run a destructive write against an unverified device.

.. START:section:2:2

Preparation and execution
=========================

.. END:section:2:2

Confirm the root partition is mounted at the intended directory before extracting files.

findmnt /mnt/sdroot; df -h /mnt/sdroot

.. START:section:2:3

Interpretation and next action
==============================

.. END:section:2:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Confirm the root partition is mounted at the intended directory before extracting files.

.. START:section:2:4

Verification record
===================

.. END:section:2:4

.. START:table:2:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "Identify the removable disk by size and model."
   "Diagnostic output or observation", "findmnt /mnt/sdroot; df -h /mnt/sdroot"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:2:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  03
