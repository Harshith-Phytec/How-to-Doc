.. _hardware-encoding-concept:

=========================
Hardware encoding concept
=========================

.. START:section:1:0

.. END:section:1:0

.. START:section:1:1

Technical background
====================

.. END:section:1:1

H.264 compresses video before network transmission. The VPU performs encoding in hardware; the CPU still handles other pipeline operations such as Bayer conversion.

.. START:section:1:2

Preparation and execution
=========================

.. END:section:1:2

Check the vendor encoder element rather than assuming any H.264 encoder uses hardware.

.. START:code:1:2:1

.. code-block:: console

   $ gst-inspect-1.0 vpuenc_h264

.. END:code:1:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:1:3

Interpretation and next action
==============================

.. END:section:1:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Check the vendor encoder element rather than assuming any H.264 encoder uses hardware.

.. START:section:1:4

Verification record
===================

.. END:section:1:4

.. START:table:1:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "H.264 compresses video before network transmission."
   "Diagnostic output or observation", "gst-inspect-1.0 vpuenc_h264"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:1:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  02
