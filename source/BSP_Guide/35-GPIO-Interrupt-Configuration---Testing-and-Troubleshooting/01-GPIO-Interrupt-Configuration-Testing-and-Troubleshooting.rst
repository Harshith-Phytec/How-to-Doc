.. _gpio-interrupt-configuration-testing-and-troubleshooting:

=========================================================
GPIO Interrupt Configuration, Testing and Troubleshooting
=========================================================

.. START:section:0:0

.. END:section:0:0

Verify an interrupt-capable input, distinguish edge events from level interrupts and isolate faults between the electrical signal and Linux. Use a free test line or observe an existing button through its input driver.

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. An active-low button produces two transitions.

.. END:image:0:0:1

|

Choose the trigger from the signal
==================================

A switch changes level twice in a press-and-release cycle. A sensor may hold its alert line low until software clears a status register. Read the device specification before selecting a trigger.

.. START:table:0:0:5

.. csv-table:: Table 1. Physical trigger types without logical inversion
   :header: "Trigger", "When an interrupt is requested"
   :align: center
   :class: align-center

   "Rising edge", "The sampled level changes from low to high."
   "Falling edge", "The sampled level changes from high to low."
   "Both edges", "Either transition can generate an event. Mechanical bounce may add extra transitions."
   "Level low or high", "The request remains asserted while the specified level persists. A driver must clear the underlying cause."

.. END:table:0:0:5

Follow the interrupt path
=========================

The GPIO controller detects an event and signals its parent interrupt controller. The kernel maps the hardware source to a Linux IRQ. A bank may share one parent IRQ across many lines, so a parent count alone cannot identify the pin.

.. START:section:0:1

Observe an input on the target
==============================

.. END:section:0:1

Install the libgpiod tools in the image. Use the following commands to identify the tool version, controller and line owner. The examples assume a verified free input on gpiochip0 at offset 7. Substitute your own values.

.. START:code:0:1:1

.. code-block:: console

   $ gpiodetect
   $ gpioinfo
   $ gpiomon --version
   $ gpiomon --help

.. END:code:0:1:1

Monitor with libgpiod 2.x
-------------------------

Use a switch with a defined idle level and a compatible voltage. Start monitoring, then press and release the switch. The default monitor watches both edges. Press Ctrl+C if fewer than two events arrive.

.. START:code:0:1:4

.. code-block:: console

   $ gpiomon -c gpiochip0 -n 2 7

.. END:code:0:1:4

Alternative syntax for libgpiod 1.x
-----------------------------------

Run only the command for the installed major version. The older syntax takes the chip as a positional argument.

.. START:code:0:1:7

.. code-block:: console

   $ gpiomon -n 2 gpiochip0 7

.. END:code:0:1:7

Check interrupt counts
----------------------

From a second shell, compare the interrupt counters before and after the transition while the monitor is active. A driver may use a label that does not include the word GPIO.

.. START:code:0:1:10

.. code-block:: console

   $ grep -iE 'gpio|button|key' /proc/interrupts

.. END:code:0:1:10

Describe an interrupt in a peripheral node
------------------------------------------

For a peripheral with a two-cell GPIO interrupt binding, the following fragment requests a falling edge. Include dt-bindings/interrupt-controller/irq.h. Verify the provider’s #interrupt-cells and use the peripheral driver binding.

.. START:code:0:1:13

.. code-block:: bash

   interrupt-parent = <&gpio1>;
   interrupts = <7 IRQ_TYPE_EDGE_FALLING>;

.. END:code:0:1:13

.. START:note:0:1:14

.. note::

   A GPIO active-low flag describes logical polarity. The IRQ trigger is a separate setting. Do not attach this peripheral example to the line used by gpiomon.

.. END:note:0:1:14

.. START:section:0:2

Test an output and isolate faults
=================================

.. END:section:0:2

Use a separate, unloaded output confirmed free in the schematic and gpioinfo. Attach a logic probe with a common reference. Avoid boot pins, reset signals, power enables and lines driven by another device.

Hold a test level
-----------------

With libgpiod 2.x, run each command separately and measure while it is running. Press Ctrl+C between tests. For 1.x, use gpioset -m signal gpiochip0 8=1 and repeat with 8=0. The state after process exit is not guaranteed.

.. START:code:0:2:3

.. code-block:: console

   $ gpioset -c gpiochip0 8=1
   $ gpioset -c gpiochip0 8=0

.. END:code:0:2:3

.. START:table:0:2:4

.. csv-table:: Table 2. Interpreting GPIO observations
   :header: "Observation", "Likely cause and next action"
   :align: center
   :class: align-center

   "Device or resource busy", "Use gpioinfo to find the consumer. For a registered key, use evtest on the matching input event device."
   "No event", "Probe the input at the pad. Check interrupt capability, pinmux and pull resistance."
   "Several events per press", "Measure contact bounce. Configure debounce in the consumer or hardware and retest."
   "Continuous interrupts", "Check for an uncleared level source or a floating input. Stop the test and inspect the device status."
   "Output never changes", "Confirm the process still holds the line. Trace the pad, external buffer enable and connector routing."

.. END:table:0:2:4

References
----------

Kernel source references:
-------------------------

PHYTEC board examples for identifying the GPIO driver in a BSP source tree

phyBOARD-Segin (i.MX 6UL) and phyBOARD-Pollux (i.MX 8M Plus) — gpio-mxc.c

phyBOARD-Wega (AM335x) — gpio-omap.c

phyBOARD-Lyra (AM62x) — gpio-davinci.c

Linux kernel documentation:
---------------------------

`GPIO driver interface <https://docs.kernel.org/driver-api/gpio/driver.html>`_

`Pin control subsystem <https://docs.kernel.org/driver-api/pin-control.html>`_
