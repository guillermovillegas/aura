---
id: sidechain-math
title: Sidechain math — release timing, depth, and key tracking
tags: [engineering, sidechain, compression, timing, math]
synonyms: [sidechain-timing, pump-math, release-vs-tempo, ducking-math]
intent: shape-engineering
related: [sidechain-compression, sidechain-pumping, compression-strategies, tempo-genre-targets]
spv: []
---

## Release time vs tempo
The pump shape is the comp's release envelope. To make it musical, set release so the gain reduction is fully recovered just before the next kick hits. Math: release in ms = (60000 / BPM) * fraction.

- 128 BPM, 1/4 note recovery = 60000 / 128 = 468 ms; aim release ~ 350-420 ms.
- 140 BPM, 1/8 note = 60000 / 140 / 2 = 214 ms; aim release ~ 150-200 ms.
- 174 BPM dnb, 1/16 = 60000 / 174 / 4 = 86 ms; aim release ~ 60-80 ms.

The comp's auto-release usually overshoots: it favors low-distortion recovery, not musical recovery. Set manual for pump.

## GR depth for "the pump"
- 1-2 dB GR: glue, no audible pump.
- 3-4 dB GR: subtle breath, the bass "moves" with the kick. Default house / techno.
- 6-9 dB GR: audible pump that is part of the groove. Big-room, festival, French house.
- 10+ dB GR: aggressive ducking; the bass disappears under the kick. Use intentionally.

## Attack: as fast as possible, almost always
Sidechain compression on bass against kick: 0.01-0.1 ms attack. You want the duck to coincide with the kick transient, not lag behind it. The Glue Compressor's fastest attack (0.01 ms) is the right choice for tight pumping; the regular Compressor goes lower.

## Key tracking
Not all comps key-track, but many sidechain decisions should. If you sidechain a wide pad off the kick, low-pass the sidechain input so only the kick's body triggers ducking — otherwise hi-hats trigger the comp and gate the pad rhythmically. In Live's Compressor: open the sidechain EQ, set a low-pass at 200 Hz.

## Multiband sidechain
Splitting the bass into low and high bands and only ducking the low band keeps the bass's midrange harmonics audible during the pump. Use Multiband Dynamics with the low band's ratio set to compress, the mid and high bands set to 1:1; route the kick to sidechain.

## Common errors
- Auto-release on slow tempos: comp does not recover before the next kick, signal stays squashed.
- Long attack on bass sidechain: pump trails the kick, sounds sluggish.
- Sidechaining everything: leaves no static reference; the listener loses the downbeat.
