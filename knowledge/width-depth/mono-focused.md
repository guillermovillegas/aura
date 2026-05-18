---
id: mono-focused
title: Mono / Centered / Focused
tags: [width-depth, stereo, mono]
synonyms: [mono, centered, narrow, focused, tight, in the middle, summed, point-source]
intent: shape-stereo
related: [wide-stereo, dry-upfront]
spv: [mono@stereo-image, centered@stereo-image, narrow@stereo-image, tight@stereo-image]
---

## What producers mean
"Mono" or "centered" means collapse the stereo field to a single point in the middle. Producers want this for low-end glue (kick, sub, 808), for lead vocals that need authority, and for club compatibility where stereo widening collapses on big PA systems. "Focused" implies both narrow and present.

## How to achieve it in Live 12 stock devices
- **Utility** with **Width** at **0%** fully mono-sums the signal. For partial narrowing, use 40–70%.
- For low-end-only mono, place **Utility** after **EQ Eight** with a **Low-Cut at 120 Hz**, then a parallel chain summing only below 120 Hz to mono (or use Utility's **Bass Mono** in Live 12 with frequency at 120–150 Hz).
- Remove stereo delays/choruses or set them to dry. Check sends to stereo reverbs — pull them back to 0.
- Confirm with **Utility > Mono** button (or hold Cmd while clicking) and listen for level drops indicating phase cancellation upstream.
- For "focused," add **EQ Eight** presence boost at 2–5 kHz (+2 dB, wide Q) so the centered source still cuts.

## When to use
Sub-bass, kick, 808s, lead vocals, mono-summed club masters, anything that must translate on a single speaker.

## When NOT to use
Pads, ambient textures, ear-candy elements, or anything explicitly meant to feel large and surrounding.
