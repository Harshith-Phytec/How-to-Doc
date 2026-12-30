.. _address-plan:

============
Address plan
============

.. START:section:1:0

.. END:section:1:0

.. START:section:1:1

Technical background
====================

.. END:section:1:1

The direct link uses 192.168.10.1/24 on the laptop and 192.168.10.2/24 on Polis. A gateway is not required for communication within this subnet.

.. START:section:1:2

Preparation and execution
=========================

.. END:section:1:2

Check that another active interface does not use the same subnet.

.. START:code:1:2:1

.. code-block:: console

   $ ip -br address; ip route

.. END:code:1:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:1:3

Interpretation and next action
==============================

.. END:section:1:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Check that another active interface does not use the same subnet.

.. START:section:1:4

Verification record
===================

.. END:section:1:4

.. START:table:1:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The direct link uses 192.168.10.1/24 on the laptop and 192.168.10.2/24 on Polis."
   "Diagnostic output or observation", "ip -br address; ip route"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:1:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  02
