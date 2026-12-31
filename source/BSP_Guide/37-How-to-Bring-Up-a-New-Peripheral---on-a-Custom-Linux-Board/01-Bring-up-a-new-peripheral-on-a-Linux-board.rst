.. role:: adfmt-bx00635e

.. role:: adfmt-bx142e40

.. role:: adfmt-bxffffff

.. role:: adfmt-x142e40

.. role:: adfmt-x17354a

.. role:: adfmt-x445d70

.. _adfmt-bx142e40-bring-up-a-new-peripheral-on-a-linux-board:

============================================================
:adfmt-bx142e40:`Bring up a new peripheral on a Linux board`
============================================================

.. START:section:0:0

.. END:section:0:0

:adfmt-x142e40:`A practical BSP guide using the TI ADS1015, an analog-to-digital converter on an I²C bus. Follow a voltage from the circuit to a number you can read in Linux.`

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 1. The same three questions apply to other peripherals.`

.. END:image:0:0:1

|

What counts as working?
=======================

:adfmt-x142e40:`Imagine you have a new carrier board and a sensor that outputs a voltage. The schematic shows an ADS1015 between that signal and the processor. Your task is to get a trustworthy reading. Seeing a device name in Linux is only one step.`

.. START:table:0:0:5

.. csv-table::
   :header: ":adfmt-bxffffff:`Pages`", ":adfmt-bxffffff:`What you will do`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`2–6`", ":adfmt-x142e40:`Understand the signal, read the drawings and select a channel.`"
   ":adfmt-x142e40:`7–10`", ":adfmt-x142e40:`Find the driver, read its build rules and follow a conversion.`"
   ":adfmt-x142e40:`11–15`", ":adfmt-x142e40:`Identify the bus, write a Device Tree node and test it on four reference trees.`"
   ":adfmt-x142e40:`16–18`", ":adfmt-x142e40:`Build, integrate with Yocto and confirm the board booted your change.`"
   ":adfmt-x142e40:`19–24`", ":adfmt-x142e40:`Read and verify voltage, debug failures and reuse the method.`"

.. END:table:0:0:5

:adfmt-bx00635e:`Start without hardware`    :adfmt-x17354a:`Run sh try_offline.sh from this folder for the voltage exercise. Page 15 explains the Device Tree lab. Both work without powering a board.`

:adfmt-bx00635e:`Scope`    :adfmt-x17354a:`The four kernel snapshots are examples. The added ADC is a proposed lab circuit. No connector pin number, measured voltage or working physical installation is assumed.`

.. START:section:0:1

02 Turn a request into a test
=============================

.. END:section:0:1

:adfmt-x142e40:`A peripheral is a part the processor communicates with. A BSP, or board support package, tells Linux how the board is built and supplies the software needed to use it. Begin with a measurable requirement.`

Example requirement
-------------------

:adfmt-x142e40:`Read one low-voltage signal on AIN0 relative to ground. For this exercise the expected range is 0 to 1.5 V. Use a known 1.250 V test level before connecting a sensor. Record the meter reading and the Linux result at the same point.`

.. START:table:0:1:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Question`", ":adfmt-bxffffff:`Where to find the answer`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Which exact chip?`", ":adfmt-x142e40:`Check the parts list and package marking. ADS1015 and ADS1115 share a driver but use different resolutions.`"
   ":adfmt-x142e40:`Which bus?`", ":adfmt-x142e40:`Trace SDA and SCL on the carrier schematic, through the module connector, to the processor.`"
   ":adfmt-x142e40:`What supplies power?`", ":adfmt-x142e40:`Find the supply rail, its voltage, enable signal and the voltage used by the bus pull-ups.`"
   ":adfmt-x142e40:`How is it selected?`", ":adfmt-x142e40:`Read the ADDR connection. Check every other part on the same bus segment.`"
   ":adfmt-x142e40:`What is the signal?`", ":adfmt-x142e40:`Record the input pin, return path, normal range and worst possible voltage.`"
   ":adfmt-x142e40:`How will I prove it?`", ":adfmt-x142e40:`Choose known test points, a reference meter, a tolerance and a recovery plan before changing Linux.`"

.. END:table:0:1:3

What the four documents tell you
--------------------------------

:adfmt-x142e40:`The board schematic tells you what is connected. The ADC data sheet tells you what those connections mean. The processor manual explains pad functions and controller resources. The Linux binding describes the properties its software understands.`

:adfmt-bx00635e:`Write it down`    :adfmt-x17354a:`Use bringup.csv as a project record. Leave unconfirmed values marked unknown. A label such as I2C1 in a drawing does not yet establish a Linux bus number.`

.. START:section:0:2

03 Understand what the ADC measures
===================================

.. END:section:0:2

:adfmt-x142e40:`Voltage is a difference between two points. A voltmeter uses two probes. The ADC also compares two points. In single-ended mode the second point is ground. In differential mode it is another input pin.`

.. START:image:0:2:1

.. figure:: _images/selection-19.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 2. The same AIN0 reads 1.25 V against ground and 0.75 V against AIN1.`

.. END:image:0:2:1

|

:adfmt-x142e40:`The ADS1015 contains a multiplexer, or input selector. It chooses a pair of points for one converter. Four input pins do not give four simultaneous readings. Rapidly changing signals may move between conversions.`

What does 12-bit mean?
----------------------

:adfmt-x142e40:`Twelve binary digits can represent 4,096 codes. This converter uses signed codes from −2048 to +2047. Zero volts ideally produces zero. A positive single-ended measurement uses the positive side of the range.`

:adfmt-x142e40:`A count is one step in that number. With a ±2.048 V range each step is 1 mV. The reading 1250 therefore means 1250 mV, or 1.250 V. A smaller step lets you see smaller changes. Accuracy also depends on the chip, wiring, noise and reference measurement.`

:adfmt-bx00635e:`Keep the units`    :adfmt-x17354a:`The ADC can report voltage. To turn volts into temperature, pressure or another quantity, use the sensor’s transfer equation and any divider or amplifier ratio in the circuit.`

.. START:section:0:3

04 Read the circuit before wiring it
====================================

.. END:section:0:3

:adfmt-x142e40:`Follow net names across schematic pages. A net is one electrical connection even if the drawing breaks it into several labelled sections. Record both ends and the voltage domain of every signal.`

.. START:image:0:3:1

.. figure:: _images/selection-28.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 3. Functional wiring for the example. Confirm the physical pins on your hardware.`

.. END:image:0:3:1

|

:adfmt-x142e40:`The bare ADS1015 supports 2.0 to 5.5 V supply operation. A module may include its own regulator or pull-ups. For this lab assume a verified 3.3 V device and compatible 3.3 V bus. A 1.8 V processor bank needs separate compatibility checks.`

:adfmt-x142e40:`Check the supply bypass capacitor close to the chip against the TI layout guidance. It helps supply brief current changes. The optional ALERT/RDY output is unused in this direct-reading exercise.`

.. START:warning:0:3:5

.. warning::

   :adfmt-x17354a:`Power down before changing wiring. Keep each analog input between ground and VDD in normal operation. Check for voltage present when the ADC is off. Never feed an unknown sensor output or a 5 V pull-up into a 3.3 V-only input.`

.. END:warning:0:3:5

.. START:section:0:4

05 Find the I²C address
=======================

.. END:section:0:4

:adfmt-x142e40:`SCL carries timing and SDA carries data. A device pulls a line low or lets go. Pull-up resistors bring released lines high. Check the existing resistors and their rail before adding a module. Several parallel pull-ups can make the bus too difficult to pull low.`

.. START:table:0:4:1

.. csv-table::
   :header: ":adfmt-bxffffff:`ADDR connection`", ":adfmt-bxffffff:`7-bit address`", ":adfmt-bxffffff:`Decision`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`GND`", ":adfmt-x142e40:`0x48`", ":adfmt-x142e40:`Used throughout the example`"
   ":adfmt-x142e40:`VDD`", ":adfmt-x142e40:`0x49`", ":adfmt-x142e40:`Check for another client first`"
   ":adfmt-x142e40:`SDA`", ":adfmt-x142e40:`0x4a`", ":adfmt-x142e40:`Follow TI timing guidance for this strap`"
   ":adfmt-x142e40:`SCL`", ":adfmt-x142e40:`0x4b`", ":adfmt-x142e40:`Verify the actual module connection`"

.. END:table:0:4:1

:adfmt-x142e40:`A strap is a hardware connection that selects a setting. Changing reg in Linux does not change the strap. Devices on separate independent buses can share an address. Two devices responding together on one segment cause a conflict.`

.. START:image:0:4:3

.. figure:: _images/selection-37.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 4. The first transmitted write byte is 0x90. The Device Tree contains 0x48.`

.. END:image:0:4:3

|

:adfmt-x142e40:`A protocol analyser might display the combined byte. Shifting 0x48 left one bit makes 0x90. The low bit is 0 for write and 1 for read, so the read byte is 0x91. Linux expects the seven address bits without that direction bit.`

:adfmt-bx00635e:`Check`    :adfmt-x17354a:`An ACK is the receiver pulling SDA low during the acknowledge clock. It shows a response at that moment. It cannot identify the part by itself. Avoid blind scans on a bus shared with power or control devices.`

.. START:section:0:5

06 Select the input, range and rate
===================================

.. END:section:0:5

:adfmt-x142e40:`The Device Tree uses small numeric codes. Read the table in the matching ti,ads1015.yaml file. Three numbers in the example have very different jobs.`

.. START:table:0:5:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Channel reg`", ":adfmt-bxffffff:`Positive input`", ":adfmt-bxffffff:`Negative input`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`0 / 1`", ":adfmt-x142e40:`AIN0 / AIN0`", ":adfmt-x142e40:`AIN1 / AIN3 respectively`"
   ":adfmt-x142e40:`2 / 3`", ":adfmt-x142e40:`AIN1 / AIN2`", ":adfmt-x142e40:`AIN3 for both`"
   ":adfmt-x142e40:`4 / 5 / 6 / 7`", ":adfmt-x142e40:`AIN0 / AIN1 / AIN2 / AIN3`", ":adfmt-x142e40:`GND for all four`"

.. END:table:0:5:1

Choose the smallest range with enough headroom
----------------------------------------------

:adfmt-x142e40:`The programmable gain amplifier adjusts how much input voltage fills the converter range. For 0 to 1.5 V, ±1.024 V clips the top of the signal. ±2.048 V gives headroom. A ±4.096 V setting also covers it but doubles the step size.`

.. START:table:0:5:4

.. csv-table::
   :header: ":adfmt-bxffffff:`ti,gain`", ":adfmt-bxffffff:`Nominal range`", ":adfmt-bxffffff:`ADS1015 step`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`0 / 1`", ":adfmt-x142e40:`±6.144 V / ±4.096 V`", ":adfmt-x142e40:`3 / 2 mV per count`"
   ":adfmt-x142e40:`2 / 3`", ":adfmt-x142e40:`±2.048 V / ±1.024 V`", ":adfmt-x142e40:`1 / 0.5 mV per count`"
   ":adfmt-x142e40:`4 / 5`", ":adfmt-x142e40:`±0.512 V / ±0.256 V`", ":adfmt-x142e40:`0.25 / 0.125 mV per count`"

.. END:table:0:5:4

Choose the conversion rate
--------------------------

:adfmt-x142e40:`ti,datarate codes 0 through 6 select 128, 250, 490, 920, 1600, 2400 and 3300 samples per second respectively. Code 4 is 1600 conversions per second. One conversion then takes about 625 microseconds. Bus traffic, settling and application scheduling add time.`

.. START:warning:0:5:7

.. warning::

   :adfmt-x17354a:`A ±6.144 V setting does not make a 3.3 V powered input safe at 6 V. The range controls scale. Supply and input limits still apply.`

.. END:warning:0:5:7

:adfmt-bx00635e:`Version check`    :adfmt-x17354a:`The Pollux schema allows rate code 7 too. The other three supplied schemas stop at 6. This guide uses explicit values accepted by all four.`

.. START:section:0:6

07 Find the existing Linux driver
=================================

.. END:section:0:6

:adfmt-x142e40:`Start from the part number. Search the chip name, then the exact compatible string. The following commands run from the extracted DOC19 reference directory on your PC.`

.. START:code:0:6:1

.. code-block:: console

   $ cd Lyra
   $ grep -rin 'ads1015' drivers/iio/adc/Kconfig
   $ grep -n 'ADS1015' drivers/iio/adc/Makefile
   $ grep -rnF 'ti,ads1015' Documentation/devicetree/bindings
   $ grep -nF 'ti,ads1015' drivers/iio/adc/ti-ads1015.c

.. END:code:0:6:1

.. START:image:0:6:2

.. figure:: _images/selection-54.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 5. Read a voltage from the application down to the controller.`

.. END:image:0:6:2

|

.. START:table:0:6:4

.. csv-table::
   :header: ":adfmt-bxffffff:`Source under drivers/`", ":adfmt-bxffffff:`Responsibility`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`iio/industrialio-core.c`", ":adfmt-x142e40:`Industrial I/O (IIO) provides common measurement devices and attributes in Linux.`"
   ":adfmt-x142e40:`iio/adc/ti-ads1015.c`", ":adfmt-x142e40:`The client driver understands the ADC registers, inputs, scale, events and sample rates.`"
   ":adfmt-x142e40:`base/regmap/regmap-i2c.c`", ":adfmt-x142e40:`The register map helper connects register access to the I²C transport.`"
   ":adfmt-x142e40:`i2c/i2c-core-base.c`", ":adfmt-x142e40:`Manages adapters, clients and driver matching.`"
   ":adfmt-x142e40:`i2c/busses/i2c-omap.c or i2c-imx.c`", ":adfmt-x142e40:`Controls a processor-specific I²C hardware block.`"

.. END:table:0:6:4

:adfmt-bx00635e:`Decision`    :adfmt-x17354a:`All four trees already contain this ADC driver. Begin with board description and configuration. A new C driver is unnecessary for this measurement.`

.. START:section:0:7

08 Read Kconfig and the Makefile
================================

.. END:section:0:7

:adfmt-x142e40:`Kconfig decides which software can be selected. The Makefile tells the build which object file to compile. The final .config records what survived dependency checks.`

.. START:code:0:7:1

.. code-block:: bash

   # drivers/iio/adc/Kconfig, selected lines from Lyra
   config TI_ADS1015
       tristate "Texas Instruments ADS1015 ADC"
       depends on I2C
       select REGMAP_I2C
       select IIO_BUFFER
       select IIO_TRIGGERED_BUFFER
   
   # drivers/iio/adc/Makefile
   obj-$(CONFIG_TI_ADS1015) += ti-ads1015.o

.. END:code:0:7:1

:adfmt-x142e40:`A tristate has three choices. y builds the code into the kernel. m builds a loadable module, ti-ads1015.ko. A disabled option leaves it out. IIO must be enabled to reach the ADC menu. The driver selects several helper features itself.`

.. START:table:0:7:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Supplied build`", ":adfmt-bxffffff:`Controller / IIO`", ":adfmt-bxffffff:`TI_ADS1015`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Segin 5.10.76`", ":adfmt-x142e40:`i2c-imx source present`", ":adfmt-x142e40:`Unknown`"
   ":adfmt-x142e40:`Wega 5.15.82`", ":adfmt-x142e40:`i2c-omap source present`", ":adfmt-x142e40:`Unknown`"
   ":adfmt-x142e40:`Pollux 6.6.23`", ":adfmt-x142e40:`I2C_IMX=y, IIO=y`", ":adfmt-x142e40:`Disabled`"
   ":adfmt-x142e40:`Lyra 6.1.46`", ":adfmt-x142e40:`I2C_OMAP=y, IIO=y`", ":adfmt-x142e40:`Module`"

.. END:table:0:7:3

:adfmt-x142e40:`Pollux needs a kernel configuration change for the supplied build. On Lyra check whether the matching module was installed in the image. Both snapshots enable I2C and REGMAP_I2C. Segin and Wega have no supplied build configuration.`

:adfmt-bx00635e:`Common trap`    :adfmt-x17354a:`The DT compatible is ti,ads1015. The module is ti-ads1015. The IIO name is ads1015. These are three names for different interfaces. Use the right one in each place.`

.. START:section:0:8

09 Follow the probe path
========================

.. END:section:0:8

:adfmt-x142e40:`An adapter represents a bus the processor can operate. A client represents a part at an address. Probe is the driver setup function Linux calls after a match. A client can exist even when its driver fails to start.`

.. START:image:0:8:1

.. figure:: _images/selection-67.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 6. Two drivers must succeed before the application can read a voltage.`

.. END:image:0:8:1

|

Follow this sequence in the Lyra sources
----------------------------------------

.. START:table:0:8:4

.. csv-table::
   :header: ":adfmt-bxffffff:`Source location`", ":adfmt-bxffffff:`What to inspect`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`i2c/i2c-core-base.c · 1501`", ":adfmt-x142e40:`The adapter registration path calls of_i2c_register_devices().`"
   ":adfmt-x142e40:`i2c/i2c-core-of.c · 85–104`", ":adfmt-x142e40:`The Device Tree helper walks available children and creates clients.`"
   ":adfmt-x142e40:`i2c/i2c-core-base.c · 466`", ":adfmt-x142e40:`i2c_device_probe() prepares the client and calls the matched driver.`"
   ":adfmt-x142e40:`iio/adc/ti-ads1015.c · 1185, 1198`", ":adfmt-x142e40:`The match table maps ti,ads1015 to chip data. The .probe member points to ads1015_probe.`"
   ":adfmt-x142e40:`Same file · 977–1088`", ":adfmt-x142e40:`The driver sets up IIO, channel options, register access and a triggered buffer. It selects continuous conversion, sets up runtime power management and registers IIO.`"

.. END:table:0:8:4

:adfmt-bx00635e:`Debugging clue`    :adfmt-x17354a:`A missing adapter sends you back to controller resources. A client with no driver link sends you to matching, module availability and probe errors. A registered IIO device takes you to channel selection and measurement.`

.. START:section:0:9

10 Trace one voltage read into the chip
=======================================

.. END:section:0:9

:adfmt-x142e40:`Open Lyra/drivers/iio/adc/ti-ads1015.c. Begin at ads1015_read_raw() near line 536. IIO uses this callback for several requests. Reading the raw value and reading its scale take different branches.`

.. START:image:0:9:1

.. figure:: _images/selection-74.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 7. A raw read may need to change the converter settings first.`

.. END:image:0:9:1

|

:adfmt-x142e40:`At line 560 the driver calls ads1015_get_adc_result(). It reads the configuration near line 405, changes it if needed at line 426 and reads the conversion register at line 440. After a change, waiting helps avoid returning the previous channel’s result.`

Why are there four unused bits?
-------------------------------

.. START:image:0:9:5

.. figure:: _images/selection-78.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 8. Worked example for the register word 0x4E20. Linux already removes the padding.`

.. END:image:0:9:5

|

:adfmt-x142e40:`The raw branch shifts and sign-extends the result near line 566. Sign extension preserves a negative number when placing it in a larger integer. The scale branch at lines 577–582 supplies the range and bit count for IIO to format.`

:adfmt-bx00635e:`Do not shift twice`    :adfmt-x17354a:`The sysfs raw reading is already a count. Shifting 1250 right again would give 78 and a plausible-looking but incorrect voltage.`

.. START:section:0:10

11 Find the bus in the board source
===================================

.. END:section:0:10

:adfmt-x142e40:`A .dts describes a board. A .dtsi contributes shared definitions. A .dtb is their compiled binary. Start at the board file selected by the boot process. Use include-map.txt to follow the files it pulls in. A search result from an unrelated variant can mislead you.`

| :adfmt-x17354a:`# From the extracted reference directory`
| :adfmt-x17354a:`cd Lyra/arch/arm64/boot/dts/ti`
| :adfmt-x17354a:`grep -n '#include' k3-am625-phyboard-lyra-rdk.dts`
| :adfmt-x17354a:`grep -n 'main_i2c1:' k3-am62-main.dtsi`
| :adfmt-x17354a:`grep -n 'main_i2c1' k3-am625-phyboard-lyra-rdk.dts`

:adfmt-x142e40:`The SoC, or processor chip, defines main_i2c1 at line 426 of k3-am62-main.dtsi. The RDK board source reopens it at line 323. Compare the following selected properties.`

.. START:code:0:10:3

.. code-block:: bash

   /* Processor description, shortened */
   main_i2c1: i2c@20010000 {
       compatible = "ti,am64-i2c", "ti,omap4-i2c";
       #address-cells = <1>;
       #size-cells = <0>;
       status = "disabled";
   };
   /* Board description, shortened */
   &main_i2c1 {
       pinctrl-names = "default";
       pinctrl-0 = <&main_i2c1_pins_default>;
       clock-frequency = <100000>;
       status = "okay";
   };

.. END:code:0:10:3

:adfmt-x142e40:`A colon defines a label. An ampersand reopens the labelled node. The later status enables this controller. Other resources remain inherited. The clock-frequency value here requests a 100 kHz bus.`

:adfmt-bx00635e:`Where to edit`    :adfmt-x17354a:`Place carrier-specific changes in the carrier .dts or a carrier include used by your build. Preserve the processor file and the other devices already on this bus.`

.. START:section:0:11

12 Check pinmux, clocks and power
=================================

.. END:section:0:11

:adfmt-x142e40:`Pinmux selects the internal controller connected to a physical chip pad. Search for the label named by pinctrl-0. Lyra’s selected board file defines this group near line 193.`

.. START:code:0:11:1

.. code-block:: bash

   main_i2c1_pins_default: main-i2c1-pins-default {
       pinctrl-single,pins = <
           AM62X_IOPAD(0x1e8, PIN_INPUT_PULLUP, 0)
           AM62X_IOPAD(0x1ec, PIN_INPUT_PULLUP, 0)
       >;
   };

.. END:code:0:11:1

:adfmt-x142e40:`The comments identify B17 as SCL and A17 as SDA. These are chip ball names. The offsets select pad configuration registers. Mode 0 selects the I²C functions. Input sensing remains necessary when another device pulls a line low.`

.. START:table:0:11:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Resource`", ":adfmt-bxffffff:`Owner and evidence`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Bus pins`", ":adfmt-x142e40:`The controller requests the group. A new client on the same bus normally reuses it. Check external pull-ups separately.`"
   ":adfmt-x142e40:`Clock`", ":adfmt-x142e40:`The Lyra controller receives a functional clock named fck from k3_clks. Its input clock and the 100 kHz bus speed are different settings.`"
   ":adfmt-x142e40:`Power domain`", ":adfmt-x142e40:`k3_pds controls access to a chip block. The ADC’s external VDD rail must also be present.`"
   ":adfmt-x142e40:`Interrupt`", ":adfmt-x142e40:`The controller uses a processor interrupt for bus operations. The optional ADC ALERT/RDY is another wire.`"
   ":adfmt-x142e40:`Reset`", ":adfmt-x142e40:`Consult the controller binding and hardware. The ADS1015 has no dedicated reset input. This example adds no reset GPIO.`"

.. END:table:0:11:3

:adfmt-bx00635e:`Supply check`    :adfmt-x17354a:`These supplied ADC bindings do not define a vdd-supply property. Check the actual regulator circuit and how it is enabled. If a board needs a switchable ADC supply, establish supported power management before relying on reads.`

.. START:section:0:12

13 Write the ADC node from scratch
==================================

.. END:section:0:12

:adfmt-x142e40:`Read Documentation/devicetree/bindings/iio/adc/ti,ads1015.yaml in the matching source. Check required, the allowed values and the channel example. This complete board-level addition assumes an already enabled Lyra bus, ADDR at ground and AIN0 as the signal.`

.. START:code:0:12:1

.. code-block:: bash

   &main_i2c1 {
       adc@48 {
           compatible = "ti,ads1015";
           reg = <0x48>;
           #address-cells = <1>;
           #size-cells = <0>;
   
           channel@4 {
               reg = <4>;
               ti,gain = <2>;
               ti,datarate = <4>;
           };
       };
   };

.. END:code:0:12:1

.. START:table:0:12:2

.. csv-table::
   :header: ":adfmt-bxffffff:`Line`", ":adfmt-bxffffff:`Why it is here`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`adc@48`", ":adfmt-x142e40:`The node name includes the hexadecimal bus address. The reg value must agree with it.`"
   ":adfmt-x142e40:`compatible`", ":adfmt-x142e40:`An exact identifier used for matching. A spelling change can prevent binding.`"
   ":adfmt-x142e40:`reg = <0x48>`", ":adfmt-x142e40:`The bus address, not a chip register. The conversion register inside this ADC is 0x00.`"
   ":adfmt-x142e40:`#address-cells and #size-cells`", ":adfmt-x142e40:`One numeric cell identifies each child channel and no length follows. Both properties are required by these schemas.`"
   ":adfmt-x142e40:`channel@4`", ":adfmt-x142e40:`Its own reg selects input pair 4, AIN0 against ground. Gain code 2 and rate code 4 apply to this pair.`"

.. END:table:0:12:2

:adfmt-bx00635e:`Adding AIN1`    :adfmt-x17354a:`Add a sibling channel@5 with reg = <5>; and its own gain and rate. Do not create a second adc@48. Explicitly configure each pair you use. The driver can expose more files than the declared child list.`

.. START:section:0:13

14 Adapt the example to four boards
===================================

.. END:section:0:13

:adfmt-x142e40:`These are candidate controllers for a compilation exercise. Each was enabled in its own compiled reference. None had a direct child with reg = <0x48> in that baseline. This does not establish an unused connector or an electrically free address.`

.. START:table:0:13:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Board and file`", ":adfmt-bxffffff:`Lab parent`", ":adfmt-bxffffff:`Verified source detail`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Segin · imx6ul-phytec-segin-ff-rdk-nand.dts`", ":adfmt-x142e40:`&i2c1 100 kHz`", ":adfmt-x142e40:`Module pin group uses UART4_TX_DATA and UART4_RX_DATA in I²C mode. A touchscreen at 0x49 is disabled.`"
   ":adfmt-x142e40:`Wega · am335x-wega-rdk.dts`", ":adfmt-x142e40:`&i2c0 400 kHz`", ":adfmt-x142e40:`Module file uses AM33XX_PADCONF. A PMIC shares the bus. The temperature node at 0x4b is disabled.`"
   ":adfmt-x142e40:`Pollux · imx8mp-phyboard-pollux-rdk.dts`", ":adfmt-x142e40:`&i2c3 400 kHz`", ":adfmt-x142e40:`The RDK calls this csi1_i2c. Check camera routing and overlays. Preserve both normal and GPIO recovery pin groups.`"
   ":adfmt-x142e40:`Lyra · k3-am625-phyboard-lyra-rdk.dts`", ":adfmt-x142e40:`&main_i2c1 100 kHz`", ":adfmt-x142e40:`The bus already describes audio, GPIO, EEPROM, HDMI and Type-C clients. Keep their settings.`"

.. END:table:0:13:1

What changes when you move the circuit?
---------------------------------------

:adfmt-x142e40:`If address and analog wiring stay identical, keep the ADC block. Replace its parent only after tracing the chosen connector. If the ADDR connection changes, update both adc@… and reg. If the input changes, use the correct channel pair and Linux attribute.`

.. START:image:0:13:4

.. figure:: _images/selection-105.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 9. Hardware choices and the corresponding software edits.`

.. END:image:0:13:4

|

.. START:caution:0:13:6

.. caution::

   :adfmt-x17354a:`A disabled node may be enabled by an overlay. The PMIC controls power rails. Do not scan or force transactions on an unfamiliar shared bus.`

.. END:caution:0:13:6

.. START:section:0:14

15 Compile the change two ways on a PC
======================================

.. END:section:0:14

:adfmt-x142e40:`Use Linux with Bash, cpp and the device-tree-compiler tools dtc, fdtget and fdtoverlay. Keep your original source ZIP beside the extracted DOC19_ADS1015 guide folder. The lab creates a fresh result directory each time.`

.. START:code:0:14:1

.. code-block:: console

   unzip -q DOC19_ADS1015_References.zip -d refs19
   cd DOC19_ADS1015
   command -v cpp dtc fdtget fdtoverlay
   bash check_trees.sh ../refs19 | tee run.txt
   R=$(sed -n '1s/^Results in //p' run.txt)

.. END:code:0:14:1

.. START:image:0:14:2

.. figure:: _images/selection-111.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 10. Two ways to describe the same child. Both paths end with a binary check.`

.. END:image:0:14:2

|

:adfmt-x142e40:`The helper preprocesses includes, checks direct child addresses and builds all four lab examples. A .dtso is overlay source. The .dtbo is its compiled form. The -@ option keeps the symbols used to resolve parent labels. Open Lyra.dtso in the result directory to see the complete overlay.`

.. START:code:0:14:5

.. code-block:: bash

   D="$R/Lyra.merged.dtb"
   p=$(fdtget "$D" /__symbols__ main_i2c1)
   fdtget -t x "$D" "$p/adc@48" reg
   fdtget "$D" "$p/adc@48/channel@4" ti,gain

.. END:code:0:14:5

:adfmt-x142e40:`Expect 48 in hexadecimal and 2 in decimal. Check for four PASS lines and review the logs. The script also verifies compatible, channel reg and data rate. Both approaches passed on all four supplied trees.`

:adfmt-bx00635e:`Limit`    :adfmt-x17354a:`These binaries are for offline inspection. The helper does not apply board-specific boot policies or validate electrical design. Use the BSP build outputs for deployment.`

.. START:section:0:15

16 Configure and build the full kernel
======================================

.. END:section:0:15

:adfmt-x142e40:`Work inside the complete matching kernel with the board toolchain environment active. Start with your known working board configuration and the normal build directory. The reference archive is a set of excerpts and cannot build a kernel.`

| :adfmt-x17354a:`# Example for a configured out-of-tree ARM64 build`
| :adfmt-x17354a:`printf 'Absolute build directory? '; read -r B`
| :adfmt-x17354a:`test -f "$B/.config" && echo 'Configuration found'`
| :adfmt-x17354a:`# Continue only after confirming the correct build`
| :adfmt-x17354a:`make O="$B" ARCH=arm64 menuconfig`

:adfmt-x142e40:`Use ARCH=arm for Segin and Wega. The cross-compiler prefix must match the BSP. In menuconfig use / to search for TI_ADS1015. Under Device Drivers, follow Industrial I/O support to analog-to-digital converters. Check I²C and the platform controller first.`

.. START:code:0:15:3

.. code-block:: console

   grep -E 'CONFIG_(TI_ADS1015|IIO|I2C|I2C_OMAP|I2C_IMX)=' \
     "$B/.config"
   make O="$B" ARCH=arm64 -j4 Image modules dtbs
   find "$B" -name 'ti-ads1015.ko' -o -name '*lyra*.dtb'

.. END:code:0:15:3

:adfmt-x142e40:`For 32-bit ARM use the image target your BSP expects, often zImage. An integrated driver has no separate .ko. A modular build must install the matching modules into the target filesystem.`

Check the schema in a full build
--------------------------------

.. START:code:0:15:6

.. code-block:: console

   make O="$B" ARCH=arm64 dtbs_check \
     DT_SCHEMA_FILES=ti,ads1015.yaml

.. END:code:0:15:6

:adfmt-x142e40:`Run this with compatible schema tools and a board DTB that includes the change. Check support in the branch Makefile. A successfully compiled overlay alone is insufficient evidence of schema compliance.`

:adfmt-bx00635e:`Yocto users`    :adfmt-x17354a:`Use the next page to make a lasting change in a layer. Keep the SDK build and BitBake work directories separate.`

.. START:section:0:16

17 Keep the change in a Yocto layer
===================================

.. END:section:0:16

:adfmt-x142e40:`A recipe tells BitBake how to build a component. A .bbappend extends a recipe. A layer groups your changes so they can be rebuilt after a clean checkout. Start in the configured build shell for your MACHINE.`

.. START:code:0:16:1

.. code-block:: console

   bitbake-layers show-layers
   bitbake -e virtual/kernel | grep -E \
     '^(PN|PV|MACHINE|KERNEL_DEVICETREE|S|B|DEPLOY_DIR_IMAGE)='
   bitbake-layers show-appends

.. END:code:0:16:1

:adfmt-x142e40:`Read PN to identify the kernel provider. If the recipe is linux-phytec-ti_6.1.bb, a matching append can be linux-phytec-ti_%.bbappend. Substitute your real recipe. Under your own layer use recipes-kernel/linux/ and put the two input files in its files/ directory.`

.. START:code:0:16:3

.. code-block:: bash

   # Example .bbappend for a recipe supporting .cfg fragments
   FILESEXTRAPATHS:prepend := "${THISDIR}/files:"
   SRC_URI:append = " file://0001-add-ads1015.patch file://adc.cfg"
   # adc.cfg contents in its own file
   CONFIG_IIO=y
   CONFIG_TI_ADS1015=m

.. END:code:0:16:3

:adfmt-x142e40:`Create the patch from the reviewed board source change using git format-patch -1 --stdout after committing that change alone. Save it under the exact filename above. Restrict the append to your target machine if the recipe serves multiple boards. Older branches may use underscore overrides.`

:adfmt-x142e40:`The recipe must actually apply configuration fragments. If it uses a vendor defconfig workflow, follow that mechanism. Build virtual/kernel and inspect the final .config under B. A file in SRC_URI alone does not prove it was applied.`

:adfmt-bx00635e:`Package the driver`    :adfmt-x17354a:`For a modular build check oe-pkgdata-util list-pkgs | grep ti-ads1015 after packaging. Add the actual package to your image or package group. Rebuild your usual image. Check both the DTB and modules in the deployed result.`

.. START:section:0:17

18 Confirm which Device Tree booted
===================================

.. END:section:0:17

:adfmt-x142e40:`Keep a known working boot entry and an independent console. Inspect the BSP’s deploy directory and boot configuration. The bootloader may select a standalone DTB, an image containing a DTB, or a base plus overlays. Use one method for the ADC to avoid duplicate edits.`

.. START:image:0:17:1

.. figure:: _images/selection-137.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 11. Check each boundary when an edit seems to have no effect.`

.. END:image:0:17:1

|

.. START:code:0:17:3

.. code-block:: bash

   # Target board
   uname -r
   T=/sys/firmware/devicetree/base
   tr -d '\000' < "$T/model"; echo
   find "$T" -name 'adc@48'
   # Example only for the selected Lyra tree
   A="$T/bus@f0000/i2c@20010000/adc@48"
   tr '\000' '\n' < "$A/compatible"
   od -An -tx1 "$A/reg"
   od -An -tx1 "$A/channel@4/ti,gain"

.. END:code:0:17:3

:adfmt-x142e40:`Use the path returned on your board. Expect ti,ads1015, then bytes 00 00 00 48 and 00 00 00 02. Device Tree numeric cells are stored most-significant byte first. The commands show individual bytes so the CPU’s native byte order does not confuse the result.`

If the node is missing
----------------------

:adfmt-x142e40:`Read back the deployed binary with fdtget. If it lacks the node, check the recipe, patch and selected target. If it contains the node but the live tree differs, inspect boot selection and overlays. Changing the client driver cannot fix a missing board description.`

:adfmt-bx00635e:`Recovery`    :adfmt-x17354a:`If boot fails, return to the saved image and matching modules. Keep the serial log and compare one change at a time.`

.. START:section:0:18

19 Match the Linux bus to the ADC
=================================

.. END:section:0:18

:adfmt-x142e40:`The kernel presents hardware objects in sysfs, a view of the running system under /sys. Compare the adapter’s Device Tree path with the controller you confirmed on page 18. Bus numbers can change with aliases and bus switches.`

.. START:code:0:18:1

.. code-block:: bash

   # Target board. List adapters without probing any address.
   i2cdetect -l
   for b in /sys/bus/i2c/devices/i2c-*; do
       [ -d "$b" ] || continue
       echo "$b $(cat "$b/name")"
       readlink -f "$b/of_node"
   done

.. END:code:0:18:1

:adfmt-x142e40:`If i2cdetect is missing, the loop still works. On a multiplexed bus, follow the downstream adapter and its parent. Suppose the matching bus is 2. Linux then names the client at 0x48 as 2-0048.`

| :adfmt-x17354a:`N=2    # replace with the verified Linux adapter number`
| :adfmt-x17354a:`D=/sys/bus/i2c/devices/$N-0048`
| :adfmt-x17354a:`ls -ld "$D"`
| :adfmt-x17354a:`cat "$D/name" "$D/modalias"`
| :adfmt-x17354a:`readlink -f "$D/of_node"`
| :adfmt-x17354a:`readlink "$D/driver"`
| :adfmt-x17354a:`dmesg | grep -Ei 'ads1015|0048|i2c|defer'`

.. START:image:0:18:4

.. figure:: _images/selection-149.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 12. Linux can assign these numbers independently.`

.. END:image:0:18:4

|

:adfmt-x142e40:`If the driver was built as a module, check modinfo ti-ads1015 and, if needed, run modprobe ti-ads1015 as root. Check the driver link again. Built-in drivers need no modprobe.`

:adfmt-bx00635e:`Avoid interference`    :adfmt-x17354a:`Do not force register access to a client owned by a driver. A bus-wide probe may disturb other clients. Start with the adapter list, live tree, driver links and logs.`

.. START:section:0:19

20 Read AIN0 and calculate volts
================================

.. END:section:0:19

:adfmt-x142e40:`Find the IIO folder by name and parent path. Multiple converters can have the same name. Check that the resolved path contains the expected I²C client and that the physical chip is the ADS1015.`

.. START:code:0:19:1

.. code-block:: bash

   for i in /sys/bus/iio/devices/iio:device*; do
       [ -r "$i/name" ] || continue
       echo "$i $(cat "$i/name")"
       readlink -f "$i"
   done
   # Replace the number using the output above
   I=/sys/bus/iio/devices/iio:device0
   cat "$I/in_voltage0_raw"
   cat "$I/in_voltage0_scale"
   cat "$I/in_voltage0_sampling_frequency"
   sh read_adc.sh "$I"

.. END:code:0:19:1

:adfmt-x142e40:`Run the last command from the folder containing the helper on the board. Readings taken at different times can differ. The helper checks the name, checks for an enabled buffer and compares scale before and after one raw read. Keep other programs from changing settings during the test.`

.. START:image:0:19:3

.. figure:: _images/selection-157.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 13. Example input values. Read the current scale instead of hard-coding it.`

.. END:image:0:19:3

|

:adfmt-x142e40:`The Device Tree number 4 specifies the internal input selector. The driver maps this single-ended pair to voltage channel 0. The raw attribute therefore ends in voltage0_raw. A pair such as AIN0 minus AIN1 instead uses a differential attribute.`

:adfmt-bx00635e:`Units`    :adfmt-x17354a:`For this driver, volts = raw × scale ÷ 1000. A voltage scale of 0.500000 means half a millivolt per count. For a different device, check the IIO ABI for offsets and units before reusing the equation.`

.. START:section:0:20

21 Check a reading against a meter
==================================

.. END:section:0:20

Run the offline exercise first
------------------------------

:adfmt-x17354a:`sh try_offline.sh`

:adfmt-x142e40:`The exercise creates temporary sample files and runs the same arithmetic as the board helper. These are simulated readings. Compare the first two rows before looking at the formula.`

.. START:table:0:20:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Raw`", ":adfmt-bxffffff:`mV/count`", ":adfmt-bxffffff:`Volts`", ":adfmt-bxffffff:`What to notice`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`1250`", ":adfmt-x142e40:`1.000`", ":adfmt-x142e40:`1.250`", ":adfmt-x142e40:`The example setting on page 13.`"
   ":adfmt-x142e40:`625`", ":adfmt-x142e40:`2.000`", ":adfmt-x142e40:`1.250`", ":adfmt-x142e40:`Half the count, twice the step, same input.`"
   ":adfmt-x142e40:`2047`", ":adfmt-x142e40:`1.000`", ":adfmt-x142e40:`2.047`", ":adfmt-x142e40:`Largest positive code. Check for clipping.`"
   ":adfmt-x142e40:`−1`", ":adfmt-x142e40:`1.000`", ":adfmt-x142e40:`−0.001`", ":adfmt-x142e40:`A small negative code can occur near zero.`"

.. END:table:0:20:3

Now use a controlled signal
---------------------------

:adfmt-x142e40:`With the source disconnected and power off, prepare a known ground reference for AIN0. Never short an active output to ground. Check the ground reading first. Then use verified, in-range test levels such as 0.500 V and 1.250 V. Measure at AIN0 against ADC ground.`

:adfmt-x142e40:`Take ten readings at each stable level. Record the minimum, maximum and average. Compute error in millivolts as 1000 × (average ADC volts − meter volts). For an average of 1.247 V and a meter reading of 1.250 V, the signed error is −3 mV.`

:adfmt-x142e40:`Establish the allowed error from the required measurement accuracy, the data sheet, meter uncertainty and circuit tolerances. Resolution alone cannot define a pass limit. Check that increasing the test level increases the reading without flattening.`

:adfmt-bx00635e:`Clipping`    :adfmt-x17354a:`If the reading stays at 2047, reduce the test voltage first. Check input range, scale and wiring. Never raise the voltage to see whether the reading can go higher.`

.. START:section:0:21

22 Diagnose the first step that failed
======================================

.. END:section:0:21

.. START:table:0:21:0

.. csv-table::
   :header: ":adfmt-bxffffff:`Observed symptom`", ":adfmt-bxffffff:`Check first`", ":adfmt-bxffffff:`What to do next`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`No matching adapter`", ":adfmt-x142e40:`Controller and pin group`", ":adfmt-x142e40:`Check live status, clock and domain providers, controller config and probe messages.`"
   ":adfmt-x142e40:`Adapter exists, no client`", ":adfmt-x142e40:`Actual child and parent`", ":adfmt-x142e40:`Check the live node, address, duplicate clients, disabled ancestors and bus switches.`"
   ":adfmt-x142e40:`Client but no driver`", ":adfmt-x142e40:`Compatible and build`", ":adfmt-x142e40:`Verify module package, driver link and first probe error. Check the deployed kernel release.`"
   ":adfmt-x142e40:`Probe reports −121 or −6`", ":adfmt-x142e40:`Transfer failed or no address response`", ":adfmt-x142e40:`Check power, ground, ADDR wiring, voltage levels and bus route. Error mapping varies by adapter.`"
   ":adfmt-x142e40:`Probe reports −517`", ":adfmt-x142e40:`Deferred probe`", ":adfmt-x142e40:`A dependency may be late. Check /sys/kernel/debug/devices_deferred when available, then inspect provider logs.`"
   ":adfmt-x142e40:`Raw read says busy`", ":adfmt-x142e40:`Buffer or event owner`", ":adfmt-x142e40:`Identify the application using the converter. Coordinate with it before changing the capture mode.`"
   ":adfmt-x142e40:`Wrong but stable voltage`", ":adfmt-x142e40:`Pair, gain and units`", ":adfmt-x142e40:`Read the active scale. Compare against the meter at the ADC pin and check any resistor divider.`"
   ":adfmt-x142e40:`Unstable voltage`", ":adfmt-x142e40:`Floating input or poor reference`", ":adfmt-x142e40:`Test a known stable source. Check shared ground, wiring, supply and settling.`"

.. END:table:0:21:0

Worked diagnosis
----------------

:adfmt-x142e40:`Suppose Pollux has a live adc@48 and a client directory, but no driver link. The supplied build disables TI_ADS1015. Check the running .config first. If it agrees, enable the driver, deploy the matching kernel or module and repeat the link check. Only then investigate the voltage.`

:adfmt-bx00635e:`Keep evidence`    :adfmt-x17354a:`Save the first error and one change per trial. Several later errors can all result from the same failed supply or missing provider.`

.. START:section:0:22

23 Go deeper into events and sampling
=====================================

.. END:section:0:22

:adfmt-x142e40:`A direct read requests one value. A buffer stores samples for an application to collect later. An event reports a condition such as crossing a voltage threshold. These are three different jobs.`

.. START:image:0:22:1

.. figure:: _images/selection-178.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 14. Choose the interface for the question you are asking.`

.. END:image:0:22:1

|

When is an interrupt needed?
----------------------------

:adfmt-x142e40:`An interrupt is a signal asking the processor for attention. The bus controller has its own interrupt. For a simple ADC read the converter does not need a separate interrupt wire. A comparator event design may use the ADC’s ALERT/RDY pin.`

:adfmt-x142e40:`In Lyra’s driver, lines 1030 onward set up a triggered buffer. When a client IRQ exists and the chip has a comparator, the driver checks the trigger type and requests a threaded handler near line 1067. The shown branch accepts level-low or level-high. Check the exact binding before describing this in a board file.`

:adfmt-bx00635e:`Binding boundary`    :adfmt-x17354a:`The supplied Lyra ADC schema disallows extra properties and does not list interrupts. A C code path alone is insufficient justification for adding an unsupported property. The worked node deliberately covers direct reads only.`

Why a fast loop may still be slow
---------------------------------

:adfmt-x142e40:`The converter rate describes its internal timing. Reading sysfs also involves I²C communication, kernel scheduling and file access. The Lyra driver can change conversion mode during runtime suspend and resume. The first sample after idle can take longer.`

:adfmt-x142e40:`For a recording project, inspect scan_elements, available triggers and buffer controls. Confirm channel order, signedness, alignment and timestamps before interpreting binary samples. Measure the achieved sample interval on the target.`

.. START:section:0:23

24 Reuse the method on the next board
=====================================

.. END:section:0:23

:adfmt-x142e40:`For another I²C part, replace the chip-specific facts. For SPI, replace the address with the chip select and check mode and maximum clock. In both cases, prove the controller works before debugging the client.`

.. START:table:0:23:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Checkpoint`", ":adfmt-bxffffff:`Evidence to keep`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Hardware`", ":adfmt-x142e40:`Part number, schematic revision, bus route, power, address or chip select and safe input range.`"
   ":adfmt-x142e40:`Software`", ":adfmt-x142e40:`Kernel release, driver match, final configuration, source patch and selected DTB or overlay.`"
   ":adfmt-x142e40:`Runtime`", ":adfmt-x142e40:`Live node, adapter path, client and driver links, exposed interface and first relevant log message.`"
   ":adfmt-x142e40:`Function`", ":adfmt-x142e40:`Known stimulus, measured response, tolerance, repeatability after reboot and rollback procedure.`"

.. END:table:0:23:1

What was checked for this edition
---------------------------------

:adfmt-x142e40:`All 349 source checksums matched. Segin contributed 87 files, Wega 83, Pollux 91 and Lyra 88. The direct and overlay checks passed on all four. Base and modified compiler warning counts matched at 2, 19, 6 and 0 respectively. No overlay compilation warnings were reported.`

:adfmt-x142e40:`The standalone test did not require the missing Pollux scripts/Makefile.lib. Segin and Wega build settings remain unknown. No full kernel build, schema validation, Yocto image build, board boot or physical voltage measurement was performed.`

Reference material
------------------

:adfmt-x142e40:`Start with include-map.txt and source-index.txt in your reference ZIP. Driver line numbers refer to that snapshot. Consult the board revision’s schematic and the processor manual for actual routing.`

`https://www.ti.com/lit/ds/symlink/ads1015.pdf <https://www.ti.com/lit/ds/symlink/ads1015.pdf>`__

`https://docs.kernel.org/i2c/i2c-sysfs.html <https://docs.kernel.org/i2c/i2c-sysfs.html>`__

`https://docs.kernel.org/driver-api/iio/core.html <https://docs.kernel.org/driver-api/iio/core.html>`__

`https://docs.yoctoproject.org/kernel-dev/common.html <https://docs.yoctoproject.org/kernel-dev/common.html>`__
