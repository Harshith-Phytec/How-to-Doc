.. START:section:0:0

.. END:section:0:0

How a GPIO line works
=====================

A GPIO line carries one digital signal. As an input, it samples a logic level. As an output, it can drive a level or release the line, depending on the electrical configuration. The board circuit determines what a high or low level means.

.. START:image:0:0:2

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. Input path for a push button connected to a GPIO pad.

.. END:image:0:0:2

|

.. START:table:0:0:4

.. csv-table:: Table 1. GPIO functions in a typical embedded system
   :header: "Signal", "Direction", "How the system uses it"
   :align: center
   :class: align-center

   "Push button", "Input", "A key driver reads the line to detect a press or release."
   "Status LED", "Output", "An LED driver changes the output state to indicate system activity."
   "Device reset", "Output", "A peripheral driver asserts reset, waits for the specified interval and releases it."
   "Sensor alert", "Input", "An interrupt-capable line can notify the processor when the sensor needs attention."

.. END:table:0:0:4

Before you begin
================

For the hardware examples, use the SoC reference manual and the board schematic. For the configuration steps, use a kernel build environment configured for your target. The final checks require a running Linux board.

.. START:note:0:0:7

.. note::

   A pad can support several functions. The pin multiplexer must route the pad to GPIO before the controller can use it as a general-purpose signal.

.. END:note:0:0:7

.. START:section:0:1

GPIO banks and registers
========================

.. END:section:0:1

A bank groups GPIO lines so the controller can handle several signals in one register. In a simple 32-line bank, bit 0 represents the first line and bit 31 represents the last. A controller may expose one bank or several banks to Linux.

.. START:table:0:1:1

.. csv-table:: Table 2. Registers commonly found in a GPIO controller
   :header: "Register function", "What it controls or reports"
   :align: center
   :class: align-center

   "Direction or output enable", "Selects whether the line drives the pad. The meaning of a set bit depends on the controller."
   "Input data", "Reports the sampled digital level when the input path is enabled."
   "Output data", "Stores the value requested for each output. It may differ from the sampled pad level."
   "Set and clear", "Where supported, changes selected output bits without rewriting unrelated bits."
   "Interrupt mask and status", "Controls interrupt delivery and identifies pending events."

.. END:table:0:1:1

Calculate a register address
----------------------------

The register offset is a byte displacement from the controller base address. The line offset identifies a signal within the chip. These two offsets serve different purposes.

.. START:image:0:1:4

.. figure:: _images/selection-15.png
   :width: 80%
   :align: center

   Figure 2. Illustrative address calculation for a memory-mapped controller.

.. END:image:0:1:4

|

Read one bit from a bank
------------------------

Suppose line 3 maps to bit 3 and the input register contains 0x28. Shift 1 left by three positions to get the mask 0x08. Applying a bitwise AND gives 0x28 & 0x08 = 0x08. The result is nonzero, so the sampled input is high. Bit 5 is also set but does not affect this test.

If a button connects the line to ground when pressed and a pull-up holds it high when released, that high reading means the button is released. An active-low consumer translates the low level into a logical press.

.. START:note:0:1:9

.. note::

   |  The addresses and values in this example are illustrative. Check the controller manual for register offsets and direction polarity. Use the Linux GPIO interface for access.

.. END:note:0:1:9

.. START:section:0:2

How Linux registers the controller
==================================

.. END:section:0:2

The Linux GPIO subsystem, called gpiolib, connects drivers that provide GPIO lines to drivers that use them. A controller driver translates common GPIO operations into the register accesses required by its hardware.

.. START:image:0:2:1

.. figure:: _images/selection-23.png
   :width: 80%
   :align: center

   Figure 3. An LED driver requests a line through the kernel GPIO interface.

.. END:image:0:2:1

|

From device discovery to registration
-------------------------------------

On a device-tree-based system, Linux uses an enabled controller node to create a device. The kernel matches a compatible string to a driver. During probe, the driver obtains its resources, such as register mappings, clocks and interrupts, as required by that controller.

The driver describes the lines and supported operations in a gpio_chip structure. It registers that structure with gpiolib, commonly through gpiochip_add_data() or devm_gpiochip_add_data(). A managed registration is released automatically when the driver detaches.

.. START:table:0:2:6

.. csv-table:: Table 3. How a GPIO provider describes its lines
   :header: "gpio_chip member", "Purpose"
   :align: center
   :class: align-center

   "label", "Helps identify the provider when several chips are present."
   "ngpio", "Specifies the number of lines. For 32 lines, local offsets run from 0 through 31. Some may be reserved."
   "direction_input", "Configures a line for input when supported."
   "direction_output", "Configures an output with a requested initial value."
   "get and set", "Read a line or update its value through controller-specific operations."

.. END:table:0:2:6

How a consumer uses the registered line
---------------------------------------

A kernel driver can request a GPIO descriptor with devm_gpiod_get(). The descriptor identifies the line and records properties such as active-low polarity. The consumer can then use logical values without knowing the controller register layout.

.. START:note:0:2:9

.. note::

   |  A registered controller can have lines already claimed by kernel drivers. Check ownership before requesting a line from userspace.

.. END:note:0:2:9

.. START:section:0:3

Configure GPIO support in the kernel
====================================

.. END:section:0:3

Identify the controller used by the target SoC. Check the controller node’s compatible strings against the driver match table. The driver Makefile links the selected source file to its Kconfig symbol.

.. START:table:0:3:1

.. csv-table:: Table 4. Examples of controller drivers in Linux
   :header: "Controller family", "File in drivers/gpio/", "Kernel configuration"
   :align: center
   :class: align-center

   "NXP i.MX GPIO", "gpio-mxc.c", "CONFIG_GPIO_MXC"
   "TI OMAP GPIO", "gpio-omap.c", "CONFIG_GPIO_OMAP"
   "TI DaVinci GPIO", "gpio-davinci.c", "CONFIG_GPIO_DAVINCI"

.. END:table:0:3:1

Check the existing build on the host
------------------------------------

Start in the kernel build directory containing the target’s .config. If the BSP uses a separate output directory, use that directory for the configuration checks. The second command shows the example drivers listed above.

.. START:code:0:3:4

.. code-block:: console

   $ grep -E '^(# )?CONFIG_(GPIOLIB|GPIO_CDEV)(=| )' .config
   $ grep -E '^(# )?CONFIG_GPIO_(MXC|OMAP|DAVINCI)(=| )' .config

.. END:code:0:3:4

.. START:table:0:3:5

.. csv-table:: Table 5. Settings to review in the resolved kernel configuration
   :header: "Setting", "When it is needed"
   :align: center
   :class: align-center

   "CONFIG_GPIOLIB", "Provides the common Linux GPIO framework. The architecture may select it automatically."
   "Controller driver", "Select the driver matching the hardware. Use built-in support for a controller needed before modules are available."
   "CONFIG_GPIO_CDEV", "Provides the /dev/gpiochipN interface used by libgpiod tools. Kernel consumers can operate without this interface."

.. END:table:0:3:5

Change a setting when required
------------------------------

For a configured in-tree kernel build, run the following command from the kernel source root with the target architecture and toolchain already set. For a managed BSP build, use its kernel configuration task with the same build settings.

.. START:code:0:3:8

.. code-block:: console

   $ make menuconfig

.. END:code:0:3:8

Press / to search for GPIOLIB, GPIO_CDEV or the controller symbol. Read the dependencies if an option is hidden. Select built-in support (y) or a module (m) where offered. Save, then check .config again.

.. START:note:0:3:10

.. note::

   |  Persist the change in the BSP defconfig or configuration fragment. Rebuild and deploy the kernel and matching modules, then reboot before verifying the change.

.. END:note:0:3:10

.. START:section:0:4

Verify the running system
=========================

.. END:section:0:4

Run these checks on the target. First identify the running kernel and look for registered GPIO controllers. These commands do not request a line or change its direction.

.. START:code:0:4:1

.. code-block:: console

   $ uname -r
   $ ls -l /sys/bus/gpio/devices/
   $ ls -l /dev/gpiochip*
   $ dmesg | grep -iE 'gpio|pinctrl'

.. END:code:0:4:1

Identify the chip and its lines
-------------------------------

Use the libgpiod command-line tools if the target image includes them. Match the controller label and device path to the hardware. The number in gpiochipN can vary between systems.

.. START:code:0:4:4

.. code-block:: console

   $ gpiodetect
   $ gpioinfo

.. END:code:0:4:4

For example, if gpiodetect reports a chip with 32 lines, its local offsets are 0 through 31. Find that chip in gpioinfo and check the line direction and consumer. A line claimed by an LED driver should remain under that driver’s control.

Check the running configuration
-------------------------------

If the kernel exposes /proc/config.gz and the target has zcat, compare the running settings with the build configuration. Otherwise, use the .config from the exact deployed build.

.. START:code:0:4:8

.. code-block:: console

   $ zcat /proc/config.gz | grep -E '^(# )?CONFIG_(GPIOLIB|GPIO_CDEV)(=| )'

.. END:code:0:4:8

.. START:table:0:4:9

.. csv-table:: Table 6. Troubleshooting GPIO registration and access
   :header: "Observation", "What to check next"
   :align: center
   :class: align-center

   "Controller missing", "Check the enabled device node, matching driver, module availability and probe errors for clocks or other resources."
   "Chip registered but no device file", "Check GPIO_CDEV and device node creation under /dev."
   "gpioinfo unavailable", "Include the libgpiod tools in the target image. A missing tool alone says nothing about the driver."
   "Permission denied", "Check device node permissions and the access policy for the current user."
   "Line busy", "Identify the consumer. Use its subsystem interface or select a verified free line for testing."

.. END:table:0:4:9

References
----------

Kernel source references
------------------------

The GPIO driver examples in Table 4 draw on kernel sources for these PHYTEC boards.

phyBOARD-Segin (i.MX 6UL) and phyBOARD-Pollux (i.MX 8M Plus) — gpio-mxc.c

phyBOARD-Wega (AM335x) — gpio-omap.c

phyBOARD-Lyra (AM62x) — gpio-davinci.c

Linux kernel documentation
--------------------------

`Linux GPIO Driver Interface <https://docs.kernel.org/driver-api/gpio/driver.html>`_

`Linux GPIO Consumer Interface <https://docs.kernel.org/driver-api/gpio/consumer.html>`_
