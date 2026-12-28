.. _can-bus-testing-and-troubleshooting:

===================================
CAN Bus Testing and Troubleshooting
===================================

.. START:section:0:0

.. END:section:0:0

Use a dedicated bench network to prove that two nodes can exchange CAN frames. Compare internal controller loopback with an external test and use error counters to distinguish missing acknowledgements from local configuration problems.

.. START:image:0:0:1

.. figure:: _images/selection-2.png
   :width: 80%
   :align: center

   Figure 1. Two active nodes on a terminated high-speed CAN bus.

.. END:image:0:0:1

|

Prepare the bench
=================

Use two compatible transceivers, a short twisted pair and the reference connection specified for the hardware. With power removed, check termination. Bring up both nodes in normal mode at the same nominal bitrate. Use isolated test equipment and keep test traffic off deployed networks.

.. START:code:0:0:5

.. code-block:: console

   $ ip -details -statistics link show can0
   $ command -v candump
   $ command -v cansend

.. END:code:0:0:5

.. START:table:0:0:6

.. csv-table:: Table 1. What each test proves
   :header: "Test", "Coverage"
   :align: center
   :class: align-center

   "Virtual CAN", "Exercises applications and SocketCAN software without physical hardware."
   "Controller loopback", "Exercises supported controller and driver paths without requiring an external peer."
   "Two active nodes", "Checks both transceivers, wiring and timing when the remote peer receives the correct payload."
   "Application response", "A deliberate reply from the second node confirms the receive application also processed the request."

.. END:table:0:0:6

.. START:note:0:0:7

.. note::

   |  Use iproute2 and can-utils. The example assumes an idle can0 on both targets. Record the original settings and use a privileged shell for link changes.

.. END:note:0:0:7

.. START:section:0:1

Exchange Classical CAN frames
=============================

.. END:section:0:1

First run optional internal loopback on node A if the driver supports it. Capture in one terminal and send from another. A local capture alone cannot establish physical delivery.

.. START:code:0:1:1

.. code-block:: console

   $ ip link set can0 down
   $ ip link set can0 type can bitrate 500000 loopback on
   $ ip link set can0 up
   $ candump can0

.. END:code:0:1:1

Send from a second terminal on A
--------------------------------

Stop candump with Ctrl+C after observing the test. Run the final two commands only if you enabled loopback.

.. START:code:0:1:4

.. code-block:: console

   $ cansend can0 123#11223344
   $ ip link set can0 down
   $ ip link set can0 type can loopback off

.. END:code:0:1:4

Configure both nodes for the physical test
------------------------------------------

Run these commands on A and B. Confirm neither interface reports LOOPBACK or LISTEN-ONLY. Start candump on B and leave it running.

.. START:code:0:1:7

.. code-block:: console

   $ ip link set can0 down
   $ ip link set can0 type can bitrate 500000
   $ ip link set can0 up
   $ ip -details -statistics link show can0
   $ candump can0

.. END:code:0:1:7

Verify both directions
----------------------

From A, send ID 123. On B, check that four bytes arrive in order. With candump also running on A, send the second command from a separate terminal on B. Expect ID 456 and payload AA 55 on A.

.. START:code:0:1:10

.. code-block:: console

   $ cansend can0 123#11223344

.. END:code:0:1:10

.. START:code:0:1:11

.. code-block:: console

   $ cansend can0 456#AA55

.. END:code:0:1:11

Compare the RX and TX counters on both interfaces. A controller acknowledgement only proves that at least one active peer accepted a valid frame. It does not guarantee that the peer application consumed it.

.. START:section:0:2

Check CAN FD and recover from errors
====================================

.. END:section:0:2

Only use this optional test on an FD-capable bench. Configure both nodes as shown, confirm the reported data bitrate and FD mode, then start candump on B. Send the example frame from A.

.. START:code:0:2:1

.. code-block:: console

   $ ip link set can0 down
   $ ip link set can0 type can bitrate 500000 dbitrate 2000000 fd on
   $ ip link set can0 up
   $ ip -details -statistics link show can0

.. END:code:0:2:1

.. START:code:0:2:2

.. code-block:: console

   $ cansend can0 123##111223344

.. END:code:0:2:2

The double hash selects CAN FD. The following 1 requests bitrate switching. The remaining bytes are 11 22 33 44. Confirm the remote capture before declaring success.

.. START:table:0:2:4

.. csv-table:: Table 2. Diagnosing bus errors
   :header: "Observation", "Action"
   :align: center
   :class: align-center

   "TX errors increasing", "Check for an active peer, correct termination and matching nominal timing."
   "Classical works, FD fails", "Check data-phase timing, transceiver bandwidth and cable layout."
   "BUS-OFF", "Stop sending. Correct the fault and bring the interface down and up with the verified settings. Check error counters again."

.. END:table:0:2:4

Finish the test
---------------

Stop capture with Ctrl+C. Bring both dedicated test interfaces down. Restore any original settings, including FD mode, before reuse.

.. START:code:0:2:7

.. code-block:: console

   $ ip link set can0 down

.. END:code:0:2:7

References
----------

Kernel source references:
-------------------------

PHYTEC board examples for identifying the CAN driver in a BSP source tree

phyBOARD-Segin (i.MX 6UL) and phyBOARD-Pollux (i.MX 8M Plus) — FlexCAN (flexcan.c or flexcan-core.c)

phyBOARD-Wega (AM335x) — c_can_platform.c

phyBOARD-Lyra (AM62x) — m_can_platform.c

Linux kernel documentation:
---------------------------

`SocketCAN <https://docs.kernel.org/networking/can.html>`_

`Network interface states <https://docs.kernel.org/networking/operstates.html>`_
