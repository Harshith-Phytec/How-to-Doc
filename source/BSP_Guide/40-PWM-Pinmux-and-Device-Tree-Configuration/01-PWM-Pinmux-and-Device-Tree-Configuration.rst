.. _pwm-pinmux-and-device-tree-configuration:

========================================
PWM Pinmux and Device Tree Configuration
========================================

.. START:section:0:0

.. END:section:0:0

Connect a PWM consumer to the right controller channel and route the output to a physical pad. A PWM-controlled LED illustrates how a pin group, channel number and period fit together.

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. A consumer selects the channel while pinctrl selects the pad.

.. END:image:0:0:1

|

Check the circuit and routing
=============================

Follow the LED driver input from the schematic back to the processor pad. Check for an inverter or an enable signal. A PWM output must feed an electrically compatible input. Use the board’s existing driver circuitry for loads.

.. START:table:0:0:5

.. csv-table:: Table 1. Objects to identify in the board source
   :header: "Object", "Selection rule"
   :align: center
   :class: align-center

   "Controller label", "Find the PWM block connected to the chosen pad using the SoC function table."
   "Pin group", "Select the PWM alternate function and the electrical settings required by the pad binding."
   "Channel index", "Use the local channel number as defined by the provider. A single-channel provider commonly uses zero."
   "Consumer", "Find the node that owns the function. Avoid adding another consumer on the same channel."

.. END:table:0:0:5

Check for shared pads
=====================

A group enabled by a display or audio overlay may claim the pad at boot. Inspect the complete overlay set before changing the base DTS. Do not disable an unrelated device until you understand the shared connection.

.. START:section:0:1

Describe a PWM-driven LED
=========================

.. END:section:0:1

The example assumes a provider named pwm1 with #pwm-cells = <3>, a pre-defined pwm1_pins group and an active-high input. Replace these labels with the board’s definitions. Enable the PWM LED consumer driver if this example matches the circuit.

.. START:code:0:1:1

.. code-block:: bash

   &pwm1 {
       pinctrl-names = "default";
       pinctrl-0 = <&pwm1_pins>;
       status = "okay";
   };
   
   / {
       pwm-leds {
           compatible = "pwm-leds";
   
           led-0 {
               label = "status";
               pwms = <&pwm1 0 1000000 0>;
               max-brightness = <255>;
           };
       };
   };

.. END:code:0:1:1

Decode the specifier
--------------------

The phandle identifies the controller. The next cells select channel 0, a period of 1,000,000 ns and normal polarity. The LED driver adjusts duty time as brightness changes. The last cell is a flag field, not the duty cycle.

Follow the provider binding when it uses a different cell count. For a provider that supports inverted polarity, use PWM_POLARITY_INVERTED from dt-bindings/pwm/pwm.h where the wiring requires it. Check for inversion elsewhere in the circuit.

Build and deploy on the host
----------------------------

Use the configured BSP build environment and the board’s selected DTS. For a kernel build with ARCH and the toolchain already set, run the following from the kernel source root. Use the BSP overlay build target if the change is in an overlay.

.. START:code:0:1:7

.. code-block:: console

   $ make dtbs

.. END:code:0:1:7

Keep a bootable copy of the previous device tree. Deploy the matching DTB or DTBO through the BSP boot configuration, confirm the selected filename and reboot. Restore the previous selection if the board fails to boot.

.. START:section:0:2

Confirm the consumer owns the channel
=====================================

.. END:section:0:2

Check for the LED class device and its provider after reboot. A channel assigned to a kernel consumer should be controlled through that consumer.

Inspect the running device tree
-------------------------------

On the target, use dtc if available. This snapshot includes applied boot-time changes. Source labels may appear as numeric phandles, so follow the matching phandle property when tracing a reference.

.. START:code:0:2:3

.. code-block:: console

   $ dtc -I fs -O dts -o /tmp/live.dts /sys/firmware/devicetree/base

.. END:code:0:2:3

.. START:code:0:2:4

.. code-block:: console

   $ grep -A 10 'pwm-leds' /tmp/live.dts
   $ ls /sys/class/leds/
   $ cat /sys/class/leds/status/max_brightness
   $ cat /sys/class/leds/status/brightness

.. END:code:0:2:4

Verify the pad assignment
-------------------------

If debugfs is available, compare the PWM owner with the selected pin group. Use the actual LED class name if the kernel assigned a different one.

.. START:code:0:2:7

.. code-block:: console

   $ cat /sys/kernel/debug/pwm
   $ cat /sys/kernel/debug/pinctrl/*/pinmux-pins

.. END:code:0:2:7

.. START:table:0:2:8

.. csv-table:: Table 2. Checks for PWM consumer integration
   :header: "Observation", "Next action"
   :align: center
   :class: align-center

   "Provider exists, LED missing", "Check CONFIG_LEDS_PWM, the consumer compatible string and probe errors."
   "Brightness changes, pad stays flat", "Check the pad function and alternate routing. Verify the driver enable signal."
   "Brightness reversed", "Check active level, polarity flags and any external inverter. Avoid compensating twice."

.. END:table:0:2:8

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
