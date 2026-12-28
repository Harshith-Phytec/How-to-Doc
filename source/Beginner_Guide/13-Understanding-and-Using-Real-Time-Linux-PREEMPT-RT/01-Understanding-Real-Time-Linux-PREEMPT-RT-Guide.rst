.. START:section:0:0

.. END:section:0:0

Understanding and Using Real-Time Linux (PREEMPT_RT)
====================================================

PHYTEC Embedded Linux Technical Guide

A practical introduction to real-time Linux concepts, PHYTEC PREEMPT_RT BSP availability, system checks, task scheduling, and latency evaluation.

.. START:table:0:0:3

.. note::

   IMPORTANT: PREEMPT_RT support is specific to the processor platform, BSP release, image, and kernel configuration. The commands and procedures in this guide are for inspection and controlled testing; they do not turn a standard kernel into a real-time kernel.

.. END:table:0:0:3

.. START:section:0:1

1. What Is Real-Time Linux?
===========================

.. END:section:0:1

Real-Time Linux is Linux configured and used to respond to events within predictable timing limits. The key goal is not simply higher average speed; it is to reduce and control the delay between an event occurring and the system responding.

A real-time system is evaluated by response time, latency, and jitter:

.. START:list:0:1:2

.. LIST_META: {"type": "bullet", "head": "", "items": ["Latency: the delay between an event or request and the system’s response.", "Jitter: variation in the timing of repeated responses.", "Determinism: the ability to keep response timing predictable under defined operating conditions."]}

- Latency: the delay between an event or request and the system’s response.
- Jitter: variation in the timing of repeated responses.
- Determinism: the ability to keep response timing predictable under defined operating conditions.

.. END:list:0:1:2

Examples include industrial control, precise data acquisition, motor-control coordination, and communication tasks where timing consistency matters. Whether Linux alone is suitable depends on the required deadline and system design.

.. START:section:0:2

2. Standard Linux vs. Real-Time Linux
=====================================

.. END:section:0:2

.. START:table:0:2:0

.. csv-table::
   :header: "Aspect", "Standard Linux", "PREEMPT_RT Linux"
   :align: center
   :class: align-center

   "Main objective", "General-purpose throughput, responsiveness, and fairness", "More predictable scheduling and lower worst-case response delays"
   "Kernel preemption", "Preemption depends on kernel configuration and execution context", "More kernel paths can be preempted; many interrupt handlers become threaded"
   "Latency", "Can vary significantly with workload and kernel activity", "Designed to reduce latency variation and improve responsiveness"
   "Guarantee", "Not inherently a hard real-time deadline guarantee", "Improves real-time behavior, but does not guarantee every deadline"
   "Typical use", "General embedded Linux applications", "Linux tasks requiring more deterministic timing"

.. END:table:0:2:0

.. START:section:0:3

3. What Is PREEMPT_RT?
======================

.. END:section:0:3

PREEMPT_RT is a set of Linux kernel real-time changes that makes kernel execution more preemptible and improves the ability of high-priority tasks to run promptly. PHYTEC release documentation describes its ampliphy-rt distribution as integrating Linux with PREEMPT_RT patches for real-time performance.

.. START:list:0:3:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["Kernel preemption: allows a running kernel task to be interrupted by a higher-priority task in more situations.", "Threaded interrupts: moves much interrupt handling into schedulable kernel threads where supported, allowing priority-based scheduling.", "Priority-based scheduling: real-time policies such as FIFO and Round Robin can be used by appropriately privileged applications.", "Reduced latency and jitter: the design aims to improve response-time consistency; measured performance still depends on hardware, drivers, load, and configuration."]}

- Kernel preemption: allows a running kernel task to be interrupted by a higher-priority task in more situations.
- Threaded interrupts: moves much interrupt handling into schedulable kernel threads where supported, allowing priority-based scheduling.
- Priority-based scheduling: real-time policies such as FIFO and Round Robin can be used by appropriately privileged applications.
- Reduced latency and jitter: the design aims to improve response-time consistency; measured performance still depends on hardware, drivers, load, and configuration.

.. END:list:0:3:1

PREEMPT_RT is not the same as a separate microcontroller real-time core. Some SoCs combine Linux-capable application cores with dedicated real-time processors; those can be used to offload highly time-critical functions.

.. START:section:0:4

4. PHYTEC Official PREEMPT_RT BSP References
============================================

.. END:section:0:4

The following PHYTEC release documentation currently identifies PREEMPT_RT or the ampliphy-rt distribution. Availability should be checked against the exact product kit and release before flashing.

.. START:table:0:4:1

.. csv-table::
   :header: "PHYTEC platform / BSP", "Official documentation finding", "Reference"
   :align: center
   :class: align-center

   "phyCORE-AM64x — PD23.2.1", "Release notes introduce ampliphy-rt with PREEMPT_RT patches; mention up to 300 µs worst-case latency under heavy memory load for that release.", "PHYTEC AM64x PD23.2.1 release notes"
   "phyCORE-AM57x — PD24.1.0", "Release notes introduce the ampliphy-rt Yocto distribution integrating Linux with PREEMPT_RT patches.", "PHYTEC AM57x PD24.1.0 release notes"
   "phyCORE-AM64x — PD26.1.0", "Supported builds list phytec-headless-image with ampliphy-rt for the phyboard-electra-am64xx-2 kit; notes up to 600 µs worst-case latency under heavy memory load.", "PHYTEC AM64x PD26.1.0 release notes"
   "phyCORE-AM62Ax — PD26.1.0", "Supported builds list phytec-headless-image with ampliphy-rt for the phyboard-lyra-am62axx-2 kit, explicitly enabling PREEMPT_RT.", "PHYTEC AM62Ax PD26.1.0 release notes"

.. END:table:0:4:1

Latency values above are release-specific reported figures, not universal guarantees or expected results for every board/application. Always refer to the matching PHYTEC release notes and perform measurements on the actual target.

.. START:section:0:5

5. Before Using PREEMPT_RT on a PHYTEC Board
============================================

.. END:section:0:5

.. START:list:0:5:0

.. LIST_META: {"type": "enumerated", "head": "", "items": ["Identify the exact SOM, carrier board, and kit revision.", "Record the installed BSP release, Linux kernel version, and image/distribution.", "Open the official PHYTEC product documentation and release notes for that platform.", "Confirm whether the release provides an ampliphy-rt distribution/image and whether the supported build table matches your kit.", "Use the official image and flashing procedure for the exact release. Back up important data and do not replace the production image without an approved recovery plan."]}

#. Identify the exact SOM, carrier board, and kit revision.
#. Record the installed BSP release, Linux kernel version, and image/distribution.
#. Open the official PHYTEC product documentation and release notes for that platform.
#. Confirm whether the release provides an ampliphy-rt distribution/image and whether the supported build table matches your kit.
#. Use the official image and flashing procedure for the exact release. Back up important data and do not replace the production image without an approved recovery plan.

.. END:list:0:5:0

A standard PHYTEC image or an older BSP may not contain PREEMPT_RT. Do not assume that installing a scheduling utility or changing a task priority enables kernel real-time support.

.. START:section:0:6

6. Identify the Running Board, BSP, and Kernel
==============================================

.. END:section:0:6

Run these read-only commands from the board’s Linux shell. They help collect system identity and kernel information; their output alone may not prove that PREEMPT_RT is enabled.

.. START:table:0:6:1

.. code-block:: console

   $ uname -a

.. END:table:0:6:1

Shows kernel release, architecture, and build information.

.. START:table:0:6:3

.. code-block:: console

   $ cat /etc/os-release

.. END:table:0:6:3

Shows distribution information when the image provides this file.

.. START:table:0:6:5

.. code-block:: console

   $ cat /proc/version

.. END:table:0:6:5

Shows kernel version and compiler/build details.

.. START:table:0:6:7

.. code-block:: console

   $ cat /proc/cmdline

.. END:table:0:6:7

Shows kernel boot arguments.

.. START:table:0:6:9

.. code-block:: console

   $ dmesg | head -n 40

.. END:table:0:6:9

Displays early kernel messages; output may vary by image and permissions.

Check for a real-time kernel configuration if the running kernel exposes its configuration:

.. START:table:0:6:12

.. code-block:: console

   $ zcat /proc/config.gz | grep -E 'CONFIG_PREEMPT_RT|CONFIG_PREEMPT='

.. END:table:0:6:12

Works only if /proc/config.gz is enabled and available.

.. START:table:0:6:14

.. code-block:: console

   $ grep -E 'CONFIG_PREEMPT_RT|CONFIG_PREEMPT=' /boot/config-$(uname -r)

.. END:table:0:6:14

Works only if the matching kernel config file is installed in /boot.

A configuration value such as CONFIG_PREEMPT_RT=y is a strong indicator. If configuration files are unavailable, consult the BSP build metadata and PHYTEC release documentation. Kernel version alone is not sufficient to identify the active real-time configuration.

.. START:section:0:7

7. Check Real-Time Scheduling Tools
===================================

.. END:section:0:7

Availability of tools such as chrt, cyclictest, and rt-tests depends on the image package set. These commands may not be installed in a minimal production image.

.. START:table:0:7:1

.. csv-table::
   :header: "command -v chrt"
   :align: center
   :class: align-center

   "command -v cyclictest"
   "chrt --help"

.. END:table:0:7:1

Use the installed tool’s help to confirm supported options.

If a command is missing, do not download an arbitrary binary for the target. Use the package/build instructions and software repositories associated with the specific PHYTEC BSP.

.. START:section:0:8

8. Run a Controlled Real-Time Scheduling Test
=============================================

.. END:section:0:8

If chrt is available and you have the required permissions, you can inspect or launch a test process using a real-time scheduling policy. First review the tool help and local system policy.

.. START:table:0:8:1

.. code-block:: console

   $ chrt -p <PID>

.. END:table:0:8:1

Displays scheduling policy and priority for an existing process. Replace <PID> with a real process ID.

.. START:table:0:8:3

.. code-block:: console

   $ chrt -f 50 <command>

.. END:table:0:8:3

Example form for launching a command with SCHED_FIFO priority 50. Replace <command> with a short test program or approved test command.

SCHED_FIFO is a real-time policy. A task that runs at an inappropriate priority or fails to block/yield can starve normal system tasks, including shell access. Use only short, supervised tests and follow your system’s privilege and safety policy. Do not run this example against safety-critical production workloads.

.. START:section:0:9

9. Measure Latency and Jitter
=============================

.. END:section:0:9

A common Linux real-time evaluation tool is cyclictest, supplied by the rt-tests project. PHYTEC BSP images may or may not include it by default. The exact options depend on the version installed.

.. START:table:0:9:1

.. code-block:: console

   $ cyclictest --help

.. END:table:0:9:1

Check the installed cyclictest version and available arguments first.

.. START:table:0:9:3

.. code-block:: console

   $ cyclictest -m -Sp 80 -i 1000 -D 60s

.. END:table:0:9:3

Example 60-second measurement on versions supporting these options; confirm with --help before use. Requires appropriate privileges for real-time scheduling and memory locking.

Record the test duration, scheduling priority, interval, CPU load, memory load, kernel/BSP release, and maximum/average latency. Run the same test under idle and representative application load. A short test is useful for initial checks but is not proof of worst-case behavior.

Interpretation: lower maximum latency and smaller variation generally indicate better timing behavior for the test conditions. Results depend on CPU frequency, power management, interrupts, drivers, memory pressure, thermal conditions, and the workload.

.. START:section:0:10

10. Practical Testing Workflow
==============================

.. END:section:0:10

Baseline — Boot the standard image (if available), capture system identity, and run a repeatable latency test.

Real-time image — Flash the official PHYTEC ampliphy-rt image for the supported kit/release and boot it using the documented process.

Verify — Record kernel and distribution details; confirm PREEMPT_RT configuration using available build/config evidence.

Measure idle — Run a fixed cyclictest or application timing test and save the complete output.

Measure load — Repeat while applying representative CPU, memory, I/O, and network load in a controlled test setup.

Compare — Compare maximum latency, average latency, jitter, and missed deadlines across runs.

Validate application — Test the actual I/O path, drivers, and application timing; kernel latency tests alone do not validate end-to-end control timing.

Document — Record board revision, BSP image, kernel, configuration, tool version, test duration, load, results, and known limitations.

.. START:section:0:11

11. Troubleshooting and Safety Notes
====================================

.. END:section:0:11

.. START:list:0:11:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["No PREEMPT_RT evidence: verify the exact BSP release and image; do not infer support from kernel version alone.", "cyclictest or chrt missing: these are optional userspace tools; check the PHYTEC BSP package/build documentation.", "Permission denied: real-time scheduling and memory locking may require elevated privileges or configured limits.", "High latency under load: identify CPU/memory/I/O pressure, interrupt activity, driver behavior, and power-management settings; repeat with controlled workloads.", "Unexpected system unresponsiveness: stop the test safely, avoid high FIFO priorities, and use a serial console or recovery procedure when appropriate.", "A PREEMPT_RT kernel does not automatically make every peripheral, driver, network protocol, or application hard real-time.", "Do not claim a hard deadline guarantee from a single latency run. Validate the complete system and application against requirements."]}

- No PREEMPT_RT evidence: verify the exact BSP release and image; do not infer support from kernel version alone.
- cyclictest or chrt missing: these are optional userspace tools; check the PHYTEC BSP package/build documentation.
- Permission denied: real-time scheduling and memory locking may require elevated privileges or configured limits.
- High latency under load: identify CPU/memory/I/O pressure, interrupt activity, driver behavior, and power-management settings; repeat with controlled workloads.
- Unexpected system unresponsiveness: stop the test safely, avoid high FIFO priorities, and use a serial console or recovery procedure when appropriate.
- A PREEMPT_RT kernel does not automatically make every peripheral, driver, network protocol, or application hard real-time.
- Do not claim a hard deadline guarantee from a single latency run. Validate the complete system and application against requirements.

.. END:list:0:11:0

.. START:section:0:12

12. Support Data Checklist
==========================

.. END:section:0:12

.. START:list:0:12:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["PHYTEC SOM / board / kit name and revision", "BSP release and image filename", "Linux kernel version and architecture", "Real-time distribution name and kernel configuration evidence", "Test tool name/version and exact command", "Test duration, interval, and scheduling priority", "Idle and loaded test results (especially maximum latency)", "Workload and CPU/memory/I/O/network load description", "Application/peripheral under test and required deadline", "Console logs, relevant dmesg output, and steps to reproduce"]}

- PHYTEC SOM / board / kit name and revision
- BSP release and image filename
- Linux kernel version and architecture
- Real-time distribution name and kernel configuration evidence
- Test tool name/version and exact command
- Test duration, interval, and scheduling priority
- Idle and loaded test results (especially maximum latency)
- Workload and CPU/memory/I/O/network load description
- Application/peripheral under test and required deadline
- Console logs, relevant dmesg output, and steps to reproduce

.. END:list:0:12:0

.. START:section:0:13

13. Official PHYTEC References
==============================

.. END:section:0:13

.. START:list:0:13:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["phyCORE-AM64x PD23.2.1 Release Notes", "https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd23.2.1/releasenotes/pd23.2.1.html", "phyCORE-AM57x PD24.1.0 Release Notes", "https://docs.phytec.com/projects/yocto-phycore-am57x/en/latest/releasenotes/pd24.1.0.html", "phyCORE-AM64x PD26.1.0 Release Notes", "https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/releasenotes/pd26.1.0.html", "phyCORE-AM62Ax PD26.1.0 Release Notes", "https://docs.phytec.com/projects/yocto-phycore-am62ax/en/latest/releasenotes/pd26.1.0.html", "PHYTEC product documentation and downloads", "https://www.phytec.in/en/support/downloads/", "PHYTEC phyCORE-AM64x product documentation", "https://phytec.com/pages/documentation/phycore-am64x", "PHYTEC AM64x real-time / industrial Ethernet overview", "https://www.phytec.eu/en/produkte/ezpire/industrial-ethernet/"]}

- phyCORE-AM64x PD23.2.1 Release Notes
- https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd23.2.1/releasenotes/pd23.2.1.html
- phyCORE-AM57x PD24.1.0 Release Notes
- https://docs.phytec.com/projects/yocto-phycore-am57x/en/latest/releasenotes/pd24.1.0.html
- phyCORE-AM64x PD26.1.0 Release Notes
- https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/releasenotes/pd26.1.0.html
- phyCORE-AM62Ax PD26.1.0 Release Notes
- https://docs.phytec.com/projects/yocto-phycore-am62ax/en/latest/releasenotes/pd26.1.0.html
- PHYTEC product documentation and downloads
- https://www.phytec.in/en/support/downloads/
- PHYTEC phyCORE-AM64x product documentation
- https://phytec.com/pages/documentation/phycore-am64x
- PHYTEC AM64x real-time / industrial Ethernet overview
- https://www.phytec.eu/en/produkte/ezpire/industrial-ethernet/

.. END:list:0:13:0
