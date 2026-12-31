.. role:: adfmt-bx17324d

.. role:: adfmt-bx23384b

.. role:: adfmt-ix506070

.. role:: adfmt-x23384b

.. _adfmt-bx17324d-understanding-device-tree-adfmt-bx17324d-source:

====================================================================
:adfmt-bx17324d:`Understanding Device Tree` :adfmt-bx17324d:`Source`
====================================================================

.. START:section:0:0

.. END:section:0:0

.. START:section:0:1

:adfmt-bx23384b:`Beginner-to-practical guide for PHYTEC Yocto BSP users`
========================================================================

.. END:section:0:1

:adfmt-x23384b:`Platform example: phyCORE-AM64x on phyBOARD-Electra AM64x | PHYTEC BSP reference: Yocto BSP Ampliphy AM64x PD25.2.0`

:adfmt-x23384b:`Learning objective: Start with the purpose of Device Tree, understand DTS/DTSI/DTB and kernel boot flow, locate PHYTEC BSP files, make a controlled board configuration change, build the affected artifacts through Yocto, and understand how to keep custom changes in a separate meta-layer. This guide is a learning path, not a substitute for the exact release’s official build instructions.`

.. START:image:0:1:2

.. image:: _images/selection-4.png
   :width: 80%
   :align: center

.. END:image:0:1:2

|

:adfmt-ix506070:`Figure: Embedded Linux startup sequence. The bootloader loads the kernel and its matching DTB before handing control to Linux.`

.. START:section:0:2

1. Embedded Linux:
==================

.. END:section:0:2

:adfmt-x23384b:`An embedded Linux product combines hardware and software. The processor and board provide physical resources; the boot ROM and bootloader initialize the platform and load Linux; the kernel manages CPU, memory, devices and drivers; the root filesystem contains libraries, services and applications.`

.. START:table:0:2:1

.. csv-table::
   :header: ":adfmt-x23384b:`Layer`", ":adfmt-x23384b:`Purpose`", ":adfmt-x23384b:`Examples`"
   :align: center
   :class: align-center

   ":adfmt-x23384b:`Hardware`", ":adfmt-x23384b:`Physical platform`", ":adfmt-x23384b:`SoC, RAM, carrier board, storage, interfaces`"
   ":adfmt-x23384b:`Boot ROM / bootloader`", ":adfmt-x23384b:`Early startup; load kernel and hardware description`", ":adfmt-x23384b:`SoC ROM, SPL, U-Boot`"
   ":adfmt-x23384b:`Linux kernel`", ":adfmt-x23384b:`Memory, processes, drivers, device management`", ":adfmt-x23384b:`Kernel Image, built-in drivers, modules`"
   ":adfmt-x23384b:`Device Tree`", ":adfmt-x23384b:`Describe board hardware to Linux`", ":adfmt-x23384b:`DTS, DTSI, DTB, overlays`"
   ":adfmt-x23384b:`Root filesystem`", ":adfmt-x23384b:`User-space environment`", ":adfmt-x23384b:`systemd, shell, libraries, utilities`"
   ":adfmt-x23384b:`Applications`", ":adfmt-x23384b:`Product-specific behavior`", ":adfmt-x23384b:`Industrial control, UI, network service`"

.. END:table:0:2:1

:adfmt-x23384b:`Simplified boot path:`

| :adfmt-x23384b:`Power ON → SoC Boot ROM → bootloader stages → U-Boot loads Kernel + DTB (+ initramfs if used)`
|       :adfmt-x23384b:`→ Linux kernel initializes drivers/devices → mounts root filesystem → starts init/systemd → applications`

:adfmt-x23384b:`The exact boot stages and image packaging depend on the SoC, board, boot media and BSP release.`

.. START:section:0:3

2. What Is a BSP?
=================

.. END:section:0:3

:adfmt-x23384b:`BSP means Board Support Package. It is the collection of software, configuration and build integration needed to bring an operating system up on a specific hardware platform. A Linux BSP commonly includes bootloader support, kernel source/configuration, Device Tree, drivers, firmware, root-filesystem recipes, machine configuration, build instructions and deployment artifacts.`

:adfmt-x23384b:`PHYTEC builds its Linux BSPs using the Yocto Project. The BSP provides a starting point for generating a software image for a specific SOM/carrier-board combination; product developers can add application packages and hardware-specific changes through configuration, patches and custom layers.`

`PHYTEC: Build the BSP for phyCORE-AM64x <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd25.2.0/developingwithyocto/buildBSP.html>`__

.. START:section:0:4

3. What Is Device Tree and Why Is It Needed?
============================================

.. END:section:0:4

:adfmt-x23384b:`Device Tree is a structured description of hardware that the operating system can read. It tells the Linux kernel about the hardware layout and resources that are not necessarily discoverable automatically—for example, which devices are present, how they are connected, their addresses, interrupts, clocks, pin configuration references and other platform-specific details.`

:adfmt-x23384b:`The kernel still needs drivers to operate hardware. Device Tree does not replace a driver; it describes the device and provides platform data so the kernel can match and initialize the appropriate driver.`

3.1 Device Tree responsibilities
--------------------------------

.. START:list:0:4:3

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x23384b:`Describe the processor and board’s hardware topology in a machine-readable form.`", ":adfmt-x23384b:`Identify enabled/disabled devices and board-specific configuration.`", ":adfmt-x23384b:`Connect hardware descriptions to Linux drivers through compatible identifiers and properties.`", ":adfmt-x23384b:`Separate common SoC information from board-specific design choices.`", ":adfmt-x23384b:`Allow bootloader/kernel to pass a hardware description without hardcoding every board variant into kernel code.`"]}

- :adfmt-x23384b:`Describe the processor and board’s hardware topology in a machine-readable form.`
- :adfmt-x23384b:`Identify enabled/disabled devices and board-specific configuration.`
- :adfmt-x23384b:`Connect hardware descriptions to Linux drivers through compatible identifiers and properties.`
- :adfmt-x23384b:`Separate common SoC information from board-specific design choices.`
- :adfmt-x23384b:`Allow bootloader/kernel to pass a hardware description without hardcoding every board variant into kernel code.`

.. END:list:0:4:3

:adfmt-x23384b:`Device Tree is not a schematic, a driver, a kernel configuration file, or a userspace application. It is a hardware description consumed by software during initialization.`

.. START:section:0:5

4. DTS, DTSI, DTB, DTBO and DTC
===============================

.. END:section:0:5

.. START:image:0:5:0

.. image:: _images/selection-27.png
   :width: 80%
   :align: center

.. END:image:0:5:0

|

:adfmt-ix506070:`Figure: Device Tree source is compiled into the DTB consumed by the Linux kernel.`

.. START:table:0:5:2

.. csv-table::
   :header: ":adfmt-x23384b:`Term`", ":adfmt-x23384b:`Meaning`", ":adfmt-x23384b:`Role`"
   :align: center
   :class: align-center

   ":adfmt-x23384b:`DTS`", ":adfmt-x23384b:`Device Tree Source`", ":adfmt-x23384b:`Top-level source description, often board-specific`"
   ":adfmt-x23384b:`DTSI`", ":adfmt-x23384b:`Device Tree Source Include`", ":adfmt-x23384b:`Reusable source fragment included by DTS/DTSI files`"
   ":adfmt-x23384b:`DTB`", ":adfmt-x23384b:`Device Tree Blob`", ":adfmt-x23384b:`Compiled binary hardware description loaded by bootloader/kernel`"
   ":adfmt-x23384b:`DTBO`", ":adfmt-x23384b:`Device Tree Blob Overlay`", ":adfmt-x23384b:`Compiled overlay that modifies/enables portions of a base Device Tree`"
   ":adfmt-x23384b:`DTC`", ":adfmt-x23384b:`Device Tree Compiler`", ":adfmt-x23384b:`Tool that compiles source into binary and can also decompile binary to source`"

.. END:table:0:5:2

| :adfmt-x23384b:`Board DTS + included DTSI files + headers`
|                   :adfmt-x23384b:`│`
|                   :adfmt-x23384b:`▼`
|           :adfmt-x23384b:`Device Tree Compiler (dtc)`
|                   :adfmt-x23384b:`│`
|                   :adfmt-x23384b:`▼`
|                  :adfmt-x23384b:`DTB`
|                   :adfmt-x23384b:`│`
|           :adfmt-x23384b:`U-Boot passes DTB to Linux`

:adfmt-x23384b:`DTS/DTSI are human-readable source; DTB/DTBO are compiled forms. DTSI is normally included by another source file and is not generally selected as the standalone board DTB.`

.. START:section:0:6

5. Device Tree Syntax: Read a Small Example
===========================================

.. END:section:0:6

.. START:code:0:6:0

.. code-block:: bash

   {
       model = "Example Embedded Board";
       compatible = "vendor,example-board";
   
       chosen {
           bootargs = "console=ttyS0,115200";
       };
   
       example_device: device@1000 {
           compatible = "vendor,example-device";
           reg = <0x1000 0x100>;
           status = "okay";
       };
   };

.. END:code:0:6:0

5.1 How to read it
------------------

.. START:list:0:6:2

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x23384b:`/ is the root node: the top of the hardware description tree.`", ":adfmt-x23384b:`model is a human-readable board identification property.`", ":adfmt-x23384b:`compatible is a matching string used by kernel code/driver matching; it must match the relevant binding or driver expectation.`", ":adfmt-x23384b:`chosen is a conventional node for boot-time choices such as kernel boot arguments or console information.`", ":adfmt-x23384b:`example_device: is a label that other nodes can reference.`", ":adfmt-x23384b:`device@1000 is a node name with a unit address; the exact meaning of the address depends on the parent bus and binding.`", ":adfmt-x23384b:`reg describes address/size resources using the parent’s address-cell and size-cell conventions; do not assume every reg value is a CPU physical address in the same format.`", ":adfmt-x23384b:`status = \"okay\" indicates a node is enabled; status = \"disabled\" is commonly used to leave hardware described but inactive.`", ":adfmt-x23384b:`The semicolon after each property and node closing brace is part of DTS syntax.`"]}

- :adfmt-x23384b:`/ is the root node: the top of the hardware description tree.`
- :adfmt-x23384b:`model is a human-readable board identification property.`
- :adfmt-x23384b:`compatible is a matching string used by kernel code/driver matching; it must match the relevant binding or driver expectation.`
- :adfmt-x23384b:`chosen is a conventional node for boot-time choices such as kernel boot arguments or console information.`
- :adfmt-x23384b:`example_device: is a label that other nodes can reference.`
- :adfmt-x23384b:`device@1000 is a node name with a unit address; the exact meaning of the address depends on the parent bus and binding.`
- :adfmt-x23384b:`reg describes address/size resources using the parent’s address-cell and size-cell conventions; do not assume every reg value is a CPU physical address in the same format.`
- :adfmt-x23384b:`status = "okay" indicates a node is enabled; status = "disabled" is commonly used to leave hardware described but inactive.`
- :adfmt-x23384b:`The semicolon after each property and node closing brace is part of DTS syntax.`

.. END:list:0:6:2

:adfmt-x23384b:`This is a teaching example, not a PHYTEC device configuration. Real nodes must follow the SoC and device binding documentation.`

.. START:section:0:7

6. SoC DTSI, SOM DTSI and Board DTS
===================================

.. END:section:0:7

:adfmt-x23384b:`A complex BSP divides hardware description into reusable layers. The processor vendor describes SoC-level blocks and buses; the SOM vendor describes module-level population and routing; the carrier-board description selects and configures the peripherals actually present on that board.`

| :adfmt-x23384b:`SoC .dtsi  → processor IP, internal buses and common controllers`
| :adfmt-x23384b:`SOM .dtsi  → module-specific memory, routing/population choices`
| :adfmt-x23384b:`Board .dts → carrier-board devices, connections and board-specific choices`
|              :adfmt-x23384b:`(includes the appropriate common files)`
|                          :adfmt-x23384b:`↓`
|                        :adfmt-x23384b:`DTB`

:adfmt-x23384b:`PHYTEC’s AM64x release notes give an example hierarchy:`

| :adfmt-x23384b:`k3-am642-phyboard-electra-rdk.dts       (default board Device Tree)`
|  :adfmt-x23384b:`├── k3-am642.dtsi                       (TI AM642x processor description)`
|  :adfmt-x23384b:`└── k3-am64-phycore-som.dtsi             (phyCORE-AM64x SOM description)`

.. START:image:0:7:4

.. image:: _images/selection-50.png
   :width: 80%
   :align: center

.. END:image:0:7:4

|

:adfmt-ix506070:`Figure: SoC, module and carrier-board hardware descriptions are combined into the board's final Device Tree.`

:adfmt-x23384b:`PHYTEC also documents overlay source examples for optional expansion hardware/configurations. The precise file list and names can change between BSP releases; use the release-specific documentation and source tree.`

`PHYTEC AM64x PD25.2.1 release notes: Device Tree summary <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd25.2.1/releasenotes/pd25.2.1.html>`__

.. START:section:0:8

7. Includes, Labels and Phandles
================================

.. END:section:0:8

:adfmt-x23384b:`A DTS file can include common files using /include/ or the C-preprocessor-style #include used in kernel source trees, depending on the source and build conventions. Included files let developers reuse common definitions rather than copy large hardware descriptions.`

.. START:code:0:8:1

.. code-block:: bash

   #include "k3-am642.dtsi"
   #include "k3-am64-phycore-som.dtsi"

.. END:code:0:8:1

:adfmt-x23384b:`Labels give nodes a symbolic name. A phandle is a numeric reference to a node; DTS source usually uses labels and references such as &label, and the compiler resolves them into the binary representation.`

.. START:code:0:8:3

.. code-block:: bash

   controller_label: controller@address {
       ...
   };
   
   &controller_label {
       status = "okay";
   };

.. END:code:0:8:3

:adfmt-x23384b:`The second fragment modifies a previously defined node. The exact node label must exist in an included source file and the added properties must be valid for that device binding.`

.. START:section:0:9

8. Device Tree Compilation: Source to Binary
============================================

.. END:section:0:9

:adfmt-x23384b:`The Device Tree Compiler (dtc) converts DTS source plus included definitions into a DTB. In a Yocto kernel build, this compilation is integrated into the kernel recipe/build tasks; developers usually do not need to manually invoke dtc for every normal BSP build.`

.. START:image:0:9:1

.. image:: _images/selection-62.png
   :width: 80%
   :align: center

.. END:image:0:9:1

|

:adfmt-ix506070:`Figure: BSP and custom layers provide metadata to BitBake, which generates the target image and supporting artifacts.`

| :adfmt-x23384b:`DTS / DTSI source`
|       :adfmt-x23384b:`↓ preprocess includes and symbols`
| :adfmt-x23384b:`Device Tree Compiler (dtc)`
|       :adfmt-x23384b:`↓`
| :adfmt-x23384b:`DTB binary (board description)`
|       :adfmt-x23384b:`↓`
| :adfmt-x23384b:`Deploy alongside kernel and bootloader artifacts`

:adfmt-x23384b:`For learning or standalone inspection, a typical command may be:`

.. START:code:0:9:5

.. code-block:: console

   $ dtc -I dts -O dtb -o example.dtb example.dts

.. END:code:0:9:5

:adfmt-x23384b:`This generic command is illustrative. Kernel DTS files often depend on include paths, C-preprocessor macros, bindings and build-system flags; compiling them outside the kernel/Yocto workflow may fail or produce a different result.`

.. START:image:0:9:7

.. image:: _images/selection-68.png
   :width: 80%
   :align: center

.. END:image:0:9:7

|

:adfmt-ix506070:`Figure: A controlled edit-build-deploy-validation workflow for Device Tree changes.`

.. START:section:0:10

9. How Linux Uses the DTB During Boot
=====================================

.. END:section:0:10

.. START:list:0:10:0

.. LIST_META: {"type": "enumerated", "head": "", "items": [":adfmt-x23384b:`The SoC boot ROM starts the supported boot chain from the selected boot source.`", ":adfmt-x23384b:`The bootloader initializes enough hardware to load later boot stages and the Linux kernel.`", ":adfmt-x23384b:`U-Boot loads the kernel image and the board’s DTB (and optional initramfs/overlays depending on the boot setup).`", ":adfmt-x23384b:`The bootloader passes the DTB address and boot information to the kernel using the architecture’s boot protocol.`", ":adfmt-x23384b:`Linux unflattens the Device Tree and uses its nodes/properties while initializing platform devices and matching drivers.`", ":adfmt-x23384b:`Drivers probe devices, acquire resources and initialize supported hardware.`", ":adfmt-x23384b:`The kernel continues startup, mounts the root filesystem and launches userspace.`"]}

#. :adfmt-x23384b:`The SoC boot ROM starts the supported boot chain from the selected boot source.`
#. :adfmt-x23384b:`The bootloader initializes enough hardware to load later boot stages and the Linux kernel.`
#. :adfmt-x23384b:`U-Boot loads the kernel image and the board’s DTB (and optional initramfs/overlays depending on the boot setup).`
#. :adfmt-x23384b:`The bootloader passes the DTB address and boot information to the kernel using the architecture’s boot protocol.`
#. :adfmt-x23384b:`Linux unflattens the Device Tree and uses its nodes/properties while initializing platform devices and matching drivers.`
#. :adfmt-x23384b:`Drivers probe devices, acquire resources and initialize supported hardware.`
#. :adfmt-x23384b:`The kernel continues startup, mounts the root filesystem and launches userspace.`

.. END:list:0:10:0

:adfmt-x23384b:`A correct DTB is important: an incorrect hardware description can cause a device to be missing, incorrectly configured, or fail during driver probe. A DTB must match the hardware and kernel/BSP expectations.`

.. START:section:0:11

10. Yocto and PHYTEC BSP Fundamentals
=====================================

.. END:section:0:11

:adfmt-x23384b:`Yocto is a build framework that uses metadata—recipes, classes, configuration and layers—to fetch source code, configure it, compile components, package software and create deployable images. BitBake is the task executor. A PHYTEC BSP supplies board-specific metadata and integration on top of upstream/community and silicon-vendor layers.`

10.1 Key terms
--------------

.. START:table:0:11:2

.. csv-table::
   :header: ":adfmt-x23384b:`Term`", ":adfmt-x23384b:`Definition`", ":adfmt-x23384b:`Why it matters`"
   :align: center
   :class: align-center

   ":adfmt-x23384b:`BitBake`", ":adfmt-x23384b:`Executes build tasks described by metadata`", ":adfmt-x23384b:`Runs fetch, configure, compile, package and image tasks`"
   ":adfmt-x23384b:`Recipe (.bb)`", ":adfmt-x23384b:`Instructions to build a software component`", ":adfmt-x23384b:`Defines source, dependencies, configuration and tasks`"
   ":adfmt-x23384b:`Append (.bbappend)`", ":adfmt-x23384b:`Extends or modifies an existing recipe`", ":adfmt-x23384b:`Apply project changes without editing vendor recipe directly`"
   ":adfmt-x23384b:`Layer (meta-*)`", ":adfmt-x23384b:`Organized collection of recipes, appends and config`", ":adfmt-x23384b:`Groups functionality and customizations; enables reuse`"
   ":adfmt-x23384b:`MACHINE`", ":adfmt-x23384b:`Hardware target configuration`", ":adfmt-x23384b:`Selects board/SOM/carrier-specific build settings`"
   ":adfmt-x23384b:`DISTRO`", ":adfmt-x23384b:`Distribution policy/configuration`", ":adfmt-x23384b:`Defines software policy and image behavior`"
   ":adfmt-x23384b:`Image recipe`", ":adfmt-x23384b:`Specifies packages and image generation`", ":adfmt-x23384b:`Produces target root filesystem and deployable image`"
   ":adfmt-x23384b:`Build directory`", ":adfmt-x23384b:`Working output/config area`", ":adfmt-x23384b:`Contains build configuration, intermediate work and deploy artifacts`"

.. END:table:0:11:2

:adfmt-x23384b:`Common directory model:`

.. START:code:0:11:4

.. code-block:: bash

   BSP project/
    ├── yocto/sources/      ← layers and recipes
    │    ├── meta-phytec/
    │    ├── meta-ti/ or silicon-vendor layer
    │    ├── meta-openembedded/ and community layers
    │    └── meta-custom/   ← project-owned changes
    └── yocto/build/        ← conf/, tmp/, deploy output and build state

.. END:code:0:11:4

:adfmt-x23384b:`Names and layout are release- and BSP-specific; confirm them in the PHYTEC release guide. PHYTEC docs describe sources as the layer repositories and build as the BitBake working directory.`

`PHYTEC: Modify the BSP <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd25.2.0/developingwithyocto/modifyBSP.html>`__

.. START:section:0:12

11. Find the Device Tree in the PHYTEC BSP
==========================================

.. END:section:0:12

:adfmt-x23384b:`PHYTEC’s release-specific build documentation provides the kernel source location and board DTS path. In a build directory, the unpacked kernel source commonly resides under tmp/work for the selected MACHINE and kernel recipe.`

.. START:code:0:12:1

.. code-block:: bash

   $BUILDDIR/tmp/work/<machine>-<vendor>-linux/<kernel-recipe>/<version>/git/
       arch/arm64/boot/dts/ti/k3-am642-phyboard-electra-rdk.dts

.. END:code:0:12:1

.. START:note:0:12:2

.. note::

   For the documented AM64x PD24.1.1 build, PHYTEC lists a source path under tmp/work and identifies the board DTS as arch/arm64/boot/dts/ti/k3-am642-phyboard-electra-rdk.dts. The exact recipe/version path differs by BSP release. Search within your unpacked kernel tree:

.. END:note:0:12:2

.. START:code:0:12:3

.. code-block:: console

   $ find "$BUILDDIR/tmp/work" -name 'k3-am642-phyboard-electra-rdk.dts'

.. END:code:0:12:3

:adfmt-x23384b:`The file in tmp/work is a build work copy. Do not rely on editing it directly as a permanent customization; BitBake may recreate it. Keep durable changes in your own layer as a patch, recipe append, or supported out-of-tree Device Tree recipe.`

`PHYTEC PD24.1.1 build guide: source locations <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.1/developingwithyocto/buildBSP.html>`__

.. START:section:0:13

12. Build the BSP and Understand the Outputs
============================================

.. END:section:0:13

:adfmt-x23384b:`A full Yocto image build executes the dependency graph for the selected image and MACHINE. It fetches or reuses source, applies patches, configures and compiles packages/kernel/bootloader, builds the root filesystem, and stages deployment artifacts. A first build can take a long time; later builds reuse cached work where possible.`

.. START:code:0:13:1

.. code-block:: console

   source <PHYTEC-BSP-setup-script>
   bitbake phytec-container-image

.. END:code:0:13:1

:adfmt-x23384b:`The setup script and exact target must come from the selected PHYTEC release guide. The image target shown is the documented AM64x example; verify the correct target for your configuration.`

12.1 Typical deployed artifacts
-------------------------------

.. START:table:0:13:4

.. csv-table::
   :header: ":adfmt-x23384b:`Artifact`", ":adfmt-x23384b:`What it is`", ":adfmt-x23384b:`Role`"
   :align: center
   :class: align-center

   ":adfmt-x23384b:`Image`", ":adfmt-x23384b:`Linux kernel binary`", ":adfmt-x23384b:`Kernel executable loaded by bootloader`"
   ":adfmt-x23384b:`*.dtb`", ":adfmt-x23384b:`Compiled board Device Tree`", ":adfmt-x23384b:`Hardware description passed to kernel`"
   ":adfmt-x23384b:`*.dtbo`", ":adfmt-x23384b:`Compiled Device Tree overlay`", ":adfmt-x23384b:`Optional hardware/configuration additions`"
   ":adfmt-x23384b:`Rootfs archive`", ":adfmt-x23384b:`Compressed filesystem tree`", ":adfmt-x23384b:`Filesystem contents for target`"
   ":adfmt-x23384b:`*.wic / \*.wic.xz`", ":adfmt-x23384b:`Disk image`", ":adfmt-x23384b:`May combine partitions and boot/rootfs artifacts for SD/eMMC workflow`"
   ":adfmt-x23384b:`Bootloader binaries`", ":adfmt-x23384b:`SoC/board boot components`", ":adfmt-x23384b:`Initialize platform and load Linux`"

.. END:table:0:13:4

.. START:note:0:13:5

.. note::

   :adfmt-x23384b:`PHYTEC’s AM64x build guide lists a complete SD card WIC image and separately deployed bootloader, kernel, DTB/overlays and root filesystem artifacts. Output names and packaging depend on image target and release.`

.. END:note:0:13:5

`PHYTEC PD25.1.0 build guide: deployed artifacts <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd25.1.0/developingwithyocto/buildBSP.html>`__

.. START:section:0:14

13. Make a Safe Device Tree Change: Learning Workflow
=====================================================

.. END:section:0:14

:adfmt-x23384b:`A board-level DTS change should be small, reversible and validated against the hardware manual, binding documentation and driver requirements. Do not change unrelated peripheral settings when learning this process.`

.. START:list:0:14:1

.. LIST_META: {"type": "enumerated", "head": "", "items": [":adfmt-x23384b:`Identify the target board/MACHINE and BSP release.`", ":adfmt-x23384b:`Read the PHYTEC release notes and board hardware manual to identify the correct DTS/DTSI and any existing overlay.`", ":adfmt-x23384b:`Find the target node and understand its current status/properties and dependencies.`", ":adfmt-x23384b:`Create a patch or supported customization in a project-owned layer rather than editing the vendor layer directly.`", ":adfmt-x23384b:`Build the kernel/DTB or image through BitBake so the recipe applies your change reproducibly.`", ":adfmt-x23384b:`Inspect build logs and deployed files to confirm the expected DTB was generated.`", ":adfmt-x23384b:`Deploy the matching kernel and DTB using the release’s documented update method; back up the working image first.`", ":adfmt-x23384b:`Boot and check the console/kernel logs and relevant device behavior.`", ":adfmt-x23384b:`Document the change, hardware/BSP version, test results and rollback method.`"]}

#. :adfmt-x23384b:`Identify the target board/MACHINE and BSP release.`
#. :adfmt-x23384b:`Read the PHYTEC release notes and board hardware manual to identify the correct DTS/DTSI and any existing overlay.`
#. :adfmt-x23384b:`Find the target node and understand its current status/properties and dependencies.`
#. :adfmt-x23384b:`Create a patch or supported customization in a project-owned layer rather than editing the vendor layer directly.`
#. :adfmt-x23384b:`Build the kernel/DTB or image through BitBake so the recipe applies your change reproducibly.`
#. :adfmt-x23384b:`Inspect build logs and deployed files to confirm the expected DTB was generated.`
#. :adfmt-x23384b:`Deploy the matching kernel and DTB using the release’s documented update method; back up the working image first.`
#. :adfmt-x23384b:`Boot and check the console/kernel logs and relevant device behavior.`
#. :adfmt-x23384b:`Document the change, hardware/BSP version, test results and rollback method.`

.. END:list:0:14:1

:adfmt-x23384b:`For example, a simple status change may look like:`

.. START:code:0:14:3

.. code-block:: bash

   &some_existing_device {
       status = "okay";
   };

.. END:code:0:14:3

:adfmt-x23384b:`This is only a generic pattern. It must not be used as an actual board modification unless the node exists, the hardware is populated/routed, and the relevant driver/binding is supported.`

.. START:section:0:15

14. Custom Meta-Layer: Why and How
==================================

.. END:section:0:15

:adfmt-x23384b:`A meta-layer is a project-owned directory containing Yocto metadata. It is the recommended place to maintain product customizations so that PHYTEC/vendor source layers remain easier to update and your changes can be version-controlled, reviewed and reused.`

14.1 Create a layer
-------------------

| :adfmt-x23384b:`bitbake-layers create-layer ../sources/meta-custom`
| :adfmt-x23384b:`bitbake-layers add-layer ../sources/meta-custom`

:adfmt-x23384b:`Run these commands from the initialized Yocto build environment and adapt paths to your actual BSP workspace. The create-layer command generates basic layer configuration and an example recipe.`

14.2 Example layer structure
----------------------------

.. START:code:0:15:5

.. code-block:: bash

   meta-custom/
    ├── conf/
    │    └── layer.conf
    ├── recipes-kernel/
    │    └── linux/
    │         └── linux-phytec_%.bbappend
    │              └── files/
    │                   └── 0001-board-device-tree-change.patch
    ├── recipes-bsp/
    └── recipes-core/

.. END:code:0:15:5

:adfmt-x23384b:`This is a conceptual structure. Actual recipe names and append matching must follow the kernel recipe used by the selected PHYTEC BSP. A patch is a common way to change an in-tree DTS while letting the original kernel recipe apply it during its normal build.`

14.3 Example bbappend concept
-----------------------------

.. START:code:0:15:8

.. code-block:: bash

   FILESEXTRAPATHS:prepend := "${THISDIR}/files:"
   SRC_URI += "file://0001-board-device-tree-change.patch"

.. END:code:0:15:8

:adfmt-x23384b:`The append extends the matching kernel recipe and adds the patch to its source inputs. The patch is applied according to the recipe’s patch handling. Confirm the exact kernel recipe name and patch directory conventions in your BSP before using this template.`

`PHYTEC: Create a Custom Meta-Layer <https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/developingwithyocto/createCustomMetaLayer.html>`__

.. START:section:0:16

15. Rebuild and Deploy the Change
=================================

.. END:section:0:16

:adfmt-x23384b:`After adding a DTS patch or recipe append, BitBake detects changed metadata and rebuilds affected tasks. A kernel/DTB change generally requires rebuilding the kernel component and the relevant image/deployment target; a full image build is often the simplest reproducible way to update deployment outputs.`

.. START:code:0:16:1

.. code-block:: console

   $ bitbake <kernel-recipe>          # build kernel component, recipe name is BSP-specific
   $ bitbake <image-target>            # rebuild complete target image

.. END:code:0:16:1

:adfmt-x23384b:`Use the target and recipe names shown in your PHYTEC release. Do not copy a new DTB onto a board while leaving it paired with an incompatible kernel/boot configuration unless the vendor’s update procedure explicitly supports that arrangement.`

:adfmt-x23384b:`Deployment options may include flashing a full WIC image, updating a boot partition, or using a PHYTEC update mechanism. Follow the exact boot media and update guide for your board; the document does not assume one universal flashing method.`

.. START:section:0:17

16. Inspect Device Tree on a Running Target
===========================================

.. END:section:0:17

:adfmt-x23384b:`Linux often exposes the live Device Tree as a flattened binary under /sys/firmware/fdt and a decoded tree under /sys/firmware/devicetree/base. Availability and tools depend on kernel configuration and target image.`

.. START:code:0:17:1

.. code-block:: console

   $ ls /sys/firmware/devicetree/base
   $ find /sys/firmware/devicetree/base -maxdepth 2 -type d

.. END:code:0:17:1

:adfmt-x23384b:`If dtc is installed on the target or host, a live tree can sometimes be converted to DTS for inspection:`

.. START:code:0:17:3

.. code-block:: console

   $ dtc -I fs -O dts -o running-device-tree.dts /sys/firmware/devicetree/base

.. END:code:0:17:3

:adfmt-x23384b:`This is a diagnostic view of the tree Linux received, not necessarily the original source file. Labels, comments and source formatting may not be preserved.`

.. START:section:0:18

17. Common Errors and Troubleshooting
=====================================

.. END:section:0:18

.. START:table:0:18:0

.. csv-table::
   :header: ":adfmt-x23384b:`Problem`", ":adfmt-x23384b:`Likely reason`", ":adfmt-x23384b:`Check / remedy`"
   :align: center
   :class: align-center

   ":adfmt-x23384b:`DTS compile error`", ":adfmt-x23384b:`Syntax error, missing include, bad property format`", ":adfmt-x23384b:`Read dtc error line; inspect includes and binding syntax`"
   ":adfmt-x23384b:`Node not found / label unresolved`", ":adfmt-x23384b:`Wrong label or missing DTSI include`", ":adfmt-x23384b:`Search source tree; check include hierarchy and spelling`"
   ":adfmt-x23384b:`Kernel builds but device absent`", ":adfmt-x23384b:`Wrong DTB selected, node disabled, driver absent or hardware not populated`", ":adfmt-x23384b:`Verify live DTB, status, compatible, kernel config and hardware manual`"
   ":adfmt-x23384b:`Device driver probe fails`", ":adfmt-x23384b:`Bad resources, clocks, interrupts, pin settings or binding`", ":adfmt-x23384b:`Review kernel log, binding documentation and known-good PHYTEC source`"
   ":adfmt-x23384b:`Change disappears after build`", ":adfmt-x23384b:`Edited tmp/work source or vendor tree only`", ":adfmt-x23384b:`Store patch/append in custom meta-layer and rebuild`"
   ":adfmt-x23384b:`BitBake ignores bbappend`", ":adfmt-x23384b:`Recipe name/version pattern does not match`", ":adfmt-x23384b:`Use bitbake-layers show-appends and inspect recipe identity`"
   ":adfmt-x23384b:`Wrong board DTB booted`", ":adfmt-x23384b:`Bootloader environment or image deploy setup selects another DTB`", ":adfmt-x23384b:`Inspect U-Boot environment and boot logs; confirm MACHINE and deployed filename`"
   ":adfmt-x23384b:`Image builds but board does not boot`", ":adfmt-x23384b:`Kernel/DTB/bootloader mismatch or incorrect deployment`", ":adfmt-x23384b:`Restore known-good image; verify release-specific flashing procedure`"

.. END:table:0:18:0

.. START:section:0:19

18. End-to-End Learning Checklist
=================================

.. END:section:0:19

.. START:list:0:19:0

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x23384b:`I can explain the embedded Linux boot sequence and the role of the BSP.`", ":adfmt-x23384b:`I can distinguish kernel Image, root filesystem, bootloader, DTB and DTBO.`", ":adfmt-x23384b:`I understand DTS/DTSI source, DTB binary and DTC compiler.`", ":adfmt-x23384b:`I can read basic Device Tree nodes, properties, labels and references.`", ":adfmt-x23384b:`I can explain SoC DTSI vs SOM DTSI vs carrier-board DTS.`", ":adfmt-x23384b:`I know where the PHYTEC board DTS is found in the release-specific kernel source.`", ":adfmt-x23384b:`I understand MACHINE, DISTRO, recipe, bbappend, meta-layer and BitBake.`", ":adfmt-x23384b:`I can identify which kernel/DTB/rootfs artifacts are deployed by a PHYTEC build.`", ":adfmt-x23384b:`I can keep a simple DTS modification in a custom layer as a patch.`", ":adfmt-x23384b:`I can rebuild the appropriate target, locate output artifacts and follow a safe deployment procedure.`", ":adfmt-x23384b:`I can verify the running DTB and review kernel logs for configuration errors.`"]}

- :adfmt-x23384b:`I can explain the embedded Linux boot sequence and the role of the BSP.`
- :adfmt-x23384b:`I can distinguish kernel Image, root filesystem, bootloader, DTB and DTBO.`
- :adfmt-x23384b:`I understand DTS/DTSI source, DTB binary and DTC compiler.`
- :adfmt-x23384b:`I can read basic Device Tree nodes, properties, labels and references.`
- :adfmt-x23384b:`I can explain SoC DTSI vs SOM DTSI vs carrier-board DTS.`
- :adfmt-x23384b:`I know where the PHYTEC board DTS is found in the release-specific kernel source.`
- :adfmt-x23384b:`I understand MACHINE, DISTRO, recipe, bbappend, meta-layer and BitBake.`
- :adfmt-x23384b:`I can identify which kernel/DTB/rootfs artifacts are deployed by a PHYTEC build.`
- :adfmt-x23384b:`I can keep a simple DTS modification in a custom layer as a patch.`
- :adfmt-x23384b:`I can rebuild the appropriate target, locate output artifacts and follow a safe deployment procedure.`
- :adfmt-x23384b:`I can verify the running DTB and review kernel logs for configuration errors.`

.. END:list:0:19:0
