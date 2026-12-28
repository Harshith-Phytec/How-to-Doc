.. START:section:0:0

.. END:section:0:0

HOW TO INSTALL AND MANAGE SOFTWARE PACKAGES ON PHYTEC BOARDS
============================================================

Checking installed packages • Installing • Removing • Updating

Technical guide for PHYTEC Linux / Yocto Ampliphy systems
=========================================================

.. START:section:0:1

1. Introduction
===============

.. END:section:0:1

PHYTEC boards commonly run embedded Linux images built with the Yocto Project. A software package manager allows an administrator to inspect software components and, when a compatible package repository (feed) is configured, install or remove software without rebuilding and reflashing the complete operating-system image.

PHYTEC’s documentation explains that Yocto can generate package feeds containing pre-built libraries and utilities. A target board connected to the network can retrieve packages from a feed and install them at runtime. This is useful during development and integration because it can reduce repeated full-image deployments.

1.1 Package manager depends on BSP release
------------------------------------------

Do not assume that every PHYTEC board uses the same package manager. PHYTEC Ampliphy documentation for some BSP releases uses opkg, while newer documentation for AM64x and AM62x describes dnf. The commands in this guide are therefore shown separately. Use only the command family actually present in the board’s installed image.

.. START:list:0:1:4

.. LIST_META: {"type": "bullet", "head": "", "items": ["Older/documented Ampliphy images: opkg.", "Newer documented images: dnf.", "The availability of a package also depends on the configured package feed and the exact BSP build."]}

- Older/documented Ampliphy images: opkg.
- Newer documented images: dnf.
- The availability of a package also depends on the configured package feed and the exact BSP build.

.. END:list:0:1:4

1.2 Before you begin
--------------------

.. START:list:0:1:6

.. LIST_META: {"type": "bullet", "head": "", "items": ["Connect to the board through its serial console or SSH.", "Log in with an account that has administrator privileges; use sudo where required.", "Ensure Ethernet/network connectivity if packages must be downloaded from a remote feed.", "Check free storage before installing large packages."]}

- Connect to the board through its serial console or SSH.
- Log in with an account that has administrator privileges; use sudo where required.
- Ensure Ethernet/network connectivity if packages must be downloaded from a remote feed.
- Check free storage before installing large packages.

.. END:list:0:1:6

.. START:important:0:1:7

.. important::

   PHYTEC’s package-management examples are tied to specific board families and BSP releases. Confirm the documentation for the exact PHYTEC board and BSP image before applying changes.

.. END:important:0:1:7

.. START:section:0:2

2. Identify the Package Manager and Check Packages
==================================================

.. END:section:0:2

Start by identifying the Linux image and package-management utility available on the target. This avoids using commands intended for a different distribution or BSP release.

2.1 Check board and Linux information
-------------------------------------

.. START:code:0:2:2

.. code-block:: console

   $ cat /etc/os-release
   $ uname -a

.. END:code:0:2:2

These commands display the operating-system identification and running kernel information. Keep this information with the board model and BSP release when troubleshooting.

2.2 Check which package manager is available
--------------------------------------------

.. code-block:: console

   $ command -v opkg
   $ command -v dnf

If the first command returns a path, opkg is installed. If the second returns a path, dnf is installed. If neither is found, consult the BSP documentation or image configuration; do not install a different package manager blindly.

2.3 List installed packages
---------------------------

For an image using opkg:

.. code-block:: console

   $ opkg list-installed

For an image using dnf:

dnf list installed

The output provides the installed package inventory. For a large list, save it to a text file for review or maintenance records:

.. code-block:: console

   $ opkg list-installed > installed-packages.txt
   # or, on a dnf-based image:
   $ dnf list installed > installed-packages.txt

2.4 Search for a package
------------------------

To search package names or descriptions in the configured package feed:

.. code-block:: console

   $ opkg list | grep -i <package-name>
   # dnf-based image:
   $ dnf search <package-name>

For example, replace <package-name> with a keyword such as python, openssh or buildessential. A package appearing in a feed search is not necessarily installed; compare it with the installed-package list.

2.5 Check the Yocto image manifest (build host)
-----------------------------------------------

PHYTEC also documents checking the image manifest on the Yocto build host. The manifest records packages included in the built image and is useful when verifying what the image was designed to contain.

less $BUILDDIR/deploy/images/<machine>/<image-name>-<machine>.manifest

Replace <machine> and <image-name> with the actual machine and image names from the build. This manifest is a build-output reference; it is not a live query of changes made later on the running board.

.. START:section:0:3

3. Configure a Package Feed and Install Software
================================================

.. END:section:0:3

A package manager needs a package source (repository or feed). PHYTEC’s package-management guides show a workflow in which packages are built with Yocto, published by a host computer over the local network, and retrieved by the PHYTEC target.

3.1 Network and feed requirements
---------------------------------

.. START:list:0:3:2

.. LIST_META: {"type": "bullet", "head": "", "items": ["The target board and package-feed host must have network connectivity.", "The feed must contain packages built for the target architecture and compatible BSP.", "The package index must be regenerated after publishing new IPK packages in the documented opkg workflow."]}

- The target board and package-feed host must have network connectivity.
- The feed must contain packages built for the target architecture and compatible BSP.
- The package index must be regenerated after publishing new IPK packages in the documented opkg workflow.

.. END:list:0:3:2

3.2 opkg feed configuration (documented Ampliphy workflow)
----------------------------------------------------------

For the PHYTEC BSP releases documented with opkg, the feed configuration is stored in /etc/opkg/arch.conf. PHYTEC’s example includes architecture priorities and source URLs. The following is a template; replace the host address and machine-specific feed path with values from your own package-feed setup.

.. START:code:0:3:5

.. code-block:: console

   $ vi /etc/opkg/arch.conf

.. END:code:0:3:5

.. code-block:: bash

   arch all 1
   arch any 6
   arch noarch 11
   arch aarch64 16
   arch <machine-architecture> 21

.. code-block:: bash

   src/gz all <host-ip>:5678/all
   src/gz aarch64 <host-ip>:5678/aarch64
   src/gz <machine-architecture> <host-ip>:5678/<machine-architecture>

Do not copy the placeholder architecture or URL literally. Use the exact machine-specific value generated for your board and feed. PHYTEC notes that this configuration may need to be repeated after flashing a fresh root-filesystem image unless it is included in a custom Yocto layer.

3.3 Refresh package information
-------------------------------

.. code-block:: console

   $ opkg update
   # dnf-based image:
   $ dnf makecache

The refresh operation retrieves or rebuilds the local package metadata used to search the configured feed. If it fails, check network access, feed URL, server availability and repository metadata.

3.4 Install a package
---------------------

.. code-block:: console

   $ opkg install <package-name>
   # dnf-based image:
   $ dnf install <package-name>

Replace <package-name> with the exact package name found in the repository. For example, PHYTEC’s AM64x/AM62x package-management examples demonstrate installing the package group packagegroup-core-buildessential.

.. code-block:: console

   $ opkg install packagegroup-core-buildessential
   # or, on a dnf-based image:
   $ dnf install packagegroup-core-buildessential

The package manager resolves dependencies from the configured feed. Review the proposed changes before confirming installation. After installation, check the installed-package list and run the relevant application or utility to verify it works.

.. START:section:0:4

4. Remove and Update Software Packages
======================================

.. END:section:0:4

4.1 Remove an installed package
-------------------------------

Use the package manager that is available on the board:

.. code-block:: console

   $ opkg remove <package-name>
   # dnf-based image:
   $ dnf remove <package-name>

Before confirming removal, inspect the package manager’s summary. Removing a package may affect other software that depends on it. Avoid removing core system, boot, networking or hardware-support packages unless the impact is understood.

4.2 Update package metadata
---------------------------

Refresh the package index/cache before searching for newer package versions:

.. code-block:: console

   $ opkg update
   # dnf-based image:
   $ dnf makecache

4.3 Update packages
-------------------

The exact update workflow depends on the package manager and repository configuration. For a dnf-based system, the standard package update operation is:

.. code-block:: console

   $ dnf check-update
   $ dnf upgrade

For opkg-based images, PHYTEC’s cited package-management guide explicitly documents refreshing the feed with opkg update, listing packages, installing packages and removing packages. It does not establish a universal opkg full-system upgrade procedure for every PHYTEC BSP. Check the release-specific PHYTEC BSP guidance and the package-feed maintainer’s instructions before attempting bulk upgrades.

Important distinction: Updating an individual application package is not the same as upgrading the complete PHYTEC BSP, Linux kernel, bootloader or firmware. Use the board-family release and upgrade instructions for system-level updates; do not treat a package-manager command as a substitute for a validated BSP upgrade.

4.4 Verify after changes
------------------------

.. code-block:: console

   $ opkg list-installed | grep -i <package-name>
   # dnf-based image:
   $ dnf list installed <package-name>

Then check the application version, service status and logs as appropriate. If an application or service stops working, review the package transaction output and restore the known-good package or image using your project’s tested recovery procedure.

4.5 Storage considerations
--------------------------

PHYTEC warns that package installation can require additional root-filesystem capacity. Some documented demo images have only around 144 MiB of free space by default. Check available space before installing large packages:

.. START:code:0:4:17

.. code-block:: console

   $ df -h

.. END:code:0:4:17

If space is insufficient, stop and review the image partition layout and the BSP-specific instructions for expanding the root filesystem. Do not delete system files manually to make room.

.. START:section:0:5

5. Troubleshooting, Best Practices and References
=================================================

.. END:section:0:5

5.1 Common problems
-------------------

.. START:table:0:5:1

.. csv-table::
   :header: "Problem", "Checks / recommended action"
   :align: center
   :class: align-center

   "Package manager command not found", "Check command -v opkg and command -v dnf. Confirm the BSP image and its package-management configuration."
   "No package found", "Refresh metadata; verify the package name, feed URL, target architecture and whether the package was published to the feed."
   "Feed/network connection failure", "Check Ethernet link, IP configuration, gateway/DNS, host server availability and the configured repository URL."
   "Dependency or architecture error", "Use packages built for the same target architecture and compatible BSP/release. Do not force-install an incompatible package."
   "Not enough disk space", "Run df -h. Review rootfs capacity and the board-specific procedure before changing partitions."
   "Package removal breaks an application", "Review dependencies and transaction output. Restore the required package or deploy a known-good tested image."

.. END:table:0:5:1

5.2 Recommended maintenance procedure
-------------------------------------

.. START:list:0:5:3

.. LIST_META: {"type": "bullet", "head": "", "items": ["Record the board model, BSP release, image name and package manager before making changes.", "Save the installed-package inventory before and after maintenance.", "Confirm that the configured feed belongs to the correct BSP release and target architecture.", "Check free root-filesystem space and ensure a recovery method is available.", "Install or remove only the required packages; review dependency changes before confirming.", "Test the application, services, network interfaces and hardware functions after package changes."]}

- Record the board model, BSP release, image name and package manager before making changes.
- Save the installed-package inventory before and after maintenance.
- Confirm that the configured feed belongs to the correct BSP release and target architecture.
- Check free root-filesystem space and ensure a recovery method is available.
- Install or remove only the required packages; review dependency changes before confirming.
- Test the application, services, network interfaces and hardware functions after package changes.

.. END:list:0:5:3

.. START:section:0:6

5.3 Official PHYTEC references
==============================

.. END:section:0:6

The technical procedures in this guide are based on the following PHYTEC documentation pages. Use the page matching the board family and BSP release deployed on your hardware:

.. START:list:0:6:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["`PHYTEC – Package Management, phyCORE-AM64x, BSP PD24.1.1 (opkg) <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.1/3rdpartyintegration/packageman.html>`__", "`PHYTEC – Package Management, phyCORE-AM64x, BSP PD24.1.0 (opkg) <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.0/3rdpartyintegration/packageman.html>`__", "`PHYTEC – Package Management, phyCORE-AM64x (latest documentation, dnf) <https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/3rdpartyintegration/packageman.html>`__", "`PHYTEC – Modify the BSP / Adding Packages to the BSP, phyCORE-AM64x <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.0/developingwithyocto/modifyBSP.html>`__", "`PHYTEC – Package Management, phyCORE-AM62x (latest documentation, dnf) <https://docs.phytec.com/projects/yocto-phycore-am62x/en/latest/3rdpartyintegration/packageman.html>`__"]}

- `PHYTEC – Package Management, phyCORE-AM64x, BSP PD24.1.1 (opkg) <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.1/3rdpartyintegration/packageman.html>`__
- `PHYTEC – Package Management, phyCORE-AM64x, BSP PD24.1.0 (opkg) <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.0/3rdpartyintegration/packageman.html>`__
- `PHYTEC – Package Management, phyCORE-AM64x (latest documentation, dnf) <https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/3rdpartyintegration/packageman.html>`__
- `PHYTEC – Modify the BSP / Adding Packages to the BSP, phyCORE-AM64x <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.0/developingwithyocto/modifyBSP.html>`__
- `PHYTEC – Package Management, phyCORE-AM62x (latest documentation, dnf) <https://docs.phytec.com/projects/yocto-phycore-am62x/en/latest/3rdpartyintegration/packageman.html>`__

.. END:list:0:6:1

Scope note: This guide is a practical summary of PHYTEC’s published package-management guidance. Commands and repository availability vary by board, image and BSP release. Always follow the official release documentation for the exact hardware/software combination.
