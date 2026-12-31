.. _interrupt-ownership:

===================
Interrupt ownership
===================

.. START:section:2:0

.. END:section:2:0

.. START:section:2:1

Technical background
====================

.. END:section:2:1

The supplied main.c defines interrupt handlers itself. Enabling duplicate generated EXTI handlers can produce linker errors.

.. START:section:2:2

Preparation and execution
=========================

.. END:section:2:2

Inspect the actual source and build log before changing interrupt configuration.

Search the project for EXTI0_IRQHandler and EXTI1_IRQHandler.

.. START:section:2:3

Interpretation and next action
==============================

.. END:section:2:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Inspect the actual source and build log before changing interrupt configuration.

.. START:section:2:4

Verification record
===================

.. END:section:2:4

.. START:table:2:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The supplied main.c defines interrupt handlers itself."
   "Diagnostic output or observation", "Search the project for EXTI0_IRQHandler and EXTI1_IRQHandler."
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:2:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  03
