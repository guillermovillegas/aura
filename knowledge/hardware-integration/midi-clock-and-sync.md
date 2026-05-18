---
id: midi-clock-and-sync
title: MIDI clock and sync
tags: [hardware-integration, midi-clock, sync, link, tempo]
synonyms: [midi clock, sync, ableton link, midi sync, master clock, drift, tempo lock, mtc, sync drift]
intent: hardware-integration
related: [external-instrument-routing, audio-interface-basics]
spv: []
---

## What producers mean
MIDI Clock is a serial stream of timing pulses (24 per quarter note) that lets one device set the tempo and the others follow. **Ableton Link** is a modern alternative: a peer-to-peer protocol over local network that keeps multiple devices in tempo lock without a master/slave hierarchy. When a producer asks "how do I sync my hardware sequencer to Live" or "why does my drum machine drift after 30 seconds," they're working through clock and sync.

## In practice

**MIDI Clock fundamentals:**

- 24 PPQN (pulses per quarter note) — a fixed standard since the 1980s.
- Master device sends Clock messages continuously; slave devices receive and lock their internal clock to the incoming stream.
- Additional messages: **Start**, **Continue**, **Stop** (transport control), **Song Position Pointer** (where in the song).

**Setting up Live as MIDI Clock master:**

1. **Preferences → Link/Tempo/MIDI**.
2. Under the relevant MIDI Output port, enable **Sync**.
3. (Optional) Enable **MIDI Clock Sync Delay** offset in ms to compensate for the slave's input latency. Tune by ear or with a click reference until the slave's downbeat aligns with Live's.
4. Hit play in Live. Slave devices set to "MIDI Clock In" sync to Live's tempo and follow start/stop.

**Setting up Live as MIDI Clock slave:**

1. **Preferences → Link/Tempo/MIDI**.
2. Under the relevant MIDI Input port, enable **Sync**.
3. Toggle **EXT** in Live's transport bar (next to the tempo field).
4. When the master device sends MIDI Clock, Live's tempo follows. Live's tempo display turns red and shows the externally-driven tempo.

**Sync drift** — MIDI Clock over DIN MIDI is reliable but not sample-accurate. Over USB MIDI it's usually tighter. Drift symptoms:
- Slow, accumulating misalignment over 30-60 seconds
- Beat 1 of every bar slightly off
- Audio recorded from synced hardware progressively misaligning with Live's grid

Causes: USB MIDI hub introducing jitter, ground loops, master clock not tight (some older drum machines have wobbly internal clocks even as masters), Live's audio buffer not aligned with MIDI Clock send interval.

Mitigations:
- Use a dedicated USB MIDI interface, not a hub
- Set the MIDI Clock Sync Delay offset to compensate for known average misalignment
- Record hardware audio rather than relying on real-time sync for final mix
- Use Ableton Link instead of MIDI Clock where possible

**Ableton Link** — the modern alternative for syncing multiple Live instances, iOS apps, and Link-enabled hardware (modern Korg, Roland, Native Instruments, Maschine, AKAI Force). All devices on the same local network discover each other; tempo changes propagate; phase alignment is maintained. **No master/slave** — any device can adjust the tempo and the rest follow smoothly.

To use Link:
1. Preferences → Link/Tempo/MIDI → enable **Show Link Toggle**.
2. Toggle Link on in Live's transport.
3. Any other Link-enabled device on the network appears and locks.

Link is more accurate than MIDI Clock over typical USB-MIDI setups, and it handles network jitter gracefully. For multi-Live performance setups (DJ + producer, dual-laptop live shows) Link is the default.

**MTC (MIDI Time Code)** — different from MIDI Clock. MTC sends absolute timecode (hours:minutes:seconds:frames) for sync to video and tape. Used in post-production, rarely in music production. Live can send/receive MTC under Preferences → MIDI but most producers don't need it.

**Hardware sequencer scenarios:**

- **Live as master, drum machine as slave** — most common bedroom setup. Live runs the arrangement; drum machine plays its patterns in sync.
- **Drum machine as master, Live as slave** — for hardware-first workflows or jam sessions starting on the hardware. Live records audio of the jam.
- **Modular eurorack** — eurorack uses 1 PPS (1 pulse per step) or 4 PPS clock at CV/gate level, not MIDI Clock. Use a MIDI-to-clock converter (Erica Synths Pico CLK, Befaco Burst, Pamela's New Workout configured as slave) to translate Live's MIDI Clock into eurorack-compatible pulses.

**Common sync problems:**

- **Hardware not starting on play** — Start message not enabled on the master, or slave is set to "Auto" or "MIDI Clock" instead of "Slave Sync". Check the slave's manual.
- **Hardware starts but tempo is wrong** — slave is locked to its internal clock, not external. Toggle external sync mode on the hardware.
- **Live's tempo display turns red unexpectedly** — Live is receiving unexpected MIDI Clock from somewhere. Find the input port and disable Sync if not wanted.
- **Sync works at 120 BPM but breaks at 174 BPM** — slave can't keep up with fast clock. Some older hardware caps at 200 BPM. Live's tempo range is wider than some hardware can follow.

## Aura tools
Aura's `setSync(mode='master' | 'slave' | 'link', port='USB Moog')` configures Live's sync settings. `detectSlaveDrift(durationSeconds=60)` runs a sync test by sending clock and recording the slave's audio response, then reports the drift in samples and recommends a sync delay offset. For multi-device setups the agent should suggest Link over MIDI Clock when all devices support it.

## When to use
Use MIDI Clock when sequencing hardware drum machines, hardware synths with arpeggiators or sequencers, or eurorack systems. Use Link when running multiple Live instances, iPad music apps, or modern Link-aware hardware.

## When NOT to use
Don't rely on real-time MIDI Clock sync for final master commits — record the hardware's audio output and align it on Live's grid for sample-accurate final renders. Real-time sync is for performance and tracking; printed audio is for mastering.
