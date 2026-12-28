.. START:section:0:0

.. END:section:0:0

UNDERSTANDING LINUX ENVIRONMENT VARIABLES
=========================================

Check • Create • Modify • Apply to Applications

Technical guide with phyBOARD-Pollux (i.MX 8M Plus) examples
============================================================

.. START:section:0:1

1. Introduction
===============

.. END:section:0:1

An environment variable is a named value made available to programs running in a process environment. Linux applications and command-line tools can read these values to determine where to find executable commands, configuration files, shared libraries, user settings and other runtime information.

For example, PATH contains directories searched by the shell when a command is entered. HOME identifies the user's home directory. LANG and related locale variables influence language and character handling. Environment variables provide a flexible way to configure application behaviour without changing the application's source code.

1.1 Why environment variables matter on embedded Linux
------------------------------------------------------

.. START:list:0:1:3

.. LIST_META: {"type": "bullet", "head": "", "items": ["They help applications locate executables, scripts and shared libraries.", "They can select configuration directories, runtime modes or device-specific settings.", "They can pass configuration from a startup script or service to an application.", "They are useful when testing applications on a PHYTEC target before integrating final settings into an image."]}

- They help applications locate executables, scripts and shared libraries.
- They can select configuration directories, runtime modes or device-specific settings.
- They can pass configuration from a startup script or service to an application.
- They are useful when testing applications on a PHYTEC target before integrating final settings into an image.

.. END:list:0:1:3

1.2 Example platform: PHYTEC phyBOARD-Pollux
--------------------------------------------

The phyBOARD-Pollux is the carrier board used in PHYTEC's phyBOARD-i.MX 8M Plus development kit. PHYTEC describes this kit as an i.MX 8M Plus-based platform intended for applications such as machine learning, image processing, multimedia and industrial IoT. The examples in this guide use a Pollux Linux terminal as the target context; replace usernames, application paths and BSP-specific locations with the values present on the actual board.

1.3 Important distinction
-------------------------

This guide focuses on Linux process environment variables (for example PATH and APP_MODE). They are not the same as U-Boot bootloader environment variables. U-Boot variables are used by the bootloader to control boot behaviour; Linux shell variables configure the shell and processes started from it.

Scope: Use the commands after logging into Linux on the Pollux board through its console or SSH, not at the U-Boot prompt.

.. START:section:0:2

2. Check Existing Environment Variables
=======================================

.. END:section:0:2

2.1 Display all exported environment variables
----------------------------------------------

.. START:code:0:2:1

.. code-block:: console

   $ printenv

.. END:code:0:2:1

The printenv command displays the environment variables exported to the current process environment.

2.2 Display one variable
------------------------

.. START:code:0:2:4

.. code-block:: console

   $ printenv HOME
   $ printenv PATH
   $ printenv USER
   $ printenv LANG

.. END:code:0:2:4

If a variable is not defined in the exported environment, printenv may return no value. You can also use the shell's echo command:

.. START:code:0:2:6

.. code-block:: console

   $ echo "$HOME"
   $ echo "$PATH"

.. END:code:0:2:6

2.3 Inspect a variable with declare or set
------------------------------------------

.. START:code:0:2:8

.. code-block:: console

   $ set

.. END:code:0:2:8

In common POSIX-style shells, set displays shell variables and functions as well as shell state. The output can be lengthy. printenv is usually the clearer command when you specifically want the exported environment.

2.4 Understand commonly used variables
--------------------------------------

.. START:table:0:2:11

.. csv-table::
   :header: "Variable", "Purpose"
   :align: center
   :class: align-center

   "HOME", "Home directory of the current user."
   "USER", "Login user name (may not be set in every execution context)."
   "PATH", "Colon-separated directories searched for executable commands."
   "PWD", "Current working directory maintained by the shell."
   "SHELL", "User's configured login shell; it does not always identify the currently running script interpreter."
   "LANG / LC_*", "Locale and language-related settings."
   "LD_LIBRARY_PATH", "Additional directories searched by the dynamic linker for shared libraries in supported configurations."

.. END:table:0:2:11

2.5 Pollux board: basic inspection sequence
-------------------------------------------

.. code-block:: console

   $ whoami
   $ hostname
   $ uname -a
   $ printenv HOME
   $ printenv PATH
   $ printenv LD_LIBRARY_PATH

Run this sequence in the Pollux Linux shell. It records the current user, host name, kernel and selected environment values. The actual values depend on the flashed PHYTEC BSP image, login account and startup configuration.

.. START:section:0:3

3. Create and Modify Environment Variables
==========================================

.. END:section:0:3

3.1 Create a shell variable
---------------------------

.. START:code:0:3:1

.. code-block:: console

   $ APP_MODE=development
   $ echo "$APP_MODE"

.. END:code:0:3:1

This creates a shell variable in the current shell. There must be no spaces around the equals sign. The value is available to commands interpreted by this shell, but it is not automatically passed to child processes.

3.2 Export a variable to child processes
----------------------------------------

.. START:code:0:3:4

.. code-block:: console

   $ export APP_MODE=development
   $ printenv APP_MODE

.. END:code:0:3:4

export marks the variable for inclusion in the environment of subsequently started child processes. For example, a program launched from this shell can read APP_MODE from its environment.

3.3 Change an existing variable
-------------------------------

.. START:code:0:3:7

.. code-block:: console

   $ export APP_MODE=production
   $ echo "$APP_MODE"

.. END:code:0:3:7

Assigning a new value replaces the previous value in the current shell environment.

3.4 Add a directory to PATH
---------------------------

A common example is adding a user's private scripts directory to PATH:

.. START:code:0:3:11

.. code-block:: console

   $ export PATH="$HOME/bin:$PATH"
   $ echo "$PATH"

.. END:code:0:3:11

Putting the new directory before the existing PATH means commands in that directory are searched first. Only add trusted directories: an unsafe PATH can cause the wrong executable to run.

3.5 Remove a variable
---------------------

.. START:code:0:3:14

.. code-block:: console

   $ unset APP_MODE
   $ printenv APP_MODE

.. END:code:0:3:14

unset removes the variable from the current shell. It does not edit a startup file or remove a setting from other already-running processes.

3.6 Pollux example: application configuration
---------------------------------------------

Suppose an application on the Pollux board supports an APP_CONFIG_DIR variable. The following demonstrates how to set and pass a configuration path. The variable name is an illustrative application setting; use the actual variable name supported by your application.

.. START:code:0:3:18

.. code-block:: console

   $ export APP_CONFIG_DIR="/etc/my-application"
   $ ./my-application

.. END:code:0:3:18

The application can read APP_CONFIG_DIR if its code is designed to do so. Setting an arbitrary variable does not automatically change an application: the application must explicitly read and use that variable.

.. START:section:0:4

4. Make Environment Variables Persistent
========================================

.. END:section:0:4

Variables created at a command prompt normally apply only to that shell session and its child processes. When the shell exits, those session changes are lost. To make a setting available in later login sessions, place the export command in an appropriate shell startup file or configure it through the application's service.

4.1 Per-user persistent variable
--------------------------------

For a Bash login environment, a user's ~/.profile or ~/.bashrc may be used depending on how the shell is started and the distribution's configuration. Check which shell is in use:

.. START:code:0:4:3

.. code-block:: console

   $ echo "$SHELL"
   $ ps -p $$ -o comm=

.. END:code:0:4:3

Edit the appropriate startup file. Example for a user profile:

.. START:code:0:4:5

.. code-block:: console

   $ vi ~/.profile

.. END:code:0:4:5

Add the following line, save the file, and start a new login session:

.. START:code:0:4:7

.. code-block:: bash

   export APP_MODE=production
   export PATH="$HOME/bin:$PATH"

.. END:code:0:4:7

For the current shell, reload the profile with:

.. START:code:0:4:9

.. code-block:: console

   $ . ~/.profile

.. END:code:0:4:9

4.2 System-wide environment configuration
-----------------------------------------

On Linux systems that support /etc/profile.d, an administrator can place a shell fragment there to define settings for login shells. Confirm that the target BSP's shell startup configuration reads this directory before relying on it.

.. START:code:0:4:12

.. code-block:: console

   $ sudo vi /etc/profile.d/my-application.sh

.. END:code:0:4:12

.. START:code:0:4:13

.. code-block:: bash

   export APP_MODE=production
   export APP_CONFIG_DIR=/etc/my-application

.. END:code:0:4:13

Use the appropriate permissions and validate the file. System-wide settings should be limited to variables genuinely required by multiple users or applications.

4.3 Application started by systemd
----------------------------------

If an application is started as a systemd service, do not assume that it inherits variables from an interactive SSH shell. Configure the service environment explicitly, for example with an Environment= entry in a service unit or a supported EnvironmentFile= file. Then reload systemd and restart the service.

.. START:code:0:4:17

.. code-block:: console

   $ sudo systemctl edit my-application.service

.. END:code:0:4:17

.. code-block:: bash

   [Service]
   Environment="APP_MODE=production"
   Environment="APP_CONFIG_DIR=/etc/my-application"

.. code-block:: console

   $ sudo systemctl daemon-reload
   $ sudo systemctl restart my-application.service

Use the real service name and verify the service's unit configuration. The example is a general systemd pattern; the service name and available systemd features depend on the Pollux BSP image.

4.4 Verify the persistent setting
---------------------------------

.. START:code:0:4:21

.. code-block:: console

   $ printenv APP_MODE
   $ systemctl show my-application.service --property=Environment

.. END:code:0:4:21

Check from the same context in which the application runs. A value visible in an SSH terminal may not be present in a service process.

.. START:section:0:5

5. How Variables Affect Applications, Troubleshooting and References
====================================================================

.. END:section:0:5

5.1 How environment variables affect execution
----------------------------------------------

.. START:list:0:5:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["PATH: determines where the shell searches for commands. A missing application directory can cause 'command not found'.", "LD_LIBRARY_PATH: may add shared-library search locations. An incorrect value can cause library loading failures or load an unintended library.", "HOME: applications often use it to locate per-user configuration and cache files.", "LANG / LC_*: can change locale-sensitive formatting, sorting, messages and character handling.", "Application-specific variables: affect behaviour only when the application is programmed to read them."]}

- PATH: determines where the shell searches for commands. A missing application directory can cause 'command not found'.
- LD_LIBRARY_PATH: may add shared-library search locations. An incorrect value can cause library loading failures or load an unintended library.
- HOME: applications often use it to locate per-user configuration and cache files.
- LANG / LC_*: can change locale-sensitive formatting, sorting, messages and character handling.
- Application-specific variables: affect behaviour only when the application is programmed to read them.

.. END:list:0:5:1

5.2 Example: diagnose a missing executable or library
-----------------------------------------------------

On the Pollux board, if an application cannot be started, first inspect the command path and environment:

.. code-block:: console

   $ which my-application
   $ printenv PATH
   $ ldd ./my-application

which checks whether a command can be found through PATH (if the utility is installed). ldd reports shared library dependencies for a dynamically linked executable. If a library is missing, confirm that the correct library package and architecture are installed before changing LD_LIBRARY_PATH.

5.3 Common issues and precautions
---------------------------------

.. START:table:0:5:7

.. csv-table::
   :header: "Issue", "Recommended check"
   :align: center
   :class: align-center

   "Variable prints empty", "Check spelling, whether it was exported, and whether it exists in the current process."
   "Works in SSH but not as service", "Configure the variable in the systemd unit or its environment file; service processes have a separate environment."
   "Command not found", "Inspect PATH and confirm the executable exists and has execute permission."
   "Shared library not found", "Check ldd output and install/locate the correct library; avoid arbitrary library-path overrides."
   "Setting disappears after reboot or logout", "Put it in the correct user/system startup configuration or service definition."
   "Unexpected command runs", "Review PATH ordering and remove untrusted or writable directories."

.. END:table:0:5:7

5.4 PHYTEC-specific notes
-------------------------

PHYTEC's Linux BSP documentation describes target-side development by booting the development kit and accessing its shell through serial or SSH. PHYTEC also documents the Yocto BSP build environment and SDK setup, where scripts are sourced to configure variables such as PATH and compiler/toolchain settings. Remember that the host build environment and the target Pollux Linux environment are separate.

Do not confuse Linux shell variables with U-Boot variables such as boot configuration settings. Changes made at the U-Boot prompt affect bootloader behaviour and may be stored persistently using bootloader commands; they do not create Linux process environment variables.

.. START:section:0:6

5.5 Official PHYTEC references
==============================

.. END:section:0:6

.. START:list:0:6:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["`PHYTEC – phyBOARD-i.MX 8M Plus Development Kit (Pollux carrier board and kit details) <https://phytec.com/products/phyboard-i-mx-8m-plus-development-kit>`__", "`PHYTEC – Linux Application Development, phyCORE-AM64x (serial/SSH target shell workflow) <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.1/applicationdevelopment/linux/index.html>`__", "`PHYTEC – Install the SDK, phyCORE-i.MX 8X (sourcing cross-compilation environment setup) <https://docs.phytec.com/projects/yocto-phycore-imx8x/en/latest/applicationdevelopment/InstallTheSDK.html>`__", "`PHYTEC – Build the BSP, phyCORE-i.MX 8X (Yocto build environment and configuration) <https://docs.phytec.com/projects/yocto-phycore-imx8x/en/latest/developingwithyocto/buildBSP.html>`__", "`PHYTEC – Configuring the Bootloader, phyCORE-AM64x (U-Boot environment distinction and persistence) <https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/bootingessentials/configuringTheBootloader.html>`__"]}

- `PHYTEC – phyBOARD-i.MX 8M Plus Development Kit (Pollux carrier board and kit details) <https://phytec.com/products/phyboard-i-mx-8m-plus-development-kit>`__
- `PHYTEC – Linux Application Development, phyCORE-AM64x (serial/SSH target shell workflow) <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.1/applicationdevelopment/linux/index.html>`__
- `PHYTEC – Install the SDK, phyCORE-i.MX 8X (sourcing cross-compilation environment setup) <https://docs.phytec.com/projects/yocto-phycore-imx8x/en/latest/applicationdevelopment/InstallTheSDK.html>`__
- `PHYTEC – Build the BSP, phyCORE-i.MX 8X (Yocto build environment and configuration) <https://docs.phytec.com/projects/yocto-phycore-imx8x/en/latest/developingwithyocto/buildBSP.html>`__
- `PHYTEC – Configuring the Bootloader, phyCORE-AM64x (U-Boot environment distinction and persistence) <https://docs.phytec.com/projects/yocto-phycore-am64x/en/latest/bootingessentials/configuringTheBootloader.html>`__

.. END:list:0:6:0
