---
id: muddy-mix
title: Muddy mix
tags: [mix-problem, low-mid, diagnostic]
synonyms: [muddy, cluttered, boxy, muffled, low-end-soup, "can't hear the bass", soupy, woolly, blanket on the mix, congested low-mids, thick in a bad way]
intent: diagnose-fix
related: [low-end-mud, lack-of-clarity, missing-low-end]
spv: []
---

## What producers mean
"Muddy" is the most common low-mid complaint — the mix feels like there's a wet blanket draped over it, individual elements lose their edges, and the bass and kick get harder to follow even when they're loud. The underlying issue is almost always cumulative energy stacking up between 150 Hz and 400 Hz across many tracks that each sound fine on their own. Producers also reach for "muddy" when they actually mean "boxy" (300–500 Hz) or "woolly" (180–250 Hz on bass), so confirm the band before cutting.

## Diagnostic check
- Solo the bass and kick — do they sound clear in isolation but disappear in the full mix? That's masking, not a bass problem.
- Sweep a narrow EQ Eight boost (+6 dB, Q 4) across 150–400 Hz on the master. The frequency that makes you wince is the buildup zone.
- Mute pads, Rhodes, and rhythm guitars one at a time. If muting any one of them suddenly "opens up" the mix, that track is the worst offender.
- High-pass everything except kick/bass at 100 Hz temporarily — if the mix instantly clarifies, you've got too many sources living in the low end.

## Live 12 stock-device fix recipe
1. Call `listTracks` to identify low-mid-heavy tracks (bass, kick, pads, Rhodes, rhythm guitar, male vocal).
2. Use `loadDevice` to add EQ Eight on each offending track. Narrow bell cut at 200–400 Hz, Q 1.5–2.0, depth -3 to -6 dB. Set with `setDeviceParam` after sweeping to locate the exact bad frequency.
3. High-pass non-bass elements: EQ Eight HP filter at 80–120 Hz, 24 or 48 dB/oct slope, on pads, hats, vocals, FX returns.
4. On a busy stem bus, drop a Multiband Dynamics — target 180–350 Hz, downward compression, threshold so it triggers only on the loudest blooms (2–4 dB GR), attack 10 ms, release 80 ms.
5. After cuts, add Saturator (Soft Sine, low Drive, ~10–15%) to restore controlled harmonic body without re-introducing buildup.
6. A/B with Utility bypass on the master chain to confirm the cleanup actually helps.

## Common root causes
- Too many tracks with overlapping fundamentals in the 200–300 Hz region.
- Reverb sends on every track — cumulative low-mid wash from reverb tails.
- No high-passing on mid/high elements, so every track leaks energy below 100 Hz.
- Bass synth with too much sub AND too much 250 Hz body.
- Mono-summed kick and bass both peaking around the same low-mid frequency.
- Heavy 250 Hz "warmth" boost on a vocal preset stacking with a similar boost on guitars.

## When to call it fixed
A/B against a reference track at matched loudness — your mix should now sound equally clear in the low-mids, with kick and bass distinguishable from each other. Bypass test: toggling all the low-mid cuts off should make the mix audibly worse, not better. If you can suddenly hear the bassline's note movement, you're done.
