.. START:section:0:0

.. END:section:0:0

UNDERSTANDING LINUX BOOT MESSAGES AND STARTUP SEQUENCE
======================================================

What happens when a PHYTEC board is powered ON?

.. START:section:0:1

1. Introduction
===============

.. END:section:0:1

When a PHYTEC System on Module (SOM) mounted on a carrier board is powered ON, the processor follows a sequence of boot stages. The sequence starts with processor-internal boot code, continues through one or more bootloader stages, then starts the Linux kernel and user space.

The objective is to initialize the processor and memory, locate and load the operating-system components, identify board hardware, mount the root file system, and start services and applications.

.. START:image:0:1:2

.. figure:: _images/selection-5.png
   :width: 80%
   :align: center

   Figure 1. Typical embedded Linux startup flow. Exact stages and names depend on the SoC, PHYTEC board, boot medium and BSP release.

.. END:image:0:1:2

|

1.1 What happens immediately after power is applied?
----------------------------------------------------

.. START:list:0:1:5

.. LIST_META: {"type": "bullet", "head": "", "items": ["The board power circuitry brings up the required voltage rails and releases the processor from reset.", "The SoC's internal Boot ROM executes and follows the configured boot source or boot-mode pins.", "The first boot image is loaded from the selected device (for example SD card, eMMC or OSPI, depending on the platform).", "The bootloader stages prepare the system and eventually hand control to the Linux kernel."]}

- The board power circuitry brings up the required voltage rails and releases the processor from reset.
- The SoC's internal Boot ROM executes and follows the configured boot source or boot-mode pins.
- The first boot image is loaded from the selected device (for example SD card, eMMC or OSPI, depending on the platform).
- The bootloader stages prepare the system and eventually hand control to the Linux kernel.

.. END:list:0:1:5

.. START:important:0:1:6

.. important::

   the Boot ROM is processor firmware. It is not the Linux kernel and is generally not changed during routine Yocto BSP application development.

.. END:important:0:1:6

1.2 Boot media
--------------

PHYTEC's phyCORE-AM64x Development Kit documentation describes SD card, eMMC, OSPI and UART boot options. The default boot source on the documented kit is the micro-SD card; boot switches can select or override the source.

.. START:section:0:2

2. Boot ROM, SPL and U-Boot
===========================

.. END:section:0:2

2.1 Boot ROM
------------

The Boot ROM is code inside the SoC. It samples the boot configuration, selects a supported boot interface, locates the initial boot image and transfers execution to it. The exact implementation is processor-specific.

2.2 SPL / early boot stage
--------------------------

Some platforms use a Secondary Program Loader (SPL) or equivalent early boot stage. Its job is to perform enough initialization to load the larger next-stage bootloader. This can include clock, pin and DDR initialization, plus access to the selected boot device.

.. code-block:: bash

   U-Boot SPL ...
   Trying to boot from MMC...

The message above is illustrative. AM64x boot documentation may use TI-specific image names such as tiboot3.bin and tispl.bin before the primary U-Boot image.

2.3 U-Boot
----------

U-Boot is the primary bootloader commonly used in PHYTEC embedded Linux BSPs. It prepares the kernel hand-off by locating and loading the kernel image, Device Tree Blob (DTB), optional overlays and kernel command-line arguments.

.. START:list:0:2:8

.. LIST_META: {"type": "bullet", "head": "", "items": ["Read boot environment and boot commands.", "Access the configured boot device and locate boot files.", "Load the Linux kernel and Device Tree into RAM.", "Pass boot arguments such as console and root filesystem information.", "Transfer execution to the Linux kernel."]}

- Read boot environment and boot commands.
- Access the configured boot device and locate boot files.
- Load the Linux kernel and Device Tree into RAM.
- Pass boot arguments such as console and root filesystem information.
- Transfer execution to the Linux kernel.

.. END:list:0:2:8

2.4 Device Tree
---------------

The Device Tree describes board hardware to the Linux kernel: memory, UARTs, Ethernet MAC/PHY connections, I2C, SPI, MMC, GPIO, USB and other peripherals. Incorrect device-tree properties can prevent a driver from probing or cause an interface to behave incorrectly.

Useful U-Boot checks
--------------------

.. code-block:: bash

   printenv          # display environment variables
   printenv bootcmd   # inspect the automatic boot command
   printenv fdtfile   # inspect configured DTB name, if used

The exact commands and environment variables available depend on the U-Boot build and board configuration.

.. START:section:0:3

3. Linux Kernel Initialization
==============================

.. END:section:0:3

After U-Boot loads the kernel and required data and transfers control, the Linux kernel begins execution. The serial console usually shows a clear transition such as:

.. code-block:: bash

   Starting kernel ...
   [    0.000000] Booting Linux on physical CPU ...
   [    0.000000] Linux version ...

3.1 Main kernel activities
--------------------------

.. START:table:0:3:3

.. csv-table::
   :header: "Area", "What the kernel does", "Typical debug focus"
   :align: center
   :class: align-center

   "CPU / interrupts", "Brings up CPU cores and interrupt handling.", "CPU or interrupt-controller errors"
   "Memory", "Reads memory map and initializes memory management.", "Incorrect RAM size or reserved-memory settings"
   "Device Tree", "Parses DTB and creates platform devices.", "Wrong compatible strings, status, clocks or pins"
   "Drivers", "Probes UART, MMC, Ethernet, I2C, SPI, USB and other devices.", "Probe failures, missing dependencies or timeouts"
   "Root filesystem", "Prepares storage and filesystem support for mounting rootfs.", "Missing device, filesystem or root= argument"

.. END:table:0:3:3

3.2 Reading kernel timestamps
-----------------------------

Kernel messages often begin with a bracketed timestamp. It indicates elapsed time in seconds from the start of the kernel's timekeeping reference, not necessarily the time since the board's power button was pressed.

.. code-block:: bash

   [    0.000000] ... kernel start
   [    0.850000] ... pinctrl subsystem initialized
   [    1.200000] ... MMC device detected

These sample lines are illustrative, not a captured PHYTEC boot log. Actual wording and timing vary with kernel version, enabled drivers and hardware.

3.3 Driver and board bring-up examples
--------------------------------------

.. START:list:0:3:9

.. LIST_META: {"type": "bullet", "head": "", "items": ["Ethernet absent: inspect MAC/PHY device-tree nodes, reset GPIO, clocks, regulators, interface mode and driver probe logs.", "SD/eMMC not detected: inspect MMC controller status, pin multiplexing, card detect, power and storage hardware.", "No serial output: confirm the correct debug UART, console= kernel argument, baud rate and cable/adapter."]}

- Ethernet absent: inspect MAC/PHY device-tree nodes, reset GPIO, clocks, regulators, interface mode and driver probe logs.
- SD/eMMC not detected: inspect MMC controller status, pin multiplexing, card detect, power and storage hardware.
- No serial output: confirm the correct debug UART, console= kernel argument, baud rate and cable/adapter.

.. END:list:0:3:9

.. START:section:0:4

4. Root Filesystem and User-Space Startup
=========================================

.. END:section:0:4

4.1 Root filesystem
-------------------

The root filesystem (rootfs) supplies the directory tree, utilities, libraries, configuration and applications needed after kernel initialization. In a Yocto image it is generated as part of the BSP image build and stored in the configured boot medium or partition.

.. code-block:: bash

   /
   ├── dev/   device nodes
   ├── etc/   system configuration
   ├── lib/   shared libraries
   ├── proc/  process and kernel information
   ├── sys/   device and kernel information
   ├── usr/   applications and utilities
   └── var/   variable data and logs

4.2 Init process and systemd
----------------------------

Once the kernel mounts the root filesystem, it starts the first user-space process (PID 1). Many current embedded Linux images use systemd, although the init system depends on the image configuration.

.. START:list:0:4:5

.. LIST_META: {"type": "bullet", "head": "", "items": ["Starts configured services and targets.", "Mounts additional filesystems and prepares runtime directories.", "Starts networking, SSH, logging and application services when included in the image.", "Manages service dependencies and reports service failures."]}

- Starts configured services and targets.
- Mounts additional filesystems and prepares runtime directories.
- Starts networking, SSH, logging and application services when included in the image.
- Manages service dependencies and reports service failures.

.. END:list:0:4:5

.. code-block:: bash

   systemd[1]: Starting ...
   systemd[1]: Started ...
   systemd[1]: Reached target ...

These are representative message patterns only. The service names depend on the PHYTEC image and its enabled packages.

4.3 Login prompt
----------------

When startup reaches the configured console/login service, a login prompt appears. PHYTEC's phyCORE-AM64x Quickstart shows the ampliPHY banner followed by a board-specific login prompt on ttyS2.

.. code-block:: bash

   ampliPHY ... phyboard-electra-am64xx-2 ttyS2
   phyboard-electra-am64xx-2 login:

A login prompt indicates that the system has reached an interactive user-space state; it does not by itself prove that every peripheral or application is functioning correctly.

.. START:section:0:5

5. Capturing and Interpreting Startup Messages
==============================================

.. END:section:0:5

The primary way to capture early startup output is to connect the PHYTEC board's debug UART to a host computer and open a serial terminal before powering on the board.

.. START:image:0:5:1

.. figure:: _images/selection-65.png
   :width: 80%
   :align: center

   Figure 2. Conceptual UART debug-console connection.

.. END:image:0:5:1

|

5.1 Serial terminal settings
----------------------------

.. START:table:0:5:4

.. csv-table::
   :header: "Setting", "Typical value"
   :align: center
   :class: align-center

   "Baud rate", "115200"
   "Data bits", "8"
   "Parity", "None"
   "Stop bits", "1"
   "Flow control", "None"

.. END:table:0:5:4

For the phyCORE-AM64x Development Kit, PHYTEC documents the X20 micro-USB serial debug connection and the Linux host device /dev/ttyUSB0 in its Quickstart. Check the documentation for the exact board variant before connecting.

.. START:code:0:5:6

.. code-block:: console

   $ sudo apt-get install minicom
   $ minicom -D /dev/ttyUSB0 -b 115200
   # Alternative:
   $ screen /dev/ttyUSB0 115200

.. END:code:0:5:6

5.2 Useful commands after Linux boots
-------------------------------------

.. START:table:0:5:8

.. csv-table::
   :header: "Command", "Purpose"
   :align: center
   :class: align-center

   "dmesg", "Display kernel ring-buffer messages."
   "dmesg -w", "Follow new kernel messages as they arrive."
   "journalctl -b", "Show current-boot journal messages (if systemd-journald is present)."
   "uname -a", "Show kernel and architecture information."
   "cat /proc/cmdline", "Show kernel command-line arguments."
   "uptime", "Show system uptime."

.. END:table:0:5:8

.. START:image:0:5:9

.. image:: _images/selection-73.png
   :width: 80%
   :align: center

.. END:image:0:5:9

|

5.3 Troubleshooting checklist
-----------------------------

.. START:table:0:5:11

.. csv-table::
   :header: "Symptom", "First areas to investigate"
   :align: center
   :class: align-center

   "No serial output", "Power, correct UART connector, cable, host port, baud rate and console configuration."
   "Stops before U-Boot", "Boot mode, boot media, boot image and early SoC initialization."
   "Kernel does not start", "Kernel image, DTB, boot arguments and U-Boot hand-off."
   "Peripheral missing", "Device Tree, driver, clocks, reset, pinmux and power."
   "Rootfs mount failure", "Root device, partition layout, filesystem support and root= argument."
   "No login prompt", "Init process, systemd services, console getty and rootfs integrity."

.. END:table:0:5:11

5.4 Practical debugging sequence
--------------------------------

Capture the complete log; identify the last confirmed stage; distinguish bootloader output from kernel output; inspect the first relevant error rather than only the final line; then correlate the log with the board schematic, device tree and BSP release documentation.

Official PHYTEC references
--------------------------

.. START:list:0:5:15

.. LIST_META: {"type": "bullet", "head": "", "items": ["phyCORE-AM64x Quickstart: https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/quickstart/", "phyCORE-AM64x Booting Essentials: https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/bootingessentials/index.html", "phyCORE-AM64x UART guide: https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd25.2.1/interfaceguides/uart.html", "phyCORE-AM64x SD Card boot: https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/bootingessentials/sdcard.html", "phyCORE-AM64x pre-built binaries: https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.1/prebuiltbinaries/"]}

- phyCORE-AM64x Quickstart: https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/quickstart/
- phyCORE-AM64x Booting Essentials: https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/bootingessentials/index.html
- phyCORE-AM64x UART guide: https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd25.2.1/interfaceguides/uart.html
- phyCORE-AM64x SD Card boot: https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/bootingessentials/sdcard.html
- phyCORE-AM64x pre-built binaries: https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.1/prebuiltbinaries/

.. END:list:0:5:15

Scope note: This is a general learning note using PHYTEC's official phyCORE-AM64x documentation as its concrete example. Do not assume the exact boot files, UART connector, device names or boot stages apply unchanged to every PHYTEC platform.
