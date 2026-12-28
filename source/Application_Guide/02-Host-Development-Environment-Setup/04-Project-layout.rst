.. _project-layout:

==============
Project layout
==============

.. START:section:3:0

.. END:section:3:0

.. START:section:3:1

Technical background
====================

.. END:section:3:1

Keep the original ZIP and extract a working copy. The server, imx8mmini, imx6ul, stm32 and systemd directories correspond to different deployment targets.

.. START:section:3:2

Preparation and execution
=========================

.. END:section:3:2

Do not copy the entire host workspace onto every board.

.. START:code:3:2:1

.. code-block:: console

   $ find ~/gate/gate_system_38bit_direct -maxdepth 2 -type f

.. END:code:3:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:3:3

Interpretation and next action
==============================

.. END:section:3:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Do not copy the entire host workspace onto every board.

.. START:section:3:4

Verification record
===================

.. END:section:3:4

.. START:table:3:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "Keep the original ZIP and extract a working copy."
   "Diagnostic output or observation", "find ~/gate/gate_system_38bit_direct -maxdepth 2 -type f"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:3:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  04
