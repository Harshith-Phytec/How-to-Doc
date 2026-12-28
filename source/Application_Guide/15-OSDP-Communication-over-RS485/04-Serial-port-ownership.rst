.. _serial-port-ownership:

=====================
Serial port ownership
=====================

.. START:section:3:0

.. END:section:3:0

.. START:section:3:1

Technical background
====================

.. END:section:3:1

The RuggedBoard uses ttymxc5 for RS485 and ttymxc1 for the display. Older programs may hold the same display port.

.. START:section:3:2

Preparation and execution
=========================

.. END:section:3:2

Check port availability before launching the controller.

.. START:code:3:2:1

.. code-block:: console

   $ ls -l /dev/ttymxc*; ps | grep imx6ul

.. END:code:3:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:3:3

Interpretation and next action
==============================

.. END:section:3:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Check port availability before launching the controller.

.. START:section:3:4

Verification record
===================

.. END:section:3:4

.. START:table:3:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The RuggedBoard uses ttymxc5 for RS485 and ttymxc1 for the display."
   "Diagnostic output or observation", "ls -l /dev/ttymxc*; ps | grep imx6ul"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:3:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  04
