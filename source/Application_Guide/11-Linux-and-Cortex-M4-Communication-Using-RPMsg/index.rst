Linux and Cortex-M4 Communication Using RPMsg
=============================================

On the phyBOARD-Polis, check the link between Linux and the Cortex-M4 before testing the Wiegand pins. If you already built and deployed the firmware in the previous chapter, you can go straight to these checks.

**1. Check the boot overlay.** On the board, confirm that the existing overlay list includes ``conf-imx8mm-phycore-rpmsg.dtbo``. Keep the other overlays in place. See :doc:`the VM017 boot overlay procedure <../05-VM017-Camera-Integration/01-VM017-Camera-Integration-on-phyBOARD-Polis>` for the configuration and reboot steps.

.. code-block:: console

   $ grep '^overlays=' /boot/bootenv.txt
   $ ls /sys/class/remoteproc/

After reboot, look for ``remoteproc0``. If the directory is empty, check the overlay name and its ``conf-`` prefix before testing the application.

**2. Check the firmware and startup service.** Verify that the board has the firmware built in :doc:`chapter 10 <../10-Cortex-M4-Firmware-Development-Using-MCUXpresso-SDK/index>`.

.. code-block:: console

   $ ls -l /lib/firmware/rpmsg_lite_str_echo_rtos_imxcm4.elf
   $ systemctl status m4-wiegand.service

If the firmware fails to load after a reboot, check the firmware name in ``start_m4.sh`` against the installed file.

**3. Test the round trip.** Run the project’s ping command on the board.

.. code-block:: console

   $ cd /opt/gate
   $ python3 wiegand_send.py --ping

Expected reply:

.. code-block:: bash

   PONG

A reply confirms communication with the firmware. It does not test the physical D0 and D1 wires. Continue to :doc:`38-bit Wiegand transmission <../12-38-bit-Wiegand-Transmission-Using-Cortex-M4/index>` to check the output.

**Shared firmware setup and workshops**

The following pages repeat the SDK and deployment prerequisites from chapter 10 for readers starting here.

.. START:auto_toctrees

.. toctree::
   :maxdepth: 3

   01-Linux-and-Cortex-M4-Communication-Using-RPMsg
   02-SDK-version-and-components
   03-Build-environment
   04-Project-adaptation
   05-Firmware-artifact

.. END:auto_toctrees
