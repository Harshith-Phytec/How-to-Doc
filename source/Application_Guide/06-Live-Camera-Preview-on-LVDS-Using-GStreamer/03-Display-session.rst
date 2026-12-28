.. _display-session:

===============
Display session
===============

.. START:section:2:0

.. END:section:2:0

.. START:section:2:1

Technical background
====================

.. END:section:2:1

The guide runs the program in a terminal on the board desktop. SSH sessions may not inherit the display environment; the documented --display :0 option selects the local display.

.. START:section:2:2

Preparation and execution
=========================

.. END:section:2:2

A display authorization error is different from a camera error.

.. START:code:2:2:1

.. code-block:: console

   $ ls /tmp/.X11-unix; gst-inspect-1.0 imxvideoconvert_g2d

.. END:code:2:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:2:3

Interpretation and next action
==============================

.. END:section:2:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. A display authorization error is different from a camera error.

.. START:section:2:4

Verification record
===================

.. END:section:2:4

.. START:table:2:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The guide runs the program in a terminal on the board desktop."
   "Diagnostic output or observation", "ls /tmp/.X11-unix; gst-inspect-1.0 imxvideoconvert_g2d"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:2:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  03
