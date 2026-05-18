---
id: clean-modern
title: Clean / Modern / Polished Character
tags: [character, clean, transparent, modern]
synonyms: [clean, modern, polished, pristine, hi-fi, transparent, tight, surgical, radio-ready, glossy, pro]
intent: shape-character
related: [bright-air, warm-vintage]
spv: [clean@mix, modern@drums, polished@vocal, tight@bass, pristine@master]
---

## What producers mean
The user wants transparency, tightness, and modern pop/EDM/hip-hop production gloss — punchy transients, controlled low end, present-but-not-harsh top, no audible distortion or character coloring. This is the OPPOSITE of `warm-vintage` and `lo-fi-character` — fewer harmonics, surgical EQ, dynamics control. The processing should be inaudible as processing.

## How to achieve it in Live 12 stock devices
- EQ Eight: surgical narrow-Q cuts (Q 3–8) at problem frequencies rather than broad shelves; high-pass everything that doesn't need sub (vocals at 100 Hz, hats at 300 Hz).
- Glue Compressor: low ratio (2:1), fast-medium attack (10 ms), Auto release, 1–2 dB GR — control without color. Avoid the soft-clip switch.
- Multiband Dynamics: tight control on the low band (compress >100 ms peaks) and high band (de-ess / de-harsh), mids untouched. Build OTT-style only mildly here — upward expansion 1–2 dB max for "modern sheen" without obvious pumping.
- Compressor (the stock one, not Glue): peak detection, knee 6 dB, ratio 3:1 — transparent leveling.
- EQ Eight again post-dynamics: gentle high-shelf +1–2 dB at 12 kHz for modern sheen; low-shelf or bell at 50–80 Hz to seat sub.
- Avoid: Saturator, Cabinet, Vinyl Distortion, Erosion, Pedal — anything that adds harmonics works against this aesthetic.

## When to use
Pop vocals, modern trap/EDM drums, commercial mix targets, anytime the reference is contemporary radio production (Billie Eilish, Dua Lipa, mainstream hip-hop).

## When NOT to use
If the user references analog, tape, vintage, or any specific era pre-2010 — they want `warm-vintage`. If they say "boring" or "flat" after you've applied this, they probably actually wanted some character (try `warm-vintage` or `bright-air`).
