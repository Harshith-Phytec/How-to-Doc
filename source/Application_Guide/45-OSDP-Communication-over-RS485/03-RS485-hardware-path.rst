.. _rs485-hardware-path:

===================
RS485 hardware path
===================

.. START:section:2:0

.. END:section:2:0

.. START:section:2:1

Technical background
====================

.. END:section:2:1

Polis X9 pins 7, 8 and 9 connect to RuggedBoard P9 pins 5, 4 and 3 respectively. The S1 switch must route UART1 to RS485.

.. START:section:2:2

Preparation and execution
=========================

.. END:section:2:2

The exact S1 positions remain unconfirmed; consult the hardware manual.

Verify the switch and wiring with power removed.

.. START:section:2:3

Interpretation and next action
==============================

.. END:section:2:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. The exact S1 positions remain unconfirmed; consult the hardware manual.

.. START:section:2:4

Verification record
===================

.. END:section:2:4

.. START:table:2:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "Polis X9 pins 7, 8 and 9 connect to RuggedBoard P9 pins 5, 4 and 3 respectively."
   "Diagnostic output or observation", "Verify the switch and wiring with power removed."
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:2:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  03
