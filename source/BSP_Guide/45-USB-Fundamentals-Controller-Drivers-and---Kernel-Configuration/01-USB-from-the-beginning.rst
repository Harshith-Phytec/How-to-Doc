.. role:: adfmt-bx00635e

.. role:: adfmt-bx142e40

.. role:: adfmt-bxffffff

.. role:: adfmt-x142e40

.. role:: adfmt-x17354a

.. role:: adfmt-x445d70

.. _adfmt-bx142e40-usb-from-the-beginning:

========================================
:adfmt-bx142e40:`USB from the beginning`
========================================

.. START:section:0:0

.. END:section:0:0

:adfmt-x142e40:`You plug a USB keyboard into a Linux board. A light comes on, but typing does nothing. What did the light prove? It tells you that some power reached the keyboard. To receive a key press, the board must also detect the connection, learn what the keyboard offers and start the correct driver.`

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 1. Start with one observation. Follow the evidence until a key event reaches Linux.`

.. END:image:0:0:1

|

:adfmt-x142e40:`USB means Universal Serial Bus. Universal means many kinds of products can use the same communication rules. Serial means bits follow one another in time. A bus is an organized connection through which a host communicates with devices.`

.. START:table:0:0:4

.. csv-table::
   :header: ":adfmt-bxffffff:`What you want to learn`", ":adfmt-bxffffff:`Pages`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Start with the cable, power, roles and speed`", ":adfmt-x142e40:`2–8`"
   ":adfmt-x142e40:`Read packets, endpoints and descriptors`", ":adfmt-x142e40:`9–15`"
   ":adfmt-x142e40:`Follow Linux discovery and data movement`", ":adfmt-x142e40:`16–20`"
   ":adfmt-x142e40:`Identify the controller and PHY on each board`", ":adfmt-x142e40:`21–24`"
   ":adfmt-x142e40:`Understand a Linux board acting as a USB device`", ":adfmt-x142e40:`25–27`"
   ":adfmt-x142e40:`Find kernel settings and check a build`", ":adfmt-x142e40:`28–31`"
   ":adfmt-x142e40:`Read driver code, practise and verify your conclusions`", ":adfmt-x142e40:`32–36`"

.. END:table:0:0:4

:adfmt-bx00635e:`Where to start`    :adfmt-x17354a:`No hardware is needed for the descriptor exercise on page 15. The driver on pages 32–33 is a compile-only lesson. The guide does not ask you to flash an image or change a live port.`

.. START:section:0:1

02 What is actually connected?
==============================

.. END:section:0:1

:adfmt-x142e40:`A USB port is a connection point. The socket on the board is a receptacle. The cable has a plug. Behind the socket are copper tracks on the circuit board. Some tracks carry power, others connect to circuits that send and receive data.`

Imagine a keyboard connected to a board
---------------------------------------

.. START:image:0:1:2

.. figure:: _images/selection-10.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 2. A simple USB 2.0 connection. This is a signal map, not a connector pinout.`

.. END:image:0:1:2

|

.. START:table:0:1:4

.. csv-table::
   :header: ":adfmt-bxffffff:`Term`", ":adfmt-bxffffff:`What it does`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Host`", ":adfmt-x142e40:`Organizes communication. Here the board asks for key reports.`"
   ":adfmt-x142e40:`Device or peripheral`", ":adfmt-x142e40:`Provides a function. Here the keyboard reports the keys.`"
   ":adfmt-x142e40:`VBUS`", ":adfmt-x142e40:`The power line in this example. A device may also have its own supply.`"
   ":adfmt-x142e40:`D+ and D−`", ":adfmt-x142e40:`A pair of data signals used together for USB 2.0 communication.`"
   ":adfmt-x142e40:`GND`", ":adfmt-x142e40:`Provides a reference and a return path for current.`"

.. END:table:0:1:4

:adfmt-x142e40:`With SPI you followed a separate clock and chip select. In USB 2.0 the timing is carried in the data signalling. The host uses addresses to reach devices. There is no separate chip-select wire for each one.`

:adfmt-bx00635e:`Observe`    :adfmt-x17354a:`A power-only cable can let the light turn on while preventing discovery. Before changing Linux, establish that the cable carries data.`

.. START:section:0:2

03 How can two wires carry digital information?
===============================================

.. END:section:0:2

:adfmt-x142e40:`A bit is a single 0 or 1. A byte contains eight bits. Voltage is an electrical difference between two points. A USB receiver examines the relationship between the two data signals. This is called differential signalling.`

.. START:image:0:2:1

.. figure:: _images/selection-17.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 3. Illustrative changes of a differential pair. This drawing does not encode a USB packet.`

.. END:image:0:2:1

|

:adfmt-x142e40:`If a disturbance affects both lines in a similar way, looking at their difference can reduce its effect. The receiver also detects special line states. For example, both lines LOW for a defined time can have a signalling purpose. Interpret that state with its timing and speed.`

Where does the clock come from?
-------------------------------

:adfmt-x142e40:`The receiver uses a synchronization pattern and transitions in the incoming signal to recover timing. USB 2.0 uses a coding rule called NRZI. A data zero causes a change of signalling state. A data one leaves the state unchanged.`

:adfmt-x142e40:`A long run of ones would give too few changes. During the applicable USB 2.0 packet fields, the sender inserts a zero after six consecutive ones. The receiver removes this extra bit. This is called bit stuffing.`

:adfmt-bx00635e:`Why this matters`    :adfmt-x17354a:`Counting visible HIGH values will not decode a USB packet. D+ and D− work as a pair. For ordinary BSP work, start with Linux logs and decoded transfers. Accurate wire measurements require suitable equipment.`

.. START:section:0:3

04 Separate power from communication
====================================

.. END:section:0:3

:adfmt-x142e40:`Suppose a keyboard needs electricity and also needs to send key reports. The path supplying power and the path carrying reports can fail independently. On a development board, VBUS may pass through a switch that Linux or external hardware controls.`

.. START:image:0:3:1

.. figure:: _images/selection-26.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 4. The two paths meet at the connector but involve different hardware.`

.. END:image:0:3:1

|

Read the units in a hardware manual
-----------------------------------

.. START:table:0:3:4

.. csv-table::
   :header: ":adfmt-bxffffff:`Symbol`", ":adfmt-bxffffff:`Meaning`", ":adfmt-bxffffff:`Example`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`V`", ":adfmt-x142e40:`Voltage, measured in volts.`", ":adfmt-x142e40:`A conventional USB 2.0 VBUS supply is nominally 5 V.`"
   ":adfmt-x142e40:`A or mA`", ":adfmt-x142e40:`Current. 1,000 milliamps make one amp.`", ":adfmt-x142e40:`100 mA equals 0.1 A.`"
   ":adfmt-x142e40:`W`", ":adfmt-x142e40:`Power. Multiply volts by amps.`", ":adfmt-x142e40:`5 V × 0.1 A gives 0.5 W.`"
   ":adfmt-x142e40:`Overcurrent`", ":adfmt-x142e40:`A load exceeds a permitted current level.`", ":adfmt-x142e40:`A protection circuit can disable the switch.`"

.. END:table:0:3:4

:adfmt-x142e40:`A bus-powered device gets operating power from the connection. A self-powered device has its own supply. Its attachment and VBUS detection may still depend on the cable. A descriptor declares a requirement. It cannot measure actual current.`

Why a drive can reconnect repeatedly
------------------------------------

:adfmt-x142e40:`A device starts, draws more current, then disappears. A weak supply or a cable voltage drop is one possibility. A bad connection or software reset can produce similar symptoms. Record the timing and check power protection before blaming a class driver.`

.. START:warning:0:3:8

.. warning::

   :adfmt-x17354a:`Use documented connectors and supplies. Never inject voltage onto D+ or D−, bridge VBUS sources or bypass current protection. USB Type-C power arrangements can differ from a simple 5 V example.`

.. END:warning:0:3:8

.. START:section:0:4

05 Who is the host today?
=========================

.. END:section:0:4

:adfmt-x142e40:`A host initiates the ordinary data transfers on a USB bus. A device answers requests and makes functions available. The same embedded processor can support both jobs on a suitable port. Which job it performs depends on hardware, software and the connection.`

.. START:image:0:4:1

.. figure:: _images/selection-36.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 5. Read each row from the host toward the device. The Linux board changes sides.`

.. END:image:0:4:1

|

.. START:table:0:4:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Term`", ":adfmt-bxffffff:`What to understand`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Host-only`", ":adfmt-x142e40:`This port is intended to control attached peripherals.`"
   ":adfmt-x142e40:`Peripheral-only`", ":adfmt-x142e40:`This port is intended to appear as a device to another host.`"
   ":adfmt-x142e40:`Dual-role`", ":adfmt-x142e40:`The hardware and software can support either data role, one active role at a time on that connection.`"
   ":adfmt-x142e40:`OTG`", ":adfmt-x142e40:`On-The-Go is a USB role framework. In Linux a dr_mode value of otg can select a role-capable driver path. Check how this board actually chooses a role.`"
   ":adfmt-x142e40:`Gadget`", ":adfmt-x142e40:`Linux’s name for a USB function or combination of functions offered by a device-side Linux system.`"

.. END:table:0:4:3

What is different in Linux?
---------------------------

:adfmt-x142e40:`In host mode, look for a USB bus and an attached device. In peripheral mode, look for a USB Device Controller, abbreviated UDC, and a gadget configuration. To see that gadget in a host device list, inspect the computer on the other end.`

:adfmt-bx00635e:`Check yourself`    :adfmt-x17354a:`A laptop sees a serial port provided by the board. Which side is the USB host? The laptop. The board is acting as a device even though it runs a full Linux system.`

.. START:section:0:5

06 USB-C, data roles and charging
=================================

.. END:section:0:5

:adfmt-x142e40:`USB Type-C describes a reversible connector system. The shape alone does not establish the speed, data role, charging power or availability of video. A board designer chooses the controller, routing, power circuit and cable requirements.`

.. START:table:0:5:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Question`", ":adfmt-bxffffff:`Possible answers`", ":adfmt-bxffffff:`Where to look`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Who organizes data?`", ":adfmt-x142e40:`Host or device`", ":adfmt-x142e40:`Data role and controller state`"
   ":adfmt-x142e40:`Who provides power?`", ":adfmt-x142e40:`Source or sink`", ":adfmt-x142e40:`Power controller and connector policy`"
   ":adfmt-x142e40:`How is attachment detected?`", ":adfmt-x142e40:`Configuration channel signalling on Type-C`", ":adfmt-x142e40:`CC1, CC2 and Type-C controller`"
   ":adfmt-x142e40:`How fast can data move?`", ":adfmt-x142e40:`Depends on both ends and the cable`", ":adfmt-x142e40:`Routed signals and negotiated link speed`"

.. END:table:0:5:1

One Lyra example that prevents a common mistake
-----------------------------------------------

:adfmt-x142e40:`The supplied AM625 Lyra RDK file describes data-role as dual and power-role as sink for its USB-C connector. The two properties answer different questions. Dual data capability alone does not allow you to assume that the board can supply a bus-powered peripheral on that connector.`

.. START:image:0:5:4

.. figure:: _images/selection-47.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 6. Two separate questions about the same connector. Check the active roles on the actual system.`

.. END:image:0:5:4

|

:adfmt-x142e40:`The configuration channel, or CC, helps identify attachment and plug orientation. USB Power Delivery can negotiate supported power arrangements. Legacy Micro-USB OTG designs may use an ID pin instead. Do not copy one design’s detection circuit into another.`

:adfmt-bx00635e:`Practical check`    :adfmt-x17354a:`Read the connector description and carrier drawing before choosing a cable. Use a supported host-to-device arrangement. Avoid improvised host-to-host connections.`

.. START:section:0:6

07 Read the speed without confusing the units
=============================================

.. END:section:0:6

:adfmt-x142e40:`Speed names describe signalling rates. A lowercase b means bits and an uppercase B means bytes. A decimal megabit is one million bits. Divide a bit rate by eight to get a raw byte-rate ceiling before protocol overhead.`

.. START:table:0:6:1

.. csv-table::
   :header: ":adfmt-bxffffff:`USB speed term`", ":adfmt-bxffffff:`Nominal rate`", ":adfmt-bxffffff:`Example of what you may see`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Low speed`", ":adfmt-x142e40:`1.5 Mbit/s`", ":adfmt-x142e40:`Some simple input devices`"
   ":adfmt-x142e40:`Full speed`", ":adfmt-x142e40:`12 Mbit/s`", ":adfmt-x142e40:`A serial adapter or audio device`"
   ":adfmt-x142e40:`High speed`", ":adfmt-x142e40:`480 Mbit/s`", ":adfmt-x142e40:`USB 2.0 storage or a hub`"
   ":adfmt-x142e40:`SuperSpeed at 5 Gbit/s`", ":adfmt-x142e40:`5,000 Mbit/s`", ":adfmt-x142e40:`A capable storage device and SuperSpeed path`"

.. END:table:0:6:1

Work out one example
--------------------

| :adfmt-x17354a:`480,000,000 bits per second ÷ 8 = 60,000,000 bytes per second`
| :adfmt-x17354a:`Raw byte-rate ceiling = 60 MB/s`
| :adfmt-x17354a:`Ideal minimum time at that bound = 120 ÷ 60 = 2 seconds`

:adfmt-x142e40:`Real copies need time for packet overhead, responses, scheduling, storage and software. The device can also negotiate a lower rate. A benchmark below 60 MB/s does not by itself show that a high-speed link is faulty.`

What about a blue socket or a DWC3 driver?
------------------------------------------

:adfmt-x142e40:`A SuperSpeed path uses additional high-speed signal pairs alongside the USB 2.0 path on common backward-compatible ports. Missing pairs in a cable or board design can leave only USB 2.0. A controller family supporting USB 3 can be integrated with a USB 2.0 limit.`

:adfmt-bx00635e:`Lyra example`    :adfmt-x17354a:`In the supplied AM62 tree, both DWC3 children set maximum-speed to high-speed. A report of 480 Mbit/s is consistent with that limit. It does not promise that every device will reach it.`

.. START:section:0:7

08 Why does one socket lead to several devices?
===============================================

.. END:section:0:7

:adfmt-x142e40:`A hub expands one connection into downstream ports. The upstream side faces the host. The downstream side faces attached devices. A root hub is the host controller’s logical view of its own ports. An external hub is a USB device in its own right.`

.. START:image:0:7:1

.. figure:: _images/selection-62.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 7. Illustrative Linux paths. The mouse is attached to port 3 of the hub on root port 2.`

.. END:image:0:7:1

|

.. START:table:0:7:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Example`", ":adfmt-bxffffff:`How to read it`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`1-2.3`", ":adfmt-x142e40:`Bus 1, root port 2, then downstream port 3.`"
   ":adfmt-x142e40:`1-2.3:1.0`", ":adfmt-x142e40:`The same device, configuration 1 and interface 0.`"
   ":adfmt-x142e40:`Bus 001 Device 005`", ":adfmt-x142e40:`Bus 1 and the temporary device number 5 in an lsusb listing.`"

.. END:table:0:7:3

:adfmt-x142e40:`The device number can change after reconnecting. A path is useful when comparing the same physical route on the same system. Neither number should be treated as the connector label printed on the board.`

:adfmt-bx00635e:`Think like a developer`    :adfmt-x17354a:`A hub appears, but none of its children do. You already know the upstream device was discovered. Check the hub’s downstream power, reset state and individual routes next.`

.. START:section:0:8

09 What travels over the bus?
=============================

.. END:section:0:8

:adfmt-x142e40:`Imagine a serial adapter needs to deliver the letters OK. In a simple USB 2.0 bulk IN exchange the host asks for data, the device returns a packet and the host acknowledges successful reception.`

.. START:image:0:8:1

.. figure:: _images/selection-69.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 8. One successful USB 2.0 bulk IN transaction. Timing and packet fields are simplified.`

.. END:image:0:8:1

|

.. START:table:0:8:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Term`", ":adfmt-bxffffff:`Meaning`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Packet`", ":adfmt-x142e40:`One unit sent on the wire, such as a token or data packet.`"
   ":adfmt-x142e40:`Transaction`", ":adfmt-x142e40:`A related exchange of packets for one bus operation.`"
   ":adfmt-x142e40:`Transfer`", ":adfmt-x142e40:`The larger request made by software. It can require several transactions.`"
   ":adfmt-x142e40:`ACK`", ":adfmt-x142e40:`The previous packet was accepted.`"
   ":adfmt-x142e40:`NAK`", ":adfmt-x142e40:`The endpoint is temporarily unable to provide or accept data. A later attempt may work.`"
   ":adfmt-x142e40:`STALL`", ":adfmt-x142e40:`The request cannot be handled as issued, or an endpoint is halted. Check the request and recovery rules.`"

.. END:table:0:8:3

:adfmt-bx00635e:`Why an idle keyboard works`    :adfmt-x17354a:`The keyboard can wait until the host schedules a read. Temporary lack of data is normal. The diagram shows a USB 2.0 example. Other transfer types and SuperSpeed have different details.`

.. START:section:0:9

10 Endpoints and the meaning of IN and OUT
==========================================

.. END:section:0:9

:adfmt-x142e40:`An endpoint is a numbered source or destination for data inside a USB device. A pipe is the host software’s communication path to an endpoint. A single connector can carry traffic for several endpoints.`

.. START:image:0:9:1

.. figure:: _images/selection-75.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 9. Read direction from the host’s point of view, even when writing gadget software.`

.. END:image:0:9:1

|

Decode the number 0x81
----------------------

:adfmt-x142e40:`The prefix 0x means hexadecimal. Each hexadecimal digit represents four bits. In an endpoint address the top bit selects direction for ordinary non-control endpoints. The lowest four bits select the endpoint number.`

.. START:image:0:9:5

.. figure:: _images/selection-79.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 10. Endpoint address 0x81. The leading 1 selects IN and the final four bits are 0001.`

.. END:image:0:9:5

|

:adfmt-x142e40:`The default control endpoint, EP0, handles requests in both directions. Every USB device needs it for discovery. You will not normally find EP0 listed among an interface’s nonzero endpoint descriptors.`

:adfmt-bx00635e:`Try it`    :adfmt-x17354a:`0x83 is endpoint 3 IN. 0x03 is endpoint 3 OUT. Neither value tells you the bus number, the USB device address or the physical connector.`

.. START:section:0:10

11 Choose between four transfer types
=====================================

.. END:section:0:10

:adfmt-x142e40:`USB assigns different transfer rules to different jobs. A driver must use the endpoint type the device actually advertises. Read the endpoint descriptor before choosing a Linux helper.`

.. START:table:0:10:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Type`", ":adfmt-bxffffff:`Typical job`", ":adfmt-bxffffff:`How it behaves`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Control`", ":adfmt-x142e40:`Read a descriptor, select a configuration or change a setting.`", ":adfmt-x142e40:`Uses a setup request, optional data and a status stage. EP0 is the starting point.`"
   ":adfmt-x142e40:`Bulk`", ":adfmt-x142e40:`Storage blocks or serial data.`", ":adfmt-x142e40:`Uses bandwidth available to it. Error recovery is provided, but completion time is not guaranteed.`"
   ":adfmt-x142e40:`Interrupt`", ":adfmt-x142e40:`Keyboard reports or a status notification.`", ":adfmt-x142e40:`The host schedules service opportunities at a negotiated interval. The device may have no report ready.`"
   ":adfmt-x142e40:`Isochronous`", ":adfmt-x142e40:`Steady audio or video streams.`", ":adfmt-x142e40:`Reserves periodic bandwidth. Late or corrupted data is not retransmitted by the ordinary isochronous protocol.`"

.. END:table:0:10:1

Why does USB call it an interrupt?
----------------------------------

:adfmt-x142e40:`A GPIO interrupt can signal the processor when a line changes. A USB interrupt endpoint follows a scheduled service model. On a USB 2.0 keyboard the host checks for a report. The host controller can separately interrupt the CPU when work completes.`

Which would you choose?
-----------------------

.. START:image:0:10:5

.. figure:: _images/selection-89.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 11. A single device may need several transfer types.`

.. END:image:0:10:5

|

:adfmt-bx00635e:`Timing note`    :adfmt-x17354a:`A full-speed interrupt interval and a high-speed interval can use different encodings. Avoid interpreting every bInterval value as a number of milliseconds. Check the speed and transfer type first.`

.. START:section:0:11

12 Read an eight-byte control request
=====================================

.. END:section:0:11

:adfmt-x142e40:`The host wants a copy of the device descriptor. A descriptor is a small block of data describing part of the device. The request below asks for up to 18 bytes. This is a teaching example from the standard request format.`

:adfmt-x17354a:`80 06 00 01 00 00 12 00`

.. START:table:0:11:2

.. csv-table::
   :header: ":adfmt-bxffffff:`Byte positions`", ":adfmt-bxffffff:`Field`", ":adfmt-bxffffff:`How to decode it`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`0 • 80`", ":adfmt-x142e40:`bmRequestType`", ":adfmt-x142e40:`Device to host, standard request, recipient device.`"
   ":adfmt-x142e40:`1 • 06`", ":adfmt-x142e40:`bRequest`", ":adfmt-x142e40:`GET_DESCRIPTOR.`"
   ":adfmt-x142e40:`2–3 • 00 01`", ":adfmt-x142e40:`wValue`", ":adfmt-x142e40:`0x0100. Descriptor type 1 means device. The index is zero.`"
   ":adfmt-x142e40:`4–5 • 00 00`", ":adfmt-x142e40:`wIndex`", ":adfmt-x142e40:`Zero for this request.`"
   ":adfmt-x142e40:`6–7 • 12 00`", ":adfmt-x142e40:`wLength`", ":adfmt-x142e40:`0x0012 is 18 in decimal. This is the maximum requested data length.`"

.. END:table:0:11:2

Why does 12 00 mean 18?
-----------------------

:adfmt-x142e40:`USB stores these two-byte fields in little-endian order. The low byte comes first. For 12 00 the calculation is 0x12 + 256 × 0x00. Hexadecimal 12 equals one group of sixteen plus two.`

.. START:image:0:11:5

.. figure:: _images/selection-98.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 12. In this control read, the status stage travels in the opposite direction to the data.`

.. END:image:0:11:5

|

:adfmt-x142e40:`A request such as SET_CONFIGURATION has no data stage. The device responds with a status stage in the IN direction. The setup packet and returned descriptor are separate structures.`

:adfmt-bx00635e:`Open the source`    :adfmt-x17354a:`In Lyra/include/uapi/linux/usb/ch9.h find struct usb_ctrlrequest at line 213. The fields beginning with w are two bytes wide. The header records their little-endian representation.`

.. START:section:0:12

13 Follow the descriptor hierarchy
==================================

.. END:section:0:12

:adfmt-x142e40:`A physical USB product can provide several functions. A USB headset might expose audio and media buttons. Linux needs to know which parts belong together and which drivers should handle them.`

.. START:image:0:12:1

.. figure:: _images/selection-104.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 13. An illustrative two-interface serial function. Class descriptors can link the interfaces.`

.. END:image:0:12:1

|

.. START:table:0:12:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Descriptor`", ":adfmt-bxffffff:`What it tells the host`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Device`", ":adfmt-x142e40:`USB revision, vendor ID, product ID and how many configurations are offered.`"
   ":adfmt-x142e40:`Configuration`", ":adfmt-x142e40:`The interfaces in this choice, power attributes and the total length of the descriptor set.`"
   ":adfmt-x142e40:`Interface`", ":adfmt-x142e40:`A numbered function or part of a function with class, subclass and protocol fields.`"
   ":adfmt-x142e40:`Endpoint`", ":adfmt-x142e40:`Address, transfer type, maximum packet size and interval.`"
   ":adfmt-x142e40:`String`", ":adfmt-x142e40:`Optional readable information such as a product name. A numeric string index refers to another descriptor.`"

.. END:table:0:12:3

:adfmt-bx00635e:`Alternate settings`    :adfmt-x17354a:`One interface may offer several alternatives with different endpoint sets. One alternative is active at a time for that interface. A function driver can claim more than one related interface.`

.. START:section:0:13

14 Decode a device descriptor yourself
======================================

.. END:section:0:13

:adfmt-x142e40:`Read this synthetic 18-byte example. The IDs and layout are for the offline exercise only. They do not identify a particular PHYTEC accessory or assign a vendor ID for a product.`

:adfmt-x17354a:`12 01 00 02 00 00 00 40 34 12 78 56 00 01 00 00 00 01`

.. START:table:0:13:2

.. csv-table::
   :header: ":adfmt-bxffffff:`Offset`", ":adfmt-bxffffff:`Bytes`", ":adfmt-bxffffff:`Interpretation`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`0–1`", ":adfmt-x142e40:`12 01`", ":adfmt-x142e40:`Length 18, descriptor type 1.`"
   ":adfmt-x142e40:`2–3`", ":adfmt-x142e40:`00 02`", ":adfmt-x142e40:`bcdUSB is 0x0200, meaning USB 2.00 specification level.`"
   ":adfmt-x142e40:`4–6`", ":adfmt-x142e40:`00 00 00`", ":adfmt-x142e40:`Here class information is provided by the interface.`"
   ":adfmt-x142e40:`7`", ":adfmt-x142e40:`40`", ":adfmt-x142e40:`EP0 maximum packet size is 64 bytes in this full-speed example.`"
   ":adfmt-x142e40:`8–9`", ":adfmt-x142e40:`34 12`", ":adfmt-x142e40:`idVendor is 0x1234. The low byte arrives first.`"
   ":adfmt-x142e40:`10–11`", ":adfmt-x142e40:`78 56`", ":adfmt-x142e40:`idProduct is 0x5678.`"
   ":adfmt-x142e40:`12–13`", ":adfmt-x142e40:`00 01`", ":adfmt-x142e40:`bcdDevice is 0x0100, a product release value of 1.00.`"
   ":adfmt-x142e40:`14–16`", ":adfmt-x142e40:`00 00 00`", ":adfmt-x142e40:`No manufacturer, product or serial string index is supplied.`"
   ":adfmt-x142e40:`17`", ":adfmt-x142e40:`01`", ":adfmt-x142e40:`The device offers one configuration.`"

.. END:table:0:13:2

What will the host learn?
-------------------------

:adfmt-x142e40:`The host can display the numeric ID pair 1234:5678. The pair describes a vendor and product combination. Several units of the same model can report the same values. A serial string, when provided and unique, can help distinguish units.`

:adfmt-x142e40:`The USB specification level in bcdUSB is separate from the speed agreed for this connection. The full-speed example above can report USB 2.00 and still run at 12 Mbit/s.`

:adfmt-bx00635e:`Source check`    :adfmt-x17354a:`Compare struct usb_device_descriptor in Lyra/include/uapi/linux/usb/ch9.h near line 289. Match each field to its byte offset before moving to the configuration.`

.. START:section:0:14

15 Run a descriptor lab without a board
=======================================

.. END:section:0:14

:adfmt-x142e40:`In the DOC16_USB folder run the Python program. It works on fixed example bytes in memory. It does not access real USB hardware or need additional Python packages.`

| :adfmt-x17354a:`python3 descriptor_lab.py`
| :adfmt-x17354a:`python3 descriptor_lab.py broken`

Inspect the four records in the example
---------------------------------------

| :adfmt-x17354a:`09 02 20 00 01 01 00 80 32`
| :adfmt-x17354a:`09 04 00 00 02 ff 00 00 00`
| :adfmt-x17354a:`07 05 81 02 40 00 00`
| :adfmt-x17354a:`07 05 02 02 40 00 00`

:adfmt-x142e40:`The first byte in each row is the length. The second is the type. A 9-byte configuration, a 9-byte interface and two 7-byte endpoints total 32 bytes. The configuration’s 20 00 field confirms this. The final 32 in row one is hexadecimal 50. In this USB 2.0 example each unit represents 2 mA.`

Expected results from the two commands
--------------------------------------

| :adfmt-x17354a:`Example IDs 1234:5678`
| :adfmt-x17354a:`Configuration bytes 32`
| :adfmt-x17354a:`USB 2.0 declared maximum mA 100`
| :adfmt-x17354a:`EP1 IN bulk, max 64 bytes`
| :adfmt-x17354a:`EP2 OUT bulk, max 64 bytes`
| :adfmt-x17354a:`Rejected: Configuration total length or header mismatch`

:adfmt-x142e40:`The broken exercise removes the final byte, leaving 31 available when 32 were promised. A parser should stop before reading beyond the buffer. The example has deliberately narrow checks. It cannot validate an arbitrary USB device.`

:adfmt-bx00635e:`Practice`    :adfmt-x17354a:`In a copy of the script, change endpoint address 81 to 82. Predict the direction and number. The program prints EP2 IN and its final assertion catches the difference from the original expected result.`

.. START:section:0:15

16 What happens when you plug in a device?
==========================================

.. END:section:0:15

:adfmt-x142e40:`Enumeration is how the host discovers a device, learns its capabilities and makes it usable. By this time the host controller must already be running. The sequence below describes a typical USB 2.0 connection.`

.. START:table:0:15:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Stage`", ":adfmt-bxffffff:`What happens`", ":adfmt-bxffffff:`What it establishes`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`1. Attach`", ":adfmt-x142e40:`The hub notices a connection and checks that the signal settles.`", ":adfmt-x142e40:`Something is attached to a port.`"
   ":adfmt-x142e40:`2. Reset`", ":adfmt-x142e40:`The host resets the port and determines the operating speed with the device.`", ":adfmt-x142e40:`The device can begin standard communication.`"
   ":adfmt-x142e40:`3. Initial control requests`", ":adfmt-x142e40:`The host uses EP0 and assigns a temporary address. It can read part of the device descriptor during initialization.`", ":adfmt-x142e40:`The device can respond to requests at its own address.`"
   ":adfmt-x142e40:`4. Descriptors`", ":adfmt-x142e40:`The host obtains the device and configuration information.`", ":adfmt-x142e40:`Linux learns about possible interfaces and endpoints.`"
   ":adfmt-x142e40:`5. Configuration`", ":adfmt-x142e40:`Linux selects an acceptable configuration and requests it.`", ":adfmt-x142e40:`The selected interfaces become available.`"
   ":adfmt-x142e40:`6. Binding`", ":adfmt-x142e40:`Linux tries to match and initialize a driver for each interface.`", ":adfmt-x142e40:`A subsystem can expose a usable service.`"

.. END:table:0:15:1

:adfmt-x142e40:`The exact order of early reads and address assignment varies with the controller and enumeration scheme. A trace may show a short read before a complete descriptor. USB 3 attachment and link training have additional steps.`

What happens in a USB 2.0 high-speed connection?
------------------------------------------------

:adfmt-x142e40:`A high-speed capable device initially signals a full-speed attachment. During reset the device and the hub exchange special signals called chirps to establish high-speed operation. The host then continues discovery at the negotiated speed.`

:adfmt-bx00635e:`Useful distinction`    :adfmt-x17354a:`A descriptor read failure occurs before a keyboard or storage driver can use an interface. Changing the application is unlikely to correct that earlier failure.`

.. START:section:0:16

17 Find the Linux file responsible for each job
===============================================

.. END:section:0:16

:adfmt-x142e40:`Use the Lyra 6.1.46 directory for the line numbers below. Enter drivers/usb/. A source file ending in .c contains implementation code. A header ending in .h describes the names, fields and interfaces used by other files.`

.. START:table:0:16:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Path and line`", ":adfmt-bxffffff:`Responsibility`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`core/usb.c • 1083`", ":adfmt-x142e40:`usb_init prepares the common USB infrastructure.`"
   ":adfmt-x142e40:`core/hcd.c • 2811`", ":adfmt-x142e40:`usb_add_hcd brings a host controller into the USB framework.`"
   ":adfmt-x142e40:`core/hub.c • 5182 and 4675`", ":adfmt-x142e40:`hub_port_connect manages connection handling. hub_port_init handles early port and device setup.`"
   ":adfmt-x142e40:`core/message.c • 1060`", ":adfmt-x142e40:`usb_get_device_descriptor requests device information.`"
   ":adfmt-x142e40:`core/hub.c • 2522, 2401`", ":adfmt-x142e40:`usb_new_device and usb_enumerate_device continue discovery.`"
   ":adfmt-x142e40:`core/config.c • 861`", ":adfmt-x142e40:`usb_get_configuration reads and parses configuration data.`"
   ":adfmt-x142e40:`core/generic.c • 236–238`", ":adfmt-x142e40:`Selects a configuration and asks usb_set_configuration to apply it.`"
   ":adfmt-x142e40:`core/message.c • 1957`", ":adfmt-x142e40:`usb_set_configuration handles the selected configuration.`"
   ":adfmt-x142e40:`core/driver.c • 318`", ":adfmt-x142e40:`usb_probe_interface enters the matched USB interface driver’s initialization path.`"
   ":adfmt-x142e40:`core/hub.c • 2208`", ":adfmt-x142e40:`usb_disconnect starts removal of a device and its descendants.`"

.. END:table:0:16:1

How to find this in another kernel
----------------------------------

.. START:code:0:16:3

.. code-block:: console

   $ grep -n 'hub_port_init(' core/hub.c
   $ grep -n 'usb_new_device(' core/hub.c
   $ grep -n 'usb_set_configuration(' core/generic.c
   $ grep -n 'usb_probe_interface(' core/driver.c

.. END:code:0:16:3

:adfmt-bx00635e:`Read for intent`    :adfmt-x17354a:`A search can find both the function definition and calls to it. Start at the definition, find the next call and inspect the error return. Line numbers change between releases.`

.. START:section:0:17

18 Separate the controller driver from the device driver
========================================================

.. END:section:0:17

:adfmt-x142e40:`Linux makes two different matches before you can type on a USB keyboard. The first match is for hardware built into the processor. The second comes from the device discovered on the cable.`

.. START:image:0:17:1

.. figure:: _images/selection-141.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 14. The controller can be healthy while a peripheral driver is missing.`

.. END:image:0:17:1

|

.. START:table:0:17:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Question`", ":adfmt-bxffffff:`File to inspect`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`What describes the socket’s controller?`", ":adfmt-x142e40:`The processor and board Device Tree files in arch/arm or arch/arm64.`"
   ":adfmt-x142e40:`Where does the host manage USB devices?`", ":adfmt-x142e40:`drivers/usb/core/ contains shared discovery, configuration and transfer handling.`"
   ":adfmt-x142e40:`Where is a USB keyboard handled?`", ":adfmt-x142e40:`drivers/hid/usbhid/hid-core.c provides the USB transport for HID. The HID and input layers process reports.`"
   ":adfmt-x142e40:`What about a serial function?`", ":adfmt-x142e40:`drivers/usb/class/cdc-acm.c handles compatible ACM devices. Vendor-specific bridges may need other drivers.`"
   ":adfmt-x142e40:`What about a flash drive?`", ":adfmt-x142e40:`drivers/usb/storage/usb.c is one transport path. Some devices use UAS. Storage and filesystem support are additional layers.`"

.. END:table:0:17:3

:adfmt-x142e40:`HID means Human Interface Device. ACM means Abstract Control Model. A class defines behavior that multiple devices can share. A driver can match class information, specific IDs or a combination.`

:adfmt-bx00635e:`Common mistake`    :adfmt-x17354a:`An ordinary removable USB peripheral identifies itself through descriptors. A board usually needs a description of its controller and fixed hardware, not a new child node for every keyboard you might plug in.`

.. START:section:0:18

19 Follow a Linux transfer through an URB
=========================================

.. END:section:0:18

:adfmt-x142e40:`URB means USB Request Block. It is the structure a host driver uses to describe a transfer. The driver supplies the destination, buffer, length and a function to call when the work ends. A callback is simply a function saved for later use.`

.. START:table:0:18:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Field in struct urb`", ":adfmt-bxffffff:`Question it answers`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`dev and pipe`", ":adfmt-x142e40:`Which USB device, endpoint, direction and transfer type?`"
   ":adfmt-x142e40:`transfer_buffer`", ":adfmt-x142e40:`Where are the outgoing bytes or space for the incoming bytes?`"
   ":adfmt-x142e40:`transfer_buffer_length`", ":adfmt-x142e40:`How many bytes may this operation use?`"
   ":adfmt-x142e40:`complete and context`", ":adfmt-x142e40:`Which function should run and what private information does it need?`"
   ":adfmt-x142e40:`status and actual_length`", ":adfmt-x142e40:`How did the request finish and how much data actually moved?`"

.. END:table:0:18:1

.. START:image:0:18:2

.. figure:: _images/selection-149.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 15. A successful submission means the request was accepted. Completion tells you the result.`

.. END:image:0:18:2

|

:adfmt-x142e40:`In Lyra/include/linux/usb.h find struct urb near 1568. In drivers/usb/core/urb.c read usb_submit_urb at 368. In core/hcd.c near 1556 the host controller’s urb_enqueue callback takes ordinary device work. Find usb_hcd_giveback_urb at 1744 for the return path.`

:adfmt-bx00635e:`Driver rule`    :adfmt-x17354a:`After successful submission, preserve the request, its data and related state until completion or synchronized cancellation. If submission itself fails, handle the return value immediately. A completion callback must not sleep.`

.. START:section:0:19

20 Driver walkthrough • A USB serial adapter
============================================

.. END:section:0:19

:adfmt-x142e40:`Consider an adapter that implements the USB communications class ACM protocol. A terminal program on the host can receive characters through a tty device, commonly /dev/ttyACM0. The index can vary. Follow the Lyra driver in drivers/usb/class/cdc-acm.c.`

.. START:table:0:19:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Source location`", ":adfmt-bxffffff:`What to look for`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`acm_probe • 1142`", ":adfmt-x142e40:`Identify associated interfaces and endpoints. Inspect checks before allocation.`"
   ":adfmt-x142e40:`1371–1408`", ":adfmt-x142e40:`The driver allocates control, receive and transmit requests. A receive request records acm_read_bulk_callback.`"
   ":adfmt-x142e40:`Around 447`", ":adfmt-x142e40:`A receive request is submitted to the USB core. Look at the return code.`"
   ":adfmt-x142e40:`acm_read_bulk_callback • 494`", ":adfmt-x142e40:`The completion path examines the result and processes received data. Read how errors affect continued input.`"
   ":adfmt-x142e40:`Around 239`", ":adfmt-x142e40:`The write path submits the outgoing URB. The host sends bytes through the device’s OUT endpoint.`"
   ":adfmt-x142e40:`acm_disconnect • 1531`", ":adfmt-x142e40:`The device can disappear at any time. Check how transfers and interface state are handled.`"

.. END:table:0:19:1

What should happen if the user unplugs the cable?
-------------------------------------------------

:adfmt-x142e40:`A driver must prevent new work from using a disconnected device. It must also cancel or finish requests already in progress before freeing their memory. Completion can run while removal is in progress, so track ownership carefully.`

:adfmt-x142e40:`DMA means direct memory access. A controller can move data to or from memory without the CPU copying every byte. The USB core and host driver coordinate mapping and completion. The interface driver still owns the lifetime of its buffers.`

:adfmt-bx00635e:`Practice`    :adfmt-x17354a:`Search for usb_submit_urb, usb_kill_urb and acm_disconnect in the source. For each request, write down who allocated it, who submitted it and when its buffer can be released.`

.. START:section:0:20

21 Segin • Find the ChipIdea controller
=======================================

.. END:section:0:20

:adfmt-x142e40:`Open Segin/arch/arm/boot/dts/. The i.MX6UL processor description names two USB controllers. The board variant determines which ones are available. Start at the top-level source used in the earlier exercises.`

.. START:table:0:20:1

.. csv-table::
   :header: ":adfmt-bxffffff:`File or label`", ":adfmt-bxffffff:`Reading result`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`imx6ul.dtsi • 837 and 851`", ":adfmt-x142e40:`usbotg1 is at 0x02184000. usbotg2 is at 0x02184200. Both list fsl,imx6ul-usb and fsl,imx27-usb.`"
   ":adfmt-x142e40:`imx6ul-phytec-segin.dtsi • 227–239`", ":adfmt-x142e40:`The carrier layer selects otg for the first and host for the second. Both are disabled in this layer.`"
   ":adfmt-x142e40:`imx6ul-phytec-segin-ff-rdk-nand-rs485.dts • 93–99`", ":adfmt-x142e40:`The variant reopens the two labels and sets both to okay. Both earlier role choices remain.`"

.. END:table:0:20:1

Follow the software in drivers/usb/
-----------------------------------

.. START:image:0:20:3

.. figure:: _images/selection-164.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 16. The i.MX integration driver prepares the shared ChipIdea controller.`

.. END:image:0:20:3

|

:adfmt-x142e40:`In chipidea/ci_hdrc_imx.c, line 80 matches fsl,imx6ul-usb. In chipidea/core.c, find the host and gadget initialization calls at 1091 and 1101. The host path reaches usb_add_hcd in host.c at 163. The device side reaches usb_add_gadget_udc in udc.c at 2090.`

:adfmt-x142e40:`The PHY is the circuit that handles physical USB signalling. Follow fsl,usbphy in the processor tree to usbphy1 or usbphy2. In phy/phy-mxs-usb.c line 193 matches fsl,imx6ul-usbphy. The separate usbmisc_imx.c file handles integration details.`

:adfmt-bx00635e:`Configuration unknown`    :adfmt-x17354a:`Check USB_CHIPIDEA, USB_CHIPIDEA_IMX, USB_CHIPIDEA_HOST, USB_CHIPIDEA_UDC and USB_MXS_PHY in the matching build. The source files alone do not reveal which options were enabled.`

.. START:section:0:21

22 Wega • Trace the TI MUSB path
================================

.. END:section:0:21

:adfmt-x142e40:`Open Wega/arch/arm/boot/dts/am33xx.dtsi. In this AM335x example, a common controller design called MUSB is connected to TI-specific integration logic. DSPS is the name used for that integration in the Linux driver.`

.. START:table:0:21:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Location`", ":adfmt-bxffffff:`What to record`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`am33xx.dtsi • 369–382`", ":adfmt-x142e40:`usb0 uses ti,musb-am33xx. Its default role setting is otg. The phys property refers to usb0_phy.`"
   ":adfmt-x142e40:`am33xx.dtsi • 416–428`", ":adfmt-x142e40:`usb1 also starts with otg and refers to usb1_phy.`"
   ":adfmt-x142e40:`am335x-wega.dtsi • 209–211`", ":adfmt-x142e40:`The carrier overrides usb1 to host. In the compiled RDK example usb0 keeps otg.`"
   ":adfmt-x142e40:`drivers/usb/phy/phy-am335x.c • 130`", ":adfmt-x142e40:`The match table recognizes ti,am335x-usb-phy. Follow the related control module in phy-am335x-control.c.`"

.. END:table:0:21:1

How to find the correct controller file
---------------------------------------

.. START:code:0:21:3

.. code-block:: console

   $ grep -nF 'ti,musb-am33xx' drivers/usb/musb/*.c
   $ grep -n 'musb_dsps.o' drivers/usb/musb/Makefile
   $ grep -n -A6 'config USB_MUSB_DSPS' drivers/usb/musb/Kconfig

.. END:code:0:21:3

:adfmt-x142e40:`The match is in musb_dsps.c near 959. Read dsps_probe at 862 and its call to dsps_create_musb_pdev at 895. In musb_core.c, musb_probe at 2615 calls musb_init_controller. Lines 2539–2554 show host and gadget setup paths.`

:adfmt-x142e40:`The offsets 1400 and 1800 in the node names belong to the parent address space. Inspect ranges and the named reg entries before interpreting an address. No physical register write is needed for this exercise.`

:adfmt-bx00635e:`Configuration unknown`    :adfmt-x17354a:`Check USB_MUSB_HDRC, USB_MUSB_DSPS, AM335X_PHY_USB and the intended MUSB role choice in the actual build. A source setting of otg cannot prove a successful role change.`

.. START:section:0:22

23 Pollux • Why two host ports use DWC3
=======================================

.. END:section:0:22

:adfmt-x142e40:`In Pollux/arch/arm64/boot/dts/freescale/, compare imx8mp.dtsi near 2198–2276 with imx8mp-phyboard-pollux-rdk.dts near 380–410. Separate the physical circuit, the processor-specific wrapper and the common USB core.`

.. START:table:0:22:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Layer`", ":adfmt-bxffffff:`How to identify it`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`PHY`", ":adfmt-x142e40:`fsl,imx8mp-usb-phy matches drivers/phy/freescale/phy-fsl-imx8mq-usb.c at 1061. The filename refers to a related processor family.`"
   ":adfmt-x142e40:`Wrapper`", ":adfmt-x142e40:`fsl,imx8mp-dwc3 matches drivers/usb/dwc3/dwc3-imx8mp.c at 453. The probe starts at 190. Line 273 creates child platform devices.`"
   ":adfmt-x142e40:`DWC3 core`", ":adfmt-x142e40:`snps,dwc3 selects the common driver. Read drivers/usb/dwc3/core.c at 1909 and the mode initialization call at 2033.`"
   ":adfmt-x142e40:`Host path`", ":adfmt-x142e40:`The DWC3 host implementation creates an xHCI platform device. xHCI is the host controller interface used to schedule transfers.`"

.. END:table:0:22:1

.. START:image:0:22:2

.. figure:: _images/selection-180.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 17. The two paths in the supplied RDK description are configured for host operation.`

.. END:image:0:22:2

|

:adfmt-x142e40:`The second wrapper includes fsl,permanently-attached and fsl,disable-port-power-control. Treat these as board-specific design choices. Review how the hub is powered before considering a similar setting.`

:adfmt-bx00635e:`Key result`    :adfmt-x17354a:`The captured build has USB_DWC3_DUAL_ROLE=y. Both board children say host. A driver built with two possible roles can operate a port configured for just one.`

.. START:section:0:23

24 Lyra • One controller family, two port policies
==================================================

.. END:section:0:23

:adfmt-x142e40:`In Lyra/arch/arm64/boot/dts/ti/k3-am62-main.dtsi, inspect usbss0 and usbss1 near 619–662. Both contain a snps,dwc3 child. Both children specify maximum-speed = "high-speed". The AM625 RDK file then supplies the board policy.`

.. START:table:0:23:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Port`", ":adfmt-bxffffff:`Board evidence in k3-am625-phyboard-lyra-rdk.dts`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`usb0 • 0x31000000`", ":adfmt-x142e40:`Lines 500–511 add usb-role-switch and connect typec_hs to usb_con_hs. The inherited mode is otg.`"
   ":adfmt-x142e40:`Type-C controller`", ":adfmt-x142e40:`Near 398–425 the device at I²C address 0x22 is ti,tps6598x. Its connector describes dual data role and sink power role.`"
   ":adfmt-x142e40:`usb1 • 0x31100000`", ":adfmt-x142e40:`Lines 513–517 choose host and reference the pin group. This overrides the processor’s otg setting.`"

.. END:table:0:23:1

Trace the driver decision
-------------------------

:adfmt-x142e40:`In drivers/usb/dwc3/dwc3-am62.c, the wrapper matches ti,am62-usb at 358. dwc3_ti_probe starts at 174, and line 239 populates child devices. In core.c read dwc3_probe at 1737 and the property reads at 1455–1457.`

.. START:image:0:23:4

.. figure:: _images/selection-189.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 18. The common mode decision is in dwc3_core_init_mode near 1357.`

.. END:image:0:23:4

|

:adfmt-bx00635e:`Source detail`    :adfmt-x17354a:`The RDK source places the Type-C controller interrupt properties inside #if 0. That block is omitted by preprocessing. Verify the actual revision and event handling. The collector includes Type-C class files, but not the TPS6598x implementation or a live negotiation trace.`

.. START:section:0:24

25 What changes when Linux is the peripheral?
=============================================

.. END:section:0:24

:adfmt-x142e40:`Connect a suitable device-capable Linux board to a laptop using the supported port and cable. In this example the laptop is the host. The board must present a device description and implement a useful function. The USB Device Controller is the circuit that answers host traffic.`

.. START:image:0:24:1

.. figure:: _images/selection-194.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 19. Follow the request down through the laptop and back up through the board.`

.. END:image:0:24:1

|

.. START:table:0:24:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Word`", ":adfmt-bxffffff:`Meaning from the board’s point of view`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`UDC`", ":adfmt-x142e40:`Device-side controller. It manages endpoint hardware and receives host requests.`"
   ":adfmt-x142e40:`Gadget driver`", ":adfmt-x142e40:`Supplies the behavior of the USB device presented to the host.`"
   ":adfmt-x142e40:`Function`", ":adfmt-x142e40:`One offered service, such as a serial port.`"
   ":adfmt-x142e40:`Composite gadget`", ":adfmt-x142e40:`A gadget that can combine functions into configurations.`"
   ":adfmt-x142e40:`Configfs`", ":adfmt-x142e40:`A Linux filesystem interface used to create and connect gadget configuration objects.`"
   ":adfmt-x142e40:`Binding to a UDC`", ":adfmt-x142e40:`Associating a prepared gadget with an available device controller.`"

.. END:table:0:24:3

Why does the board have no new /dev/ttyACM0?
--------------------------------------------

:adfmt-x142e40:`With an ACM gadget, the host commonly exposes /dev/ttyACM0. The Linux device side commonly exposes /dev/ttyGS0. Check actual names and bindings on each system. The two file names refer to different ends of the same service.`

:adfmt-bx00635e:`Before a gadget test`    :adfmt-x17354a:`A UDC name in /sys/class/udc confirms registration. It does not establish that a function is configured, a cable is attached or the host accepted the descriptors.`

.. START:section:0:25

26 Build the gadget model in your head
======================================

.. END:section:0:25

:adfmt-x142e40:`A gadget needs an identity, at least one valid configuration and functions assigned to it. Linux configfs lets a developer assemble these objects. The diagram is a reading guide. No gadget settings are changed in this lesson.`

.. START:image:0:25:1

.. figure:: _images/selection-202.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 20. The configuration references an ACM function through a link. Binding comes after assembly.`

.. END:image:0:25:1

|

Find the code behind a configfs operation
-----------------------------------------

.. START:table:0:25:4

.. csv-table::
   :header: ":adfmt-bxffffff:`Lyra source under drivers/usb/gadget/`", ":adfmt-bxffffff:`What to look for`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`configfs.c • 258, 287`", ":adfmt-x142e40:`gadget_dev_desc_UDC_store handles the UDC attribute. A nonempty controller selection can register the gadget driver.`"
   ":adfmt-x142e40:`configfs.c • 1281`", ":adfmt-x142e40:`configfs_composite_bind assembles the gadget for the chosen controller.`"
   ":adfmt-x142e40:`configfs.c • 1454, 1474`", ":adfmt-x142e40:`The setup handler forwards control requests to the composite layer.`"
   ":adfmt-x142e40:`composite.c • 1687`", ":adfmt-x142e40:`composite_setup handles standard requests and routes other requests as appropriate.`"
   ":adfmt-x142e40:`function/f_acm.c`", ":adfmt-x142e40:`The ACM function contributes its own interfaces and endpoints.`"

.. END:table:0:25:4

:adfmt-bx00635e:`Production boundary`    :adfmt-x17354a:`Use an authorized product identity, appropriate strings and valid power information. The invented identifiers in the Python exercise are only for reading bytes. DOC18 covers a controlled functional test.`

.. START:section:0:26

27 Compare a host URB with a gadget request
===========================================

.. END:section:0:26

:adfmt-x142e40:`The host asks for data on an IN endpoint. The gadget must have data ready for the UDC. Each side describes the operation to its own controller. The direction still uses the host’s point of view.`

.. START:table:0:26:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Question`", ":adfmt-bxffffff:`Linux host`", ":adfmt-bxffffff:`Linux gadget`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`What describes work?`", ":adfmt-x142e40:`struct urb`", ":adfmt-x142e40:`struct usb_request`"
   ":adfmt-x142e40:`Where is it queued?`", ":adfmt-x142e40:`usb_submit_urb`", ":adfmt-x142e40:`usb_ep_queue`"
   ":adfmt-x142e40:`What does IN mean?`", ":adfmt-x142e40:`Receive from device`", ":adfmt-x142e40:`Send toward host`"
   ":adfmt-x142e40:`What does OUT mean?`", ":adfmt-x142e40:`Send to device`", ":adfmt-x142e40:`Receive from host`"
   ":adfmt-x142e40:`How is completion seen?`", ":adfmt-x142e40:`URB callback with status and actual_length`", ":adfmt-x142e40:`Request callback with status and actual`"
   ":adfmt-x142e40:`Who schedules bus access?`", ":adfmt-x142e40:`Host controller`", ":adfmt-x142e40:`Responds to the host`"

.. END:table:0:26:1

Walk through an IN transfer
---------------------------

.. START:list:0:26:3

.. LIST_META: {"type": "enumerated", "head": "", "items": [":adfmt-x142e40:`The gadget function prepares a buffer and queues it on an IN endpoint. The queue operation advertises work to the UDC. It does not send an unsolicited ordinary USB 2.0 transaction.`", ":adfmt-x142e40:`The host driver has submitted a matching read. The host controller schedules it. When the endpoint can supply data, the transaction proceeds.`", ":adfmt-x142e40:`Each side completes its own request. Check the reported length. A larger receive buffer can contain fewer valid bytes than its capacity.`"]}

#. :adfmt-x142e40:`The gadget function prepares a buffer and queues it on an IN endpoint. The queue operation advertises work to the UDC. It does not send an unsolicited ordinary USB 2.0 transaction.`
#. :adfmt-x142e40:`The host driver has submitted a matching read. The host controller schedules it. When the endpoint can supply data, the transaction proceeds.`
#. :adfmt-x142e40:`Each side completes its own request. Check the reported length. A larger receive buffer can contain fewer valid bytes than its capacity.`

.. END:list:0:26:3

Source exercise
---------------

:adfmt-x142e40:`In Lyra/include/linux/usb/gadget.h open usb_request near 98, usb_ep near 224 and usb_gadget near 407. In drivers/usb/gadget/udc/core.c inspect usb_ep_queue at 289 and usb_gadget_giveback_request at 958.`

:adfmt-bx00635e:`On removal`    :adfmt-x17354a:`If the cable is removed or a function is disabled, pending requests can complete with an error. A real function must stop queuing new work during teardown and keep its memory valid until completion.`

.. START:section:0:27

28 Discover kernel settings from the source
===========================================

.. END:section:0:27

:adfmt-x142e40:`Kconfig describes the choices shown by the kernel configuration tool. A Makefile maps the chosen settings to compiled objects. A .config file records one build’s choices. Use the same source revision for all three.`

Start with the hardware identity on Lyra
----------------------------------------

.. START:code:0:27:2

.. code-block:: console

   $ grep -nF 'ti,am62-usb' drivers/usb/dwc3/*.c
   $ grep -nF 'dwc3-am62.o' drivers/usb/dwc3/Makefile
   $ grep -nA8 '^config USB_DWC3_AM62$' drivers/usb/dwc3/Kconfig

.. END:code:0:27:2

:adfmt-x142e40:`The first result names dwc3-am62.c. Replace .c with .o and find the build rule at line 45. Search Kconfig without the CONFIG_ prefix. Check the architecture and controller dependencies shown near line 162.`

:adfmt-x17354a:`obj-$(CONFIG_USB_DWC3_AM62) += dwc3-am62.o`

Repeat the process for a different board
----------------------------------------

.. START:table:0:27:6

.. csv-table::
   :header: ":adfmt-bxffffff:`Board`", ":adfmt-bxffffff:`Kernel Makefile under drivers/usb/`", ":adfmt-bxffffff:`Symbols to investigate`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Segin`", ":adfmt-x142e40:`chipidea/Makefile • 2–6, 14`", ":adfmt-x142e40:`USB_CHIPIDEA, USB_CHIPIDEA_IMX, HOST and UDC choices`"
   ":adfmt-x142e40:`Wega`", ":adfmt-x142e40:`musb/Makefile • 9–14, 20`", ":adfmt-x142e40:`USB_MUSB_HDRC, USB_MUSB_DSPS and the MUSB role choice`"
   ":adfmt-x142e40:`Pollux`", ":adfmt-x142e40:`dwc3/Makefile • 5, 55`", ":adfmt-x142e40:`USB_DWC3, USB_DWC3_IMX8MP and the DWC3 role choice`"
   ":adfmt-x142e40:`Lyra`", ":adfmt-x142e40:`dwc3/Makefile • 5, 45`", ":adfmt-x142e40:`USB_DWC3, USB_DWC3_AM62 and the DWC3 role choice`"

.. END:table:0:27:6

:adfmt-bx00635e:`Core or optional driver?`    :adfmt-x17354a:`In Lyra, drivers/usb/Makefile line 9 connects CONFIG_USB to core/. Line 62 connects CONFIG_USB_GADGET to gadget/. The files under core/Makefile combine into usbcore. A keyboard still needs a suitable HID driver.`

.. START:section:0:28

29 Read the two captured configurations
=======================================

.. END:section:0:28

:adfmt-x142e40:`The collector retained selected configuration entries. The table omits CONFIG_ from each name. The letter y means built in for a tristate driver, m means build as a loadable module. Boolean options can select features inside a module.`

.. START:table:0:28:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Symbol`", ":adfmt-bxffffff:`Pollux`", ":adfmt-bxffffff:`Lyra`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`USB_SUPPORT`", ":adfmt-x142e40:`y`", ":adfmt-x142e40:`y`"
   ":adfmt-x142e40:`USB`", ":adfmt-x142e40:`y`", ":adfmt-x142e40:`m`"
   ":adfmt-x142e40:`USB_DWC3`", ":adfmt-x142e40:`y`", ":adfmt-x142e40:`m`"
   ":adfmt-x142e40:`Controller wrapper`", ":adfmt-x142e40:`USB_DWC3_IMX8MP=y`", ":adfmt-x142e40:`USB_DWC3_AM62=m`"
   ":adfmt-x142e40:`USB_DWC3_DUAL_ROLE`", ":adfmt-x142e40:`y`", ":adfmt-x142e40:`y`"
   ":adfmt-x142e40:`USB_XHCI_HCD and USB_XHCI_PLATFORM`", ":adfmt-x142e40:`y and y`", ":adfmt-x142e40:`m and m`"
   ":adfmt-x142e40:`USB_ROLE_SWITCH`", ":adfmt-x142e40:`y`", ":adfmt-x142e40:`m`"
   ":adfmt-x142e40:`USB_HID and USB_STORAGE`", ":adfmt-x142e40:`y and y`", ":adfmt-x142e40:`m and m`"
   ":adfmt-x142e40:`USB_ACM`", ":adfmt-x142e40:`m`", ":adfmt-x142e40:`m`"
   ":adfmt-x142e40:`USB_GADGET`", ":adfmt-x142e40:`y`", ":adfmt-x142e40:`m`"
   ":adfmt-x142e40:`USB_CONFIGFS`", ":adfmt-x142e40:`y`", ":adfmt-x142e40:`m`"
   ":adfmt-x142e40:`USB_CONFIGFS_ACM`", ":adfmt-x142e40:`y`", ":adfmt-x142e40:`y`"
   ":adfmt-x142e40:`USB_F_ACM`", ":adfmt-x142e40:`y`", ":adfmt-x142e40:`m`"

.. END:table:0:28:1

Why can y and m appear together?
--------------------------------

:adfmt-x142e40:`In Lyra/drivers/usb/dwc3/Makefile lines 13–22, the dual-role choice includes host.o, gadget.o, ep0.o and drd.o in the controller build. The DWC3 driver itself is a module. The boolean y chooses which code that module contains.`

:adfmt-x142e40:`Likewise USB_CONFIGFS_ACM=y makes the ACM function available to that configuration. The actual USB_F_ACM implementation on Lyra is modular. Modules must be packaged and available when needed.`

:adfmt-bx00635e:`Do not infer a running state`    :adfmt-x17354a:`A module can be compiled yet absent from the root filesystem. A built-in driver will not appear in lsmod. Check the image release, bindings and logs as separate observations.`

.. START:section:0:29

30 Plan the minimum set for a real task
=======================================

.. END:section:0:29

:adfmt-x142e40:`A task like “make USB work” is too broad to test. Define one port, one role and one expected result. Then follow the dependencies for that choice in your kernel tree.`

.. START:table:0:29:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Goal`", ":adfmt-bxffffff:`Features to check in addition to board support`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Use a USB keyboard`", ":adfmt-x142e40:`Host stack, controller, PHY, USB HID transport, HID core and input support.`"
   ":adfmt-x142e40:`Read a storage device`", ":adfmt-x142e40:`Host stack, transport such as USB_STORAGE or UAS, SCSI disk support and the required filesystem.`"
   ":adfmt-x142e40:`Use an external CDC ACM adapter`", ":adfmt-x142e40:`Host stack, USB_ACM and tty support. Verify the adapter class first.`"
   ":adfmt-x142e40:`Present a serial gadget`", ":adfmt-x142e40:`Device-capable controller, UDC path, USB_GADGET, USB_CONFIGFS and its ACM function. Check configfs availability.`"
   ":adfmt-x142e40:`Switch roles on a Type-C port`", ":adfmt-x142e40:`Both controller paths, role switch, actual Type-C controller and board policy. Check the connector’s data and power routes.`"

.. END:table:0:29:1

Read dependencies before selecting a symbol
-------------------------------------------

:adfmt-x142e40:`On Segin the ChipIdea host option depends on USB_EHCI_HCD. Its UDC option depends on USB_GADGET. For Wega inspect USB_MUSB_HOST, USB_MUSB_GADGET and USB_MUSB_DUAL_ROLE as alternatives. Confirm AM335X_PHY_USB and its requirements.`

:adfmt-x142e40:`For Pollux check PHY_FSL_IMX8MQ_USB for the matching PHY. For Lyra the captured TYPEC_TPS6598X=m setting is relevant to the Type-C controller. A module selection alone cannot confirm that the I²C device probed.`

:adfmt-bx00635e:`Boot dependency`    :adfmt-x17354a:`If a board needs USB storage to reach its root filesystem, all required early drivers must be built in or available in the initial RAM filesystem. A module stored only on the inaccessible disk cannot load itself.`

.. START:section:0:30

31 Change and verify a kernel configuration
===========================================

.. END:section:0:30

:adfmt-x142e40:`Work in a clean, complete BSP kernel tree with the correct cross compiler. Preserve the working image. The following example assumes a standalone build, Bash and a known-good configuration from the same board. Replace the file path first.`

.. START:code:0:30:1

.. code-block:: console

   export ARCH=arm64
   export CROSS_COMPILE=aarch64-linux-gnu-
   B=$(mktemp -d)
   cp /path/to/board.config "$B/.config"
   make O="$B" olddefconfig
   cp "$B/.config" "$B/before"
   make O="$B" menuconfig

.. END:code:0:30:1

:adfmt-x142e40:`Use arm64 for the two 64-bit examples. Segin and Wega need ARCH=arm and a suitable 32-bit toolchain prefix. Use the actual SDK prefix. Stop on an error. In menuconfig press /, search the exact symbol, read its dependencies and follow its menu location.`

Check what actually changed
---------------------------

| :adfmt-x17354a:`scripts/diffconfig "$B/before" "$B/.config"`
| :adfmt-x17354a:`grep -E '^CONFIG_USB(=|_DWC3|_MUSB|_CHIPIDEA|_ACM)' "$B/.config"`
| :adfmt-x17354a:`make O="$B" -j4 Image dtbs`
| :adfmt-x17354a:`make O="$B" -j4 modules`

:adfmt-x142e40:`Use the correct BSP image target, often zImage for 32-bit ARM. Run the modules step if module support is enabled. Confirm that the matching module files enter the target image. Do not deploy a standalone build over a managed system without its normal image workflow.`

If your build is managed by Yocto
---------------------------------

:adfmt-x142e40:`In the configured environment, bitbake -c menuconfig virtual/kernel can help explore options. Persist the change using the kernel recipe’s supported configuration fragment or defconfig process. Rebuild and inspect the generated .config. Keep the machine and recipe revision in your report.`

:adfmt-bx00635e:`Evidence limit`    :adfmt-x17354a:`No full configuration was supplied for Segin or Wega. A newly generated default file cannot reconstruct an earlier image. These commands need the complete build environment, beyond the collected source subset.`

.. START:section:0:31

32 Read a small USB driver from a blank file
============================================

.. END:section:0:31

:adfmt-x142e40:`Open usb_lesson.c. The goal is to recognize an interface and locate a bulk IN endpoint. This intentionally incomplete training driver has no matching IDs and never claims a device. It cannot read a keyboard or send data.`

| :adfmt-x17354a:`static int lesson_probe(struct usb_interface *intf,`
|                         :adfmt-x17354a:`const struct usb_device_id *id)`
| :adfmt-x17354a:`{`
|     :adfmt-x17354a:`struct usb_host_interface *alt = intf->cur_altsetting;`
|     :adfmt-x17354a:`struct usb_device *udev = interface_to_usbdev(intf);`
|     :adfmt-x17354a:`unsigned int i;`

|     :adfmt-x17354a:`dev_info(&intf->dev, "product %04x, interface %u\\n",`
|              :adfmt-x17354a:`le16_to_cpu(udev->descriptor.idProduct),`
|              :adfmt-x17354a:`alt->desc.bInterfaceNumber);`

|     :adfmt-x17354a:`for (i = 0; i < alt->desc.bNumEndpoints; i++) {`
|         :adfmt-x17354a:`const struct usb_endpoint_descriptor *ep =`
|             :adfmt-x17354a:`&alt->endpoint[i].desc;`
|         :adfmt-x17354a:`if (usb_endpoint_is_bulk_in(ep))`
|             :adfmt-x17354a:`dev_info(&intf->dev, "bulk IN %02x, max %u\\n",`
|                      :adfmt-x17354a:`ep->bEndpointAddress, usb_endpoint_maxp(ep));`
|     :adfmt-x17354a:`}`
|     :adfmt-x17354a:`/* Never claim the interface, even if explicitly asked to probe. */`
|     :adfmt-x17354a:`return -ENODEV;`
| :adfmt-x17354a:`}`

Read the function in three passes
---------------------------------

.. START:list:0:31:3

.. LIST_META: {"type": "enumerated", "head": "", "items": [":adfmt-x142e40:`intf points to one interface. The arrow operator accesses a field through a pointer. cur_altsetting gives the currently active alternative. interface_to_usbdev finds the parent device.`", ":adfmt-x142e40:`le16_to_cpu converts the two-byte product ID from USB byte order into the processor’s native representation. The function can inspect descriptors already cached by Linux without sending another control request.`", ":adfmt-x142e40:`The loop visits the listed endpoints. usb_endpoint_is_bulk_in checks the transfer type and direction together. usb_endpoint_maxp extracts the packet size. A driver must inspect the actual descriptors rather than assume that the first endpoint is the right one.`"]}

#. :adfmt-x142e40:`intf points to one interface. The arrow operator accesses a field through a pointer. cur_altsetting gives the currently active alternative. interface_to_usbdev finds the parent device.`
#. :adfmt-x142e40:`le16_to_cpu converts the two-byte product ID from USB byte order into the processor’s native representation. The function can inspect descriptors already cached by Linux without sending another control request.`
#. :adfmt-x142e40:`The loop visits the listed endpoints. usb_endpoint_is_bulk_in checks the transfer type and direction together. usb_endpoint_maxp extracts the packet size. A driver must inspect the actual descriptors rather than assume that the first endpoint is the right one.`

.. END:list:0:31:3

:adfmt-bx00635e:`Deliberate ending`    :adfmt-x17354a:`The function returns -ENODEV even if invoked. A real driver would return success only after setting up its resources and would release them on disconnect.`

.. START:section:0:32

33 Connect the driver to the kernel build
=========================================

.. END:section:0:32

:adfmt-x142e40:`The empty ID list ends immediately. The driver object associates a name, a probe callback and a disconnect callback. The module macro provides registration and removal code. The callback names can be yours. The structure fields are defined by Linux.`

| :adfmt-x17354a:`static const struct usb_device_id lesson_ids[] = {`
|     :adfmt-x17354a:`{ } /* End marker only. No real device is selected. */`
| :adfmt-x17354a:`};`

| :adfmt-x17354a:`static struct usb_driver lesson_driver = {`
|     :adfmt-x17354a:`.name = "usb_descriptor_lesson",`
|     :adfmt-x17354a:`.probe = lesson_probe,`
|     :adfmt-x17354a:`.disconnect = lesson_disconnect,`
|     :adfmt-x17354a:`.id_table = lesson_ids,`
| :adfmt-x17354a:`};`
| :adfmt-x17354a:`module_usb_driver(lesson_driver);`
| :adfmt-x17354a:`MODULE_LICENSE("GPL");`

:adfmt-x142e40:`A production driver needs a precise match for supported hardware, validated endpoints, well-defined ownership and a safe disconnect path. Check for an existing class or vendor driver before writing another one.`

Compile the lesson only
-----------------------

:adfmt-x142e40:`Copy usb_lesson.c and the supplied Makefile into one working directory. The Makefile rule is obj-m += usb_lesson.o. On a Linux computer with compatible prepared development headers, run the following from that directory.`

| :adfmt-x17354a:`KDIR=/lib/modules/$(uname -r)/build`
| :adfmt-x17354a:`ls "$KDIR/Makefile"`
| :adfmt-x17354a:`make -C "$KDIR" M="$PWD" modules`
| :adfmt-x17354a:`ls -l usb_lesson.ko`

:adfmt-x142e40:`If the directory is missing, locate the correct prepared kernel tree. The -C option enters that build system. M points back to the training source. The resulting .ko is a kernel module compiled for that build.`

:adfmt-bx00635e:`Stop after compilation`    :adfmt-x17354a:`The lesson built with Debian 6.1.0-50-amd64 development headers. No load or install step is needed. The computer’s module is not built for an ARM target.`

.. START:section:0:33

34 Inspect a running board without changing its role
====================================================

.. END:section:0:33

:adfmt-x142e40:`Run the included shell script on the Linux system you want to examine. It reads existing kernel information. It does not write role switches, mount filesystems or configure gadgets.`

| :adfmt-x17354a:`sh usb_inventory.sh`
| :adfmt-x17354a:`uname -r`
| :adfmt-x17354a:`ls /sys/bus/usb/devices/`
| :adfmt-x17354a:`ls /sys/class/udc/`
| :adfmt-x17354a:`ls /sys/class/usb_role/`
| :adfmt-x17354a:`ls /sys/class/typec/`

.. START:table:0:33:2

.. csv-table::
   :header: ":adfmt-bxffffff:`What you see`", ":adfmt-bxffffff:`What it supports`", ":adfmt-bxffffff:`What it cannot establish`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`usb1 or usb2 in USB sysfs`", ":adfmt-x142e40:`A logical root bus exists.`", ":adfmt-x142e40:`Which physical connector is free.`"
   ":adfmt-x142e40:`A path such as 1-2`", ":adfmt-x142e40:`A device was discovered on that route.`", ":adfmt-x142e40:`That every interface has a driver.`"
   ":adfmt-x142e40:`A driver link under 1-2:1.0`", ":adfmt-x142e40:`The interface is bound.`", ":adfmt-x142e40:`That all intended operations succeed.`"
   ":adfmt-x142e40:`A name in the udc class`", ":adfmt-x142e40:`Device controller registration.`", ":adfmt-x142e40:`That the host accepted a gadget.`"
   ":adfmt-x142e40:`data_role and power_role`", ":adfmt-x142e40:`Reported state when the provider exposes it.`", ":adfmt-x142e40:`Unmeasured current or signal quality.`"

.. END:table:0:33:2

Use optional tools when available
---------------------------------

.. START:code:0:33:4

.. code-block:: console

   $ lsusb -t
   $ dmesg | grep -Ei 'usb|xhci|musb|ci_hdrc|dwc3|typec'

.. END:code:0:33:4

.. START:code:0:33:5

.. code-block:: console

   $ lsusb -t shows a tree view, drivers and speed. The tool may be absent on a minimal image. Logs may be restricted. Bus numbers can change across boots. Compare controller paths and active ports before drawing conclusions.

.. END:code:0:33:5

:adfmt-bx00635e:`Interpret cautiously`    :adfmt-x17354a:`A fixed host port may have no software role switch. A missing class directory can also reflect a kernel build choice. If /proc/config.gz is missing, locate the exact build configuration on the development computer.`

.. START:section:0:34

35 Solve the opening problem
============================

.. END:section:0:34

:adfmt-x142e40:`A keyboard light turns on, but typing does nothing. Start at the first layer for which you lack evidence. Use an authorized keyboard and the intended host port. The observations below are examples, not captured board results.`

.. START:table:0:34:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Observed result`", ":adfmt-bxffffff:`Reasonable next check`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Light on, no host bus`", ":adfmt-x142e40:`Verify the active data role, controller, PHY, clocks and driver build. Power alone does not identify a host.`"
   ":adfmt-x142e40:`Host bus present, no connection event`", ":adfmt-x142e40:`Check the connector route, data-capable cable and intermediate hub. Observe whether another known-good device is detected.`"
   ":adfmt-x142e40:`Repeated resets or descriptor errors`", ":adfmt-x142e40:`Check cable integrity, power stability and the first reported error. The keyboard class driver may not have run yet.`"
   ":adfmt-x142e40:`Device visible, no interface driver`", ":adfmt-x142e40:`Inspect the interface class and confirm that the matching USB HID transport is available.`"
   ":adfmt-x142e40:`Interface bound, no typing in one application`", ":adfmt-x142e40:`Check the Linux input layer, application focus and access. Avoid changing electrical settings first.`"

.. END:table:0:34:1

Three questions to answer on your own
-------------------------------------

.. START:list:0:34:3

.. LIST_META: {"type": "enumerated", "head": "", "items": [":adfmt-x142e40:`Why can the Pollux configuration enable dual role while both ports are hosts? The build includes both paths. The board description selects host behavior for those two ports.`", ":adfmt-x142e40:`Why does the Lyra DWC3 name not prove 5 Gbit/s? Both supplied AM62 controller nodes limit the rate to USB high speed. The actual cable and peripheral can reduce it further.`", ":adfmt-x142e40:`Why can a device show up in lsusb while a serial application has no port? Device discovery can finish without a matching serial interface driver. The device might also implement a different class.`"]}

#. :adfmt-x142e40:`Why can the Pollux configuration enable dual role while both ports are hosts? The build includes both paths. The board description selects host behavior for those two ports.`
#. :adfmt-x142e40:`Why does the Lyra DWC3 name not prove 5 Gbit/s? Both supplied AM62 controller nodes limit the rate to USB high speed. The actual cable and peripheral can reduce it further.`
#. :adfmt-x142e40:`Why can a device show up in lsusb while a serial application has no port? Device discovery can finish without a matching serial interface driver. The device might also implement a different class.`

.. END:list:0:34:3

:adfmt-bx00635e:`Carry this forward`    :adfmt-x17354a:`For DOC17 record the board revision, connector, processor port, PHY, VBUS control and role evidence. DOC18 will use that map for host, gadget and troubleshooting exercises.`

.. START:section:0:35

36 Sources, verification and limits
===================================

.. END:section:0:35

:adfmt-x142e40:`Primary evidence comes from DOC16_USB_References.zip. All 1,095 source files matched the supplied checksums. The versions below are kernel Makefile base versions. Use each board’s own files because vendor patches can move functions and alter behavior.`

.. START:table:0:35:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Archive directory`", ":adfmt-bxffffff:`Source files`", ":adfmt-bxffffff:`Build evidence`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Segin • 5.10.76`", ":adfmt-x142e40:`263`", ":adfmt-x142e40:`No .config supplied. ChipIdea source inspected.`"
   ":adfmt-x142e40:`Wega • 5.15.82`", ":adfmt-x142e40:`242`", ":adfmt-x142e40:`No .config supplied. MUSB source inspected.`"
   ":adfmt-x142e40:`Pollux • 6.6.23`", ":adfmt-x142e40:`302`", ":adfmt-x142e40:`627 selected configuration entries. DWC3 and its i.MX8MP wrapper are built in.`"
   ":adfmt-x142e40:`Lyra • 6.1.46`", ":adfmt-x142e40:`288`", ":adfmt-x142e40:`590 selected entries. DWC3 and its AM62 wrapper are modular.`"

.. END:table:0:35:1

:adfmt-x142e40:`The 23 board source files shared with the DOC05 extract matched byte for byte. The four earlier compiled trees supplied the role and speed cross-checks. No new overlay was installed. The collector reported no missing required items. It does not provide a complete build tree.`

:adfmt-x142e40:`The Python decoder and shortened-record check ran successfully. The driver compiled on a Linux computer with 6.1 headers. The read-only inventory script ran on a computer without USB support enabled, so live hardware output was not verified.`

:adfmt-x142e40:`No PHYTEC kernel was built or booted. No module was loaded, accessory connected, voltage measured or USB traffic captured. Confirm the deployed image, board wiring, active role and negotiated speed before reporting a hardware result.`

Further reading
---------------

`USB-IF • USB 2.0 specification, especially chapters 5, 7, 8 and 9 <https://www.usb.org/document-library/usb-20-specification>`__

`USB-IF • Power Delivery overview <https://www.usb.org/usb-charger-pd>`__

`Linux • Host-side USB API <https://docs.kernel.org/driver-api/usb/usb.html>`__

`Linux • Gadget API <https://docs.kernel.org/driver-api/usb/gadget.html>`__

`Linux • Configfs gadget model <https://docs.kernel.org/usb/gadget_configfs.html>`__
