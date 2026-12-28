.. _host-toolchain-inventory:

========================
Host toolchain inventory
========================

.. START:section:1:0

.. END:section:1:0

.. START:section:1:1

Technical background
====================

.. END:section:1:1

The ARM bare-metal compiler builds Cortex-M4 firmware; it is not the Linux application compiler. Python runs the web console and utility scripts.

.. START:section:1:2

Preparation and execution
=========================

.. END:section:1:2

Check the tools before downloading the SDK.

.. START:code:1:2:1

.. code-block:: console

   $ command -v arm-none-eabi-gcc python3 cmake make git

.. END:code:1:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:1:3

Interpretation and next action
==============================

.. END:section:1:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Check the tools before downloading the SDK.

.. START:section:1:4

Verification record
===================

.. END:section:1:4

.. START:table:1:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The ARM bare-metal compiler builds Cortex-M4 firmware; it is not the Linux application compiler."
   "Diagnostic output or observation", "command -v arm-none-eabi-gcc python3 cmake make git"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:1:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  02
