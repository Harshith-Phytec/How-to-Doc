.. _ethernet-controller-mac-and-phy-driver-configuration:

=====================================================
Ethernet Controller, MAC and PHY Driver Configuration
=====================================================

.. START:section:0:0

.. END:section:0:0

Identify which part of an Ethernet interface is responsible for frame transfer, physical link negotiation and PHY management. Follow the packet path before choosing the kernel driver for each block.

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. Transmit path for a wired Ethernet interface.

.. END:image:0:0:1

|

Follow a packet through the controller
======================================

The driver maps packet data for DMA and describes the buffers in a transmit ring. The controller reads those descriptors and sends the frame through the MAC. Completion allows the driver to reclaim the buffers. On receive, DMA fills prepared buffers and the driver passes packets to the network stack, commonly using NAPI polling.

.. START:table:0:0:5

.. csv-table:: Table 1. Roles in an Ethernet interface
   :header: "Component", "Role"
   :align: center
   :class: align-center

   "MAC", "Builds and receives Ethernet frames. Handles address filtering and controller statistics."
   "PHY", "Negotiates the physical link with the peer and converts between board-level and cable signalling."
   "MDIO and MDC", "Provide a separate management path for PHY identification, status and configuration."
   "PHY library", "Matches PHY drivers and tracks link state. Some MAC drivers use phylink for additional interface types."

.. END:table:0:0:5

Separate management from packet flow
====================================

Reading a PHY ID confirms communication on the management bus. It cannot verify the timing of the parallel data signals between the MAC and PHY. A link can negotiate while packets still fail.

.. START:section:0:1

Choose the MAC and PHY drivers
==============================

.. END:section:0:1

Identify the SoC Ethernet controller and the external PHY part from the schematic. Match the controller compatible string, then look for the PHY model or ID in drivers/net/phy. Confirm all dependencies in the kernel configuration.

.. START:table:0:1:1

.. csv-table:: Table 2. Examples of Ethernet kernel options
   :header: "Option", "Purpose"
   :align: center
   :class: align-center

   "CONFIG_FEC", "Freescale Ethernet controller on supported NXP systems."
   "CONFIG_STMMAC_ETH", "DesignWare MAC core. A platform integration driver such as DWMAC_IMX8 may also be required."
   "CONFIG_TI_CPSW_SWITCHDEV", "TI CPSW switch driver for supported controllers."
   "CONFIG_TI_K3_AM65_CPSW_NUSS", "TI K3 CPSW NUSS driver for compatible devices."
   "CONFIG_PHYLIB", "Common PHY support. Check the matching vendor driver for device-specific features."

.. END:table:0:1:1

Check the resolved kernel configuration
---------------------------------------

On the host, open the configured kernel build directory. A defconfig can omit defaults, so use the generated .config for this check.

.. START:code:0:1:4

.. code-block:: console

   $ grep -E '^(# )?CONFIG_(PHYLIB|FEC|STMMAC_ETH|DWMAC_IMX8|TI_CPSW.*|TI_K3_.*)(=| )' .config

.. END:code:0:1:4

A value of y builds support into the kernel. For m, include and load the matching module. An absent symbol may be hidden by a dependency or named differently in this kernel.

Change the configuration
------------------------

In a configured kernel source tree with the target architecture and toolchain set, open the menu below. For a managed BSP, use its kernel configuration task instead.

.. START:code:0:1:8

.. code-block:: console

   $ make menuconfig

.. END:code:0:1:8

Press / and search for PHYLIB. Inspect its dependencies and enable the driver that matches the controller. Save the change in the BSP configuration fragment or defconfig. Rebuild and deploy the matching kernel and modules, then reboot.

.. START:section:0:2

Confirm the bound drivers
=========================

.. END:section:0:2

On the target, find the interface connected to the physical jack. Use the actual name in place of eth0. The driver reported by ethtool identifies the network device driver. Check the PHY separately.

.. START:code:0:2:1

.. code-block:: console

   $ ip -br link
   $ ethtool -i eth0
   $ readlink -f /sys/class/net/eth0/device
   $ ls -l /sys/bus/mdio_bus/devices/

.. END:code:0:2:1

Inspect the PHY association
---------------------------

For a conventional external PHY managed by phylib, inspect the PHY symlink and identifier. Fixed links, internal switches and some other interface types use different arrangements.

.. START:code:0:2:4

.. code-block:: console

   $ ls -l /sys/class/net/eth0/phydev/driver
   $ cat /sys/class/net/eth0/phydev/phy_id
   $ dmesg | grep -iE 'mdio|ethernet|phy |cpsw|fec |stmmac'

.. END:code:0:2:4

.. START:table:0:2:5

.. csv-table:: Table 3. Where to investigate next
   :header: "Observation", "Likely area"
   :align: center
   :class: align-center

   "No interface", "Inspect MAC driver binding, clocks, DMA resources and enabled device tree nodes."
   "Interface exists, PHY missing", "Check PHY power, reset, management address and MDIO pin routing."
   "PHY identified, no carrier", "Check cable, partner, advertised modes and physical port selection."
   "Carrier present, packets lost", "Compare counters and inspect MAC-to-PHY timing, receive rings and packet filtering."

.. END:table:0:2:5

References
----------

Kernel source references:
-------------------------

PHYTEC board examples for identifying the Ethernet driver in a BSP source tree

phyBOARD-Segin (i.MX 6UL) and phyBOARD-Pollux (i.MX 8M Plus) — fec_main.c (FEC)

phyBOARD-Wega (AM335x) — cpsw_new.c

phyBOARD-Lyra (AM62x) — am65-cpsw-nuss.c

Linux kernel documentation:
---------------------------

`PHY abstraction layer <https://docs.kernel.org/networking/phy.html>`_

`Network interface states <https://docs.kernel.org/networking/operstates.html>`_
