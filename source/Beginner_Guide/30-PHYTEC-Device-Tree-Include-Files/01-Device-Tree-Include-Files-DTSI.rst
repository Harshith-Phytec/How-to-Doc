.. role:: adfmt-bx4f81bd

.. role:: adfmt-ix4f81bd

.. role:: adfmt-x193a4e

.. role:: adfmt-x283744

.. _device-tree-include-files-dtsi:

================================
Device Tree Include Files (DTSI)
================================

.. START:section:0:0

.. END:section:0:0

:adfmt-ix4f81bd:`EMBEDDED LINUX • DEVICE TREE`

:adfmt-x283744:`A practical guide to reusable Device Tree source, file hierarchy, include relationships, board-level composition, and debugging in a PHYTEC-style Linux BSP.`

:adfmt-x283744:`CUSTOMER TECHNICAL GUIDE  |  BEGINNER TO PRACTICAL WORKFLOW`

.. START:image:0:0:3

.. image:: _images/selection-4.png
   :width: 80%
   :align: center

.. END:image:0:0:3

|

Purpose of this guide
=====================

:adfmt-x283744:`Device Tree Include Files (.dtsi) let engineers organize hardware descriptions into reusable source fragments. Instead of maintaining one very large board file or copying the same definitions into multiple products, a BSP can share SoC, System-on-Module (SoM), and common carrier-board descriptions while keeping final board choices in a board-level .dts file.`

:adfmt-x283744:`This guide focuses on how include files are structured, how they are brought together, how to safely extend or override nodes, and how to verify the result. It assumes the reader has encountered DTS syntax and DTB compilation; those subjects are introduced briefly only where needed.`

Learning outcomes
=================

.. START:list:0:0:8

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x283744:`Explain what a .dtsi file is and why BSPs use it.`", ":adfmt-x283744:`Recognize typical SoC → module → carrier → product file relationships.`", ":adfmt-x283744:`Understand /include/, node merging, labels, and overrides.`", ":adfmt-x283744:`Make a small source change and validate the compiled result.`", ":adfmt-x283744:`Diagnose common include-path, syntax, and merge problems.`"]}

- :adfmt-x283744:`Explain what a .dtsi file is and why BSPs use it.`
- :adfmt-x283744:`Recognize typical SoC → module → carrier → product file relationships.`
- :adfmt-x283744:`Understand /include/, node merging, labels, and overrides.`
- :adfmt-x283744:`Make a small source change and validate the compiled result.`
- :adfmt-x283744:`Diagnose common include-path, syntax, and merge problems.`

.. END:list:0:0:8

.. START:section:0:1

1. What is a Device Tree Include File?
======================================

.. END:section:0:1

:adfmt-x283744:`A Device Tree Include File (DTSI) is a source file containing Device Tree descriptions intended to be included by another Device Tree source file. The extension .dtsi is a convention that communicates “shared or included source”; the compiler does not assign it a special hardware meaning simply because of the filename.`

:adfmt-x283744:`A DTSI may define nodes and properties for hardware such as processor buses, memory controllers, GPIO controllers, pin-control groups, serial interfaces, regulators, clocks, or shared board components. The file can describe a complete subtree or only a reusable portion. The final hardware description is assembled from the included files and the main .dts source.`

Why use include files?
----------------------

.. START:list:0:1:3

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x283744:`Reuse: common processor or module definitions can serve multiple boards.`", ":adfmt-x283744:`Separation: silicon-level details stay separate from module and carrier-board choices.`", ":adfmt-x283744:`Maintainability: a fix to a shared definition can be applied consistently across products after validation.`", ":adfmt-x283744:`Reviewability: board-specific changes are easier to locate when common definitions are not duplicated.`", ":adfmt-x283744:`Variant management: product DTS files can select different connectors, peripherals, or pin configurations while retaining a common base.`"]}

- :adfmt-x283744:`Reuse: common processor or module definitions can serve multiple boards.`
- :adfmt-x283744:`Separation: silicon-level details stay separate from module and carrier-board choices.`
- :adfmt-x283744:`Maintainability: a fix to a shared definition can be applied consistently across products after validation.`
- :adfmt-x283744:`Reviewability: board-specific changes are easier to locate when common definitions are not duplicated.`
- :adfmt-x283744:`Variant management: product DTS files can select different connectors, peripherals, or pin configurations while retaining a common base.`

.. END:list:0:1:3

What a DTSI is not
------------------

:adfmt-x283744:`A .dtsi is not a separate runtime configuration, driver, kernel module, or independent binary. Linux does not normally load a .dtsi file at boot. It is source text used during Device Tree compilation; the compiled Device Tree Blob (DTB) is what is passed to the kernel.`

.. START:table:0:1:6

.. csv-table::
   :header: ":adfmt-x283744:`File / term`", ":adfmt-x283744:`Role`"
   :align: center
   :class: align-center

   ":adfmt-x283744:`.dtsi`", ":adfmt-x283744:`Reusable Device Tree source fragment; included during source composition.`"
   ":adfmt-x283744:`.dts`", ":adfmt-x283744:`Main source for a board or product configuration; commonly includes shared files.`"
   ":adfmt-x283744:`.dtb`", ":adfmt-x283744:`Compiled binary Device Tree supplied to the bootloader/kernel.`"
   ":adfmt-x283744:`.dtbo`", ":adfmt-x283744:`Compiled overlay binary applied to a base tree in supported overlay workflows.`"
   ":adfmt-x283744:`DTC`", ":adfmt-x283744:`Device Tree Compiler; converts source into binary output and can report syntax errors.`"

.. END:table:0:1:6

Key idea
--------

:adfmt-x283744:`Think of a DTSI as a reusable chapter in a larger hardware description. It contributes source definitions, but the final board configuration is the result of the whole include and merge process.`

.. START:section:0:2

2. Typical file hierarchy in an embedded BSP
============================================

.. END:section:0:2

:adfmt-x283744:`A practical Device Tree hierarchy often follows the physical design. The SoC file describes processor-level hardware; a module file adds the SoM design; a carrier file describes shared carrier circuitry; and the final product DTS selects the exact combination and product-specific settings. The actual naming and depth vary by vendor, kernel release, and BSP.`

.. START:image:0:2:1

.. image:: _images/selection-30.png
   :width: 80%
   :align: center

.. END:image:0:2:1

|

Common responsibilities by layer
--------------------------------

.. START:table:0:2:3

.. csv-table::
   :header: ":adfmt-x283744:`Layer / file type`", ":adfmt-x283744:`Usually contains`", ":adfmt-x283744:`Avoid placing here`"
   :align: center
   :class: align-center

   ":adfmt-x283744:`SoC .dtsi`", ":adfmt-x283744:`CPU, internal buses, on-chip peripherals, interrupt and clock relationships`", ":adfmt-x283744:`Product-specific connector wiring or customer branding`"
   ":adfmt-x283744:`SoM .dtsi`", ":adfmt-x283744:`Memory setup, module routing choices, module-level regulators and interfaces`", ":adfmt-x283744:`Carrier-only devices unless they are truly common to the module`"
   ":adfmt-x283744:`Carrier/common .dtsi`", ":adfmt-x283744:`Shared carrier circuitry, connector-related nodes, common external devices`", ":adfmt-x283744:`One-off options for a single product variant`"
   ":adfmt-x283744:`Product .dts`", ":adfmt-x283744:`Includes, final enable/disable choices, board revision differences, product-specific additions`", ":adfmt-x283744:`Large copied definitions already maintained in shared files`"

.. END:table:0:2:3

Example hierarchy (illustrative)
--------------------------------

.. START:table:0:2:5

.. code-block:: text

   :adfmt-x193a4e:`arch/arm64/boot/dts/vendor/`   :adfmt-x193a4e:`soc-family.dtsi`   :adfmt-x193a4e:`module-family.dtsi`   :adfmt-x193a4e:`carrier-common.dtsi`   :adfmt-x193a4e:`product-a.dts`   :adfmt-x193a4e:`product-b.dts`

.. END:table:0:2:5

:adfmt-x283744:`This is a conceptual example, not a guaranteed PHYTEC source-tree path. In a real BSP, inspect the kernel source and vendor documentation for the exact file names and include order.`

Why the hierarchy matters
-------------------------

:adfmt-x283744:`If a peripheral is physically part of the SoC, its baseline node belongs near the SoC description. If its routing or supply depends on the SoM, module-level files may carry that information. If it is attached to a carrier connector or external chip, carrier-level or product-level files are usually more appropriate. The aim is to make ownership clear and reduce accidental coupling.`

.. START:section:0:3

3. How include files become one Device Tree
===========================================

.. END:section:0:3

.. START:image:0:3:0

.. image:: _images/selection-39.png
   :width: 80%
   :align: center

.. END:image:0:3:0

|

:adfmt-x283744:`The main DTS source includes the shared DTSI files. The compiler's preprocessing and parsing stages resolve the source composition, then the Device Tree Compiler (dtc) emits a binary tree. In the assembled source, nodes with the same full path represent the same node and can be extended by later definitions; properties may be added or updated. The exact build commands and include search paths depend on the BSP build system.`

Include syntax
--------------

.. START:table:0:3:3

.. code-block:: text

   :adfmt-x193a4e:`/include/ "soc-family.dtsi"` :adfmt-x193a4e:`/include/ "module-family.dtsi"`  :adfmt-x193a4e:`/ {`     :adfmt-x193a4e:`model = "Example Product Board";`     :adfmt-x193a4e:`compatible = "vendor,example-product";` :adfmt-x193a4e:`};`

.. END:table:0:3:3

:adfmt-x283744:`The /include/ directive is a common Device Tree source form. DTS sources may also use C-preprocessor include directives in build environments that preprocess Device Tree source. Follow the style already used in the target kernel/BSP files rather than mixing conventions without a reason.`

Include order and source organization
-------------------------------------

:adfmt-x283744:`A common pattern is to include foundational SoC definitions first, then module and carrier definitions, and finally make product-level selections in the main DTS. The order can matter when later definitions extend or alter earlier node content. Include order is not a substitute for understanding node paths and property ownership.`

Flattening and output
---------------------

.. START:list:0:3:8

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x283744:`The compiler works from the composed source; the kernel receives a compiled tree, not a stack of separate DTSI files.`", ":adfmt-x283744:`The generated DTB represents the selected board configuration at build time.`", ":adfmt-x283744:`If a shared DTSI changes, rebuild the relevant DTB and confirm the intended DTB is deployed.`", ":adfmt-x283744:`A successful build proves syntax and compilation, not necessarily that the hardware description is electrically or functionally correct.`"]}

- :adfmt-x283744:`The compiler works from the composed source; the kernel receives a compiled tree, not a stack of separate DTSI files.`
- :adfmt-x283744:`The generated DTB represents the selected board configuration at build time.`
- :adfmt-x283744:`If a shared DTSI changes, rebuild the relevant DTB and confirm the intended DTB is deployed.`
- :adfmt-x283744:`A successful build proves syntax and compilation, not necessarily that the hardware description is electrically or functionally correct.`

.. END:list:0:3:8

.. START:section:0:4

4. Node reuse, labels, and extending definitions
================================================

.. END:section:0:4

:adfmt-x283744:`A DTSI can define a node once and another source file can refer to that node by label. Labels make references readable and allow board files to enable a peripheral, adjust a property, or add child nodes without copying the entire original node.`

Example: shared peripheral disabled by default
----------------------------------------------

.. START:table:0:4:2

.. code-block:: text

   :adfmt-x193a4e:`/* In a shared SoC or module include file */`\ &\ :adfmt-x193a4e:`uart3 {`    :adfmt-x193a4e:`status = "disabled";};`

.. END:table:0:4:2

:adfmt-x283744:`A board source can then enable the interface if the board actually routes and supports it:`

.. START:table:0:4:4

.. code-block:: text

   :adfmt-x193a4e:`/* In the product DTS */` :adfmt-x193a4e:`&uart3 {`     :adfmt-x193a4e:`status = "okay";`     :adfmt-x193a4e:`pinctrl-names = "default";`     :adfmt-x193a4e:`pinctrl-0 = <&uart3_pins>;` :adfmt-x193a4e:`};`

.. END:table:0:4:4

:adfmt-x283744:`The labels uart3 and uart3_pins are illustrative. A real label, property, compatible string, and pin group must be confirmed in the target source tree and hardware documentation.`

Common node modification patterns
---------------------------------

.. START:table:0:4:7

.. csv-table::
   :header: ":adfmt-x283744:`Pattern`", ":adfmt-x283744:`Purpose`", ":adfmt-x283744:`Review question`"
   :align: center
   :class: align-center

   ":adfmt-x283744:`status = ""okay""`", ":adfmt-x283744:`Enable a node for the final board configuration`", ":adfmt-x283744:`Are power, pins, and external wiring present?`"
   ":adfmt-x283744:`status = ""disabled""`", ":adfmt-x283744:`Keep a defined device inactive in a product variant`", ":adfmt-x283744:`Does another file or boot flow enable it later?`"
   ":adfmt-x283744:`Add property`", ":adfmt-x283744:`Supply board-specific configuration`", ":adfmt-x283744:`Does the binding and driver expect this property?`"
   ":adfmt-x283744:`Add child node`", ":adfmt-x283744:`Describe an attached device or subcomponent`", ":adfmt-x283744:`Is its address, interrupt, bus, and supply correct?`"
   ":adfmt-x283744:`Reference label`", ":adfmt-x283744:`Connect nodes through phandles`", ":adfmt-x283744:`Does the label exist and point to the intended node?`"

.. END:table:0:4:7

Important distinction
---------------------

:adfmt-x283744:`A DTSI is not a textual copy-and-paste template alone. Its nodes participate in the same logical Device Tree. A later source fragment may extend a node already defined elsewhere by using its label or by defining the same path, depending on the source style. Engineers should understand the target node's original properties before modifying it.`

.. START:section:0:5

5. Practical example: composing a product Device Tree
=====================================================

.. END:section:0:5

:adfmt-x283744:`The following simplified example shows how a board source can include shared definitions and make a product-level selection. It is intentionally generic and does not represent a validated PHYTEC board configuration.`

Shared module include (module-example.dtsi)
-------------------------------------------

.. START:table:0:5:2

.. code-block:: text

   :adfmt-x193a4e:`/ {`     :adfmt-x193a4e:`chosen {`         :adfmt-x193a4e:`/* Shared default boot-console choice may be defined here`            :adfmt-x193a4e:`in a real platform, if appropriate. */`     :adfmt-x193a4e:`};` :adfmt-x193a4e:`};`  :adfmt-x193a4e:`&uart2 {`     :adfmt-x193a4e:`status = "disabled";` :adfmt-x193a4e:`};`

.. END:table:0:5:2

Product source (product-example.dts)
------------------------------------

.. START:table:0:5:4

.. code-block:: text

   :adfmt-x193a4e:`/dts-v1/;`  :adfmt-x193a4e:`/include/ "soc-example.dtsi"` :adfmt-x193a4e:`/include/ "module-example.dtsi"` :adfmt-x193a4e:`/include/ "carrier-example.dtsi"`  :adfmt-x193a4e:`/ {`     :adfmt-x193a4e:`model = "Example Embedded Product";`     :adfmt-x193a4e:`compatible = "example,embedded-product";` :adfmt-x193a4e:`};`  :adfmt-x193a4e:`&uart2 {`     :adfmt-x193a4e:`status = "okay";` :adfmt-x193a4e:`};`

.. END:table:0:5:4

What this demonstrates
----------------------

.. START:list:0:5:6

.. LIST_META: {"type": "enumerated", "head": "", "items": [":adfmt-x283744:`The product DTS starts the composition and includes shared source files.`", ":adfmt-x283744:`The module include describes a common module-level baseline.`", ":adfmt-x283744:`The product file selects a different final status for the UART node.`", ":adfmt-x283744:`The compiled DTB contains the final merged result for this product.`"]}

#. :adfmt-x283744:`The product DTS starts the composition and includes shared source files.`
#. :adfmt-x283744:`The module include describes a common module-level baseline.`
#. :adfmt-x283744:`The product file selects a different final status for the UART node.`
#. :adfmt-x283744:`The compiled DTB contains the final merged result for this product.`

.. END:list:0:5:6

Before applying this pattern to real hardware
---------------------------------------------

.. START:list:0:5:8

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x283744:`Confirm the node label and its parent bus address in the real source.`", ":adfmt-x283744:`Check whether the peripheral pins are routed to the carrier connector or used elsewhere.`", ":adfmt-x283744:`Verify pin multiplexing, clocks, resets, power rails, and any required transceiver.`", ":adfmt-x283744:`Use the kernel binding documentation to confirm the property names and values.`", ":adfmt-x283744:`Do not enable a peripheral solely because its node exists in the SoC DTSI.`"]}

- :adfmt-x283744:`Confirm the node label and its parent bus address in the real source.`
- :adfmt-x283744:`Check whether the peripheral pins are routed to the carrier connector or used elsewhere.`
- :adfmt-x283744:`Verify pin multiplexing, clocks, resets, power rails, and any required transceiver.`
- :adfmt-x283744:`Use the kernel binding documentation to confirm the property names and values.`
- :adfmt-x283744:`Do not enable a peripheral solely because its node exists in the SoC DTSI.`

.. END:list:0:5:8

.. START:section:0:6

6. Working with DTSI files in a PHYTEC BSP
==========================================

.. END:section:0:6

:adfmt-x283744:`PHYTEC BSPs are based on specific processor families, kernel versions, board designs, and build configurations. The correct Device Tree source location and build target depend on the product and BSP release. Treat the following as a safe discovery workflow; paths and commands are examples and must be adapted to the checked-out BSP.`

Locate the active source and include chain
------------------------------------------

.. START:table:0:6:2

.. code-block:: text

   :adfmt-x193a4e:`# From the kernel source or BSP workspace` :adfmt-x193a4e:`find . -name '*.dts' -o -name '*.dtsi'`  :adfmt-x193a4e:`# Search for a board compatible string or model name` :adfmt-x193a4e:`grep -R 'compatible = ' --include='*.dts' --include='*.dtsi' .`

.. END:table:0:6:2

:adfmt-x283744:`Use the product's machine configuration, kernel recipe, and build logs to identify which DTS is compiled. A source file with a similar board name may belong to another revision or an unused configuration.`

Inspect include relationships
-----------------------------

.. START:table:0:6:5

.. code-block:: text

   :adfmt-x193a4e:`# Search for include directives` :adfmt-x193a4e:`grep -R '/include/' --include='*.dts' --include='*.dtsi' .`  :adfmt-x193a4e:`# Search for a node label or peripheral name` :adfmt-x193a4e:`grep -R '&uart' --include='*.dts' --include='*.dtsi' .`

.. END:table:0:6:5

Build and verify
----------------

:adfmt-x283744:`In a Yocto-based BSP, the supported build command is generally issued through BitBake for the BSP's configured kernel or image target. Do not assume a universal recipe name or deploy directory. Consult the BSP release's build instructions and capture the actual DTB artifact path from the build output.`

.. START:list:0:6:8

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x283744:`Build the intended machine/product configuration.`", ":adfmt-x283744:`Check compiler output for warnings or errors.`", ":adfmt-x283744:`Confirm the DTB timestamp and board-specific filename.`", ":adfmt-x283744:`Deploy only the correct artifact using the BSP's documented update method.`", ":adfmt-x283744:`Boot and inspect the running tree and device logs after deployment.`"]}

- :adfmt-x283744:`Build the intended machine/product configuration.`
- :adfmt-x283744:`Check compiler output for warnings or errors.`
- :adfmt-x283744:`Confirm the DTB timestamp and board-specific filename.`
- :adfmt-x283744:`Deploy only the correct artifact using the BSP's documented update method.`
- :adfmt-x283744:`Boot and inspect the running tree and device logs after deployment.`

.. END:list:0:6:8

.. START:section:0:7

7. Validation: source, binary, and running system
=================================================

.. END:section:0:7

:adfmt-x283744:`DTSI changes should be validated at three levels. Source-level review checks whether the right files and nodes were changed. Binary-level inspection checks what was compiled. Runtime validation checks whether the booted kernel received the intended Device Tree and whether drivers probed successfully.`

Source-level checks
-------------------

.. START:list:0:7:2

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x283744:`The intended product DTS includes the changed DTSI.`", ":adfmt-x283744:`The file is part of the active build configuration, not an unused copy.`", ":adfmt-x283744:`The node path, label, compatible string, and property names match the target binding.`", ":adfmt-x283744:`No unintended duplicate or conflicting definitions were introduced.`"]}

- :adfmt-x283744:`The intended product DTS includes the changed DTSI.`
- :adfmt-x283744:`The file is part of the active build configuration, not an unused copy.`
- :adfmt-x283744:`The node path, label, compatible string, and property names match the target binding.`
- :adfmt-x283744:`No unintended duplicate or conflicting definitions were introduced.`

.. END:list:0:7:2

Binary inspection
-----------------

.. START:table:0:7:4

.. code-block:: text

   :adfmt-x193a4e:`# Example: convert a DTB back to readable DTS for inspection` :adfmt-x193a4e:`dtc -I dtb -O dts -o extracted-tree.dts path/to/board.dtb`  :adfmt-x193a4e:`# Search the extracted tree for the node or property of interest` :adfmt-x193a4e:`grep -n -A12 -B4 'uart2' extracted-tree.dts`

.. END:table:0:7:4

:adfmt-x283744:`The command is generic; dtc availability and warning behavior vary. Decompiled output may contain generated labels or formatting differences and should be used for verification, not as the preferred editable source.`

Inspect the live Device Tree
----------------------------

.. START:table:0:7:7

.. code-block:: text

   :adfmt-x193a4e:`# Linux exposes the live tree here on many systems` :adfmt-x193a4e:`ls /proc/device-tree`  :adfmt-x193a4e:`# Example: inspect a node status if the path is known` :adfmt-x193a4e:`cat /proc/device-tree/path/to/device/status`

.. END:table:0:7:7

:adfmt-x283744:`Paths under /proc/device-tree are directory-like representations of nodes and properties. Property values may be binary or contain NUL terminators, so cat output can look unusual. Use strings, hexdump, or a suitable Device Tree inspection utility when needed.`

Runtime log review
------------------

.. START:code:0:7:10

.. code-block:: console

   $ dmesg | grep -i -E 'probe|failed|error|uart|i2c|spi|gpio'

.. END:code:0:7:10

:adfmt-x283744:`A correct Device Tree does not guarantee a peripheral works: driver support, clocking, power, pin mux, board wiring, and the external device all matter.`

.. START:section:0:8

8. Troubleshooting common DTSI issues
=====================================

.. END:section:0:8

.. START:table:0:8:0

.. csv-table::
   :header: ":adfmt-x283744:`Symptom`", ":adfmt-x283744:`Likely cause`", ":adfmt-x283744:`What to check`"
   :align: center
   :class: align-center

   ":adfmt-x283744:`Include file not found`", ":adfmt-x283744:`Incorrect relative path, missing file, wrong build include path`", ":adfmt-x283744:`Check include statement, source directory, and active kernel tree`"
   ":adfmt-x283744:`Syntax error / dtc failure`", ":adfmt-x283744:`Missing semicolon, brace, quote, or malformed property`", ":adfmt-x283744:`Review nearby lines; inspect compiler line and column`"
   ":adfmt-x283744:`Node change has no effect`", ":adfmt-x283744:`Edited inactive DTSI or wrong DTB deployed`", ":adfmt-x283744:`Trace active product DTS, build target, artifact and boot selection`"
   ":adfmt-x283744:`Peripheral remains disabled`", ":adfmt-x283744:`Later definition or product setting keeps status disabled`", ":adfmt-x283744:`Search all included files and inspect final compiled DTB`"
   ":adfmt-x283744:`Driver does not probe`", ":adfmt-x283744:`Wrong compatible, missing clock/supply/interrupt, invalid pinctrl`", ":adfmt-x283744:`Compare binding, kernel logs, schematic and known-good board tree`"
   ":adfmt-x283744:`Build warnings about properties`", ":adfmt-x283744:`Property is unknown, deprecated, or malformed for binding`", ":adfmt-x283744:`Check kernel binding documentation and target kernel version`"
   ":adfmt-x283744:`Duplicate or conflicting settings`", ":adfmt-x283744:`Definitions repeated across layers without clear ownership`", ":adfmt-x283744:`Consolidate shared data and keep product overrides intentional`"
   ":adfmt-x283744:`Works on one revision only`", ":adfmt-x283744:`Pin routing, power, or component differs by hardware revision`", ":adfmt-x283744:`Check schematic/BOM and maintain revision-specific DTS or include`"

.. END:table:0:8:0

A disciplined debug sequence
----------------------------

.. START:list:0:8:2

.. LIST_META: {"type": "enumerated", "head": "", "items": [":adfmt-x283744:`Identify the exact board, revision, BSP release, kernel version, and booted DTB.`", ":adfmt-x283744:`Find the product DTS and trace its include chain.`", ":adfmt-x283744:`Inspect the final compiled DTB rather than only the edited source.`", ":adfmt-x283744:`Compare the relevant node with a known-good configuration.`", ":adfmt-x283744:`Review kernel binding, pin mux, power, clocks, reset, and external wiring.`", ":adfmt-x283744:`Boot and capture dmesg; document the change and test evidence.`"]}

#. :adfmt-x283744:`Identify the exact board, revision, BSP release, kernel version, and booted DTB.`
#. :adfmt-x283744:`Find the product DTS and trace its include chain.`
#. :adfmt-x283744:`Inspect the final compiled DTB rather than only the edited source.`
#. :adfmt-x283744:`Compare the relevant node with a known-good configuration.`
#. :adfmt-x283744:`Review kernel binding, pin mux, power, clocks, reset, and external wiring.`
#. :adfmt-x283744:`Boot and capture dmesg; document the change and test evidence.`

.. END:list:0:8:2

Avoid risky shortcuts
---------------------

:adfmt-x283744:`Do not copy a large peripheral node from a different kernel version without checking binding changes. Do not enable all peripherals in a shared DTSI just to make them available. Do not edit generated build output as the source of truth. Keep changes minimal, reviewable, and tied to the actual schematic and product variant.`

.. START:section:0:9

9. Engineering checklist and glossary
=====================================

.. END:section:0:9

DTSI change checklist
---------------------

.. START:list:0:9:1

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x283744:`Correct product DTS and BSP release identified.`", ":adfmt-x283744:`Include file is part of the active source composition.`", ":adfmt-x283744:`Ownership of the change is appropriate: SoC, module, carrier, or product.`", ":adfmt-x283744:`Node path, label, compatible string, and properties verified against source and binding.`", ":adfmt-x283744:`Hardware conditions checked: routing, pin mux, clocks, reset, power, interrupt and external components.`", ":adfmt-x283744:`Source compiles with the intended BSP configuration.`", ":adfmt-x283744:`Final DTB inspected to confirm expected node and property values.`", ":adfmt-x283744:`Correct DTB deployed and booted on the target board.`", ":adfmt-x283744:`Runtime Device Tree and kernel logs reviewed.`", ":adfmt-x283744:`Test results, board revision, source change, and artifact version recorded.`"]}

- :adfmt-x283744:`Correct product DTS and BSP release identified.`
- :adfmt-x283744:`Include file is part of the active source composition.`
- :adfmt-x283744:`Ownership of the change is appropriate: SoC, module, carrier, or product.`
- :adfmt-x283744:`Node path, label, compatible string, and properties verified against source and binding.`
- :adfmt-x283744:`Hardware conditions checked: routing, pin mux, clocks, reset, power, interrupt and external components.`
- :adfmt-x283744:`Source compiles with the intended BSP configuration.`
- :adfmt-x283744:`Final DTB inspected to confirm expected node and property values.`
- :adfmt-x283744:`Correct DTB deployed and booted on the target board.`
- :adfmt-x283744:`Runtime Device Tree and kernel logs reviewed.`
- :adfmt-x283744:`Test results, board revision, source change, and artifact version recorded.`

.. END:list:0:9:1

Glossary
--------

.. START:table:0:9:3

.. csv-table::
   :header: ":adfmt-x283744:`Term`", ":adfmt-x283744:`Meaning`"
   :align: center
   :class: align-center

   ":adfmt-x283744:`Device Tree (DT)`", ":adfmt-x283744:`Structured hardware description supplied to the Linux kernel.`"
   ":adfmt-x283744:`DTS`", ":adfmt-x283744:`Human-readable Device Tree source, typically the main board/product source.`"
   ":adfmt-x283744:`DTSI`", ":adfmt-x283744:`Reusable Device Tree source fragment included by another source file.`"
   ":adfmt-x283744:`DTB`", ":adfmt-x283744:`Compiled Device Tree Blob used by the bootloader/kernel.`"
   ":adfmt-x283744:`DTBO`", ":adfmt-x283744:`Compiled Device Tree Overlay binary used to modify a base tree in supported flows.`"
   ":adfmt-x283744:`DTC`", ":adfmt-x283744:`Device Tree Compiler.`"
   ":adfmt-x283744:`SoC`", ":adfmt-x283744:`System on Chip; processor and integrated hardware blocks.`"
   ":adfmt-x283744:`SoM`", ":adfmt-x283744:`System on Module; processor module with memory and supporting circuitry.`"
   ":adfmt-x283744:`Carrier board`", ":adfmt-x283744:`Board that hosts the SoM and provides connectors and external circuitry.`"
   ":adfmt-x283744:`Binding`", ":adfmt-x283744:`Documentation describing a hardware node's compatible string and expected properties.`"
   ":adfmt-x283744:`Phandle`", ":adfmt-x283744:`Numeric reference linking Device Tree nodes or resources.`"
   ":adfmt-x283744:`Pinctrl`", ":adfmt-x283744:`Linux subsystem and Device Tree configuration used to describe pin multiplexing and pin settings.`"

.. END:table:0:9:3

References and further reading
------------------------------

:adfmt-x283744:`Linux Device Tree usage and source documentation: https://docs.kernel.org/devicetree/`

:adfmt-x283744:`Device Tree Compiler (dtc) project: https://git.kernel.org/pub/scm/utils/dtc/dtc.git/`

:adfmt-x283744:`PHYTEC BSP documentation portal: https://www.phytec.com/support/documentation/`

:adfmt-x283744:`For board-specific details, use the exact PHYTEC product manual, BSP release notes, kernel source tree, schematic, and binding documentation shipped with or referenced by that release.`

:adfmt-bx4f81bd:`Technical note: examples in this guide are illustrative. File names, labels, commands, kernel properties, and build targets must be checked against the exact PHYTEC board and BSP release before use.`
