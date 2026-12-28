.. _host-connection-profile:

=======================
Host connection profile
=======================

.. START:section:2:0

.. END:section:2:0

.. START:section:2:1

Technical background
====================

.. END:section:2:1

NetworkManager associates the static address with a named Ethernet profile. Replace INTERFACE with the actual wired interface, not a wireless interface.

.. START:section:2:2

Preparation and execution
=========================

.. END:section:2:2

Check the active profile and carrier before diagnosing IP problems.

.. START:code:2:2:1

.. code-block:: console

   $ nmcli device status; nmcli connection show --active

.. END:code:2:2:1

Run the diagnostic on the machine responsible for this interface or application. Commands containing a project path assume the earlier installation steps have been completed. Capture the complete output, including errors, before proceeding.

.. START:section:2:3

Interpretation and next action
==============================

.. END:section:2:3

Compare the observation with the expected behavior described in the main procedure. If it differs, isolate this stage before changing the next subsystem. Check the active profile and carrier before diagnosing IP problems.

.. START:section:2:4

Verification record
===================

.. END:section:2:4

.. START:table:2:4:0

.. csv-table::
   :header: "Evidence to capture", "Acceptance criterion"
   :align: center
   :class: align-center

   "Configuration / setup", "NetworkManager associates the static address with a named Ethernet profile."
   "Diagnostic output or observation", "nmcli device status; nmcli connection show --active"
   "Result and follow-up", "Record actual output, pass / fail / not run, and any corrective action."

.. END:table:2:4:0

Validation note: This workshop is an additional diagnostic procedure derived from the project guide. Its results must be recorded on the actual bench; no new hardware test is claimed.

PRACTICAL WORKSHOP  /  03
