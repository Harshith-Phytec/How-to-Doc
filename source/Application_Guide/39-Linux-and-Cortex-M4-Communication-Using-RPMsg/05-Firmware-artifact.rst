.. _application_guide-39-linux-and-cortex-m4-communication-using-rpmsg-firmware-artifact:

=================
Firmware artifact
=================

.. START:section:4:0

.. END:section:4:0

.. START:section:4:1

Technical background
====================

.. END:section:4:1

The expected output is rpmsg_lite_str_echo_rtos_imxcm4.elf in armgcc/release. An ELF file must be copied to the target firmware directory before remoteproc can load it.

.. START:section:4:2

Preparation and execution
=========================

.. END:section:4:2

Check the artifact type and preserve a checksum for deployment.

.. START:code:4:2:1

.. code-block:: console

   $ find ~/imx8mmini_mcu -name rpmsg_lite_str_echo_rtos_imxcm4.elf

.. END:code:4:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:4:3

Interpretation and next action
==============================

.. END:section:4:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Check the artifact type and preserve a checksum for deployment.

.. START:section:4:4

Verification record
===================

.. END:section:4:4

.. START:table:4:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "The expected output is rpmsg_lite_str_echo_rtos_imxcm4.elf in armgcc/release."
   "Diagnostic output or observation", "find ~/imx8mmini_mcu -name rpmsg_lite_str_echo_rtos_imxcm4.elf"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:4:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.
