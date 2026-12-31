.. START:section:0:1

Technical Documentation — Top to Bottom
=======================================

.. END:section:0:1

EFR32FG28 star-topology coordinator — receives from & commands all sibling sensor/actuator nodes over a custom CoAP-over-RAIL protocol stack

Document generated: 2026-07-24  |  Verified directly against current project source (not from historical notes)

.. START:section:0:2

1. Overview
===========

.. END:section:0:2

hub_node is the coordinator of a star-topology wireless sensor/actuator network built on the EFR32FG28, communicating with every sibling node over a custom CoAP-over-RAIL protocol (not Wi-SUN, not Bluetooth). Unlike the leaf nodes, hub_node both receives sensor data from every node in the network and originates control commands to the subset of nodes that accept them (relay control, stepper-motor speed control). It maintains a small registry of recently-seen nodes and decodes each sibling’s payload according to that sibling’s own field-packing convention, since the underlying wire format only carries three generic fields (temp/rtd/fault) that each node type reinterprets differently.

The project was bootstrapped from Silicon Labs’ stock "RAIL - SoC Simple TRX" sample; the shared 5-layer protocol stack and all hub-specific application logic were layered on top afterward. As with several sibling projects in this workspace, the project’s own readme.md and .slcp metadata were never updated to reflect this and still describe the original sample (see Section 6).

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
   "Sample origin", "RAIL SDK — ""RAIL - SoC Simple TRX"""
   "Node address", "0x0001 (the hub)"
   "PAN ID", "0xAB12"
   "Radio PHY", "868 MHz GMSK, 500 kbps, fixed 32-byte frames, channels 0-20"
   "VCOM console", "EUSART, CTS/RTS flow control — RX=PB2, TX=PB3"
   "Kernel", "Bare-metal superloop (main.c) — no RTOS component actually selected"

.. END:table:0:3:0

2.1 Onboard peripherals
-----------------------

.. START:table:0:3:2

.. csv-table::
   :header: "Peripheral", "Pin", "Purpose"
   :align: center
   :class: align-center

   "LED0 (sl_simple_led_inst0)", "PA5, active-high", "RAIL RX/TX activity indicator, toggled by the SDK’s rail_sdk_simple_assistance helper"
   "Button0", "PA4, interrupt mode", "Press triggers a manual send — identical effect to the ""send"" CLI command"
   "Status LED — green", "PC5 (raw GPIO, not a component instance)", "Lit when no node has ACKed recently (""not connected"")"
   "Status LED — red", "PC6 (raw GPIO, not a component instance)", "Lit immediately after any node’s data POST is successfully decoded (""connected"") — this reflects any node, not a specific one"

.. END:table:0:3:2

Node-address map across the whole workspace (for context): 0x0001 = hub_node, 0x0002 = ems_rail, 0x0003 = sample_bme680_2, 0x0004 = senser_node (also sht4x_rail — a real, unresolved address collision, see Section 3), 0x0005 = node_2_mms, 0x0006 = mms_1.

.. START:section:0:4

3. Protocol Stack Role — Hub vs. a Leaf Node
============================================

.. END:section:0:4

The lower four layers of the stack (mac_layer, net_layer, trp_layer, and the shared protocol_stack.h constants) are byte-identical to the copies used in every leaf-node project — hub_node is not running a different stack, just the same generic 5-layer design instantiated with its own address (0x0001). What actually distinguishes the hub is entirely in its application layer:

.. START:list:0:4:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["Node registry: an 8-slot table tracking {address, receive count, last temperature value, valid} for every distinct source address seen, populated in the sensor-data receive handler.", "Multi-source duplicate detection: the shared network layer’s 8-entry duplicate-detection table (keyed by source address) is only meaningfully exercised on the hub, since a leaf node only ever talks to one peer (the hub) and would only populate one entry.", "Per-node payload decode dispatch: only the hub needs to interpret the generic temp/rtd/fault fields differently depending on which sibling node sent them (see Section 4) — a leaf node only ever emits its own data in its own known format.", "Command origination: only the hub builds and sends command (CoAP GET) frames and waits on their ACKs; leaf nodes only originate sensor-data (CoAP POST) frames and respond to commands.", "Connection status is a hub-only display concept (the green/red status LEDs described above) driven by \"was any node’s data just successfully decoded\" — it is not the same thing as the shared transport layer’s own per-link connected flag, which only tracks the ACK status of a single outstanding command to one peer at a time."]}

- Node registry: an 8-slot table tracking {address, receive count, last temperature value, valid} for every distinct source address seen, populated in the sensor-data receive handler.
- Multi-source duplicate detection: the shared network layer’s 8-entry duplicate-detection table (keyed by source address) is only meaningfully exercised on the hub, since a leaf node only ever talks to one peer (the hub) and would only populate one entry.
- Per-node payload decode dispatch: only the hub needs to interpret the generic temp/rtd/fault fields differently depending on which sibling node sent them (see Section 4) — a leaf node only ever emits its own data in its own known format.
- Command origination: only the hub builds and sends command (CoAP GET) frames and waits on their ACKs; leaf nodes only originate sensor-data (CoAP POST) frames and respond to commands.
- Connection status is a hub-only display concept (the green/red status LEDs described above) driven by "was any node’s data just successfully decoded" — it is not the same thing as the shared transport layer’s own per-link connected flag, which only tracks the ACK status of a single outstanding command to one peer at a time.

.. END:list:0:4:1

.. START:section:0:5

4. Per-Address Decode Branches (app_hub_on_sensor_data)
=======================================================

.. END:section:0:5

Every sibling node’s sensor-data frame carries the same three generic fields — temp_i16, rtd_raw, and fault — but each node type packs completely different information into them. The hub’s receive handler branches on the source address to interpret each one correctly.

4.1 — 0x0003 sample_bme680_2 (environmental sensor)
---------------------------------------------------

.. START:table:0:5:2

.. csv-table::
   :header: "Field", "Meaning"
   :align: center
   :class: align-center

   "temp_i16 (low byte)", "Temperature: (T+40)×2, 0.5°C steps"
   "temp_i16 (high byte)", "Humidity: H×2, 0.5% steps"
   "rtd_raw", "Gas sensor resistance, 10Ω steps"
   "fault", "Pressure − 900 hPa"

.. END:table:0:5:2

Printed as: [APP] T:..C  H:..%  P:..hPa  AQI:..Ohm

4.2 — 0x0002 ems_rail (RS485 panel meter + relay board) — 2-page reassembly
---------------------------------------------------------------------------

.. START:table:0:5:5

.. csv-table::
   :header: "Page", "temp_i16", "rtd_raw", "fault"
   :align: center
   :class: align-center

   "A (fault bit7=0)", "Active power (W)", "Voltage × 10 (0.1V)", "Current × 10 (0.1A)"
   "B (fault bit7=1)", "Energy ÷ 100 (100 kWh steps)", "Frequency × 100 (0.01Hz)", "(Power factor × 100) | 0x80"

.. END:table:0:5:5

The hub caches both pages and prints a combined [EMS] V=.. A=.. Hz=.. W=.. PF=.. kWh=.. line once both page types have been seen at least once. Caveat: after that first combined print, it re-prints on every subsequent update using whatever is currently cached — if only one page type keeps arriving, the line can silently show stale values from the other, with no staleness indicator (see Section 6).

4.3 — 0x0005 node_2_mms (current/vibration sensor) — 1s summary + 10s, 7-page detail burst
------------------------------------------------------------------------------------------

Summary frame (~every 1s):

.. START:table:0:5:9

.. csv-table::
   :header: "Field", "Meaning"
   :align: center
   :class: align-center

   "temp_i16", "INA219 current, mA (signed)"
   "rtd_raw", "Vibration RMS magnitude × 1000"
   "fault", "0=Healthy, 1=Early Fault, 2=Moderate Fault, 3=Severe Fault, 0xFF=Sensor Fail"

.. END:table:0:5:9

Detail burst (~every 10s, fault = 0x10-0x16, one of 7 pages, 2 values per page):

.. START:table:0:5:11

.. csv-table::
   :header: "Page", "Contents"
   :align: center
   :class: align-center

   "0", "RMS X, RMS Y (÷1000)"
   "1", "RMS Z, RMS Total (÷1000)"
   "2", "Crest Factor X, Y (÷100)"
   "3", "Crest Factor Z (÷100), Kurtosis X (÷10)"
   "4", "Kurtosis Y, Z (÷10)"
   "5", "Kurtosis Max (÷10), Current mA (special-cased: recovered as a signed raw value, not the generic float field, since current can be negative)"
   "6", "Voltage (÷1000), Power (÷1000)"

.. END:table:0:5:11

All 7 pages must arrive (bitmask complete) before the combined [NODE-2 DETAIL] lines print; the mask then resets.

4.4 — 0x0004 senser_node (MAX31865 PT100 + DRV8825 + RPM) — 3 frame kinds
-------------------------------------------------------------------------

.. START:table:0:5:14

.. csv-table::
   :header: "Frame kind (by fault value)", "Meaning"
   :align: center
   :class: align-center

   "Normal (real MAX31865 hardware fault register)", "temp_i16 = temp × 100 (0.01°C), rtd_raw = raw RTD ADC register → [SENSER-NODE] Temp:.. RTD:0x.. Fault:0x.."
   "RPM marker (fault == 0x01)", "temp_i16 = RPM, rtd_raw = pulse count → [SENSER-NODE] RPM=.. pulses=.."
   "Sensor-fail marker (fault == 0x02)", "temp_i16 < 0 = total SPI failure; else rtd_raw carries the real MAX31865 FAULT register bits"

.. END:table:0:5:14

.. START:important:0:5:15

.. important::

   real, unresolved address collision: the sibling sht4x_rail project also transmits as node address 0x0004 (temp/humidity sensor, always fault=0, temp_i16=T×100, rtd_raw=H×100). The hub has no way to distinguish the two physical nodes on this address: an sht4x_rail frame falls into the "Normal" case above and gets printed as a senser_node temperature/RTD line, with the humidity value silently mislabeled as a raw RTD ADC register. Nothing in hub_node currently detects or warns about this collision.

.. END:important:0:5:15

4.5 — 0x0006 mms_1 (PT100 via raw ADC + DRV8825 + RPM) — 2 frame kinds
----------------------------------------------------------------------

.. START:table:0:5:17

.. csv-table::
   :header: "Frame kind (by fault value)", "Meaning"
   :align: center
   :class: align-center

   "Normal (fault=0) / Open-circuit (fault=0x01)", "temp_i16 = temp × 100, rtd_raw = raw 12-bit ADC code → [MMS-1] Node:0x.. Temp:.. ADC_raw:.. (or the ""not trustworthy"" variant)"
   "RPM marker (fault == 0x02)", "temp_i16 = RPM, rtd_raw = pulse count → [MMS-1] Node:0x.. RPM:.. pulses:.."

.. END:table:0:5:17

4.6 — Any other address
-----------------------

Falls through to a generic fallback: [APP] Temp:.. C  RTD:0x.. Fault:0x.. — treats the raw temp_i16 as a 0.01°C value regardless of what it actually represents for an unrecognized node.

Every successful decode — regardless of which branch — ends by lighting the red "connected" status LED. This reflects "some node just sent valid data", not the status of any one specific node.

.. START:section:0:6

5. CLI Command Inventory
========================

.. END:section:0:6

.. START:table:0:6:0

.. csv-table::
   :header: "Command", "Args", "Target node", "Behavior"
   :align: center
   :class: align-center

   "info", "none", "n/a", "Prints the 64-bit MCU unique ID and current RX-forward state"
   "send", "none", "whichever CMD path is currently flagged", "Manually triggers transmission — same trigger as the physical button; drains whichever of relay/motor2/motor is currently pending"
   "receive", "ON/OFF (0/1)", "n/a", "Enables or disables the RAIL receiver (idles or restarts RX)"
   "motor", "speed 0-3", "0x0004 senser_node", "PROTO_CMD_MOTOR_SPEED, dir=speed (0=stop..3=fast), steps=200 (0 if stopping)"
   "motor2", "speed 0-4", "0x0006 mms_1", "PROTO_CMD_MOTOR_SPEED, dir=speed (0=stop..3=fast, 4=reverse), steps=200 (0 if stopping)"
   "relay", "channel 0-8, on 0/1", "0x0002 ems_rail", "PROTO_CMD_MOTOR_MOVE (fields repurposed): dir=on/off, steps=channel (0=all relays, 1-8=single relay)"

.. END:table:0:6:0

Notable gap: there is no CLI command that sends a command to 0x0003 (bme680) or 0x0005 (node_2_mms) — the hub only ever receives data from these two node types; only ems_rail (relay), senser_node (motor), and mms_1 (motor2) are remotely controllable from the hub.

The SDK also auto-registers generic RAIL diagnostic commands (channel selection, packet-assistant tuning, Wi-SUN/SUN-OQPSK/Sidewalk PHY parameters) that are unrelated to the hub’s own application logic.

tx_requested is a single shared flag guarded by three mutually-exclusive selector booleans; the outbound-command dispatch checks them in a fixed priority order (relay, then motor2, then motor) — see Section 6.

.. START:section:0:7

6. RX/TX Main Loop Behavior
===========================

.. END:section:0:7

6.1 Receive path
----------------

On a completed RAIL receive, the frame runs through the shared 5-layer pipeline (MAC CRC/PAN/address filter → transport-layer ACK short-circuit → network-layer duplicate detection → security-layer decrypt/authenticate → CoAP validation), yielding one of: valid sensor data, a command-ACK, a command frame, a filtered/duplicate frame, or an error.

.. START:list:0:7:2

.. LIST_META: {"type": "bullet", "head": "", "items": ["Valid sensor data: if the sender requested an ACK, the hub sends it back FIRST, before doing any decoding or logging — then calls the per-address decode dispatch from Section 4.", "A received ACK: clears the transport layer’s retransmit state for the matching sequence number, marks that link connected, and advances the sequence counter.", "Filtered/duplicate or error frames: logged only, no further action."]}

- Valid sensor data: if the sender requested an ACK, the hub sends it back FIRST, before doing any decoding or logging — then calls the per-address decode dispatch from Section 4.
- A received ACK: clears the transport layer’s retransmit state for the matching sequence number, marks that link connected, and advances the sequence counter.
- Filtered/duplicate or error frames: logged only, no further action.

.. END:list:0:7:2

6.2 Transmit path
-----------------

A new outbound command is only sent if one is requested AND no previous command is still waiting on its ACK. Three mutually exclusive outbound paths are checked in a fixed priority order: relay (0x0002) first, then motor2 (0x0006), then the default motor path (0x0004). Whichever is currently flagged builds its command frame, transmits it, and — on successful transmit — arms the retransmit/ACK-wait timer.

The retransmit timer is polled every loop iteration regardless of state: first timeout 150ms, exponential backoff (150→300→600ms) for up to 3 retries; after 3 consecutive full retry-exhaustions the affected link is marked not-connected.

6.3 Explicit workarounds found in code comments
-----------------------------------------------

Two points in the receive path are explicitly flagged by the developer as workarounds rather than settled design:

.. START:list:0:7:8

.. LIST_META: {"type": "bullet", "head": "", "items": ["ACK-before-logging ordering: the ACK send was deliberately moved to happen before any decoding/printing, because node_2_mms’s tight 150ms ACK timeout was being blown by the hub’s own slow, float-heavy printf of its detail-burst data — causing the sender to give up retrying with a frozen sequence number before the reorder.", "An uncalibrated busy-wait loop (counting to 3000 with no time-unit calibration) was added immediately after that fix, purely as a diagnostic to test whether ACKing \"too fast\" causes a race with the sender’s radio still being mid RX/TX turnaround. The code comment openly describes this as \"rough\" — it is a diagnostic probe, not a verified permanent fix."]}

- ACK-before-logging ordering: the ACK send was deliberately moved to happen before any decoding/printing, because node_2_mms’s tight 150ms ACK timeout was being blown by the hub’s own slow, float-heavy printf of its detail-burst data — causing the sender to give up retrying with a frozen sequence number before the reorder.
- An uncalibrated busy-wait loop (counting to 3000 with no time-unit calibration) was added immediately after that fix, purely as a diagnostic to test whether ACKing "too fast" causes a race with the sender’s radio still being mid RX/TX turnaround. The code comment openly describes this as "rough" — it is a diagnostic probe, not a verified permanent fix.

.. END:list:0:7:8

.. START:section:0:8

7. Known Issues / Design Notes
==============================

.. END:section:0:8

.. START:list:0:8:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Real, unresolved address collision: senser_node and sht4x_rail both transmit as node address 0x0004. Nothing in hub_node detects or warns about this — an sht4x_rail humidity reading is currently silently misprinted as a senser_node raw RTD register value.", "EMS two-page display can show stale cross-page data: the combined ems_rail line only requires that both page types have been seen at least once, not that the currently-displayed pair is fresh — if one page type stops arriving, the line keeps re-using its last cached value from that page indefinitely, with no indication that it is stale.", "Project metadata (hub_node.slcp) understates the real build: it only lists app_init.c, app_process.c, and app_cli.c as sources, omitting app_layer.c, protocol_stack.c, and all four lower protocol layers — even though all of them are actually compiled into the firmware. The project’s description and readme.md are also still the unedited stock \"RAIL - SoC Simple TRX\" sample text, unrelated to what this project actually does.", "Kernel configuration entries with no kernel selected: the .slcp carries several OS/kernel-tuning configuration values even though no RTOS component is actually present — the firmware runs a plain bare-metal superloop. These entries appear to be inert leftovers copied from a kernel-based sample.", "Two explicitly-flagged workarounds in the receive path (Section 6.3) — the ACK-before-logging reorder is a deliberate, reasoned fix; the busy-wait loop immediately after it is an open diagnostic probe, not a calibrated or confirmed permanent solution.", "Board profile is \"none\": this project targets a custom carrier board, not a Silicon Labs evaluation kit — which is why status indication is split between one SDK-managed activity LED (PA5) and two hand-rolled raw-GPIO status LEDs (PC5/PC6) rather than using kit-board LED conventions throughout."]}

- Real, unresolved address collision: senser_node and sht4x_rail both transmit as node address 0x0004. Nothing in hub_node detects or warns about this — an sht4x_rail humidity reading is currently silently misprinted as a senser_node raw RTD register value.
- EMS two-page display can show stale cross-page data: the combined ems_rail line only requires that both page types have been seen at least once, not that the currently-displayed pair is fresh — if one page type stops arriving, the line keeps re-using its last cached value from that page indefinitely, with no indication that it is stale.
- Project metadata (hub_node.slcp) understates the real build: it only lists app_init.c, app_process.c, and app_cli.c as sources, omitting app_layer.c, protocol_stack.c, and all four lower protocol layers — even though all of them are actually compiled into the firmware. The project’s description and readme.md are also still the unedited stock "RAIL - SoC Simple TRX" sample text, unrelated to what this project actually does.
- Kernel configuration entries with no kernel selected: the .slcp carries several OS/kernel-tuning configuration values even though no RTOS component is actually present — the firmware runs a plain bare-metal superloop. These entries appear to be inert leftovers copied from a kernel-based sample.
- Two explicitly-flagged workarounds in the receive path (Section 6.3) — the ACK-before-logging reorder is a deliberate, reasoned fix; the busy-wait loop immediately after it is an open diagnostic probe, not a calibrated or confirmed permanent solution.
- Board profile is "none": this project targets a custom carrier board, not a Silicon Labs evaluation kit — which is why status indication is split between one SDK-managed activity LED (PA5) and two hand-rolled raw-GPIO status LEDs (PC5/PC6) rather than using kit-board LED conventions throughout.

.. END:list:0:8:0

.. START:section:0:9

8. File Inventory
=================

.. END:section:0:9

8.1 hub_node-specific files
---------------------------

.. START:table:0:9:1

.. csv-table::
   :header: "File", "Purpose"
   :align: center
   :class: align-center

   "app_init.c / app_init.h", "Hub bootstrap: initializes the protocol stack with hub address 0x0001, starts RAIL RX, registers the three dynamic CLI command groups (motor, motor2, relay), prints the startup banner."
   "app_process.c / app_process.h", "Hub main loop: RAIL RX/TX state machine, ACK-first-then-log receive handling, transport-layer retransmit polling, dispatch of the three mutually-exclusive outbound command paths."
   "app_cli.c", "CLI handlers: info, send, receive, plus the three dynamically-registered commands motor, motor2, relay and their init functions."
   "app_layer.c / app_layer.h", "Hub-specific application layer: per-sibling-address decode/print logic (Section 4), the 8-slot node registry, the raw-GPIO connected-status LEDs, CoAP frame builders, and the full receive-side protocol pipeline."
   "main.c", "Standard SDK-generated bare-metal superloop: initializes the app, then repeatedly calls the SDK’s own housekeeping plus the application’s main loop function."

.. END:table:0:9:1

8.2 Shared protocol-stack files (identical in kind across all sibling nodes)
----------------------------------------------------------------------------

Each project keeps its own copy rather than sharing a library, but the implementation is the same design everywhere: protocol_stack.c/h (frame layout, CoAP constants, byte-order helpers), mac_layer.c/h (CRC-16, address/PAN filtering), net_layer.c/h (sequence counting, duplicate detection), trp_layer.c/h (ACK/retransmit state machine), sec_layer.c/h (software AES-128-CCM). These four lower layers were confirmed byte-identical to the copies in the leaf-node projects.

8.3 Configuration / project files
---------------------------------

.. START:table:0:9:5

.. csv-table::
   :header: "File", "Purpose"
   :align: center
   :class: align-center

   "hub_node.slcp", "Simplicity Studio project/component manifest (stale relative to the actual build — see Section 7)"
   "hub_node.slps", "Studio project descriptor: part = EFR32FG28B322F1024IM48, board = none"
   "readme.md", "Stock, unedited ""RAIL - SoC Simple TRX"" SDK sample readme (stale — see Section 7)"
   "config/pin_config.h", "Board pin configuration: SWV debug pin, EUSART0 RX/TX pins for the VCOM console"
   "config/sl_simple_led_inst0_config.h", "LED0 configuration: PA5, active-high"
   "config/sl_simple_button_instance0_config.h", "Button0 configuration: PA4, interrupt mode"
   "config/rail/radio_settings.radioconf", "RAIL PHY configuration: 868 MHz GMSK, 500 kbps, channels 0-20"

.. END:table:0:9:5
