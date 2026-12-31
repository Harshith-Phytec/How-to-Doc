.. _application_guide-39-linux-and-cortex-m4-communication-using-rpmsg-sdk-version-and-components:

==========================
SDK version and components
==========================

.. START:section:1:0

.. END:section:1:0

.. START:section:1:1

Technical background
====================

.. END:section:1:1

The project uses PHYTEC MCUXpresso SDK tag v2.13.0-phy2 with FreeRTOS, RPMsg-Lite and CMSIS dependencies. The tag matters because examples and build layouts can change.

.. START:section:1:2

Preparation and execution
=========================

.. END:section:1:2

Record the checked-out revision before applying project changes.

.. START:code:1:2:1

.. code-block:: console

   $ git -C ~/imx8mmini_mcu/mcuxsdk rev-parse HEAD

.. END:code:1:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:1:3

Interpretation and next action
==============================

.. END:section:1:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Record the checked-out revision before applying project changes.

.. START:section:1:4

Verification record
===================

.. END:section:1:4

.. START:table:1:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The project uses PHYTEC MCUXpresso SDK tag v2.13.0-phy2 with FreeRTOS, RPMsg-Lite and CMSIS dependencies."
   "Diagnostic output or observation", "git -C ~/imx8mmini_mcu/mcuxsdk rev-parse HEAD"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:1:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  02
