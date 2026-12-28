.. START:section:0:0

.. END:section:0:0

UNDERSTANDING AND CONFIGURING HARDWARE WATCHDOG
===============================================

.. START:section:0:1

1. What is a hardware watchdog?
===============================

.. END:section:0:1

A hardware watchdog is a timer implemented in the processor or a separate hardware device. Software must periodically service (also called feed, kick or pet) the watchdog. If the expected service does not arrive within the allowed time—or arrives outside the permitted window on a windowed watchdog—the watchdog reports a fault and the system's reset mechanism can restart the device.

.. START:image:0:1:1

.. figure:: _images/selection-3.png
   :width: 80%
   :align: center

   Figure 1. Conceptual watchdog operation. The exact signal path is SoC- and board-specific.

.. END:image:0:1:1

|

1.1 Why is it used in embedded systems?
---------------------------------------

.. START:list:0:1:4

.. LIST_META: {"type": "bullet", "head": "", "items": ["Recover automatically from certain software lockups or failures without requiring a person to power-cycle the board.", "Improve unattended system availability in industrial and embedded deployments.", "Cover failures that prevent normal application or operating-system progress, provided the watchdog servicing path also stops or becomes invalid."]}

- Recover automatically from certain software lockups or failures without requiring a person to power-cycle the board.
- Improve unattended system availability in industrial and embedded deployments.
- Cover failures that prevent normal application or operating-system progress, provided the watchdog servicing path also stops or becomes invalid.

.. END:list:0:1:4

.. START:important:0:1:5

.. important::

   a watchdog is a recovery mechanism, not a diagnostic tool. It cannot guarantee recovery from every hardware failure, power fault or failure mode.

.. END:important:0:1:5

.. START:section:0:2

2. How does a watchdog detect a system hang?
============================================

.. END:section:0:2

2.1 Basic timeout operation
---------------------------

.. START:list:0:2:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["The watchdog is enabled and configured with a timeout.", "A healthy software component periodically writes to the watchdog device or otherwise services the timer.", "Each valid service refreshes the watchdog countdown.", "If servicing stops, the timer expires and the hardware raises a fault signal or requests a reset, according to the SoC design."]}

- The watchdog is enabled and configured with a timeout.
- A healthy software component periodically writes to the watchdog device or otherwise services the timer.
- Each valid service refreshes the watchdog countdown.
- If servicing stops, the timer expires and the hardware raises a fault signal or requests a reset, according to the SoC design.

.. END:list:0:2:1

2.2 Windowed watchdog
---------------------

Some PHYTEC platforms use a windowed watchdog. A service operation is accepted only during a defined time window. Servicing too early can be treated as an error, just as failing to service before timeout is an error.

.. START:image:0:2:4

.. figure:: _images/selection-18.png
   :width: 80%
   :align: center

   Figure 2. Conceptual valid service window; actual window limits depend on the watchdog hardware and driver.

.. END:image:0:2:4

|

2.3 PHYTEC example: phyCORE-AM64x
---------------------------------

PHYTEC documents the TI K3 RTI Windowed Watchdog Timer (WWDT) for the phyCORE-AM64x. If the watchdog is serviced outside its configured window or is not serviced in time, it signals the MCU Error Signaling Module (ESM). PHYTEC's default BSP configuration routes the ESM event so that the device is reset. This example is specific to the documented SoC/BSP and must not be assumed for every PHYTEC board.

2.4 What does it actually monitor?
----------------------------------

A hardware watchdog normally monitors whether a valid service signal reaches its timer. It does not independently understand whether an application is producing correct results. If a separate thread or daemon continues feeding the watchdog while the main application is stuck, the watchdog may not detect that application-level hang. Robust designs therefore make watchdog servicing depend on meaningful health checks.

.. START:section:0:3

3. Watchdog support in the PHYTEC Linux BSP
===========================================

.. END:section:0:3

3.1 Linux watchdog device
-------------------------

Linux watchdog drivers commonly expose the hardware through a device node such as /dev/watchdog0. User space can open and service this device. The actual device name, driver and supported ioctls depend on the kernel, SoC and BSP.

.. START:code:0:3:2

.. code-block:: console

   $ ls -l /dev/watchdog*
   $ dmesg | grep -i watchdog

.. END:code:0:3:2

3.2 systemd as the watchdog user-space handler
----------------------------------------------

In PHYTEC's documented phyCORE-AM64x BSP, systemd is the default user-space program that handles the watchdog keepalive. The documented configuration file is /usr/lib/systemd/system.conf.d/10-watchdog.conf.

.. code-block:: bash

   [Manager]
   RuntimeWatchdogSec=60
   RebootWatchdogSec=120

RuntimeWatchdogSec configures the runtime hardware-watchdog timeout used by systemd. PHYTEC documents a default of 60 seconds and systemd servicing at approximately half the timeout. RebootWatchdogSec applies to the reboot phase. Check the BSP release and board-specific guide: defaults and capabilities may change.

3.3 Check which process owns the watchdog
-----------------------------------------

fuser /dev/watchdog0

PHYTEC's example output identifies PID 1 (systemd) as the process holding the watchdog device. If the device node differs, use the actual node present on the board.

3.4 Inspect system logs
-----------------------

.. START:code:0:3:11

.. code-block:: console

   $ journalctl | grep -i watchdog
   $ journalctl -b | grep -i watchdog

.. END:code:0:3:11

PHYTEC documents log messages such as systemd identifying the hardware watchdog driver, device path and active timeout. A message that timeout modification is unsupported means the driver or hardware has already programmed a timeout that systemd cannot change at runtime.

.. START:section:0:4

4. Checking and configuring watchdog functionality
==================================================

.. END:section:0:4

4.1 Basic verification procedure
--------------------------------

.. START:list:0:4:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["Boot the board normally and log in through the serial console or SSH.", "Check whether /dev/watchdog0 (or another watchdog node) exists.", "Inspect kernel messages for the watchdog driver and probe status.", "Use fuser to identify the process holding the watchdog device.", "Inspect the current-boot journal for systemd watchdog messages and the active timeout."]}

- Boot the board normally and log in through the serial console or SSH.
- Check whether /dev/watchdog0 (or another watchdog node) exists.
- Inspect kernel messages for the watchdog driver and probe status.
- Use fuser to identify the process holding the watchdog device.
- Inspect the current-boot journal for systemd watchdog messages and the active timeout.

.. END:list:0:4:1

4.2 Configure the systemd timeout
---------------------------------

For the documented phyCORE-AM64x configuration, PHYTEC shows the following file:

.. START:code:0:4:4

.. code-block:: console

   $ sudo cat /usr/lib/systemd/system.conf.d/10-watchdog.conf

.. END:code:0:4:4

Example configuration documented by PHYTEC:

.. code-block:: bash

   [Manager]
   RuntimeWatchdogSec=60
   RebootWatchdogSec=120

To change persistent systemd configuration, use the mechanism appropriate to the BSP image (for example a Yocto layer/configuration change or a systemd drop-in). Do not assume editing the packaged file directly is persistent across image updates. Confirm that the watchdog driver supports the requested timeout.

4.3 Configure the kernel watchdog heartbeat (AM64x example)
-----------------------------------------------------------

PHYTEC's AM64x guide documents the kernel module parameter rti_wdt.heartbeat, passed through the kernel command line. The guide gives 10 seconds as an example. On the documented setup, U-Boot boot arguments are updated and saved.

.. code-block:: bash

   # Illustrative U-Boot example from PHYTEC documentation:
   setenv mmcargs "setenv bootargs <existing-arguments> rti_wdt.heartbeat=10"
   saveenv
   boot

Preserve all existing boot arguments when modifying mmcargs. The command above is schematic: use the exact variable and complete argument string for your board and BSP. An incorrect bootargs edit can prevent normal boot.

4.4 Important AM67x difference
------------------------------

PHYTEC's AM67x guide describes a driver where the heartbeat is configured in the Linux driver source (DEFAULT_HEARTBEAT) and requires a kernel rebuild. Therefore, the AM64x kernel-command-line example must not be copied blindly to AM67x or another SoC.

.. START:section:0:5

5. Testing, troubleshooting and best practices
==============================================

.. END:section:0:5

5.1 Controlled watchdog reset test
----------------------------------

PHYTEC documents a kernel-panic test for the phyCORE-AM64x to verify that the configured reset path operates:

.. START:code:0:5:2

.. code-block:: console

   $ echo c > /proc/sysrq-trigger

.. END:code:0:5:2

.. START:warning:0:5:3

.. warning::

   This command intentionally crashes the kernel and can cause immediate data loss or filesystem corruption if writes are in progress. Run it only on a non-production test board, with important data backed up and a recovery/reflash method available. Do not run it over a production or remote system.

.. END:warning:0:5:3

The test is intended to demonstrate that a kernel failure is followed by watchdog-driven reset. It does not replace testing application-level health monitoring or every possible failure mode.

5.2 Common checks and failure areas
-----------------------------------

.. START:table:0:5:6

.. csv-table::
   :header: "Observation", "What to investigate"
   :align: center
   :class: align-center

   "No /dev/watchdog* node", "Kernel watchdog driver/configuration, device tree and SoC support."
   "Watchdog driver not detected", "Kernel logs, compatible string, clocks, reset/power and BSP configuration."
   "systemd does not service it", "systemd configuration, device permissions, device node and journal messages."
   "Unexpected reset", "Timeout too short, missed service window, scheduling delays or incorrect keepalive logic."
   "No reset after failure test", "ESM/reset routing, U-Boot configuration, device-tree esm-pins and watchdog integration."
   "Timeout cannot be changed", "Hardware/driver may not support runtime timeout modification; check PHYTEC's board-specific guide."

.. END:table:0:5:6

5.3 Best practices
------------------

.. START:list:0:5:8

.. LIST_META: {"type": "bullet", "head": "", "items": ["Choose a timeout that allows for legitimate worst-case CPU load and scheduling delays.", "Service the watchdog only after meaningful health checks where application-level fault detection is required.", "Avoid having multiple independent processes compete to open or service the same watchdog.", "Validate the reset path and boot recovery on the exact board and BSP release.", "Record the watchdog driver, device node, timeout, systemd configuration and reset behavior in the product test procedure."]}

- Choose a timeout that allows for legitimate worst-case CPU load and scheduling delays.
- Service the watchdog only after meaningful health checks where application-level fault detection is required.
- Avoid having multiple independent processes compete to open or service the same watchdog.
- Validate the reset path and boot recovery on the exact board and BSP release.
- Record the watchdog driver, device node, timeout, systemd configuration and reset behavior in the product test procedure.

.. END:list:0:5:8

Official PHYTEC references
--------------------------

.. START:list:0:5:10

.. LIST_META: {"type": "bullet", "head": "", "items": ["phyCORE-AM64x – Hardware Watchdog: https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/interfaceguides/watchdog.html", "phyCORE-AM64x – BSP PD24.1.0 Watchdog guide: https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.0/interfaceguides/watchdog.html", "phyCORE-AM67x – Hardware Watchdog: https://docs.phytec.com/projects/yocto-phycore-am67x/en/bsp-yocto-ampliphy-am67x-pd25.1.0/interfaceguides/watchdog.html", "phyCORE-AM62Ax – Watchdog: https://docs.phytec.com/projects/yocto-phycore-am62ax/en/bsp-yocto-ampliphy-am62ax-pd24.1.2/interfaceguides/watchdog.html", "phyCORE-AM64x – Interface Guides: https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/interfaceguides/"]}

- phyCORE-AM64x – Hardware Watchdog: https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/interfaceguides/watchdog.html
- phyCORE-AM64x – BSP PD24.1.0 Watchdog guide: https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.0/interfaceguides/watchdog.html
- phyCORE-AM67x – Hardware Watchdog: https://docs.phytec.com/projects/yocto-phycore-am67x/en/bsp-yocto-ampliphy-am67x-pd25.1.0/interfaceguides/watchdog.html
- phyCORE-AM62Ax – Watchdog: https://docs.phytec.com/projects/yocto-phycore-am62ax/en/bsp-yocto-ampliphy-am62ax-pd24.1.2/interfaceguides/watchdog.html
- phyCORE-AM64x – Interface Guides: https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/interfaceguides/

.. END:list:0:5:10
