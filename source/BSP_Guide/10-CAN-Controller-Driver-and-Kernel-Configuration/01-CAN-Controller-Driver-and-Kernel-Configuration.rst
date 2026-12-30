.. _can-controller-driver-and-kernel-configuration:

===============================================
CAN Controller, Driver and Kernel Configuration
===============================================

.. START:section:0:0

.. END:section:0:0

Trace a CAN frame from a Linux application to the physical bus. Learn how controller timing limits affect the actual bitrate, then check which drivers are required for Classical CAN or CAN FD.

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. Transmit path from userspace to a two-wire bus.

.. END:image:0:0:1

|

How the controller handles a frame
==================================

The application supplies an identifier, payload and frame flags. The controller queues the frame in a mailbox or FIFO. It handles arbitration, bit stuffing, CRC generation and acknowledgement checks. The transceiver converts logic levels into differential bus signals.

.. START:table:0:0:5

.. csv-table:: Table 1. Classical CAN and CAN FD
   :header: "Feature", "Interpretation"
   :align: center
   :class: align-center

   "Payload", "Classical CAN carries up to 8 data bytes. A CAN FD frame can carry up to 64 bytes using its defined length encoding."
   "Arbitration", "Dominant bits override recessive bits. For standard data frames with distinct IDs, the lower numerical identifier wins."
   "Bitrate switching", "CAN FD can switch to a separate data bitrate during the data phase. Arbitration still uses nominal timing."
   "Compatibility", "Confirm controller, transceiver, wiring and peer capabilities before transmitting FD frames. Classical-only nodes may flag errors."

.. END:table:0:0:5

What arbitration loss means
===========================

A node that sends a recessive arbitration bit and observes a dominant one stops transmitting and receives the winning frame. Losing arbitration is a normal outcome on a busy bus.

.. START:section:0:1

Calculate nominal bit timing
============================

.. END:section:0:1

A controller divides its CAN clock by a bit rate prescaler (BRP). One bit consists of a synchronization segment of one time quantum, a first timing segment and a second timing segment. Use effective values after decoding the hardware fields.

.. START:table:0:1:1

.. csv-table:: Table 2. Worked example for a 40 MHz CAN clock
   :header: "Parameter", "Value and calculation"
   :align: center
   :class: align-center

   "BRP", "4 gives a quantum of 4 divided by 40 MHz, or 100 ns."
   "Bit length", "1 + 15 + 4 = 20 quanta. Each bit lasts 2 µs."
   "Bitrate", "40,000,000 divided by (4 × 20) gives 500,000 bit/s."
   "Sample point", "(1 + 15) divided by 20 gives 80 percent."

.. END:table:0:1:1

Why the selected bitrate can differ
-----------------------------------

The driver must choose legal integer prescaler and segment values. The controller’s allowable ranges and increments restrict the combinations. Check the calculated bitrate, sample point and synchronization jump width on the target. The clock in this example is illustrative.

Identify the hardware driver
----------------------------

Look up the controller compatible string and its platform glue. Common options include CAN_FLEXCAN, CAN_C_CAN with CAN_C_CAN_PLATFORM, and CAN_M_CAN with CAN_M_CAN_PLATFORM. Support for FD depends on the exact controller variant.

.. START:code:0:1:6

.. code-block:: console

   $ grep -E 'CONFIG_CAN_(FLEXCAN|C_CAN|M_CAN)' drivers/net/can/Makefile

.. END:code:0:1:6

Run this command from the host kernel source root. It identifies build rules. Check the corresponding subdirectory Makefile for platform-specific objects.

.. START:section:0:2

Enable SocketCAN and verify the interface
=========================================

.. END:section:0:2

For raw frame tools, check CAN, CAN_RAW, CAN_DEV and the hardware driver. CAN_VCAN provides a virtual interface for software tests. It cannot validate controller timing.

Check the resolved kernel configuration
---------------------------------------

On the host, open the configured kernel build directory. A defconfig can omit defaults, so use the generated .config for this check.

.. START:code:0:2:3

.. code-block:: console

   $ grep -E '^(# )?CONFIG_(CAN|CAN_RAW|CAN_DEV|CAN_FLEXCAN|CAN_[CM]_CAN.*)(=| )' .config

.. END:code:0:2:3

A value of y builds support into the kernel. For m, include and load the matching module. An absent symbol may be hidden by a dependency or named differently in this kernel.

Change the configuration
------------------------

In a configured kernel source tree with the target architecture and toolchain set, open the menu below. For a managed BSP, use its kernel configuration task instead.

.. START:code:0:2:7

.. code-block:: console

   $ make menuconfig

.. END:code:0:2:7

Press / and search for CAN_DEV. Inspect its dependencies and enable the driver that matches the controller. Save the change in the BSP configuration fragment or defconfig. Rebuild and deploy the matching kernel and modules, then reboot.

Inspect the target
------------------

Use the full iproute2 utility. Substitute the detected interface name for can0. A down interface may have no configured timing. Check clock and supported ranges before starting a bus test.

.. START:code:0:2:11

.. code-block:: console

   $ ip -details link show type can
   $ ip -details -statistics link show can0

.. END:code:0:2:11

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
