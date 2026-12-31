.. _spi-pinmux-and-device-tree-configuration:

========================================
SPI Pinmux and Device Tree Configuration
========================================

.. START:section:0:0

.. END:section:0:0

Route an SPI bus to a peripheral, select its chip select and describe its timing limits. Work from the schematic and the peripheral data sheet before assigning any pins.

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. Two devices share signal lines but use separate selects.

.. END:image:0:0:1

|

Check the shared wires
======================

Map the controller clock and data pads to each device. Verify that an unselected peripheral releases MISO. Check level translators for the correct direction. A peripheral that drives MISO while deselected can corrupt every transfer on the shared bus.

.. START:table:0:0:5

.. csv-table:: Table 1. Signal routing for a four-wire controller
   :header: "Signal", "Board and pinctrl checks"
   :align: center
   :class: align-center

   "SCLK", "Route the controller clock output and confirm its idle polarity."
   "MOSI", "Connect controller output to peripheral input. Check naming from the peripheral perspective."
   "MISO", "Connect peripheral output to controller input. Enable the required input path or daisy selection."
   "Native CS", "Mux the pad to the controller’s select function. Confirm the controller supports that index."
   "GPIO CS", "Mux the pad as GPIO. Define the corresponding entry in cs-gpios on the controller."

.. END:table:0:0:5

.. START:note:0:0:6

.. note::

   |  Avoid assigning the same pad to both native CS and GPIO CS. Check other active pin groups and overlays for conflicts.

.. END:note:0:0:6

.. START:section:0:1

Add a peripheral to the controller
==================================

.. END:section:0:1

This example assumes a supported JEDEC SPI NOR device on GPIO-controlled CS0. Use it only for matching hardware. The controller, GPIO and pin group labels must exist in the board source. Include dt-bindings/gpio/gpio.h.

.. START:code:0:1:1

.. code-block:: bash

   &spi1 {
       pinctrl-names = "default";
       pinctrl-0 = <&spi1_pins>;
       cs-gpios = <&gpio2 4 GPIO_ACTIVE_LOW>;
       #address-cells = <1>;
       #size-cells = <0>;
       status = "okay";
   
       flash@0 {
           compatible = "jedec,spi-nor";
           reg = <0>;
           spi-max-frequency = <1000000>;
       };
   };

.. END:code:0:1:1

Understand the child address
----------------------------

The unit address @0 and reg = <0> select slot zero. The first cs-gpios entry maps that slot to GPIO offset 4 on gpio2. For native CS0, omit the GPIO mapping when the controller binding permits it and select the native CS pad.

Set the timing
--------------

The example limits the clock to 1 MHz and omits spi-cpol and spi-cpha for mode 0. Use the device’s documented mode and maximum clock. For mode 3, both properties must be present. The SPI NOR protocol driver also requires kernel support.

Build and deploy on the host
----------------------------

Use the configured BSP build environment and the board’s selected DTS. For a kernel build with ARCH and the toolchain already set, run the following from the kernel source root. Use the BSP overlay build target if the change is in an overlay.

.. START:code:0:1:8

.. code-block:: console

   $ make dtbs

.. END:code:0:1:8

Keep a bootable copy of the previous device tree. Deploy the matching DTB or DTBO through the BSP boot configuration, confirm the selected filename and reboot. Restore the previous selection if the board fails to boot.

.. START:section:0:2

Verify the bus and driver binding
=================================

.. END:section:0:2

Confirm the live controller, pin group and peripheral properties. A source label such as spi1 does not guarantee Linux bus number 1.

Inspect the running device tree
-------------------------------

On the target, use dtc if available. This snapshot includes applied boot-time changes. Source labels may appear as numeric phandles, so follow the matching phandle property when tracing a reference.

.. START:code:0:2:3

.. code-block:: console

   $ dtc -I fs -O dts -o /tmp/live.dts /sys/firmware/devicetree/base

.. END:code:0:2:3

.. START:code:0:2:4

.. code-block:: console

   $ grep -n -A 8 'jedec,spi-nor' /tmp/live.dts
   $ ls -l /sys/bus/spi/devices/

.. END:code:0:2:4

Inspect the matching device
---------------------------

For a device listed as spi0.0, check its identity and driver. Substitute the actual bus and select. A flash chip managed by SPI NOR normally appears through the MTD subsystem.

.. START:code:0:2:7

.. code-block:: console

   $ cat /sys/bus/spi/devices/spi0.0/modalias
   $ ls -l /sys/bus/spi/devices/spi0.0/driver
   $ cat /proc/mtd

.. END:code:0:2:7

.. START:table:0:2:8

.. csv-table:: Table 2. Resolving common integration problems
   :header: "Symptom", "Check"
   :align: center
   :class: align-center

   "Duplicate chip select", "Remove competing child nodes using the same reg value, including those added by overlays."
   "No response during probe", "Verify CS polarity, power, clock mode and MISO routing. Capture the identification command."
   "No spidev node", "Check the bound driver. A flash driver exposes its own interface. Leave active storage under its control."

.. END:table:0:2:8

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
