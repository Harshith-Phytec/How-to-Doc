.. _capture-device-discovery:

========================
Capture device discovery
========================

.. START:section:3:0

.. END:section:3:0

.. START:section:3:1

Technical background
====================

.. END:section:3:1

A video device node alone does not prove it belongs to VM017. Identify the device through V4L2 and inspect the advertised formats.

.. START:section:3:2

Preparation and execution
=========================

.. END:section:3:2

Use the node reported by the device listing.

v4l2-ctl --list-devices; ls -l /dev/video*

.. START:section:3:3

Interpretation and next action
==============================

.. END:section:3:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Use the node reported by the device listing.

.. START:section:3:4

Verification record
===================

.. END:section:3:4

.. START:table:3:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "A video device node alone does not prove it belongs to VM017."
   "Diagnostic output or observation", "v4l2-ctl --list-devices; ls -l /dev/video*"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:3:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  04
