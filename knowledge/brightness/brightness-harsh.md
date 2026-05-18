---
id: brightness-harsh
title: Taming Harshness (Brightness Down)
tags: [brightness, eq, mixing, de-essing]
synonyms: [harsh, harshness, ear-piercing, too bright, brittle, fatiguing, ouch, painful, screechy, edgy, sibilant, ess problems, ssh problems, ice picky, abrasive]
intent: shape-brightness
related: [brightness-air, presence-clarity]
spv: [harsh@brightness, sibilant@brightness, ear-piercing@brightness]
---

## What producers mean
"Harsh", "ear-piercing", "too bright", "brittle" describe a painful resonance usually somewhere between 2 kHz and 8 kHz. Vocals often have a 3-5 kHz harshness or a 6-9 kHz sibilance ("ess" and "sh" sounds too loud). Cymbals and distorted guitars commonly have a 4-6 kHz problem area. The fix is to cut the offending band — but only when it's actually peaking, so dynamic EQ or de-essing beats static EQ.

## How to achieve it in Live 12 stock devices
- For sibilance on vocals: insert a Compressor in Sidechain mode, sidechain set to the vocal itself with an EQ Eight in the sidechain path boosting 5-8 kHz (band-pass). Ratio 4:1, attack ~1 ms, release ~50 ms, threshold tuned so the GR meter pulls 2-5 dB on the loudest esses only. This is Live's standard de-esser pattern.
- Alternative de-esser: use Live's Multiband Dynamics — solo the high band, set crossover so only the sibilant range is in the high band (~5-8 kHz), set the high band to compress with low threshold.
- For broadband harshness: EQ Eight, narrow bell (Q 4-6), sweep with a -10 dB cut to find the offending frequency, then settle in at -2 to -4 dB cut.
- For dynamic harshness (only sometimes painful): EQ Eight does not do dynamic EQ in stock Live, so use Multiband Dynamics: compress just the offending band downward when it exceeds threshold. Crossover frequencies around 2.5 kHz and 7 kHz isolate the typical harsh region.
- For broadly bright/abrasive sources: a low-pass filter at 12-15 kHz with EQ Eight, or a high-shelf cut at 8 kHz -2 dB.

## When to use
Use when listeners (or the producer) report fatigue, ear pain, or describe the sound as "ice picky" or "abrasive". Almost always applies on poppy vocal recordings, cheap cymbal samples, and over-distorted guitars.

## When NOT to use
Do not blanket-cut the high end if the issue is narrow and dynamic — you'll dull the source. Always check if the harshness is constant (static EQ cut) or peak-only (dynamic / de-esser).
