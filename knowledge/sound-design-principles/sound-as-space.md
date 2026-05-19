---
id: sound-as-space
title: Sound as space
tags: [sound-design, principle, space, reverb, depth, imaging]
synonyms: [sound as space, depth, reverb depth, near far, in the room, sound space, 3D imaging, binaural]
intent: shape-sound-design-principle
related: [orchestral-mixing, motion-design-tools, frequency-real-estate]
spv: []
---

## What it means
Sound is heard in space. Every sound the listener perceives is located at some distance, in some room, at some angle. Producers who think only in terms of frequency and amplitude leave the space dimension unmanaged — and the mix sounds flat, like a wall of stereo information rather than a three-dimensional scene.

## Three space dimensions
- **Left-right (panning)** — where in the stereo field; angle from the listener
- **Front-back (depth)** — how far from the listener
- **Width** — how broadly the sound is distributed across the stereo field

## What creates depth (front-back)

### Reverb level
More reverb = further away. Less reverb = closer. This is the strongest single depth cue. Mix elements at -10 to -16 dB of dry signal with reverb sends from 5% (close, intimate) to 40% (distant, in-the-room).

### Pre-delay
The gap between the dry sound and the first reverb reflection. Short pre-delay (5-20 ms) puts the sound IN the room with the listener. Long pre-delay (60-150 ms) puts the listener IN A ROOM with the sound somewhere far in front of them. The longer the pre-delay, the further away the source is perceived.

### High-frequency roll-off
Distant sounds in real rooms lose their high frequencies more than close sounds (air absorbs high frequencies). A subtle low-pass shelf -2 dB at 8-12 kHz pushes a sound back; a presence boost +2 dB at 4-6 kHz brings it forward.

### Direct-to-reverberant ratio
The relative level of dry signal vs reverb. High ratio (mostly dry) = close. Low ratio (mostly wet) = far.

### Amplitude
Quieter sounds are usually perceived as further away — but this is also a level decision affecting balance, so use depth cues that are independent of level (reverb, EQ) for true depth control.

## What creates left-right position

### Pan
The most direct control. Hard left, hard right, or anywhere in between.

### Inter-aural time difference (ITD) and level difference (ILD)
A real sound off to the left reaches the left ear slightly before the right and slightly louder. Pan controls only the level part; for more realistic positioning, a slight delay (Utility Delay) of 0.3-0.8 ms on the contralateral channel adds positional realism. This is the basis of "haas effect" stereo widening.

### Binaural / HRTF
A more elaborate approach using Head-Related Transfer Functions to place sounds in 3D space including up-down. Live doesn't have native HRTF support, but third-party tools and Atmos Renderer offer this.

## What creates width

### Stereo source content
A true stereo source has different left and right signals; the more they differ, the wider the perceived image.

### Mid-side processing
Boost the SIDE component to widen; cut the SIDE or boost the MID to narrow. Live's Utility has a Width parameter; EQ Eight can be set to Mid-Side mode for per-band width control.

### Doubling / stacking
Two slightly different versions of the same sound panned hard left and hard right create width. Detuning, slight timing offset, or modulation differences keep the two from phase-cancelling.

### Reverb stereo image
A wide-stereo reverb adds width to anything sent to it. Hybrid Reverb has stereo width controls; use them to make different return reverbs feel narrower (close, focused) or wider (large, ambient).

## How to evoke in Live 12 stock devices
- **Hybrid Reverb** with chamber mode (1.2-1.8 s decay, 15% wet, 20 ms pre-delay) for close, intimate space
- **Hybrid Reverb** with hall mode (2.8-4 s decay, 25-35% wet, 80-150 ms pre-delay) for distant, large space
- **Delay** ping-pong 1/4 dotted with 35% feedback and high cut to add width to mono sources
- **Utility Width** to narrow (0%) the lows and widen (140%) the highs (the bass-mono / wide-tops mixing approach)
- **EQ Eight** in M/S mode: cut MID at 1-3 kHz +/- side adjustments for wider perceived center

## Cinematic depth strategy
For atmospheric or cinematic work, design three depth planes from the start:
- **Foreground** (-2 to -8 dB dry-to-wet, very short pre-delay) — the lead, the hook, the close intimate elements
- **Mid-ground** (-12 to -16 dB, 40-60 ms pre-delay) — accompaniment, sustained instruments
- **Background** (-20 to -28 dB, 100+ ms pre-delay, top-rolled-off) — atmosphere, distant elements, room

Each plane has its own reverb send level; mix elements according to which plane they belong to.

## Common pitfalls
- **All elements in the same plane** — flat-sounding mix; nothing feels close or far
- **Too much reverb on lead** — pushes the lead back; reserve longer reverbs for accompaniment
- **No high-frequency darkening on "far" elements** — they remain too crisp and don't feel distant despite the reverb

## When to invoke
User asks "depth", "far away", "in the room", "close", "distant", "space", "stereo image", "wide", "narrow", "3D".
