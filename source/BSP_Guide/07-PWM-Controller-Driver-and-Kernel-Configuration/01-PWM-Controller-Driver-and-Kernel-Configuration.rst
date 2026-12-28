.. _pwm-controller-driver-and-kernel-configuration:

===============================================
PWM Controller, Driver and Kernel Configuration
===============================================

.. START:section:0:0

.. END:section:0:0

Pulse-width modulation (PWM) changes the time a signal stays active in each cycle. Use this guide to translate frequency and duty cycle into timer counts, identify the controller driver and check how Linux exposes its channels.

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. Illustrative timer settings for a 1 kHz output.

.. END:image:0:0:1

|

Follow the hardware counter
===========================

In a simple edge-aligned timer, the counter starts each cycle at zero. A compare event changes the output level. The period event restarts the cycle. Other timers count up and down or use separate actions at each event. Read the counting mode before calculating register values.

.. START:table:0:0:5

.. csv-table:: Table 1. Terms used in the Linux PWM interface
   :header: "Quantity", "Interpretation"
   :align: center
   :class: align-center

   "Period", "Duration of a complete cycle. A period of 1,000,000 ns equals 1 ms."
   "Duty time", "Active time in the same units as the period. At 25 percent duty, the active time is 250,000 ns."
   "Polarity", "Normal polarity is active high. Inversed polarity is active low."
   "Enable state", "Controls whether the PWM is running. A disabled output level depends on the hardware."

.. END:table:0:0:5

Calculate the timer settings
============================

At one microsecond per tick, 250 active ticks out of 1,000 produce 25 percent duty. Some period registers hold the final count, such as 999 for a counter running from 0 through 999. Use the hardware-specific encoding when interpreting the driver.

.. START:section:0:1

Select a PWM provider
=====================

.. END:section:0:1

A PWM controller driver registers a pwm_chip with one or more channels. A consumer such as a backlight driver requests a channel and supplies a desired state. The provider chooses supported clock and register values.

.. START:table:0:1:1

.. csv-table:: Table 2. PWM configuration options
   :header: "Option", "When to select it"
   :align: center
   :class: align-center

   "CONFIG_PWM", "Enables the PWM framework."
   "CONFIG_PWM_IMX27", "Example provider for compatible i.MX PWM blocks."
   "CONFIG_PWM_TIEHRPWM", "Example provider for TI enhanced high-resolution PWM blocks."
   "CONFIG_PWM_TIECAP", "Used when a compatible TI eCAP block operates as a PWM output."

.. END:table:0:1:1

Check the resolved kernel configuration
---------------------------------------

On the host, open the configured kernel build directory. A defconfig can omit defaults, so use the generated .config for this check.

.. START:code:0:1:4

.. code-block:: console

   $ grep -E '^(# )?CONFIG_(PWM|PWM_IMX27|PWM_TIEHRPWM|PWM_TIECAP|SYSFS)(=| )' .config

.. END:code:0:1:4

A value of y builds support into the kernel. For m, include and load the matching module. An absent symbol may be hidden by a dependency or named differently in this kernel.

Change the configuration
------------------------

In a configured kernel source tree with the target architecture and toolchain set, open the menu below. For a managed BSP, use its kernel configuration task instead.

.. START:code:0:1:8

.. code-block:: console

   $ make menuconfig

.. END:code:0:1:8

Press / and search for PWM. Inspect its dependencies and enable the driver that matches the controller. Save the change in the BSP configuration fragment or defconfig. Rebuild and deploy the matching kernel and modules, then reboot.

.. START:section:0:2

Identify channels on the target
===============================

.. END:section:0:2

The sysfs interface requires sysfs support and a registered provider. Inspect chip names and the number of channels before selecting a test channel.

.. START:code:0:2:1

.. code-block:: console

   $ ls -l /sys/class/pwm/
   $ cat /sys/class/pwm/pwmchip*/npwm
   $ dmesg | grep -iE 'pwm|ehrpwm|ecap'

.. END:code:0:2:1

Map a chip to its hardware
--------------------------

For a discovered pwmchip0, resolve the device path. Compare its address with the controller node. If npwm is 2, the candidate channel indices are 0 and 1. Check ownership before using either.

.. START:code:0:2:4

.. code-block:: console

   $ readlink -f /sys/class/pwm/pwmchip0/device
   $ cat /sys/kernel/debug/pwm

.. END:code:0:2:4

.. START:table:0:2:5

.. csv-table:: Table 3. Interpreting the provider state
   :header: "Observation", "Next check"
   :align: center
   :class: align-center

   "No PWM chips", "Check the provider driver, enabled controller node, parent bus, clocks and probe errors."
   "Channel already requested", "Find the backlight, fan or other consumer in debugfs if available. Use that consumer’s interface."
   "Frequency slightly different", "Calculate whether an integer clock divisor can represent the requested period exactly."
   "Second channel rejected", "Check whether both channels share a timer period. Some hardware requires matching periods."

.. END:table:0:2:5

References
----------

Kernel source references:
-------------------------

PHYTEC board examples for identifying the PWM driver in a BSP source tree

phyBOARD-Segin (i.MX 6UL) and phyBOARD-Pollux (i.MX 8M Plus) — pwm-imx27.c

phyBOARD-Wega (AM335x) — pwm-tiehrpwm.c

phyBOARD-Lyra (AM62x) — pwm-tiehrpwm.c

Linux kernel documentation:
---------------------------

`PWM interface <https://docs.kernel.org/driver-api/pwm.html>`_

`Pin control subsystem <https://docs.kernel.org/driver-api/pin-control.html>`_
