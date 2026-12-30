.. START:section:0:1

Before you begin
================

.. END:section:0:1

This module belongs to the December gate access application series. Commands must be run on the host or target identified in the procedure. Replace example device names and paths with those on your system. The project archive is required wherever a project script or firmware source is referenced.

.. START:section:0:2

Host network configuration
==========================

.. END:section:0:2

Connect one Ethernet cable from the laptop to the board. Replace INTERFACE with the name shown by ip -br a.

.. START:code:0:2:1

.. code-block:: console

   $ nmcli connection add type ethernet ifname INTERFACE con-name gate-direct ipv4.method manual ipv4.addresses 192.168.10.1/24
   $ nmcli connection up gate-direct

.. END:code:0:2:1

.. START:section:0:3

Temporary internet access
=========================

.. END:section:0:3

The packages need the internet once. Give the board a temporary connection (a cable to a router), install everything in section 4.4, then switch to the closed network:

.. START:code:0:3:1

.. code-block:: console

   $ sudo ip link set end0 up           # the port is end0 (older images: eth0)
   $ sudo dhclient end0
   $ ping -c 3 8.8.8.8

.. END:code:0:3:1

.. START:section:0:4

Target static address
=====================

.. END:section:0:4

Fixed address for the closed network (after the packages are installed):

.. START:code:0:4:1

.. code-block:: console

   $ sudo tee /etc/systemd/network/20-end0.network > /dev/null << 'EOF'
   > [Match]
   > Name=end0
   > [Network]
   > Address=192.168.10.2/24
   > EOF
   $ sudo systemctl enable --now systemd-networkd
   $ ip -br a

.. END:code:0:4:1

If your image already manages the port with another tool, set 192.168.10.2/24 there instead. From the laptop, ping 192.168.10.2 must answer.

.. START:section:0:5

Physical connection
===================

.. END:section:0:5

Module 1: camera, display and network. Connect the VM017 to the phyCAM-M connector X10, the LVDS display with its flat cable, and the Ethernet cable to X1.

.. START:image:0:5:1

.. image:: _images/selection-14.png
   :width: 80%
   :align: center

.. END:image:0:5:1

|

Reference illustration • Developer Guide

.. START:section:0:6

System roles and network endpoints
==================================

.. END:section:0:6

.. START:table:0:6:0

.. csv-table::
   :header: "Machine", "Role", "Address and ports"
   :align: center
   :class: align-center

   "Laptop (Ubuntu)", "Server: web console, MQTT client, video viewer. Also the build PC", "192.168.10.1 on the direct cable. Console on port 5000"
   "phyBOARD-Polis (i.MX8M Mini)", "Camera, VPU H.264, MediaMTX, MQTT broker, OSDP PD, Wiegand through the Cortex-M4, LVDS display", "192.168.10.2. RTSP 8554, web player 8889, MQTT 1883"
   "i.MX6UL Rugged Board", "OSDP CP, and the DWIN driver in OSDP mode", "RS485 to the board. The link needs no network"
   "STM32 NUCLEO-F446RE", "Wiegand receiver, decision, and the DWIN driver in Wiegand mode", "USB to the laptop (console)"
   "DWIN DMG10600C101_15WTR", "Shows the access result", "RS232"

.. END:table:0:6:0

.. START:section:0:7

Verification and expected results
=================================

.. END:section:0:7

.. START:table:0:7:0

.. csv-table::
   :header: "Check", "Result to record"
   :align: center
   :class: align-center

   "Run ip -br a on both machines.", "Actual result / pass or fail"
   "From the laptop run ping -c 3 192.168.10.2.", "Actual result / pass or fail"
   "Verify that both endpoints use the same /24 subnet.", "Actual result / pass or fail"

.. END:table:0:7:0

.. START:section:0:8

Troubleshooting
===============

.. END:section:0:8

.. START:table:0:8:0

.. csv-table::
   :header: "Symptom", "Cause", "Fix"
   :align: center
   :class: align-center

   "The board counts RS485 bytes but polls=0", "A and B swapped, or no common ground", "Swap A and B at one end only"
   "scp as root is refused", "The image allows no root login over SSH", "Use the debian user and sudo"

.. END:table:0:8:0

.. START:section:0:9

Reference and validation note
=============================

.. END:section:0:9

Source: Developer Guide — Gate access system: VM017 camera with VPU video, OSDP and 38-bit Wiegand; sections 3.3, 4.2. Illustrations and reported measurements are taken from that guide. Expected outputs are not new test results. The source archive was not supplied with this document; code-level verification and pending hardware checks must be completed before publication.

PRACTICAL WORKSHOP  /  01
