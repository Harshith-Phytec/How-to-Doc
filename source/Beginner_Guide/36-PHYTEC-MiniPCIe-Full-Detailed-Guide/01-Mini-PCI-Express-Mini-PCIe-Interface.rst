.. role:: adfmt-bx173a5e

.. role:: adfmt-bx246a8d

.. role:: adfmt-ix

.. role:: adfmt-x233746

.. _adfmt-bx173a5e-mini-pci-express-mini-pcie-interface:

========================================================
:adfmt-bx173a5e:`Mini PCI Express (Mini PCIe) Interface`
========================================================

.. START:section:0:0

.. END:section:0:0

.. START:section:0:1

:adfmt-bx246a8d:`Comprehensive concept, hardware, module and functional test guide`
===================================================================================

.. END:section:0:1

| Platform focus: phyCORE-AM64x SOM on phyBOARD-Electra AM64x development kit
| PHYTEC BSP reference: Yocto BSP Ampliphy AM64x PD25.2.0

Purpose: Explain the Mini PCIe interface from fundamentals through practical board configuration and Linux validation. PHYTEC-specific implementation and test steps are taken from the official PHYTEC interface guide. General PCI/PCIe explanations and module categories are background engineering context and are not claims of guaranteed compatibility with this PHYTEC kit.

.. START:section:0:2

1. What is PCI and PCI Express?
===============================

.. END:section:0:2

PCI stands for Peripheral Component Interconnect. It is a computer expansion-bus standard used to connect peripheral devices such as network adapters, sound cards, storage controllers and other add-in hardware to a host system. Traditional PCI uses a shared parallel bus: devices share bus resources and communicate over a group of parallel data and control signals.

PCI Express, commonly abbreviated PCIe, is the high-speed successor to conventional PCI. PCIe uses serial, point-to-point links rather than a shared parallel bus. Each device communicates with the host through a link made of one or more lanes. PCIe is scalable: the link width and generation determine the available transfer bandwidth.

1.1 PCI vs PCI Express
----------------------

.. START:table:0:2:3

.. csv-table::
   :header: "Feature", "Conventional PCI", "PCI Express (PCIe)"
   :align: center
   :class: align-center

   "Communication", "Shared parallel bus", "Point-to-point serial link"
   "Topology", "Multiple devices share bus", "Dedicated link between endpoints/root port and switch as applicable"
   "Bandwidth scaling", "Bus width/frequency and shared resources", "Lane count (x1, x2, x4, x8, x16…) and PCIe generation"
   "Common modern uses", "Legacy add-in cards and embedded legacy interfaces", "GPUs, NVMe/storage, Ethernet, Wi-Fi, cellular modules, FPGA/accelerator cards"
   "Physical connector", "Legacy PCI slot", "Many form factors: standard PCIe slots, Mini PCIe, M.2, add-in cards and embedded connectors"

.. END:table:0:2:3

.. START:important:0:2:4

.. important::

   PCIe is the interface protocol; Mini PCIe is a compact card/connector form factor built to carry PCIe signals and, in many designs, additional signals such as USB. M.2 is another form factor and is not mechanically interchangeable with Mini PCIe.

.. END:important:0:2:4

.. START:section:0:3

2. PCI Express Link Types: Lanes and Generations
================================================

.. END:section:0:3

A PCIe lane is a full-duplex data path consisting of a transmit differential pair and a receive differential pair. The number after “x” indicates how many lanes are combined in a link. For example, x1 has one lane, x4 has four, and x16 has sixteen. More lanes generally increase aggregate bandwidth, provided both host and endpoint support that width.

2.1 Common PCIe lane widths
---------------------------

.. START:table:0:3:2

.. csv-table::
   :header: "Link width", "Lane count", "Typical use / note"
   :align: center
   :class: align-center

   "x1", "1", "Compact modules and many embedded peripheral cards"
   "x2", "2", "Some storage and compact host designs"
   "x4", "4", "NVMe/storage controllers, network and embedded expansion"
   "x8", "8", "Higher-bandwidth adapters and server cards"
   "x16", "16", "Graphics cards and high-bandwidth accelerator cards"

.. END:table:0:3:2

Mini PCIe normally exposes a single PCIe lane (x1) in the standard card interface. The PHYTEC phyCORE-AM64x guide specifically documents PCIe Gen 2.0 with one lane and backward compatibility with Gen 1.

2.2 PCIe generations
--------------------

PCIe generations define signaling speed and related protocol/electrical changes. Each newer generation raises the transfer rate per lane. Link speed is negotiated between the host and endpoint; a device generally operates at the highest generation both sides support and that the physical channel can reliably sustain.

.. START:table:0:3:6

.. csv-table::
   :header: "Generation", "Transfer rate per lane", "Approx. x1 bandwidth each direction after encoding*", "Notes"
   :align: center
   :class: align-center

   "PCIe 1.0/1.1", "2.5 GT/s", "~250 MB/s", "First-generation signaling"
   "PCIe 2.0", "5.0 GT/s", "~500 MB/s", "PHYTEC AM64x documented interface generation"
   "PCIe 3.0", "8.0 GT/s", "~985 MB/s", "128b/130b encoding"
   "PCIe 4.0", "16.0 GT/s", "~1.97 GB/s", "Higher-speed generation"
   "PCIe 5.0", "32.0 GT/s", "~3.94 GB/s", "High-speed modern systems"
   "PCIe 6.0", "64.0 GT/s", "Generation uses PAM4/Flit mode; overhead model differs", "Newer protocol/electrical changes"
   "PCIe 7.0", "128.0 GT/s", "Generation uses PAM4/Flit mode; overhead model differs", "Newer specification generation"

.. END:table:0:3:6

\*Approximate bandwidth is a theoretical per-direction estimate and excludes protocol overhead beyond line encoding. GT/s means gigatransfers per second; it is not the same unit as GB/s.

PCIe generations are designed for backward compatibility, but compatibility must still be checked for the complete host, card, connector, power, signal routing and software stack. The PHYTEC guide says its AM64x PCIe Gen 2.0 interface is backward compatible with Gen 1.

.. START:section:0:4

3. What is Mini PCI Express (Mini PCIe)?
========================================

.. END:section:0:4

Mini PCI Express, Mini PCIe, mPCIe or miniPCIe is a compact expansion-card form factor originally developed for small systems such as laptops, embedded computers and industrial PCs. A Mini PCIe card plugs into a small edge connector on the host board and is typically retained with a screw at the far end. It provides a compact way to add functions without designing the complete peripheral circuitry onto the carrier board.

The standard Mini PCIe connector can carry a PCIe x1 connection and may also route USB 2.0, SIM-related signals, control signals, power and other optional connections depending on the host design. Therefore, the same physical card size may be used for different functional modules, but the actual electrical interface used by a card must be checked.

3.1 Full-size and half-size cards
---------------------------------

.. START:table:0:4:3

.. csv-table::
   :header: "Form factor", "Typical dimensions (approx.)", "Description"
   :align: center
   :class: align-center

   "Full-size Mini PCIe", "50.95 × 30 mm", "Longer card; commonly accommodates larger module/shielding or more components"
   "Half-size Mini PCIe", "30 × 26.8 mm", "Short compact card; often wireless modules and small embedded add-ons"

.. END:table:0:4:3

Dimensions are common form-factor references and can vary slightly by product specification. Some half-size cards use an adapter bracket or mounting arrangement in a full-size slot. Always check the card datasheet and board mechanical details.

.. START:section:0:5

4. What Modules Use Mini PCIe?
==============================

.. END:section:0:5

Mini PCIe is a card format, not a single peripheral function. Manufacturers use it to package different communication, networking, positioning and expansion modules. The following are common market examples. These are examples of module categories and product images—not PHYTEC-certified or PHYTEC-recommended card selections. The PHYTEC guide’s validated test example is a Mini PCIe Gigabit Ethernet card with an Intel I210 controller.

4.1 Wi-Fi and Bluetooth module
------------------------------

A wireless LAN Mini PCIe card provides Wi-Fi connectivity and may integrate Bluetooth on the same module. Wi-Fi data often uses PCIe on the card; Bluetooth on combo modules may use USB 2.0 signals from the Mini PCIe connector. This split-interface detail is important: a host that routes PCIe but not USB may detect the Wi-Fi portion while Bluetooth remains unavailable.

`View real product photo: half-size Mini PCIe Wi-Fi/Bluetooth card (BCM94352HMB) <https://img.fruugo.com/product/8/83/499969838_max.jpg>`__

`Manufacturer example: ALFA AWPCIE-AX200U Wi-Fi 6 + Bluetooth card <https://www.alfa.com.tw/products/awpcie-ax200u>`__

.. START:list:0:5:5

.. LIST_META: {"type": "bullet", "head": "", "items": ["Typical components/features: shielded radio module, gold edge connector, one or two antenna connectors, WLAN/BT chipset.", "Host checks: PCIe routing, USB routing if Bluetooth uses USB, antenna ports/cables, supported Linux driver and firmware."]}

- Typical components/features: shielded radio module, gold edge connector, one or two antenna connectors, WLAN/BT chipset.
- Host checks: PCIe routing, USB routing if Bluetooth uses USB, antenna ports/cables, supported Linux driver and firmware.

.. END:list:0:5:5

4.2 Cellular modem: 3G/4G/LTE and GNSS combinations
---------------------------------------------------

Cellular Mini PCIe modules add mobile-network connectivity using SIM/eSIM-related design options, RF antenna connectors and a modem chipset. Some models also include GNSS positioning or other radio functions. The card may use USB as its host data interface even though it physically fits Mini PCIe; physical fit does not guarantee PCIe data operation.

`View real product photo: SIMCom A7602E Mini PCIe LTE modem module <https://atb-oem.ru/upload/iblock/ac5/nvqlwbkloihr3hrghyv5l8tux084v66x/som-modem-atb-lte-mpcie-m_anons.png>`__

`View real product photo: Sierra Wireless AirPrime MC7710 cellular modem <https://www.cyberbajt.pl/dat/big/7466_1.jpg>`__

.. START:list:0:5:10

.. LIST_META: {"type": "bullet", "head": "", "items": ["Typical features: modem chipset, SIM support, MAIN/AUX/GNSS antenna connectors, status/control signals.", "Host checks: USB or PCIe data routing as specified by module datasheet, SIM wiring, RF antenna support, power/current limits, modem driver and BSP support."]}

- Typical features: modem chipset, SIM support, MAIN/AUX/GNSS antenna connectors, status/control signals.
- Host checks: USB or PCIe data routing as specified by module datasheet, SIM wiring, RF antenna support, power/current limits, modem driver and BSP support.

.. END:list:0:5:10

4.3 Gigabit Ethernet module
---------------------------

An Ethernet Mini PCIe card adds a wired LAN interface to a host system. It contains an Ethernet controller and typically provides an RJ45 connector through a card-mounted jack, cable or bracket. This is the module type used in the PHYTEC guide’s functional test.

`View real product photo: Mini PCIe Gigabit Ethernet adapter <https://i5.walmartimages.com/asr/eb5f7880-00b9-4276-af42-155742c72988.82d0e54198a790214608f02e3c2776a8.jpeg?odnBg=FFFFFF&odnHeight=612&odnWidth=612>`__

`View another real product photo: Mini PCIe Gigabit Ethernet card with Intel controller <https://www.addoncards.com/image/cache/catalog/products/MPE-GE-1T-82574/MPE-GE-1T-82574-1-800x800.jpg>`__

.. START:list:0:5:15

.. LIST_META: {"type": "bullet", "head": "", "items": ["Typical Linux validation: lspci detects controller; driver binds; ip link shows a new interface; link/IP checks validate communication."]}

- Typical Linux validation: lspci detects controller; driver binds; ip link shows a new interface; link/IP checks validate communication.

.. END:list:0:5:15

4.4 GNSS / GPS positioning module
---------------------------------

GNSS Mini PCIe modules add satellite positioning capability, such as GPS and other global navigation satellite systems. Product designs may include a receiver module, RF connector and optional antenna or an additional pass-through connector.

`View real product photo: Gateworks Mini PCIe GNSS/GPS card <https://de.farnell.com/productimages/large/en_GB/3958184-40.jpg>`__

.. START:list:0:5:19

.. LIST_META: {"type": "bullet", "head": "", "items": ["Host checks: data interface (often serial/USB depending on design), antenna connector and antenna requirements, driver or userspace protocol."]}

- Host checks: data interface (often serial/USB depending on design), antenna connector and antenna requirements, driver or userspace protocol.

.. END:list:0:5:19

4.5 Storage and other expansion cards
-------------------------------------

Some compact cards are advertised as Mini PCIe storage or other I/O adapters. Verify the actual electrical standard carefully: mSATA cards use SATA signaling and are not equivalent to PCIe SSDs. A card can share a similar connector or physical size while requiring a different host signal routing. Other specialized modules can include CAN, serial ports, FPGA/DAQ or custom industrial I/O, but their host interface and driver requirements are product-specific.

`View example mSATA SSD product photo (SATA—not automatically compatible with PCIe Mini slot) <https://www.bigw.com.au/medias/sys_master/images/images/h57/h3a/134294157000734.jpg>`__

.. START:section:0:6

5. Mini PCIe Card Compatibility Checklist
=========================================

.. END:section:0:6

Before choosing a card for any embedded board, check the complete interface rather than only the connector shape:

.. START:list:0:6:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["Physical form factor: full-size or half-size Mini PCIe; mounting point and slot clearance.", "Host data interface: PCIe x1, USB 2.0, SATA/mSATA or a combination. Confirm which signals the carrier board routes.", "PCIe generation and link width: card must operate within host capability; negotiated speed may fall back to a supported generation.", "Power supply: voltage rails, peak current, power-up sequencing and thermal limits from the card datasheet.", "Auxiliary signals: SIM/UIM, reset, wake, clock, LED, USB and control lines if needed by the card.", "RF requirements: antenna connectors, antenna placement, coax cables, approved antennas and enclosure effects for wireless modules.", "Software support: Linux kernel driver, firmware blobs, userspace tools, device tree configuration and BSP release compatibility.", "Regulatory/production details: module certifications, regional radio bands, operating temperature, lifecycle and vendor support."]}

- Physical form factor: full-size or half-size Mini PCIe; mounting point and slot clearance.
- Host data interface: PCIe x1, USB 2.0, SATA/mSATA or a combination. Confirm which signals the carrier board routes.
- PCIe generation and link width: card must operate within host capability; negotiated speed may fall back to a supported generation.
- Power supply: voltage rails, peak current, power-up sequencing and thermal limits from the card datasheet.
- Auxiliary signals: SIM/UIM, reset, wake, clock, LED, USB and control lines if needed by the card.
- RF requirements: antenna connectors, antenna placement, coax cables, approved antennas and enclosure effects for wireless modules.
- Software support: Linux kernel driver, firmware blobs, userspace tools, device tree configuration and BSP release compatibility.
- Regulatory/production details: module certifications, regional radio bands, operating temperature, lifecycle and vendor support.

.. END:list:0:6:1

PHYTEC-specific compatibility must be confirmed against the exact board hardware manual, BSP documentation and module datasheet. A market Mini PCIe module image is only an illustration of the product category.

.. START:section:0:7

6. PHYTEC phyCORE-AM64x Mini PCIe Implementation
================================================

.. END:section:0:7

PHYTEC’s BSP-Yocto-Ampliphy-AM64x-PD25.2.0 interface guide states that the phyCORE-AM64x SOM PCI Express interface provides PCIe Gen 2.0, one-lane functionality and is backward compatible with Gen 1. The guide demonstrates a basic functional test on the phyBOARD-Electra AM64x kit using a Mini PCI Express single-port RJ45 Ethernet 10/100/1000 Mbps Gigabit LAN card.

.. START:image:0:7:1

.. image:: _images/selection-65.png
   :width: 80%
   :align: center

.. END:image:0:7:1

|

:adfmt-ix:`Figure: PHYTEC board image supplied by the user; Mini PCIe connector highlighted in orange.`

6.1 Simplified functional block diagram
---------------------------------------

.. START:table:0:7:4

.. code-block:: text

   AM64x SoC PCIe controller → → → phyCORE-AM64x SOM → → → Carrier board PCIe routing → → → Mini PCIe card Ethernet controller

.. END:table:0:7:4

Linux PCIe subsystem enumerates the endpoint, a suitable kernel driver attaches to the Ethernet controller, and Linux registers a network interface. The board image identifies the physical connector; it does not by itself establish card electrical/software compatibility.

.. START:section:0:8

7. PHYTEC Setup Procedure
=========================

.. END:section:0:8

7.1 Install the card
--------------------

.. START:list:0:8:1

.. LIST_META: {"type": "enumerated", "head": "", "items": ["Power off the development kit from Linux."]}

#. Power off the development kit from Linux.

.. END:list:0:8:1

:adfmt-x233746:`sh-phyboard-electra-am64xx-2:~# poweroff`

.. START:list:0:8:3

.. LIST_META: {"type": "enumerated", "head": "", "items": ["Remove the power supply completely before inserting the Mini PCIe card.", "Insert the compatible Mini PCIe card into the highlighted Mini PCIe slot.", "Secure the card to the carrier board. PHYTEC recommends a small M2 bolt and nut.", "Reconnect power and start the kit."]}

#. Remove the power supply completely before inserting the Mini PCIe card.
#. Insert the compatible Mini PCIe card into the highlighted Mini PCIe slot.
#. Secure the card to the carrier board. PHYTEC recommends a small M2 bolt and nut.
#. Reconnect power and start the kit.

.. END:list:0:8:3

7.2 Enable Mini PCIe overlay in U-Boot
--------------------------------------

Stop autoboot when prompted and enter the U-Boot console. Set the overlay variable and boot:

| :adfmt-x233746:`sh-uboot:~# setenv overlays k3-am642-phyboard-electra-pcie-usb2.dtbo`
| :adfmt-x233746:`sh-uboot:~# boot`

PHYTEC notes that this overlay enables the Mini PCIe slot while disabling USB hub SuperSpeed support. USB SuperSpeed signals are multiplexed between Mini PCIe and the USB hub: USB 3.0 speeds at the stacked Type-A connector are disabled, while USB 2.0 remains available.

7.3 Verify PCIe detection
-------------------------

| :adfmt-x233746:`sh-phyboard-electra-am64xx-2:~# lspci`
| :adfmt-x233746:`00:00.0 PCI bridge: Texas Instruments Device b010`
| :adfmt-x233746:`01:00.0 Ethernet controller: Intel Corporation I210 Gigabit Network Connection (rev 03)`

The PHYTEC sample output confirms the TI PCI bridge and detected Ethernet controller. Use the device address returned on the target system for detailed inspection:

| :adfmt-x233746:`sh-phyboard-electra-am64xx-2:~# lspci -s 01:00.0 -vm`
| :adfmt-x233746:`Device: 01:00.0`
| :adfmt-x233746:`Class:  Ethernet controller`
| :adfmt-x233746:`Vendor: Intel Corporation`
| :adfmt-x233746:`Device: I210 Gigabit Network Connection`
| :adfmt-x233746:`Rev:    03`
| :adfmt-x233746:`ProgIf: 00`

7.4 Verify the network interface
--------------------------------

:adfmt-x233746:`sh-phyboard-electra-am64xx-2:~# ip link`

PHYTEC’s example output shows an additional eth1 interface for the Mini PCIe Ethernet card. Interface names and MAC addresses may vary in another system. Detection by lspci and registration in ip link are functional checks; separate cable/link/IP testing is needed to verify network communication.

.. START:section:0:9

8. Troubleshooting
==================

.. END:section:0:9

.. START:table:0:9:0

.. csv-table::
   :header: "Symptom", "Possible cause/check", "Recommended next action"
   :align: center
   :class: align-center

   "Card absent from lspci", "Card not seated, overlay not enabled, card/host interface mismatch", "Power down before reseating; verify exact overlay and card interface."
   "PCI bridge detected but endpoint missing", "Module needs USB/SATA instead of PCIe, incompatible card, signal routing or power issue", "Review module datasheet and board hardware manual; do not assume connector means PCIe."
   "PCIe endpoint detected but no network interface", "Driver/firmware unavailable or unsupported Ethernet controller", "Inspect kernel log and BSP driver configuration; confirm controller support."
   "Wireless card detected but Bluetooth absent", "Bluetooth may use USB 2.0 while Wi-Fi uses PCIe", "Check whether USB lines are routed and Bluetooth driver/firmware is present."
   "LTE modem card not detected", "Module may use USB host interface; SIM/antenna/power or driver setup may be missing", "Check module datasheet, host USB routing, power/current and modem software."
   "USB 3.0 no longer operates at stacked Type-A", "Mini PCIe overlay selects shared SuperSpeed routing", "Expected PHYTEC behavior; USB 2.0 remains available."
   "New Ethernet interface but no connectivity", "Cable, link, IP or remote network configuration issue", "Perform separate Ethernet link and network connectivity test."

.. END:table:0:9:0

.. START:section:0:10

9. Validation Checklist / Test Record
=====================================

.. END:section:0:10

.. START:list:0:10:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Board/kit: phyBOARD-Electra AM64x; SOM: phyCORE-AM64x", "BSP version: ______________________________", "Mini PCIe module make/model: ______________________________", "Card host interface confirmed from datasheet (PCIe/USB/other): ______________________________", "Power removed before installation: Yes / No", "Card inserted and mechanically secured: Yes / No", "U-Boot overlay set to k3-am642-phyboard-electra-pcie-usb2.dtbo: Yes / No", "Linux boot completed: Yes / No", "PCIe bridge appears in lspci: Yes / No", "Expected card/controller appears in lspci: Yes / No", "Additional interface appears in ip link (for Ethernet test): Yes / No", "USB 3.0/USB 2.0 multiplexing behavior understood: Yes / No", "Test result: Pass / Fail / Needs investigation", "Logs, card details and observations: ______________________________________________"]}

- Board/kit: phyBOARD-Electra AM64x; SOM: phyCORE-AM64x
- BSP version: ______________________________
- Mini PCIe module make/model: ______________________________
- Card host interface confirmed from datasheet (PCIe/USB/other): ______________________________
- Power removed before installation: Yes / No
- Card inserted and mechanically secured: Yes / No
- U-Boot overlay set to k3-am642-phyboard-electra-pcie-usb2.dtbo: Yes / No
- Linux boot completed: Yes / No
- PCIe bridge appears in lspci: Yes / No
- Expected card/controller appears in lspci: Yes / No
- Additional interface appears in ip link (for Ethernet test): Yes / No
- USB 3.0/USB 2.0 multiplexing behavior understood: Yes / No
- Test result: Pass / Fail / Needs investigation
- Logs, card details and observations: ______________________________________________

.. END:list:0:10:0

.. START:section:0:11

10. Key Takeaways
=================

.. END:section:0:11

PCI is the legacy parallel expansion bus; PCI Express is a serial, point-to-point scalable interface. Mini PCIe is a compact expansion-card form factor, usually carrying PCIe x1 and sometimes additional USB or other signals. Mini PCIe cards may provide Wi-Fi/Bluetooth, cellular modem, Ethernet, GNSS or specialized functions, but each card’s data interface, power and software support must be checked. PHYTEC’s phyCORE-AM64x interface is documented as PCIe Gen 2.0 x1, backward compatible with Gen 1. The official test uses a Mini PCIe Gigabit Ethernet card, enables the overlay in U-Boot, detects the device with lspci and checks the network interface with ip link.

.. START:section:0:12

References and Image Sources
============================

.. END:section:0:12

PHYTEC primary source — Mini PCIe interface guide, BSP-Yocto-Ampliphy-AM64x-PD25.2.0:

`Open PHYTEC Mini PCIe Guide <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd25.2.0/interfaceguides/minipcie.html>`__

PCI Express fundamentals and lanes: Intel PCI Express Architecture overview

`Intel PCI Express Architecture <https://www.intel.com/content/www/us/en/io/pci-express/pci-express-architecture-general.html>`__

PCIe generations and lane widths: PCI-SIG webinar resources

`PCI-SIG PCIe specification webinar PDF <https://pcisig.com/sites/default/files/files/PCIe_Specification_Webinar_Rev%206_FINAL.pdf>`__

Product photo references for market module examples (illustrative only):

.. START:list:0:12:7

.. LIST_META: {"type": "bullet", "head": "", "items": ["`Wi-Fi/Bluetooth Mini PCIe card photo <https://img.fruugo.com/product/8/83/499969838_max.jpg>`__", "`ALFA Wi-Fi 6 + Bluetooth Mini PCIe product <https://www.alfa.com.tw/products/awpcie-ax200u>`__", "`SIMCom LTE Mini PCIe modem photo <https://atb-oem.ru/upload/iblock/ac5/nvqlwbkloihr3hrghyv5l8tux084v66x/som-modem-atb-lte-mpcie-m_anons.png>`__", "`Sierra Wireless LTE modem photo <https://www.cyberbajt.pl/dat/big/7466_1.jpg>`__", "`Mini PCIe Ethernet adapter photo <https://i5.walmartimages.com/asr/eb5f7880-00b9-4276-af42-155742c72988.82d0e54198a790214608f02e3c2776a8.jpeg?odnBg=FFFFFF&odnHeight=612&odnWidth=612>`__", "`Mini PCIe GNSS/GPS card photo <https://de.farnell.com/productimages/large/en_GB/3958184-40.jpg>`__", "`mSATA SSD photo (SATA form factor example; verify host routing) <https://www.bigw.com.au/medias/sys_master/images/images/h57/h3a/134294157000734.jpg>`__"]}

- `Wi-Fi/Bluetooth Mini PCIe card photo <https://img.fruugo.com/product/8/83/499969838_max.jpg>`__
- `ALFA Wi-Fi 6 + Bluetooth Mini PCIe product <https://www.alfa.com.tw/products/awpcie-ax200u>`__
- `SIMCom LTE Mini PCIe modem photo <https://atb-oem.ru/upload/iblock/ac5/nvqlwbkloihr3hrghyv5l8tux084v66x/som-modem-atb-lte-mpcie-m_anons.png>`__
- `Sierra Wireless LTE modem photo <https://www.cyberbajt.pl/dat/big/7466_1.jpg>`__
- `Mini PCIe Ethernet adapter photo <https://i5.walmartimages.com/asr/eb5f7880-00b9-4276-af42-155742c72988.82d0e54198a790214608f02e3c2776a8.jpeg?odnBg=FFFFFF&odnHeight=612&odnWidth=612>`__
- `Mini PCIe GNSS/GPS card photo <https://de.farnell.com/productimages/large/en_GB/3958184-40.jpg>`__
- `mSATA SSD photo (SATA form factor example; verify host routing) <https://www.bigw.com.au/medias/sys_master/images/images/h57/h3a/134294157000734.jpg>`__

.. END:list:0:12:7

Source separation note: PHYTEC-specific configuration, overlay, USB multiplexing, commands and example detection output are based on PHYTEC’s linked guide. PCI/PCIe fundamentals and module category descriptions are general engineering context. Product image links show market examples only and do not establish compatibility with phyCORE-AM64x or phyBOARD-Electra AM64x.
