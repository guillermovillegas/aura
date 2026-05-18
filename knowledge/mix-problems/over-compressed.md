---
id: over-compressed
title: Over-compressed mix
tags: [mix-problem, dynamics, diagnostic, compression]
synonyms: [squashed, "no dynamics", flat, lifeless, pumping, "no breathing", crushed, smashed, "limiter pumping", "no headroom", airless, stuck, "wall of loudness", fatiguing]
intent: diagnose-fix
related: [no-punch, ear-fatigue, harsh-mix]
spv: []
---

## What producers mean
"Over-compressed" describes a mix where dynamic contrast has been flattened to the point that loud and quiet moments sound nearly the same — the mix doesn't breathe between phrases, choruses don't lift, drum transients are smashed into the body, and the listener's ear gets exhausted because there's no relief. Often producers chase loudness with limiters and bus compressors stacked, then describe the result as flat, lifeless, or pumping. It's also the most common cause of "I made it loud but it sounds smaller than the reference."

## Diagnostic check
- Check LUFS short-term vs integrated — if short-term variation is under 2 LU across a full song, dynamics are flattened.
- Sum your compressor gain reduction: master bus comp 3 dB + bus comps 3 dB each + track comps 4 dB each = total crush. More than ~6 dB cumulative on any path is suspect.
- Bypass the master limiter — does the mix suddenly feel alive again? Limiter is doing too much.
- Look at the waveform — if it's a solid sausage with no peaks visible, you've squashed it.
- Listen to the chorus vs verse — should feel like a lift; if it doesn't, dynamics are gone.

## Live 12 stock-device fix recipe
1. `listTracks` and audit every Compressor, Glue Compressor, and Limiter in the project. Note GR values.
2. Reduce track-level compression first: Compressor GR should average 2–4 dB on peaks, not constantly. Use `setDeviceParam` to raise the threshold.
3. On the drum bus, switch from heavy Compressor to Glue Compressor: ratio 2:1, attack 10–30 ms, release auto, GR 1–3 dB max. Lets transients through.
4. On the master bus, Glue Compressor: ratio 2:1, attack 30 ms (slow — preserves transients), release auto, GR no more than 1.5 dB on peaks.
5. Master Limiter: ceiling -1 dB, set input gain so GR is occasional (1–2 dB on the loudest hits), not constant. If you need more loudness, fix the mix balance instead of pushing the limiter.
6. Use Multiband Dynamics instead of broadband for problem frequencies — surgical, preserves overall dynamics.
7. Re-check LUFS — aim for the genre target (-9 to -14 integrated) with the limiter doing the smallest job possible.
8. Bypass test each compressor in turn — if removing one doesn't audibly hurt, leave it off.

## Common root causes
- Loudness war thinking — pushing limiter to match streaming reference loudness without checking what got crushed.
- Stacked bus compression: master + drum bus + parallel comp + limiter all gain-reducing.
- Track compressors with attack times too fast, eating every transient.
- Trying to "glue" a mix with heavy compression when the actual issue is mix balance.
- Sidechain compression rates set so heavy that pumping becomes the main groove element unintentionally.
- Mastering chain copied from a tutorial without metering.

## When to call it fixed
A/B against the reference at matched loudness (use Utility gain to LUFS-match) — your mix should feel as dynamic as the reference, with choruses lifting and verses settling. Look at the waveform: it should have visible peaks, not be a flat sausage. Drum transients on a peak meter should reach ~6 dB above RMS minimum.
