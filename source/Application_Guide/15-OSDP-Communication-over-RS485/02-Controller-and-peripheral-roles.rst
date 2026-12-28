.. _controller-and-peripheral-roles:

===============================
Controller and peripheral roles
===============================

.. START:section:1:0

.. END:section:1:0

.. START:section:1:1

Technical background
====================

.. END:section:1:1

Polis is the OSDP peripheral device and RuggedBoard is the controller. The controller polls the peripheral over RS485; the display uses a separate RS232 port.

.. START:section:1:2

Preparation and execution
=========================

.. END:section:1:2

Do not confuse the MQTT connection with the OSDP serial link.

Identify the PD and CP processes before starting the test.

.. START:section:1:3

Interpretation and next action
==============================

.. END:section:1:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Do not confuse the MQTT connection with the OSDP serial link.

.. START:section:1:4

Verification record
===================

.. END:section:1:4

.. START:table:1:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "Polis is the OSDP peripheral device and RuggedBoard is the controller."
   "Diagnostic output or observation", "Identify the PD and CP processes before starting the test."
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:1:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  02
