.. role:: adfmt-bx00635e

.. role:: adfmt-bx142e40

.. role:: adfmt-bxffffff

.. role:: adfmt-x142e40

.. role:: adfmt-x17354a

.. role:: adfmt-x445d70

.. _adfmt-bx142e40-usb-implementation-testing-and-debugging:

===========================================================
:adfmt-bx142e40:`USB implementation, testing and debugging`
===========================================================

.. START:section:0:0

.. END:section:0:0

:adfmt-x142e40:`A hands-on Linux board support package (BSP) guide. Start with a USB socket, follow the connection into the kernel and prove that a real application can exchange data.`

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 1. Each observation answers a different question.`

.. END:image:0:0:1

|

Your first experiment
=====================

:adfmt-x142e40:`A keyboard lights up, but no key reaches Linux. Should you change the Device Tree? First find out whether Linux noticed the keyboard. If it did, look for the driver. If the driver attached, check the input events. Each answer removes a possible cause.`

.. START:table:0:0:5

.. csv-table::
   :header: ":adfmt-bxffffff:`Pages`", ":adfmt-bxffffff:`Choose your route`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`2–6`", ":adfmt-x142e40:`Prepare the board, inspect the kernel and read the connection sequence.`"
   ":adfmt-x142e40:`7–10`", ":adfmt-x142e40:`Test a keyboard, flash drive or serial adapter. Practise with a simulated device.`"
   ":adfmt-x142e40:`11–16`", ":adfmt-x142e40:`Make the board appear to a Linux PC as a serial port or Ethernet adapter.`"
   ":adfmt-x142e40:`17–21`", ":adfmt-x142e40:`Measure speed, trace a transfer and interpret errors.`"
   ":adfmt-x142e40:`22–25`", ":adfmt-x142e40:`Run a board-specific check, find the source and record a result.`"

.. END:table:0:0:5

:adfmt-bx00635e:`Evidence`    :adfmt-x17354a:`The source findings come from the supplied four kernel trees. Terminal examples are illustrative unless labelled as offline results. Use your own port numbers and device names. No physical board was available for these tests.`

.. START:section:0:1

02 Choose the port and the two ends
===================================

.. END:section:0:1

:adfmt-x142e40:`The host discovers a device and starts transfers. A peripheral responds. Linux calls software that makes your board act as a peripheral a gadget. A socket shape alone cannot tell you which role the board supports.`

.. START:image:0:1:1

.. figure:: _images/selection-10.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 2. The machine running lsusb changes when you change the experiment.`

.. END:image:0:1:1

|

Before connecting anything
--------------------------

:adfmt-x142e40:`Use the schematic for your board revision. Find the connector reference, data pair, power switch and current protection. VBUS is the USB power line. Confirm who supplies it. A Type-C port can receive power while acting as a data host.`

:adfmt-x142e40:`Use a known data cable and a low-power test device. Keep a separate serial console so you can still read messages if the test port disconnects. Save the active boot image and board revision with your notes.`

.. START:table:0:1:6

.. csv-table::
   :header: ":adfmt-bxffffff:`Prompt in this guide`", ":adfmt-bxffffff:`Where to run the commands`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Board host`", ":adfmt-x142e40:`Linux on the embedded board with a test peripheral.`"
   ":adfmt-x142e40:`Board gadget`", ":adfmt-x142e40:`Linux on a board port confirmed to support device mode.`"
   ":adfmt-x142e40:`PC host`", ":adfmt-x142e40:`The Linux computer connected to the gadget. Use an isolated test connection.`"
   ":adfmt-x142e40:`Offline PC`", ":adfmt-x142e40:`Your development directory. No board is required.`"

.. END:table:0:1:6

.. START:warning:0:1:7

.. warning::

   :adfmt-x17354a:`Never join two forced VBUS sources or use a host-to-host Type-A cable. Disconnect a port that reports overcurrent. Investigate the supply and load before reconnecting.`

.. END:warning:0:1:7

.. START:section:0:2

03 Check the kernel that really booted
======================================

.. END:section:0:2

:adfmt-x142e40:`A source file shows what a kernel could do. Its build configuration tells you what was selected. The running system also needs the correct Device Tree, modules and any userspace tools.`

.. START:code:0:2:1

.. code-block:: console

   uname -r
   tr -d '\000' < /proc/device-tree/model; echo
   if [ -r /proc/config.gz ]; then
       zcat /proc/config.gz | grep -E 'CONFIG_USB_(MON|ACM|STORAGE|DWC3|GADGET|CONFIGFS)(=| )'
   fi
   ls "/lib/modules/$(uname -r)"
   command -v lsusb

.. END:code:0:2:1

:adfmt-x142e40:`If /proc/config.gz is unavailable, obtain the exact build configuration from the image build directory or /boot/config-$(uname -r) if provided. A missing file proves nothing about the setting.`

.. START:table:0:2:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Selected symbol`", ":adfmt-bxffffff:`Pollux`", ":adfmt-bxffffff:`Lyra`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`USB_DWC3 / USB_XHCI_HCD`", ":adfmt-x142e40:`y / y`", ":adfmt-x142e40:`m / m`"
   ":adfmt-x142e40:`USB_STORAGE / USB_UAS`", ":adfmt-x142e40:`y / y`", ":adfmt-x142e40:`m / off`"
   ":adfmt-x142e40:`USB_HID / USB_ACM`", ":adfmt-x142e40:`y / m`", ":adfmt-x142e40:`m / m`"
   ":adfmt-x142e40:`USB_SERIAL_CP210X / USB_SERIAL_CH341`", ":adfmt-x142e40:`m / off`", ":adfmt-x142e40:`m / off`"
   ":adfmt-x142e40:`USB_CONFIGFS / USB_F_ACM / USB_F_ECM`", ":adfmt-x142e40:`y / y / y`", ":adfmt-x142e40:`m / m / m`"
   ":adfmt-x142e40:`USB_MON / DYNAMIC_DEBUG`", ":adfmt-x142e40:`off / off`", ":adfmt-x142e40:`off / off`"
   ":adfmt-x142e40:`DEBUG_FS / USB_TEST`", ":adfmt-x142e40:`y / m`", ":adfmt-x142e40:`y / m`"

.. END:table:0:2:3

:adfmt-x142e40:`Add CONFIG_ before each symbol. y means built in. m means a module that must be available on the target. Off means disabled in that snapshot. lsmod lists loaded modules only. A built-in driver can work without appearing there.`

:adfmt-bx00635e:`Unknown`    :adfmt-x17354a:`Segin and Wega have no supplied .config. Check each running board. The Pollux and Lyra entries describe the supplied builds and may differ from a deployed image.`

.. START:section:0:3

04 Capture one clean connection
===============================

.. END:section:0:3

:adfmt-x142e40:`Board host. Start with the test device unplugged. Use two terminals. In the first terminal follow the kernel log and leave it running. If access is restricted, use an authorised root console.`

.. START:code:0:3:1

.. code-block:: console

   $ dmesg -w

.. END:code:0:3:1

:adfmt-x142e40:`In the second terminal capture a baseline, insert the test device once, wait for messages to settle and repeat the two lsusb commands.`

.. START:code:0:3:3

.. code-block:: console

   $ lsusb
   $ lsusb -t

.. END:code:0:3:3

An example from a single USB-to-serial connection
-------------------------------------------------

| :adfmt-x17354a:`usb 1-2: new full-speed USB device number 5 using xhci-hcd`
| :adfmt-x17354a:`usb 1-2: New USB device found, idVendor=10c4, idProduct=ea60`
| :adfmt-x17354a:`cp210x 1-2:1.0: cp210x converter detected`
| :adfmt-x17354a:`usb 1-2: cp210x converter now attached to ttyUSB0`

.. START:table:0:3:6

.. csv-table::
   :header: ":adfmt-bxffffff:`Clue`", ":adfmt-bxffffff:`What it tells you`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`1-2`", ":adfmt-x142e40:`Bus 1, root port 2. The same cable route often keeps this location across a reconnect.`"
   ":adfmt-x142e40:`Device number 5`", ":adfmt-x142e40:`A temporary address for this connection. It can change after unplugging.`"
   ":adfmt-x142e40:`10c4 and ea60`", ":adfmt-x142e40:`The vendor and product identifiers reported in the device descriptor. They help identify a matching driver.`"
   ":adfmt-x142e40:`1-2:1.0`", ":adfmt-x142e40:`Configuration 1 and interface 0 of the device. An interface describes a function the driver can claim.`"
   ":adfmt-x142e40:`ttyUSB0`", ":adfmt-x142e40:`A Linux serial port now exists. Data transfer still needs a test.`"

.. END:table:0:3:6

:adfmt-bx00635e:`If nothing changes`    :adfmt-x17354a:`Check that this machine is the host. Compare root hubs, inspect the live Device Tree and try the same cable and device on a known working host. Missing log lines alone do not establish a hardware fault.`

.. START:section:0:4

05 Read the USB tree from top to bottom
=======================================

.. END:section:0:4

.. START:code:0:4:0

.. code-block:: console

   lsusb lists devices. lsusb -t shows their position below the host controller. A root hub is Linux’s view of the ports managed by one host bus. An external hub adds another level.

.. END:code:0:4:0

.. START:image:0:4:1

.. figure:: _images/selection-35.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 3. A keyboard and a drive can share a hub while running at different rates.`

.. END:image:0:4:1

|

.. START:code:0:4:3

.. code-block:: bash

   # Example device on the second port of bus 1
   D=/sys/bus/usb/devices/1-2
   cat "$D/idVendor" "$D/idProduct" "$D/speed"
   for i in "$D":*; do
       [ -d "$i" ] || continue
       echo "$i"
       cat "$i/bInterfaceClass"
       readlink "$i/driver"
   done

.. END:code:0:4:3

:adfmt-x142e40:`Replace 1-2 with the actual location. In the drawing, use 1-2.1 for the keyboard. sysfs is a live view of kernel objects. The driver link on each interface identifies its owner. A combined device may have several such links.`

:adfmt-bx00635e:`Interpretation`    :adfmt-x17354a:`Class 03 normally identifies human input. Class 08 identifies mass storage. A blank driver field or absent link calls for a matching and probe check. Some interfaces are intentionally controlled by a userspace program.`

.. START:section:0:5

06 Follow enumeration into the driver
=====================================

.. END:section:0:5

:adfmt-x142e40:`Enumeration is the host learning what was connected. The first exchange uses endpoint zero, a control channel every USB device provides. A descriptor is a small record describing the device, its functions or its data channels.`

.. START:image:0:5:1

.. figure:: _images/selection-42.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 4. A simplified successful path. A failure can trigger retries.`

.. END:image:0:5:1

|

Read the Lyra kernel in this order
----------------------------------

.. START:table:0:5:4

.. csv-table::
   :header: ":adfmt-bxffffff:`File under drivers/usb`", ":adfmt-bxffffff:`What to look for`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`core/hub.c`", ":adfmt-x142e40:`Find hub_port_init() and usb_new_device() at line 2522. Initial descriptor reads and address handling happen before a class driver can help.`"
   ":adfmt-x142e40:`core/message.c`", ":adfmt-x142e40:`usb_set_configuration() at line 1957 activates the selected configuration and handles its interfaces.`"
   ":adfmt-x142e40:`core/driver.c`", ":adfmt-x142e40:`usb_probe_interface() begins at line 318. The call at line 396 gives the driver the interface and matching ID.`"
   ":adfmt-x142e40:`class/cdc-acm.c`", ":adfmt-x142e40:`acm_probe() at line 1142 handles a matching communications interface and prepares a serial service.`"

.. END:table:0:5:4

:adfmt-x142e40:`A probe is the setup function Linux calls after a possible match. A match can still fail if the driver cannot find the expected endpoints or allocate resources.`

:adfmt-bx00635e:`Decision`    :adfmt-x17354a:`If you see “device descriptor read/64, error -71”, work on the early link first. Loading a serial driver cannot repair a descriptor exchange that never completed.`

.. START:section:0:6

07 Test a keyboard or mouse
===========================

.. END:section:0:6

:adfmt-x142e40:`Board host. Use a spare keyboard or mouse. Human Interface Device (HID) is the standard for many input devices. The USB transport gets reports into Linux. The input subsystem turns them into events for applications.`

.. START:image:0:6:1

.. figure:: _images/selection-50.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 5. A visible keyboard can still fail at a later layer.`

.. END:image:0:6:1

|

.. START:code:0:6:3

.. code-block:: console

   lsusb -t
   cat /proc/bus/input/devices
   ls -l /dev/input/by-id 2>/dev/null
   evtest

.. END:code:0:6:3

:adfmt-x142e40:`Find the new device’s Name and Handlers entries. If the device list says event4, select that entry in evtest. On a small image, evtest and the by-id links may be absent. Use the matching input tools from your image build.`

What should I see?
------------------

| :adfmt-x17354a:`EV_KEY   KEY_A   1`
| :adfmt-x17354a:`EV_KEY   KEY_A   0`

:adfmt-x142e40:`This shortened example shows a press followed by release. Value 2 means repeat. A relative mouse can report REL_X and REL_Y. Stop with Ctrl+C. If the events are correct but a graphical application is silent, check focus, permissions and input routing.`

:adfmt-x142e40:`For the driver entry point search drivers/hid/usbhid/hid-core.c for usbhid_probe. Inspect CONFIG_USB_HID and the HID driver for that particular device. On Lyra the supplied USB HID transport is modular.`

:adfmt-bx00635e:`Privacy`    :adfmt-x17354a:`Use only deliberate test keys. Never type credentials during input testing or USB capture. Stop recording before normal use resumes.`

.. START:section:0:7

08 Test a flash drive without writing to it
===========================================

.. END:section:0:7

:adfmt-x142e40:`Board host. Use a spare drive with a known small file and a recorded SHA-256 checksum. Compare the block device list before and after insertion. A block device is how Linux presents storage as a numbered sequence of data blocks.`

.. START:code:0:7:1

.. code-block:: console

   $ lsusb -t
   $ lsblk -o NAME,TRAN,SIZE,FSTYPE,MOUNTPOINT,MODEL
   $ ls -l /dev/disk/by-id/usb-* 2>/dev/null

.. END:code:0:7:1

.. START:image:0:7:2

.. figure:: _images/selection-62.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 6. A drive must pass several checks before its files can be opened.`

.. END:image:0:7:2

|

:adfmt-x142e40:`If the test volume is already mounted, use its existing path. Otherwise, on a controlled board use a known FAT test partition and an empty mount point. Replace the example path after confirming its size and identity. Run each step only after the previous step succeeds.`

.. START:code:0:7:5

.. code-block:: bash

   part=/dev/sdb1    # example only
   m=$(mktemp -d)
   mount -t vfat -o ro,nosuid,nodev,noexec "$part" "$m"
   sha256sum "$m/usb-check.bin"
   umount "$m"
   rmdir "$m"

.. END:code:0:7:5

:adfmt-x142e40:`The hash must match the original file. Unmount only a mount you created. Do not unplug until the unmount succeeds. If no partition appears, inspect the log and partition layout before assuming a filesystem problem.`

:adfmt-bx00635e:`Driver trail`    :adfmt-x17354a:`Lyra storage/usb.c under drivers/usb uses usb_stor_probe1 and usb_stor_probe2. Pollux also enables UAS, a different transport. For disk creation see drivers/scsi/sd.c. Never format a drive to diagnose detection.`

.. START:section:0:8

09 Test a USB-to-UART adapter
=============================

.. END:section:0:8

:adfmt-x142e40:`Board host. A USB-to-UART bridge converts USB data into asynchronous serial signals. A CP210x or FTDI bridge commonly creates ttyUSB nodes. USB CDC ACM devices usually create ttyACM nodes. These are different driver families.`

.. START:table:0:8:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Observed interface`", ":adfmt-bxffffff:`Check in the supplied builds`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`CP210x`", ":adfmt-x142e40:`CONFIG_USB_SERIAL_CP210X is modular on both Pollux and Lyra. Inspect drivers/usb/serial/cp210x.c.`"
   ":adfmt-x142e40:`FTDI`", ":adfmt-x142e40:`USB_SERIAL_FTDI_SIO is built into Pollux and modular on Lyra.`"
   ":adfmt-x142e40:`CH340 / CH341`", ":adfmt-x142e40:`USB_SERIAL_CH341 is disabled on both. Confirm the actual ID and driver support before changing the build.`"
   ":adfmt-x142e40:`CDC ACM`", ":adfmt-x142e40:`USB_ACM is modular on both. Check drivers/usb/class/cdc-acm.c.`"

.. END:table:0:8:1

Perform a local loopback
------------------------

:adfmt-x142e40:`Use an isolated, documented TTL adapter with no target attached. With the adapter unplugged, connect only its TX output to its RX input as specified by its manual. Leave power pins disconnected. Reconnect and confirm the new serial node is unused.`

.. START:code:0:8:4

.. code-block:: bash

   P=/dev/ttyUSB0
   stty -F "$P" 115200 raw -echo -crtscts
   # Terminal 1, start this first
   timeout 10 cat "$P"
   # Terminal 2, within ten seconds
   printf 'USB18-loop\n' > /dev/ttyUSB0

.. END:code:0:8:4

:adfmt-x142e40:`The reader should show USB18-loop once. The timeout ends the reader even on success. A repeated string suggests echo. For a separate UART target both ends must agree on baud rate, framing and flow control.`

.. START:warning:0:8:6

.. warning::

   :adfmt-x17354a:`Do not connect an RS-232 or RS-485 interface to TTL pins. Confirm the adapter pinout and voltage levels before any external connection. A local loopback verifies the bridge, not the remote device.`

.. END:warning:0:8:6

.. START:section:0:9

10 Practise finding a missing driver
====================================

.. END:section:0:9

Exercise A • Run on your PC without hardware
--------------------------------------------

:adfmt-x142e40:`Extract the guide. From the DOC18_USB directory run the following command with Python 3 and a POSIX shell available.`

.. START:code:0:9:2

.. code-block:: console

   $ python3 usb_lab.py

.. END:code:0:9:2

:adfmt-x142e40:`The program creates temporary, simulated sysfs entries. It starts with a root hub, adds an input device, then links the interface to a simulated driver. The same shell helper reads each stage.`

.. START:code:0:9:4

.. code-block:: bash

   +1-2 abcd:1234 speed=12 Mb/s config=1
   +  1-2:1.0 class=03 driver=unbound-or-hidden
   -  1-2:1.0 class=03 driver=unbound-or-hidden
   +  1-2:1.0 class=03 driver=usbhid

.. END:code:0:9:4

:adfmt-x142e40:`These selected lines are from the offline run. A plus is an added line. A minus is a removed line. The USB identity did not change. The interface acquired an owner. The final PASS checks the helper against simulated input.`

Exercise B • Repeat on the board
--------------------------------

| :adfmt-x17354a:`sh usb_snapshot.sh > before.txt`
| :adfmt-x17354a:`# Insert the test device and wait for discovery`
| :adfmt-x17354a:`sh usb_snapshot.sh > after.txt`
| :adfmt-x17354a:`diff -u before.txt after.txt`

:adfmt-x142e40:`Use a writable directory. A difference makes diff return status 1, which is expected here. The helper reads device and interface attributes, role switches and device controllers. A dash means the attribute was unavailable.`

:adfmt-bx00635e:`What to conclude`    :adfmt-x17354a:`An absent driver link can mean an unbound interface, a hidden link or a device that disappeared during sampling. Confirm with the log. A device still needs its functional test after the link appears.`

.. START:section:0:10

11 Prepare a board to act as a gadget
=====================================

.. END:section:0:10

:adfmt-x142e40:`Use a board port confirmed for peripheral operation and an independent Linux PC as host. A USB Device Controller (UDC) handles the peripheral end. A gadget function supplies a service such as serial communication. ConfigFS lets you assemble functions through directories and files.`

.. START:code:0:10:1

.. code-block:: bash

   # Board gadget, authorised root shell
   ls /sys/class/udc
   ls /sys/class/usb_role
   for f in /sys/class/usb_role/*/role; do
       [ -r "$f" ] && cat "$f"
   done
   grep ' configfs ' /proc/mounts

.. END:code:0:10:1

:adfmt-x142e40:`If the UDC list is empty, check device role, controller support and probe logs. Some controllers register a UDC only after the host cable is present. A fixed peripheral may expose no role switch at all.`

Prepare ConfigFS once
---------------------

| :adfmt-x17354a:`# Only when libcomposite is a module and not yet loaded`
| :adfmt-x17354a:`modprobe libcomposite`
| :adfmt-x17354a:`# Only when configfs is not already mounted`
| :adfmt-x17354a:`mount -t configfs none /sys/kernel/config`
| :adfmt-x17354a:`ls /sys/kernel/config/usb_gadget`

:adfmt-x142e40:`Use the actual mount directory. Confirm the running build supports USB_GADGET, USB_CONFIGFS and USB_CONFIGFS_ACM or USB_CONFIGFS_ECM. A modular build needs its matching function modules installed.`

:adfmt-bx00635e:`Stop if occupied`    :adfmt-x17354a:`Inspect /sys/class/udc/*/function and any existing gadget UDC files. A service, a legacy gadget or a recovery tool may own the port. Do not unbind it. Use a free test controller and a fresh gadget name.`

:adfmt-bx00635e:`Reference choice`    :adfmt-x17354a:`Lyra USB0 is a candidate when its negotiated role is device. Both selected Pollux RDK controllers request host. Gadget support in a build alone cannot change their wiring or policy.`

.. START:section:0:11

12 Create a serial gadget with ConfigFS
=======================================

.. END:section:0:11

:adfmt-x142e40:`Board gadget. Work in one root shell. Set VID and PID to a USB vendor and product ID pair assigned for this lab, in 0xNNNN form. Set U to the exact free controller name from page 11. Enter one command at a time and stop on any error.`

.. START:code:0:11:1

.. code-block:: bash

   # Prompt for real values instead of copying example IDs
   printf 'Vendor ID? '; read -r VID
   printf 'Product ID? '; read -r PID
   printf 'Free UDC name? '; read -r U
   G=/sys/kernel/config/usb_gadget/doc18
   ls -d "/sys/class/udc/$U"
   mkdir "$G"
   printf '%s\n' "$VID" > "$G/idVendor"
   printf '%s\n' "$PID" > "$G/idProduct"
   mkdir "$G/configs/c.1"
   mkdir "$G/functions/acm.lab"
   ln -s "$G/functions/acm.lab" "$G/configs/c.1/acm.lab"
   cat "$G/functions/acm.lab/port_num"

.. END:code:0:11:1

.. START:image:0:11:2

.. figure:: _images/selection-99.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 7. The link makes a function part of the configuration offered to the host.`

.. END:image:0:11:2

|

:adfmt-x142e40:`Use only a nonempty, verified UDC name. mkdir must create a new doc18 directory. If it already exists, stop. The acm prefix selects the serial function. The suffix lab names this instance. Configuration 1 can now offer that service.`

:adfmt-bx00635e:`Before binding`    :adfmt-x17354a:`Use an approved lab power budget. Check configs/c.1/MaxPower in milliamps and bmAttributes against the actual board power design. Do not advertise a self-powered device or a current requirement that the hardware cannot meet.`

.. START:section:0:12

13 Bind the gadget and exchange text
====================================

.. END:section:0:12

:adfmt-x142e40:`Connect the correct board port to the PC. In the same board shell, write the selected controller name last. This lets the host discover the assembled gadget.`

.. START:code:0:12:1

.. code-block:: console

   printf '%s\n' "$U" > "$G/UDC"
   cat "$G/UDC"
   cat "/sys/class/udc/$U/state"
   cat "/sys/class/udc/$U/current_speed"

.. END:code:0:12:1

:adfmt-x142e40:`A configured state means the host selected a configuration. On the PC look for a new lsusb entry and cdc_acm in the kernel log. Use the actual new ttyACM number. On the board choose ttyGS followed by the port_num from page 12.`

.. START:image:0:12:3

.. figure:: _images/selection-107.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 8. The two filenames refer to opposite ends of the same USB serial link.`

.. END:image:0:12:3

|

| :adfmt-x17354a:`# PC, open the reader first`
| :adfmt-x17354a:`stty -F /dev/ttyACM0 raw -echo`
| :adfmt-x17354a:`timeout 15 cat /dev/ttyACM0`
| :adfmt-x17354a:`# Board, within 15 seconds`
| :adfmt-x17354a:`stty -F /dev/ttyGS0 raw -echo`
| :adfmt-x17354a:`printf 'board-to-PC\\n' > /dev/ttyGS0`

:adfmt-x142e40:`Now start timeout 15 cat /dev/ttyGS0 on the board and immediately send printf "PC-to-board\\n" > /dev/ttyACM0 on the PC. Keep the PC port open in a serial terminal if the board waits for the host to open it. Disable local echo.`

:adfmt-bx00635e:`Pass condition`    :adfmt-x17354a:`Each reader sees the exact text from the other machine once. The host and board numbers need not match. This virtual serial test does not exercise a physical UART pin.`

.. START:section:0:13

14 Switch the lab to USB Ethernet
=================================

.. END:section:0:13

:adfmt-x142e40:`Ethernet Control Model (ECM) makes the two ends appear as network interfaces. Use a Linux host for this test. Stop both serial applications first. Keep the independent board console open.`

Board gadget • change only the lab you created
----------------------------------------------

.. START:code:0:13:2

.. code-block:: bash

   # Confirm G is the doc18 gadget and U is your test controller
   echo "$G" "$U"
   cat "$G/UDC"
   printf '\n' > "$G/UDC"
   unlink "$G/configs/c.1/acm.lab"
   rmdir "$G/functions/acm.lab"
   mkdir "$G/functions/ecm.lab"
   cat "$G/functions/ecm.lab/ifname"
   ln -s "$G/functions/ecm.lab" "$G/configs/c.1/ecm.lab"

.. END:code:0:13:2

:adfmt-x142e40:`An empty line releases the UDC. Removing the link takes the function out of the configuration. Removing the function then releases its resources. Confirm the ECM product identity with your lab and update idProduct while unbound if a separate PID is assigned.`

.. START:code:0:13:4

.. code-block:: console

   printf '%s\n' "$U" > "$G/UDC"
   cat "$G/functions/ecm.lab/ifname"
   ip -br link

.. END:code:0:13:4

.. START:image:0:13:5

.. figure:: _images/selection-118.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 9. Identify the interfaces on both machines before assigning addresses.`

.. END:image:0:13:5

|

:adfmt-x142e40:`PC host. Compare ip -br link before and after binding. Confirm the new interface with lsusb -t or the driver link under /sys/class/net. Its name may depend on the host naming policy. If enumeration succeeds but no interface appears, inspect cdc_ether and usbnet.`

.. START:section:0:14

15 Prove connectivity and clean up
==================================

.. END:section:0:14

:adfmt-x142e40:`Use only the newly created, isolated network interfaces. Check ip address and ip route on both ends. The example uses a private test subnet. Choose another unused range if it overlaps. Do not change the interface carrying your console or default route.`

.. START:code:0:14:1

.. code-block:: bash

   # Board, in the original shell
   B=$(cat "$G/functions/ecm.lab/ifname")
   ip link show dev "$B"
   ip link set dev "$B" up
   ip addr add 192.168.77.2/30 dev "$B"
   # PC, in a separate privileged terminal
   printf 'New PC USB network interface? '; read -r H
   ip link show dev "$H"
   ip link set dev "$H" up
   ip addr add 192.168.77.1/30 dev "$H"
   ping -I "$H" -c 4 192.168.77.2

.. END:code:0:14:1

:adfmt-x142e40:`The /30 prefix puts .1 and .2 on a small network. No gateway is required. Four replies show that IP packets went out and came back. If they fail, check link state, addresses, ip neigh, routing and firewall policy. Do not disable the firewall to test.`

Remove only what you added
--------------------------

.. START:code:0:14:4

.. code-block:: bash

   # PC first
   ip addr del 192.168.77.1/30 dev "$H"
   # Board, after stopping all tests
   ip addr del 192.168.77.2/30 dev "$B"
   printf '\n' > "$G/UDC"
   unlink "$G/configs/c.1/ecm.lab"
   rmdir "$G/functions/ecm.lab"
   rmdir "$G/configs/c.1"
   rmdir "$G"

.. END:code:0:14:4

:adfmt-bx00635e:`Serial only`    :adfmt-x17354a:`If you stopped after page 13, close the serial tools and run the board cleanup starting at the empty-line write, replacing ecm.lab with acm.lab. Never remove another gadget or unmount a shared ConfigFS.`

.. START:section:0:15

16 Debug a role change that never happens
=========================================

.. END:section:0:15

:adfmt-x142e40:`A role switch reports whether the controller currently acts as host, device or neither. OTG means On-The-Go. A Device Tree entry saying otg describes capability. The role at a given moment depends on the connection and platform policy.`

.. START:image:0:15:1

.. figure:: _images/selection-130.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 10. Lyra USB0 has a control path in addition to the USB data connection.`

.. END:image:0:15:1

|

.. START:code:0:15:3

.. code-block:: bash

   # Read on the board before and after a supported connection
   for f in /sys/class/typec/port*/data_role \
            /sys/class/typec/port*/power_role \
            /sys/class/usb_role/*/role; do
       [ -r "$f" ] && echo "$f $(cat "$f")"
   done
   ls /sys/class/udc
   dmesg | grep -Ei 'tps659|dwc3|typec|role|vbus'

.. END:code:0:15:3

:adfmt-x142e40:`A Type-C role file can list choices with the current value in brackets. Read data and power separately. A power sink receives power. That fact alone does not identify the USB data role.`

Trace Lyra in the supplied source
---------------------------------

:adfmt-x142e40:`The RDK source studied in DOC17 excludes the interrupt block for the Type-C client. In drivers/usb/typec/tipd/core.c the driver checks client->irq near line 846 and schedules polling when necessary. Find usb_role_switch_set_role at line 222 and the DWC3 callback in drivers/usb/dwc3/drd.c.`

:adfmt-bx00635e:`Do not force the role`    :adfmt-x17354a:`Use a supported cable and partner. Check the port controller driver and its power policy before attempting role overrides. A missing sysfs class is inconclusive on platforms without a registered switch.`

.. START:section:0:16

17 Measure speed without confusing the units
============================================

.. END:section:0:16

:adfmt-x142e40:`The speed field describes the negotiated signalling rate. Throughput describes useful data moved over time. Divide bits by eight to get bytes. Protocol traffic, bus sharing, software and the device reduce the useful rate.`

.. START:image:0:16:1

.. figure:: _images/selection-139.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 11. Relative raw rates on a linear scale. The smallest bar is barely visible.`

.. END:image:0:16:1

|

Measure the isolated ECM link before cleanup
--------------------------------------------

| :adfmt-x17354a:`# Board, listen for one test on the lab address`
| :adfmt-x17354a:`iperf3 -s -1 -B 192.168.77.2`
| :adfmt-x17354a:`# PC`
| :adfmt-x17354a:`iperf3 -c 192.168.77.2 -B 192.168.77.1 -t 10`

:adfmt-x142e40:`Restart the one-shot server and add -R to the client command to reverse direction. Repeat each direction three times with the same cable. Record the receiver rate, retransmissions, CPU load and negotiated link speed. Leave the test service stopped afterwards.`

:adfmt-x142e40:`Example calculation. Receiving 240 million bytes in 10 seconds gives 24 MB/s or 192 Mb/s. That is an application measurement. A 480 Mb/s link has a raw ceiling of 60 MB/s before overhead. This example is not a board benchmark.`

:adfmt-bx00635e:`Check the design`    :adfmt-x17354a:`Both selected Lyra ports are limited to high-speed in the reference tree. A 480M result is consistent with that limit. On a SuperSpeed design inspect cable, hub, lane routing and PHY before assuming a software fault.`

.. START:section:0:17

18 Capture one transfer with usbmon
===================================

.. END:section:0:17

:adfmt-x142e40:`usbmon records requests between USB software and a host controller. A USB Request Block (URB) describes a transfer. Capturing on the host shows submissions and completions. It cannot show analogue signal quality or every electrical retry.`

:adfmt-bx00635e:`Build finding`    :adfmt-x17354a:`USB_MON is disabled in the supplied Pollux and Lyra configurations. For a gadget experiment, capture on the Linux PC if its kernel supports usbmon. To observe the board acting as host, enable USB_MON in that board’s debug build.`

| :adfmt-x17354a:`# Host, privileged lab shell`
| :adfmt-x17354a:`lsusb -t`
| :adfmt-x17354a:`# If usbmon was built as a module`
| :adfmt-x17354a:`modprobe usbmon`
| :adfmt-x17354a:`# Only if debugfs is not mounted and lab policy permits`
| :adfmt-x17354a:`mount -t debugfs none /sys/kernel/debug`
| :adfmt-x17354a:`ls /sys/kernel/debug/usb/usbmon`

:adfmt-x142e40:`Choose a dedicated test bus containing no unrelated traffic. If the test device is on bus 1, the text stream is 1u. Start a short capture, then perform one known transfer in another terminal. Do not use the all-bus stream for this exercise.`

.. START:code:0:17:4

.. code-block:: bash

   umask 077
   log=$(mktemp)
   timeout 5 cat /sys/kernel/debug/usb/usbmon/1u > "$log"
   head "$log"

.. END:code:0:17:4

:adfmt-x142e40:`The timeout is deliberate. If you mounted debugfs exclusively for this exercise, unmount it after all readers have stopped and after confirming no other service needs it. Remove your private recording after review.`

:adfmt-bx00635e:`Privacy`    :adfmt-x17354a:`A bus capture can contain keystrokes, files or network data. Use only synthetic test data. If the bus is shared with sensitive devices, skip capture. Never publish raw USB traces without reviewing them.`

.. START:section:0:18

19 Read a trace in text and Wireshark
=====================================

.. END:section:0:18

A simplified usbmon text example
--------------------------------

.. START:code:0:18:1

.. code-block:: bash

   a100 1000000 S Bo:1:005:2 -115 4 = 50494e47
   a100 1000250 C Bo:1:005:2 0 4 >

.. END:code:0:18:1

:adfmt-x142e40:`This constructed example sends four bytes, PING. The first field pairs the same request in both lines. The timestamp difference is 250 microseconds. That interval includes software time and is not the physical propagation delay.`

.. START:table:0:18:3

.. csv-table::
   :header: ":adfmt-bxffffff:`Field`", ":adfmt-bxffffff:`Meaning`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`S and C`", ":adfmt-x142e40:`The driver submitted a request. Later the host controller reported its completion. E can report a submission error.`"
   ":adfmt-x142e40:`Bo`", ":adfmt-x142e40:`Bulk OUT, from the host to the device. Bi is bulk IN. Ci and Co are control requests.`"
   ":adfmt-x142e40:`1:005:2`", ":adfmt-x142e40:`Bus 1, current device address 5, endpoint 2. Rediscover the address after reconnecting.`"
   ":adfmt-x142e40:`-115 then 0`", ":adfmt-x142e40:`In progress at submission is common. The completion reports success. Check the actual length too.`"
   ":adfmt-x142e40:`4`", ":adfmt-x142e40:`Four bytes requested and four completed in this example.`"

.. END:table:0:18:3

Wireshark on the Linux host
---------------------------

:adfmt-x142e40:`Use approved capture permissions. Choose the matching usbmon interface, such as usbmon1. Start capture, send one short test string and stop. Use the display filter below with the current address. A display filter does not limit what was recorded.`

.. START:code:0:18:6

.. code-block:: bash

   usb.bus_id == 1 && usb.device_address == 5

.. END:code:0:18:6

:adfmt-x142e40:`Select a submission and inspect its linked response, transfer type, endpoint, status and data length. A device-address filter can hide the first transactions at address zero. Review the isolated bus without that filter when studying enumeration.`

:adfmt-bx00635e:`Source`    :adfmt-x17354a:`In drivers/usb/mon, mon_main.c handles the monitor core, mon_text.c provides text output and mon_bin.c supports binary readers. For the field definitions see Documentation/usb/usbmon.rst.`

.. START:section:0:19

20 Turn on a small amount of driver logging
===========================================

.. END:section:0:19

:adfmt-x142e40:`Dynamic debug lets you switch selected debug messages on while the kernel runs. It only controls sites compiled with the necessary support. Both supplied Pollux and Lyra configurations disable DYNAMIC_DEBUG and DYNAMIC_DEBUG_CORE.`

Check the running host first
----------------------------

.. START:code:0:19:2

.. code-block:: bash

   ctl=/proc/dynamic_debug/control
   [ -r "$ctl" ] || ctl=/sys/kernel/debug/dynamic_debug/control
   grep 'drivers/usb/core/hub.c:' "$ctl" | head

.. END:code:0:19:2

:adfmt-x142e40:`If neither file is readable, check permissions, debugfs availability and the running configuration. Use ordinary dmesg messages if unavailable. For a development build, enable CONFIG_DYNAMIC_DEBUG and verify the control file after boot.`

:adfmt-x142e40:`Select one function that appears in your listing. The example uses hub_port_init. Check that no matching entry already has the print flag p. If another developer has logging enabled, leave those settings alone.`

.. START:code:0:19:5

.. code-block:: console

   grep 'hub_port_init' "$ctl"
   # Only for an initially disabled site, as root
   printf '%s\n' 'func hub_port_init +p' > "$ctl"
   # Reproduce once with dmesg -w in another terminal
   printf '%s\n' 'func hub_port_init -p' > "$ctl"

.. END:code:0:19:5

:adfmt-x142e40:`The plus enables printing and the minus disables it again. If no messages appear, confirm that the function has debug call sites in this build and that the connection reached that code. Excessive logging can change timing.`

When no debug build is available
--------------------------------

.. START:code:0:19:8

.. code-block:: console

   grep -nF 'device descriptor read/64' \
     Lyra/drivers/usb/core/hub.c

.. END:code:0:19:8

:adfmt-x142e40:`Run this last command on the PC from the extracted DOC18 reference directory. Inspect the surrounding retry and error path. Use the search text without the varying bus number and timestamp.`

.. START:section:0:20

21 Interpret errors at the right stage
======================================

.. END:section:0:20

:adfmt-x142e40:`A negative number is a kernel error code. The same code can have several causes. Save the earliest error, the port path and the operation that failed. Later messages often report that retries were exhausted.`

.. START:table:0:20:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Code`", ":adfmt-bxffffff:`Meaning in context`", ":adfmt-bxffffff:`Next controlled check`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`−71 EPROTO`", ":adfmt-x142e40:`Protocol error or missing response.`", ":adfmt-x142e40:`Try a verified short cable and device. Check power and the route through hubs.`"
   ":adfmt-x142e40:`−84 EILSEQ`", ":adfmt-x142e40:`Data integrity or response error.`", ":adfmt-x142e40:`Compare the same device on another host and inspect signal quality if repeatable.`"
   ":adfmt-x142e40:`−110 ETIMEDOUT`", ":adfmt-x142e40:`The expected operation did not finish in time.`", ":adfmt-x142e40:`Identify the request. Check readiness, reset timing, firmware and power.`"
   ":adfmt-x142e40:`−32 EPIPE`", ":adfmt-x142e40:`A completion may mean a stalled endpoint. Submission can mean a wrong pipe type.`", ":adfmt-x142e40:`Check the request, direction and endpoint descriptor before retrying.`"
   ":adfmt-x142e40:`−19 ENODEV`", ":adfmt-x142e40:`Device or bus disappeared or is unavailable.`", ":adfmt-x142e40:`Check disconnect order and refresh the device path.`"
   ":adfmt-x142e40:`−108 ESHUTDOWN`", ":adfmt-x142e40:`Endpoint, device or controller shut down.`", ":adfmt-x142e40:`Check role changes, unplug and controller shutdown.`"
   ":adfmt-x142e40:`−75 EOVERFLOW`", ":adfmt-x142e40:`More data arrived than the transfer expected.`", ":adfmt-x142e40:`Compare requested length with the device response.`"

.. END:table:0:20:1

Worked example • a flash drive never appears
--------------------------------------------

:adfmt-x142e40:`A descriptor read fails several times, followed by “unable to enumerate USB device”. There is no vendor ID. The host has not reached storage driver matching. Try a known good device on this port, then the original drive on another host. Record which combination changes the result.`

:adfmt-bx00635e:`Source`    :adfmt-x17354a:`Lyra drivers/usb/core/hub.c reports the 64-byte read failure at line 4871, address failure at 4893 and final enumeration failure at 5406. See Documentation/driver-api/usb/error-codes.rst for submission and completion differences.`

.. START:section:0:21

22 Run the correct test on each board
=====================================

.. END:section:0:21

:adfmt-x142e40:`Use the selected DOC17 reference tree as a starting point. Match the physical connector to its controller using the schematic before connecting anything. Check the running tree if your image uses a different revision or overlay.`

.. START:table:0:21:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Reference target`", ":adfmt-bxffffff:`First experiment and source entry`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Segin · i.MX6UL 5.10.76`", ":adfmt-x142e40:`Use usbotg2 as a host with a spare keyboard. Check the root bus and the new HID interface. For usbotg1, confirm the ID route and actual role. Start at chipidea/ci_hdrc_imx.c, line 318.`"
   ":adfmt-x142e40:`Wega · AM335x 5.15.82`", ":adfmt-x142e40:`USB1 is set to host. Test a known flash drive and follow it into the storage layer. USB0 inherits OTG. Start at musb/musb_dsps.c, line 862.`"
   ":adfmt-x142e40:`Pollux · i.MX8MP 6.6.23`", ":adfmt-x142e40:`Both DWC3 children request host. Compare the Type-A route with the onboard hub route. Check whether the hub itself appears before testing its ports. Start at dwc3/dwc3-imx8mp.c, line 190.`"
   ":adfmt-x142e40:`Lyra · AM625 6.1.46`", ":adfmt-x142e40:`USB1 is host. Test a CP210x bridge there. USB0 uses a role switch. Check the negotiated device role before the ACM lab. Start at dwc3/dwc3-am62.c, line 174.`"

.. END:table:0:21:1

:adfmt-x142e40:`Paths in the table start at drivers/usb. These functions initialise the platform controller. The separate driver for a connected keyboard, bridge or disk normally appears later.`

.. START:image:0:21:3

.. figure:: _images/selection-185.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 12. Find the first missing object instead of changing several settings.`

.. END:image:0:21:3

|

:adfmt-bx00635e:`Build check`    :adfmt-x17354a:`Use the running kernel release from page 3. In particular, the supplied Lyra tree is 6.1.46. Source line numbers and configuration must be rechecked on a different release.`

.. START:section:0:22

23 Advanced lab • usbtest and testusb
=====================================

.. END:section:0:22

:adfmt-x142e40:`These names are easy to confuse. usbtest is a kernel interface driver. testusb is a userspace program that asks that driver to run numbered tests. A compatible test peripheral with the expected endpoints or firmware is required.`

.. START:image:0:22:1

.. figure:: _images/selection-190.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 13. Run this only with an isolated, supported USB test fixture.`

.. END:image:0:22:1

|

.. START:code:0:22:3

.. code-block:: bash

   # PC, from the extracted DOC18 source reference directory
   cc -O2 -pthread Lyra/tools/usb/testusb.c -o testusb
   # On a compatible host with a dedicated fixture only
   # Replace the bus and address after confirming Driver=usbtest
   ./testusb -D /dev/bus/usb/001/005 -t 0 -c 1

.. END:code:0:22:3

:adfmt-x142e40:`Compile on the machine that will run the program or use its matching SDK. A desktop binary cannot normally run on an ARM board. Confirm the fixture is recognised by the tool and the correct interface is bound. Never substitute a production disk, keyboard or modem.`

.. START:table:0:22:5

.. csv-table::
   :header: ":adfmt-bxffffff:`Option or case`", ":adfmt-bxffffff:`Meaning in the supplied Lyra code`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`-D and -c`", ":adfmt-x142e40:`Select one device path and the iteration count. Check the address again after reconnecting.`"
   ":adfmt-x142e40:`-t 0`", ":adfmt-x142e40:`Case 0 in drivers/usb/misc/usbtest.c at line 2205 is a no-operation request. Success alone says nothing about throughput.`"
   ":adfmt-x142e40:`Tests 1 and 2`", ":adfmt-x142e40:`The next two cases use bulk OUT and IN. Only consider them with documented compatible sink and source firmware.`"

.. END:table:0:22:5

:adfmt-bx00635e:`Verified offline`    :adfmt-x17354a:`The Segin, Wega and Lyra testusb sources compiled on the development PC. No fixture test was run. Pollux lacks tools/usb/testusb.c in the archive, although its configuration selects USB_TEST as a module.`

.. START:section:0:23

24 Work through a failure systematically
========================================

.. END:section:0:23

Example • a bridge appears but there is no ttyUSB0
--------------------------------------------------

:adfmt-x142e40:`On Lyra, suppose a new USB device appears in lsusb and the interface has no driver link. The bridge is labelled CH340. Before changing the board files, identify the USB ID, the interface and the running build.`

.. START:code:0:23:2

.. code-block:: bash

   # Replace 1-2:1.0 with the observed interface
   I=/sys/bus/usb/devices/1-2:1.0
   cat "$I/modalias"
   readlink "$I/driver"
   ls -l /dev/ttyUSB* /dev/ttyACM*
   modinfo ch341

.. END:code:0:23:2

:adfmt-x142e40:`The modalias is a matching string used to find drivers. modinfo needs the matching module metadata. A failed lookup alone does not rule out built-in support. The supplied Lyra configuration explicitly disables CH341. Confirm the running configuration before rebuilding.`

.. START:image:0:23:4

.. figure:: _images/selection-201.png
   :width: 80%
   :align: center

   :adfmt-x445d70:`Figure 14. A useful comparison changes one variable at a time.`

.. END:image:0:23:4

|

:adfmt-x142e40:`If the ID is supported, enable CONFIG_USB_SERIAL and CONFIG_USB_SERIAL_CH341 in the board’s saved kernel configuration. Build and deploy the matching kernel and modules using the normal BSP process. If modular, confirm the module is in the image and use modprobe ch341. Reconnect and repeat the loopback.`

:adfmt-bx00635e:`Separate the result`    :adfmt-x17354a:`A new serial node establishes successful driver attachment. Only the return of the test text establishes loopback. Record both. A different ttyUSB number after reconnect is normal.`

.. START:section:0:24

25 Record the result and decide what passed
===========================================

.. END:section:0:24

:adfmt-x142e40:`Use validation.csv in the guide folder. Copy it for each board and image. Enter pass, fail, blocked or not applicable. Preserve the actual observation even when a test fails. A blank measurement is preferable to an invented value.`

.. START:table:0:24:1

.. csv-table::
   :header: ":adfmt-bxffffff:`Checkpoint`", ":adfmt-bxffffff:`Evidence to keep`"
   :align: center
   :class: align-center

   ":adfmt-x142e40:`Identity`", ":adfmt-x142e40:`Board revision, connector, active DTB and overlays, kernel release and required configuration values.`"
   ":adfmt-x142e40:`Host detection`", ":adfmt-x142e40:`Before and after topology, port path, negotiated speed, device ID and first relevant log line.`"
   ":adfmt-x142e40:`Function`", ":adfmt-x142e40:`One known input event, matching file checksum or exact returned serial text. Include the interface driver.`"
   ":adfmt-x142e40:`Gadget`", ":adfmt-x142e40:`Chosen UDC, role, configured state, host interface and text in both directions or ping results.`"
   ":adfmt-x142e40:`Repeatability`", ":adfmt-x142e40:`Reconnect three times as a suggested lab check. Record each result and whether recovery needed a reboot.`"
   ":adfmt-x142e40:`Cleanup`", ":adfmt-x142e40:`Unmounted test volume, removed lab gadget, restored debug state and disconnected fixture.`"

.. END:table:0:24:1

What was verified for this guide
--------------------------------

:adfmt-x142e40:`All 1,040 source checksums matched. The four counts were 253 for Segin, 268 for Wega, 260 for Pollux and 259 for Lyra. The offline simulation passed. Board tests, network performance, physical port roles and trace captures still require equipment.`

Source navigation
-----------------

:adfmt-x142e40:`Use source-index.txt to locate messages and selected-config.txt for Pollux and Lyra. The board routes are from the DOC17 compiled reference trees. These online manuals explain the interfaces used in the labs.`

`https://docs.kernel.org/usb/gadget_configfs.html <https://docs.kernel.org/usb/gadget_configfs.html>`__

`https://docs.kernel.org/usb/usbmon.html <https://docs.kernel.org/usb/usbmon.html>`__

`https://docs.kernel.org/admin-guide/dynamic-debug-howto.html <https://docs.kernel.org/admin-guide/dynamic-debug-howto.html>`__

`https://docs.kernel.org/driver-api/usb/error-codes.html <https://docs.kernel.org/driver-api/usb/error-codes.html>`__

`https://wiki.wireshark.org/CaptureSetup/USB <https://wiki.wireshark.org/CaptureSetup/USB>`__
