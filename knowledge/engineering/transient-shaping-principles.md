---
id: transient-shaping-principles
title: Transient shaping principles — when to enhance vs attenuate
tags: [engineering, transients, drums, dynamics]
synonyms: [transient-design, attack-shaping, sustain-shaping, transient-control]
intent: shape-engineering
related: [transient-shaping, compression-strategies, punchy-transients, no-punch]
spv: []
---

## What a transient is
The transient is the first 5-30 ms of a note: the stick on the snare, the click of the kick beater, the pluck of the string. It carries most of the perceived punch and articulation, even though it represents very little total energy. Shaping the transient changes how a sound is read by the ear without changing its tonal balance.

## Attenuate the transient when
- The kick is clicky enough to dominate the mix bus limiter and steal headroom from everything else.
- A drum loop has too much "snap" and feels brittle on small speakers.
- A guitar pick attack distracts from the sustained note; soften the pick and the part sits.
- A snare has a tight transient already and you want the body, not the crack.

## Enhance the transient when
- The drums feel buried after compression: a fast comp ate the attack, so add it back with transient shaper.
- A sampled kick from a loop has lost its punch through layered processing.
- A pad or pluck needs definition to cut through dense mids without raising overall level.
- You compressed for sustain and need to restore initial impact.

## The math: attack window
A transient shaper detects the rising edge of the envelope and applies gain to the first N milliseconds. Live's Drum Buss "Transients" knob spans roughly 1-30 ms attack window. Schaack Audio's Transient Shaper and SPL's emulations let you choose attack and sustain attenuation independently. Default attack window for drums: 5-15 ms. For tonal instruments: 15-30 ms.

## Combining with compression
Order matters. Transient shaper before comp = you shape, then comp glues. Transient shaper after comp = you restore what the comp took. Neither is wrong, but they sound different:
- Pre-comp: more controlled, less peak variation.
- Post-comp: punchier, more dynamic spread.

## Limits
Transient shapers cannot create transients that are not there. A pad with no attack will not become a pluck. They also introduce phase smear at extreme settings — listen for a slight "phasey" quality on drum buses when sustain is pushed beyond +6 dB.

## In Live 12 stock
- Drum Buss: Transients knob (range -1 to +1, mapped to attack window).
- Compressor: negative attack-time emulation via low ratio (1.5:1), 80 ms attack, 50 ms release — lets the transient through and ducks the body.
