.. _how-to-configure-date-time-and-timezone-in-linux:

=================================================
How to Configure Date, Time and Timezone in Linux
=================================================

.. START:section:0:0

.. END:section:0:0

Customer Engineering Guide | PHYTEC Embedded Linux | Example platform: phyBOARD-Pollux (i.MX 8M Plus)

.. START:section:0:1

1. Purpose and Scope
====================

.. END:section:0:1

This guide describes how to inspect and set Linux system time, configure the timezone, check synchronization status, and verify the hardware real-time clock (RTC). The procedures are suitable for embedded Linux targets, including PHYTEC platforms, when the relevant utilities and kernel drivers are included in the BSP image.

Linux maintains a software system clock while powered on. A hardware RTC can retain date/time while the board is powered off, typically using a backup battery or another supported retention supply. At boot, the system may initialize its clock from the RTC, then correct it through NTP/network time synchronization. The exact startup sequence depends on the image configuration.

.. START:section:0:2

2. Date and Time Concepts
=========================

.. END:section:0:2

.. START:table:0:2:0

.. csv-table::
   :header: "Clock / setting", "Purpose", "Typical Linux interface"
   :align: center
   :class: align-center

   "System clock", "Current time used by Linux processes", "`date`, `timedatectl`"
   "Timezone", "Local-time display and conversion rules", "`timedatectl`, `/etc/localtime`"
   "Hardware RTC", "Maintains time across power loss if backed up", "`hwclock`, `/dev/rtc*`"
   "Network time (NTP)", "Synchronizes clock to a time server", "systemd-timesyncd, chrony, ntpd"

.. END:table:0:2:0

.. START:important:0:2:1

.. important::

   Setting a timezone changes how local time is displayed; it does not change the underlying UTC-based system clock. RTC handling may be configured to store UTC or local time. UTC is generally recommended for embedded Linux systems.

.. END:important:0:2:1

.. START:section:0:3

3. Prerequisites
================

.. END:section:0:3

.. START:list:0:3:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Boot the board into the intended PHYTEC BSP image and access a shell via serial console or SSH.", "Confirm whether systemd and timedatectl are available; minimal embedded images may use BusyBox utilities instead.", "Check whether the RTC device is enabled in the device tree and whether the correct kernel driver is loaded.", "Use root or sudo privileges for clock changes, RTC writes, and some diagnostic commands."]}

- Boot the board into the intended PHYTEC BSP image and access a shell via serial console or SSH.
- Confirm whether systemd and timedatectl are available; minimal embedded images may use BusyBox utilities instead.
- Check whether the RTC device is enabled in the device tree and whether the correct kernel driver is loaded.
- Use root or sudo privileges for clock changes, RTC writes, and some diagnostic commands.

.. END:list:0:3:0

.. START:section:0:4

4. Inspect the Current System Date and Time
===========================================

.. END:section:0:4

4.1 Display current date/time
-----------------------------

.. START:code:0:4:1

.. code-block:: console

   Target$ date

.. END:code:0:4:1

.. START:code:0:4:2

.. code-block:: console

   Target$ date -u

.. END:code:0:4:2

Expected / illustrative: The first command displays local time based on the configured timezone. The `-u` command displays UTC. Sample format: `Sun Dec 27 14:30:00 UTC 2026` (actual output depends on the target clock and timezone).

4.2 Check system time and timezone with timedatectl
---------------------------------------------------

.. START:code:0:4:5

.. code-block:: console

   Target$ timedatectl status

.. END:code:0:4:5

Expected / illustrative: On a systemd-based image, output commonly includes Local time, Universal time, RTC time, Time zone, System clock synchronized, and NTP service. If `timedatectl` is not installed or systemd is absent, use `date`, `hwclock`, and the image's NTP service tools instead.

4.3 Check whether systemd is available
--------------------------------------

.. START:code:0:4:8

.. code-block:: console

   Target$ ps | grep -E 'systemd|timesyncd|chronyd|ntpd'

.. END:code:0:4:8

.. START:code:0:4:9

.. code-block:: console

   Target$ which timedatectl hwclock date

.. END:code:0:4:9

BusyBox-based images may provide applets with reduced options. Check the exact command help (`date --help`, `hwclock --help`) before relying on options documented for full GNU utilities.

.. START:section:0:5

5. Set the System Date and Time
===============================

.. END:section:0:5

5.1 Set time using timedatectl (systemd)
----------------------------------------

.. START:code:0:5:1

.. code-block:: console

   Target# timedatectl set-time '2026-12-27 14:30:00'

.. END:code:0:5:1

.. START:code:0:5:2

.. code-block:: console

   Target# date

.. END:code:0:5:2

Expected / illustrative: The system clock should now show the requested date/time in the configured timezone. Use a valid target date and time; the example is for command syntax only.

5.2 Set date/time using date (GNU or BusyBox variant)
-----------------------------------------------------

.. START:code:0:5:5

.. code-block:: console

   Target# date -s '2026-12-27 14:30:00'

.. END:code:0:5:5

The accepted date string and supported flags can vary by date implementation. If the command fails, consult `date --help` on the target. Do not assume a host PC's syntax is identical to the embedded image.

5.3 Enable or disable network time synchronization
--------------------------------------------------

.. START:code:0:5:8

.. code-block:: console

   Target# timedatectl set-ntp true

.. END:code:0:5:8

.. START:code:0:5:9

.. code-block:: console

   Target$ timedatectl status

.. END:code:0:5:9

If NTP is enabled and a network time service is running, the manually set time may be adjusted shortly afterward. For a deterministic manual test, disable NTP temporarily if permitted, set the clock, verify it, and re-enable synchronization when required.

.. START:code:0:5:11

.. code-block:: console

   Target# timedatectl set-ntp false

.. END:code:0:5:11

Do not leave production devices with NTP disabled unless the system design explicitly requires a manually maintained clock.

.. START:section:0:6

6. Configure the Timezone
=========================

.. END:section:0:6

6.1 List available timezone names
---------------------------------

.. START:code:0:6:1

.. code-block:: console

   Target$ timedatectl list-timezones

.. END:code:0:6:1

Timezone entries use the IANA database naming convention, such as `Asia/Kolkata`, `Europe/Berlin`, or `America/New_York`. The available list depends on the timezone database included in the root filesystem.

6.2 Set timezone
----------------

.. START:code:0:6:4

.. code-block:: console

   Target# timedatectl set-timezone Asia/Kolkata

.. END:code:0:6:4

.. START:code:0:6:5

.. code-block:: console

   Target$ timedatectl status

.. END:code:0:6:5

Expected / illustrative: The Time zone field should report `Asia/Kolkata` and local time should reflect India Standard Time (UTC+05:30).

6.3 Check timezone files on minimal images
------------------------------------------

.. START:code:0:6:8

.. code-block:: console

   Target$ ls -l /etc/localtime

.. END:code:0:6:8

.. START:code:0:6:9

.. code-block:: console

   Target$ cat /etc/timezone 2>/dev/null

.. END:code:0:6:9

Some embedded images use a symlink from `/etc/localtime` to a zoneinfo file; others copy the timezone data or omit `/etc/timezone`. A missing file alone does not prove that timezone configuration is broken.

6.4 Set timezone without timedatectl (if supported)
---------------------------------------------------

.. START:code:0:6:12

.. code-block:: console

   Target# ln -sf /usr/share/zoneinfo/Asia/Kolkata /etc/localtime

.. END:code:0:6:12

This direct method requires timezone database files and may be overwritten by image scripts or configuration management. Confirm the path exists and use the BSP's supported persistence method.

.. START:section:0:7

7. Verify the Hardware Clock (RTC)
==================================

.. END:section:0:7

7.1 Identify RTC device nodes
-----------------------------

.. START:code:0:7:1

.. code-block:: console

   Target$ ls -l /dev/rtc*

.. END:code:0:7:1

.. START:code:0:7:2

.. code-block:: console

   Target$ dmesg | grep -i rtc

.. END:code:0:7:2

Expected / illustrative: A supported RTC may appear as `/dev/rtc` or `/dev/rtc0`, with kernel messages identifying the driver and device. Names vary by platform and kernel.

7.2 Read the hardware clock
---------------------------

.. START:code:0:7:5

.. code-block:: console

   Target# hwclock --show

.. END:code:0:7:5

.. START:code:0:7:6

.. code-block:: console

   Target# hwclock --show --utc

.. END:code:0:7:6

Expected / illustrative: The command should return a date/time value from the RTC. Option support varies; use `hwclock --help` if the installed BusyBox or util-linux version rejects an option.

7.3 Write system time to RTC
----------------------------

.. START:code:0:7:9

.. code-block:: console

   Target# hwclock --systohc

.. END:code:0:7:9

This writes the current system clock to the hardware RTC. Use the BSP's configured UTC/local RTC policy. The `--utc` option or equivalent may be needed depending on the utility and system configuration.

7.4 Read RTC into system clock
------------------------------

.. START:code:0:7:12

.. code-block:: console

   Target# hwclock --hctosys

.. END:code:0:7:12

This sets the system clock from the hardware RTC. It is normally performed during boot by system startup scripts or services; manual use is mainly for controlled diagnosis. Ensure the RTC has a valid time before running this command.

.. START:section:0:8

8. Troubleshooting and Verification
===================================

.. END:section:0:8

.. START:table:0:8:0

.. csv-table::
   :header: "Symptom", "Possible cause", "Recommended check"
   :align: center
   :class: align-center

   "Wrong local time, UTC correct", "Timezone mismatch", "Check `timedatectl`, set correct zone"
   "Clock resets after power-off", "RTC backup power or RTC driver issue", "Check RTC node, battery/backup supply, kernel logs"
   "Manual time changes then reverts", "NTP service adjusts clock", "Check `timedatectl`, timesyncd/chrony/ntpd status"
   "hwclock not found", "Utility missing from minimal image", "Add util-linux hwclock or supported RTC utility to BSP"
   "No RTC device node", "Driver/DT/RTC hardware configuration", "Check device tree, kernel config, `dmesg`"
   "RTC differs from system time", "UTC/local policy or clock drift", "Check RTC mode, synchronization service, and startup scripts"

.. END:table:0:8:0

.. START:section:0:9

9. Final Validation Checklist
=============================

.. END:section:0:9

.. START:list:0:9:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Record board model/revision, BSP release, kernel version, and whether systemd is present.", "Verify local time and UTC time using `date` and `date -u`.", "Set the intended timezone and confirm it after reboot.", "Check NTP synchronization status and confirm the clock does not unexpectedly jump.", "Read the RTC using `hwclock --show` and confirm a valid date/time.", "Perform a controlled power-cycle test to confirm RTC retention, then compare RTC and system time after boot.", "Document whether the RTC stores UTC or local time and which service synchronizes it."]}

- Record board model/revision, BSP release, kernel version, and whether systemd is present.
- Verify local time and UTC time using `date` and `date -u`.
- Set the intended timezone and confirm it after reboot.
- Check NTP synchronization status and confirm the clock does not unexpectedly jump.
- Read the RTC using `hwclock --show` and confirm a valid date/time.
- Perform a controlled power-cycle test to confirm RTC retention, then compare RTC and system time after boot.
- Document whether the RTC stores UTC or local time and which service synchronizes it.

.. END:list:0:9:0

.. START:section:0:10

10. PHYTEC and Linux References
===============================

.. END:section:0:10

.. START:list:0:10:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["PHYTEC BSP documentation portal: https://docs.phytec.com/latest/", "PHYTEC phyBOARD-Pollux product overview: https://www.phytec.in/en/produkte/single-board-computer/phyboard-pollux/", "systemd timedatectl manual: https://www.freedesktop.org/software/systemd/man/latest/timedatectl.html", "util-linux hwclock manual: https://man7.org/linux/man-pages/man8/hwclock.8.html", "GNU date manual: https://www.gnu.org/software/coreutils/manual/html_node/date-invocation.html"]}

- PHYTEC BSP documentation portal: https://docs.phytec.com/latest/
- PHYTEC phyBOARD-Pollux product overview: https://www.phytec.in/en/produkte/single-board-computer/phyboard-pollux/
- systemd timedatectl manual: https://www.freedesktop.org/software/systemd/man/latest/timedatectl.html
- util-linux hwclock manual: https://man7.org/linux/man-pages/man8/hwclock.8.html
- GNU date manual: https://www.gnu.org/software/coreutils/manual/html_node/date-invocation.html

.. END:list:0:10:0

.. START:note:0:10:1

.. note::

   This guide provides general Linux procedures for PHYTEC embedded targets. Confirm the exact command syntax, RTC driver, boot-time clock policy, and timezone persistence behavior against the selected board and BSP release.

.. END:note:0:10:1
