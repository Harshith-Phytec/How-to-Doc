.. role:: adfmt-bx00635e

.. role:: adfmt-bx142e40

.. role:: adfmt-bxffffff

.. role:: adfmt-x142e40

.. role:: adfmt-x17354a

.. role:: adfmt-x445d70

.. _adfmt-bx142e40-usb-device-tree-phy-and-pinmux:

=================================================
:adfmt-bx142e40:`USB Device Tree, PHY and Pinmux`
=================================================

.. START:section:0:0

.. END:section:0:0

:adfmt-x142e40:`A Linux board support package (BSP) guide for bringing up a USB port. Start with the connector on the board and finish by checking what the running kernel received.`

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 1. Three questions to answer before you change a line of code.`

.. END:image:0:0:1

|

A first problem to solve
========================

:adfmt-x142e40:`A new carrier board has a USB socket for a keyboard. The keyboard lights up, but Linux shows no new device. The light tells you that some power reached the keyboard. It tells you very little about the two data wires or the software controlling them.`

:adfmt-x142e40:`We will follow that problem through four real designs. Use the examples to learn where each value comes from. Your own schematic decides which example fits.`

.. START:table:0:0:6

.. csv-table::
   :header: ":adfmt-bxffffff:`Pages`", ":adfmt-bxffffff:`Learning route`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`2–5`", ":adfmt-x142e40:`Read a schematic and separate data, power and role.`"
   ":adfmt-x142e40:`6–10`", ":adfmt-x142e40:`Find the right files, learn the syntax and trace properties.`"
   ":adfmt-x142e40:`11–17`", ":adfmt-x142e40:`Follow Segin, Wega, Pollux and Lyra into the drivers.`"
   ":adfmt-x142e40:`18–21`", ":adfmt-x142e40:`Write a board change and check it safely on your PC.`"
   ":adfmt-x142e40:`22–24`", ":adfmt-x142e40:`Check a running board, diagnose faults and review results.`"

.. END:table:0:0:6

:adfmt-bx00635e:`Scope`    :adfmt-x17354a:`The examples use four supplied kernel snapshots. The compiled results describe the selected reference designs. No physical connector was tested.`

.. START:section:0:1

02 Read a USB socket on a schematic
===================================

.. END:section:0:1

:adfmt-x142e40:`A schematic is a drawing of electrical connections. A net name identifies a wire even when the drawing continues on another page. Start at the socket, usually labelled J or X followed by a number. Follow each net to its other end.`

.. START:image:0:1:1

.. figure:: _images/selection-11.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 2. A USB 2.0 connection, simplified. The power switch is on the board.`

.. END:image:0:1:1

|

.. START:table:0:1:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Marking`", ":adfmt-bxffffff:`How to read it`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`VBUS`", ":adfmt-x142e40:`The USB power line. A conventional USB host port supplies nominal 5 V. A sense input only detects voltage.`"
   ":adfmt-x142e40:`D+ and D−`", ":adfmt-x142e40:`Two wires carry one data signal together. Look for names such as USB0_DP and USB0_DM. Keep both on the same port.`"
   ":adfmt-x142e40:`GND`", ":adfmt-x142e40:`The shared electrical reference and power return.`"
   ":adfmt-x142e40:`SS TX / RX`", ":adfmt-x142e40:`Extra transmit and receive pairs for SuperSpeed. Trace any lane switch and connector orientation logic separately.`"

.. END:table:0:1:3

What to record
--------------

:adfmt-x142e40:`Write down the board revision, connector name, controller number and every part between them. A hub adds ports. A switch can route signals to a different connector. A module connector can rename the same net.`

.. START:warning:0:1:6

.. warning::

   :adfmt-x17354a:`This drawing explains function. It is not a connector pinout or a wiring plan. Use the matching hardware drawing for pin numbers and voltage limits.`

.. END:warning:0:1:6

.. START:section:0:2

03 Separate the controller from the PHY
=======================================

.. END:section:0:2

:adfmt-x142e40:`The controller understands USB transfers. The physical layer, shortened to PHY and pronounced “fie”, turns digital information into electrical signals and reads the signals coming back. A PHY can be inside the processor even when it has a separate Linux driver.`

.. START:image:0:2:1

.. figure:: _images/selection-19.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 3. The data path and the resources that make it usable.`

.. END:image:0:2:1

|

Why do I see three USB nodes for one socket?
--------------------------------------------

:adfmt-x142e40:`A node is one named block in the Device Tree. Some chips put a common controller design inside a chip-specific wrapper. The wrapper handles local details such as clocks. The controller inside it runs USB. A third node can describe the PHY.`

.. START:table:0:2:5

.. csv-table::
   :header: ":adfmt-bxffffff:`Pollux example`", ":adfmt-bxffffff:`Job`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`usb3_0`", ":adfmt-x142e40:`NXP wrapper around the first controller. It has its own registers and power domain.`"
   ":adfmt-x142e40:`usb_dwc3_0`", ":adfmt-x142e40:`Synopsys DesignWare USB 3 controller, often called DWC3. This is where the board requests host mode.`"
   ":adfmt-x142e40:`usb3_phy0`", ":adfmt-x142e40:`The physical interface. On this board the PHY also requests the VBUS power supply.`"

.. END:table:0:2:5

:adfmt-bx00635e:`Remember`    :adfmt-x17354a:`A USB 3 controller name does not establish the speed at the connector. Check the PHY, routing, speed limit, cable and connected device.`

.. START:section:0:3

04 Decide the data role and power role
======================================

.. END:section:0:3

:adfmt-x142e40:`A host starts communication and discovers devices. A peripheral responds to the host. When a PC sees your board as a serial port, the PC is the host and your board is a peripheral. Linux calls the peripheral software a gadget.`

.. START:table:0:3:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Need`", ":adfmt-bxffffff:`Data role to investigate`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Keyboard on board`", ":adfmt-x142e40:`The board is the host. Look for dr_mode = ""host"" and a suitable power path.`"
   ":adfmt-x142e40:`Board seen by PC`", ":adfmt-x142e40:`The board is a peripheral. Look for dr_mode = ""peripheral"", a device controller and a configured gadget.`"
   ":adfmt-x142e40:`Either direction`", ":adfmt-x142e40:`Look for dual-role hardware, role detection and driver support. The common setting is dr_mode = ""otg"".`"

.. END:table:0:3:1

What decides the role?
----------------------

.. START:image:0:3:3

.. figure:: _images/selection-29.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 4. Different connectors can use different decision mechanisms.`

.. END:image:0:3:3

|

:adfmt-x142e40:`OTG means On-The-Go. On a traditional OTG design, the ID contact helps select the initial role. Type-C uses configuration channel (CC) pins and may use a separate port controller. Read its policy before choosing a role.`

:adfmt-x142e40:`Power uses different words. A source provides power. A sink receives it. With suitable Type-C hardware and negotiation, a data host can be a power sink. Lyra shows why both settings need to be read.`

.. START:warning:0:3:7

.. warning::

   :adfmt-x17354a:`Changing a string cannot add missing hardware. Never join two forced power outputs to try a different data role.`

.. END:warning:0:3:7

.. START:section:0:4

05 Follow VBUS through the power switch
=======================================

.. END:section:0:4

:adfmt-x142e40:`A processor pin usually controls a switch that handles the load current. The control pin carries a logic signal. The switch carries power to the socket. Look for EN, /EN or EN_N on the part and check the truth table in its data sheet.`

.. START:image:0:4:1

.. figure:: _images/selection-36.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 5. A controlled supply and a fault return. Sense and enable do different jobs.`

.. END:image:0:4:1

|

.. START:table:0:4:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Schematic clue`", ":adfmt-bxffffff:`Question for the BSP developer`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`EN or /EN`", ":adfmt-x142e40:`Does a GPIO, a dedicated USB output or external logic enable power? Which voltage means on?`"
   ":adfmt-x142e40:`OC or FAULT`", ":adfmt-x142e40:`Where does an excessive-current indication go? Is the signal active low or active high?`"
   ":adfmt-x142e40:`VBUS sense`", ":adfmt-x142e40:`Does the chip see VBUS directly through a rated input or through a divider circuit?`"
   ":adfmt-x142e40:`Always connected`", ":adfmt-x142e40:`Is the rail shared? Which other devices depend on it? Does Linux actually control it?`"

.. END:table:0:4:3

:adfmt-x142e40:`Active low means the function is asserted at a low level. For a low-active enable, driving low turns the switch on. A fault line may have its own, independent polarity.`

.. START:warning:0:4:5

.. warning::

   :adfmt-x17354a:`Never connect 5 V to an ordinary GPIO. Never bypass current protection for a test. Ask the hardware designer to confirm any uncertain circuit.`

.. END:warning:0:4:5

.. START:section:0:5

06 Find the board file that actually boots
==========================================

.. END:section:0:5

:adfmt-x142e40:`The Device Tree describes hardware to Linux. A .dts file is source text for a board. A .dtsi file supplies reusable pieces. A .dtb file is the compiled binary that firmware can pass to Linux. An overlay can change that tree before or after boot.`

Start in the extracted reference folder
---------------------------------------

.. START:code:0:5:2

.. code-block:: console

   find . -name '*wega*.dts' -o -name '*lyra*rdk.dts'
   grep 'am335x-wega-rdk.dts ' include-map.txt
   grep -n 'usb1' Wega/arch/arm/boot/dts/am335x-wega.dtsi

.. END:code:0:5:2

:adfmt-x142e40:`The first command finds board candidates. The second shows which files the Wega source includes. The third finds a board change to USB1. In a full kernel, check the DTS Makefile for the corresponding DTB target.`

.. START:table:0:5:4

.. csv-table::
   :header: ":adfmt-bxffffff:`Board`", ":adfmt-bxffffff:`Selected file under arch/…/boot/dts/`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Segin, ARM`", ":adfmt-x142e40:`imx6ul-phytec-segin-ff-rdk-nand.dts`"
   ":adfmt-x142e40:`Wega, ARM`", ":adfmt-x142e40:`am335x-wega-rdk.dts`"
   ":adfmt-x142e40:`Pollux, ARM64`", ":adfmt-x142e40:`freescale/imx8mp-phyboard-pollux-rdk.dts`"
   ":adfmt-x142e40:`Lyra, ARM64`", ":adfmt-x142e40:`ti/k3-am625-phyboard-lyra-rdk.dts`"

.. END:table:0:5:4

Match the hardware before editing
---------------------------------

.. START:code:0:5:6

.. code-block:: console

   $ tr -d '\000' < /proc/device-tree/model; echo
   $ tr '\000' '\n' < /proc/device-tree/compatible

.. END:code:0:5:6

:adfmt-x142e40:`Run those two commands on the board. Compare the model and compatible strings with the source. Check the bootloader configuration, selected image and overlays too. Several files may share the same model string.`

.. START:note:0:5:8

.. note::

   :adfmt-x17354a:`The Segin exercises select the NAND version. The eMMC and RS485 files are separate build choices. The Lyra exercises use AM625 RDK, not the older revision file.`

.. END:note:0:5:8

.. START:section:0:6

07 Read Device Tree punctuation
===============================

.. END:section:0:6

:adfmt-x142e40:`Open imx6ul.dtsi in the Segin tree. Here is a shortened view of one existing node. The other resources remain in the original file.`

.. START:code:0:6:1

.. code-block:: bash

   usbotg1: usb@2184000 {
       compatible = "fsl,imx6ul-usb", "fsl,imx27-usb";
       reg = <0x02184000 0x200>;
       fsl,usbphy = <&usbphy1>;
       status = "disabled";
   };

.. END:code:0:6:1

.. START:table:0:6:2

.. csv-table::
   :header: ":adfmt-bxffffff:`Text`", ":adfmt-bxffffff:`Read it in plain English`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`usbotg1:`", ":adfmt-x142e40:`A source label. Another file can find this exact block by writing &usbotg1.`"
   ":adfmt-x142e40:`usb@2184000`", ":adfmt-x142e40:`Node name and unit address on its parent bus. This is unrelated to the connector number printed on a board.`"
   ":adfmt-x142e40:`compatible`", ":adfmt-x142e40:`An ordered list of hardware identifiers. Linux compares these strings with driver match tables.`"
   ":adfmt-x142e40:`reg`", ":adfmt-x142e40:`Here the first cell is the register base and the second is the size in bytes. The parent defines the cell counts.`"
   ":adfmt-x142e40:`<…>`", ":adfmt-x142e40:`A list of numeric cells. A label reference inside this list becomes a numeric link called a phandle.`"
   ":adfmt-x142e40:`""disabled""`", ":adfmt-x142e40:`This block starts unavailable. The selected board can change the property.`"
   ":adfmt-x142e40:`};`", ":adfmt-x142e40:`Close the node and finish its declaration. Properties also need a semicolon.`"

.. END:table:0:6:2

A change to the same node
-------------------------

.. START:code:0:6:4

.. code-block:: bash

   &usbotg1 {
       status = "okay";
   };

.. END:code:0:6:4

:adfmt-x142e40:`This reopens the existing node and replaces one property. The address, driver identifiers and PHY link stay in place. A new node with a similar name would not do this.`

.. START:section:0:7

08 Find the rule for a property
===============================

.. END:section:0:7

:adfmt-x142e40:`A binding describes what a node may contain. It can be a text file or a YAML schema, a structured set of rules. Search using the compatible string from the chip file. Work in the matching kernel version.`

.. START:code:0:7:1

.. code-block:: console

   cd Lyra
   B=Documentation/devicetree/bindings
   grep -rlF 'ti,am62-usb' "$B/usb"
   grep -n -A5 'ti,vbus-divider' "$B/usb/ti,am62-usb.yaml"
   grep -rnF 'ti,vbus-divider' drivers/usb

.. END:code:0:7:1

.. START:image:0:7:2

.. figure:: _images/selection-61.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 6. Use three pieces of evidence to decide where a property belongs.`

.. END:image:0:7:2

|

Read a binding in this order
----------------------------

:adfmt-x142e40:`First match compatible. Then read properties, required, examples and any conditions. Follow references such as $ref and allOf to shared rules. Check whether the rule applies to the parent wrapper or its USB child.`

:adfmt-x142e40:`For Lyra, the binding associates the flag with a circuit that divides VBUS to one third. The flag describes an existing circuit. Software cannot create that circuit. The wrapper driver reads the flag at line 223.`

:adfmt-bx00635e:`Syntax`    :adfmt-x17354a:`A boolean is true when present. Use ti,vbus-divider; only when appropriate. Writing ti,vbus-divider = <0>; still leaves the property present and can be read as true.`

:adfmt-bx00635e:`Source limit`    :adfmt-x17354a:`The ZIP contains selected bindings. A missing search result calls for a search of the complete matching kernel tree, including older .txt files.`

.. START:section:0:8

09 Learn which pins need pinmux
===============================

.. END:section:0:8

:adfmt-x142e40:`A pad is a physical connection on the chip. A multiplexer selects which internal function reaches that pad. Pin control settings can also select electrical options such as an internal pull resistor. A pull establishes a weak default level on a signal.`

.. START:image:0:8:1

.. figure:: _images/selection-70.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 7. Two ways to control a power switch. Identify the actual routed pad first.`

.. END:image:0:8:1

|

Find the group and its owner
----------------------------

.. START:code:0:8:4

.. code-block:: bash

   pinctrl-names = "default";
   pinctrl-0 = <&main_usb1_pins_default>;

.. END:code:0:8:4

:adfmt-x142e40:`The first string names state number zero. The second property links that state to a group. Search for the group label followed by a colon to find the pin definitions. The owner is the node that requests this state.`

.. START:table:0:8:6

.. csv-table::
   :header: ":adfmt-bxffffff:`Signal`", ":adfmt-bxffffff:`Where to look`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`D+ and D−`", ":adfmt-x142e40:`Often dedicated PHY pins. Check the processor pin table before trying to create any GPIO group.`"
   ":adfmt-x142e40:`ID, power or OC`", ":adfmt-x142e40:`May share a configurable pad. Search the pin header and verify the ball name against the schematic.`"
   ":adfmt-x142e40:`Type-C interrupt`", ":adfmt-x142e40:`May belong to an I²C port controller. Check preprocessing and the interrupt controller as well as the pin group.`"

.. END:table:0:8:6

:adfmt-bx00635e:`Check`    :adfmt-x17354a:`Search other enabled groups for the same physical pad. An unused group definition alone does not prove that another driver has requested the pad.`

.. START:section:0:9

10 Trace clocks, resets and PHY links
=====================================

.. END:section:0:9

:adfmt-x142e40:`A clock supplies timing. A reset holds logic in a known starting state. A power domain can turn a whole group of circuits on or off. A driver may need all of these before it can talk to the controller.`

.. START:code:0:9:1

.. code-block:: bash

   /* Lyra, k3-am62-main.dtsi, inside usbss0 */
   clocks = <&k3_clks 161 3>;
   clock-names = "ref";
   ti,syscon-phy-pll-refclk = <&wkup_conf 0x4008>;
   power-domains = <&k3_pds 178 TI_SCI_PD_EXCLUSIVE>;

.. END:code:0:9:1

:adfmt-x142e40:`The first reference names a clock provider. Its following cells select a device and clock according to that provider. The numbers are identifiers, not a frequency in MHz. The wrapper also refers to a system configuration register used for PHY timing.`

.. START:table:0:9:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Resource`", ":adfmt-bxffffff:`How to verify it`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`clocks`", ":adfmt-x142e40:`Match each entry to clock-names by position. Find the name the driver requests, then follow the provider.`"
   ":adfmt-x142e40:`resets`", ":adfmt-x142e40:`Where specified, match reset-names to resets and inspect the reset controller binding. Some resets are internal to the driver or handled by firmware.`"
   ":adfmt-x142e40:`phys`", ":adfmt-x142e40:`Read the provider’s #phy-cells to know how many numbers follow its phandle. Match each entry to phy-names if present.`"
   ":adfmt-x142e40:`power-domains`", ":adfmt-x142e40:`Check that the domain provider is available and the platform grants the requested access.`"

.. END:table:0:9:3

What if there is no separate PHY link?
--------------------------------------

:adfmt-x142e40:`Lyra’s USB wrapper handles platform PHY settings. Segin uses the older fsl,usbphy property. Pollux uses named generic PHY links. Adding all three forms to one node is a mistake.`

:adfmt-bx00635e:`Rule`    :adfmt-x17354a:`Preserve the processor description for unchanged hardware. Add a reset or clock override only when the binding and the board design require it.`

.. START:section:0:10

11 Segin • Why does a disabled port work?
=========================================

.. END:section:0:10

:adfmt-x142e40:`Start in Segin/arch/arm/boot/dts. Search for usbotg1: to find the declaration and &usbotg1 to find the changes. The same port appears at three levels.`

.. START:image:0:10:1

.. figure:: _images/selection-87.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 8. Follow the include order for the selected i.MX6UL NAND board.`

.. END:image:0:10:1

|

.. START:code:0:10:3

.. code-block:: bash

   /* imx6ul-phytec-segin.dtsi, lines 227–233 */
   &usbotg1 {
       pinctrl-names = "default";
       pinctrl-0 = <&pinctrl_usb_otg1_id>;
       dr_mode = "otg";
       disable-over-current;
       status = "disabled";
   };

.. END:code:0:10:3

:adfmt-x142e40:`The board include describes how the port would work. The selected imx6ul-phytec-segin-ff-rdk-nand.dts enables the two ports at lines 90 and 94. It does not replace their mode properties.`

.. START:code:0:10:5

.. code-block:: bash

   &usbotg1 { status = "okay"; };
   &usbotg2 { status = "okay"; };

.. END:code:0:10:5

How to verify the result
------------------------

:adfmt-x142e40:`The compiled first controller is usb@2184000 with otg. The second is usb@2184200 with host. Both show okay. The first inherits fsl,usbphy = <&usbphy1> and a separate fsl,usbmisc link with index zero.`

.. START:warning:0:10:8

.. warning::

   :adfmt-x17354a:`disable-over-current affects controller fault handling. Its presence here does not establish how your board protects the USB supply. Check the switch, wiring and hardware protection before choosing a setting.`

.. END:warning:0:10:8

.. START:section:0:11

12 Segin • Decode the ID pin
============================

.. END:section:0:11

:adfmt-x142e40:`The label pinctrl_usb_otg1_id leads to the group at line 333 in imx6ul-phytec-segin.dtsi. Read the full name on both sides of the double underscore.`

.. START:code:0:11:1

.. code-block:: bash

   pinctrl_usb_otg1_id: usbotg1idgrp {
       fsl,pins = <
           MX6UL_PAD_GPIO1_IO00__ANATOP_OTG1_ID 0x17059
       >;
   };

.. END:code:0:11:1

:adfmt-x142e40:`GPIO1_IO00 identifies the pad. ANATOP_OTG1_ID selects the first OTG ID input. The pad is used for its alternate function here. It does not need a second GPIO consumer.`

.. START:image:0:11:3

.. figure:: _images/selection-99.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 9. The compiler expands the pin name before dtc reads the group.`

.. END:image:0:11:3

|

:adfmt-x142e40:`The first three numbers locate registers relative to the pin controller. Mode selects the pad function. Input select chooses which possible pad feeds the internal signal. The final value configures the pad electrically.`

Find the alternatives yourself
------------------------------

.. START:code:0:11:7

.. code-block:: console

   $ grep 'ANATOP_OTG1_ID' imx6ul-pinfunc.h

.. END:code:0:11:7

:adfmt-x142e40:`The header also lists UART3_TX_DATA and SD1_DATA0. Their routing values differ. Use the one actually wired to ID. Decode the last cell with the matching i.MX6UL pad register description before changing pull or drive settings.`

:adfmt-bx00635e:`Driver trail`    :adfmt-x17354a:`Under drivers/usb/chipidea, core.c reads dr_mode near line 658. ci_hdrc_imx.c checks disable-over-current at line 155. Follow usbmisc_imx.c for the platform-specific register handling.`

.. START:section:0:12

13 Wega • Write a one-property change
=====================================

.. END:section:0:12

:adfmt-x142e40:`In Wega/arch/arm/boot/dts, open am335x-wega-rdk.dts. It includes the module file and am335x-wega.dtsi. Follow the module includes to am33xx.dtsi. Search for usb1: at line 416.`

.. START:code:0:12:1

.. code-block:: bash

   /* Selected properties from am33xx.dtsi */
   usb1: usb@1800 {
       compatible = "ti,musb-am33xx";
       dr_mode = "otg";
       phys = <&usb1_phy>;
   };

.. END:code:0:12:1

:adfmt-x142e40:`The full node already describes registers, interrupts and controller resources. The usb1_phy node at line 408 declares #phy-cells = <0>. Therefore the link needs no extra argument after &usb1_phy.`

What did the board developer add?
---------------------------------

.. START:code:0:12:4

.. code-block:: bash

   /* am335x-wega.dtsi, line 209 */
   &usb1 {
       dr_mode = "host";
   };

.. END:code:0:12:4

.. START:image:0:12:5

.. figure:: _images/selection-112.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 10. USB1 changes mode. The PHY reference remains in place.`

.. END:image:0:12:5

|

:adfmt-x142e40:`There is no explicit status on these two compiled USB children. Linux normally treats a missing status as available. Check the parent chain as well. A disabled ancestor can prevent the driver from appearing.`

:adfmt-bx00635e:`Follow the code`    :adfmt-x17354a:`drivers/usb/musb/musb_dsps.c matches ti,musb-am33xx at line 959. musb_core.c reads the mode at line 114. For the PHY, inspect drivers/usb/phy/phy-am335x.c and phy-am335x-control.c.`

.. START:section:0:13

14 Pollux • Enable the complete host path
=========================================

.. END:section:0:13

:adfmt-x142e40:`Open imx8mp-phyboard-pollux-rdk.dts in the freescale directory. The first connector is described as a Type-A host. Lines 381–393 show how to enable it.`

.. START:code:0:13:1

.. code-block:: bash

   &usb3_phy0 {
       vbus-supply = <&reg_usb1_vbus>;
       status = "okay";
   };
   &usb3_0 {
       status = "okay";
   };
   &usb_dwc3_0 {
       dr_mode = "host";
       status = "okay";
   };

.. END:code:0:13:1

.. START:image:0:13:2

.. figure:: _images/selection-119.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 11. The child is inside the wrapper. The PHY is linked by reference.`

.. END:image:0:13:2

|

Why does the chip file repeat the PHY?
--------------------------------------

.. START:code:0:13:5

.. code-block:: bash

   phys = <&usb3_phy0>, <&usb3_phy0>;
   phy-names = "usb2-phy", "usb3-phy";

.. END:code:0:13:5

:adfmt-x142e40:`The DWC3 child in imx8mp.dtsi has two named PHY positions. Both point to the same provider on this design. The repeated link does not describe two separate connectors.`

:adfmt-x142e40:`The wrapper starts disabled in the processor file. Enabling only the child leaves that parent unavailable. Check both nodes before debugging a missing USB bus.`

:adfmt-bx00635e:`Find the drivers`    :adfmt-x17354a:`Search drivers/usb/dwc3/dwc3-imx8mp.c for fsl,imx8mp-dwc3 and drivers/usb/dwc3/core.c for snps,dwc3. The two files serve different levels of the tree.`

.. START:section:0:14

15 Pollux • Find who turns on 5 V
=================================

.. END:section:0:14

:adfmt-x142e40:`Follow &reg_usb1_vbus to line 95 of the RDK source. This fixed regulator represents a supply with one output voltage. Linux can still switch it on and off.`

.. START:code:0:14:1

.. code-block:: bash

   reg_usb1_vbus: regulator-usb1-vbus {
       compatible = "regulator-fixed";
       pinctrl-names = "default";
       pinctrl-0 = <&pinctrl_usb1_vbus>;
       gpio = <&gpio1 12 GPIO_ACTIVE_LOW>;
       regulator-max-microvolt = <5000000>;
       regulator-min-microvolt = <5000000>;
       regulator-name = "usb1_host_vbus";
   };

.. END:code:0:14:1

:adfmt-x142e40:`Five million microvolts means 5 volts. The pin group at line 615 selects GPIO1_IO12 as a GPIO with pad value 0x10. The gpio property then assigns bank 1, local line 12 to the regulator.`

How the request reaches the switch
----------------------------------

.. START:table:0:14:4

.. csv-table::
   :header: ":adfmt-bxffffff:`Source under drivers/`", ":adfmt-bxffffff:`What to look for`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`phy/freescale/phy-fsl-imx8mq-usb.c`", ":adfmt-x142e40:`Line 1098 requests “vbus”. The supply lookup uses vbus-supply on the PHY. Line 776 enables it during power-on.`"
   ":adfmt-x142e40:`regulator/fixed.c`", ":adfmt-x142e40:`Line 273 requests the optional enable GPIO. The regulator framework manages its state.`"
   ":adfmt-x142e40:`gpio/gpiolib-of.c`", ":adfmt-x142e40:`Lines 244–252 handle a special legacy polarity rule for fixed regulators.`"

.. END:table:0:14:4

:adfmt-bx00635e:`Polarity trap`    :adfmt-x17354a:`For this fixed regulator, absence of enable-active-high means active low. The GPIO flag agrees here. Changing only that flag can fail to reverse the output. Check the binding and driver together.`

:adfmt-x142e40:`Do not request the same line from a second driver or a GPIO test program. Check regulator ownership and supply state first.`

.. START:section:0:15

16 Pollux and Lyra • Compare host ports
=======================================

.. END:section:0:15

Pollux routes its second controller to a hub
--------------------------------------------

.. START:code:0:15:1

.. code-block:: bash

   &usb3_1 {
       fsl,permanently-attached;
       fsl,disable-port-power-control;
       status = "okay";
   };

.. END:code:0:15:1

:adfmt-x142e40:`The board source identifies a four-port hub. The second PHY uses reg_vcc_5v_sw and the second DWC3 child requests host. The two flags are on the wrapper. dwc3-imx8mp.c checks them at lines 74 and 79. Do not carry them over to a removable device by default.`

Lyra routes a dedicated output for USB1
---------------------------------------

.. START:code:0:15:4

.. code-block:: bash

   main_usb1_pins_default: main-usb1-pins-default {
       pinctrl-single,pins = <
           AM62X_IOPAD(0x258, PIN_OUTPUT, 0)
       >;
   };
   &usb1 {
       dr_mode = "host";
       pinctrl-names = "default";
       pinctrl-0 = <&main_usb1_pins_default>;
   };

.. END:code:0:15:4

:adfmt-x142e40:`These are two separate excerpts. Place the group inside the existing pin controller and the reference at board level. The RDK comment identifies ball F18 as USB1_DRVVBUS. Offset 0x258 selects the pad register. Mode 0 chooses its USB function.`

.. START:image:0:15:6

.. figure:: _images/selection-141.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 12. The Lyra header turns the macro into two cells in the binary.`

.. END:image:0:15:6

|

.. START:important:0:15:8

.. important::

   :adfmt-x17354a:`PIN_OUTPUT sets pad options. It does not set VBUS to a constant high level. The USB hardware controls that output. Check &usbss1 as well as &usb1.`

.. END:important:0:15:8

.. START:section:0:16

17 Lyra • Trace the Type-C role switch
======================================

.. END:section:0:16

:adfmt-x142e40:`In k3-am625-phyboard-lyra-rdk.dts, USB0 uses an I²C port controller at address 0x22. The USB data connection and the I²C control connection serve different purposes.`

.. START:image:0:16:1

.. figure:: _images/selection-146.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 13. Software control and USB data follow different paths.`

.. END:image:0:16:1

|

.. START:code:0:16:3

.. code-block:: bash

   /* Two endpoint excerpts from separate nodes */
   usb_con_hs: endpoint {
       remote-endpoint = <&typec_hs>;
   };
   typec_hs: endpoint {
       remote-endpoint = <&usb_con_hs>;
   };

.. END:code:0:16:3

:adfmt-x142e40:`The first endpoint is in the connector graph. The second belongs to USB0. Each points back to the other. The controller has usb-role-switch. The connector says data-role = "dual" and power-role = "sink". Both USB children inherit a high-speed limit. USB0 keeps otg while USB1 selects host.`

Read the conditional code before debugging an IRQ
-------------------------------------------------

:adfmt-x142e40:`The board source comments on a permanently low interrupt and excludes the interrupt properties with #if 0. The I²C node still exists. In drivers/usb/typec/tipd/core.c, lines 846–854 select an interrupt when available or delayed polling otherwise.`

:adfmt-x142e40:`Line 222 calls usb_role_switch_set_role(). In drivers/usb/dwc3/drd.c, lines 510–513 register the controller callback. An endpoint link alone does not prove successful I²C communication or a role change.`

:adfmt-bx00635e:`Check`    :adfmt-x17354a:`Inspect the compiled usb-pd@22 node. Its interrupt group definition can exist elsewhere even though this particular client does not request it.`

.. START:section:0:17

18 Write a change for a new carrier
===================================

.. END:section:0:17

:adfmt-x142e40:`Imagine that your AM335x carrier has a fixed host socket wired to the second MUSB controller. The hardware team has confirmed a suitable power switch and protection. You have a working base board file. What should you write first?`

1 Prove the port number
-----------------------

:adfmt-x142e40:`Trace the socket’s two data nets through the module connector to USB1. Check what controls power. If your wiring differs from Wega, document that difference first. Never choose USB1 simply because the connector is marked J1.`

2 Find the existing node and its users
--------------------------------------

.. START:code:0:17:4

.. code-block:: console

   $ cd Wega/arch/arm/boot/dts
   $ grep -nE 'usb1:|&usb1|usb1_phy:|dr_mode' am33*.dts*
   $ grep -n '#include' am335x-wega-rdk.dts

.. END:code:0:17:4

:adfmt-x142e40:`Keep only matches included by your chosen build. Check the inherited mode, PHY, pin groups and every ancestor. Look for a later board include that could replace the same setting.`

3 Describe the difference at board level
----------------------------------------

| :adfmt-x17354a:`/* At file scope in your new carrier source */`
| :adfmt-x17354a:`&usb1 {`
|     :adfmt-x17354a:`dr_mode = "host";`
| :adfmt-x17354a:`};`

:adfmt-x142e40:`If the controller was already available, that is the complete mode change. If the parent was disabled, identify why before enabling it. If the rail needs software control, identify the supported power consumer from its binding and driver before adding a supply.`

4 Check your assumptions
------------------------

:adfmt-x142e40:`Compile the baseline and your change separately. Read USB1 and USB0 back. Only the intended role should change. If USB1 already said host, adding the same line again solves nothing. Inspect VBUS, pin ownership and the physical route instead.`

:adfmt-bx00635e:`Design decision`    :adfmt-x17354a:`For a board that must appear as a device on a PC, first verify a safe device-capable port, VBUS detection and gadget support. The next exercise changes only an offline copy.`

.. START:section:0:18

19 Build the four examples on your PC
=====================================

.. END:section:0:18

:adfmt-x142e40:`Use Linux with Bash, cpp, dtc and fdtget. On Debian or Ubuntu the latter two are in device-tree-compiler. The helper reads your extracted DOC17 archive and writes a new temporary review directory in the current folder.`

:adfmt-x142e40:`If you already extracted the archive, use that path instead of ../refs17. The path must contain Segin, Wega, Pollux and Lyra directly. The first line of output gives the new directory name. Check that all four boards appear.`

.. START:image:0:18:2

.. figure:: _images/selection-170.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 14. What the helper does, with Wega as the example.`

.. END:image:0:18:2

|

.. START:table:0:18:4

.. csv-table::
   :header: ":adfmt-bxffffff:`Output`", ":adfmt-bxffffff:`Why keep it?`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`.pre`", ":adfmt-x142e40:`Look here to see which #if blocks and macros survived.`"
   ":adfmt-x142e40:`.dtb and .dts`", ":adfmt-x142e40:`The first is the binary. The second is a decoded view for searching. Macro names and comments are lost.`"
   ":adfmt-x142e40:`.log`", ":adfmt-x142e40:`Read compiler diagnostics. The separate .decode.log records warnings from converting back to text.`"
   ":adfmt-x142e40:`.labels`", ":adfmt-x142e40:`Source labels exported by -@. An ordinary production DTB may not contain this table.`"

.. END:table:0:18:4

:adfmt-bx00635e:`Limits`    :adfmt-x17354a:`The exercise uses a standalone compiler. Do not copy the exercise binaries to a board. Your BSP build may add other flags, overlays, packaging and firmware changes.`

.. START:section:0:19

20 Prove which property the driver reads
========================================

.. END:section:0:19

:adfmt-x142e40:`Use the directory printed by the previous exercise. The following assignment reads it from your saved output. Run both commands in the same terminal.`

.. START:code:0:19:1

.. code-block:: bash

   R=$(sed -n '1s/^Results in //p' my-results.txt)
   bash wega_lab.sh "$R"

.. END:code:0:19:1

:adfmt-x142e40:`The helper copies the preprocessed Wega source twice. It appends each of the following changes to a different copy and compiles both. Predict which copy will keep the original host setting.`

.. START:code:0:19:3

.. code-block:: bash

   /* Copy A */
   &usb1 { dr_mode = "peripheral"; };
   /* Copy B, deliberate spelling error */
   &usb1 { dr-mode = "peripheral"; };

.. END:code:0:19:3

.. START:table:0:19:4

.. csv-table::
   :header: ":adfmt-bxffffff:`Tested binary`", ":adfmt-bxffffff:`dr_mode`", ":adfmt-bxffffff:`dr-mode`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Wega.dtb`", ":adfmt-x142e40:`host`", ":adfmt-x142e40:`absent`"
   ":adfmt-x142e40:`peripheral.dtb`", ":adfmt-x142e40:`peripheral`", ":adfmt-x142e40:`absent`"
   ":adfmt-x142e40:`typo.dtb`", ":adfmt-x142e40:`host`", ":adfmt-x142e40:`peripheral`"

.. END:table:0:19:4

Why did the wrong line compile?
-------------------------------

:adfmt-x142e40:`The compiler accepts both property names as legal syntax. The second spelling creates a different property. In drivers/usb/common/common.c, find usb_get_dr_mode() and read the quoted name it requests.`

.. START:code:0:19:7

.. code-block:: console

   grep -n -F '"dr_mode"' \
     ../refs17/Wega/drivers/usb/common/common.c

.. END:code:0:19:7

:adfmt-x142e40:`The underscore is part of the key. Linux still sees host in the typo copy. A binding check can catch many property errors, but the final readback shows precisely what is present.`

:adfmt-bx00635e:`Try it`    :adfmt-x17354a:`Read the other controller with fdtget using the path /ocp/target-module@47400000/usb@1400. It should still report otg. These copies test syntax and inheritance only.`

.. START:section:0:20

21 Read the final binary and build the BSP
==========================================

.. END:section:0:20

Check a parent and its child independently
------------------------------------------

.. START:code:0:20:1

.. code-block:: bash

   D="$R/Lyra.dtb"
   p=$(fdtget "$D" /__symbols__ usbss0)
   c=$(fdtget "$D" /__symbols__ usb0)
   fdtget "$D" "$p" status
   fdtget "$D" "$c" dr_mode
   fdtget "$D" "$c" maximum-speed
   fdtget -p "$D" "$c" | grep -x usb-role-switch

.. END:code:0:20:1

:adfmt-x142e40:`Expected results are okay, otg, high-speed and usb-role-switch. For a boolean flag, look for the property name. A present flag can contain zero bytes. For a supply link, compare its numeric value with the provider phandle in that same binary.`

.. START:code:0:20:3

.. code-block:: bash

   D="$R/Pollux.dtb"
   p=$(fdtget "$D" /__symbols__ usb3_phy0)
   q=$(fdtget "$D" /__symbols__ reg_usb1_vbus)
   fdtget -t x "$D" "$p" vbus-supply
   fdtget -t x "$D" "$q" phandle

.. END:code:0:20:3

:adfmt-x142e40:`The two hexadecimal numbers must agree. The numbers can change between builds. Do not use the previous number as a permanent identifier.`

Move the change into your normal build
--------------------------------------

:adfmt-x142e40:`Use a complete configured kernel with its matching toolchain and build directory. For a configured in-tree ARM64 build with the toolchain environment already sourced, the typical commands are below. Use ARCH=arm for the two 32-bit boards.`

.. START:code:0:20:7

.. code-block:: console

   $ make ARCH=arm64 dtbs
   $ make ARCH=arm64 dtbs_check

.. END:code:0:20:7

:adfmt-x142e40:`Use your existing O= output path if you build out of tree. The schema check requires compatible dtschema tools. In Yocto, keep the change in your BSP layer, check KERNEL_DEVICETREE and rebuild the kernel and boot artifact using your normal recipe.`

:adfmt-bx00635e:`Before boot`    :adfmt-x17354a:`Keep a known working boot option and serial console. Check the selected DTB, overlays or FIT configuration. A new file in the build directory does not change what the bootloader selects.`

.. START:section:0:21

22 Check the tree that Linux received
=====================================

.. END:section:0:21

:adfmt-x142e40:`On the running board, use the live Device Tree. Start from the actual model. Paths below are for the selected Lyra RDK and can differ on your board.`

.. START:code:0:21:1

.. code-block:: bash

   T=/sys/firmware/devicetree/base
   tr -d '\000' < "$T/model"; echo
   find "$T" -name dr_mode
   U="$T/bus@f0000/dwc3-usb@f900000/usb@31000000"
   if [ -d "$U" ]; then
       tr -d '\000' < "$U/dr_mode"; echo
       test -e "$U/usb-role-switch" && echo "switch present"
   fi

.. END:code:0:21:1

:adfmt-x142e40:`The text files contain terminating zero bytes. tr removes them for display. A numeric property is stored as binary cells. Use fdtget on a DTB or a suitable decoder instead of treating those bytes as text.`

Which driver actually attached?
-------------------------------

.. START:code:0:21:4

.. code-block:: console

   $ for d in /sys/bus/platform/devices/*; do
       [ -L "$d/of_node" ] || continue
       [ "$(readlink -f "$d/of_node")" = "$U" ] || continue
       echo "$d"
       readlink "$d/driver" || echo "no driver link"
   done
   $ ls -l /sys/class/usb_role /sys/class/udc
   $ dmesg | grep -Ei 'usb|dwc3|musb|ci_hdrc|vbus|phy'

.. END:code:0:21:4

:adfmt-x142e40:`A matching device with a driver link shows successful binding at that level. If no device matches, confirm the path and inspect the parent first. A missing class directory may reflect the build or the current role. Kernel log access may require privileges.`

:adfmt-bx00635e:`Next test`    :adfmt-x17354a:`Use lsusb -t on a host before and after plugging in a known working keyboard. A root hub alone confirms a host bus exists. A new device below it is separate evidence of communication.`

.. START:section:0:22

23 Find the first failing step
==============================

.. END:section:0:22

.. START:image:0:22:0

.. figure:: _images/selection-205.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 15. Start with the earliest observation that fails.`

.. END:image:0:22:0

|

.. START:table:0:22:2

.. csv-table::
   :header: ":adfmt-bxffffff:`What you observe`", ":adfmt-bxffffff:`What to check next`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`DT compiler reports an unknown label`", ":adfmt-x142e40:`Search for the declaration ending in a colon. Check the include path and conditional blocks in .pre.`"
   ":adfmt-x142e40:`Driver waits for a resource`", ":adfmt-x142e40:`A provider may be late or missing. Read the first log error. Check regulator, PHY, clock and power-domain providers. Inspect devices_deferred if debugfs is available.`"
   ":adfmt-x142e40:`A light comes on but nothing enumerates`", ":adfmt-x142e40:`Confirm the host role. Use a known data cable and device. Trace D+ and D− through any hub or switch.`"
   ":adfmt-x142e40:`Type-C role never changes`", ":adfmt-x142e40:`Check the I²C device’s driver, connector endpoints, role switch, status reporting and the actual partner. On Lyra check polling before assuming a missing interrupt is the fault.`"
   ":adfmt-x142e40:`Only 480M appears`", ":adfmt-x142e40:`That is the high-speed signalling rate. Check maximum-speed first. Both selected Lyra ports have this limit.`"
   ":adfmt-x142e40:`Fault or repeated power cycling`", ":adfmt-x142e40:`Disconnect the load. Have the switch, current limit, fault polarity and wiring checked before retrying.`"

.. END:table:0:22:2

Keep the evidence together
--------------------------

:adfmt-x142e40:`Save the hardware revision, kernel version, board file, active DTB, relevant live properties, first log error and the result of one controlled change. Revert a change that has no useful effect before trying another.`

:adfmt-bx00635e:`Boundary`    :adfmt-x17354a:`A successful compile only checks part of the design. Power integrity, signal quality, cable orientation and real device discovery require hardware tests.`

.. START:section:0:23

24 Reference results and review questions
=========================================

.. END:section:0:23

:adfmt-x142e40:`The supplied archive contained 844 source files. All source hashes matched. The standalone build used one board entry per tree and retained symbols for the exercises.`

.. START:table:0:23:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Reference`", ":adfmt-bxffffff:`First controller`", ":adfmt-bxffffff:`Second controller`", ":adfmt-bxffffff:`Warnings`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Segin · 208 files`", ":adfmt-x142e40:`usbotg1 · otg`", ":adfmt-x142e40:`usbotg2 · host`", ":adfmt-x142e40:`2`"
   ":adfmt-x142e40:`Wega · 189 files`", ":adfmt-x142e40:`usb0 · otg`", ":adfmt-x142e40:`usb1 · host`", ":adfmt-x142e40:`19`"
   ":adfmt-x142e40:`Pollux · 240 files`", ":adfmt-x142e40:`DWC3 0 · host`", ":adfmt-x142e40:`DWC3 1 · host`", ":adfmt-x142e40:`6`"
   ":adfmt-x142e40:`Lyra · 207 files`", ":adfmt-x142e40:`usb0 · otg + switch`", ":adfmt-x142e40:`usb1 · host`", ":adfmt-x142e40:`0`"

.. END:table:0:23:1

:adfmt-x142e40:`Counts are from source-to-DTB compilation in this exercise. The diagnostics concerned other nodes, including address and graph warnings. Check your own logs because tool versions differ. Pollux lacked scripts/Makefile.lib, which this direct compilation did not use. No full kernel build, schema run or board test was performed.`

Can you explain these decisions?
--------------------------------

.. START:table:0:23:4

.. csv-table::
   :header: ":adfmt-bxffffff:`Question`", ":adfmt-bxffffff:`Answer`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Why is Segin OTG1 available?`", ":adfmt-x142e40:`The NAND board changes status after the carrier file sets the mode and leaves the node disabled.`"
   ":adfmt-x142e40:`Why does Pollux put VBUS on the PHY?`", ":adfmt-x142e40:`Its PHY driver requests the supply named vbus. Trace that request to the fixed regulator.`"
   ":adfmt-x142e40:`Why does Lyra have both OTG and sink?`", ":adfmt-x142e40:`One describes data-role capability. The other describes the connector’s power role.`"
   ":adfmt-x142e40:`Why did the typo compile?`", ":adfmt-x142e40:`The syntax was valid, but the driver reads a different key.`"

.. END:table:0:23:4

Where to continue reading
-------------------------

:adfmt-x142e40:`Use include-map.txt and usb-search.txt in your archive for exact source locations. Source line numbers in this guide refer to that snapshot. The accompanying reference-results.txt records the selected compiled properties.`

`https://docs.kernel.org/devicetree/usage-model.html <https://docs.kernel.org/devicetree/usage-model.html>`__

`https://docs.kernel.org/devicetree/bindings/writing-schema.html <https://docs.kernel.org/devicetree/bindings/writing-schema.html>`__

`https://docs.kernel.org/driver-api/phy/phy.html <https://docs.kernel.org/driver-api/phy/phy.html>`__
