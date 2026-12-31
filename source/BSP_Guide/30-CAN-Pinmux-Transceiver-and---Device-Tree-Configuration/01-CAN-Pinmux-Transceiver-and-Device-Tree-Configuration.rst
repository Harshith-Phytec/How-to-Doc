.. _can-pinmux-transceiver-and-device-tree-configuration:

=====================================================
CAN Pinmux, Transceiver and Device Tree Configuration
=====================================================

.. START:section:0:0

.. END:section:0:0

Trace a CAN channel from its processor pins through the transceiver to the connector. Use the wiring to decide which pin group, clock, supply and standby controls belong in the device tree.

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. The transceiver separates logic pins from the bus.

.. END:image:0:0:1

|

Follow transmit and receive separately
======================================

Connect the controller TX output to transceiver TXD and the transceiver RXD output to controller RX. Trace both paths through jumpers, isolators and switches. Check the board variant because some connectors expose logic-level signals for an external transceiver.

.. START:table:0:0:5

.. csv-table:: Table 1. Hardware dependencies to confirm
   :header: "Item", "Evidence to collect"
   :align: center
   :class: align-center

   "Pinmux", "Record both pad functions, RX input selection and all competing pin groups."
   "Supplies", "Verify transceiver supply and logic I/O voltage requirements. Check whether the bus side is isolated."
   "Enable or standby", "Read the transceiver truth table. Determine the active level and whether a GPIO, regulator or fixed resistor controls it."
   "Clock", "Identify the controller input clock and parent. The CPU clock is not a substitute."
   "Termination", "Locate the two physical ends of the main bus and identify installed or switchable terminators."

.. END:table:0:0:5

.. START:note:0:0:6

.. note::

   |  Never connect bare controller TX and RX pins directly to CANH and CANL. Use the transceiver required by the board design.

.. END:note:0:0:6

.. START:section:0:1

Enable the controller and its pin group
=======================================

.. END:section:0:1

Modify the board node that references the intended controller. In this example can1 is a source label and can1_pins is a group defined using the SoC pin controller binding. Preserve the clock and interrupt properties inherited from the SoC.

.. START:code:0:1:1

.. code-block:: bash

   &can1 {
       pinctrl-names = "default";
       pinctrl-0 = <&can1_pins>;
       status = "okay";
   };

.. END:code:0:1:1

Model the transceiver according to its binding
----------------------------------------------

For a controller binding that accepts xceiver-supply, a switchable transceiver rail can be represented by a regulator. The following property belongs inside the controller node only when can_supply is a defined regulator that actually controls that rail.

.. START:code:0:1:4

.. code-block:: bash

   xceiver-supply = <&can_supply>;

.. END:code:0:1:4

A transceiver with a standby pin may instead use a supported PHY binding. Check both the controller and transceiver schemas for the required references. A standby GPIO is not automatically a regulator. Avoid assigning one control line to two drivers.

Inspect the available schemas on the host
-----------------------------------------

Run from the kernel source root. Match the exact compatible string and inspect inherited schemas. An unrecognized property can leave the transceiver in standby even if the controller registers.

.. START:code:0:1:8

.. code-block:: console

   $ grep -rnlE 'xceiver-supply|phys:|standby-gpios' Documentation/devicetree/bindings/net/can

.. END:code:0:1:8

Build and deploy on the host
----------------------------

Use the configured BSP build environment and the board’s selected DTS. For a kernel build with ARCH and the toolchain already set, run the following from the kernel source root. Use the BSP overlay build target if the change is in an overlay.

.. START:code:0:1:11

.. code-block:: console

   $ make dtbs

.. END:code:0:1:11

Keep a bootable copy of the previous device tree. Deploy the matching DTB or DTBO through the BSP boot configuration, confirm the selected filename and reboot. Restore the previous selection if the board fails to boot.

.. START:section:0:2

Check the active CAN path
=========================

.. END:section:0:2

Verify the selected node, then match its device address to the interface. A source label ending in 1 can appear as can0 if it is the first registered controller.

Inspect the running device tree
-------------------------------

On the target, use dtc if available. This snapshot includes applied boot-time changes. Source labels may appear as numeric phandles, so follow the matching phandle property when tracing a reference.

.. START:code:0:2:3

.. code-block:: console

   $ dtc -I fs -O dts -o /tmp/live.dts /sys/firmware/devicetree/base

.. END:code:0:2:3

.. START:code:0:2:4

.. code-block:: console

   $ grep -n -A 15 'can@' /tmp/live.dts
   $ ip -details link show type can
   $ readlink -f /sys/class/net/can0/device

.. END:code:0:2:4

.. START:table:0:2:5

.. csv-table:: Table 2. Diagnosing a silent CAN connector
   :header: "Observation", "Next action"
   :align: center
   :class: align-center

   "No network interface", "Check node status, kernel driver, clocks, reset and probe messages."
   "TX toggles, bus quiet", "Check transceiver power, standby polarity and connector selection. Verify the signal reaches TXD."
   "Bus toggles, RX stays fixed", "Compare RXD and the SoC pad. Check pinmux input routing, isolation and level translation."
   "Frames repeat without ACK", "Check that another active node is configured for the same timing. A listen-only node cannot acknowledge."

.. END:table:0:2:5

Check termination with power removed
------------------------------------

For a conventional high-speed CAN bus with two 120 Ω end resistors in parallel, expect about 60 Ω between CANH and CANL. Verify the actual network topology before interpreting the reading.

References
----------

Kernel source references:
-------------------------

PHYTEC board examples for identifying the CAN driver in a BSP source tree

phyBOARD-Segin (i.MX 6UL) and phyBOARD-Pollux (i.MX 8M Plus) — FlexCAN (flexcan.c or flexcan-core.c)

phyBOARD-Wega (AM335x) — c_can_platform.c

phyBOARD-Lyra (AM62x) — m_can_platform.c

Linux kernel documentation:
---------------------------

`SocketCAN <https://docs.kernel.org/networking/can.html>`_

`Network interface states <https://docs.kernel.org/networking/operstates.html>`_
