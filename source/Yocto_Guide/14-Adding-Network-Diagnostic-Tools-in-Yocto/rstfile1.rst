.. START:section:0:0

Adding Network Diagnostic Tools in Yocto
========================================

.. END:section:0:0

.. START:section:0:1

Purpose and scope
=================

.. END:section:0:1

.. START:main_content:0:1

Network troubleshooting utilities for interface status, routes, link settings, ping, traceroute and packet capture. Select tools according to product security and image-size requirements. This guide demonstrates a customer-layer integration workflow. The example commands are starting points and must be checked against the exact PHYTEC BSP checkout before product use.

.. END:main_content:0:1

.. START:section:0:2

Customer questions covered
==========================

.. END:section:0:2

.. START:list:0:2:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["How do I check whether iproute2 ethtool iputils is already available in my BSP?", "Which layer, kernel option, firmware or hardware dependency is required?", "How do I add the required runtime package(s) to a PHYTEC image without modifying vendor layers?", "How do I build the image and verify the feature on the target?"]}

- How do I check whether iproute2 ethtool iputils is already available in my BSP?
- Which layer, kernel option, firmware or hardware dependency is required?
- How do I add the required runtime package(s) to a PHYTEC image without modifying vendor layers?
- How do I build the image and verify the feature on the target?

.. END:list:0:2:0

.. START:section:0:3

Before you start
================

.. END:section:0:3

.. START:list:0:3:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["A working PHYTEC Yocto build environment and the correct initialized build directory.", "Record the exact BSP tag/manifest, MACHINE, DISTRO, kernel version and image target. The AM62x PD23.2.1/Kirkstone values above are a reference example, not a universal setting.", "Use meta-openembedded/meta-virtualization/meta-browser or vendor layers only when their branch matches the BSP Yocto series.", "Keep product-specific changes in a customer layer; back up local.conf and bblayers.conf before editing.", "Confirm that the physical peripheral/module and required carrier-board routing are present."]}

- A working PHYTEC Yocto build environment and the correct initialized build directory.
- Record the exact BSP tag/manifest, MACHINE, DISTRO, kernel version and image target. The AM62x PD23.2.1/Kirkstone values above are a reference example, not a universal setting.
- Use meta-openembedded/meta-virtualization/meta-browser or vendor layers only when their branch matches the BSP Yocto series.
- Keep product-specific changes in a customer layer; back up local.conf and bblayers.conf before editing.
- Confirm that the physical peripheral/module and required carrier-board routing are present.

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

   $ cd <your-bsp-workspace>
   $ source <BSP-build-environment-script>
   $ bitbake-layers show-layers
   $ bitbake-layers show-recipes | head -n 30
   $ bitbake -e <verified-image-target> | grep -E "^(MACHINE|DISTRO|IMAGE_BASENAME)="

.. END:code:0:4:1

Expected result: BitBake reports the intended layers and the expected machine/distro. If the environment is not initialized, stop and resolve the BSP setup before adding packages.

Check recipe and package availability
-------------------------------------

The following commands search for the relevant recipe(s). A recipe name and a runtime package name are not always identical; confirm the actual package split using the recipe metadata and generated pkgdata.

.. START:code:0:4:4

.. code-block:: console

   $ bitbake-layers show-recipes | grep -Ei 'iproute2|ethtool|iputils|traceroute|tcpdump'
   $ bitbake -s | grep -Ei 'iproute2|ethtool|iputils|traceroute|tcpdump'

.. END:code:0:4:4

If the recipe is missing, inspect the PHYTEC release notes and the OpenEmbedded Layer Index for the exact Kirkstone branch. Do not add a layer from a different series or copy a recipe from a newer release without porting and validating it.

Add the package through a customer layer
----------------------------------------

For a maintained product, create an image append in the customer layer. The example directory structure is:

.. START:code:0:4:7

.. code-block:: bash

   meta-customer/
   └── recipes-core/
       └── images/
           └── <verified-image-recipe>.bbappend

Example package integration (check each package name and whether it is split into subpackages in the selected BSP):

.. code-block:: bash

   # Example image append; remove tools not needed in the product
   IMAGE_INSTALL:append = " iproute2 ethtool iputils-ping traceroute"

.. code-block:: console

   $ bitbake <verified-image-target>

.. END:code:0:4:7

For Kirkstone, colon override syntax is normally used. Confirm the syntax against the active branch and existing PHYTEC metadata. Keep the leading space inside IMAGE_INSTALL:append. Do not edit the vendor image recipe directly.

Confirm that BitBake applies the change
---------------------------------------

.. START:code:0:4:10

.. code-block:: console

   $ bitbake-layers show-appends | grep -A3 -B2 <image-recipe-name>
   $ bitbake -e <verified-image-target> | grep "^IMAGE_INSTALL="
   $ bitbake-layers show-recipes | grep -i <recipe-search-term>

.. END:code:0:4:10

Expected result: the customer .bbappend is listed and the expanded IMAGE_INSTALL contains the verified runtime package(s). If not, check the append filename, layer inclusion, recipe path and layer priority.

Build the recipe and image
--------------------------

| bitbake <verified-recipe-name>
| bitbake <verified-image-target>

If BitBake fails, preserve the first meaningful error and inspect the task log path printed in the terminal. Avoid deleting tmp or sstate as a first troubleshooting step.

.. START:section:0:5

Feature-specific configuration and example
==========================================

.. END:section:0:5

.. START:main_content:0:5

Apply the following feature checks on the AM62x example. Hardware-specific items must be checked against the PHYTEC carrier-board manual and the exact BSP release:

.. END:main_content:0:5

.. START:list:0:5:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Check which tools are already included by the BSP image.", "Verify runtime package splits; for example, ping may be in iputils-ping rather than a package named iputils.", "Review tcpdump availability and security policy before including packet capture in production images."]}

- Check which tools are already included by the BSP image.
- Verify runtime package splits; for example, ping may be in iputils-ping rather than a package named iputils.
- Review tcpdump availability and security policy before including packet capture in production images.

.. END:list:0:5:0

.. START:section:0:6

Expected result and target verification
=======================================

.. END:section:0:6

.. START:main_content:0:6

Flash the generated image using the procedure documented for the exact PHYTEC BSP release. Boot the target and run the checks below. Substitute the interface, service or device name actually reported by the target.

.. END:main_content:0:6

.. START:code:0:6:0

.. code-block:: console

   $ ip -br link
   $ ip -br addr
   $ ip route
   $ ethtool <interface>
   $ ping -c 4 <gateway-ip>
   $ traceroute <destination>
   # Optional, if tcpdump is installed and capture is authorized
   $ tcpdump -i <interface> -c 50

.. END:code:0:6:0

A successful BitBake build is not sufficient by itself. Confirm that the package is present in the image manifest, the expected kernel device/service is detected, and the feature works with the intended peripheral or network endpoint.

.. START:section:0:7

Common symptoms and corrective actions
======================================

.. END:section:0:7

.. START:table:0:7:0

.. csv-table::
   :header: "Symptom", "What to check / corrective action"

   "No link", "check cable, switch port, PHY, device tree and driver logs."
   "IP but no route", "inspect DHCP/static config and routing table."
   "DNS failure", "test IP reachability separately and inspect resolver configuration."

.. END:table:0:7:0

.. START:section:0:8

Information to collect for PHYTEC support
=========================================

.. END:section:0:8

.. START:list:0:8:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Board/SOM and carrier-board revision; peripheral manufacturer and model.", "Exact BSP release/tag/manifest, MACHINE, DISTRO, kernel version and image target.", "Output of bitbake-layers show-layers, relevant show-recipes/show-appends and customer .bbappend.", "Complete BitBake error and failing task log; do not send only the final error line.", "Image manifest entry, target-side command output, dmesg and relevant systemd journal.", "Remove passwords, Wi-Fi keys, tokens, private keys and other credentials before sharing logs."]}

- Board/SOM and carrier-board revision; peripheral manufacturer and model.
- Exact BSP release/tag/manifest, MACHINE, DISTRO, kernel version and image target.
- Output of bitbake-layers show-layers, relevant show-recipes/show-appends and customer .bbappend.
- Complete BitBake error and failing task log; do not send only the final error line.
- Image manifest entry, target-side command output, dmesg and relevant systemd journal.
- Remove passwords, Wi-Fi keys, tokens, private keys and other credentials before sharing logs.

.. END:list:0:8:0

.. START:section:0:9

AM62x Board: How to Use the Feature
===================================

.. END:section:0:9

| **AM62x network connection**
| Connect the phyBOARD-Lyra Ethernet port to a known-good switch/router. Identify the actual interface name; do not assume it is eth0. Check link LEDs and the carrier-board Ethernet connector.
| **Build and deploy**
| Add only the verified network utility packages required for support (for example, iproute2, ethtool, iputils-ping, traceroute or tcpdump if available). Check package splits using bitbake-layers show-recipes and pkgdata. Rebuild and flash the image.
| **Use it on the target**
| Use ip to inspect interfaces and routes, ethtool to check link negotiation, ping to test reachability, and traceroute when installed. Use tcpdump only when packet capture is authorized and protect captures because they may contain sensitive information.
| **AM62x commands**
| *ip -br link*
| *ip -br addr*
| *ip route*
| *ethtool <ethernet-interface>*
| *ping -c 4 <gateway-ip>*
| *traceroute <destination>*
| # Optional and subject to approval:
| *tcpdump -i <ethernet-interface> -c 50*
