.. _receiver-project-setup:

======================
Receiver project setup
======================

.. START:section:1:0

.. END:section:1:0

.. START:section:1:1

Technical background
====================

.. END:section:1:1

The NUCLEO-F446RE project uses USART1 for the display and USART2 for the ST-LINK console. PA0 and PA1 receive the two Wiegand lines.

.. START:section:1:2

Preparation and execution
=========================

.. END:section:1:2

Keep the board selection and generated project configuration with the source.

Verify USART1 and USART2 are configured for 115200 8N1.

.. START:section:1:3

Interpretation and next action
==============================

.. END:section:1:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Keep the board selection and generated project configuration with the source.

.. START:section:1:4

Verification record
===================

.. END:section:1:4

.. START:table:1:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The NUCLEO-F446RE project uses USART1 for the display and USART2 for the ST-LINK console."
   "Diagnostic output or observation", "Verify USART1 and USART2 are configured for 115200 8N1."
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:1:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  02
