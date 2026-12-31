.. _ethernet-device-tree-and-hardware-interface-configuration:

=========================================================
Ethernet Device Tree and Hardware Interface Configuration
=========================================================

.. START:section:0:0

.. END:section:0:0

Describe an Ethernet MAC connected to an external PHY on a board. Trace the management bus, select the correct data interface and check which component supplies the clock and timing delays.

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. A PHY uses separate management and packet signals.

.. END:image:0:0:1

|

Identify the interface from the schematic
=========================================

Trace the MAC pins to the PHY. Record data width, clocks, management signals, reset polarity and address straps. Check the module and carrier revisions. The internal MAC-to-PHY interface and the negotiated cable speed describe different parts of the link.

.. START:table:0:0:5

.. csv-table:: Table 1. Hardware evidence for selecting a PHY mode
   :header: "Interface", "Signals and constraints"
   :align: center
   :class: align-center

   "RMII", "Two data bits per direction for 10 or 100 Mbit/s. Confirm the 50 MHz reference clock source and direction."
   "RGMII", "Four data bits per direction with both clock edges used. Verify separate TX and RX clock routing and timing."
   "MDIO bus", "Check the management clock, data pull-up and PHY address. Each PHY on the same bus needs a unique address."
   "Reset", "Check polarity and minimum assertion and recovery intervals. Straps must be stable when the PHY samples them."

.. END:table:0:0:5

.. START:note:0:0:6

.. note::

   |  Use the board timing design and PHY data sheet to decide where delay belongs. Copying a mode from another board can produce intermittent errors at higher speeds.

.. END:note:0:0:6

.. START:section:0:1

Connect the MAC node to the PHY
===============================

.. END:section:0:1

This illustrative fragment assumes an existing MDIO bus labelled mdio0, a PHY strapped to address 1 and a board designed for both RGMII delays in the PHY. Adapt the labels and bus hierarchy to the controller binding.

.. START:code:0:1:1

.. code-block:: bash

   &mdio0 {
       #address-cells = <1>;
       #size-cells = <0>;
       status = "okay";
   
       ext_phy: ethernet-phy@1 {
           reg = <1>;
       };
   };
   
   &ethernet0 {
       pinctrl-names = "default";
       pinctrl-0 = <&ethernet_pins>;
       phy-mode = "rgmii-id";
       phy-handle = <&ext_phy>;
       status = "okay";
   };

.. END:code:0:1:1

Set each delay once
-------------------

From the PHY perspective, rgmii-id requests both delays, rgmii-rxid requests RX only and rgmii-txid requests TX only. Plain rgmii requests neither from the PHY. Account for PCB and MAC delays. Check the MAC binding for any additional delay properties.

The PHY address is the MDIO address, not a MAC address. Reuse an existing PHY node if already defined. Add reset-gpios, reset-assert-us and reset-deassert-us only where the binding and board wiring require them. Derive timing from the PHY specification.

Build and deploy on the host
----------------------------

Use the configured BSP build environment and the board’s selected DTS. For a kernel build with ARCH and the toolchain already set, run the following from the kernel source root. Use the BSP overlay build target if the change is in an overlay.

.. START:code:0:1:7

.. code-block:: console

   $ make dtbs

.. END:code:0:1:7

Keep a bootable copy of the previous device tree. Deploy the matching DTB or DTBO through the BSP boot configuration, confirm the selected filename and reboot. Restore the previous selection if the board fails to boot.

.. START:section:0:2

Validate the deployed configuration
===================================

.. END:section:0:2

Check that the running MAC node points to the intended PHY. Find the numeric phy-handle value, then locate the same phandle in the target PHY node. Compare its reg value with the hardware straps.

Inspect the running device tree
-------------------------------

On the target, use dtc if available. This snapshot includes applied boot-time changes. Source labels may appear as numeric phandles, so follow the matching phandle property when tracing a reference.

.. START:code:0:2:3

.. code-block:: console

   $ dtc -I fs -O dts -o /tmp/live.dts /sys/firmware/devicetree/base

.. END:code:0:2:3

.. START:code:0:2:4

.. code-block:: console

   $ grep -nE 'phy-mode|phy-handle|ethernet-phy@|phy-connection-type' /tmp/live.dts
   $ ls -l /sys/bus/mdio_bus/devices/
   $ ethtool eth0

.. END:code:0:2:4

Separate reset failures from timing failures
--------------------------------------------

A missing PHY after a cold boot can indicate unstable power, clocks or reset sequencing. A stable link with increasing receive errors under load points to a different part of the path. Compare cold boot with warm reboot before changing delays.

.. START:table:0:2:7

.. csv-table:: Table 2. Ethernet configuration checks
   :header: "Symptom", "Next action"
   :align: center
   :class: align-center

   "Wrong PHY selected", "Compare phy-handle, MDIO bus and address straps. Check for duplicate nodes."
   "RMII link never starts", "Check the 50 MHz source and whether two devices are driving the same reference clock."
   "Errors only at gigabit speed", "Verify cable and peer first. Review RGMII skew in both directions and check for duplicate delay settings."

.. END:table:0:2:7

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
