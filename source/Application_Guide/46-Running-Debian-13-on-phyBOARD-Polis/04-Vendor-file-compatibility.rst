.. _vendor-file-compatibility:

=========================
Vendor file compatibility
=========================

.. START:section:3:0

.. END:section:3:0

.. START:section:3:1

Technical background
====================

.. END:section:3:1

The ignore-existing merge preserves Debian files, which can also leave incompatible libraries in place. Kernel modules must match the running kernel and multimedia plugins must load successfully.

.. START:section:3:2

Preparation and execution
=========================

.. END:section:3:2

Check the running system after boot rather than assuming a successful copy proves compatibility.

.. START:code:3:2:1

.. code-block:: console

   $ uname -r; ls /lib/modules; gst-inspect-1.0 vpuenc_h264

.. END:code:3:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:3:3

Interpretation and next action
==============================

.. END:section:3:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Check the running system after boot rather than assuming a successful copy proves compatibility.

.. START:section:3:4

Verification record
===================

.. END:section:3:4

.. START:table:3:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The ignore-existing merge preserves Debian files, which can also leave incompatible libraries in place."
   "Diagnostic output or observation", "uname -r; ls /lib/modules; gst-inspect-1.0 vpuenc_h264"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:3:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  04
