.. _display-verification:

====================
Display verification
====================

.. START:section:4:0

.. END:section:4:0

.. START:section:4:1

Technical background
====================

.. END:section:4:1

The STM32 SENT message means the UART accepted bytes, not that the display rendered them. The guide explicitly leaves the final MAX3232 display update unconfirmed.

.. START:section:4:2

Preparation and execution
=========================

.. END:section:4:2

Observe the physical display and use the optional readback probe where supported.

On RuggedBoard: cd /opt/gate; python3 imx6ul_cp.py --demo granted

.. START:section:4:3

Interpretation and next action
==============================

.. END:section:4:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Observe the physical display and use the optional readback probe where supported.

.. START:section:4:4

Verification record
===================

.. END:section:4:4

.. START:table:4:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The STM32 SENT message means the UART accepted bytes, not that the display rendered them."
   "Diagnostic output or observation", "On RuggedBoard: cd /opt/gate; python3 imx6ul_cp.py --demo granted"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:4:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.
