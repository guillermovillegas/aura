---
id: compression-strategies
title: Compression strategies — peak, RMS, parallel, bus, dynamic
tags: [engineering, compression, dynamics, parallel-comp]
synonyms: [comp-strategy, parallel-comp, bus-comp, peak-vs-rms, glue-comp]
intent: shape-engineering
related: [parallel-compression, sidechain-math, transient-shaping-principles, mastering-chain-anatomy]
spv: []
---

## Peak vs RMS detection
A compressor decides "how loud is the signal right now?" by either looking at the instantaneous peak or averaging over a window (RMS). Peak detection clamps transients and is responsive — good for taming snare hits or vocal pops. RMS detection averages the body, so it ignores fast transients and acts on sustained level — good for leveling vocals or gluing a bus. Live's Compressor: switch detection between Peak and RMS in the device's settings.

## Bus compression vs channel compression
Channel comp shapes one source. Bus comp shapes the relationships between sources by squeezing them together. The Glue Compressor at 2:1 with slow attack (10-30 ms), auto-release, 1-2 dB GR is the SSL-style bus glue: each transient pokes through, the steady-state level locks together, the drum bus feels "as one."

## Parallel compression (New York trick)
Send the source to a parallel chain with a heavily compressed copy (8:1 ratio, fast attack, 10 dB GR), then blend the squashed copy under the dry. You get the body and sustain of the squashed signal without losing the dry transient. Standard on drum buses (50:50 blend), vocals (20% wet), and full mixes (subtle).

## De-essing as downward expansion of a band
Sibilance lives at 4-8 kHz. A de-esser is a band-limited compressor: detect the 4-8 kHz band, attenuate when it exceeds threshold. The same effect with Multiband Dynamics: solo the high band, set threshold so only "s" sounds cross, ratio 4:1, fast attack. Live's Multiband Dynamics with the high band in "down" mode is the cleanest stock de-esser.

## Ratio choices by role
- 1.5-2:1: glue, leveling. Inaudible most of the time.
- 3-4:1: clear shaping. The comp "does something" but is not aggressive.
- 6-8:1: limiting flavor. Use for taming peaks on individual tracks.
- 10:1 and above: limiting. Reserve for the master limiter or peak control on transient sources.

## Attack and release as character
Slow attack + fast release = transient-preserving, body-controlling. Use for drum buses and master glue.
Fast attack + slow release = transient-flattening, level-locking. Use for vocals and bass.
Auto-release is program-dependent and good for most material; switch to manual when you need to tempo-sync the recovery (see sidechain-math.md).

## Common errors
- More than 6 dB GR on the master bus comp: you are mixing, not gluing.
- Slow attack on a vocal: every plosive escapes; you do not control level.
- Aggressive ratio with slow attack: distortion on transients with no leveling benefit.
