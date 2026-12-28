.. _gpio-pinmux-and-device-tree-configuration:

=========================================
GPIO Pinmux and Device Tree Configuration
=========================================

.. START:section:0:0

.. END:section:0:0

Configure a push button that connects a GPIO input to ground when pressed. Trace the physical signal, select its pad function and describe its active level to Linux. The same approach works for other GPIO consumers.

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. Mapping a button to its Linux consumer.

.. END:image:0:0:1

|

Trace the connection before editing
===================================

Start at the connector in the carrier schematic. Follow the net through the module connector to the SoC pad. Record any inverter, level translator or jumper. Use the pad’s alternate-function table to find the GPIO controller and line offset.

.. START:table:0:0:5

.. csv-table:: Table 1. Information needed for one GPIO input
   :header: "Item", "How to determine the value"
   :align: center
   :class: align-center

   "Pad function", "Select the GPIO alternate function for the routed pad. Check for conflicts with enabled peripherals."
   "Pad control", "Check input enable, pull direction and voltage domain. Use the SoC binding to encode the settings."
   "Controller reference", "Use the GPIO controller label defined in the SoC include file. Its Linux device number can change."
   "Active level", "A pull-up with a switch to ground normally gives a low level when pressed. Account for external inversion."

.. END:table:0:0:5

.. START:note:0:0:6

.. note::

   |  Connector pin 7, GPIO offset 7 and pin controller ID 7 are independent identifiers. Match them through the schematic and pin function table.

.. END:note:0:0:6

.. START:section:0:1

Describe the button in the device tree
======================================

.. END:section:0:1

In this illustrative board DTS fragment, gpio1 and button_pins are existing labels. Replace them and the line offset with your verified mapping. Define the pin group in the SoC pin controller using the local binding and pad macros.

.. START:code:0:1:1

.. code-block:: bash

   #include <dt-bindings/gpio/gpio.h>
   #include <dt-bindings/input/input.h>
   
   / {
       keys {
           compatible = "gpio-keys";
           pinctrl-names = "default";
           pinctrl-0 = <&button_pins>;
   
           button-enter {
               label = "Enter";
               linux,code = <KEY_ENTER>;
               gpios = <&gpio1 7 GPIO_ACTIVE_LOW>;
               debounce-interval = <10>;
           };
       };
   };

.. END:code:0:1:1

Interpret the GPIO specifier
----------------------------

The ampersand references the provider. For this two-cell binding, 7 selects the local line and GPIO_ACTIVE_LOW maps a low electrical level to a logical press. GPIO_ACTIVE_HIGH would map a high level to a press. Debounce is expressed in milliseconds.

Choose one owner
----------------

A GPIO hog is a child of a GPIO controller with gpio-hog, gpios and one direction property such as output-low. The controller claims it at registration. Use a hog for a fixed board function only. Remove any competing hog before assigning a line to gpio-keys.

Build and deploy on the host
----------------------------

Use the configured BSP build environment and the board’s selected DTS. For a kernel build with ARCH and the toolchain already set, run the following from the kernel source root. Use the BSP overlay build target if the change is in an overlay.

.. START:code:0:1:8

.. code-block:: console

   $ make dtbs

.. END:code:0:1:8

Keep a bootable copy of the previous device tree. Deploy the matching DTB or DTBO through the BSP boot configuration, confirm the selected filename and reboot. Restore the previous selection if the board fails to boot.

.. START:section:0:2

Confirm the active configuration
================================

.. END:section:0:2

Check that the kernel includes the GPIO controller driver, pin controller and CONFIG_KEYBOARD_GPIO. The selected GPIO must support interrupts for this gpio-keys example.

Inspect the running device tree
-------------------------------

On the target, use dtc if available. This snapshot includes applied boot-time changes. Source labels may appear as numeric phandles, so follow the matching phandle property when tracing a reference.

.. START:code:0:2:3

.. code-block:: console

   $ dtc -I fs -O dts -o /tmp/live.dts /sys/firmware/devicetree/base

.. END:code:0:2:3

.. START:code:0:2:4

.. code-block:: console

   $ grep -n -A 14 'gpio-keys' /tmp/live.dts
   $ gpioinfo
   $ cat /proc/bus/input/devices

.. END:code:0:2:4

Check pin ownership
-------------------

If debugfs is mounted and pinctrl debugging is available, inspect the active function and owner. Search by the pad name or numeric pin ID used by the controller.

.. START:code:0:2:7

.. code-block:: console

   $ cat /sys/kernel/debug/pinctrl/*/pinmux-pins

.. END:code:0:2:7

.. START:table:0:2:8

.. csv-table:: Table 2. Diagnosing a button that does not respond
   :header: "Observation", "Next check"
   :align: center
   :class: align-center

   "No keys node", "Check the bootloader DTB and overlay selection."
   "Pin already requested", "Find the owner in pinmux-pins and gpioinfo. Check for a hog or a second peripheral using the same pad."
   "Press appears as release", "Compare the idle level with the schematic. Correct the active flag after accounting for any inverter."
   "Driver owns the line", "Verify the input event through the input subsystem. Do not request the line again with a GPIO tool."

.. END:table:0:2:8

References
----------

Kernel source references:

PHYTEC board examples for identifying the GPIO driver in a BSP source tree

phyBOARD-Segin (i.MX 6UL) and phyBOARD-Pollux (i.MX 8M Plus) — gpio-mxc.c

phyBOARD-Wega (AM335x) — gpio-omap.c

phyBOARD-Lyra (AM62x) — gpio-davinci.c

Linux kernel documentation:
---------------------------

`GPIO driver interface <https://docs.kernel.org/driver-api/gpio/driver.html>`_

`Pin control subsystem <https://docs.kernel.org/driver-api/pin-control.html>`_
