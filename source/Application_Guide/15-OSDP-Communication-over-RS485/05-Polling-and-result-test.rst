.. _polling-and-result-test:

=======================
Polling and result test
=======================

.. START:section:4:0

.. END:section:4:0

.. START:section:4:1

Technical background
====================

.. END:section:4:1

The guide expects the CP to poll the PD and the selected test employee result to appear on the display. Byte activity alone does not establish valid protocol exchange.

.. START:section:4:2

Preparation and execution
=========================

.. END:section:4:2

Check A/B polarity, ground and port configuration if polls remain zero.

.. START:code:4:2:1

.. code-block:: console

   $ cd /opt/gate; python3 imx6ul_cp.py

.. END:code:4:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:4:3

Interpretation and next action
==============================

.. END:section:4:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Check A/B polarity, ground and port configuration if polls remain zero.

.. START:section:4:4

Verification record
===================

.. END:section:4:4

.. START:table:4:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The guide expects the CP to poll the PD and the selected test employee result to appear on the display."
   "Diagnostic output or observation", "cd /opt/gate; python3 imx6ul_cp.py"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:4:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.
