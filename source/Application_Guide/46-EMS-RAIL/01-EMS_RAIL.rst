.. START:section:0:1

Technical Documentation — Top to Bottom
=======================================

.. END:section:0:1

EFR32FG28 wireless sensor/relay node — RS485 Modbus panel meter + 8-channel relay control over a custom CoAP-over-RAIL protocol stack

Document generated: 2026-07-24  |  Verified directly against current project source (not from historical notes)

.. START:section:0:2

1. Overview
===========

.. END:section:0:2

ems_rail is one node in a star-topology wireless sensor network built on the EFR32FG28, communicating with a central hub_node coordinator over a custom CoAP-over-RAIL protocol (not Wi-SUN, not Bluetooth). Unlike its sibling nodes in the same workspace (senser_node, node_2_mms, mms_1, sht4x_rail), ems_rail carries no local environmental sensor of its own. Instead, it bridges the wireless network to a wired RS-485 Modbus bus, where it:

.. START:list:0:2:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["Reads a Selec MFM363A 3-phase panel/power meter (voltage, current, power, power factor, frequency, energy)", "Drives an 8-channel Waveshare Modbus relay board, controllable remotely from hub_node"]}

- Reads a Selec MFM363A 3-phase panel/power meter (voltage, current, power, power factor, frequency, energy)
- Drives an 8-channel Waveshare Modbus relay board, controllable remotely from hub_node

.. END:list:0:2:1

The project was originally bootstrapped from Silicon Labs’ stock "RAIL - SoC Simple TRX" sample application, then had the shared protocol stack and the RS-485/Modbus driver layered on top. The project’s own readme.md was never updated and still describes the original Simple TRX sample — it should not be used as a reference for what this node actually does.

.. START:section:0:3

2. Project Identity
===================

.. END:section:0:3

.. START:table:0:3:0

.. csv-table::
   :header: "Property", "Value"
   :align: center
   :class: align-center

   "MCU / Part", "EFR32FG28B322F1024IM48"
   "Board", "None (custom carrier board — no Silicon Labs kit board associated)"
   "Sample origin", "RAIL SDK — ""RAIL - SoC Simple TRX"" (rail_sdk_sample_applications)"
   "Node address", "0x0002"
   "Hub address", "0x0001"
   "PAN ID", "0xAB12"

.. END:table:0:3:0

Node-address map across the whole workspace (for context): 0x0001 = hub_node, 0x0002 = ems_rail, 0x0003 = sample_bme680_2, 0x0004 = senser_node (also sht4x_rail — collision not yet resolved), 0x0005 = node_2_mms, 0x0006 = mms_1.

.. START:section:0:4

3. Protocol Stack Summary
=========================

.. END:section:0:4

ems_rail shares an identical 5-layer protocol stack implementation with every sibling node in this workspace (hub_node, senser_node, node_2_mms, mms_1, sht4x_rail) — each project keeps its own copy of the source files, but the design is the same everywhere.

3.1 Frame format
----------------

Fixed 32-byte RAIL payload (PROTO_FRAME_SIZE):

.. START:table:0:4:3

.. csv-table::
   :header: "Section", "Size", "Contents"
   :align: center
   :class: align-center

   "MAC", "5 B", "Frame type + destination address + source address"
   "NET", "4 B", "PAN ID + network sequence number + TTL"
   "TRP", "2 B", "Transport sequence number + flags (e.g. ACK-request)"
   "SEC header", "4 B", "AES-CCM security counter"
   "APP payload", "11 B", "Encrypted CoAP-like payload (4B header/token + 1B marker + 5B data)"
   "MIC", "4 B", "AES-CCM authentication tag"
   "CRC16", "2 B", "MAC-layer integrity check"

.. END:table:0:4:3

3.2 Security
------------

.. START:list:0:4:5

.. LIST_META: {"type": "bullet", "head": "", "items": ["AES-128-CCM (4-byte tag, 13-byte nonce), software AES implementation in sec_layer.c", "Nonce = source address (2B) ‖ security counter (4B) ‖ zero padding (7B)", "AAD = first 15 bytes of the frame (MAC + NET + TRP + SEC header)", "Network key is a hardcoded placeholder shared by every node in the network, explicitly commented \"change in production\" in protocol_stack.h — any node can currently decrypt any other node’s traffic"]}

- AES-128-CCM (4-byte tag, 13-byte nonce), software AES implementation in sec_layer.c
- Nonce = source address (2B) ‖ security counter (4B) ‖ zero padding (7B)
- AAD = first 15 bytes of the frame (MAC + NET + TRP + SEC header)
- Network key is a hardcoded placeholder shared by every node in the network, explicitly commented "change in production" in protocol_stack.h — any node can currently decrypt any other node’s traffic

.. END:list:0:4:5

3.3 Reliability (TRP layer)
---------------------------

.. START:list:0:4:7

.. LIST_META: {"type": "bullet", "head": "", "items": ["DATA frames may request an ACK via a flag bit; the receiver ACKs immediately, before doing any further processing", "First ACK timeout: 150 ms, exponential backoff (150 × 2^n ms) per retry", "Maximum 3 retransmit attempts before giving up on that frame", "After 3 consecutive full retry-exhaustions, the node is marked \"not connected\""]}

- DATA frames may request an ACK via a flag bit; the receiver ACKs immediately, before doing any further processing
- First ACK timeout: 150 ms, exponential backoff (150 × 2^n ms) per retry
- Maximum 3 retransmit attempts before giving up on that frame
- After 3 consecutive full retry-exhaustions, the node is marked "not connected"

.. END:list:0:4:7

3.4 Duplicate detection / topology
----------------------------------

.. START:list:0:4:9

.. LIST_META: {"type": "bullet", "head": "", "items": ["NET layer keeps an 8-entry per-source table keyed by sequence number to drop duplicates", "TTL is fixed to 1 — this is a pure star topology, nodes never relay/forward for each other"]}

- NET layer keeps an 8-entry per-source table keyed by sequence number to drop duplicates
- TTL is fixed to 1 — this is a pure star topology, nodes never relay/forward for each other

.. END:list:0:4:9

.. START:section:0:5

4. Sensors
==========

.. END:section:0:5

ems_rail has no local environmental sensor chip (no I2C/SPI/ADC sensor driver in this project). Its only "sensor" is the RS-485 panel meter described in Section 5 — all six of its readings (voltage, current, power, power factor, frequency, energy) are obtained over Modbus, not from a directly-attached chip.

.. START:section:0:6

5. Modbus / RS-485 Relay & Meter Control
========================================

.. END:section:0:6

5.1 Important: header comments do not match the real wiring
-----------------------------------------------------------

relay_pannel_meter.h and a file-header comment in app_process.c both describe "EUSART1 on PC1(TX)/PC2(RX) with PC0 as DE/RE" — this does NOT match the actual, working implementation. Anyone wiring this board from those comments alone would use the wrong pins.

5.2 Actual RS-485 configuration (from relay_pannel_meter.c and pin_config.h)
----------------------------------------------------------------------------

.. START:table:0:6:3

.. csv-table::
   :header: "Parameter", "Actual value"
   :align: center
   :class: align-center

   "UART peripheral", "EUSART0 (EUSART1 is reserved for the VCOM/debug console)"
   "TX pin", "PB3"
   "RX pin", "PB2"
   "DE/RE direction pin", "None — the RS-485 converter handles direction automatically in hardware"
   "Baud rate", "9600"
   "Meter Modbus slave address", "0x01 (Selec MFM363A)"
   "Relay board Modbus slave address", "0x02 (Waveshare 8-channel relay board)"
   "Relay channel count", "8"

.. END:table:0:6:3

5.3 Relay control frame (Modbus function 0x05 — Write Single Coil)
------------------------------------------------------------------

[ slave=0x02 | func=0x05 | addr_hi=0x00 | addr_lo=coil/0xFF | value_hi | value_lo=0x00 | CRC_lo | CRC_hi ]

.. START:list:0:6:6

.. LIST_META: {"type": "bullet", "head": "", "items": ["Single relay: coil address 0–7 selects relay 1–8", "\"All relays\": uses coil address 0xFF — this is a Waveshare-board-specific \"all coils\" register, not a standard Modbus broadcast address (the code comment calling it \"broadcast register 0x00FF\" is a bit misleading on that point)"]}

- Single relay: coil address 0–7 selects relay 1–8
- "All relays": uses coil address 0xFF — this is a Waveshare-board-specific "all coils" register, not a standard Modbus broadcast address (the code comment calling it "broadcast register 0x00FF" is a bit misleading on that point)

.. END:list:0:6:6

5.4 Meter read frame (Modbus function 0x04 — Read Input Registers)
------------------------------------------------------------------

One block read covering registers 8 through 58 (51 registers), 200 ms timeout. Values are MSB-first floats (word-swapped, except voltage):

.. START:table:0:6:9

.. csv-table::
   :header: "Value", "Register"
   :align: center
   :class: align-center

   "Voltage", "8"
   "Current", "15"
   "Active power", "23"
   "Power factor", "47"
   "Frequency", "55"
   "Energy", "57"

.. END:table:0:6:9

CRC is Modbus CRC-16 (reflected polynomial 0x8005), implemented as a standalone table-based routine in "modbus_crc 1.c" (the file genuinely has a space in its name).

5.5 Local bench-test path
-------------------------

ems_rail also exposes its own local relay <ch 0–8> <on 0/1> CLI command that talks to the Modbus driver directly, completely bypassing the RAIL/CoAP stack. Useful for hardware bring-up, but any relay state changed this way will not be reflected in hub_node’s view of the network.

.. START:section:0:7

6. Commands Accepted From Hub
=============================

.. END:section:0:7

On receiving a CoAP-GET (CMD) data frame, ems_rail ACKs it immediately (if requested) and then dispatches on the command type:

.. START:table:0:7:1

.. csv-table::
   :header: "Command type", "Behavior"
   :align: center
   :class: align-center

   "PROTO_CMD_MOTOR_MOVE (0x01)", "dir = on/off, steps (low byte) = relay number. 0 or >8 controls all relays; 1–8 controls a single relay. This is what hub_node’s dedicated ""relay <ch> <on>"" CLI command actually sends."
   "PROTO_CMD_MOTOR_SPEED (0x02)", "Turns ALL 8 relays on or off based on dir ≠ 0. (Historically reused from hub_node’s generic ""motor"" command family, which was designed for stepper-driving sibling nodes.)"
   "Anything else", "Logged as ""Unknown CMD"" and ignored."

.. END:table:0:7:1

Note the naming is a legacy artifact: ems_rail has no motor at all — both PROTO_CMD_MOTOR_* command types are simply being repurposed as the vocabulary for "turn relay(s) on/off" since that vocabulary already existed for stepper-driving nodes elsewhere in this workspace.

.. START:section:0:8

7. Periodic Data Sent to Hub
============================

.. END:section:0:8

Every 2000 ms (gated so a new send only starts once the previous one is no longer waiting on an ACK), ems_rail sends a CoAP-POST SENSOR_DATA frame. Because the generic sensor-data payload only carries three fields (temp/rtd/fault), all six panel-meter values are packed across two alternating "pages", keyed on the odd/even application sequence number:

.. START:table:0:8:1

.. csv-table::
   :header: "Page", "temp_i16", "rtd_raw", "fault"
   :align: center
   :class: align-center

   "A (odd seq)", "Active power (W)", "Voltage × 10 (0.1 V steps)", "Current × 10 (0.1 A steps)"
   "B (even seq, fault bit7 set)", "Energy ÷ 100 (100 kWh steps)", "Frequency × 100 (0.01 Hz steps)", "(Power factor × 100) | 0x80"

.. END:table:0:8:1

hub_node recognizes source address 0x0002, reassembles both pages, and prints a single combined line: [EMS] V=... A=... Hz=... W=... PF=... kWh=... . Because two consecutive frames are needed for a complete reading, a dropped/lost frame on either page delays a full update by one more TX cycle.

A manual transmission can also be triggered on demand via the shared "send" CLI command or the board’s physical push button, reusing the same page logic.

.. START:section:0:9

8. Known Issues / Design Notes
==============================

.. END:section:0:9

.. START:list:0:9:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["RS-485 pin documentation is stale: header comments describe EUSART1/PC1/PC2/PC0-DE-RE, but the real, working configuration is EUSART0/PB3/PB2 with no DE/RE pin at all. Anyone rewiring or re-referencing this board should trust Section 5.2 of this document (i.e. the actual code), not the .h file comments.", "app_layer.c carries a leftover comment (\"SHT4x node — no dedicated connection LED...\") copy-pasted from the sht4x_rail sibling project. In practice, ems_rail’s connection-state handler only logs \"[TRP] Hub: ONLINE/OFFLINE\" to the console — it does not drive any LED, even though the shared header documents an LED0/LED1 connection-status scheme that doesn’t apply here (the project only defines a single, unrelated LED instance).", "readme.md is the unedited stock Simple TRX sample readme and does not describe this project’s actual behavior at all — do not use it as a reference.", "The \"all relays\" command uses a vendor-specific Waveshare register (coil address 0xFF), not the standard Modbus broadcast address 0x00 — it only works because it is addressed to the relay board’s own slave address (0x02), not because it is a true broadcast.", "The AES-128 network key is a shared hardcoded placeholder across every node in the network (explicitly flagged \"change in production\" in source) — any node can decrypt any other node’s traffic. Fine for bench/lab use, not for a production deployment.", "Two unrelated command types (PROTO_CMD_MOTOR_MOVE and PROTO_CMD_MOTOR_SPEED) both end up driving the same relay board, purely because ems_rail reuses a command vocabulary designed for stepper-motor sibling nodes. This is a naming/legacy quirk, not a functional problem."]}

- RS-485 pin documentation is stale: header comments describe EUSART1/PC1/PC2/PC0-DE-RE, but the real, working configuration is EUSART0/PB3/PB2 with no DE/RE pin at all. Anyone rewiring or re-referencing this board should trust Section 5.2 of this document (i.e. the actual code), not the .h file comments.
- app_layer.c carries a leftover comment ("SHT4x node — no dedicated connection LED...") copy-pasted from the sht4x_rail sibling project. In practice, ems_rail’s connection-state handler only logs "[TRP] Hub: ONLINE/OFFLINE" to the console — it does not drive any LED, even though the shared header documents an LED0/LED1 connection-status scheme that doesn’t apply here (the project only defines a single, unrelated LED instance).
- readme.md is the unedited stock Simple TRX sample readme and does not describe this project’s actual behavior at all — do not use it as a reference.
- The "all relays" command uses a vendor-specific Waveshare register (coil address 0xFF), not the standard Modbus broadcast address 0x00 — it only works because it is addressed to the relay board’s own slave address (0x02), not because it is a true broadcast.
- The AES-128 network key is a shared hardcoded placeholder across every node in the network (explicitly flagged "change in production" in source) — any node can decrypt any other node’s traffic. Fine for bench/lab use, not for a production deployment.
- Two unrelated command types (PROTO_CMD_MOTOR_MOVE and PROTO_CMD_MOTOR_SPEED) both end up driving the same relay board, purely because ems_rail reuses a command vocabulary designed for stepper-motor sibling nodes. This is a naming/legacy quirk, not a functional problem.

.. END:list:0:9:0

.. START:section:0:10

9. File Inventory
=================

.. END:section:0:10

9.1 ems_rail-specific files
---------------------------

.. START:table:0:10:1

.. csv-table::
   :header: "File", "Purpose"
   :align: center
   :class: align-center

   "app_init.c / app_init.h", "Board bring-up: sets node address 0x0002, calls proto_init(), initializes the RS-485/Modbus driver, starts RAIL RX, registers the local relay CLI command, prints startup banner."
   "app_process.c / app_process.h", "Main application state machine: periodic (2s) panel-meter read + two-page sensor TX to hub, RX handling for hub commands (ACK + relay dispatch), RAIL event/button callbacks."
   "app_cli.c", "CLI handlers: info (unique MCU ID), send (manual TX trigger), receive (RX on/off), plus the ems_rail-local ""relay <ch> <on>"" direct-Modbus test command."
   "relay_pannel_meter.c / relay_pannel_meter.h", "EUSART0-based RS-485 Modbus driver: panel-meter block read (Selec MFM363A, registers 8–58) and 8-channel relay coil writes (Waveshare board), including the RX ISR/frame-assembly state machine."
   """modbus_crc 1.c"" / ""modbus_crc 1.h""", "Standalone table-based Modbus CRC-16 (polynomial 0x8005) implementation used by the RS-485 driver."
   "main.c", "Standard SDK-generated bare-metal superloop: sl_main_init() → app_init() → loop of sl_main_process_action() + app_process_action(). Not application-specific logic, but local to this project."

.. END:table:0:10:1

9.2 Shared protocol-stack files (identical in kind across all sibling nodes)
----------------------------------------------------------------------------

Each project keeps its own copy of these rather than sharing a library, but the implementation is the same design everywhere: protocol_stack.c/h, mac_layer.c/h, net_layer.c/h, trp_layer.c/h, sec_layer.c/h, app_layer.c/h. Note that app_layer.c does contain ems_rail/hub-specific decode logic for this project (e.g. the connection-state log-only handler, and hub-side stub functions since the node registry only lives on hub_node).
