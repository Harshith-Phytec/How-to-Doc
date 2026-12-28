.. START:section:0:0

Adding CAN Bus Utilities Support in Yocto
=========================================

.. END:section:0:0

.. START:section:0:1

Purpose and scope
=================

.. END:section:0:1

.. START:main_content:0:1

| How do I install CAN utilities and test communication through a supported CAN interface?
| This guide provides a customer-support workflow to check availability, integrate software, build an image, validate the feature on the target and collect diagnostics.

.. END:main_content:0:1

.. START:section:0:2

Prerequisites
=============

.. END:section:0:2

.. START:list:0:2:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Confirm board/module, carrier-board revision, BSP release and manifest revision.", "Use layers from the same Yocto series as the PHYTEC BSP; do not mix release branches.", "Back up local.conf, bblayers.conf and customer-layer changes before editing.", "Build as a normal non-root user and ensure adequate free disk space.", "Confirm the required hardware/peripheral is physically present and supported."]}

- Confirm board/module, carrier-board revision, BSP release and manifest revision.
- Use layers from the same Yocto series as the PHYTEC BSP; do not mix release branches.
- Back up local.conf, bblayers.conf and customer-layer changes before editing.
- Build as a normal non-root user and ensure adequate free disk space. 
- Confirm the required hardware/peripheral is physically present and supported.

.. END:list:0:2:0

.. START:section:0:3

Check recipe and package availability
=====================================

.. END:section:0:3

.. START:main_content:0:3

Initialize the build environment using the script supplied with your BSP. Then inspect the enabled layers and recipe index:

.. END:main_content:0:3

.. START:code:0:3:0

.. code-block:: console

   $ source <BSP-build-environment-script>
   $ bitbake-layers show-layers
   $ bitbake-layers show-recipes | grep -Ei 'can-utils'
   $ bitbake -s | grep -Ei 'can-utils'

.. END:code:0:3:0

If no recipe is listed, check the PHYTEC release notes and the OpenEmbedded Layer Index for a layer compatible with the exact Yocto series. Do not assume a package exists or add a guessed layer.

.. START:section:0:4

Integrate the feature into the image
====================================

.. END:section:0:4

.. START:main_content:0:4

For a quick evaluation, add the verified runtime package name to the build configuration. For a maintained customer solution, place the change in a customer image recipe, packagegroup or .bbappend rather than modifying vendor layers.

.. END:main_content:0:4

.. START:code:0:4:0

.. code-block:: bash

   # Example only: replace with the verified package and image names
   IMAGE_INSTALL:append = " <verified-package-name>"

.. code-block:: console

   $ bitbake <verified-image-target>

.. END:code:0:4:0

.. START:section:0:5

Feature-specific considerations
===============================

.. END:section:0:5

.. START:list:0:5:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Software utilities do not provide the physical CAN transceiver; verify controller, transceiver, wiring and termination.", "Confirm device tree/kernel SocketCAN support and configure bitrate to match the bus."]}

- Software utilities do not provide the physical CAN transceiver; verify controller, transceiver, wiring and termination.
- Confirm device tree/kernel SocketCAN support and configure bitrate to match the bus.

.. END:list:0:5:0

.. START:section:0:6

Build and verify on the target
==============================

.. END:section:0:6

.. START:main_content:0:6

Build the BSP's documented image target, deploy it using the release-specific flashing procedure, boot the board and collect the following baseline information:

.. END:main_content:0:6

.. START:code:0:6:0

.. code-block:: console

   $ uname -a
   $ cat /etc/os-release
   $ dmesg | tail -n 80
   $ systemctl --failed
   $ ip -details link show
   $ ip link set can0 up type can bitrate <bitrate>
   $ candump can0

.. END:code:0:6:0

Successful verification means the expected package is installed, the relevant device/service is detected, and the intended operation works. A successful image build alone does not prove that the hardware feature is functional.

.. START:section:0:7

Common symptoms and troubleshooting
===================================

.. END:section:0:7

.. START:table:0:7:0

.. csv-table::
   :header: "Symptom", "Checks / action"

   "Recipe or package not found", "Check enabled layers, release branch and actual recipe/package split name."
   "Build task fails", "Inspect the task log path reported by BitBake; identify the first meaningful error and missing dependency."
   "Package is absent from target", "Check IMAGE_INSTALL, package split name and image manifest."
   "Package installed but feature unavailable", "Check hardware, kernel driver, firmware, device tree, permissions and service logs."
   "Feature works manually but not after reboot", "Check service enablement, startup ordering, user permissions and persistent configuration."

.. END:table:0:7:0

.. START:section:0:8

Information to collect for PHYTEC support
=========================================

.. END:section:0:8

.. START:list:0:8:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Board/module, carrier-board revision and exact BSP release/manifest revision.", "MACHINE, DISTRO, image target and relevant configuration (remove passwords, tokens and private keys).", "Exact BitBake command, complete error output and failing task log.", "Image manifest and output of the target-side verification commands.", "dmesg, service status and reproducible steps.", "Peripheral manufacturer/model and connection details, where applicable."]}

-  Board/module, carrier-board revision and exact BSP release/manifest revision.
-  MACHINE, DISTRO, image target and relevant configuration (remove passwords, tokens and private keys).
-  Exact BitBake command, complete error output and failing task log.
-  Image manifest and output of the target-side verification commands.
-  dmesg, service status and reproducible steps.
-  Peripheral manufacturer/model and connection details, where applicable.

.. END:list:0:8:0

.. START:section:0:9

Release-specific notes
======================

.. END:section:0:9

.. START:main_content:0:9

Use the PHYTEC BSP manual and release notes for the exact board and release as the primary reference. Package names and service names in this guide are examples to verify, not guaranteed names for every BSP. Keep customer-specific changes in a separate layer and record the changes made.

.. END:main_content:0:9

.. START:section:0:10

AM62x Board: How to Use CAN Bus Utilities
=========================================

.. END:section:0:10

| **AM62x hardware and device-tree checks**
| Before testing CAN, confirm the exact PHYTEC module, carrier-board revision and BSP release. The AM62x SoC provides M_CAN controllers, but usable interfaces depend on carrier-board routing, CAN transceiver circuitry, device tree and kernel configuration.

Check the interfaces detected by Linux:

| *ip link show*
|  *ip -details link show*
| Look for the CAN interface name reported by the board. Do not assume that the interface is named can0; use the name shown by ip link. If no CAN interface appears, check the board device tree, M_CAN driver configuration, kernel log and physical transceiver support.

Check kernel messages:

*dmesg | grep -Ei 'm_can|can'*

| **Adding CAN utilities to the Yocto image**
| Check whether the can-utils recipe is available in the enabled layers:

| *bitbake-layers show-recipes can-utils*
| If available, add the verified package name to the product image or customer package group. For a temporary evaluation, an image configuration may use:

| *IMAGE_INSTALL:append = " can-utils"*
| Build the image using the target used by the BSP:

| *bitbake <your-image-target>*
| After booting the updated image, verify that the utilities are installed:

| *which candump*
| *which cansend*
| *which cangen*

| **Configuring the CAN interface**
| Use the interface name discovered on the target. The following example assumes can0 and a nominal bitrate of 500 kbit/s. Set the bitrate to match the connected CAN network and peer device.

| *ip link set can0 down*
| *ip link set can0 type can bitrate 500000*
| *ip link set can0 up*
| *ip -details link show can0*

| **Receiving CAN frames with candump**
| Start a receive monitor on the target:

| *candump can0*
| Send a test frame from another CAN node configured with the same bitrate:

| *cansend can0 123#DEADBEEF*
| A received frame should be displayed by candump. The example uses CAN identifier 0x123 and four data bytes. A second active CAN node is normally required for a meaningful bus test; a disconnected interface or incorrect termination can prevent communication.

| **Generating test traffic with cangen**
| For an isolated test bench only, generate CAN traffic from a connected test node:

| *cangen can0*
| Stop the generator with Ctrl+C. Do not generate arbitrary frames on a live vehicle or production control network.

| **Useful diagnostics**
| *ip -details -statistics link show can0*
| *dmesg | grep -Ei 'can|m_can'*
| If the interface is missing, verify device-tree status, kernel driver support and board routing. If no frames are received, verify the transceiver, CAN_H/CAN_L wiring, common ground where required, termination, bitrate and that another node is active. If the interface enters BUS-OFF, inspect error counters and resolve the physical-layer or bitrate problem before restarting it.
