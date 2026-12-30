.. START:section:0:0

Adding CCID Smart Card Reader Support in Yocto
==============================================

.. END:section:0:0

.. START:section:0:1

Purpose and scope
=================

.. END:section:0:1

.. START:main_content:0:1

USB CCID smart-card reader support using PC/SC middleware. The reader must be CCID-compliant and supported by the selected kernel USB stack and userspace driver. This guide demonstrates a customer-layer integration workflow. The example commands are starting points and must be checked against the exact PHYTEC BSP checkout before product use.

.. END:main_content:0:1

.. START:section:0:2

Customer questions covered
==========================

.. END:section:0:2

.. START:list:0:2:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["How do I check whether pcsc-lite ccid is already available in my BSP?", "Which layer, kernel option, firmware or hardware dependency is required?", "How do I add the required runtime package(s) to a PHYTEC image without modifying vendor layers?", "How do I build the image and verify the feature on the target?"]}

- How do I check whether pcsc-lite ccid is already available in my BSP?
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

   $ bitbake-layers show-recipes | grep -Ei 'pcsc|ccid'
   $ bitbake -s | grep -Ei 'pcsc|ccid'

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

.. END:code:0:4:7

Example package integration (check each package name and whether it is split into subpackages in the selected BSP):

.. START:code:0:4:9

.. code-block:: bash

   # Example image append
   IMAGE_INSTALL:append = " pcsc-lite ccid pcsc-tools usbutils"

   # Build the product image

.. code-block:: console

   $ bitbake <verified-image-target>

   # If the service is not enabled by the package, inspect its unit name first
   $ systemctl list-unit-files | grep -i pcsc

.. END:code:0:4:9

For Kirkstone, colon override syntax is normally used. Confirm the syntax against the active branch and existing PHYTEC metadata. Keep the leading space inside IMAGE_INSTALL:append. Do not edit the vendor image recipe directly.

Confirm that BitBake applies the change
---------------------------------------

.. START:code:0:4:12

.. code-block:: console

   $ bitbake-layers show-appends | grep -A3 -B2 <image-recipe-name>
   $ bitbake -e <verified-image-target> | grep "^IMAGE_INSTALL="
   $ bitbake-layers show-recipes | grep -i <recipe-search-term>

.. END:code:0:4:12

Expected result: the customer .bbappend is listed and the expanded IMAGE_INSTALL contains the verified runtime package(s). If not, check the append filename, layer inclusion, recipe path and layer priority.

Build the recipe and image
--------------------------

.. START:code:0:4:15

.. code-block:: console

   $ bitbake <verified-recipe-name>
   $ bitbake <verified-image-target>

.. END:code:0:4:15

If BitBake fails, preserve the first meaningful error and inspect the task log path printed in the terminal. Avoid deleting tmp or sstate as a first troubleshooting step.

.. START:section:0:5

Feature-specific configuration and example
==========================================

.. END:section:0:5

.. START:main_content:0:5

Apply the following feature checks on the AM62x example. Hardware-specific items must be checked against the PHYTEC carrier-board manual and the exact BSP release:

.. END:main_content:0:5

.. START:list:0:5:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["Check recipes for pcsc-lite, ccid and optional pcsc-tools in enabled layers.", "Confirm the reader enumerates over USB and that the kernel has USB host support.", "Decide whether the PC/SC daemon should start automatically or only when needed."]}

-  Check recipes for pcsc-lite, ccid and optional pcsc-tools in enabled layers.
-  Confirm the reader enumerates over USB and that the kernel has USB host support.
-  Decide whether the PC/SC daemon should start automatically or only when needed.

.. END:list:0:5:1

.. START:section:0:6

Expected result and target verification
=======================================

.. END:section:0:6

.. START:main_content:0:6

Flash the generated image using the procedure documented for the exact PHYTEC BSP release. Boot the target and run the checks below. Substitute the interface, service or device name actually reported by the target.

.. END:main_content:0:6

.. START:code:0:6:0

.. code-block:: console

   $ lsusb
   $ lsusb -t
   $ systemctl status pcscd.service
   $ pcsc_scan

.. END:code:0:6:0

A successful BitBake build is not sufficient by itself. Confirm that the package is present in the image manifest, the expected kernel device/service is detected, and the feature works with the intended peripheral or network endpoint.

.. START:section:0:7

Common symptoms and corrective actions
======================================

.. END:section:0:7

.. START:table:0:7:0

.. csv-table::
   :header: "Symptom", "What to check / corrective action"

   "Reader absent from lsusb", "check cable, port, power and USB host configuration."
   "Reader visible but no PC/SC reader", "check ccid package, pcscd logs and supported reader firmware."
   "Permission denied", "inspect udev rules and device-node permissions; do not solve by running the application as root."

.. END:table:0:7:0

.. START:section:0:8

Information to collect for PHYTEC support
=========================================

.. END:section:0:8

.. START:code:0:8:0

- Board/SOM and carrier-board revision; peripheral manufacturer and model.
- Exact BSP release/tag/manifest, MACHINE, DISTRO, kernel version and image target.
- Output of bitbake-layers show-layers, relevant show-recipes/show-appends and customer .bbappend.
- Complete BitBake error and failing task log; do not send only the final error line.
- Image manifest entry, target-side command output, dmesg and relevant systemd journal.
- Remove passwords, Wi-Fi keys, tokens, private keys and other credentials before sharing logs.

.. END:code:0:8:0

.. START:section:0:9

AM62x Board: How to Use the Feature
===================================

.. END:section:0:9

.. START:main_content:0:9

| **AM62x USB connection**
| Connect a USB CCID-compatible smart-card reader to a USB host port on the phyBOARD-Lyra carrier. Confirm the selected carrier-board USB port is configured for host mode and that the reader is supported by the Linux USB/CCID stack.
| **Build and deploy**
| Include the verified pcsc-lite daemon, CCID driver and optional pcsc-tools runtime packages in the customer image append. Build the intended image and flash it using the PHYTEC procedure. Do not assume optional package splits or service names without checking the active BSP.
| **Use it on the target**
| Insert a supported smart card. Check USB enumeration, start/enable pcscd only as appropriate for the image, then run pcsc_scan if pcsc-tools is installed. Confirm the reader and card are detected; this does not by itself validate a customer application or card credentials.
| **AM62x commands**
| lsusb
| lsusb -t
| dmesg | grep -Ei "usb|ccid|smart card" | tail -n 60
| systemctl status pcscd.service
| pcsc_scan
| **Deployment checklist**
|     • Confirm the board and carrier revision, BSP tag/manifest, MACHINE and image target before building.
|     • Check that the required recipe, runtime package, kernel driver, firmware and device-tree support are present and branch-compatible.
|     • Build the intended image, verify the generated manifest, and flash using the official PHYTEC instructions for this BSP release.
|     • Run the target-side checks and test the actual peripheral/network/display path. Record logs and exact versions for support.
| Hardware-specific note: AM62x SoC capability does not guarantee that a peripheral is populated or routed on every carrier-board revision. Verify the PHYTEC hardware manual and schematics before concluding that a missing device is a software issue.

.. END:main_content:0:9
