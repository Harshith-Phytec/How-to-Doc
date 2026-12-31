.. START:section:0:0

Adding Firewall Support in Yocto
================================

.. END:section:0:0

.. START:section:0:1

Purpose and scope
=================

.. END:section:0:1

.. START:main_content:0:1

This guide describes how to integrate Linux firewall capabilities into a PHYTEC Yocto image and verify packet-filtering rules on the target. The implementation may use nftables or iptables depending on kernel support, userspace packages and product policy. Firewall rules must be designed and tested to avoid blocking required management or application traffic.

.. END:main_content:0:1

.. START:section:0:2

Customer questions covered
==========================

.. END:section:0:2

.. START:list:0:2:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["How do I add firewall functionality to a Yocto image?", "Should the product use nftables or iptables?", "How do I configure and persist firewall rules across reboot?", "How do I verify allowed and blocked network traffic?"]}

- How do I add firewall functionality to a Yocto image?
- Should the product use nftables or iptables?
- How do I configure and persist firewall rules across reboot?
- How do I verify allowed and blocked network traffic?

.. END:list:0:2:0

.. START:section:0:3

Before you start
================

.. END:section:0:3

.. START:main_content:0:3

|  A working PHYTEC Yocto build environment and the correct initialized build directory.
|  Record the exact BSP tag/manifest, MACHINE, DISTRO, kernel version and image target.
|  Confirm the kernel netfilter options and userspace firewall framework supported by the selected BSP.
|  Identify required product services, management access, network interfaces and permitted ports before writing rules.
|  Maintain console or out-of-band recovery access while testing rules so remote access is not accidentally blocked.

.. END:main_content:0:3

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

   $ bitbake-layers show-recipes | grep -Ei 'nftables|iptables'
   $ bitbake -s | grep -Ei 'nftables|iptables'

.. END:code:0:4:3

Add the package through a customer layer
----------------------------------------

For a maintained product, use a customer layer and an image append. Example directory structure:

.. START:code:0:4:5

.. code-block:: console

   meta-customer/
       recipes-core/
           images/
               <verified-image-recipe>.bbappend
   Example package integration (replace the placeholder with the verified runtime package):
   # Example only: add the selected firewall userspace package
   IMAGE_INSTALL:append = " <verified-firewall-package>"
   Do not edit the vendor image recipe directly. Confirm override syntax against the active Yocto branch and existing PHYTEC metadata.

.. END:code:0:4:5

Confirm that BitBake applies the change
---------------------------------------

.. START:code:0:4:7

.. code-block:: console

   $ bitbake-layers show-appends | grep -A3 -B2 <image-recipe-name>
   $ bitbake -e <verified-image-target> | grep '^IMAGE_INSTALL='

.. END:code:0:4:7

Expected result: the customer .bbappend is listed and the expanded IMAGE_INSTALL contains the verified runtime package(s). If not, check the append filename, layer inclusion, recipe path and layer priority.

Build the recipe and image
--------------------------

.. START:code:0:4:10

.. code-block:: console

   $ bitbake <verified-recipe-name>
   $ bitbake <verified-image-target>

.. END:code:0:4:10

If BitBake fails, preserve the first meaningful error and inspect the task log path printed in the terminal. Avoid deleting tmp or sstate as a first troubleshooting step.

.. START:section:0:5

Expected result and target verification
=======================================

.. END:section:0:5

.. START:main_content:0:5

Flash the generated image using the procedure documented for the exact PHYTEC BSP release. Boot the target and run the relevant checks below. Substitute actual device, service and endpoint names reported by the target.

.. END:main_content:0:5

.. START:code:0:5:0

.. code-block:: console

   # Check installed firewall tools
   command -v nft
   command -v iptables
   
   # Inspect active rules using the selected framework
   nft list ruleset
   iptables -S
   iptables -L -n -v
   
   # Inspect service state if a firewall service is provided
   systemctl status nftables

.. END:code:0:5:0

A successful BitBake build is not sufficient by itself. Confirm the package is present in the image manifest and that the feature works with the intended peripheral or network endpoint.

.. START:section:0:6

Common symptoms and corrective actions
======================================

.. END:section:0:6

.. START:table:0:6:0

.. csv-table::
   :header: "Symptom", "What to check / corrective action"

   "Firewall command is not found", "Verify the correct userspace package was added and installed in the image."
   "Rules cannot be applied", "Check kernel netfilter configuration, privileges, table/chain syntax and framework compatibility."
   "SSH or application access is lost", "Use serial console recovery; review default policy, interface, source address and allowed ports."
   "Rules disappear after reboot", "Configure a supported rule-loading service or product startup mechanism and verify its enablement."
   "Traffic behaves differently than expected", "Inspect rule order, counters, connection tracking, interface matching and any other active firewall manager."

.. END:table:0:6:0

.. START:section:0:7

Information to collect for PHYTEC support
=========================================

.. END:section:0:7

.. START:list:0:7:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Board/SOM and carrier-board revision; network topology and interface names.", "Exact BSP release/tag/manifest, MACHINE, DISTRO, kernel version and image target.", "Selected firewall framework, package names, kernel configuration and rule-loading service.", "Sanitized output of nft list ruleset or iptables -S/-L, plus relevant logs.", "Expected traffic policy, test source/destination addresses and ports; remove credentials and sensitive network data."]}

- Board/SOM and carrier-board revision; network topology and interface names.
- Exact BSP release/tag/manifest, MACHINE, DISTRO, kernel version and image target.
- Selected firewall framework, package names, kernel configuration and rule-loading service.
- Sanitized output of nft list ruleset or iptables -S/-L, plus relevant logs.
- Expected traffic policy, test source/destination addresses and ports; remove credentials and sensitive network data.

.. END:list:0:7:0

.. START:section:0:8

AM62x Board: How to Use the Feature
===================================

.. END:section:0:8

| **AM62x commands**
| # Inspect network interfaces and routes
| *ip addr show*
| *ip route*
| # nftables inspection (if nftables is installed)
| *nft list ruleset*

| # iptables inspection (if iptables is installed)
| *iptables -S*
|  *iptables -L -n -v*
| # Check firewall service and logs where applicable
| *systemctl status nftables*
| *journalctl -u nftables --no-pager*
