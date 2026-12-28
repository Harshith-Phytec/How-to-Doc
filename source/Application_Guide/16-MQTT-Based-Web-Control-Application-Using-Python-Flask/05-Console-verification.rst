.. _console-verification:

====================
Console verification
====================

.. START:section:4:0

.. END:section:4:0

.. START:section:4:1

Technical background
====================

.. END:section:4:1

Launch the server using the virtual environment and broker address. Open the local console and confirm the board link before submitting a test employee.

.. START:section:4:2

Preparation and execution
=========================

.. END:section:4:2

The uploaded guide does not include the Flask routes or MQTT topic definitions; inspect the source before documenting them.

.. START:code:4:2:1

.. code-block:: console

   $ python3 gate_server.py --broker-host 192.168.10.2

.. END:code:4:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:4:3

Interpretation and next action
==============================

.. END:section:4:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. The uploaded guide does not include the Flask routes or MQTT topic definitions; inspect the source before documenting them.

.. START:section:4:4

Verification record
===================

.. END:section:4:4

.. START:table:4:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "Launch the server using the virtual environment and broker address."
   "Diagnostic output or observation", "python3 gate_server.py --broker-host 192.168.10.2"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:4:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.
