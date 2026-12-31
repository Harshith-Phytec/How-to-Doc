.. role:: adfmt-bx164e63

.. role:: adfmt-bx263942

.. role:: adfmt-ix087f8c

.. role:: adfmt-x087f8c

.. role:: adfmt-x193744

.. role:: adfmt-x263942

.. START:section:0:0

.. END:section:0:0

| :adfmt-bx164e63:`DEVICE TREE`
| :adfmt-bx164e63:`OVERLAYS (DTO)`

:adfmt-x087f8c:`From Fundamentals to Modular Embedded Linux Configuration`

.. START:image:0:0:2

.. image:: _images/selection-2.png
   :width: 80%
   :align: center

.. END:image:0:0:2

|

:adfmt-ix087f8c:`A Device Tree Overlay is a focused configuration layer applied to a compatible base hardware description.`

:adfmt-x263942:`Professional technical guide`

:adfmt-x263942:`This guide begins with the overlay concept itself and develops it through architecture, syntax, boot integration, practical` :adfmt-x263942:`selection`\ :adfmt-x263942:`,` :adfmt-x263942:`validation,` :adfmt-x263942:`and troubleshooting. It is designed as a standalone learning document while keeping the earlier Device Tree /` :adfmt-x263942:`Yocto` :adfmt-x263942:`guide’s broader topics out of scope.`

.. START:section:0:1

1. Device Tree Overlays: The Core Idea
======================================

.. END:section:0:1

:adfmt-x263942:`Embedded Linux must know which hardware exists on a board and how that hardware is connected. A Device Tree provides this hardware description to the operating system. In many products, however, the physical platform is not identical in every deployment: an expansion module may be optional, a connector may be wired differently on a variant, or a product may support several approved accessory combinations.`

:adfmt-x263942:`A Device Tree Overlay (DTO) is a small, separately maintained Device Tree fragment intended to be applied to a compatible base Device Tree. It adds or changes selected parts of the hardware description. The base tree` :adfmt-x263942:`remains on` :adfmt-x263942:`the platform foundation; the overlay expresses a specific` :adfmt-x263942:`additional` :adfmt-x263942:`configuration.`

:adfmt-x263942:`A useful analogy is a building plan. The base tree is the main floor plan showing the building’s permanent structure. An overlay is a documented modification for a particular installation—for example, adding a supported room or fitting. It must align with the existing structure and cannot magically create physical wiring that is absent.`

.. START:section:0:2

2. Why Overlays Exist
=====================

.. END:section:0:2

:adfmt-x263942:`Without overlays, a small hardware variation may lead to separate complete Device Tree files. As the number of variants grows, duplicated descriptions can become difficult to` :adfmt-x263942:`maintain`\ :adfmt-x263942:`: a common update must be copied into multiple` :adfmt-x263942:`files;` :adfmt-x263942:`differences can drift, and it becomes harder to` :adfmt-x263942:`identify` :adfmt-x263942:`which configuration belongs to a particular assembly.`

.. START:image:0:2:1

.. image:: _images/selection-12.png
   :width: 80%
   :align: center

.. END:image:0:2:1

|

:adfmt-ix087f8c:`A shared base description can be paired with separately managed configuration fragments, provided the options are verified as compatible.`

The overlay approach can help
-----------------------------

.. START:list:0:2:4

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x263942:`Reuse a common platform description across supported product variants.`", ":adfmt-x263942:`Keep optional add-on or expansion-board descriptions separate from the base configuration.`", ":adfmt-x263942:`Enable a documented feature only when the corresponding hardware is fitted and supported.`", ":adfmt-x263942:`Reduce duplication when a configuration change affects only a limited part of the hardware tree.`", ":adfmt-x263942:`Make the selected configuration more explicit during product setup, manufacturing,` :adfmt-x263942:`deployment,` :adfmt-x263942:`or boot configuration.`"]}

- :adfmt-x263942:`Reuse a common platform description across supported product variants.`
- :adfmt-x263942:`Keep optional add-on or expansion-board descriptions separate from the base configuration.`
- :adfmt-x263942:`Enable a documented feature only when the corresponding hardware is fitted and supported.`
- :adfmt-x263942:`Reduce duplication when a configuration change affects only a limited part of the hardware tree.`
- :adfmt-x263942:`Make the selected configuration more explicit during product setup, manufacturing,` :adfmt-x263942:`deployment,` :adfmt-x263942:`or boot configuration.`

.. END:list:0:2:4

:adfmt-x263942:`The benefit is modularity—not automatic hardware discovery. An overlay is` :adfmt-x263942:`generally selected` :adfmt-x263942:`by a boot configuration, bootloader script, image packaging` :adfmt-x263942:`mechanism,` :adfmt-x263942:`or supported runtime mechanism. A system must know which overlay to apply.`

.. START:section:0:3

3. Where the Overlay Sits in the Embedded Linux Architecture
============================================================

.. END:section:0:3

:adfmt-x263942:`An overlay is part of the hardware-description path, not a` :adfmt-x263942:`driver,` :adfmt-x263942:`and not a hardware control protocol. It supplies information that the kernel uses to` :adfmt-x263942:`identify` :adfmt-x263942:`devices, their resources,` :adfmt-x263942:`connections,` :adfmt-x263942:`and configuration. The driver still` :adfmt-x263942:`has to` :adfmt-x263942:`exist and support the device. The hardware still has to be present, powered,` :adfmt-x263942:`routed,` :adfmt-x263942:`and electrically functional.`

.. START:image:0:3:1

.. image:: _images/selection-23.png
   :width: 80%
   :align: center

.. END:image:0:3:1

|

:adfmt-ix087f8c:`A common boot-time flow loads the base tree, applies the overlay and passes the resulting tree to Linux.`

Key roles
---------

.. START:list:0:3:4

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x263942:`Board` :adfmt-x263942:`hardware` :adfmt-x263942:`defines what is physically present and how signals, power and connectors are wired.`", ":adfmt-x263942:`Base Device Tree: describes the normal SoC,` :adfmt-x263942:`module,` :adfmt-x263942:`and carrier-board platform.`", ":adfmt-x263942:`Overlay: provides an additional or variant-specific description that targets selected base-tree nodes.`", ":adfmt-x263942:`Bootloader / overlay` :adfmt-x263942:`mechanism` :adfmt-x263942:`loads and merges the overlay according to the platform’s supported boot flow.`", ":adfmt-x263942:`Linux kernel: consumes the final hardware description and performs device matching, resource setup and driver probing.`", ":adfmt-x263942:`Driver: implements` :adfmt-x263942:`the device operation` :adfmt-x263942:`after the kernel has` :adfmt-x263942:`identified` :adfmt-x263942:`and configured it.`"]}

- :adfmt-x263942:`Board` :adfmt-x263942:`hardware` :adfmt-x263942:`defines what is physically present and how signals, power and connectors are wired.`
- :adfmt-x263942:`Base Device Tree: describes the normal SoC,` :adfmt-x263942:`module,` :adfmt-x263942:`and carrier-board platform.`
- :adfmt-x263942:`Overlay: provides an additional or variant-specific description that targets selected base-tree nodes.`
- :adfmt-x263942:`Bootloader / overlay` :adfmt-x263942:`mechanism` :adfmt-x263942:`loads and merges the overlay according to the platform’s supported boot flow.`
- :adfmt-x263942:`Linux kernel: consumes the final hardware description and performs device matching, resource setup and driver probing.`
- :adfmt-x263942:`Driver: implements` :adfmt-x263942:`the device operation` :adfmt-x263942:`after the kernel has` :adfmt-x263942:`identified` :adfmt-x263942:`and configured it.`

.. END:list:0:3:4

.. START:section:0:4

4. Base Tree, Overlay and Final Working Tree
============================================

.. END:section:0:4

:adfmt-x263942:`A base DTB is the compiled description selected for the platform. A DTBO is` :adfmt-x263942:`a` :adfmt-x263942:`compiled overlay fragment. When the overlay is applied, its changes are merged into a working Device Tree representation, commonly called the working FDT in U-Boot terminology. The kernel receives this resulting tree in a typical boot-time flow.`

.. START:image:0:4:1

.. image:: _images/selection-34.png
   :width: 80%
   :align: center

.. END:image:0:4:1

|

:adfmt-ix087f8c:`The fragment identifies a target node and supplies content to merge into the working tree.`

What can an overlay change?
---------------------------

.. START:list:0:4:4

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x263942:`Add a child node under an existing node.`", ":adfmt-x263942:`Add or update properties on a targeted node.`", ":adfmt-x263942:`Enable or disable a node using a status property, where that change is appropriate and supported.`", ":adfmt-x263942:`Describe optional devices or configuration associated with a specific supported hardware arrangement.`"]}

- :adfmt-x263942:`Add a child node under an existing node.`
- :adfmt-x263942:`Add or update properties on a targeted node.`
- :adfmt-x263942:`Enable or disable a node using a status property, where that change is appropriate and supported.`
- :adfmt-x263942:`Describe optional devices or configuration associated with a specific supported hardware arrangement.`

.. END:list:0:4:4

:adfmt-x263942:`The overlay’s scope is determined by the content it carries and the target nodes it references. A change that looks small in source code can still affect important hardware resources, so it must be reviewed for pin, clock, interrupt, DMA, power and bus conflicts where applicable.`

.. START:section:0:5

5. Device Tree vs Device Tree Overlay
=====================================

.. END:section:0:5

.. START:table:0:5:0

.. csv-table::
   :header: ":adfmt-x263942:`Comparison`", ":adfmt-x263942:`Base Device Tree`", ":adfmt-x263942:`Device Tree Overlay`"
   :align: center
   :class: align-center

   ":adfmt-x263942:`Main purpose`", ":adfmt-x263942:`Describe baseline platform hardware`", ":adfmt-x263942:`Describe a focused optional change or extension`"
   ":adfmt-x263942:`Typical coverage`", ":adfmt-x263942:`SoC, module, carrier board and normal peripherals`", ":adfmt-x263942:`Selected nodes, add-on hardware or configuration variant`"
   ":adfmt-x263942:`Build artifact`", ":adfmt-x263942:`DTB`", ":adfmt-x263942:`DTBO`"
   ":adfmt-x263942:`Relationship`", ":adfmt-x263942:`Chosen as the starting tree`", ":adfmt-x263942:`Applied to a compatible starting tree`"
   ":adfmt-x263942:`Dependency`", ":adfmt-x263942:`Defines the expected platform`", ":adfmt-x263942:`May depend on base-tree nodes, labels and configuration`"
   ":adfmt-x263942:`Maintenance`", ":adfmt-x263942:`Central platform definition`", ":adfmt-x263942:`Separately maintained reusable configuration fragment`"
   ":adfmt-x263942:`Typical selection`", ":adfmt-x263942:`Board/BSP boot configuration`", ":adfmt-x263942:`Variant, accessory or deployment configuration`"
   ":adfmt-x263942:`Main caution`", ":adfmt-x263942:`Must match the board revision`", ":adfmt-x263942:`Must match base tree and physical hardware`"

.. END:table:0:5:0

.. START:section:0:6

6. DTS, DTB, DTBO: How the Files Relate
=======================================

.. END:section:0:6

:adfmt-x263942:`DTS and DTSI are human-readable source forms used to describe Device Tree content. A DTB is the compiled binary form of a base tree. An overlay source is written in Device Tree syntax with overlay-specific structure` :adfmt-x263942:`and is compiled into a DTBO. The overlay is not simply a second full DTB: its fragments are intended to be applied to a target tree.`

.. START:table:0:6:1

.. code-block:: text

   :adfmt-x193744:`Base source  ──compile──>  Base DTB` :adfmt-x193744:`Overlay source ──compile──>  Overlay DTBO` :adfmt-x193744:`Base DTB + compatible DTBO ──apply──>  Merged working Device Tree`

.. END:table:0:6:1

:adfmt-x263942:`The overlay compiler and bootloader need the appropriate symbols or target references to identify the nodes being modified. The details depend on the build system, compiler flags and the overlay application method.`

.. START:section:0:7

7. Reading an Overlay Fragment
==============================

.. END:section:0:7

:adfmt-x263942:`A common overlay source contains a plugin marker, one or more fragments, a target reference and an __overlay__ block. Each fragment describes where its content should be applied. A target can be expressed using a label reference or another supported target mechanism.`

.. START:table:0:7:1

.. code-block:: text

   :adfmt-x193744:`/dts-v1/;` :adfmt-x193744:`/plugin/;`  :adfmt-x193744:`/ {`     :adfmt-x193744:`fragment@0 {`         :adfmt-x193744:`target = <&existing_node>;`          :adfmt-x193744:`__overlay__ {`             :adfmt-x193744:`status = "okay";`              :adfmt-x193744:`/* Additional properties or child nodes`                :adfmt-x193744:`belong here when valid for the device. */`         :adfmt-x193744:`};`     :adfmt-x193744:`};` :adfmt-x193744:`};`

.. END:table:0:7:1

Meaning of the important pieces
-------------------------------

.. START:list:0:7:3

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x263942:`/dts-v1/;: declares the Device Tree source format version.`", ":adfmt-x263942:`/plugin/;: identifies the source as an overlay-style source for supported tooling.`", ":adfmt-x263942:`fragment@0: a fragment container; an overlay may contain more than one fragment.`", ":adfmt-x263942:`target: indicates the base-tree node to which this fragment is directed.`", ":adfmt-x263942:`__overlay__: the properties or child nodes to merge into the target.`", ":adfmt-x263942:`existing_node: a placeholder label; it must correspond to a real target in the compatible base tree.`"]}

- :adfmt-x263942:`/dts-v1/;: declares the Device Tree source format version.`
- :adfmt-x263942:`/plugin/;: identifies the source as an overlay-style source for supported tooling.`
- :adfmt-x263942:`fragment@0: a fragment container; an overlay may contain more than one fragment.`
- :adfmt-x263942:`target: indicates the base-tree node to which this fragment is directed.`
- :adfmt-x263942:`__overlay__: the properties or child nodes to merge into the target.`
- :adfmt-x263942:`existing_node: a placeholder label; it must correspond to a real target in the compatible base tree.`

.. END:list:0:7:3

:adfmt-x263942:`This is a teaching skeleton only. It is not a ready-to-use PHYTEC overlay. Actual node names, compatible strings, pin control, resources and property values must be derived from the platform’s binding and hardware documentation.`

.. START:section:0:8

8. Overlay Labels, Symbols and Target Resolution
================================================

.. END:section:0:8

:adfmt-x263942:`Overlay application must` :adfmt-x263942:`identify` :adfmt-x263942:`the correct node in the base tree. Label-based references such` :adfmt-x263942:`as` :adfmt-x263942:`existing_node` :adfmt-x263942:`are convenient for developers, but the base tree must expose the required symbol` :adfmt-x263942:`information,` :adfmt-x263942:`and the overlay must be built and applied using a compatible toolchain. A reference that` :adfmt-x263942:`resolves` :adfmt-x263942:`one board’s DTB may not` :adfmt-x263942:`be resolved` :adfmt-x263942:`in another board’s DTB.`

:adfmt-x263942:`This is one reason a DTBO is not automatically portable between platforms. Two boards may share a processor or module but have different carrier-board nodes, connector wiring, pin assignments, or symbol sets. Overlay compatibility must be confirmed against the intended base tree and BSP.`

.. START:section:0:9

9. Common Overlay Use Cases
===========================

.. END:section:0:9

.. START:image:0:9:0

.. image:: _images/selection-63.png
   :width: 80%
   :align: center

.. END:image:0:9:0

|

:adfmt-ix087f8c:`A common base may support multiple documented hardware options. Selection and combinations must be validated.`

Expansion or add-on hardware
----------------------------

:adfmt-x263942:`An overlay may describe a supported add-on that attaches through an expansion connector. It can add the relevant device node or enable a supported interface. The physical add-on, connector routing, power requirements and required drivers must all be present.`

Board or product variants
-------------------------

:adfmt-x263942:`A product family may share most of its platform hardware but differ in one documented interface or peripheral population. A separate overlay can express that variant, allowing the common base description to remain shared.`

Optional interface configuration
--------------------------------

:adfmt-x263942:`Some platforms provide overlays for approved interface or pin configuration options. Because pin multiplexing can affect multiple peripherals, applying such an overlay requires a clear understanding of which pins and resources are being reassigned and whether any other active device conflicts.`

.. START:section:0:10

10. How Overlays Are Applied
============================

.. END:section:0:10

:adfmt-x263942:`Overlay application is` :adfmt-x263942:`platform specific`\ :adfmt-x263942:`. In many embedded systems, the bootloader applies` :adfmt-x263942:`overlay` :adfmt-x263942:`before the kernel starts. U-Boot can load the base tree and overlay into memory, select the base tree as the working FDT, reserve space for` :adfmt-x263942:`modifications,` :adfmt-x263942:`and apply the overlay. The boot command then starts Linux using the modified tree.`

:adfmt-x263942:`A different BSP may package the DTB and DTBO in a FIT image or use a release-specific boot script to select overlays. The user should follow the board manual rather than assume that one generic command sequence applies everywhere.`

Generic U-Boot concept
----------------------

.. START:table:0:10:3

.. code-block:: text

   :adfmt-x193744:`# Conceptual sequence only; addresses and paths vary by board` :adfmt-x193744:`load <device> <partition> <base-address> <base-dtb-file>` :adfmt-x193744:`load <device> <partition> <overlay-address> <overlay-dtbo-file>` :adfmt-x193744:`fdt addr <base-address>` :adfmt-x193744:`fdt resize <extra-space>` :adfmt-x193744:`fdt apply <overlay-address>` :adfmt-x193744:`# Boot kernel with the modified working FDT`

.. END:table:0:10:3

:adfmt-x263942:`A failed overlay application may leave the in-memory working tree or overlay data unusable, depending on the` :adfmt-x263942:`bootloader's` :adfmt-x263942:`behavior. Reload` :adfmt-x263942:`known good` :adfmt-x263942:`copies before retrying. Use the exact documented memory layout and command sequence for the target platform.`

.. START:section:0:11

11. PHYTEC BSP Configuration: What to Verify
============================================

.. END:section:0:11

:adfmt-x263942:`PHYTEC BSP documentation may provide an overlay-selection variable or boot script mechanism for a particular platform and release. For example, the phyCORE-AM64x documentation describes selecting overlay files through a U-Boot environment variable. The` :adfmt-x263942:`overlay of` :adfmt-x263942:`names,` :adfmt-x263942:`paths,` :adfmt-x263942:`and supported combinations must be taken from the manual for the exact BSP release.`

:adfmt-x263942:`Before changing a boot configuration, confirm the` :adfmt-x263942:`board's` :adfmt-x263942:`model, revision, BSP version, overlay file availability, intended hardware` :adfmt-x263942:`option` :adfmt-x263942:`and recovery procedure. Persistent environment changes should be made carefully because an incorrect setting can affect` :adfmt-x263942:`subsequent` :adfmt-x263942:`boots.`

.. START:section:0:12

12. Overlay Compatibility: Hardware and Software Checks
=======================================================

.. END:section:0:12

:adfmt-x263942:`An overlay is valid only in the context of a matching hardware design and base Device Tree. The following compatibility checks should be part of engineering review and customer support.`

.. START:list:0:12:1

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x263942:`Base-tree compatibility: required target nodes and symbols are present.`", ":adfmt-x263942:`Board revision: connector` :adfmt-x263942:`pinout;` :adfmt-x263942:`routing and` :adfmt-x263942:`component` :adfmt-x263942:`population match the description.`", ":adfmt-x263942:`Resource compatibility: pin mux, clocks, interrupts, memory regions, DMA channels, regulators and buses do not conflict.`", ":adfmt-x263942:`Driver support: kernel configuration and driver code support the device described by the overlay.`", ":adfmt-x263942:`Dependency handling: required parent nodes, supplies, clocks, resets and bus controllers are enabled and correctly described.`", ":adfmt-x263942:`Overlay combinations: selected fragments do not override each other in an unintended way.`", ":adfmt-x263942:`Boot security:` :adfmt-x263942:`Overlay` :adfmt-x263942:`selection and loading meet the product’s secure-boot and image-integrity policy.`"]}

- :adfmt-x263942:`Base-tree compatibility: required target nodes and symbols are present.`
- :adfmt-x263942:`Board revision: connector` :adfmt-x263942:`pinout;` :adfmt-x263942:`routing and` :adfmt-x263942:`component` :adfmt-x263942:`population match the description.`
- :adfmt-x263942:`Resource compatibility: pin mux, clocks, interrupts, memory regions, DMA channels, regulators and buses do not conflict.`
- :adfmt-x263942:`Driver support: kernel configuration and driver code support the device described by the overlay.`
- :adfmt-x263942:`Dependency handling: required parent nodes, supplies, clocks, resets and bus controllers are enabled and correctly described.`
- :adfmt-x263942:`Overlay combinations: selected fragments do not override each other in an unintended way.`
- :adfmt-x263942:`Boot security:` :adfmt-x263942:`Overlay` :adfmt-x263942:`selection and loading meet the product’s secure-boot and image-integrity policy.`

.. END:list:0:12:1

.. START:section:0:13

13. Overlay vs Runtime Device Tree Modification
===============================================

.. END:section:0:13

:adfmt-x263942:`A boot-time overlay is applied before Linux starts, so the kernel sees the merged tree as its` :adfmt-x263942:`initial` :adfmt-x263942:`hardware description. Linux also has Device Tree overlay support that can apply changes to the live tree in supported configurations. Runtime application is a separate mechanism and should not be assumed` :adfmt-x263942:`to be available` :adfmt-x263942:`or safe on every product.`

:adfmt-x263942:`Runtime changes can have consequences for device creation, removal, driver` :adfmt-x263942:`binding,` :adfmt-x263942:`and system stability. Use them only when the kernel,` :adfmt-x263942:`platform,` :adfmt-x263942:`and application design explicitly support the use case. For ordinary embedded product configuration, a documented boot-time overlay workflow is often easier to reproduce and` :adfmt-x263942:`validate`\ :adfmt-x263942:`.`

.. START:section:0:14

14. Debugging: Find Which Stage Failed
======================================

.. END:section:0:14

.. START:image:0:14:0

.. image:: _images/selection-93.png
   :width: 80%
   :align: center

.. END:image:0:14:0

|

:adfmt-ix087f8c:`Check the file, bootloader application, resulting tree and Linux driver behavior as separate stages.`

Stage A — File and configuration
--------------------------------

.. START:list:0:14:3

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x263942:`Is the intended DTBO installed in the expected partition or boot image?`", ":adfmt-x263942:`Does the boot configuration select the right overlay filename?`", ":adfmt-x263942:`Is the selected overlay meant for this board and BSP release?`"]}

- :adfmt-x263942:`Is the intended DTBO installed in the expected partition or boot image?`
- :adfmt-x263942:`Does the boot configuration select the right overlay filename?`
- :adfmt-x263942:`Is the selected overlay meant for this board and BSP release?`

.. END:list:0:14:3

Stage B — Bootloader loading and merge
--------------------------------------

.. START:list:0:14:5

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x263942:`Did the bootloader load the base DTB and DTBO successfully?`", ":adfmt-x263942:`Are memory addresses, buffer sizes and FDT resize handling correct?`", ":adfmt-x263942:`Do logs show missing target/symbol, malformed file or apply errors?`"]}

- :adfmt-x263942:`Did the bootloader load the base DTB and DTBO successfully?`
- :adfmt-x263942:`Are memory addresses, buffer sizes and FDT resize handling correct?`
- :adfmt-x263942:`Do logs show missing target/symbol, malformed file or apply errors?`

.. END:list:0:14:5

Stage C — Resulting Device Tree
-------------------------------

.. START:list:0:14:7

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x263942:`Does the final tree contain the expected node or property?`", ":adfmt-x263942:`Is the node enabled as intended?`", ":adfmt-x263942:`Did another overlay or base-tree setting overwrite the expected result?`"]}

- :adfmt-x263942:`Does the final tree contain the expected node or property?`
- :adfmt-x263942:`Is the node enabled as intended?`
- :adfmt-x263942:`Did another overlay or base-tree setting overwrite the expected result?`

.. END:list:0:14:7

Stage D — Linux device discovery and operation
----------------------------------------------

.. START:list:0:14:9

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x263942:`Does the kernel log show the device being matched and probed?`", ":adfmt-x263942:`Is the expected driver present and enabled?`", ":adfmt-x263942:`Are probe errors related to clocks, regulators, pin control, interrupts or bus communication?`", ":adfmt-x263942:`Does the physical device work after software configuration is confirmed?`"]}

- :adfmt-x263942:`Does the kernel log show the device being matched and probed?`
- :adfmt-x263942:`Is the expected driver present and enabled?`
- :adfmt-x263942:`Are probe errors related to clocks, regulators, pin control, interrupts or bus communication?`
- :adfmt-x263942:`Does the physical device work after software configuration is confirmed?`

.. END:list:0:14:9

.. START:section:0:15

15. Linux-Side Inspection
=========================

.. END:section:0:15

:adfmt-x263942:`Linux commonly exposes the active Device Tree filesystem under /proc/device-tree. If the Device Tree Compiler (dtc) is available in the target image or development environment, the live tree can be converted to a readable DTS form for inspection.`

.. START:table:0:15:1

.. code-block:: text

   :adfmt-x193744:`# List top-level nodes in the active Device Tree` :adfmt-x193744:`ls /proc/device-tree`  :adfmt-x193744:`# Convert the live Device Tree filesystem to readable DTS` :adfmt-x193744:`dtc -I fs -O dts -o /tmp/running-tree.dts /proc/device-tree`  :adfmt-x193744:`# Inspect kernel messages for device discovery and probe errors` :adfmt-x193744:`dmesg | less`  :adfmt-x193744:`# Search a converted tree for a compatible string or property` :adfmt-x193744:`grep -n "compatible" /tmp/running-tree.dts`

.. END:table:0:15:1

:adfmt-x263942:`These commands inspect software state; they do not validate physical wiring, signal quality, power integrity or successful functional operation. Hardware validation remains a separate test activity.`

.. START:section:0:16

16. Practical Overlay Workflow
==============================

.. END:section:0:16

.. START:list:0:16:0

.. LIST_META: {"type": "enumerated", "head": "", "items": [":adfmt-x263942:`Identify the board, revision, module and optional hardware being configured.`", ":adfmt-x263942:`Read the matching PHYTEC BSP manual and release notes; confirm the overlay is supported.`", ":adfmt-x263942:`Confirm the correct base DTB and target references.`", ":adfmt-x263942:`Review the overlay source for intended node/property changes and resource conflicts.`", ":adfmt-x263942:`Compile the overlay using the documented build environment and required symbols.`", ":adfmt-x263942:`Deploy the DTBO using the supported boot media or image-packaging method.`", ":adfmt-x263942:`Select the overlay using the documented bootloader configuration.`", ":adfmt-x263942:`Capture bootloader output and confirm the overlay is loaded and applied.`", ":adfmt-x263942:`Boot Linux and inspect the active Device Tree and kernel messages.`", ":adfmt-x263942:`Test the device functionally and electrically as required.`", ":adfmt-x263942:`Document the working configuration and maintain a rollback to the baseline boot setup.`"]}

#. :adfmt-x263942:`Identify the board, revision, module and optional hardware being configured.`
#. :adfmt-x263942:`Read the matching PHYTEC BSP manual and release notes; confirm the overlay is supported.`
#. :adfmt-x263942:`Confirm the correct base DTB and target references.`
#. :adfmt-x263942:`Review the overlay source for intended node/property changes and resource conflicts.`
#. :adfmt-x263942:`Compile the overlay using the documented build environment and required symbols.`
#. :adfmt-x263942:`Deploy the DTBO using the supported boot media or image-packaging method.`
#. :adfmt-x263942:`Select the overlay using the documented bootloader configuration.`
#. :adfmt-x263942:`Capture bootloader output and confirm the overlay is loaded and applied.`
#. :adfmt-x263942:`Boot Linux and inspect the active Device Tree and kernel messages.`
#. :adfmt-x263942:`Test the device functionally and electrically as required.`
#. :adfmt-x263942:`Document the working configuration and maintain a rollback to the baseline boot setup.`

.. END:list:0:16:0

.. START:section:0:17

17. Common Mistakes and Their Symptoms
======================================

.. END:section:0:17

.. START:table:0:17:0

.. csv-table::
   :header: ":adfmt-x263942:`Mistake`", ":adfmt-x263942:`Possible symptom`", ":adfmt-x263942:`Recommended check`"
   :align: center
   :class: align-center

   ":adfmt-x263942:`Overlay for wrong base DTB`", ":adfmt-x263942:`Target or symbol cannot be resolved`", ":adfmt-x263942:`Verify board/release and base-tree symbols`"
   ":adfmt-x263942:`Wrong filename or path`", ":adfmt-x263942:`Bootloader cannot load DTBO`", ":adfmt-x263942:`Inspect boot media and boot script`"
   ":adfmt-x263942:`No FDT space reserved`", ":adfmt-x263942:`Apply fails or tree cannot grow`", ":adfmt-x263942:`Follow documented resize procedure`"
   ":adfmt-x263942:`Conflicting pin configuration`", ":adfmt-x263942:`Peripheral unavailable or wrong signals`", ":adfmt-x263942:`Review pinmux and resource ownership`"
   ":adfmt-x263942:`Device node enabled but driver absent`", ":adfmt-x263942:`Node exists, device does not probe`", ":adfmt-x263942:`Check kernel config, driver and compatible binding`"
   ":adfmt-x263942:`Overlay selected without hardware`", ":adfmt-x263942:`Probe errors or unexpected behavior`", ":adfmt-x263942:`Match overlay to physical BOM and board wiring`"
   ":adfmt-x263942:`Unverified overlay combination`", ":adfmt-x263942:`Unexpected node/property changes`", ":adfmt-x263942:`Test one overlay at a time and review merge results`"

.. END:table:0:17:0

.. START:section:0:18

18. Customer-Facing Checklist
=============================

.. END:section:0:18

.. START:list:0:18:0

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x263942:`Is the overlay supported for the exact board and BSP release?`", ":adfmt-x263942:`Does the physical product contain the hardware described by the overlay?`", ":adfmt-x263942:`Is the compatible base Device Tree selected?`", ":adfmt-x263942:`Are the DTBO file and path correct?`", ":adfmt-x263942:`Are target nodes and symbols available?`", ":adfmt-x263942:`Are pinmux and hardware resources free of conflicts?`", ":adfmt-x263942:`Did the bootloader load and apply the overlay successfully?`", ":adfmt-x263942:`Does the live Device Tree contain the expected configuration?`", ":adfmt-x263942:`Does the Linux driver probe successfully?`", ":adfmt-x263942:`Has the device been functionally tested?`", ":adfmt-x263942:`Is a rollback to the default configuration documented?`"]}

- :adfmt-x263942:`Is the overlay supported for the exact board and BSP release?`
- :adfmt-x263942:`Does the physical product contain the hardware described by the overlay?`
- :adfmt-x263942:`Is the compatible base Device Tree selected?`
- :adfmt-x263942:`Are the DTBO file and path correct?`
- :adfmt-x263942:`Are target nodes and symbols available?`
- :adfmt-x263942:`Are pinmux and hardware resources free of conflicts?`
- :adfmt-x263942:`Did the bootloader load and apply the overlay successfully?`
- :adfmt-x263942:`Does the live Device Tree contain the expected configuration?`
- :adfmt-x263942:`Does the Linux driver probe successfully?`
- :adfmt-x263942:`Has the device been functionally tested?`
- :adfmt-x263942:`Is a rollback to the default configuration documented?`

.. END:list:0:18:0

.. START:section:0:19

19. Key Takeaways
=================

.. END:section:0:19

:adfmt-x263942:`A Device Tree Overlay is a modular, focused hardware-description change applied to a compatible base Device Tree. It helps manage optional hardware and approved platform variants while avoiding duplicated full-tree descriptions. It is not a driver, does not detect hardware by itself, and cannot compensate for missing physical wiring or unsupported kernel software.`

:adfmt-x263942:`A successful overlay workflow requires the right base tree, compatible target references, correct bootloader/BSP support, resource-conflict review, kernel driver availability and end-to-end hardware validation.`

.. START:section:0:20

References and Further Reading
==============================

.. END:section:0:20

.. START:list:0:20:0

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-bx263942:`Linux Kernel — Device Tree Overlay Notes —` `https://www.kernel.org/doc/html/latest/devicetree/overlay-notes.html <https://www.kernel.org/doc/html/latest/devicetree/overlay-notes.html>`__", ":adfmt-bx263942:`U-Boot — Device Tree Overlays —` `https://docs.u-boot.org/en/stable/usage/fdt_overlays.html <https://docs.u-boot.org/en/stable/usage/fdt_overlays.html>`__", ":adfmt-bx263942:`PHYTEC phyCORE-AM64x — Configuring the Bootloader —` `https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/bootingessentials/configuringTheBootloader.html <https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/bootingessentials/configuringTheBootloader.html>`__", ":adfmt-bx263942:`PHYTEC phyCORE-AM64x — Yocto BSP` :adfmt-bx263942:`documentation/release` :adfmt-bx263942:`notes —` `https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/ <https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/>`__", ":adfmt-bx263942:`Linux Device Tree Compiler (dtc) documentation —` `https://git.kernel.org/pub/scm/utils/dtc/dtc.git/tree/ <https://git.kernel.org/pub/scm/utils/dtc/dtc.git/tree/>`__"]}

- :adfmt-bx263942:`Linux Kernel — Device Tree Overlay Notes —` `https://www.kernel.org/doc/html/latest/devicetree/overlay-notes.html <https://www.kernel.org/doc/html/latest/devicetree/overlay-notes.html>`__
- :adfmt-bx263942:`U-Boot — Device Tree Overlays —` `https://docs.u-boot.org/en/stable/usage/fdt_overlays.html <https://docs.u-boot.org/en/stable/usage/fdt_overlays.html>`__
- :adfmt-bx263942:`PHYTEC phyCORE-AM64x — Configuring the Bootloader —` `https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/bootingessentials/configuringTheBootloader.html <https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/bootingessentials/configuringTheBootloader.html>`__
- :adfmt-bx263942:`PHYTEC phyCORE-AM64x — Yocto BSP` :adfmt-bx263942:`documentation/release` :adfmt-bx263942:`notes —` `https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/ <https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/>`__
- :adfmt-bx263942:`Linux Device Tree Compiler (dtc) documentation —` `https://git.kernel.org/pub/scm/utils/dtc/dtc.git/tree/ <https://git.kernel.org/pub/scm/utils/dtc/dtc.git/tree/>`__

.. END:list:0:20:0

Release-Specific Technical Caution
----------------------------------

:adfmt-x263942:`Overlay support, file naming, packaging, U-Boot environment variables, command syntax, symbol generation, runtime behavior and security policy vary by board and BSP release. Confirm each command and overlay name in the official documentation for the exact PHYTEC product and release. Code examples in this guide are conceptual unless explicitly stated otherwise.`

.. START:section:0:21

20. Deeper Concept: What Happens During an Overlay Merge?
=========================================================

.. END:section:0:21

:adfmt-x263942:`An overlay merge is a structured operation on a Device Tree representation. The base tree already contains nodes describing the platform. The overlay identifies one or more target nodes and supplies properties or child nodes that should be added or changed. The merge result is a single working tree that can be handed to the kernel in the boot-time use case.`

:adfmt-x263942:`Conceptually, this is not a text-file concatenation. The overlay mechanism interprets fragment targets, resolves references and applies the overlay content to the appropriate nodes. This is why the base tree, overlay build process and application mechanism must agree on symbols and target resolution.`

Illustrative before-and-after view
----------------------------------

.. START:table:0:21:3

.. code-block:: text

   :adfmt-x193744:`BASE TREE (simplified)`  :adfmt-x193744:`/soc`    :adfmt-x193744:`/serial@...`       :adfmt-x193744:`status = "okay"`    :adfmt-x193744:`/spi@...`       :adfmt-x193744:`status = "disabled"`  :adfmt-x193744:`/connector`  :adfmt-x193744:`OVERLAY (conceptual)`  :adfmt-x193744:`fragment -> target = &spi_controller`    :adfmt-x193744:`__overlay__`       :adfmt-x193744:`status = "okay"`       :adfmt-x193744:`child-device@0 { ... }`  :adfmt-x193744:`RESULT (conceptual)`  :adfmt-x193744:`/soc`    :adfmt-x193744:`/serial@...       [unchanged]`    :adfmt-x193744:`/spi@...          [enabled + child description merged]`  :adfmt-x193744:`/connector          [unchanged]`

.. END:table:0:21:3

:adfmt-x263942:`The example is schematic. The actual resulting tree depends on the base nodes, overlay properties, bindings and merge rules. It is intended to show the localized nature of an overlay change, not prescribe a particular peripheral configuration.`

.. START:section:0:22

21. Properties, Child Nodes and Status
======================================

.. END:section:0:22

:adfmt-x263942:`An overlay may contribute more than a simple status switch. It can add properties needed by a device binding, define a child device on a bus, or supply configuration associated with a hardware variant. The meaning of each property is determined by the relevant Device Tree binding and driver—not by the overlay mechanism itself.`

Common types of change
----------------------

.. START:table:0:22:2

.. csv-table::
   :header: ":adfmt-x263942:`Change type`", ":adfmt-x263942:`What it means`", ":adfmt-x263942:`Review point`"
   :align: center
   :class: align-center

   ":adfmt-x263942:`Add a child node`", ":adfmt-x263942:`Describe a subordinate device or function beneath a parent node`", ":adfmt-x263942:`Confirm parent bus and binding requirements`"
   ":adfmt-x263942:`Add a property`", ":adfmt-x263942:`Supply configuration data to an existing node`", ":adfmt-x263942:`Use correct property name, type and value`"
   ":adfmt-x263942:`Update a property`", ":adfmt-x263942:`Adjust an existing configuration field`", ":adfmt-x263942:`Confirm the change is intentional and compatible`"
   ":adfmt-x263942:`Enable a node`", ":adfmt-x263942:`Set a supported node to an active status`", ":adfmt-x263942:`Verify hardware is physically present and` :adfmt-x263942:`resources are valid`"
   ":adfmt-x263942:`Disable a node`", ":adfmt-x263942:`Mark a device as unavailable in the chosen configuration`", ":adfmt-x263942:`Check dependencies and any shared resources`"
   ":adfmt-x263942:`Add pin configuration`", ":adfmt-x263942:`Describe a supported pin-mux or electrical setting`", ":adfmt-x263942:`Check carrier schematic, pin mapping and conflicts`"

.. END:table:0:22:2

:adfmt-x263942:`A property’s value type matters. Device Tree properties may be empty boolean-style properties, strings, arrays of cells, byte arrays or phandle references. A syntactically valid property can still be semantically wrong if the binding expects a different type or value.`

.. START:section:0:23

22. Overlay Source: A More Detailed Annotated Example
=====================================================

.. END:section:0:23

:adfmt-x263942:`The following sample demonstrates the shape of an overlay fragment with a target node and child content. The labels and device properties are placeholders. Never copy this into a production BSP without replacing them with verified nodes and binding-compliant content.`

.. START:table:0:23:1

.. code-block:: text

   :adfmt-x193744:`/dts-v1/;` :adfmt-x193744:`/plugin/;`  :adfmt-x193744:`/ {`     :adfmt-x193744:`fragment@0 {`         :adfmt-x193744:`target = <&target_controller>;`          :adfmt-x193744:`__overlay__ {`             :adfmt-x193744:`status = "okay";`              :adfmt-x193744:`example_device@0 {`                 :adfmt-x193744:`compatible = "vendor,example-device";`                 :adfmt-x193744:`reg = <0>;`                 :adfmt-x193744:`status = "okay";`             :adfmt-x193744:`};`         :adfmt-x193744:`};`     :adfmt-x193744:`};` :adfmt-x193744:`};`

.. END:table:0:23:1

:adfmt-x263942:`Reading the example:`

.. START:list:0:23:3

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x263942:`The fragment is aimed at a node called target_controller in the base tree.`", ":adfmt-x263942:`The __overlay__ block describes content to merge under that target.`", ":adfmt-x263942:`The status property requests that the targeted controller be active, but that is meaningful only if the base tree and hardware support it.`", ":adfmt-x263942:`The example child node illustrates a bus-attached device; its compatible string, reg value, address format and required properties must come from the real binding.`", ":adfmt-x263942:`A valid overlay must be compiled and applied with the platform’s expected symbols and toolchain.`"]}

- :adfmt-x263942:`The fragment is aimed at a node called target_controller in the base tree.`
- :adfmt-x263942:`The __overlay__ block describes content to merge under that target.`
- :adfmt-x263942:`The status property requests that the targeted controller be active, but that is meaningful only if the base tree and hardware support it.`
- :adfmt-x263942:`The example child node illustrates a bus-attached device; its compatible string, reg value, address format and required properties must come from the real binding.`
- :adfmt-x263942:`A valid overlay must be compiled and applied with the platform’s expected symbols and toolchain.`

.. END:list:0:23:3

.. START:section:0:24

23. Labels, Phandles and Symbol Support
=======================================

.. END:section:0:24

:adfmt-x263942:`A label is a human-friendly identifier attached to a Device Tree node in source. A phandle is a numeric reference used in the compiled representation to refer to another node. Overlay source commonly uses label references, which the compiler and overlay mechanism resolve through symbol information.`

:adfmt-x263942:`For example, &target_controller is a source-level reference. It does not mean the overlay can locate any similarly named node at runtime. The selected base tree must expose the required symbol and the overlay` :adfmt-x263942:`must be built using the correct workflow. Missing symbol information or a label that is absent from the chosen base can cause the application to fail.`

.. START:table:0:24:2

.. csv-table::
   :header: ":adfmt-x263942:`Term`", ":adfmt-x263942:`Meaning in overlay work`", ":adfmt-x263942:`Why it matters`"
   :align: center
   :class: align-center

   ":adfmt-x263942:`Label`", ":adfmt-x263942:`Source identifier attached to a node`", ":adfmt-x263942:`Makes target references readable`"
   ":adfmt-x263942:`Phandle`", ":adfmt-x263942:`Compiled reference to a node`", ":adfmt-x263942:`Allows one node to refer to another`"
   ":adfmt-x263942:`Symbol table`", ":adfmt-x263942:`Metadata mapping labels to nodes`", ":adfmt-x263942:`Supports resolution of label-based overlay targets`"
   ":adfmt-x263942:`Target`", ":adfmt-x263942:`The node a fragment intends to modify`", ":adfmt-x263942:`Must exist in the selected base tree`"
   ":adfmt-x263942:`Local fixup`", ":adfmt-x263942:`Reference information for overlay-internal references`", ":adfmt-x263942:`Allows references within the overlay to be adjusted during application`"
   ":adfmt-x263942:`External fixup`", ":adfmt-x263942:`Reference information pointing into the base tree`", ":adfmt-x263942:`Helps resolve references to base-tree labels`"

.. END:table:0:24:2

.. START:section:0:25

24. Overlay Build and Validation Stages
=======================================

.. END:section:0:25

:adfmt-x263942:`Overlay source is compiled into a DTBO using Device Tree Compiler tooling and the build settings required by the platform. Build success is only the first validation step: it confirms that the source can be compiled, not that the overlay is appropriate for the board or will merge correctly.`

.. START:list:0:25:1

.. LIST_META: {"type": "enumerated", "head": "", "items": [":adfmt-x263942:`Source review: check fragment targets, property names, property types and node structure.`", ":adfmt-x263942:`Compile: use the toolchain and flags documented by the BSP; ensure required symbol/fixup metadata is produced.`", ":adfmt-x263942:`Artifact check: verify the output is an overlay DTBO and is the file expected by the boot configuration.`", ":adfmt-x263942:`Compatibility check: confirm the base DTB contains the target nodes and required symbol metadata.`", ":adfmt-x263942:`Application test: apply the overlay in a controlled bootloader or supported runtime environment.`", ":adfmt-x263942:`Result inspection: examine the merged or live tree to verify expected nodes and properties.`", ":adfmt-x263942:`Functional test: confirm kernel driver binding and device operation.`", ":adfmt-x263942:`Regression test: verify existing platform functions remain unaffected.`"]}

#. :adfmt-x263942:`Source review: check fragment targets, property names, property types and node structure.`
#. :adfmt-x263942:`Compile: use the toolchain and flags documented by the BSP; ensure required symbol/fixup metadata is produced.`
#. :adfmt-x263942:`Artifact check: verify the output is an overlay DTBO and is the file expected by the boot configuration.`
#. :adfmt-x263942:`Compatibility check: confirm the base DTB contains the target nodes and required symbol metadata.`
#. :adfmt-x263942:`Application test: apply the overlay in a controlled bootloader or supported runtime environment.`
#. :adfmt-x263942:`Result inspection: examine the merged or live tree to verify expected nodes and properties.`
#. :adfmt-x263942:`Functional test: confirm kernel driver binding and device operation.`
#. :adfmt-x263942:`Regression test: verify existing platform functions remain unaffected.`

.. END:list:0:25:1

:adfmt-x263942:`For reproducibility, record the source revision, compiler/toolchain version, base DTB version, overlay artifact name, board revision and test result in the engineering change or validation record.`

.. START:section:0:26

25. Overlay Selection and Deployment Strategies
===============================================

.. END:section:0:26

:adfmt-x263942:`Overlay selection is an engineering and product-configuration decision. The same platform may use a fixed overlay baked into an image, a bootloader variable chosen during deployment, a boot script that selects a file based on a documented configuration, or a supported runtime mechanism. Each approach has different maintenance and security implications.`

.. START:table:0:26:1

.. csv-table::
   :header: ":adfmt-x263942:`Strategy`", ":adfmt-x263942:`Benefits`", ":adfmt-x263942:`Considerations`"
   :align: center
   :class: align-center

   ":adfmt-x263942:`Fixed in image`", ":adfmt-x263942:`Predictable and easy to validate as a known configuration`", ":adfmt-x263942:`Image variants may be needed for different hardware`"
   ":adfmt-x263942:`Bootloader environment selection`", ":adfmt-x263942:`Can select an approved option without rebuilding the full image`", ":adfmt-x263942:`Environment persistence, recovery and user access must be managed`"
   ":adfmt-x263942:`Boot script / FIT configuration`", ":adfmt-x263942:`Can package and document a coherent boot configuration`", ":adfmt-x263942:`Exact implementation and tooling are BSP-specific`"
   ":adfmt-x263942:`Runtime overlay`", ":adfmt-x263942:`Can support dynamic changes in platforms designed for it`", ":adfmt-x263942:`Requires kernel/platform support and careful lifecycle handling`"

.. END:table:0:26:1

:adfmt-x263942:`For customer-facing products, prefer a documented, controlled set of overlay choices over arbitrary selection of files. The available choices should map to actual product variants and should be validated as a whole.`

.. START:section:0:27

26. Overlay Order, Dependencies and Conflict Management
=======================================================

.. END:section:0:27

:adfmt-x263942:`When more than one overlay is applied, order can matter if fragments modify the same node or property. An overlay may also depend on a node, regulator, clock, bus controller or pin configuration supplied by the base tree or another fragment. Applying several individually valid overlays does not guarantee that their combined result is valid.`

.. START:list:0:27:1

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x263942:`Document dependencies: state which base-tree features or other overlays are prerequisites.`", ":adfmt-x263942:`Avoid ambiguous ownership: two overlays should not independently assign the same pins or alter the same property without an intentional design.`", ":adfmt-x263942:`Test combinations: verify each approved combination, not just each overlay in isolation.`", ":adfmt-x263942:`Keep selection explicit: identify the exact overlay set and order in the boot configuration or release manifest.`", ":adfmt-x263942:`Provide a recovery path: retain a known-good baseline configuration for troubleshooting.`"]}

- :adfmt-x263942:`Document dependencies: state which base-tree features or other overlays are prerequisites.`
- :adfmt-x263942:`Avoid ambiguous ownership: two overlays should not independently assign the same pins or alter the same property without an intentional design.`
- :adfmt-x263942:`Test combinations: verify each approved combination, not just each overlay in isolation.`
- :adfmt-x263942:`Keep selection explicit: identify the exact overlay set and order in the boot configuration or release manifest.`
- :adfmt-x263942:`Provide a recovery path: retain a known-good baseline configuration for troubleshooting.`

.. END:list:0:27:1

.. START:section:0:28

27. Overlay and Driver Responsibilities: Avoiding a Common Misunderstanding
===========================================================================

.. END:section:0:28

:adfmt-x263942:`A Device Tree Overlay describes hardware and configuration to the kernel. It does not implement the driver’s functionality. The driver remains responsible for controlling the device, handling interrupts, managing transactions and exposing interfaces to Linux userspace.`

.. START:table:0:28:1

.. csv-table::
   :header: ":adfmt-x263942:`Layer`", ":adfmt-x263942:`Responsibility`", ":adfmt-x263942:`Example failure if missing/wrong`"
   :align: center
   :class: align-center

   ":adfmt-x263942:`Physical hardware`", ":adfmt-x263942:`Actual device, wiring, power and signals`", ":adfmt-x263942:`No electrical response or wrong pin connection`"
   ":adfmt-x263942:`Base DT / overlay`", ":adfmt-x263942:`Describe device, resources and platform relationships`", ":adfmt-x263942:`Kernel cannot identify or configure device correctly`"
   ":adfmt-x263942:`Kernel binding / driver`", ":adfmt-x263942:`Match compatible device and implement operation`", ":adfmt-x263942:`Node exists but driver does not bind or probe`"
   ":adfmt-x263942:`Kernel configuration`", ":adfmt-x263942:`Include required driver and subsystem`", ":adfmt-x263942:`Driver not built into image or unavailable`"
   ":adfmt-x263942:`Userspace`", ":adfmt-x263942:`Use device interface and application logic`", ":adfmt-x263942:`Device probes but application does not use it`"

.. END:table:0:28:1

.. START:section:0:29

28. How to Read Boot Logs for Overlay Issues
============================================

.. END:section:0:29

:adfmt-x263942:`Boot logs should be read in context. A failure before the kernel starts usually points to boot media, bootloader configuration, file loading, memory layout or overlay application. A kernel-stage failure may indicate that the final tree was accepted but a driver or resource initialization failed.`

.. START:table:0:29:1

.. csv-table::
   :header: ":adfmt-x263942:`Observed symptom`", ":adfmt-x263942:`Likely area to investigate`", ":adfmt-x263942:`Next diagnostic`"
   :align: center
   :class: align-center

   ":adfmt-x263942:`DTBO file not found`", ":adfmt-x263942:`Boot path, partition, filename or image packaging`", ":adfmt-x263942:`List files / inspect boot script and environment`"
   ":adfmt-x263942:`Overlay apply error`", ":adfmt-x263942:`Target, symbol, format, memory space or compatibility`", ":adfmt-x263942:`Check U-Boot output and base-tree symbol support`"
   ":adfmt-x263942:`Bootloader continues without expected` :adfmt-x263942:`device`", ":adfmt-x263942:`Overlay may not be selected or applied`", ":adfmt-x263942:`Confirm active boot configuration and` :adfmt-x263942:`final FDT`"
   ":adfmt-x263942:`Node appears but driver does not probe`", ":adfmt-x263942:`Driver, compatible binding or resource configuration`", ":adfmt-x263942:`Inspect dmesg, kernel config and binding requirements`"
   ":adfmt-x263942:`Driver probes but hardware fails`", ":adfmt-x263942:`Power, pinmux, wiring, bus settings or device behavior`", ":adfmt-x263942:`Check schematic, board setup and hardware measurements`"
   ":adfmt-x263942:`Other devices fail after overlay`", ":adfmt-x263942:`Resource conflict or unintended property changes`", ":adfmt-x263942:`Compare final tree and test with overlay removed`"

.. END:table:0:29:1

.. START:section:0:30

29. Validation Matrix for a Product Variant
===========================================

.. END:section:0:30

:adfmt-x263942:`A variant overlay should be treated as a configuration item that requires validation. A compact matrix helps teams prove that the software description corresponds to the physical product and does not regress the baseline platform.`

.. START:table:0:30:1

.. csv-table::
   :header: ":adfmt-x263942:`Validation item`", ":adfmt-x263942:`Evidence / result to capture`"
   :align: center
   :class: align-center

   ":adfmt-x263942:`Board identity`", ":adfmt-x263942:`Product model, PCB revision, SoM and BOM variant`"
   ":adfmt-x263942:`Software identity`", ":adfmt-x263942:`BSP release, kernel version, base DTB and overlay revision`"
   ":adfmt-x263942:`Overlay loading`", ":adfmt-x263942:`Boot log or boot configuration proving selection and application`"
   ":adfmt-x263942:`Tree content`", ":adfmt-x263942:`Inspection confirming expected nodes and properties`"
   ":adfmt-x263942:`Driver discovery`", ":adfmt-x263942:`Kernel logs showing successful match/probe or explained status`"
   ":adfmt-x263942:`Functional behavior`", ":adfmt-x263942:`Test procedure and pass/fail for the add-on feature`"
   ":adfmt-x263942:`Regression`", ":adfmt-x263942:`Baseline peripheral tests passed after overlay application`"
   ":adfmt-x263942:`Recovery`", ":adfmt-x263942:`Documented method to boot without overlay or restore default settings`"

.. END:table:0:30:1

.. START:section:0:31

30. Further PHYTEC-Oriented Notes
=================================

.. END:section:0:31

:adfmt-x263942:`PHYTEC platforms differ by processor family, SoM, carrier board and BSP release. A processor family may share core SoC nodes while carrier-board overlays address connector-level or optional-board differences. However, the exact supported overlay approach and naming convention are maintained in each platform’s BSP documentation.`

:adfmt-x263942:`When using a PHYTEC example, distinguish between a general Device Tree overlay concept and a command or filename that is specific to one BSP release. A documented overlay on one board should not be assumed to work on another phyBOARD or phyCORE platform just because the processor is similar.`

:adfmt-x263942:`A robust customer guide should identify the relevant platform documentation, state the assumptions behind examples, and direct users to release-specific details for file paths, bootloader variables, overlay names and supported combinations.`

.. START:section:0:32

31. Expanded Glossary
=====================

.. END:section:0:32

.. START:table:0:32:0

.. csv-table::
   :header: ":adfmt-x263942:`Term`", ":adfmt-x263942:`Definition`"
   :align: center
   :class: align-center

   ":adfmt-x263942:`Base tree`", ":adfmt-x263942:`The main Device Tree description used as the starting platform configuration`"
   ":adfmt-x263942:`DTB`", ":adfmt-x263942:`Compiled binary form of a base Device Tree`"
   ":adfmt-x263942:`DTBO`", ":adfmt-x263942:`Compiled binary form of an overlay source`"
   ":adfmt-x263942:`DTS`", ":adfmt-x263942:`Human-readable Device Tree source`"
   ":adfmt-x263942:`DTSI`", ":adfmt-x263942:`Device Tree source include file, commonly used to share definitions`"
   ":adfmt-x263942:`Overlay`", ":adfmt-x263942:`A fragment intended to be applied to a compatible base tree`"
   ":adfmt-x263942:`Fragment`", ":adfmt-x263942:`A section of overlay source containing a target and content to apply`"
   ":adfmt-x263942:`Target`", ":adfmt-x263942:`Node identified as the destination for overlay changes`"
   ":adfmt-x263942:`__overlay__`", ":adfmt-x263942:`Block containing the properties and child nodes to merge`"
   ":adfmt-x263942:`FDT`", ":adfmt-x263942:`Flattened Device Tree representation used in boot and kernel handoff contexts`"
   ":adfmt-x263942:`Phandle`", ":adfmt-x263942:`Numeric reference identifying a Device Tree node`"
   ":adfmt-x263942:`Symbol`", ":adfmt-x263942:`Metadata that maps a source label to a compiled node/reference`"
   ":adfmt-x263942:`Pinmux`", ":adfmt-x263942:`Configuration selecting how physical pins are assigned to peripheral functions`"
   ":adfmt-x263942:`Binding`", ":adfmt-x263942:`Specification defining how a Device Tree node and its properties represent a device`"
   ":adfmt-x263942:`Probe`", ":adfmt-x263942:`Driver initialization process when the kernel matches and configures a device`"
   ":adfmt-x263942:`BSP`", ":adfmt-x263942:`Board Support Package: software, configuration and tools supporting a platform`"
   ":adfmt-x263942:`FIT image`", ":adfmt-x263942:`U-Boot Flattened Image Tree format used to package boot components and configurations`"

.. END:table:0:32:0

.. START:section:0:33

32. Suggested Engineering Review Questions
==========================================

.. END:section:0:33

.. START:list:0:33:0

.. LIST_META: {"type": "bullet", "head": "", "items": [":adfmt-x263942:`What physical hardware or product variant does this overlay represent?`", ":adfmt-x263942:`Which exact base DTB and BSP release is it intended to work with?`", ":adfmt-x263942:`Which node(s) does it target, and how are those targets resolved?`", ":adfmt-x263942:`What properties or child nodes are added, changed or disabled?`", ":adfmt-x263942:`Are all property values compliant with the applicable Device Tree binding?`", ":adfmt-x263942:`Does the overlay change pinmux, clocks, resets, regulators, interrupts or shared resources?`", ":adfmt-x263942:`Is the corresponding kernel driver present and enabled?`", ":adfmt-x263942:`Can the overlay be selected and applied reproducibly in the documented boot flow?`", ":adfmt-x263942:`Have the merged tree, boot logs, driver probe and physical behavior been checked?`", ":adfmt-x263942:`Are overlay combinations, rollback and recovery instructions documented?`"]}

- :adfmt-x263942:`What physical hardware or product variant does this overlay represent?`
- :adfmt-x263942:`Which exact base DTB and BSP release is it intended to work with?`
- :adfmt-x263942:`Which node(s) does it target, and how are those targets resolved?`
- :adfmt-x263942:`What properties or child nodes are added, changed or disabled?`
- :adfmt-x263942:`Are all property values compliant with the applicable Device Tree binding?`
- :adfmt-x263942:`Does the overlay change pinmux, clocks, resets, regulators, interrupts or shared resources?`
- :adfmt-x263942:`Is the corresponding kernel driver present and enabled?`
- :adfmt-x263942:`Can the overlay be selected and applied reproducibly in the documented boot flow?`
- :adfmt-x263942:`Have the merged tree, boot logs, driver probe and physical behavior been checked?`
- :adfmt-x263942:`Are overlay combinations, rollback and recovery instructions documented?`

.. END:list:0:33:0

.. START:important:0:33:1

.. important::

   :adfmt-x263942:`the exact overlay mechanism, names, paths, build flags, symbol support, bootloader environment variables and security restrictions vary by board and release. Treat generic code as an explanatory pattern and validate any deployable command against the official documentation for the exact platform.`

.. END:important:0:33:1
