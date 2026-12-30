.. _interface-inventory:

===================
Interface inventory
===================

.. START:section:2:0

.. END:section:2:0

.. START:section:2:1

Technical background
====================

.. END:section:2:1

The Ethernet link carries MQTT and RTSP. RS485 carries OSDP, while D0 and D1 carry Wiegand. RS232 connects the selected controller to the display.

.. START:section:2:2

Preparation and execution
=========================

.. END:section:2:2

Check connector names against the board revision and label both ends of each cable.

Record the connector, voltage domain and destination for each interface.

.. START:section:2:3

Interpretation and next action
==============================

.. END:section:2:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Check connector names against the board revision and label both ends of each cable.

.. START:section:2:4

Verification record
===================

.. END:section:2:4

.. START:table:2:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The Ethernet link carries MQTT and RTSP."
   "Diagnostic output or observation", "Record the connector, voltage domain and destination for each interface."
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:2:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  03
