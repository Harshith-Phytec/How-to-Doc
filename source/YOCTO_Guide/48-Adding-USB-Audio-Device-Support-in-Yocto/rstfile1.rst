.. START:section:0:0

Adding USB Audio Device Support in Yocto
========================================

.. END:section:0:0

.. START:section:0:1

Purpose and scope
=================

.. END:section:0:1

.. START:main_content:0:1

This guide describes how to integrate USB audio support into a PHYTEC Yocto image and verify playback or capture using a USB Audio Class device. Successful operation depends on the USB host controller, device compatibility, kernel configuration, ALSA support and the selected audio application.

.. END:main_content:0:1

.. START:section:0:2

Customer questions covered
==========================

.. END:section:0:2

.. START:list:0:2:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["How do I enable USB audio playback and capture on a PHYTEC target?", "Which kernel driver and ALSA userspace utilities are required?", "How do I identify a USB microphone or speaker after connection?", "How do I verify playback, recording and mixer controls?"]}

- How do I enable USB audio playback and capture on a PHYTEC target?
- Which kernel driver and ALSA userspace utilities are required?
- How do I identify a USB microphone or speaker after connection?
- How do I verify playback, recording and mixer controls?

.. END:list:0:2:0

.. START:section:0:3

Before you start
================

.. END:section:0:3

.. START:list:0:3:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["A working PHYTEC Yocto build environment and the correct initialized build directory.", "Record the exact BSP tag/manifest, MACHINE, DISTRO, kernel version and image target.", "Confirm that the carrier board provides a usable USB host port and sufficient power for the USB audio device.", "Use a USB Audio Class-compliant device where possible; vendor-specific devices may need additional support.", "Check the board audio and USB documentation for connector routing, host mode and power limitations."]}

- A working PHYTEC Yocto build environment and the correct initialized build directory.
- Record the exact BSP tag/manifest, MACHINE, DISTRO, kernel version and image target.
- Confirm that the carrier board provides a usable USB host port and sufficient power for the USB audio device.
- Use a USB Audio Class-compliant device where possible; vendor-specific devices may need additional support.
- Check the board audio and USB documentation for connector routing, host mode and power limitations.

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

   $ bitbake-layers show-recipes | grep -Ei 'alsa-utils|alsa-lib'
   $ bitbake -s | grep -Ei 'alsa|pulseaudio|pipewire'

.. END:code:0:4:3

Recipe names and runtime package names are not always identical. Confirm availability, branch compatibility and package splitting before using a package name.

Add the package through a customer layer
----------------------------------------

For a maintained product, use a customer layer and an image append. Example directory structure:

.. START:code:0:4:7

.. code-block:: console

   meta-customer/
       recipes-core/
           images/
               <verified-image-recipe>.bbappend
   Example package integration (replace the placeholder with the verified runtime package):
   # Example image append for ALSA command-line testing
   IMAGE_INSTALL:append = " alsa-utils"

.. END:code:0:4:7

Confirm that BitBake applies the change
---------------------------------------

.. START:code:0:4:9

.. code-block:: console

   $ bitbake-layers show-appends | grep -A3 -B2 <image-recipe-name>
   $ bitbake -e <verified-image-target> | grep '^IMAGE_INSTALL='

.. END:code:0:4:9

Expected result: the customer .bbappend is listed and the expanded IMAGE_INSTALL contains the verified runtime package(s). If not, check the append filename, layer inclusion, recipe path and layer priority.

Build the recipe and image
--------------------------

.. START:code:0:4:12

.. code-block:: console

   $ bitbake <verified-recipe-name>
   $ bitbake <verified-image-target>

.. END:code:0:4:12

If BitBake fails, preserve the first meaningful error and inspect the task log path printed in the terminal. Avoid deleting tmp or sstate as a first troubleshooting step.

.. START:section:0:10

Expected result and target verification
=======================================

.. END:section:0:10

.. START:main_content:0:10

Flash the generated image using the procedure documented for the exact PHYTEC BSP release. Boot the target and run the relevant checks below. Substitute actual device, service and endpoint names reported by the target.

.. END:main_content:0:10

.. START:code:0:10:0

.. code-block:: console

   # Check USB enumeration and kernel messages
   lsusb
   dmesg | grep -Ei 'usb|audio|snd'
   
   # Check ALSA cards and devices
   cat /proc/asound/cards
   aplay -l
   arecord -l
   amixer scontrols
   
   # Playback and capture examples
   aplay <test-file.wav>
   arecord -d 5 <recorded-file.wav>

.. END:code:0:10:0

A successful BitBake build is not sufficient by itself. Confirm the package is present in the image manifest and that the feature works with the intended peripheral or network endpoint.

.. START:section:0:11

Common symptoms and corrective actions
======================================

.. END:section:0:11

.. START:table:0:11:0

.. csv-table::
   :header: "Symptom", "What to check / corrective action"

   "USB audio device is not listed by lsusb", "Check USB host port, cable, power, controller initialization and kernel USB host support."
   "USB device appears but no ALSA card is created", "Check snd-usb-audio kernel configuration/module and dmesg output."
   "Playback reports device busy or unavailable", "Check selected card/device, other audio processes and ALSA device configuration."
   "No audible output", "Check speaker/headphone connection, device volume, mixer controls and selected PCM device."
   "Recording is silent or distorted", "Check capture source, microphone gain, sample format, rate and channel configuration."

.. END:table:0:11:0

.. START:section:0:9

AM62x Board: How to Use the Feature
===================================

.. END:section:0:9

AM62x commands
--------------

.. START:code:0:9:1

.. code-block:: console

   lsusb
   cat /proc/asound/cards
   aplay -l
   arecord -l
   
   # Example playback using the device number reported by aplay -l
   aplay -D plughw:<card>,<device> <test.wav>
   
   # Example recording
   arecord -D plughw:<card>,<device> -f cd -d 5 <capture.wav>

.. END:code:0:9:1
