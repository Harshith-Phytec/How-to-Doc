.. _cpu-and-throughput:

==================
CPU and throughput
==================

.. START:section:3:0

.. END:section:3:0

.. START:section:3:1

Technical background
====================

.. END:section:3:1

The reported CPU load drops from 99% to 45% of one core while frame rate increases from 1.0 to 22.4 fps. The camera rate limits the live stream.

.. START:section:3:2

Preparation and execution
=========================

.. END:section:3:2

Use the same CPU accounting method in repeat tests.

.. START:code:3:2:1

.. code-block:: console

   $ top -b -n 1; ps -eo pid,comm,%cpu --sort=-%cpu | head

.. END:code:3:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:3:3

Interpretation and next action
==============================

.. END:section:3:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Use the same CPU accounting method in repeat tests.

.. START:section:3:4

Verification record
===================

.. END:section:3:4

.. START:table:3:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The reported CPU load drops from 99% to 45% of one core while frame rate increases from 1.0 to 22.4 fps."
   "Diagnostic output or observation", "top -b -n 1; ps -eo pid,comm,%cpu --sort=-%cpu | head"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:3:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  04
