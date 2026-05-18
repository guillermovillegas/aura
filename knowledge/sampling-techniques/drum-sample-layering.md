---
id: drum-sample-layering
title: Drum sample layering
tags: [sampling-technique, drums, layering, kick, snare]
synonyms: [layered kick, stacked kick, kick stack, snare stack, drum layering, sub layer, transient layer, body layer, custom kick]
intent: sampling-technique
related: [chop-and-flip, transient-shaping, layering-stacking]
spv: []
---

## What producers mean
"Layering drums" means stacking two or three one-shots to build a single drum hit that no single sample could deliver. The canonical kick stack is **sub layer (low thump) + transient layer (click/attack) + body layer (tonal weight)**. Snares get the same treatment: **body + crack + tail/reverb wash**. Each layer is solo'd at a specific frequency range so the combined sound is fuller and more controllable than picking one sample and EQ-ing it.

## How to do it in Live 12 stock
- Build the stack inside an **Instrument Rack** or **Drum Rack** so all three layers trigger from one MIDI note:
  1. **createMidiTrack**, **loadDevice** Drum Rack, drop layer 1 (the sub) onto pad C1.
  2. Right-click pad → **Group to Drum Rack** or use **Instrument Rack** as a sub-rack on the pad. Add the other two samples as additional chains all set to note C1 so one MIDI note fires all three.
- Carve frequency homes via stock **EQ Eight** on each chain (use **setDeviceParam** on the EQ for each chain):
  - **Sub layer**: HPF off, LPF around 120 Hz at 24 dB/oct. Pick a sine-ish kick or 808 for this layer. This is the thump on the chest and the fundamental on a sub system.
  - **Transient layer**: HPF at 1.5 kHz at 24 dB/oct, LPF off. Pick a sample with a sharp click — even a snappy hi-hat tail can work. This is the speaker-pop attack.
  - **Body layer**: bell cut everything below 80 Hz, bell cut everything above 4 kHz, leave 150–800 Hz as the main band. Picks a punchy sample with tonal weight. This is what makes the kick feel "real" on phones and laptops.
- Phase-align: solo sub + body, zoom into the waveform on a freshly resampled hit. If the transients aren't aligned the layers null. Nudge the body's clip start by 1–3 ms or invert polarity (**Utility → Phase Invert**) on whichever layer cancels less.
- Glue with **Glue Compressor** on the rack output — ratio 4:1, attack 10 ms, release 100 ms, 2–3 dB GR. This treats the three layers as one drum.
- **Resample** the stack to a single audio file once you like it (right-click → Freeze → Flatten, or print to a new audio track). The flattened one-shot reloads into Simpler for low-CPU playback and consistent pitch.

## When to use
Any time a single kick or snare sample feels thin, flabby, or lifeless. Especially crucial in trap (808 sub + acoustic kick transient), house (sub + clicky kick body), and any genre where the kick is the centerpiece.

## When NOT to use
Skip on drums that are meant to sit back in the mix (jazz brushes, lo-fi swing kits, room-mic kits). A single character-rich sample beats a layered Frankenstein when the drums are a texture, not a feature.
