---
id: program-a-fm-bell
title: Program an FM bell from scratch
tags: [sound-design, keys, fm, bell, walkthrough, operator]
synonyms: [fm-bell, bell, mallet, dx-bell, glass-bell, tine, music-box]
intent: shape-sound-design
related: [operator, design-fm-bell, fm-synthesis-primer, envelope-fundamentals]
spv: [bell@keys]
---

## Target sound (what we're after)
A struck, metallic tonal sound: percussive attack, fast harmonic decay (the upper partials fade quickly), slower fundamental decay. Inharmonic partials give it the unmistakable "bell" character — the partials are not whole-number multiples of the fundamental, which is what your ear identifies as bell-like rather than pitched-instrument-like. Think DX-7 bell tones, music boxes, glockenspiel, kalimba.

## Reference tracks
- A-ha - Take On Me (bell layer)
- 80s ballads: Whitney Houston, Mr. Mister — DX-7 bells everywhere
- Modern lo-fi hip-hop: idealism, Joey Pecoraro — bell intros
- Boards of Canada — mallet/bell textures
- Christmas pop — sleigh-bell and tubular-bell layers

## Step-by-step in Live 12
1. `createMidiTrack('FM Bell')`
2. `loadDevice` → **Operator**
3. Algorithm: **Algo 11** (parallel — but for richer FM bell use **Algo 4**: B and D both modulate A). We'll use Algo 4.
4. Operator A (carrier):
   - Waveform: Sine
   - Coarse: 1, Fine: 0
   - Level: 0 dB
   - Envelope: Attack 0 ms, Decay 2.5 s, Sustain 0, Release 1.5 s (long tail on fundamental)
5. Operator B (modulator into A):
   - Waveform: Sine
   - Coarse: **3.5** (inharmonic ratio — key to bell character)
   - Fine: 0
   - Level: -10 dB
   - Envelope: Attack 0 ms, Decay 400 ms, Sustain 0, Release 400 ms (fast modulator decay = harmonics drop off, fundamental remains)
6. Operator D (second modulator into A):
   - Waveform: Sine
   - Coarse: **11** (high inharmonic for glassy sparkle)
   - Level: -18 dB
   - Envelope: Attack 0 ms, Decay 200 ms, Sustain 0, Release 200 ms
7. Operator C: off (level -inf).
8. Filter: off, or LP24 wide open at 20 kHz.
9. Voices: 8, **Polyphonic**.
10. Pitch envelope: off.
11. Add **EQ Eight**: HP 12 dB at 100 Hz (bells below 100 Hz sound muddy), bell +3 dB at 4 kHz for shimmer.
12. Add **Hybrid Reverb**: Hall, decay 3.0 s, dry/wet 30%, predelay 30 ms.
13. Add **Ping Pong Delay**: 1/4 dotted, feedback 25%, dry/wet 18%.
14. `applySpv` → `bell@keys`.

## Why this works (the synthesis principle)
The inharmonic modulator ratio (3.5) is what makes this sound like a bell rather than a brass or string. Integer modulator ratios (1, 2, 3) produce harmonic sidebands that fuse into a "tonal" timbre — useful for piano, brass, organ. Non-integer ratios produce inharmonic sidebands that don't fuse — the ear hears them as bell-like, metallic, or struck. The fast modulator envelope is essential: in a real bell, the upper partials physically decay faster than the fundamental (more bending stress at high frequencies). The slow carrier envelope keeps the fundamental ringing while the harmonics fade — the bell's signature decay curve. See [[fm-synthesis-primer]] for FM theory and [[envelope-fundamentals]] for why this dual-decay pattern matters.

## Variations
- **Music box**: shorten A decay to 1 s, raise B ratio to 4 or 5, drop Reverb to Small Room.
- **Kalimba / thumb piano**: B ratio 2, B level -14 dB, A decay 800 ms, low-pass to 6 kHz.
- **Glass bell / wine glass**: B ratio 14, very low B level, very long A decay (5 s), heavy reverb.
- **Rhodes-bell hybrid (DX-7 EP)**: B ratio 1 (harmonic — makes it Rhodes-like) + D ratio 14 for bell sparkle on top.
- **Lo-fi bell**: after Reverb add a Saturator (Soft Sine, Drive 6 dB) and Vinyl Distortion or Redux for grit.

## Related concepts
[[fm-synthesis-primer]], [[envelope-fundamentals]], [[operator]], [[design-fm-bell]]
