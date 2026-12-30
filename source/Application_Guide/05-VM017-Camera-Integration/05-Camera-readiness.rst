.. _camera-readiness:

================
Camera readiness
================

.. START:section:4:0

.. END:section:4:0

.. START:section:4:1

Technical background
====================

.. END:section:4:1

The guide reports approximately twenty seconds before the first frame. Separate initialization delay from a persistent capture failure.

.. START:section:4:2

Preparation and execution
=========================

.. END:section:4:2

Check the multimedia elements and kernel messages before restarting repeatedly.

.. START:code:4:2:1

.. code-block:: console

   $ gst-inspect-1.0 bayer2rgb; dmesg | tail -50

.. END:code:4:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:4:3

Interpretation and next action
==============================

.. END:section:4:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Check the multimedia elements and kernel messages before restarting repeatedly.

.. START:section:4:4

Verification record
===================

.. END:section:4:4

.. START:table:4:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The guide reports approximately twenty seconds before the first frame."
   "Diagnostic output or observation", "gst-inspect-1.0 bayer2rgb; dmesg | tail -50"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:4:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.
