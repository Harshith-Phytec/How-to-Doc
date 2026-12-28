.. _wiegand-display-wiring:

======================
Wiegand display wiring
======================

.. START:section:2:0

.. END:section:2:0

.. START:section:2:1

Technical background
====================

.. END:section:2:1

PA9 transmits to the MAX3232 TTL input. The RS232 output connects to DWIN RX; the optional return path supports the probe function.

.. START:section:2:2

Preparation and execution
=========================

.. END:section:2:2

Power the converter from 3.3 V and use common ground.

Inspect TX/RX direction and continuity with power removed.

.. START:section:2:3

Interpretation and next action
==============================

.. END:section:2:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Power the converter from 3.3 V and use common ground.

.. START:section:2:4

Verification record
===================

.. END:section:2:4

.. START:table:2:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "PA9 transmits to the MAX3232 TTL input."
   "Diagnostic output or observation", "Inspect TX/RX direction and continuity with power removed."
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:2:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  03
