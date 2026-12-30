.. START:section:0:0

.. END:section:0:0

HOW TO CREATE AND EXECUTE SHELL SCRIPTS IN LINUX
================================================

Creating • Executing • Automating Linux Commands

Technical guide for PHYTEC Linux / Yocto-based boards
=====================================================

.. START:section:0:1

1. Introduction
===============

.. END:section:0:1

A shell is a command interpreter that provides a way to interact with a Linux operating system. PHYTEC’s Linux application-development documentation describes connecting to a development kit through a serial console or SSH and using the target’s shell to work with the operating system.

A shell script is a text file containing a sequence of shell commands. Instead of typing the same commands one by one, you save them in a file and execute that file. Scripts can combine commands, variables, conditions and loops to automate repeatable tasks.

1.1 Why use shell scripts?
--------------------------

.. START:list:0:1:3

.. LIST_META: {"type": "bullet", "head": "", "items": ["Run a group of Linux commands in a fixed order.", "Repeat routine checks without manually entering each command.", "Automate simple tasks such as collecting system information or toggling an LED.", "Make setup and test procedures easier to repeat and document."]}

- Run a group of Linux commands in a fixed order.
- Repeat routine checks without manually entering each command.
- Automate simple tasks such as collecting system information or toggling an LED.
- Make setup and test procedures easier to repeat and document.

.. END:list:0:1:3

1.2 Where can scripts run?
--------------------------

PHYTEC documents native Linux application development by booting a PHYTEC development kit, connecting through serial or SSH, editing files with a text editor available in the image, and running the application on the target. A shell script follows this same target-side workflow.

1.3 Requirements
----------------

.. START:list:0:1:7

.. LIST_META: {"type": "bullet", "head": "", "items": ["A booted PHYTEC board with a Linux BSP image.", "Access to the Linux shell through serial console or SSH.", "A text editor available on the image, such as vi; nano may also be available.", "Permission to read or modify the resources used by the script."]}

- A booted PHYTEC board with a Linux BSP image.
- Access to the Linux shell through serial console or SSH.
- A text editor available on the image, such as vi; nano may also be available.
- Permission to read or modify the resources used by the script.

.. END:list:0:1:7

.. START:note:0:1:8

.. note::

   The available shell, utilities, editor and hardware paths depend on the PHYTEC board and BSP image. Check the documentation for the exact board before using hardware-specific examples.

.. END:note:0:1:8

.. START:section:0:2

2. Create a Shell Script
========================

.. END:section:0:2

2.1 Connect to the PHYTEC board
-------------------------------

Boot the board and log in using its serial console or SSH connection. At the Linux prompt, create a working directory for scripts:

.. START:code:0:2:2

.. code-block:: console

   $ mkdir -p ~/scripts
   $ cd ~/scripts

.. END:code:0:2:2

The tilde (~) represents the current user's home directory. The commands create a scripts directory if it does not already exist, then move into it.

2.2 Create a new script file
----------------------------

PHYTEC interface guides demonstrate creating a script with the vi editor:

.. code-block:: console

   $ vi system_info.sh

In vi, press i to enter Insert mode. Type or paste the script content. Press Esc to return to Command mode, then type :wq and press Enter to save and exit.

2.3 Add the interpreter line
----------------------------

A shell script commonly begins with a shebang line. It identifies the interpreter that should run the script. For a POSIX shell script, use:

.. code-block:: bash

   #!/bin/sh

Example: a simple system-information script.

.. code-block:: bash

   #!/bin/sh
   echo "PHYTEC Linux System Information"
   echo "-------------------------------"
   echo "Current user:"
   whoami
   echo "Current directory:"
   pwd
   echo "Kernel information:"
   uname -a
   echo "Filesystem usage:"
   df -h

2.4 Understand the commands
---------------------------

.. START:list:0:2:14

.. LIST_META: {"type": "bullet", "head": "", "items": ["#!/bin/sh selects the shell interpreter.", "echo prints a message or heading to the terminal.", "whoami displays the current user.", "pwd displays the current working directory.", "uname -a displays kernel and system information.", "df -h displays filesystem usage in a human-readable format."]}

- #!/bin/sh selects the shell interpreter.
- echo prints a message or heading to the terminal.
- whoami displays the current user.
- pwd displays the current working directory.
- uname -a displays kernel and system information.
- df -h displays filesystem usage in a human-readable format.

.. END:list:0:2:14

Save the file after entering all lines. Keep commands on separate lines for readability. The script executes commands in the order in which they appear.

.. START:section:0:3

3. Make the Script Executable and Run It
========================================

.. END:section:0:3

3.1 Check the script file
-------------------------

.. START:code:0:3:1

.. code-block:: console

   $ ls -l system_info.sh
   $ cat system_info.sh

.. END:code:0:3:1

The ls command displays file permissions and the file name. The cat command prints the script content so you can review it before execution.

3.2 Add execute permission
--------------------------

PHYTEC’s GPIO interface guide demonstrates making a shell script executable with chmod:

.. code-block:: console

   $ chmod +x system_info.sh

The +x permission allows the file to be executed as a program by users who have the required permissions.

3.3 Execute the script
----------------------

.. START:code:0:3:8

.. code-block:: console

   $ ./system_info.sh

.. END:code:0:3:8

The ./ prefix tells the shell to run the script located in the current directory. The output should show the heading, current user, directory, kernel information and filesystem usage.

3.4 Alternative: run through the shell
--------------------------------------

.. code-block:: console

   $ sh system_info.sh

This invokes the shell and asks it to read the script file. It is useful for testing a script even when the executable bit has not been set. The interpreter should match the script's syntax.

3.5 Common execution errors
---------------------------

.. START:table:0:3:14

.. csv-table::
   :header: "Message / symptom", "What to check"
   :align: center
   :class: align-center

   "Permission denied", "Run chmod +x filename.sh, and check directory/file permissions."
   "No such file or directory", "Check spelling, current directory and file path using pwd and ls."
   "Bad interpreter or not found", "Check the first line and confirm that the interpreter path exists on the target."
   "Unexpected syntax error", "Review quotation marks, brackets, command spelling and shell compatibility."

.. END:table:0:3:14

Always test a new script with non-destructive commands before using it in a production system.

.. START:section:0:4

4. Automate Basic Linux Commands Using Scripts
==============================================

.. END:section:0:4

A script can run multiple commands automatically, one after another. It can also use variables and loops to repeat a task. The following examples are intended as basic learning exercises.

4.1 Run multiple commands in sequence
-------------------------------------

.. code-block:: bash

   #!/bin/sh
   echo "Starting system check..."
   date
   hostname
   ip addr
   df -h
   echo "System check completed."

Save this as system_check.sh, make it executable with chmod +x system_check.sh, and run it with ./system_check.sh. It prints the date, hostname, network-interface information and filesystem usage in one run.

4.2 Use a loop to repeat a command
----------------------------------

.. code-block:: bash

   #!/bin/sh
   count=1
   while [ "$count" -le 5 ]
   do
       echo "System check number: $count"
       date
       sleep 2
       count=$((count + 1))
   done

The while loop repeats its commands while the condition is true. In this example, the date is displayed five times with a two-second delay between checks.

4.3 Automate a PHYTEC LED example
---------------------------------

PHYTEC’s interface guide provides a board-specific example that blinks an LED by writing values to its Linux LED brightness interface. The exact LED path is board- and device-tree-dependent.

.. code-block:: bash

   #!/bin/sh
   for i in 1 2 3 4 5
   do
       echo 1 > /sys/class/leds/expansion_led/brightness
       sleep 1
       echo 0 > /sys/class/leds/expansion_led/brightness
       sleep 1
   done

Save as led_blink.sh, then run:

.. code-block:: console

   $ chmod +x led_blink.sh
   $ ./led_blink.sh

Hardware caution: Use the LED name and path documented for your exact PHYTEC board. Do not assume /sys/class/leds/expansion_led exists on every platform. Writing to a sysfs path changes hardware state.

4.4 Keep command output in a log file
-------------------------------------

.. START:code:0:4:14

.. code-block:: console

   $ ./system_check.sh > system_check.log 2>&1

.. END:code:0:4:14

This sends standard output and error output to a log file, which can be reviewed later:

.. code-block:: console

   $ cat system_check.log

.. START:section:0:5

5. Script Management, Best Practices and References
===================================================

.. END:section:0:5

5.1 Useful script-management commands
-------------------------------------

.. START:code:0:5:1

.. code-block:: console

   $ ls -l ~/scripts              # list scripts and permissions
   $ cat ~/scripts/system_info.sh  # view a script
   $ chmod +x ~/scripts/name.sh    # add execute permission
   $ sh ~/scripts/name.sh          # run through sh
   $ rm ~/scripts/old_script.sh    # remove a script

.. END:code:0:5:1

Use rm carefully: it deletes the specified file. Confirm the path and filename before running it.

5.2 Good scripting practices
----------------------------

.. START:list:0:5:4

.. LIST_META: {"type": "bullet", "head": "", "items": ["Use a clear file name that describes the task, such as system_check.sh or led_blink.sh.", "Start scripts with the correct interpreter line, for example #!/bin/sh.", "Add comments with # to explain non-obvious commands.", "Use absolute paths for important files when a script may run from different working directories.", "Check permissions and required files before running a script.", "Test scripts on a development board before deploying them to production hardware.", "Use sudo only when required; avoid running an entire script as root if only one operation needs elevated permission.", "Keep a backup of known-good scripts and record which BSP and board they were tested on."]}

- Use a clear file name that describes the task, such as system_check.sh or led_blink.sh.
- Start scripts with the correct interpreter line, for example #!/bin/sh.
- Add comments with # to explain non-obvious commands.
- Use absolute paths for important files when a script may run from different working directories.
- Check permissions and required files before running a script.
- Test scripts on a development board before deploying them to production hardware.
- Use sudo only when required; avoid running an entire script as root if only one operation needs elevated permission.
- Keep a backup of known-good scripts and record which BSP and board they were tested on.

.. END:list:0:5:4

5.3 Important notes for PHYTEC Yocto systems
--------------------------------------------

PHYTEC Linux BSPs are based on Yocto/OpenEmbedded, and the exact utilities included in the target root filesystem depend on the image configuration. A command or editor available on an Ubuntu host may not be installed on the embedded target. If a script depends on an additional utility, ensure that the utility is included in the image or otherwise provided through the BSP's supported software process.

PHYTEC also distinguishes target-side Linux work from host-side BSP development. Confirm that commands are being run at the intended prompt (target board, host PC, or build container) before executing them.

.. START:section:0:6

5.4 Official PHYTEC references
==============================

.. END:section:0:6

.. START:list:0:6:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["`PHYTEC – Linux Application Development, phyCORE-AM67x <https://docs.phytec.com/projects/yocto-phycore-am67x/en/bsp-yocto-ampliphy-am67x-pd25.1.1/applicationdevelopment/linux/index.html>`__", "`PHYTEC – GPIO Interface Guide and LED Blink Script, phyCORE-AM65x <https://docs.phytec.com/projects/yocto-phycore-am65x/en/latest/interfaceguides/gpio.html>`__", "`PHYTEC – GPIO Interface Guide and LED Blink Script, phyCORE-AM57x <https://docs.phytec.com/projects/yocto-phycore-am57x/en/bsp-yocto-am57x-pd23.1.0/interfaceguides/gpio.html>`__", "`PHYTEC – Quickstart / Linux Console Access, phyCORE-AM67x <https://docs.phytec.com/projects/yocto-phycore-am67x/en/latest/quickstart/>`__", "`PHYTEC – Build the BSP and Yocto image context, phyCORE-AM64x <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd23.2.0/developingwithyocto/buildBSP.html>`__"]}

- `PHYTEC – Linux Application Development, phyCORE-AM67x <https://docs.phytec.com/projects/yocto-phycore-am67x/en/bsp-yocto-ampliphy-am67x-pd25.1.1/applicationdevelopment/linux/index.html>`__
- `PHYTEC – GPIO Interface Guide and LED Blink Script, phyCORE-AM65x <https://docs.phytec.com/projects/yocto-phycore-am65x/en/latest/interfaceguides/gpio.html>`__
- `PHYTEC – GPIO Interface Guide and LED Blink Script, phyCORE-AM57x <https://docs.phytec.com/projects/yocto-phycore-am57x/en/bsp-yocto-am57x-pd23.1.0/interfaceguides/gpio.html>`__
- `PHYTEC – Quickstart / Linux Console Access, phyCORE-AM67x <https://docs.phytec.com/projects/yocto-phycore-am67x/en/latest/quickstart/>`__
- `PHYTEC – Build the BSP and Yocto image context, phyCORE-AM64x <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd23.2.0/developingwithyocto/buildBSP.html>`__

.. END:list:0:6:0

Scope note: The board connection workflow, vi editing guidance, chmod execution step and LED blink example are drawn from PHYTEC documentation. General shell examples are included to explain basic scripting and should be checked against the shell and utilities available in the target BSP.
