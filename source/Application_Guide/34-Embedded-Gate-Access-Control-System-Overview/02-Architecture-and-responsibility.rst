.. _architecture-and-responsibility:

===============================
Architecture and responsibility
===============================

.. START:section:1:0

.. END:section:1:0

.. START:section:1:1

Technical background
====================

.. END:section:1:1

Separate the video path from the access decision path. The laptop provides the operator console; Polis hosts the broker and video server; the downstream controller decides access.

.. START:section:1:2

Preparation and execution
=========================

.. END:section:1:2

Identify the decision maker in each mode before investigating a failed display.

Map the camera, network, and serial links on the reference diagram.

.. START:section:1:3

Interpretation and next action
==============================

.. END:section:1:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Identify the decision maker in each mode before investigating a failed display.

.. START:section:1:4

Verification record
===================

.. END:section:1:4

.. START:table:1:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "Separate the video path from the access decision path."
   "Diagnostic output or observation", "Map the camera, network, and serial links on the reference diagram."
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:1:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  02
