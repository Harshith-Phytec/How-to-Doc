.. START:section:0:0

Adding ALSA Audio Support in Yocto
==================================

.. END:section:0:0

.. START:section:0:1

Purpose and scope
=================

.. END:section:0:1

.. START:main_content:0:1

ALSA userspace audio utilities for playback, capture and mixer configuration. Usable audio also requires a supported codec/audio path, kernel driver, device tree and correct board routing. This guide demonstrates a customer-layer integration workflow. The example commands are starting points and must be checked against the exact PHYTEC BSP checkout before product use.

.. END:main_content:0:1

.. START:section:0:2

Customer questions covered
==========================

.. END:section:0:2

.. START:list:0:2:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["How do I check whether alsa-utils is already available in my BSP?", "Which layer, kernel option, firmware or hardware dependency is required?", "How do I add the required runtime package(s) to a PHYTEC image without modifying vendor layers?", "How do I build the image and verify the feature on the target?"]}

- How do I check whether alsa-utils is already available in my BSP?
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

   $ bitbake-layers show-recipes | grep -i alsa-utils
   $ bitbake -s | grep -Ei 'alsa|pulseaudio|pipewire'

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

   # Example image append for ALSA command-line testing
   IMAGE_INSTALL:append = " alsa-utils"

.. code-block:: console

   $ bitbake <verified-image-target>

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

.. START:list:0:5:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Identify the board audio codec, amplifier, connector and supported audio path from the hardware documentation.", "Check kernel ALSA/SoC driver and device-tree configuration for the exact carrier board.", "Search for alsa-utils and confirm which runtime packages are generated."]}

- Identify the board audio codec, amplifier, connector and supported audio path from the hardware documentation.
- Check kernel ALSA/SoC driver and device-tree configuration for the exact carrier board.
- Search for alsa-utils and confirm which runtime packages are generated.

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

   $ cat /proc/asound/cards
   $ aplay -l
   $ arecord -l
   $ amixer scontrols
   $ alsamixer
   $ aplay <test-file.wav>

.. END:code:0:6:0

A successful BitBake build is not sufficient by itself. Confirm that the package is present in the image manifest, the expected kernel device/service is detected, and the feature works with the intended peripheral or network endpoint.

.. START:section:0:7

Common symptoms and corrective actions
======================================

.. END:section:0:7

.. START:table:0:7:0

.. csv-table::
   :header: "Symptom", "What to check / corrective action"

   "No sound card", "check kernel driver, device tree, codec reset/clock and dmesg."
   "Sound card present but silent", "inspect mixer mute/volume and physical speaker/amplifier path."
   "Playback unsupported", "check WAV encoding, sample rate and selected PCM device."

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

| **AM62x audio hardware**
| Identify the actual audio path on the phyBOARD-Lyra kit: onboard codec/audio connector, HDMI audio if supported by the display path, or a compatible USB audio adapter. The available sound card depends on the carrier-board design, codec, device tree and kernel driver.
| **Build and deploy**
| Check the BSP kernel configuration and device tree for the relevant audio codec/DAI path. Add verified ALSA utilities (for example, alsa-utils) to the customer image append. Rebuild and flash the image.
| **Use it on the target**
| Boot the board and list sound cards and playback devices. Select the correct card/device, unmute the required mixer controls, then play a test WAV file. If no sound card appears, investigate codec detection, device-tree routing, clocks and amplifier enable signals before changing packages.
| AM62x commands
| cat /proc/asound/cards
| aplay -l
| arecord -l
| amixer -c 0 scontrols
| alsamixer -c 0
| aplay -D plughw:0,0 <test.wav>
| **Deployment checklist**
|     • Confirm the board and carrier revision, BSP tag/manifest, MACHINE and image target before building.
|     • Check that the required recipe, runtime package, kernel driver, firmware and device-tree support are present and branch-compatible.
|     • Build the intended image, verify the generated manifest, and flash using the official PHYTEC instructions for this BSP release.
|     • Run the target-side checks and test the actual peripheral/network/display path. Record logs and exact versions for support.
| Hardware-specific note: AM62x SoC capability does not guarantee that a peripheral is populated or routed on every carrier-board revision. Verify the PHYTEC hardware manual and schematics before concluding that a missing device is a software issue.
