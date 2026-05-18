---
id: fabfilter-pro-q
title: FabFilter Pro-Q (3rd-party EQ)
tags: [plugin, equivalent, eq]
synonyms: [pro-q, pro q, pro-q3, pro-q 3, fabfilter eq, fabfilter pro q, surgical eq, analog eq plugin, the fabfilter eq]
intent: translate-plugin
related: [q-bandwidth, mid-side-eq, frequency-carving, dynamic-eq]
spv: []
---

## What producers mean
When a producer says "use Pro-Q here," they usually mean a clean, surgical parametric EQ with a visible analyzer — typically for narrow notch cuts, gentle tonal shaping, mid/side processing, or dynamic-band reduction. Pro-Q's reputation is "transparent and precise," distinct from coloured EQs (Pultec, API, SSL) which producers ask for by name. References to "dynamic EQ mode" specifically mean a band that only attenuates when the source crosses a threshold.

## Live 12 stock equivalent
**Closest match:** EQ Eight.

Concrete recipes:
- **Surgical notch cut** (resonance hunting): EQ Eight, Bell, Q=8-18, gain -6 to -18 dB. Sweep with a high-Q boost first to locate, then invert. Hold Shift to fine-tune frequency.
- **Gentle "natural" tonal shape**: EQ Eight, 2-3 bells at Q=0.7-1.2, small gain moves (+/- 1.5 to 3 dB). Pro-Q's "smooth" curve is just low-Q overlapping bells.
- **Mid/Side processing** (Pro-Q M/S mode): EQ Eight has an Edit drop-down (Stereo / L / R / M / S) per band — set band to M to cut/boost mid only, S for sides only. Pro-Q's per-band M/S maps cleanly.
- **High-pass with resonance** (Pro-Q steep HP at 24-48 dB/oct): EQ Eight high-cut/low-cut filters can be set to 12, 24, 48 dB/oct via the band-type menu.
- **Dynamic EQ band** (Pro-Q dynamic): EQ Eight has no dynamic mode. Use Multiband Dynamics with a narrow band around the target frequency, Below or Above mode, fast attack/release to mimic.

## When to recommend Live's tool instead of the plugin
For 90% of Pro-Q work — corrective notches, broad tonal sculpting, HP/LP, M/S — EQ Eight is functionally equivalent. Tell the producer "EQ Eight already does this." The visual analyzer in EQ Eight is less detailed than Pro-Q's, but the audio processing is comparable for clean parametric work.

## When NOT to translate
If the producer specifically needs **dynamic EQ on more than 2 bands simultaneously**, or **spectrum grab** (drag-a-peak), Live doesn't replicate the workflow. Acknowledge the gap: "Live has no dedicated dynamic EQ — Multiband Dynamics gets close on one or two bands but is clumsier above that." Offer the Multiband Dynamics recipe as the starting point.
