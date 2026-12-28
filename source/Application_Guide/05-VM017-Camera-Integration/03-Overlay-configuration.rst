.. _overlay-configuration:

=====================
Overlay configuration
=====================

.. START:section:2:0

.. END:section:2:0

.. START:section:2:1

Technical background
====================

.. END:section:2:1

The FIT image uses conf-prefixed overlay names. Preserve existing overlays when adding VM017 and RPMsg; a missing overlay may prevent the associated device from appearing.

.. START:section:2:2

Preparation and execution
=========================

.. END:section:2:2

Inspect the current boot environment before editing it.

.. START:code:2:2:1

.. code-block:: console

   $ grep "^overlays=" /boot/bootenv.txt

.. END:code:2:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:2:3

Interpretation and next action
==============================

.. END:section:2:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Inspect the current boot environment before editing it.

.. START:section:2:4

Verification record
===================

.. END:section:2:4

.. START:table:2:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The FIT image uses conf-prefixed overlay names."
   "Diagnostic output or observation", "grep ""^overlays="" /boot/bootenv.txt"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:2:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  03
