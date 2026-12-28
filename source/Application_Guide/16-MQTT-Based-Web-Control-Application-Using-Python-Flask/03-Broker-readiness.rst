.. _broker-readiness:

================
Broker readiness
================

.. START:section:2:0

.. END:section:2:0

.. START:section:2:1

Technical background
====================

.. END:section:2:1

Mosquitto runs on the target and listens on the documented MQTT port 1883. The project configuration is copied from gate.conf.

.. START:section:2:2

Preparation and execution
=========================

.. END:section:2:2

Inspect the actual configuration for authentication and binding before use beyond the isolated network.

.. START:code:2:2:1

.. code-block:: console

   $ systemctl status mosquitto; ss -lnt | grep 1883

.. END:code:2:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:2:3

Interpretation and next action
==============================

.. END:section:2:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Inspect the actual configuration for authentication and binding before use beyond the isolated network.

.. START:section:2:4

Verification record
===================

.. END:section:2:4

.. START:table:2:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "Mosquitto runs on the target and listens on the documented MQTT port 1883."
   "Diagnostic output or observation", "systemctl status mosquitto; ss -lnt | grep 1883"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:2:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  03
