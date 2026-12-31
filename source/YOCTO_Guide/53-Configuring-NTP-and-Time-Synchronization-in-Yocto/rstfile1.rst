.. START:section:0:0

Configuring NTP and Time Synchronization in Yocto
=================================================

.. END:section:0:0

.. START:section:0:1

Purpose and scope
=================

.. END:section:0:1

.. START:main_content:0:1

This guide describes how to add and configure network time synchronization on a PHYTEC Yocto target. The implementation may use systemd-timesyncd, chrony or another time client supported by the selected BSP. The correct choice depends on the image configuration, init system, product requirements and network environment.

.. END:main_content:0:1

.. START:section:0:2

Customer questions covered
==========================

.. END:section:0:2

.. START:list:0:2:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["How do I enable network time synchronization in a Yocto image?", "Which NTP client is available in the selected PHYTEC BSP?", "How do I configure NTP servers and verify synchronization?", "How do I troubleshoot incorrect system time or synchronization failures?"]}

- How do I enable network time synchronization in a Yocto image?
- Which NTP client is available in the selected PHYTEC BSP?
- How do I configure NTP servers and verify synchronization?
- How do I troubleshoot incorrect system time or synchronization failures?

.. END:list:0:2:0

.. START:section:0:3

Before you start
================

.. END:section:0:3

.. START:list:0:3:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["A working PHYTEC Yocto build environment and the correct initialized build directory.", "Record the exact BSP tag/manifest, MACHINE, DISTRO, init system and image target.", "Confirm whether the image uses systemd and whether a time synchronization client is already installed.", "Ensure the target has network connectivity and access to the configured NTP server (typically UDP port 123).", "Check product requirements for trusted/internal NTP servers, offline startup and RTC availability."]}

- A working PHYTEC Yocto build environment and the correct initialized build directory.
- Record the exact BSP tag/manifest, MACHINE, DISTRO, init system and image target.
- Confirm whether the image uses systemd and whether a time synchronization client is already installed.
- Ensure the target has network connectivity and access to the configured NTP server (typically UDP port 123).
- Check product requirements for trusted/internal NTP servers, offline startup and RTC availability.

.. END:list:0:3:0

.. START:section:0:4

Step-by-step procedure
======================

.. END:section:0:4

Initialize and identify the active build
----------------------------------------

Run the BSP-provided environment setup command from the build workspace. The script name differs between PHYTEC releases; use the one delivered with your checkout.

.. START:code:0:4:1

.. code-block:: console

   cd <your-bsp-workspace>
   source <BSP-build-environment-script>
   bitbake-layers show-layers
   bitbake -e <verified-image-target> | grep -E '^(MACHINE|DISTRO|IMAGE_BASENAME)='

.. END:code:0:4:1

Check recipe and package availability
-------------------------------------

Search the active BSP metadata for the relevant recipe(s):

.. START:code:0:4:3

.. code-block:: console

   $ bitbake-layers show-recipes | grep -Ei 'systemd|chrony|ntp'
   $ bitbake -s | grep -Ei 'chrony|ntp|timesync'

.. END:code:0:4:3

Recipe names and runtime package names are not always identical. Confirm availability, branch compatibility and package splitting before using a package name.

Add the package through a customer layer
----------------------------------------

For a maintained product, use a customer layer and an image append. Example directory structure:

.. START:code:0:4:6

.. code-block:: console

   meta-customer/
       recipes-core/
           images/
               <verified-image-recipe>.bbappend
   Example package integration (replace the placeholder with the verified runtime package):
   # Example only: add the selected, verified NTP client package
   IMAGE_INSTALL:append = " <verified-ntp-client-package>"

.. END:code:0:4:6

Confirm that BitBake applies the change
---------------------------------------

.. START:code:0:4:8

.. code-block:: console

   $ bitbake-layers show-appends | grep -A3 -B2 <image-recipe-name>
   $ bitbake -e <verified-image-target> | grep '^IMAGE_INSTALL='

.. END:code:0:4:8

Expected result: the customer .bbappend is listed and the expanded IMAGE_INSTALL contains the verified runtime package(s). If not, check the append filename, layer inclusion, recipe path and layer priority.

Build the recipe and image
--------------------------

.. START:code:0:4:11

.. code-block:: console

   $ bitbake <verified-recipe-name>
   $ bitbake <verified-image-target>

.. END:code:0:4:11

If BitBake fails, preserve the first meaningful error and inspect the task log path printed in the terminal. Avoid deleting tmp or sstate as a first troubleshooting step.

.. START:section:0:7

Expected result and target verification
=======================================

.. END:section:0:7

.. START:main_content:0:7

Flash the generated image using the procedure documented for the exact PHYTEC BSP release. Boot the target and run the relevant checks below. Substitute actual device, service and endpoint names reported by the target.

.. END:main_content:0:7

.. START:code:0:7:0

.. code-block:: console

   # Check current system time
    date
   
   # Check service status (use the service that is installed)
   systemctl status systemd-timesyncd
   systemctl status chronyd
   
   # Inspect synchronization status where supported
   timedatectl status
   chronyc tracking
   chronyc sources -v

.. END:code:0:7:0

A successful BitBake build is not sufficient by itself. Confirm the package is present in the image manifest and that the feature works with the intended peripheral or network endpoint.

.. START:section:0:8

Common symptoms and corrective actions
======================================

.. END:section:0:8

.. START:table:0:8:0

.. csv-table::
   :header: "Symptom", "What to check / corrective action"

   "System time remains incorrect", "Check selected NTP client, service state, configured server and network connectivity."
   "NTP server cannot be reached", "Check routing, DNS, firewall policy and UDP port 123 access."
   "Service unit is not found", "Verify which time client is installed and the actual service unit name in the BSP."
   "Time resets after power cycle", "Check RTC hardware, RTC driver/device tree and boot-time clock policy."
   "Time jumps unexpectedly", "Check for multiple time clients, incorrect RTC time, timezone display and server configuration."

.. END:table:0:8:0

.. START:section:0:9

Information to collect for PHYTEC support
=========================================

.. END:section:0:9

.. START:list:0:9:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Board/SOM and carrier-board revision; RTC presence if applicable.", "Exact BSP release/tag/manifest, MACHINE, DISTRO, init system and image target.", "Installed time-client package and service unit name.", "Output of date, timedatectl status, service status and relevant journal logs.", "Configured NTP server details (redact internal-sensitive information if required) and network topology."]}

- Board/SOM and carrier-board revision; RTC presence if applicable.
- Exact BSP release/tag/manifest, MACHINE, DISTRO, init system and image target.
- Installed time-client package and service unit name.
- Output of date, timedatectl status, service status and relevant journal logs.
- Configured NTP server details (redact internal-sensitive information if required) and network topology.

.. END:list:0:9:0

.. START:section:0:10

AM62x Board: How to Use the Feature
===================================

.. END:section:0:10

AM62x commands
--------------

.. START:code:0:10:0

.. code-block:: console

   # Network checks
   ip addr show
   ip route
   
   # Time and synchronization status
    date
   timedatectl status
   
   # For chrony-based images, if installed
   chronyc tracking
   chronyc sources -v
   
   # View service logs (select the service actually used)
   journalctl -u systemd-timesyncd --no-pager
   journalctl -u chronyd --no-pager

.. END:code:0:10:0
