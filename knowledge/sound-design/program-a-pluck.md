---
id: program-a-pluck
title: Program a pluck from scratch
tags: [sound-design, pluck, walkthrough, tension, operator]
synonyms: [pluck, plucky, plucked, koto, harp-pluck, karplus-strong, string-pluck]
intent: shape-sound-design
related: [tension, design-pluck, physical-modeling-primer, envelope-fundamentals]
spv: []
---

## Target sound (what we're after)
A short, percussive tonal sound with a sharp attack and a fast-decaying body — the synth-equivalent of plucking a string. Plucks fill the rhythmic-melodic slot in many genres: tropical house arpeggios, future-bass chord stabs, deep-house arpeggios, and lo-fi chord stabs. The defining features: instant attack, audible "ping" at the start, body that decays in 200-800 ms, no sustain.

## Reference tracks
- Tropical house: Kygo, Matoma — arpeggiated melodic plucks throughout
- Future bass: Marshmello, Illenium — chord stabs
- Deep house: classic Larry Heard, Maya Jane Coles — Rhodes-pluck arpeggios
- Pop: Calvin Harris signature pluck sounds

## Step-by-step in Live 12
Two paths — pick based on character. Path A: Tension for realistic plucked-string. Path B: Operator for synthetic FM pluck.

### Path A: Tension (physical-modeled string pluck)
1. `createMidiTrack('Tension Pluck')`
2. `loadDevice` → **Tension**
3. Exciter:
   - Type: **Plectrum**
   - Stiffness: 0.4
   - Velocity: 0.6
   - Position: 0.2 (closer to bridge — brighter, ping-ier)
4. String:
   - Decay: 0.5 (controls how long the body rings — about 600 ms at this setting)
   - Damping: 0.3
   - Material: Steel
5. Body: Piano (small), amount 0.4 for some resonance.
6. Filter: LP at 8 kHz, slight resonance.
7. Voices: 8, polyphonic.
8. Add **EQ Eight**: HP 12 dB at 100 Hz, slight bell +2 dB at 3 kHz.
9. Add **Hybrid Reverb**: Plate, decay 1.5 s, dry/wet 22%.
10. Add **Ping Pong Delay**: 1/4 dotted, feedback 25%, dry/wet 20%.

### Path B: Operator (synthetic FM pluck)
1. `createMidiTrack('FM Pluck')`
2. `loadDevice` → **Operator**
3. Algorithm: Algo 1 (D → C → B → A serial).
4. Operator A (carrier): Sine, ratio 1, level 0 dB. Envelope: Attack 0 ms, Decay 400 ms, Sustain 0%, Release 200 ms.
5. Operator B (modulator): Sine, ratio 2, level -8 dB. Envelope: Attack 0 ms, Decay 80 ms (very fast — gives the pluck transient), Sustain 0%, Release 80 ms.
6. Operators C, D: off.
7. Filter LP24 cutoff 6 kHz, resonance 10%.
8. Pitch envelope: optional small +2 semi at start, decay 30 ms → 0 for a subtle pitch pluck.
9. Voices: 8.
10. Same post-effects as Path A.

## Why this works (the synthesis principle)
A pluck is defined by its envelope shape — instant attack, fast decay, no sustain — and by an audible high-frequency transient at the moment of attack. In Tension, the Plectrum exciter physically models a guitar pick striking a string, producing the right transient automatically (this is what physical modeling buys you). In Operator, we fake it: the modulator's fast decay (80 ms) means harmonics are bright for only the first 80 ms, then the sound becomes a decaying sine — exactly the spectral evolution of a real plucked string. The slight pitch envelope (Path B) simulates the small initial pitch drop a stretched string has under tension when plucked. See [[physical-modeling-primer]] for the Tension approach and [[fm-synthesis-primer]] for the Operator approach.

## Variations
- **Soft pluck (lo-fi)**: Tension with felt exciter or Operator with B ratio 1 (harmonic — softer). Heavier reverb, low-pass filter.
- **Bright digital pluck (future bass)**: Operator B ratio 3 or 7 (inharmonic — adds bell sparkle to the pluck).
- **Koto / Asian string pluck**: Tension with Steel material, position 0.15, body Koto if available, longer decay 1 s.
- **Synth pluck stab (chord)**: shorten release to 80 ms so chord notes don't blur.
- **Arpeggiated pluck**: add an Arpeggiator MIDI effect before the synth, rate 1/16, mode Up or UpDown.

## Related concepts
[[physical-modeling-primer]], [[fm-synthesis-primer]], [[envelope-fundamentals]], [[tension]], [[operator]], [[design-pluck]]
