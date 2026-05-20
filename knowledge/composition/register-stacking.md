---
id: register-stacking
title: Register stacking — sub, low, mid, high, air
tags: [composition, voicing, mix, frequency, low-end]
synonyms: [frequency-zoning, register-allocation, vertical-stacking, spectral-budget]
intent: shape-composition
related: [voice-leading-on-stabs, rhythmic-complementarity, mix-as-composition, low-end-budget]
spv: []
source_channel: "Charles Cleyn (via IsaacSimpsonYT)"
source_video_url: "https://www.youtube.com/watch?v=tx-kZKmiy8Y"
source_video_title: "How to make Liquid DnB! - Episode 3 - Pads, Pianos & Vocals"
---

# Register stacking

## What this principle teaches

A finished mix occupies five vertical zones, each owned by at most one
melodic element at a time:

- **Sub** (20-60 Hz) — sub bass only. Mono.
- **Low** (60-250 Hz) — kick body, bass mids, low piano root notes.
- **Mid** (250-1 kHz) — chord stabs, vocal body, pad bodies.
- **High mid** (1-6 kHz) — lead synths, vocal presence, snare snap.
- **Air** (6 kHz +) — hats, shakers, vocal sibilants, percussion top.

Two melodic elements in the same zone fight unless one of them gives way
(either ducks rhythmically, drops in level, or moves register). The
arrangement decision is *which* zone each element claims, made before EQ
ever happens.

## When to use

- Before mixing. This is a composition decision, not a mix decision.
- When the mix sounds "full" but no element is identifiable.
- Bass-heavy genres (DnB, trap, dubstep) where the low and sub zones must
  be allocated explicitly.

## How to implement in Live 12

1. List every melodic / harmonic track. Assign each to a zone.
2. Open Spectrum on the master. Mute everything; solo each track in turn
   and confirm its energy peak lands in its assigned zone.
3. For tracks that drift across zones, insert an EQ Eight: high-pass below
   the zone floor, low-pass above the zone ceiling. The track is now
   *contained* in its lane.
4. If two tracks must share a zone, schedule them complementarily — one
   plays bars 1-4, the other bars 5-8.
5. Pads typically span mid + high-mid; that's allowed because they sit
   under the leads. Keep pads at -12 dB relative to the lead.

## Common pitfalls

- Treating the sub as a stereo zone. Sub stereo content cancels on club
  rigs; mono it.
- Letting the lead synth's body extend below 200 Hz. It will mask the
  bass even when the bass is "louder." Always HPF leads at 200-300 Hz.
- Filling air with too many parts. Hats + shaker + ride + sparkle synth =
  one masked element. Pick one.

## Source

Charles Cleyn / Isaac Simpson describes the layering of pad chords,
pianos, and topline vocals in liquid DnB and notes how each layer is
filtered to leave the bass region clean. The principle is genre-agnostic.
