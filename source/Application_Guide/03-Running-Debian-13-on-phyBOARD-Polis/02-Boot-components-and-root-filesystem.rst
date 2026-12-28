.. _boot-components-and-root-filesystem:

===================================
Boot components and root filesystem
===================================

.. START:section:1:0

.. END:section:1:0

.. START:section:1:1

Technical background
====================

.. END:section:1:1

The PHYTEC image supplies boot files, kernel and device trees. Debian supplies the userspace; the merge adds missing vendor files. This is a project-specific combination, not a generic supported Debian BSP.

.. START:section:1:2

Preparation and execution
=========================

.. END:section:1:2

Check the exact image filename and keep the original image for recovery.

.. START:code:1:2:1

.. code-block:: console

   $ lsblk -o NAME,SIZE,FSTYPE,MOUNTPOINTS,MODEL

.. END:code:1:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:1:3

Interpretation and next action
==============================

.. END:section:1:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Check the exact image filename and keep the original image for recovery.

.. START:section:1:4

Verification record
===================

.. END:section:1:4

.. START:table:1:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The PHYTEC image supplies boot files, kernel and device trees."
   "Diagnostic output or observation", "lsblk -o NAME,SIZE,FSTYPE,MOUNTPOINTS,MODEL"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:1:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  02
