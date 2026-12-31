.. _ethernet-interface-testing-and-troubleshooting:

==============================================
Ethernet Interface Testing and Troubleshooting
==============================================

.. START:section:0:0

.. END:section:0:0

Check a wired Ethernet interface from the driver through the physical link to IP traffic. Use a known peer on a private bench network and keep the management connection available throughout the test.

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. Each check establishes a different part of connectivity.

.. END:image:0:0:1

|

Choose the test port
====================

Use a serial console or separate management interface. Identify the jack by its device path and link indication. Substitute the actual interface for eth0. Avoid changing a port carrying your SSH session or an active production service.

.. START:code:0:0:5

.. code-block:: console

   $ ip -br link
   $ ip -br address
   $ ethtool -i eth0
   $ ethtool eth0
   $ ip -s link show dev eth0

.. END:code:0:0:5

.. START:table:0:0:6

.. csv-table:: Table 1. Baseline observations to record
   :header: "Field", "How to interpret it"
   :align: center
   :class: align-center

   "UP", "The interface is administratively enabled. This alone does not confirm carrier."
   "LOWER_UP", "The driver reports the lower layer is available. For a conventional Ethernet port this normally means carrier."
   "Speed and duplex", "Compare the negotiated mode with the partner’s advertised capabilities. Unknown speed is common without a link."
   "RX and TX", "Save packet, error and drop counts so you can calculate changes during the test."

.. END:table:0:0:6

.. START:note:0:0:7

.. note::

   |  Use iproute2 and ethtool. A managed network service may automatically restore its configuration. Record the original state before making temporary changes.

.. END:note:0:0:7

.. START:section:0:1

Test a direct link between two hosts
====================================

.. END:section:0:1

Connect the test port to a known-good peer using a suitable Ethernet cable. If both hosts already have addresses on the same subnet, use those addresses and skip the temporary assignments below.

Configure an isolated test subnet
---------------------------------

These examples assume unused addresses, an unused subnet and unmanaged test interfaces. Replace eth0 on each host with its own port name. Run the first block on the target and the second on the peer with network administration privileges.

.. START:code:0:1:3

.. code-block:: console

   $ ip link set dev eth0 up
   $ ip address add 192.0.2.1/30 dev eth0
   $ ethtool eth0

.. END:code:0:1:3

.. START:code:0:1:4

.. code-block:: console

   $ ip link set dev eth0 up
   $ ip address add 192.0.2.2/30 dev eth0

.. END:code:0:1:4

Verify routing and neighbor discovery
-------------------------------------

From the target, confirm the route uses the test port and source address. Send five requests. Check whether the peer’s hardware address appears in the neighbor table.

.. START:code:0:1:7

.. code-block:: console

   $ ip route get 192.0.2.2
   $ ping -I eth0 -c 5 192.0.2.2
   $ ip neigh show dev eth0
   $ ip -s link show dev eth0

.. END:code:0:1:7

Check traffic in both directions
--------------------------------

If iperf3 is available and the bench permits test traffic, start the server on the peer. Run the client commands on the target one at a time. The reverse test exercises the target receive path. Stop the server with Ctrl+C when finished.

.. START:code:0:1:10

.. code-block:: console

   $ iperf3 -s -B 192.0.2.2

.. END:code:0:1:10

.. START:code:0:1:11

.. code-block:: console

   $ iperf3 -c 192.0.2.2 -t 10
   $ iperf3 -c 192.0.2.2 -R -t 10

.. END:code:0:1:11

Record throughput, retransmissions and CPU load in each direction. Compare runs under the same conditions. Application throughput includes protocol overhead and need not equal the negotiated line rate.

.. START:section:0:2

Identify the failing layer and restore settings
===============================================

.. END:section:0:2

Compare counters before and after the test. Driver statistics vary, so look for counters that increase during the failure. A historical nonzero count alone cannot locate a current fault.

.. START:code:0:2:1

.. code-block:: console

   $ ethtool -S eth0
   $ ip -s link show dev eth0

.. END:code:0:2:1

.. START:table:0:2:2

.. csv-table:: Table 2. Troubleshooting by observation
   :header: "Observation", "Next check"
   :align: center
   :class: align-center

   "No carrier", "Check both port states, cable, switch port, PHY reset and negotiated capabilities."
   "Neighbor remains FAILED", "Verify subnet, peer address, VLAN membership and the selected connector."
   "Neighbor resolves, ping fails", "Check peer ICMP policy and return route. Test an approved application service."
   "CRC errors increase", "Try a known-good cable and peer. If errors persist, inspect PHY timing and signal quality."
   "Drops without CRC errors", "Inspect CPU load, DMA rings and receive queue pressure under the same traffic."

.. END:table:0:2:2

Remove only temporary settings
------------------------------

Run the first command on the target and the second on the peer only if you added those addresses. Restore each port to its recorded administrative state. Confirm the final address list on each host.

.. START:code:0:2:5

.. code-block:: console

   $ ip address del 192.0.2.1/30 dev eth0

.. END:code:0:2:5

.. START:code:0:2:6

.. code-block:: console

   $ ip address del 192.0.2.2/30 dev eth0

.. END:code:0:2:6

References
----------

Kernel source references:
-------------------------

PHYTEC board examples for identifying the Ethernet driver in a BSP source tree

phyBOARD-Segin (i.MX 6UL) and phyBOARD-Pollux (i.MX 8M Plus) — fec_main.c (FEC)

phyBOARD-Wega (AM335x) — cpsw_new.c

phyBOARD-Lyra (AM62x) — am65-cpsw-nuss.c

Linux kernel documentation:
---------------------------

`PHY abstraction layer <https://docs.kernel.org/networking/phy.html>`_

`Network interface states <https://docs.kernel.org/networking/operstates.html>`_
