.. _pwm-output-testing-and-troubleshooting:

======================================
PWM Output Testing and Troubleshooting
======================================

.. START:section:0:0

.. END:section:0:0

Generate a 1 kHz waveform at 25 percent duty on a free PWM output. Measure the period and active time, change the duty cycle and release the channel when finished.

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. One millisecond at 25% and 50% duty with normal polarity.

.. END:image:0:0:1

|

Select an isolated test channel
===============================

Use a dedicated test pad with a compatible oscilloscope probe. Confirm the channel is unused, routed to the connector and isolated from motors, regulators, backlights and other loads. Use a target shell with permission to write PWM attributes.

.. START:code:0:0:5

.. code-block:: console

   $ ls -l /sys/class/pwm/
   $ cat /sys/class/pwm/pwmchip*/npwm
   $ cat /sys/kernel/debug/pwm

.. END:code:0:0:5

.. START:table:0:0:6

.. csv-table:: Table 1. Convert the test values into sysfs units
   :header: "Calculation", "Worked example"
   :align: center
   :class: align-center

   "Period in ns", "1,000,000,000 divided by 1,000 Hz gives 1,000,000 ns."
   "Duty time in ns", "1,000,000 multiplied by 0.25 gives 250,000 ns."
   "Expected high time", "At normal polarity the output stays high for 250 µs."
   "Expected low time", "Subtract 250 µs from 1,000 µs to obtain 750 µs."

.. END:table:0:0:6

.. START:note:0:0:7

.. note::

   |  If debugfs is unavailable, check the device tree and board documentation for consumers. Stop if ownership or the connected load is uncertain.

.. END:note:0:0:7

.. START:section:0:1

Configure and measure the waveform
==================================

.. END:section:0:1

The following example assumes pwmchip0 and channel 0. Keep the same shell for the entire test. Use only an unexported, free channel. If export fails or the channel already exists, stop before writing any attributes.

.. START:code:0:1:1

.. code-block:: console

   $ cd /sys/class/pwm/pwmchip0
   $ cat npwm
   $ echo 0 > export
   $ cd pwm0
   $ cat enable period duty_cycle polarity

.. END:code:0:1:1

Set a valid period and duty
---------------------------

Confirm enable is 0. If the previous duty time exceeds the new period, reduce it to zero with the output disabled. Use normal polarity. If polarity is already normal and the driver cannot change it, skip that write. Stop on any error.

.. START:code:0:1:4

.. code-block:: console

   $ echo 1000000 > period
   $ echo 250000 > duty_cycle
   $ echo normal > polarity
   $ echo 1 > enable
   $ cat period duty_cycle polarity enable

.. END:code:0:1:4

Measure at the connector
------------------------

Connect the probe reference to the appropriate board ground. Trigger on a rising edge and start near 200 µs per division. Measure between consecutive rising edges for period and from rising to falling edge for high time. Record both readings.

Change only the duty cycle
--------------------------

Set 50 percent duty. Expect a 500 µs high interval with the same 1 ms period. If the driver rejects an update while running, disable the channel, change duty time and enable it again.

.. START:code:0:1:9

.. code-block:: console

   $ echo 500000 > duty_cycle

.. END:code:0:1:9

Release the test channel
------------------------

Disable and unexport only the channel exported for this test. If a step fails after enabling, return to the channel directory and perform this cleanup.

.. START:code:0:1:12

.. code-block:: console

   $ echo 0 > enable
   $ cd ..
   $ echo 0 > unexport

.. END:code:0:1:12

.. START:section:0:2

Interpret the measured signal
=============================

.. END:section:0:2

Calculate frequency as one divided by the period in seconds. Calculate duty percentage as 100 times active time divided by period. Use the low interval for inversed polarity.

Worked measurement example
--------------------------

A period of 1.002 ms and an active interval of 0.250 ms correspond to about 998 Hz and 24.95 percent duty. Compare with the tolerance of the receiving device. These values illustrate the calculation.

.. START:table:0:2:3

.. csv-table:: Table 2. PWM measurement faults
   :header: "Observation", "What to check"
   :align: center
   :class: align-center

   "Export reports busy", "Find the current owner. Do not unexport another consumer’s channel."
   "Write returns invalid argument", "Check units, duty versus period, polarity support, and timer limits."
   "Flat trace", "Check enable, pad mux and the probe point. At 0 or 100 percent duty a constant level is expected."
   "High time is 750 µs", "Check for inverted polarity or an external inverter before changing the requested duty."
   "Measured frequency drifts", "Check the clock source and prescaler, then verify the scope time base and trigger stability."

.. END:table:0:2:3

.. START:note:0:2:4

.. note::

   |  A disabled PWM may leave a controller-specific idle level. Verify the physical state before reconnecting a load.

.. END:note:0:2:4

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
