.. _spi-controller-driver-and-kernel-configuration:

===============================================
SPI Controller, Driver and Kernel Configuration
===============================================

.. START:section:0:0

.. END:section:0:0

Follow a Serial Peripheral Interface (SPI) transaction from a Linux protocol driver to the pins. Identify the controller driver, decide which kernel options are needed and confirm that Linux registered the bus.

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. A controller shifts data while it generates a clock.

.. END:image:0:0:1

|

What happens during a transfer
==============================

A controller selects a peripheral with chip select (CS). Clock pulses on SCLK move bits out on MOSI and sample incoming bits on MISO in a conventional four-wire transfer. A read still needs clocks, so the controller may send dummy bytes while it receives data.

.. START:table:0:0:5

.. csv-table:: Table 1. Hardware blocks involved in an SPI transaction
   :header: "Block", "Function"
   :align: center
   :class: align-center

   "Clock divider", "Derives the serial clock from the controller input clock. The actual rate may be lower than the requested maximum."
   "Shift register", "Serializes outgoing data and assembles received bits using the selected clock phase and polarity."
   "FIFO", "Buffers words so software does not have to handle each bit individually."
   "Interrupt logic", "Signals thresholds, completion or errors such as a receive overrun."
   "DMA engine", "Moves larger buffers between memory and controller when supported. Short transfers may use programmed I/O."

.. END:table:0:0:5

Estimate transfer time
======================

At 1 MHz, four 8-bit words require 32 clock cycles, or 32 microseconds. Chip-select delays and gaps between words increase elapsed time. Simultaneous transmit and receive use the same clocks.

.. START:section:0:1

Select the SPI controller driver
================================

.. END:section:0:1

The SPI core queues messages. Each message contains one or more transfers. The controller driver supplies the low-level transfer operations. A separate protocol driver understands commands for the attached device.

.. START:table:0:1:1

.. csv-table:: Table 2. Kernel symbols for an SPI build
   :header: "Symbol", "Role"
   :align: center
   :class: align-center

   "CONFIG_SPI", "Enables the SPI subsystem. Check SPI_MASTER where the kernel exposes it."
   "CONFIG_SPI_IMX", "Example driver for supported i.MX controllers."
   "CONFIG_SPI_OMAP24XX", "Example driver for supported TI McSPI controllers."
   "CONFIG_SPI_SPIDEV", "Optional userspace interface for devices supported by spidev. A kernel protocol driver may be used instead."

.. END:table:0:1:1

Check the resolved kernel configuration
---------------------------------------

On the host, open the configured kernel build directory. A defconfig can omit defaults, so use the generated .config for this check.

.. START:code:0:1:4

.. code-block:: console

   $ grep -E '^(# )?CONFIG_(SPI|SPI_MASTER|SPI_IMX|SPI_OMAP24XX|SPI_SPIDEV)(=| )' .config

.. END:code:0:1:4

A value of y builds support into the kernel. For m, include and load the matching module. An absent symbol may be hidden by a dependency or named differently in this kernel.

Change the configuration
------------------------

In a configured kernel source tree with the target architecture and toolchain set, open the menu below. For a managed BSP, use its kernel configuration task instead.

.. START:code:0:1:8

.. code-block:: console

   $ make menuconfig

.. END:code:0:1:8

Press / and search for SPI. Inspect its dependencies and enable the driver that matches the controller. Save the change in the BSP configuration fragment or defconfig. Rebuild and deploy the matching kernel and modules, then reboot.

.. START:section:0:2

Check controller registration
=============================

.. END:section:0:2

On the target, inspect registered controllers and child devices separately. The presence of spi0 means a controller registered under that number. It says nothing about whether a particular peripheral responded.

.. START:code:0:2:1

.. code-block:: console

   $ ls -l /sys/class/spi_master/
   $ ls -l /sys/bus/spi/devices/
   $ dmesg | grep -iE 'spi|dma|pinctrl'

.. END:code:0:2:1

Trace the parent device
-----------------------

Replace spi0 with the detected controller. Follow the symlink to its platform device and inspect the bound driver. Some kernels group devices differently, so also inspect the full resolved path.

.. START:code:0:2:4

.. code-block:: console

   $ readlink -f /sys/class/spi_master/spi0
   $ ls -l /sys/class/spi_master/spi0/device/driver

.. END:code:0:2:4

.. START:table:0:2:5

.. csv-table:: Table 3. What the registered objects tell you
   :header: "Observation", "Interpretation"
   :align: center
   :class: align-center

   "Controller absent", "Check kernel configuration, node status, clocks, reset and probe messages."
   "Controller only", "Review the child node and chip-select index. SPI has no general discovery scan."
   "Child with no driver", "Check compatible strings, module availability and probe errors."
   "Driver bound but no traffic", "Start a valid transaction through the owning driver before checking the clock."

.. END:table:0:2:5

References
----------

Kernel source references:
-------------------------

PHYTEC board examples for identifying the SPI driver in a BSP source tree

phyBOARD-Segin (i.MX 6UL) and phyBOARD-Pollux (i.MX 8M Plus) — spi-imx.c

phyBOARD-Wega (AM335x) — spi-omap2-mcspi.c

phyBOARD-Lyra (AM62x) — spi-omap2-mcspi.c

Linux kernel documentation:
---------------------------

`SPI controller and device API <https://docs.kernel.org/driver-api/spi.html>`_

`SPI userspace API <https://docs.kernel.org/spi/spidev.html>`_
