---
id: vocal-compression-chain
title: Vocal Compression Chain
tags: [vocal, compression, dynamics, serial-compression]
synonyms: [LA-2A into 1176, serial compression, two-stage comp, vocal chain, comp chain, slow then fast, leveling then peak, opto into FET]
intent: vocal-processing
related: [parallel-vocal-comp, vocal-saturation, de-essing]
spv: [compressed@vocal, controlled@vocal, glued@vocal]
---

## What producers mean
The industry-standard pro vocal chain uses **two compressors in series**: a slow opto-style (LA-2A character) doing gentle gain-riding for level consistency, then a fast FET-style (1176 character) catching peaks and adding punch/density. Each compressor only does a few dB of gain reduction — the work is shared, so neither one squashes the dynamics. The result is a vocal that sits at a consistent level, has punch on consonants, and never feels over-compressed. In Live 12 we emulate with **Glue Compressor** (opto-like behavior, smooth) followed by **Compressor** in FET-aggressive mode.

## How to achieve it in Live 12 stock devices
Stage 1 — leveling (slow, gentle, smooth):
1. `loadDevice` **Glue Compressor** as first compressor on the vocal channel (after gain staging, after HP, after de-esser).
2. Ratio **2:1**, Attack **30 ms** (lets transients through), Release **0.4 s** or **Auto**, Threshold for **2–4 dB GR** on phrases.
3. Makeup small (+1 to +2 dB). Mix Dry/Wet **100%**. This is the "ride the fader for me" stage.

Stage 2 — peak control + density (fast, punchy):
1. `loadDevice` **Compressor** after the Glue Compressor.
2. Ratio **4:1**, Attack **3 ms** (fast — catches consonants/sibilance peaks), Release **80 ms**, Threshold for **3–5 dB GR** on peaks only.
3. Knee small (1–3 dB) for a firmer FET-like grab. Output makeup +2 to +3 dB.

Total gain reduction across the chain: **5–8 dB**, split roughly 50/50 between the two compressors. Neither stage individually does heavy work — that's the secret. If one compressor is doing 8 dB alone, you'll hear pumping; split across two stages, you don't.

Full pro vocal chain order:
1. **EQ Eight** — HP at 80–100 Hz, surgical cuts for resonances.
2. **Compressor** sidechain-keyed de-esser (or dedicated chain): 6–8 kHz bell, fast attack, only triggers on sibilance.
3. **Glue Compressor** — leveling stage (above).
4. **Compressor** — peak control stage (above).
5. **Saturator** — Soft Sine, 2–4 dB drive for character.
6. **EQ Eight** — corrective post-compression (any tonal shifts the comps introduced) + air shelf above 10 kHz.
7. Sends to **Reverb** return and **Delay/Echo** return.

Aura: `applySpv` "vocal chain" loads the full pro chain in order. Macros expose the two compressor thresholds for quick tuning, and a "drive" macro on the Saturator for amount of character.

Tuning tips:
- If the leveling stage breathes audibly, lengthen its Release or lower the Ratio to 1.5:1.
- If the peak stage feels too tight, lengthen Attack to 5 ms or lower Ratio to 3:1.
- The order matters: slow first, then fast. Reversing it loses the leveling benefit because the fast comp catches everything before the slow comp can ride it.

## When to use
Lead vocals in pop, rap, R&B, rock — virtually every released vocal. Also strong on prominent rap ad-libs and lead backing vocals. The chain is genre-agnostic; only the amounts change (rap and pop lean heavier, indie/folk lean lighter).

## When NOT to use
On already-compressed vocal samples or stems. On vocals where dynamic range is the *point* (intimate folk recordings, classical, sparse ballads). If the dry recording is well-performed at consistent level, the serial chain may be overkill — a single Glue Compressor at 1.5:1, 2 dB GR is enough.
