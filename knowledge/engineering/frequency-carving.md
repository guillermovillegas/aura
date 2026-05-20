---
id: frequency-carving
title: Frequency carving — subtractive space for each role
tags: [engineering, eq, mixing, frequency, subtractive]
synonyms: [eq-carving, subtractive-eq, make-space, frequency-slotting, complementary-eq]
intent: shape-engineering
related: [eq-curves-by-role, frequency-real-estate, mid-side-processing, muddy-mix]
spv: []
---

## The subtractive philosophy
A finished mix is a stack of instruments that each own a frequency band. If two instruments overlap in the same band, both are quieter than they should be because the listener cannot resolve which is which. Carving is the act of cutting frequencies from one to make room for another, instead of boosting both into a fight. Boosts add energy and use headroom; cuts add clarity and give it back.

## Standard carve points
- Kick vs sub bass: kick owns 50-80 Hz, sub owns 30-50 Hz. Cut the sub at the kick's fundamental, or cut the kick below the sub's fundamental.
- Bass vs guitar / synth lead: bass owns 80-200 Hz body; cut a 3-4 dB notch at 100-150 Hz on the lead.
- Vocal vs pad: pad sits 200-500 Hz, vocal lives 1-3 kHz; pull 3 dB at 1.5 kHz on the pad with a wide Q.
- Snare vs vocal: snare body at 200 Hz, vocal warmth at 250-300 Hz; if snare crowds the vocal, notch the snare at the vocal's body frequency.
- Hi-hats vs cymbals: shelve hi-hats below 8 kHz; let cymbals own the air above.

## Diagnose with the band-solo trick
EQ Eight's "Audition" button solos the band under the cursor. Sweep a narrow boost across the suspect track until the offending resonance jumps out, then turn that boost into a cut at the same frequency and Q. The mud you heard on the master is almost always one or two narrow buildups, not a broad low-mid problem.

## Bands and roles cheat sheet
- 20-40 Hz: subsonic. Cut on everything except a dedicated sub.
- 40-80 Hz: sub fundamentals (kick, sub bass).
- 80-200 Hz: body of bass, low toms, kick punch shoulder.
- 200-500 Hz: warmth, often the muddy band. Most cuts live here.
- 500 Hz-1 kHz: midrange honk; cut narrowly on guitars and synth leads.
- 1-3 kHz: vocal presence, snare crack.
- 3-6 kHz: aggression, sibilance, attack of plucks.
- 6-12 kHz: hi-hat sparkle, vocal air shelf.
- 12-20 kHz: ultra-air, openness. Shelf-boost on the master only.

## Common pitfalls
- Cutting wide when the problem is narrow: a 3 dB cut at Q 0.7 dulls the instrument; the same dB at Q 6.0 fixes only the buildup.
- Carving in solo: sounds wrong in solo, right in the mix.
- Symmetrical carves: cutting 300 Hz on every track leaves a hole in the mix.
