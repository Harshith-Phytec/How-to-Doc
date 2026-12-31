.. _application_guide-39-linux-and-cortex-m4-communication-using-rpmsg-project-adaptation:

==================
Project adaptation
==================

.. START:section:3:0

.. END:section:3:0

.. START:section:3:1

Technical background
====================

.. END:section:3:1

The supplied apply_to_sdk.sh copies Wiegand sources into the RPMsg echo example and changes its CMake inputs. The script itself is not included in the uploaded guide.

.. START:section:3:2

Preparation and execution
=========================

.. END:section:3:2

Review the actual script and changes before building.

.. START:code:3:2:1

.. code-block:: console

   $ ls -l ~/gate/gate_system_38bit_direct/imx8mmini/m4_firmware

.. END:code:3:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:3:3

Interpretation and next action
==============================

.. END:section:3:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Review the actual script and changes before building.

.. START:section:3:4

Verification record
===================

.. END:section:3:4

.. START:table:3:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The supplied apply_to_sdk.sh copies Wiegand sources into the RPMsg echo example and changes its CMake inputs."
   "Diagnostic output or observation", "ls -l ~/gate/gate_system_38bit_direct/imx8mmini/m4_firmware"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:3:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  04
