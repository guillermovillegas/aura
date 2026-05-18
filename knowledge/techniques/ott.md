---
id: ott
title: OTT-style multiband (upward + downward)
tags: [technique, dynamics, multiband, saturation]
synonyms: [OTT, over-the-top, multiband upward compression, Xfer OTT, bass smash, dubstep multiband, in-your-face multiband]
intent: apply-technique
related: [multiband-compression, ott-multiband, parallel-compression, dynamic-eq]
spv: [aggressive@bass, in-your-face@mix, modern@bass]
---

## What producers mean
"OTT" is shorthand for the Xfer OTT preset — a multiband processor that simultaneously **compresses loud parts down** and **expands quiet parts up** in three frequency bands. The result is the hyper-flat, hyper-detailed, hyper-loud sound that defines modern dubstep, future bass, riddim, and a lot of pop-trap synth design. Bass tails sustain forever, hi-mids sparkle, top end pops.

## How it works
Each frequency band runs both a downward compressor and an upward compressor. Downward squashes peaks; upward lifts the noise floor of that band. Combined, the dynamic range collapses to a thin, dense slab. Add makeup gain per band and you get the characteristic "everything loud at once" sound. Live 12 ships **Multiband Dynamics**, which has exactly these controls.

## How to do it in Live 12 Suite
1. Insert **Multiband Dynamics** on the target track (synth, bass, bus).
2. Set crossovers to roughly **120 Hz** (low/mid) and **2.5-3 kHz** (mid/high) — these match OTT's split points.
3. For **each band** (Low, Mid, High):
   - Enable both **Above** (downward) and **Below** (upward) sections.
   - **Above** (downward comp): Threshold around -18 to -10 dB, Ratio 3:1 to 6:1.
   - **Below** (upward comp): Threshold around -30 to -20 dB, Ratio 0.5:1 to 0.3:1 (Below ratios are expanders/upward — values below 1).
   - Attack ~1-5 ms, Release ~50-100 ms.
4. Set **Output gain per band** to taste — typically slight cut on Low, boost on Mid and High to mimic OTT's tilt.
5. Add a global **Amount** scaling via the device's master output, or wrap the whole device in an **Audio Effect Rack** with a single Macro mapped to all six thresholds (so you have a one-knob "OTT amount" like the original).
6. Use **loadDevice** to drop Multiband Dynamics in, then **setDeviceParam** to set the crossover frequencies, per-band thresholds, ratios, and gains.

## When to use
Modern bass-music synths, future-bass leads, trap 808s that need more bite, EDM drops that need that flat-and-loud character.

## When NOT to use
Drums you want to keep dynamic; acoustic material; mastering (OTT-style on a master squashes life out of the mix). Use sparingly on already-bright sources — the high-band upward expansion exaggerates noise and harshness.

## Common mistakes
- Cranking all six thresholds to maximum — diminishing returns and obvious pumping artifacts.
- Skipping the **Below** sections — without upward expansion you just have a normal multiband comp, which is not the OTT character.
- Applying OTT to drums and wondering why the snare body is gone.
- Forgetting Live's **Below** ratio uses values **less than 1.0** for upward compression. Above 1.0 in the Below section creates expansion (gating), which is the opposite of what OTT does.
