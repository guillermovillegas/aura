---
id: soothe-de-resonance
title: Soothe2 / Soothe (3rd-party dynamic resonance suppressor)
tags: [plugin, equivalent, eq, dynamics, vocal]
synonyms: [soothe, soothe2, soothe 2, oeksound soothe, de-resonator, dynamic resonance, harshness reducer, sibilance soothe]
intent: translate-plugin
related: [de-essing, harshness, resonance-taming, vocal-cleanup, multiband-dynamics]
spv: []
---

## What producers mean
"Run it through Soothe" means dynamically suppressing harsh resonances — typically 2-8 kHz buildup on vocals, acoustic guitars, cymbals, or distorted synths. Unlike a static EQ cut, Soothe only reduces problem frequencies when they pop out, leaving the rest of the signal alone. It's the go-to for vocal harshness, sibilance smoothing across a range (not just S's), and taming resonant amp/synth tones.

## Live 12 stock equivalent
**Closest match:** Multiband Dynamics (closest single device). For sibilance only, Compressor with sidechain EQ. Both are approximations — Live has no equivalent to Soothe's "spectral following" engine.

Concrete recipes:
- **Vocal harshness taming** (broadband Soothe on a vocal): Multiband Dynamics, High band crossover 3-4 kHz, Below disabled, Above enabled, Threshold lowered until 2-4 dB of reduction on harsh syllables, Ratio 3:1, fast attack (3 ms), fast release (80 ms).
- **Cymbal / hi-hat harshness**: Multiband Dynamics, High band 5-8 kHz, Above mode, Ratio 4:1, Threshold for 2-3 dB peak reduction.
- **De-essing-as-soothe** (narrow band, S's only): Compressor with Sidechain on, sidechain EQ band Bell at 6-8 kHz Q=4, Ratio 6:1, Attack 0.5 ms, Release 50 ms. Threshold for 3-6 dB reduction on S's.
- **Resonant synth tame** (Diva-style filter scream): Multiband Dynamics, set Mid band crossovers around the resonance (e.g., 1.2-2.5 kHz), Above mode, Ratio 4:1.

## When to recommend Live's tool instead of the plugin
For single-band problems (de-essing, one obvious 3 kHz peak), Multiband Dynamics gets 80% of the way there with no plugin needed. Tell the producer: "If you can point at one frequency, Multiband Dynamics handles it. Save Soothe for the diffuse cases."

## When NOT to translate
Soothe's value is **automatic detection of moving resonances** across the spectrum simultaneously. Live cannot replicate that — Multiband Dynamics has fixed crossovers and no spectral following. If the source has shifting resonances (a vocalist whose harshness moves between 3 kHz and 6 kHz across the take), acknowledge the gap honestly: "Live can target one band at a time. For genuine spectral following, Soothe is doing something Live doesn't." Offer Multiband Dynamics on the worst band as the starting point and suggest automation if the resonance moves.
