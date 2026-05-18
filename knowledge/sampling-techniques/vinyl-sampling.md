---
id: vinyl-sampling
title: Vinyl sampling
tags: [sampling-technique, vinyl, hip-hop, boom-bap, lo-fi]
synonyms: [sample off wax, dig in the crates, vinyl chops, boom-bap workflow, dusty sample, crackle, sample from records, wax-flip]
intent: sampling-technique
related: [chop-and-flip, drum-sample-layering, time-stretch-artifacts]
spv: []
---

## What producers mean
Sampling from vinyl — either real records into an audio interface, or virtual vinyl (sample packs of pre-recorded "dusty" loops). The aesthetic is wow/flutter pitch drift, surface noise (crackle + hiss), a rolled-off high end (the cartridge can't track above ~16 kHz cleanly), and a slight low-mid bump from the RIAA curve characteristic. The classic boom-bap move is a vinyl chop sitting on top of crunchy MPC drums, with sidechain ducking the loop slightly under each hat or kick so the drums punch through the dust.

## How to do it in Live 12 stock
- Record the source: arm an audio track, set **Audio From** to the turntable's preamp input. Record one full pass of the section. Leave headroom — vinyl is dynamic and you don't want to clip the input.
- Warp the loop with **Beats mode** if it's groove-locked, or leave warp **off** and **Re-Pitch** mode if the wow/flutter is part of the character you want to preserve.
- If the source is digital and you want the vinyl aesthetic, build it from stock devices:
  - **Vinyl Distortion** (Live 12 Suite stock) — Crackle Density ~30%, Crackle Volume to taste, Tracing Model controls high-frequency wear.
  - **EQ Eight** — HPF at 30 Hz, bell cut at 200 Hz +1 dB (subtle bump), LPF at 12 kHz with 12 dB/oct slope. Mimics cartridge bandwidth.
  - **Saturator** — drive set to **Soft Sine** or **Tape**, color 60%, drive 3–6 dB. Adds even harmonics.
  - **Utility** — narrow Width to 60–80% (vinyl is less wide than digital).
- **Sidechain the loop under the drums** — insert **Compressor** on the loop bus, set Sidechain to the kick (or kick+hat bus). Ratio 3:1, attack 5 ms, release 80 ms, threshold pulled down for 2–3 dB GR on every drum hit. The loop now breathes around the kick instead of fighting it. Use **setSidechainSource(loopBus, kickTrack)**.
- For the boom-bap groove, lay the chopped vinyl loop on bar 1, dropSample MPC-style kick + snare on the standard 1, 3 / 2, 4 pattern with **generatePattern('boomBap', drumIndex)**, and let the loop's natural crackle texture become the room sound. Add **Reverb** sparingly — vinyl already implies a recorded space.
- Apply slight **swing** from the Groove Pool (MPC-60 67%) so the drums sit human against the warped loop.

## When to use
Hip-hop, lo-fi, soul-flip, dusty house, anything that needs to sound recorded rather than rendered. Also great as a "glue" layer on otherwise clean mixes — bus a vinyl crackle loop at -30 dB across the whole drum bus for cohesion.

## When NOT to use
Skip in genres where clarity and low noise are the aesthetic — modern pop top-line vocals, mainstream EDM drops, classical recording. Vinyl noise eats headroom and competes with vocal sibilance.
