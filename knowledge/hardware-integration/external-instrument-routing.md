---
id: external-instrument-routing
title: External Instrument routing
tags: [hardware-integration, external-instrument, routing, midi, audio]
synonyms: [external instrument, hardware synth, outboard, hardware integration, midi out audio in, ext instr]
intent: hardware-integration
related: [audio-interface-basics, midi-clock-and-sync, session-handoff-conventions]
spv: []
---

## What producers mean
Live's **External Instrument** device wraps a hardware synthesizer (or external software instrument) so that a single MIDI track simultaneously sends MIDI out to the hardware and receives audio back, presenting the result as if it were a virtual instrument. When a producer asks "how do I get my hardware synth playable from MIDI clips in Live," External Instrument is the answer.

## In practice

**Prerequisites:**

- The hardware synth connected to your computer via MIDI (USB MIDI, or DIN MIDI through your audio interface's MIDI port, or a standalone MIDI interface).
- The hardware's audio outputs connected to inputs on your audio interface.
- In Live's **Preferences → MIDI**: enable Track / Sync / Remote toggles for the relevant Output port (so Live can send MIDI to it).
- In Live's **Preferences → Audio**: confirm the audio inputs from the hardware are active.

**Setting up External Instrument:**

1. Create a new MIDI track.
2. Drag **External Instrument** from Live's Instruments browser onto the MIDI track.
3. **MIDI To** dropdown — select your hardware's MIDI port. Set the channel to match the synth's receive channel (usually 1).
4. **Audio From** dropdown — select the audio input pair (or mono input) where the hardware's output arrives.
5. **Gain** — compensates for level mismatch between hardware output and Live's internal headroom. Set to 0 dB to start; adjust if the synth runs too hot or too quiet.
6. **Hardware Latency** — manual offset in milliseconds to compensate for the round-trip delay (MIDI out → synth → audio in). Live's Driver Error Compensation handles audio latency; the External Instrument's Hardware Latency field handles MIDI-to-audio asymmetry. Tune empirically with a click track until your hardware kick aligns with a Live kick.

**Recording the hardware's audio:**

External Instrument plays the hardware live during playback but does **not** record audio by default — it routes audio back into Live for monitoring and mixing. To capture the audio:

- Create a parallel **audio track** whose input is the same hardware audio input.
- Arm record on the audio track. Hit record.
- The audio track captures the hardware's response; the MIDI track keeps the trigger sequence.

This gives you both the MIDI source-of-truth and a printed audio bounce for archival or to continue working when the hardware is disconnected.

**MIDI program changes** — send patch changes via the MIDI track's clip Program / Bank fields, or use a Max for Live program change device. Useful for sequencing different presets across the arrangement.

**Multi-timbral synths** — for synths that respond to multiple MIDI channels simultaneously (Korg Wavestate, Yamaha Montage), create one External Instrument per channel, all routed to the same MIDI port but different channels, all reading audio from the synth's stereo or multi-out.

**Common problems:**

- **Doubled audio** — if you're monitoring the hardware both through Live and through the audio interface's hardware monitoring (zero-latency), you hear it twice with a delay. Disable hardware monitoring at the interface, or mute one path.
- **Misaligned timing** — Hardware Latency parameter not tuned. Record a hardware click against a Live click, measure the offset in samples, set Hardware Latency accordingly. Typical values: 5-15 ms.
- **MIDI not reaching the synth** — Preferences → MIDI doesn't have "Track" enabled for the output port; the External Instrument MIDI To is set to the wrong port; the synth is on a different MIDI channel than the device.
- **Audio not coming back** — Preferences → Audio has the wrong input device selected; the input meter on the External Instrument shows no signal; check cables and gain staging on the interface preamp.

**Session handoff with hardware** — see `session-handoff-conventions`. If you're sending the session to someone without your hardware, **print the audio first**: record the External Instrument output to an audio track and freeze/flatten it. The recipient hears your hardware part as audio even without the synth. Document which synth and patch you used so the part can be re-recorded if needed.

**Hardware effects (compressors, reverbs, distortion pedals)** — different device: use **External Audio Effect** instead. Same routing concept but for processing rather than instrument playback.

## Aura tools
Aura's `addHardwareSynth(name='moog-sub-37', midiPort='USB Moog', audioInput='1-2')` loads External Instrument with the correct routing and a documented preset. `printHardware(trackIndex)` runs an offline real-time recording pass to capture the hardware's audio to an aligned audio track, then offers to freeze the External Instrument track. The agent should warn that hardware sessions are not portable — print before handing off.

## When to use
Use External Instrument any time you're playing a hardware synth from Live's sequencer. It's the canonical integration; using two separate tracks (one MIDI, one audio) is workable but loses the device-style mixer integration.

## When NOT to use
Don't use External Instrument when you only want to record audio from hardware that's being played by hand (not sequenced from Live) — a plain audio track is simpler. Also avoid External Instrument for hardware-monitoring chains where round-trip latency matters more than sequencing convenience.
