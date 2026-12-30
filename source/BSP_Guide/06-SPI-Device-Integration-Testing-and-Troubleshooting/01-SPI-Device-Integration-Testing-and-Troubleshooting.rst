.. _spi-device-integration-testing-and-troubleshooting:

===================================================
SPI Device Integration, Testing and Troubleshooting
===================================================

.. START:section:0:0

.. END:section:0:0

Test an SPI connection in two stages. First verify the controller’s transmit and receive paths on an isolated loopback. Then use a documented read command to check the real peripheral.

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. Mode 0 example with active-low chip select and eight clock cycles.

.. END:image:0:0:1

|

Choose the correct interface
============================

Check the peripheral driver before accessing the bus. A sensor may expose IIO channels and a flash device may expose MTD. Use the owning subsystem for these devices. The loopback procedure requires a dedicated test endpoint already bound to spidev.

.. START:code:0:0:5

.. code-block:: console

   $ ls -l /sys/bus/spi/devices/
   $ ls -l /dev/spidev*
   $ spidev_test -h

.. END:code:0:0:5

.. START:table:0:0:6

.. csv-table:: Table 1. Clock mode and sampling edge
   :header: "Mode", "Clock interpretation"
   :align: center
   :class: align-center

   "0", "CPOL 0 and CPHA 0. Idle low, sample on rising edge."
   "1", "CPOL 0 and CPHA 1. Idle low, sample on falling edge."
   "2", "CPOL 1 and CPHA 0. Idle high, sample on falling edge."
   "3", "CPOL 1 and CPHA 1. Idle high, sample on rising edge."

.. END:table:0:0:6

.. START:note:0:0:7

.. note::

   |  Use the actual device compatible string and supported driver. Do not replace the driver for a boot device or assume a generic spidev compatible is accepted.

.. END:note:0:0:7

.. START:section:0:1

Run an external loopback test
=============================

.. END:section:0:1

Power down before changing wiring. Disconnect peripheral outputs from the test bus. Confirm MOSI and MISO voltage compatibility, then join them with a jumper. Leave clock and CS separate. Boot the target and identify the dedicated test node.

Send a known pattern
--------------------

Use the kernel spidev_test utility with payload support. Substitute the correct node. Start at 100 kHz with 8-bit words. The default clock mode is 0. An external jumper does not require the internal loopback flag.

.. START:code:0:1:3

.. code-block:: console

   $ spidev_test -D /dev/spidev0.0 -s 100000 -b 8 -p 'Az09' -v

.. END:code:0:1:3

Compare transmitted and received bytes
--------------------------------------

The ASCII sequence Az09 corresponds to hexadecimal 41 7A 30 39. Expect the first four received bytes to match. A matching result confirms the tested data path at this speed. The jumper bypasses the peripheral and cannot prove its CS timing.

.. START:image:0:1:6

.. figure:: _images/selection-17.png
   :width: 80%
   :align: center

   Figure 2. Expected data for the four-byte loopback.

.. END:image:0:1:6

|

Capture the transaction
-----------------------

Connect a compatible logic analyzer to ground, CS, clock and both data lines. Trigger on CS assertion and sample well above the clock rate. At 100 kHz, 32 uninterrupted pulses occupy 320 microseconds. Check the first bit and clock idle state before trusting a decoder.

.. START:note:0:1:10

.. note::

   |  Power down, remove the jumper and restore the peripheral wiring before continuing. Never leave MOSI shorted to a driven MISO output.

.. END:note:0:1:10

.. START:section:0:2

Check the actual peripheral
===========================

.. END:section:0:2

Select a read-only identification register documented by the device manufacturer. Check the read flag, address width, dummy clocks and byte order. Use the protocol driver or a supported test program that keeps CS asserted for the required transaction.

Example of command and response timing
--------------------------------------

If a device requires one command byte followed by two response bytes, the controller must generate 24 clocks. Discard the byte received during the command only if the data sheet marks it invalid. Separate write and read calls can release CS between phases.

.. START:code:0:2:3

.. code-block:: console

   $ dmesg | grep -iE 'spi|timeout|overrun'

.. END:code:0:2:3

.. START:table:0:2:4

.. csv-table:: Table 2. Interpreting a logic analyzer capture
   :header: "Observation", "What to verify"
   :align: center
   :class: align-center

   "No SCLK", "Confirm the application opened the selected bus and initiated a transfer. Check the pin function."
   "MISO stays high", "Verify CS and device power. A floating input with a pull-up can produce FF bytes."
   "One-bit shift", "Check CPHA, idle polarity and when the first bit becomes valid."
   "Works only at low speed", "Inspect signal integrity, wiring length and setup time. Compare measured clock against the device limit."
   "Loopback passes, ID fails", "Check device reset, read command framing and dummy cycles. Compare the ID with the documented value."

.. END:table:0:2:4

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
