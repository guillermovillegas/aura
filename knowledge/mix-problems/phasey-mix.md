---
id: phasey-mix
title: Phasey mix
tags: [mix-problem, phase, comb-filter, diagnostic]
synonyms: [phasey, hollow, swooshing, comb filtering, thin in the middle, scooped, sounds underwater, weird flange, out of phase, mono collapse]
intent: diagnose-fix
related: [mono-incompatible, narrow-stereo, doubling-stacking]
spv: []
---

## What producers mean
A "phasey" mix has comb filtering — when two correlated signals sum at slightly different timings, peaks and notches stack across the spectrum, producing a hollow, swooshing, scooped midrange. Common symptom: solo each track and everything sounds fine, but the bus has a strange flange-like quality, especially in the 200–800 Hz range. Often produced by duplicated tracks for thickening that arrive slightly offset, multi-mic recordings (snare top/bottom, kick in/out, DI+amp) without alignment, wide stereo effects on mono-essential sources, or stacked reverbs creating dense early-reflection collisions.

## Diagnostic check
- Insert **Utility** on the master with **Width 0** (mono sum). If the mix collapses dramatically — instruments disappearing, low end thinning, vocal swallowed — comb filtering is present in the stereo image.
- Solo pairs of tracks (kick top + kick bottom, DI + amp, doubled guitars). If summing the pair sounds thinner than either alone, those tracks are phase-fighting.
- Sweep an EQ Eight narrow boost (Q 6, +6 dB) across 200–800 Hz on the bus — phasey mixes show audible "notches" where boosting reveals dips rather than peaks.
- Bypass stereo widening plugins, chorus, ensemble, and Haas-delay tricks one at a time. If muting any of them dramatically improves mono compatibility, that's the culprit.

## Live 12 stock-device fix recipe
1. Call `listTracks` and identify candidates: doubled tracks, multi-mic stems, tracks with **Chorus-Ensemble**, **Phaser-Flanger**, **Auto Pan**, or **Utility Width > 100%**.
2. For doubled tracks that should sum solidly: use `loadDevice` **Utility** on each, slide **Delay** parameter ±20 samples to find the alignment that maximizes sum (use Sample Delay or zoom in waveform editor).
3. On multi-mic stems, flip phase: **Utility** **Phase Invert L** on the bottom mic — if the sum gets fuller, leave it inverted.
4. Reduce excessive Width: on the master bus, **Utility** Width to **110–120%** max (not 150+). Per-track Width above 130% on dense mid-frequency material is the most common offender.
5. Replace Haas-delay widening (track duplicated with a few-ms delay) with proper **Utility** Width or **Chorus-Ensemble** at low rate — Haas widens but devastates mono.
6. Reverb returns: use **EQ Eight** to HP at 200 Hz and tighten Pre-delay on multiple reverbs — overlapping low-mid reverb tails comb-filter against each other.
7. Re-check mono fold: Utility Width 0 on master. The goal is graceful collapse — slightly narrower, not hollowed out.

## Common root causes
- Doubled / layered tracks slightly offset in time (DAW snap off, manual paste mistakes).
- Multi-mic capture without polarity check or sample-accurate alignment.
- Aggressive stereo widening plugins (Width 150–200%) on mid-range elements.
- Multiple reverbs with overlapping bandwidth and similar pre-delay.
- Sidechained delay returns that arrive a few ms shifted from dry.
- Mid/side processing that boosts sides excessively, exposing comb artifacts on mono playback.

## When to call it fixed
Toggle Utility Width 0 on the master: the mix should fold to mono cleanly, with all elements still audible and the spectral balance largely intact. Reference track in mono should sound similarly "summed" — not hollowed. Bypass test of your fixes (phase flips, alignments, Width reductions) should make the mix audibly worse in mono.
