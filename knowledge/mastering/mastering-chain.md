---
id: mastering-chain
title: Mastering chain (signal flow)
tags: [mastering, signal-flow, recipe]
synonyms: [mastering-chain, master-bus-chain, mastering-signal-flow, master-this, finalize-track, finishing-chain]
intent: mastering-vocab
related: [lufs-targets, true-peak, tonal-balance, dynamic-range, reference-tracks]
spv: []
---

## What producers mean
"Master this track", "put it on the master bus", "finish it", "make it sound finished and loud" — they want the standard mastering chain on the Master track: glue the mix together, fix tonal imbalances, control dynamics across bands, and bring it up to release loudness without trashing it.

## The canonical chain (Live 12 stock)
Order on the **Master** track, top to bottom:

1. **Utility (gain trim)** — pull mix down ~3 to 6 dB so downstream processors have headroom. The incoming mix should peak around -6 dBFS at the input of step 2.
2. **Glue Compressor** — gentle bus compression to fuse the mix.
3. **EQ Eight (tonal corrective)** — broad surgical and tilt moves.
4. **Multiband Dynamics** — targeted control of problem bands.
5. **EQ Eight (tonal coloring, optional)** — air shelf, low-end shape after dynamics.
6. **Saturator (optional)** — gentle harmonic glue / soft clip before the limiter.
7. **Limiter** — final loudness and ceiling.
8. **Utility (final output trim, optional)** — only if needed for dither/print.

Live 12 has **no native dither** on the master bus — the rendered file is dithered on export when bit depth is reduced. Live's "Render" dialog has no dither option for 16-bit export beyond what the engine does internally; for critical 24→16 conversion, render at 32-bit float and dither with an external tool.

## Parameter recipes (starting points, not laws)

### Glue Compressor
- **Threshold:** set so peaks pull ~1–2 dB GR on choruses, ~0 dB on verses
- **Ratio:** 2:1 (or 4:1 for aggressive glue on EDM)
- **Attack:** 10–30 ms (slow enough to let transients through)
- **Release:** Auto, or 0.1–0.3 s
- **Makeup:** match perceived loudness with bypass

If GR exceeds 3 dB consistently, you're mixing, not mastering — go back to the mix.

### Tonal EQ Eight (corrective)
- **Filter 1:** High-pass 24 dB/oct at 25–35 Hz (kills subsonic rumble unless the track lives there)
- **Filter 2:** Low shelf ±1 dB at 80–120 Hz (weight)
- **Filter 3–4:** Bell ±1 to ±2 dB Q 0.7–1.0 — surgical fixes (mud at 250 Hz, boxiness at 400 Hz, harshness at 2.5–4 kHz)
- **Filter 5:** High shelf ±1 dB at 10 kHz (air)

Mastering EQ moves are **small**. If you're cutting 6 dB out of 300 Hz, the mix is broken.

### Multiband Dynamics
- 3 bands: low (<150 Hz), mid (150 Hz–2.5 kHz), high (>2.5 kHz)
- Compress only the band that misbehaves — e.g. low band compression to tame bass peaks (threshold so it pulls 1–2 dB GR on kicks), high band compression to control sibilance/cymbal stab (1–2 dB GR on hot transients).
- Avoid compressing all three bands simultaneously — that's just bad full-band compression with extra steps.

### Saturator (optional glue / soft clip)
- **Type:** Soft Sine or Analog Clip
- **Drive:** 2–4 dB
- **Output:** -2 to -3 dB to compensate
- Adds harmonic density, removes a sliver of true-peak energy before the limiter.

### Limiter
- **Ceiling:** -1.0 dB (see `true-peak` — Live's Ceiling is sample-peak)
- **Gain:** push until perceived loudness matches reference; typical 2–5 dB for streaming, 6–9 dB for club
- **Lookahead:** 3 ms (default is fine; longer is cleaner but adds latency)
- **Release:** Auto

Aim for **2–4 dB average gain reduction** on choruses for streaming masters. Pumping >6 dB GR continuously means the mix is too dynamic, not that you need more limiting.

## Things people get wrong
- **Stacking three limiters** to "be transparent" — usually less transparent than one limiter doing the same job.
- **EQ after the limiter** — undoes the ceiling. EQ before the limiter, always.
- **Bus compression with fast attack** — kills transients, makes the master sound smaller, not glued.
- **Boosting low end at the end** — eats limiter headroom 1:1; do low-end shaping before dynamics.

## How to act
For a "master this" request with no further detail, build the chain in the order above with the starting-point parameters, then iterate on Limiter gain and Glue threshold by ear (or by external LUFS meter). Always set the Limiter ceiling to -1.0 dB by default and call out that Live 12's metering can't verify true peak or LUFS natively.
