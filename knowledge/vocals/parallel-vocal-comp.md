---
id: parallel-vocal-comp
title: Parallel Vocal Compression
tags: [vocal, compression, parallel, thickness]
synonyms: [NY compression, parallel comp, smashed vocal return, beef the vocal, thicken the vocal, aggressive return, slammed vocal blend, vocal beef]
intent: vocal-processing
related: [vocal-compression-chain, vocal-saturation, doubling-stacking]
spv: [thick@vocal, beefy@vocal, smashed@vocal]
---

## What producers mean
Parallel (NY-style) vocal compression sends the vocal to a return where it's compressed aggressively — sometimes brutally — then blended underneath the clean dry signal. The dry vocal keeps its dynamics and intelligibility; the smashed return adds body, density, and a forward "in your face" quality. Producers ask for "beef on the vocal", "make it thick", "NY comp it", "smash a copy and blend under". This is how modern rap and pop vocals get their "right in front of the speakers" character without destroying the natural performance.

## How to achieve it in Live 12 stock devices
Setup:
1. Create a return track. Set vocal's send to this return at **−12 to −6 dB** to start.
2. On the return: `loadDevice` **Compressor**.
3. Compressor settings — aggressive: **Ratio 8:1 to 10:1**, **Attack 1–3 ms** (fast), **Release 50–80 ms**, **Threshold for 8–12 dB GR** on phrases. The signal should look visibly smashed on the meter.
4. Makeup +6 to +10 dB so the return is loud enough to blend audibly.

Tone-shape the return so it adds what's missing:
1. **EQ Eight** before the Compressor on the return — HP at **120 Hz** (no need for sub on the parallel), gentle LP at **8 kHz** (smashed top sounds harsh).
2. Optional: bell **+3 dB at 200–300 Hz** for chest body, or bell **+2 dB at 2 kHz** for forward presence — depending on what the dry vocal lacks.

Add density with saturation:
1. **Saturator** Analog Clip, Drive **6–10 dB**, post-Compressor on the return. Adds harmonic teeth that read as "thick" rather than "loud".

Blend:
1. Bring the return up while listening to the full mix. The return should be just barely audible alone — you should not hear it as a separate signal, only as added thickness behind the dry.
2. Typical blend level: return fader sits around **−12 to −18 dB** under the dry.
3. A/B test: mute the return. The vocal should suddenly feel smaller. Unmute — bigger and more forward. If you can hear the return as a distinct "second vocal", pull it down.

Variations:
- **Rap "beef" return**: heavier blend (return at −6 dB under dry), more 200 Hz body, slight Drum Buss for grit.
- **Pop "polish" return**: gentler ratio (4:1, 6 dB GR), less saturation, blend low (−15 dB) — adds glue without obvious thickness.
- **Smashed FX return** (special effect, distorted aesthetic): Compressor + Saturator Analog Clip 12 dB drive + EQ Eight band-pass — automate the return level up for a specific phrase, off for the rest.

Aura: `applySpv` "parallel vocal" creates the return, configures the smashed Compressor, sets a starter blend level. `setMixer` on the send adjusts the blend amount as the user describes "more beef" or "pull it back".

Routing tips:
- Place parallel return AFTER the main vocal compression chain (i.e., send post-chain) so the return processes the polished vocal, not the raw dry — this avoids re-attacking peaks that the main chain already controlled.
- Don't send reverb/delay sources to the parallel return — keeps the return purely about density.

## When to use
Rap and pop lead vocals needing forward presence. Vocals recorded in untreated rooms that lack body. Stacks/backing vocals that need glue. Any vocal where the dry performance is dynamic and intelligible but lacks the "released-record" thickness.

## When NOT to use
Already-thick vocals (the return adds congestion). Intimate folk/acoustic vocals where dynamic range and air are the aesthetic. If the vocal is bright/harsh, parallel comp amplifies that brightness — fix the tone first. Avoid using parallel comp to compensate for a poorly-performed vocal; it adds energy but cannot fix pitch or phrasing.
