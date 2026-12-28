.. _voltage-domain-separation:

=========================
Voltage domain separation
=========================

.. START:section:1:0

.. END:section:1:0

.. START:section:1:1

Technical background
====================

.. END:section:1:1

The STM32 UART uses 3.3 V logic, whereas the DWIN interface is RS232. The MAX3232 performs the required electrical conversion.

.. START:section:1:2

Preparation and execution
=========================

.. END:section:1:2

Never connect the STM32 UART directly to the RS232 terminal.

Verify the display terminal pinout and supply from its specification.

.. START:section:1:3

Interpretation and next action
==============================

.. END:section:1:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Never connect the STM32 UART directly to the RS232 terminal.

.. START:section:1:4

Verification record
===================

.. END:section:1:4

.. START:table:1:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The STM32 UART uses 3.3 V logic, whereas the DWIN interface is RS232."
   "Diagnostic output or observation", "Verify the display terminal pinout and supply from its specification."
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:1:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  02
