---
id: m-s-processing
title: Mid/Side processing
tags: [technique, stereo, width, mixing, mastering]
synonyms: [M/S processing, mid-side, sum/difference processing, M/S comp, M/S width, stereo split processing]
intent: apply-technique
related: [mid-side-eq, wide-spacious, focused-center, glued-cohesive]
spv: [wide@mix, focused@center, controlled@sides]
---

## What producers mean
M/S processing is the broader family of techniques that treat the **mid** (mono center) and **sides** (stereo difference) as separately processable channels — not just EQ. Common moves: **M/S compression** (control center dynamics independently from sides, or vice versa), **M/S width** (boost or cut the sides level for wider/narrower image), **M/S saturation** (warm the center without smearing the sides), **M/S reverb** (send only sides to reverb for a wider tail).

## How it works
Any stereo signal can be encoded into M = (L+R)/2 and S = (L-R)/2. Process M and S as independent mono streams. Decode back with L = M+S, R = M-S. Live 12 exposes M/S directly in **EQ Eight** and **Compressor**, and indirectly via the **Utility** device's Width knob (which scales the side signal). For devices without native M/S, use a Rack with M/S encoder/decoder Audio Effect Racks (or use Utility creatively).

## How to do it in Live 12 Suite
1. **M/S compression with Compressor:**
   - Insert **Compressor** on the bus.
   - In the lower-left of Compressor, set **Mode** to **Mid** or **Side** (Live's Compressor supports M/S routing).
   - Compress **Mid only** to glue the center (vocals, kick, snare, bass) while sides breathe naturally. Or compress **Side only** to tame an over-wide reverb tail.
   - Settings: Ratio 2:1-4:1, Threshold for 2-4 dB GR, slow attack (10-30 ms), release 100-200 ms.

2. **M/S width control with Utility:**
   - Insert **Utility**. The **Width** knob scales the side channel: 0% = mono, 100% = unchanged, up to 400% = exaggerated wide.
   - For mastering: 105-120% adds a subtle widening; below 100% pulls the image in. Always mono-check after.

3. **M/S saturation:**
   - Wrap saturation in an **Audio Effect Rack** with two chains:
     - Chain 1: Utility set to **Mid-only** (Width 0%, or use the dedicated M/S encode trick) → Saturator → Mid-decode.
     - Chain 2: Sides chain processed separately.
   - Or, simpler: put Saturator on a mid-isolated chain inside a Rack using the included **Mid/Side** Audio Effect Rack preset that ships with Live 12.

4. **M/S reverb:**
   - On a return, place a Utility set to extract sides (Width 200%, then summed and re-stereoized) → Reverb. Send mid-heavy elements to this return for a wider, less center-heavy reverb.

5. Use **loadDevice** for EQ Eight / Compressor / Utility, **setDeviceParam** for Width / M-S mode / per-band moves, and Audio Effect Racks for encode/decode topologies.

## When to use
Mastering bus (compress the center for cohesion, leave sides open); fixing a too-wide-sounding mix without going mono; adding width to a mix bus that feels narrow; controlling reverb/delay tails that wash out the sides.

## When NOT to use
Mono sources (no sides exist). Individual instruments unless they're meaningfully stereo (a stereo synth pad is fine; a mono kick is not). Tracking — M/S work usually lives at the mix bus or master, not on every source.

## Common mistakes
- Cranking width past 150% on the master → mono compatibility collapses, low end thins out, mix sounds "scooped."
- Compressing only the sides with a fast attack → creates a pumping width modulation that's distracting.
- Saturating the sides heavily → harmonics get phase-decorrelated and the mix sounds smeared.
- Forgetting to **mono-check** after every M/S move. Always.
