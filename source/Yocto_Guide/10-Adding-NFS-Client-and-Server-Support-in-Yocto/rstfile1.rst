.. START:section:0:0

Adding NFS Client and Server Support in Yocto
=============================================

.. END:section:0:0

.. START:section:0:1

Purpose and scope
=================

.. END:section:0:1

.. START:main_content:0:1

| How do I mount an NFS share from the target, or provide NFS service where supported?
| This guide provides a customer-support workflow to check availability, integrate software, build an image, validate the feature on the target and collect diagnostics.

.. END:main_content:0:1

.. START:section:0:2

Prerequisites
=============

.. END:section:0:2

.. START:list:0:2:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["Confirm board/module, carrier-board revision, BSP release and manifest revision.", "Use layers from the same Yocto series as the PHYTEC BSP; do not mix release branches.", "Back up local.conf, bblayers.conf and customer-layer changes before editing.", "Build as a normal non-root user and ensure adequate free disk space.", "Confirm the required hardware/peripheral is physically present and supported."]}

- Confirm board/module, carrier-board revision, BSP release and manifest revision.
- Use layers from the same Yocto series as the PHYTEC BSP; do not mix release branches.
- Back up local.conf, bblayers.conf and customer-layer changes before editing.
- Build as a normal non-root user and ensure adequate free disk space.
- Confirm the required hardware/peripheral is physically present and supported.

.. END:list:0:2:1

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
   $ bitbake-layers show-recipes | grep -Ei 'nfs-utils'
   $ bitbake -s | grep -Ei 'nfs-utils'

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

.. START:main_content:0:5

| Distinguish client from server requirements; server support may need additional kernel/userspace components.
| Check export permissions, NFS version, firewall and network reachability; avoid unrestricted exports.

.. END:main_content:0:5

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
   $ showmount -e <nfs-server-ip>
   $ mount -t nfs <server>:/<export> /mnt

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

- Board/module, carrier-board revision and exact BSP release/manifest revision.
- MACHINE, DISTRO, image target and relevant configuration (remove passwords, tokens and private keys).
- Exact BitBake command, complete error output and failing task log.
- Image manifest and output of the target-side verification commands.
- dmesg, service status and reproducible steps.
- Peripheral manufacturer/model and connection details, where applicable.

.. END:list:0:8:0

.. START:section:0:9

Release-specific notes
======================

.. END:section:0:9

.. START:main_content:0:9

Use the PHYTEC BSP manual and release notes for the exact board and release as the primary reference. Package names and service names in this guide are examples to verify, not guaranteed names for every BSP. Keep customer-specific changes in a separate layer and record the changes made.

.. END:main_content:0:9

.. START:section:0:10

AM62x Board: How to Use NFS Client and Server
=============================================

.. END:section:0:10

| **AM62x network setup**
| Connect the PHYTEC AM62x board and the NFS server to the same reachable network. Configure the board IP address, subnet and gateway according to the customer network. For a first test, use the board as an NFS client mounting an export from a separate Linux host. Running an NFS server on the target is a separate use case and requires suitable server packages, kernel support and a deliberately configured export.

| **Build and deploy**
| In the initialized PHYTEC BSP environment, inspect the enabled layers and confirm the NFS userspace recipe/package names for the BSP release. Add the verified client package (commonly provided by nfs-utils) to the customer image recipe or .bbappend. Include server components only if the target must export directories. Build the documented AM62x image target and deploy it using the release-specific PHYTEC procedure.

| **Use it on the target**
| Create a mount point and mount the server export using the NFS version and options supported by the server. Confirm read/write behavior according to the export permissions. For server mode, configure a restricted export on the AM62x target and enable the appropriate service only after reviewing access controls and firewall rules.

| **AM62x commands**
| Run the following commands on the AM62x target. Replace the server IP address and export path with values from the NFS server configuration.

| **Check network connectivity**
| *ip addr show*
| *ping -c 3 <nfs-server-ip>*

| **Create the mount point**
| *mkdir -p /mnt/nfs*

| **Check available NFS exports**
| *showmount -e <nfs-server-ip>*

| **Mount the NFS share**
| *mount -t nfs -o vers=4 <nfs-server-ip>:/<export-path> /mnt/nfs*

| **Verify the NFS mount**
| *mount | grep nfs*

**Test file creation**

| *touch /mnt/nfs/am62x_nfs_test.txt*
| *ls -l /mnt/nfs*

| **Unmount the NFS share**
| *umount /mnt/nfs*
