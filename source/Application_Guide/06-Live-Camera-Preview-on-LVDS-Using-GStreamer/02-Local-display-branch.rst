.. _local-display-branch:

====================
Local display branch
====================

.. START:section:1:0

.. END:section:1:0

.. START:section:1:1

Technical background
====================

.. END:section:1:1

The pipeline splits converted camera frames into an encoding branch and a local preview branch. G2D handles display conversion and scaling; ximagesink presents the image to the desktop.

.. START:section:1:2

Preparation and execution
=========================

.. END:section:1:2

Confirm that the desktop is running before testing preview.

.. START:code:1:2:1

.. code-block:: console

   $ echo "$DISPLAY"; gst-inspect-1.0 ximagesink

.. END:code:1:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:1:3

Interpretation and next action
==============================

.. END:section:1:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Confirm that the desktop is running before testing preview.

.. START:section:1:4

Verification record
===================

.. END:section:1:4

.. START:table:1:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The pipeline splits converted camera frames into an encoding branch and a local preview branch."
   "Diagnostic output or observation", "echo ""$DISPLAY""; gst-inspect-1.0 ximagesink"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:1:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  02
