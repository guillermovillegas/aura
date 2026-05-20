---
id: reverb-routing
title: Reverb routing — sends, inserts, pre-delay math
tags: [engineering, reverb, routing, sends, predelay]
synonyms: [reverb-send, reverb-insert, predelay-math, reverb-routing, return-track]
intent: shape-engineering
related: [reverb-design, spacious-reverb, print-reverb-tail, delay-grids]
spv: []
---

## Send vs insert
Insert reverb modifies a single channel's signal. Send (return-track) reverb is shared by multiple channels and lets them sit in the same acoustic space. Default to sends for room and hall reverbs (lower CPU, cohesive space); insert when the reverb is the sound (shimmer-stacking on a pad, gated reverb on a snare).

## Pre-delay math
Pre-delay is the gap between the dry signal and the first reverb reflection. It separates the source from the reverb so the source remains articulate while the tail provides depth.

- Vocals: 20-60 ms. Long enough to let consonants land before the wash.
- Drums: 5-20 ms. Short, intimate.
- Pads: 0-10 ms. The pad and reverb blur into one texture.
- Tempo-synced pre-delay: 60000 / BPM / 16 = 1/64 note in ms. At 128 BPM, 1/16 = 117 ms (a long, "delayed reverb" feel); 1/32 = 58 ms (vocal sweet spot).

## Pre-delay vs decay relationship
Long pre-delay + short decay = articulate, defined space.
Short pre-delay + long decay = wash, blurred.
A useful rule: pre-delay in ms = decay in seconds * 20. A 2-second hall reverb deserves around 40 ms of pre-delay; a 4-second cathedral wants 80 ms.

## Ducking the reverb
A reverb that ducks during the dry signal stays out of the way of articulation. Two stock ways in Live:
- Sidechain a Compressor on the return-track reverb output, keyed off the source's pre-fader send. Ratio 3:1, attack 5 ms, release 200 ms.
- Use a Compressor on the return track with the source as sidechain input, threshold set so reverb attenuates by 4-6 dB during dry hits.

## Common return-track structure
- Return A: short room (Decay 0.8 s, Pre-delay 10 ms) for snare and percussion.
- Return B: plate (Decay 1.5 s, Pre-delay 40 ms) for vocals.
- Return C: hall (Decay 2.5 s, Pre-delay 60 ms) for pads and atmospheric elements.
- Return D: long reverse / shimmer for one-shot effects.

EQ on each return: high-pass 200 Hz minimum (kills muddy low-end build), low-pass 8 kHz on the room and plate returns (keeps sibilance out of the tail).

## Pre-fader vs post-fader sends
Post-fader (default): when the dry signal fader drops, the reverb send drops too. The space "shrinks" with the source.
Pre-fader: the send stays at its level regardless of the dry fader. Useful when fading out a vocal but leaving the reverb tail audible.

## Common mistakes
- One huge reverb on the master: smears everything, kills definition.
- No high-pass on the return: low frequencies pile up in the tail, mud.
- No pre-delay: vocal and reverb start together, vocal sounds distant and unclear.
