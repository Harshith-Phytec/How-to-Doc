.. _how-to-collect-system-information-for-phytec-technical-support:

==============================================================
How to Collect System Information for PHYTEC Technical Support
==============================================================

.. START:section:0:0

.. END:section:0:0

Collect platform identity, software version, boot messages, detected hardware, interface status, and test results before submitting a support request.

.. START:section:0:1

1. Purpose
==========

.. END:section:0:1

This guide is based on the uploaded PHYTEC console log. It describes the system details and commands shown in that log and organizes them into a support-information checklist. Use it to provide technical support with the platform context and evidence of the issue. The example log identifies an AM335x-based PHYTEC platform and contains bootloader, Linux startup, device-detection, interface-testing, and system-time information.

.. START:section:0:2

2. Record the Platform and Software Versions
============================================

.. END:section:0:2

The boot log contains the following platform/version details. Include the corresponding lines from your own system log when contacting support.

.. START:list:0:2:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["Bootloader: barebox 2018.11.0-bsp-yocto-am335x-pd19.1.1", "Board identification in bootloader: Phytec phyCORE AM335x", "Linux kernel: 4.14.78-bsp-yocto-am335x-pd19.1.1", "Kernel build information: GCC 7.3.0; build line shown in the log", "Linux device-tree machine model: Phytec AM335x phyBOARD-WEGA", "Distribution/banner: The Yogurt Distribution BSP-Yocto-AM335x-PD19.1.1", "Hostname shown after startup: phyboard-wega-am335x-2", "Boot source shown: NAND"]}

- Bootloader: barebox 2018.11.0-bsp-yocto-am335x-pd19.1.1
- Board identification in bootloader: Phytec phyCORE AM335x
- Linux kernel: 4.14.78-bsp-yocto-am335x-pd19.1.1
- Kernel build information: GCC 7.3.0; build line shown in the log
- Linux device-tree machine model: Phytec AM335x phyBOARD-WEGA
- Distribution/banner: The Yogurt Distribution BSP-Yocto-AM335x-PD19.1.1
- Hostname shown after startup: phyboard-wega-am335x-2
- Boot source shown: NAND

.. END:list:0:2:1

Relevant boot-log lines include the barebox version and board name, the Linux version line, the machine-model line, the kernel command line, and the distribution welcome banner. Preserve these lines in the attached log rather than manually transcribing only a version number.

.. START:section:0:3

3. Collect the Complete Boot and Kernel Log
===========================================

.. END:section:0:3

The supplied file captures bootloader output, Linux kernel initialization, systemd startup, device-driver messages, and later interactive test commands. For a support case, attach the full console log from power-on through the point where the issue occurs.

Make sure the capture includes:

.. START:list:0:3:2

.. LIST_META: {"type": "bullet", "head": "", "items": ["barebox version, board identification, and boot-source messages", "Linux kernel version, CPU/architecture, machine model, and kernel command line", "storage/NAND and UBI/UBIFS messages", "driver registration and peripheral probe messages", "systemd startup messages and warnings/errors", "the exact command entered to test the problem and the complete response"]}

- barebox version, board identification, and boot-source messages
- Linux kernel version, CPU/architecture, machine model, and kernel command line
- storage/NAND and UBI/UBIFS messages
- driver registration and peripheral probe messages
- systemd startup messages and warnings/errors
- the exact command entered to test the problem and the complete response

.. END:list:0:3:2

The log contains examples of errors or warnings that may be relevant to investigation, including persistent-state loading messages, RTC oscillator/read warnings, touchscreen probe failure, pinmux-related messages, and audio DAPM output. Report the messages in context; do not assume every warning is the cause of the reported problem.

.. START:section:0:4

4. Record Detected Hardware and Driver Information
==================================================

.. END:section:0:4

The supplied log shows hardware identification and detection for the following areas. Include the relevant lines when the issue involves one of these devices.

.. START:list:0:4:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["NAND: Micron MT29F1G08ABAEAH4, 128 MiB; booting from NAND; MTD partitions and UBI/UBIFS root filesystem", "Ethernet: CPSW driver, eth0/eth1 interfaces, PHY discovery and MAC addresses; link-up messages report 100 Mbps/Full", "USB: MUSB host controllers, USB hub/device enumeration, vendor/product IDs and device descriptions", "UART/serial: OMAP UART0 and UART1 registration; console uses ttyO0 at 115200", "I2C: OMAP I2C bus registered at 400 kHz; EEPROM and RTC devices are reported", "CAN: can0 interface and CAN controller driver registration", "Display: tilcdc framebuffer device fb0 and DRM initialization", "Audio: McASP/TLV320AIC3x audio mapping message", "Wi-Fi: wlan0, wireless module loading, wpa_supplicant and hostapd activity"]}

- NAND: Micron MT29F1G08ABAEAH4, 128 MiB; booting from NAND; MTD partitions and UBI/UBIFS root filesystem
- Ethernet: CPSW driver, eth0/eth1 interfaces, PHY discovery and MAC addresses; link-up messages report 100 Mbps/Full
- USB: MUSB host controllers, USB hub/device enumeration, vendor/product IDs and device descriptions
- UART/serial: OMAP UART0 and UART1 registration; console uses ttyO0 at 115200
- I2C: OMAP I2C bus registered at 400 kHz; EEPROM and RTC devices are reported
- CAN: can0 interface and CAN controller driver registration
- Display: tilcdc framebuffer device fb0 and DRM initialization
- Audio: McASP/TLV320AIC3x audio mapping message
- Wi-Fi: wlan0, wireless module loading, wpa_supplicant and hostapd activity

.. END:list:0:4:1

For a device-specific problem, include the matching detection lines plus the test output. The log itself is evidence of what the kernel detected during that boot; it does not necessarily prove that every peripheral passed a functional test.

.. START:section:0:5

5. Capture Interface Status and Test Results
============================================

.. END:section:0:5

The uploaded log uses the following commands during its interface tests. When reporting a similar issue, include the command and its output, along with the connection setup and expected result.

Ethernet
--------

.. START:code:0:5:2

.. code-block:: console

   $ ifconfig
   $ ifconfig eth0
   $ ifconfig eth0 192.168.1.25 up
   $ ping -I eth0 google.com
   $ ifconfig eth1
   $ ifconfig eth1 192.168.1.52 up
   $ ping -I eth1 google.com

.. END:code:0:5:2

The log tests eth0 and eth1 separately and records link state, IP configuration, and ping behavior. For your report, identify which port and cable were tested, the configured address, and whether the test succeeded.

CAN
---

.. START:code:0:5:5

.. code-block:: console

   $ ip link set can0 down
   $ ip link set can0 type can bitrate 500000
   $ ip link set can0 up
   $ candump can0
   $ cansend can0 123#4567

.. END:code:0:5:5

Include the configured bitrate, whether can0 was brought up, candump output, and the result of sending the test frame. State whether another CAN node was connected and expected to receive/respond.

USB
---

.. START:code:0:5:8

.. code-block:: console

   $ lsusb
   $ dmesg | grep "USB"
   $ lsmod
   $ ls /lib/modules/4.14.78-bsp-yocto-am335x-pd19.1.1/extra/

.. END:code:0:5:8

Include USB device enumeration, relevant USB kernel messages, loaded modules, and any module files inspected. Also mention the physical USB port, cable, peripheral, and whether the device was attached during boot or afterward.

Wi-Fi
-----

.. code-block:: console

   $ wpa_supplicant -B -Dnl80211 -i wlan0 -c /etc/wpa_supplicant.conf
   $ ping -I wlan0 -c 15 google.com
   $ ps
   $ killall wpa_supplicant
   $ ifconfig wlan0 192.168.0.1
   $ hostapd -B /etc/hostapd.conf -P /var/run/hostapd.pid
   $ udhcpd /etc/udhcpd.conf

The log includes Wi-Fi client and access-point setup activity. Include the exact mode being tested (client or AP), relevant configuration filenames, startup messages, interface state, and ping result. Remove Wi-Fi passwords, keys, or other credentials from any shared configuration or log before sending.

Storage and Audio
-----------------

.. START:code:0:5:14

.. code-block:: console

   $ mount /dev/mmcblk0p1 /mnt/
   $ ls
   $ aplay test.wav
   $ umount /mnt/
   $ mount /dev/sda2 /mnt/
   $ ls
   $ umount /mnt/

.. END:code:0:5:14

The log demonstrates mounting media under /mnt, listing its contents, playing a WAV file, and unmounting. Include which card/USB storage was used, the partition node shown in your system, whether mounting succeeded, and the exact aplay output if audio playback failed.

.. START:section:0:6

6. Collect Date and RTC Information
===================================

.. END:section:0:6

The log includes system-date setting and hardware-clock operations. If the issue involves timestamps, boot-time clock values, or RTC behavior, include the relevant date and hwclock output.

.. code-block:: console

   $ date
   $ hwclock -w -f /dev/rtc0
   $ hwclock -r -f /dev/rtc0
   $ date

Also include any RTC-related boot messages, such as the reported oscillator failure or inability to read the hardware clock, if they appear on your system. Avoid changing the date or writing to the RTC solely for data collection; the commands above are examples from the supplied test log, and the write operation changes clock state.

.. START:section:0:7

7. Describe the Issue Clearly
=============================

.. END:section:0:7

Along with the log and command output, write a short issue description containing:

.. START:list:0:7:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["Board/product name and any board revision or serial label available to you", "BSP/image identity and the version details from Section 2", "Peripheral or function being tested and the physical connection setup", "Exact steps to reproduce the issue", "Expected behavior versus observed behavior", "Whether the issue happens every time, only after reboot, or only after reconnecting a device", "The command entered, complete output, and timestamp or approximate point in the log", "Any changes made before the issue appeared, and whether another board/image behaves differently"]}

- Board/product name and any board revision or serial label available to you
- BSP/image identity and the version details from Section 2
- Peripheral or function being tested and the physical connection setup
- Exact steps to reproduce the issue
- Expected behavior versus observed behavior
- Whether the issue happens every time, only after reboot, or only after reconnecting a device
- The command entered, complete output, and timestamp or approximate point in the log
- Any changes made before the issue appeared, and whether another board/image behaves differently

.. END:list:0:7:1

.. START:section:0:8

8. Support Submission Checklist
===============================

.. END:section:0:8

.. START:list:0:8:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Attach the full boot and console log—not just a few copied error lines.", "Include bootloader, Linux kernel, BSP banner, board model, and boot-source lines.", "Include relevant hardware-detection and driver messages for the affected interface.", "Include the exact test command(s) and complete output.", "Include interface configuration and connection details, where applicable.", "Describe the symptom, expected result, reproduction steps, and frequency.", "Remove passwords, Wi-Fi credentials, private keys, or sensitive network details before sharing."]}

- Attach the full boot and console log—not just a few copied error lines.
- Include bootloader, Linux kernel, BSP banner, board model, and boot-source lines.
- Include relevant hardware-detection and driver messages for the affected interface.
- Include the exact test command(s) and complete output.
- Include interface configuration and connection details, where applicable.
- Describe the symptom, expected result, reproduction steps, and frequency.
- Remove passwords, Wi-Fi credentials, private keys, or sensitive network details before sharing.

.. END:list:0:8:0

.. START:section:0:9

9. Example Platform Summary from the Supplied Log
=================================================

.. END:section:0:9

The uploaded log identifies a PHYTEC phyCORE AM335x / phyBOARD-WEGA system, running BSP-Yocto-AM335x-PD19.1.1 with Linux kernel 4.14.78-bsp-yocto-am335x-pd19.1.1 and barebox 2018.11.0-bsp-yocto-am335x-pd19.1.1. The captured boot uses NAND and reports a Micron 128 MiB NAND device. The log also includes test activity for Ethernet, CAN, USB, Wi-Fi, storage, audio playback, and RTC/date handling.
