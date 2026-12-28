.. START:section:0:0

Adding Bluetooth Support in Yocto
=================================

.. END:section:0:0

.. START:section:0:1

Purpose and scope
=================

.. END:section:0:1

.. START:main_content:0:1

Bluetooth Classic and/or BLE support through BlueZ. Actual radio support depends on the SOM/module, carrier-board wiring, controller firmware and kernel configuration. This guide demonstrates a customer-layer integration workflow. The example commands are starting points and must be checked against the exact PHYTEC BSP checkout before product use.

.. END:main_content:0:1

.. START:section:0:2

Customer questions covered
==========================

.. END:section:0:2

.. START:list:0:2:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["How do I check whether bluez5 is already available in my BSP?", "Which layer, kernel option, firmware or hardware dependency is required?", "How do I add the required runtime package(s) to a PHYTEC image without modifying vendor layers?", "How do I build the image and verify the feature on the target?"]}

- How do I check whether bluez5 is already available in my BSP?
- Which layer, kernel option, firmware or hardware dependency is required?
- How do I add the required runtime package(s) to a PHYTEC image without modifying vendor layers?
- How do I build the image and verify the feature on the target?

.. END:list:0:2:0

.. START:section:0:3

Before you start
================

.. END:section:0:3

.. START:main_content:0:3

| A working PHYTEC Yocto build environment and the correct initialized build directory.
| Record the exact BSP tag/manifest, MACHINE, DISTRO, kernel version and image target. The AM62x PD23.2.1/Kirkstone values above are a reference example, not a universal setting.
| Use meta-openembedded/meta-virtualization/meta-browser or vendor layers only when their branch matches the BSP Yocto series.
| Keep product-specific changes in a customer layer; back up local.conf and bblayers.conf before editing.
| Confirm that the physical peripheral/module and required carrier-board routing are present.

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

   $ bitbake-layers show-recipes | grep -Ei 'bluez|firmware'
   $ bitbake -s | grep -Ei 'bluez|firmware'

.. END:code:0:4:4

If the recipe is missing, inspect the PHYTEC release notes and the OpenEmbedded Layer Index for the exact Kirkstone branch. Do not add a layer from a different series or copy a recipe from a newer release without porting and validating it.

Add the package through a customer layer
----------------------------------------

For a maintained product, create an image append in the customer layer. The example directory structure is:

.. START:code:0:4:8

.. code-block:: bash

   meta-customer/
   └── recipes-core/
       └── images/
           └── <verified-image-recipe>.bbappend

.. END:code:0:4:8

Example package integration (check each package name and whether it is split into subpackages in the selected BSP):

.. START:code:0:4:10

.. code-block:: bash

   # Example image append; add firmware package only after identifying the controller
   IMAGE_INSTALL:append = " bluez5"

   # Optional tools may be split into a separate package in the selected recipe.
   # Inspect pkgdata / image manifest before adding bluez5-noinst-tools or other names.

.. code-block:: console

   $ bitbake <verified-image-target>

.. END:code:0:4:10

For Kirkstone, colon override syntax is normally used. Confirm the syntax against the active branch and existing PHYTEC metadata. Keep the leading space inside IMAGE_INSTALL:append. Do not edit the vendor image recipe directly.

Confirm that BitBake applies the change
---------------------------------------

.. START:code:0:4:13

.. code-block:: console

   $ bitbake-layers show-appends | grep -A3 -B2 <image-recipe-name>
   $ bitbake -e <verified-image-target> | grep "^IMAGE_INSTALL="
   $ bitbake-layers show-recipes | grep -i <recipe-search-term>

.. END:code:0:4:13

Expected result: the customer .bbappend is listed and the expanded IMAGE_INSTALL contains the verified runtime package(s). If not, check the append filename, layer inclusion, recipe path and layer priority.

Build the recipe and image
--------------------------

.. START:code:0:4:16

.. code-block:: console

   $ bitbake <verified-recipe-name>
   $ bitbake <verified-image-target>

.. END:code:0:4:16

If BitBake fails, preserve the first meaningful error and inspect the task log path printed in the terminal. Avoid deleting tmp or sstate as a first troubleshooting step.

.. START:section:0:5

Feature-specific configuration and example
==========================================

.. END:section:0:5

.. START:main_content:0:5

Apply the following feature checks on the AM62x example. Hardware-specific items must be checked against the PHYTEC carrier-board manual and the exact BSP release:

.. END:main_content:0:5

.. START:list:0:5:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Confirm the selected hardware includes a Bluetooth controller and identify UART/USB transport and firmware requirements.", "Search the BSP for bluez5 and any vendor firmware package.", "Check kernel Bluetooth, rfkill and transport drivers in the BSP configuration."]}

- Confirm the selected hardware includes a Bluetooth controller and identify UART/USB transport and firmware requirements.
- Search the BSP for bluez5 and any vendor firmware package.
- Check kernel Bluetooth, rfkill and transport drivers in the BSP configuration.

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

   $ rfkill list
   $ hciconfig -a 2>/dev/null || bluetoothctl list
   $ systemctl status bluetooth.service
   $ bluetoothctl show
   $ bluetoothctl power on
   $ bluetoothctl scan on

.. END:code:0:6:0

A successful BitBake build is not sufficient by itself. Confirm that the package is present in the image manifest, the expected kernel device/service is detected, and the feature works with the intended peripheral or network endpoint.

.. START:section:0:7

Common symptoms and corrective actions
======================================

.. END:section:0:7

.. START:table:0:7:0

.. csv-table::
   :header: "Symptom", "What to check / corrective action"

   "No controller", "verify hardware population, UART/USB transport, device tree and firmware."
   "Controller blocked", "inspect rfkill state and platform policy."
   "Pairing fails", "check BlueZ logs, remote-device mode and RF environment."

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

.. START:main_content:0:9

| **AM62x radio hardware**
| The phyBOARD-Lyra AM62x board must have a Bluetooth-capable radio/module connected through the interface supported by that hardware design (commonly UART or USB). Confirm the exact module, antenna, firmware and device-tree configuration from the kit documentation; software packages alone cannot add missing radio hardware.
| **Build and deploy**
| Add the verified BlueZ runtime package(s) and any module-specific firmware package to the customer image append. Verify the kernel transport driver and firmware are present in the BSP. Build and flash the image using the matching PHYTEC release instructions.
| **Use it on the target**
| Boot the board, check that the controller appears, unblock it if necessary, then use bluetoothctl to power on, scan and pair with a test device. Pair only with an authorized device and follow the device-specific pairing workflow.
| **AM62x commands**
|  rfkill list
| bluetoothctl list
| bluetoothctl show
| systemctl status bluetooth.service
| bluetoothctl power on
| bluetoothctl scan on
| # In bluetoothctl: pair <device-mac> ; trust <device-mac> ; connect <device-mac>
| **Deployment checklist**
|     • Confirm the board and carrier revision, BSP tag/manifest, MACHINE and image target before building.
|     • Check that the required recipe, runtime package, kernel driver, firmware and device-tree support are present and branch-compatible.
|     • Build the intended image, verify the generated manifest, and flash using the official PHYTEC instructions for this BSP release.
|     • Run the target-side checks and test the actual peripheral/network/display path. Record logs and exact versions for support.
| Hardware-specific note: AM62x SoC capability does not guarantee that a peripheral is populated or routed on every carrier-board revision. Verify the PHYTEC hardware manual and schematics before concluding that a missing device is a software issue.

.. END:main_content:0:9
