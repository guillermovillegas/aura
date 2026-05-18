---
id: multiband-compression
title: Multiband compression
tags: [technique, dynamics, multiband]
synonyms: [MB comp, multiband, frequency-split compression, multiband dynamics, band compression]
intent: apply-technique
related: [ott, dynamic-eq, frequency-carving, glued-cohesive]
spv: [controlled@low-end, glued@mix, tamed@harsh]
---

## What producers mean
Multiband compression splits a signal into frequency bands and compresses each band independently. Producers use it when one frequency range is too dynamic relative to the rest — sub bass that jumps out, harsh upper-mids on a vocal, a snare top end that varies hit-to-hit. Instead of compressing the whole signal (and dulling everything), only the problem band gets controlled.

## How it works
Crossover filters split the input into 2-5 bands. Each band has its own compressor (threshold, ratio, attack, release, makeup gain). After compression, bands sum back together. The result is frequency-targeted dynamic control — punch in the lows can be kept tight while the top end stays open, or vice versa.

## How to do it in Live 12 Suite
1. Insert **Multiband Dynamics** on the target track or bus.
2. Set crossovers — typical bus settings: **Low/Mid at 120-200 Hz**, **Mid/High at 2-3 kHz**. For a more focused job, narrow the bands around the problem.
3. For each band you want to compress, enable the **Above** (downward) section:
   - Threshold: set so gain reduction is 2-5 dB on peaks (watch the per-band GR meter).
   - Ratio: 2:1 to 4:1 for transparent control; 6:1+ for obvious shaping.
   - Attack: 5-30 ms (fast on highs, slower on lows so you don't kill bass sustain).
   - Release: 80-250 ms (longer in low band, shorter in highs).
4. **Per-band output gain** to compensate — if a band lost 3 dB on peaks, boost makeup by 1.5-2 dB to keep level balance.
5. Bypass A/B against the dry signal to confirm you're solving a problem, not creating one.
6. Use **loadDevice** to insert Multiband Dynamics and **setDeviceParam** to set crossovers, per-band thresholds, ratios, and makeup gains.

## When to use
Mix-bus low-end control (tighten subs without squashing drums); vocal bus where the upper mids get out of hand; mastering where one band needs help without touching the rest; taming a problem range on a complex bus.

## When NOT to use
Single-element problems with a static frequency (use a static EQ cut). Drums you want to keep punchy — multiband can flatten transients fast if attack is too quick.

## Common mistakes
- Bands too narrow → behaves like a dynamic EQ, but with phase smearing at the crossovers.
- Cranking all bands at once → the mix loses depth and gets a "smaller" sound. Compress one band at a time and listen.
- Forgetting that crossover filters add phase shift — for transparent mastering work, use minimum-phase bands if available (Multiband Dynamics in Live is fixed crossover topology — keep moves gentle).
- Confusing multiband compression with OTT-style multiband: classic MB comp is only downward; OTT also expands upward.
