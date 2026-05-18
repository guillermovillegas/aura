---
id: tempo-direction
title: Tempo Direction Words (Speed Up / Slow Down)
tags: [tempo-feel, tempo, transport]
synonyms: [speed up, faster, push it, slow down, drag, pull back, bump it up, take it down, nudge up, nudge down, slow it]
intent: set-tempo
related: [tempo-genre-targets, half-time-feel, double-time-feel, rushing-dragging]
spv: [faster@tempo, slower@tempo, push@tempo, drag@tempo, nudge@tempo]
---

## What producers mean
When a producer says "speed it up", "make it faster", "bump it", or "push it", they want the project BPM raised. "Slow it down", "drag", "pull it back", or "take it down" mean lower the BPM. These are almost always small relative nudges, not absolute targets — producers think in deltas from the current tempo unless they name a number or a genre.

## How to achieve it in Live 12 stock devices
- Use the `setTempo` tool with an explicit BPM value computed from the current tempo plus a delta.
- Default delta for "a little faster/slower" or "nudge": +/-2 BPM.
- Default delta for "faster/slower" with no qualifier: +/-5 BPM.
- Default delta for "way faster", "a lot faster", "much slower": +/-10 BPM.
- If the user names a BPM ("take it to 124"), set that exact value, ignoring deltas.
- Clamp final BPM to Live's range of 20-999 BPM.
- After changing tempo, leave warping and clip launch quantization untouched — Live re-times warped audio automatically.

## When to use
Use when the request is about actual playback speed and the producer wants the timeline to move faster or slower. Also use when they name a target BPM.

## When NOT to use
Do not change tempo when the producer wants a feel change without altering BPM — that is half-time, double-time, swing, or push/pull territory.
