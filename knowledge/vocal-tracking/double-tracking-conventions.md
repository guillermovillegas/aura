---
id: double-tracking-conventions
title: Double-tracking conventions
tags: [vocal-tracking, doubling, layering, recording]
synonyms: [double track, double the take, twin take, hard double, second pass, real double, performed double, single vocal, single tracked]
intent: vocal-tracking
related: [ad-lib-stacking-workflow, comping-takes, mic-technique]
spv: []
---

## What producers mean
Double-tracking is recording a second (or third, fourth...) performance of the same line and stacking it against the lead. It's a tracking-stage decision distinct from "doubling in the box" (cloning + detuning), and the conventions about when to do it, how to pan, and how much variance to leave are part of every genre's vocabulary. Producers say "double the chorus" to mean a real performed second take, "hard double" to mean panned wide L/R with both takes audible, and "single track it" when they specifically want the intimacy of one performance.

## How to do it in Live 12 Suite
Decision tree before tracking:
1. **Verse** — usually single-tracked. Intimate, dry, listener feels close. Skip doubling.
2. **Pre-chorus** — single or light double for build. If doubled, keep the double quiet (-12 dB) and only on the last bar or two.
3. **Chorus** — almost always doubled. Wide doubles plus possibly a third "stack" pass.
4. **Bridge** — depends on the song's arc; often single-tracked to contrast with a doubled chorus.

Recording the double:
1. After the lead is comped, arm a new track at the **same mic position and distance** — re-create the take environment exactly. Mark the floor.
2. Loop the section and have the singer match the lead phrasing. Have them listen to the lead in the headphones at a moderate level so they can lock timing without being mechanical.
3. Aim for 5–20 ms of natural timing slop between lead and double — too tight (under 5 ms) and you get comb-filtering and a flam-y feel; too loose (over 30 ms) and it sounds like two separate vocals not a stack.
4. Pitch should be in scale on both, but don't tune them to identical mathematical correctness — small natural variance is the width.

Panning conventions:
- **Single double**: lead center, double L80 OR R80 (pick a side, often the non-melody side relative to the instrumental).
- **Hard double / "twin lead"**: lead L100, double R100 — both takes fully audible side to side, no center vocal. Common in 60s rock, indie, alt.
- **4-stack**: lead center, doubles at L80 and R80, second pair at L100 and R100. Pop chorus standard.
- **Octave double**: a third pass sung an octave up or down, panned center but tucked -10 to -15 dB. Adds chest or air without width.

Processing the double vs the lead:
1. Same corrective EQ + comp as the lead, but darker tonal EQ: high-shelf -2 dB at 8 kHz so it sits under the lead.
2. Tighter compression (4:1, 5 dB GR) for consistency at lower fader level.
3. Share the lead's reverb send but at half level. Don't give doubles their own reverb character — they should live in the lead's space.

Aura tools: `armTrack` for the double track, `setMixer` for pan, `loadDevice` for the chain. Aura should ask whether the producer wants a real performed double or a faux double from a single take (see `doubling-stacking` in `vocals/`).

## When to use
Choruses, hooks, key phrases that need to feel bigger. Modern pop, rock, indie, R&B all use real performed doubles on hooks as standard.

## When NOT to use
Intimate verses, ballads, anywhere the lead should feel close and singular. Don't double-track a sloppy lead expecting magic — bad timing across two takes sounds like a flam, not width. Don't double rap verses meant to feel like one person talking; double the hook instead.
