.. _linux-hardware-identification-and-peripheral-verification:

=========================================================
Linux Hardware Identification and Peripheral Verification
=========================================================

.. START:section:0:0

.. END:section:0:0

A practical command-line reference for identifying system devices and checking common interfaces on embedded Linux platforms

.. START:section:0:1

1. Purpose and Scope
====================

.. END:section:0:1

This guide explains how to inspect an embedded Linux system, identify connected hardware, discover storage and network devices, review kernel messages, and perform basic functional checks on commonly used peripherals. It combines system-information commands with practical verification procedures so a user can move from device discovery to a simple test.

Commands and device names may differ depending on the board, Linux kernel, Board Support Package (BSP), device-tree configuration, installed utilities, and permissions. Use the commands supported by the target image and confirm interface names before testing.

.. START:section:0:2

2. Identify the Linux System and Hardware Platform
==================================================

.. END:section:0:2

Start by collecting the system identity, kernel version, CPU details, and memory information.

.. START:code:0:2:1

.. code-block:: console

   $ uname -a
   $ cat /etc/os-release
   $ cat /proc/cpuinfo
   $ cat /proc/meminfo

.. END:code:0:2:1

What these commands show:

.. START:list:0:2:3

.. LIST_META: {"type": "bullet", "head": "", "items": ["uname -a — kernel name, release, architecture, and build details.", "/etc/os-release — Linux distribution or image identity, when the file is provided.", "/proc/cpuinfo — processor information exposed by the kernel.", "/proc/meminfo — memory totals and current memory usage."]}

- uname -a — kernel name, release, architecture, and build details.
- /etc/os-release — Linux distribution or image identity, when the file is provided.
- /proc/cpuinfo — processor information exposed by the kernel.
- /proc/meminfo — memory totals and current memory usage.

.. END:list:0:2:3

Device-tree information, when enabled, can help identify the hardware description loaded by the kernel:

.. START:code:0:2:5

.. code-block:: console

   $ ls /proc/device-tree
   $ cat /proc/device-tree/model

.. END:code:0:2:5

.. START:note:0:2:6

.. note::

   The model file may be absent, encoded with a trailing null character, or expose a generic platform name. Device-tree paths and contents vary by kernel and board.

.. END:note:0:2:6

.. START:section:0:3

3. Inspect Connected and Registered Devices
===========================================

.. END:section:0:3

Linux exposes hardware through several virtual filesystems and device-management interfaces.

.. START:code:0:3:1

.. code-block:: console

   $ ls /dev
   $ ls /sys/bus
   $ ls /sys/class
   $ ls /sys/devices

.. END:code:0:3:1

Useful locations:

.. START:list:0:3:3

.. LIST_META: {"type": "bullet", "head": "", "items": ["/dev — device nodes used by applications and drivers, such as storage, serial ports, and framebuffer devices.", "/sys — kernel device, driver, bus, and class information.", "/proc — live kernel and process information, including CPU, memory, and device summaries."]}

- /dev — device nodes used by applications and drivers, such as storage, serial ports, and framebuffer devices.
- /sys — kernel device, driver, bus, and class information.
- /proc — live kernel and process information, including CPU, memory, and device summaries.

.. END:list:0:3:3

To review detected hardware and driver activity, inspect kernel messages:

.. START:code:0:3:5

.. code-block:: console

   $ dmesg | less
   $ dmesg | grep -i -E 'usb|mmc|sdhci|ethernet|net|serial|uart|spi|i2c|can|gpio'

.. END:code:0:3:5

The messages can reveal device detection, driver binding, probe failures, link changes, and errors during boot or connection.

.. START:note:0:3:7

.. note::

   Some systems restrict dmesg access or use journal-based logging. In that case, use permitted system logs or run with appropriate privileges.

.. END:note:0:3:7

.. START:section:0:4

4. Identify Storage Devices and Check Mounts
============================================

.. END:section:0:4

List storage block devices, partitions, filesystems, and mount points before attempting to access data.

.. START:code:0:4:1

.. code-block:: console

   $ lsblk
   $ blkid
   $ cat /proc/partitions
   $ mount
   $ df -h

.. END:code:0:4:1

Typical device naming (examples only):

.. START:list:0:4:3

.. LIST_META: {"type": "bullet", "head": "", "items": ["/dev/mmcblk0 — an MMC/SD storage device; partitions may appear as /dev/mmcblk0p1.", "/dev/sda — commonly a USB mass-storage or SATA disk; partitions may appear as /dev/sda1.", "/dev/mtd* — memory technology devices such as raw NAND partitions; these are not ordinary block devices and should not be mounted directly as ext4 without the correct flash filesystem setup."]}

- /dev/mmcblk0 — an MMC/SD storage device; partitions may appear as /dev/mmcblk0p1.
- /dev/sda — commonly a USB mass-storage or SATA disk; partitions may appear as /dev/sda1.
- /dev/mtd* — memory technology devices such as raw NAND partitions; these are not ordinary block devices and should not be mounted directly as ext4 without the correct flash filesystem setup.

.. END:list:0:4:3

Example: create a mount point and mount a known filesystem partition:

.. START:code:0:4:5

.. code-block:: console

   $ mkdir -p /mnt/storage
   $ mount /dev/mmcblk0p1 /mnt/storage
   # For a USB drive, the partition might be /dev/sda1
   $ mount /dev/sda1 /mnt/storage

.. END:code:0:4:5

Verify the mount and inspect files:

.. START:code:0:4:7

.. code-block:: console

   $ mount | grep /mnt/storage
   $ df -h /mnt/storage
   $ ls -la /mnt/storage

.. END:code:0:4:7

When finished, unmount cleanly:

.. START:code:0:4:9

.. code-block:: console

   $ sync
   $ umount /mnt/storage

.. END:code:0:4:9

.. START:note:0:4:10

.. note::

   Replace the sample device node with the partition confirmed on the target. Do not mount an unknown partition, format storage, or remove media while writes are in progress. Filesystem type and mount options may need to be specified.

.. END:note:0:4:10

.. START:section:0:5

5. Identify and Test Network Interfaces
=======================================

.. END:section:0:5

Discover Ethernet, Wi-Fi, and other network interfaces, then check their state and address configuration.

.. START:code:0:5:1

.. code-block:: console

   $ ip link show
   $ ip addr show
   $ ip route

.. END:code:0:5:1

If the legacy net-tools package is installed, ifconfig may also be available:

.. START:code:0:5:3

.. code-block:: console

   $ ifconfig -a

.. END:code:0:5:3

Interface names are not guaranteed to be eth0 or eth1. Identify the intended port from system output, board documentation, or physical link activity. Check link state and then test connectivity.

.. START:code:0:5:5

.. code-block:: console

   $ ip link show eth0
   $ ip addr show eth0
   $ ping -c 4 <gateway-or-peer-IP>

.. END:code:0:5:5

To send a ping through a specific interface, where supported:

.. START:code:0:5:7

.. code-block:: console

   $ ping -I eth0 -c 4 <destination-IP>

.. END:code:0:5:7

For a second Ethernet interface, replace eth0 with the actual name, for example eth1. A successful ping confirms IP reachability to that destination; it does not by itself prove every Ethernet function or throughput requirement.

.. START:note:0:5:9

.. note::

   Use a known reachable peer or gateway. Network configuration, firewall rules, routing, and peer availability can affect ping results.

.. END:note:0:5:9

.. START:section:0:6

6. UART, RS-232, and RS-485 Serial Interface Checks
===================================================

.. END:section:0:6

Serial interfaces are commonly exposed as /dev/tty* device nodes. Check which ports are present and review kernel logs for driver registration.

.. START:code:0:6:1

.. code-block:: console

   $ ls -l /dev/tty* 2>/dev/null
   $ dmesg | grep -i -E 'tty|uart|serial'

.. END:code:0:6:1

A serial terminal utility such as microcom may be available in the embedded image. Example invocation (adjust baud rate and port to the hardware configuration):

microcom -s 115200 /dev/ttyUSB0

Basic verification approaches:

.. START:list:0:6:5

.. LIST_META: {"type": "bullet", "head": "", "items": ["Loopback: connect the interface's transmit and receive signals using the board documentation's approved loopback arrangement, then send characters and confirm they return.", "Board-to-board: connect two compatible ports using the correct cable, pinout, voltage levels, and termination; configure matching baud rate, data bits, parity, and stop bits.", "RS-485: confirm half-duplex or full-duplex wiring, direction control, bus termination, and biasing requirements before testing."]}

- Loopback: connect the interface's transmit and receive signals using the board documentation's approved loopback arrangement, then send characters and confirm they return.
- Board-to-board: connect two compatible ports using the correct cable, pinout, voltage levels, and termination; configure matching baud rate, data bits, parity, and stop bits.
- RS-485: confirm half-duplex or full-duplex wiring, direction control, bus termination, and biasing requirements before testing.

.. END:list:0:6:5

.. START:note:0:6:6

.. note::

   Never assume RS-232, TTL UART, and RS-485 electrical levels or pinouts are interchangeable. Use the approved hardware connection guide; avoid shorting pins or connecting signal lines to power.

.. END:note:0:6:6

.. START:section:0:7

7. USB and USB OTG Detection
============================

.. END:section:0:7

Check whether the kernel detects USB devices and whether host-side storage or peripherals are registered.

.. START:code:0:7:1

.. code-block:: console

   $ lsusb
   $ dmesg | grep -i usb
   $ lsblk

.. END:code:0:7:1

For a USB storage device, identify its block-device name with lsblk, then follow the storage mounting procedure in Section 4.

USB On-The-Go (OTG) can support host or device/gadget operation depending on the controller, cable, role configuration, and BSP. Inspect the kernel log and available role/configuration entries:

.. START:code:0:7:4

.. code-block:: console

   $ dmesg | grep -i -E 'usb|otg|role|gadget'
   $ ls /sys/class/usb_role 2>/dev/null
   $ ls /sys/class/udc 2>/dev/null

.. END:code:0:7:4

In host mode, the board may enumerate attached USB peripherals. In device/gadget mode, it may present itself to a connected host using a configured USB function. The exact setup depends on the platform image.

.. START:note:0:7:6

.. note::

   Do not force USB role changes or connect a host-to-host cable unless the hardware and BSP explicitly support the arrangement.

.. END:note:0:7:6

.. START:section:0:8

8. HDMI / Display Output Checks
===============================

.. END:section:0:8

Display testing depends on the graphics stack and the utilities installed in the image. First inspect active display processes and kernel messages.

.. START:code:0:8:1

.. code-block:: console

   $ ps | grep -i -E 'weston|wayland|xorg|display'
   $ dmesg | grep -i -E 'drm|hdmi|display|framebuffer'
   $ ls /dev/fb* 2>/dev/null

.. END:code:0:8:1

On images using Weston, a display compositor may own the display. If a documented framebuffer test utility is available, a controlled test may require stopping the compositor first:

.. code-block:: console

   $ killall weston
   $ fbtest

After testing, restart the display service or compositor using the platform's configured service mechanism, if required.

.. START:note:0:8:5

.. note::

   Do not stop Weston or another display service on a customer system without confirming the effect. The command may terminate the graphical session, and fbtest may not be installed or appropriate for DRM/KMS-based systems. Use the BSP-specific display procedure.

.. END:note:0:8:5

.. START:section:0:9

9. Find Other Interfaces: I2C, SPI, CAN, GPIO, and Audio
========================================================

.. END:section:0:9

These interfaces may be enabled through the device tree and board configuration. Their presence in sysfs or /dev does not guarantee that a peripheral is wired, configured, or ready for use.

.. START:code:0:9:1

.. code-block:: console

   $ ls /dev/i2c-* /dev/spidev* /dev/can* /dev/gpiochip* 2>/dev/null
   $ ls /sys/bus/i2c/devices 2>/dev/null
   $ ls /sys/bus/spi/devices 2>/dev/null
   $ ip -details link show

.. END:code:0:9:1

Examples of next-step checks, when the corresponding tools and drivers are available:

.. START:list:0:9:3

.. LIST_META: {"type": "bullet", "head": "", "items": ["I2C: use i2cdetect only on a confirmed bus and only when safe; some devices do not tolerate probing and may be disrupted.", "SPI: confirm the spidev node, chip-select mapping, clock, mode, and transfer settings before running an application-level test.", "CAN: inspect the interface with ip -details link; configure bitrate according to the network and board documentation, then use candump/cansend if installed.", "GPIO: inspect gpiochip devices and use the supported libgpiod tools or application interface; avoid legacy sysfs assumptions on newer kernels.", "Audio: check sound-card registration with available ALSA tools such as aplay -l and inspect kernel logs for codec or audio-driver messages."]}

- I2C: use i2cdetect only on a confirmed bus and only when safe; some devices do not tolerate probing and may be disrupted.
- SPI: confirm the spidev node, chip-select mapping, clock, mode, and transfer settings before running an application-level test.
- CAN: inspect the interface with ip -details link; configure bitrate according to the network and board documentation, then use candump/cansend if installed.
- GPIO: inspect gpiochip devices and use the supported libgpiod tools or application interface; avoid legacy sysfs assumptions on newer kernels.
- Audio: check sound-card registration with available ALSA tools such as aplay -l and inspect kernel logs for codec or audio-driver messages.

.. END:list:0:9:3

.. START:section:0:10

10. A Practical Detection and Verification Workflow
===================================================

.. END:section:0:10

Use this sequence when checking a board or investigating a peripheral that is not working:

.. START:list:0:10:1

.. LIST_META: {"type": "enumerated", "head": "", "items": ["Record system identity and kernel version: uname -a, /etc/os-release, and device-tree model if available.", "Check kernel messages: dmesg; search for the interface name, device, driver, or error.", "Inspect the relevant device class: /dev, /sys/class, /sys/bus, or ip link.", "Confirm the device node or interface exists and the expected driver is loaded.", "Check configuration: storage filesystem, network address, serial parameters, USB role, or interface bitrate as applicable.", "Perform a low-risk functional test: read/list, mount a known partition, ping a known peer, serial loopback, or a documented peripheral test.", "Capture the result and any error output; compare against the BSP or board-specific expected behavior.", "Restore services, unmount filesystems, and return settings to the approved baseline after testing."]}

#. Record system identity and kernel version: uname -a, /etc/os-release, and device-tree model if available.
#. Check kernel messages: dmesg; search for the interface name, device, driver, or error.
#. Inspect the relevant device class: /dev, /sys/class, /sys/bus, or ip link.
#. Confirm the device node or interface exists and the expected driver is loaded.
#. Check configuration: storage filesystem, network address, serial parameters, USB role, or interface bitrate as applicable.
#. Perform a low-risk functional test: read/list, mount a known partition, ping a known peer, serial loopback, or a documented peripheral test.
#. Capture the result and any error output; compare against the BSP or board-specific expected behavior.
#. Restore services, unmount filesystems, and return settings to the approved baseline after testing.

.. END:list:0:10:1

.. START:section:0:11

11. Common Troubleshooting Clues
================================

.. END:section:0:11

.. START:list:0:11:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Device absent from /dev or /sys: check device-tree enablement, kernel driver support, power, cable, and boot-time probe logs.", "Device node exists but test fails: check permissions, driver state, configuration, pinmux, and whether another process owns the interface.", "Storage detected but cannot mount: confirm partition, filesystem type, filesystem integrity, and supported filesystem drivers.", "Ethernet interface present but no traffic: check link, cable, address, route, peer, VLAN, and firewall configuration.", "Serial data is unreadable: check voltage standard, pinout, baud rate, parity, stop bits, flow control, and RS-485 direction/termination.", "USB device not enumerating: check cable type, host/device role, port power, controller configuration, and dmesg output.", "Display test fails: confirm display driver/connector setup, active compositor, test-tool availability, and whether the image uses framebuffer or DRM/KMS."]}

- Device absent from /dev or /sys: check device-tree enablement, kernel driver support, power, cable, and boot-time probe logs.
- Device node exists but test fails: check permissions, driver state, configuration, pinmux, and whether another process owns the interface.
- Storage detected but cannot mount: confirm partition, filesystem type, filesystem integrity, and supported filesystem drivers.
- Ethernet interface present but no traffic: check link, cable, address, route, peer, VLAN, and firewall configuration.
- Serial data is unreadable: check voltage standard, pinout, baud rate, parity, stop bits, flow control, and RS-485 direction/termination.
- USB device not enumerating: check cable type, host/device role, port power, controller configuration, and dmesg output.
- Display test fails: confirm display driver/connector setup, active compositor, test-tool availability, and whether the image uses framebuffer or DRM/KMS.

.. END:list:0:11:0

.. START:section:0:12

12. Command and System Safety
=============================

.. END:section:0:12

.. START:list:0:12:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Prefer read-only discovery commands before making configuration changes.", "Use sudo or root access only when required and authorized.", "Do not format, erase, flash, or mount unknown storage without confirming the device and data ownership.", "Do not probe I2C, alter GPIO states, change CAN bitrate, or force USB roles on live customer hardware without an approved test plan.", "Record the BSP version, kernel version, board revision, connection method, and observed output when reporting a result."]}

- Prefer read-only discovery commands before making configuration changes.
- Use sudo or root access only when required and authorized.
- Do not format, erase, flash, or mount unknown storage without confirming the device and data ownership.
- Do not probe I2C, alter GPIO states, change CAN bitrate, or force USB roles on live customer hardware without an approved test plan.
- Record the BSP version, kernel version, board revision, connection method, and observed output when reporting a result.

.. END:list:0:12:0

This guide provides general Embedded Linux discovery and basic verification methods. For definitive pin mappings, expected test results, service restart procedures, and interface-specific settings, refer to the hardware manual, BSP documentation, and approved test procedure for the exact platform.
