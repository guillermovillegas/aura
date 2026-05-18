---
id: q-bandwidth
title: Q / bandwidth
tags: [term, eq, vocabulary]
synonyms: [q, bandwidth, narrow, wide, surgical, broad, tight-eq, musical-eq, resonance, sharp, gentle]
intent: explain-term
related: [eq-tools-and-shapes]
spv: []
---

## What producers mean
Q controls how wide or narrow an EQ band is. Higher Q = a thin slice of the spectrum gets affected; lower Q = a fat, gentle curve. When someone says "lower the Q" they want it wider and more musical; "raise the Q" or "tighter" means surgically pinpointing a frequency.

## Practical ranges
- Surgical notch (kill a resonance/buzz): Q 8-18, ≤ 0.2 octave
- Pinpoint cut/boost (de-mud, de-harsh): Q 3-6, ~0.5 octave
- Tonal shaping (general boost/cut): Q 0.7-1.5, ~1 octave
- Broad tilt (overall warmer/brighter): Q 0.3-0.6, 2+ octaves

## How it shows up in Live 12 stock devices
- EQ Eight: Q knob per band, range 0.10 to 18.0 in bell mode; shelves and high/low cut have fixed slope behavior
- Channel EQ: 3-band with fixed-width low/mid/high bells, no Q exposed
- Auto Filter: Resonance acts as Q for the filter cutoff
- EQ Three: fixed crossover bands, no Q

## Common usage patterns
- Notch a ringing resonance: sweep with narrow Q + big boost to find it, then deep cut at Q 10+
- De-mud at 200-400 Hz: Q ~1, -2 to -4 dB cut
- Add air at 12-16 kHz: low Q (0.5-0.7) shelf or wide bell boost
- Carve space for vocal: Q ~1.5, -3 dB cut on bus around 2-3 kHz

## When the user says…
- "narrower" / "tighter" / "more surgical" / "sharper" → higher Q (4+)
- "wider" / "broader" / "more musical" / "gentle" → lower Q (0.5-1)
- "notch out" / "kill the ring" / "buzz" → very narrow Q (8+), deep cut
- "give it a bump" / "lift" / "scoop" → medium Q (~1), bell shape
- "tilt brighter / darker" → very wide Q (0.3-0.5) shelf or bell
