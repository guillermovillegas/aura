---
id: mono-incompatible
title: Mono incompatible mix
tags: [mix-problem, stereo, mono, phase, diagnostic]
synonyms: [collapses in mono, sounds bad on phone, disappears on bluetooth, club sub mono, mono fold, mono compatibility, falls apart on small speakers, weird on phone speaker]
intent: diagnose-fix
related: [phasey-mix, narrow-stereo, wide-stereo]
spv: []
---

## What producers mean
A mix that sounds wide and impressive in stereo but loses elements, thins out, or sounds hollow when summed to mono. This matters because club PA systems often run a mono sub bus, phone speakers are mono, AirPods in "transparency mode", Bluetooth speakers, restaurants, gym systems — vast portions of listening happen in mono or near-mono. Symptoms on mono fold: vocal swallowed, bass weakens, certain synths vanish, mix becomes hollow. Usually rooted in Haas-delay widening, excessive mid/side processing, stereo synths panned hard with low correlation, or sub bass with any stereo information at all.

## Diagnostic check
- The essential test: `loadDevice` **Utility** on the master, set **Width 0**. If anything dramatic happens — vocal disappears, bass thins, mix hollows — you have mono compatibility problems.
- Use a correlation meter (Live's stock meter in the master): values consistently below 0 indicate out-of-phase content.
- Solo each track with Utility Width 0. Identify which tracks individually lose energy when mono-summed. Those are the offenders.
- Check sub bass specifically — sub frequencies with any stereo content cancel destructively in club mono sub buses.

## Live 12 stock-device fix recipe
1. Force sub mono: `loadDevice` **Utility** on bass/kick tracks, **Bass Mono** enabled with crossover at **120 Hz**. Sub frequencies sum to mono regardless of source.
2. Remove Haas-delay widening: any track widened by duplicating + delaying a few ms — replace with **Utility Width 130%** or **Chorus-Ensemble** in Ensemble mode 15% mix instead.
3. Pull back excessive Width: per-track **Utility Width > 130%** is dangerous on mid-range elements. Reduce to **110–125%** max.
4. On stereo synths/pads: check the source. Some VST/Operator presets are inherently anti-phase stereo — narrow them with **Utility** Width 80% if they vanish in mono.
5. Mid/side: if using **EQ Eight** in M/S mode boosting sides heavily, pull back side-band boosts. Anything boosted only on the side channel is at risk of disappearing in mono.
6. Reverb returns: HP at **200 Hz** with **EQ Eight** so low-mid reverb stays clean in mono. Multiple wide reverbs comb-filter in mono fold.
7. Stereo effects (Auto Pan, Phaser-Flanger, Ping-Pong delay) on critical elements — bypass them or move to returns, reducing the mix amount.
8. Re-test: Utility Width 0 on the master after each fix. The mix should now fold gracefully — slightly narrower, with all elements still present and the spectral balance intact.

## Common root causes
- Sub bass with stereo information (stereo synth playing sub frequencies).
- Haas-delay widening on lead vocal or kick.
- Hard-panned stereo plugin output where left/right have anti-correlated content.
- Stereo widener plugin set above 150% on mid-frequency sources.
- Side-channel EQ boosts that don't exist in the mono sum.
- Ping-pong delay returns running at high send levels — the alternating taps cancel.
- Stereo chorus on bass — modulated detune of sub frequencies sums to chaos.

## When to call it fixed
Toggle Utility Width 0 on the master and back. The fold-down should sound only modestly less wide — never hollower, never missing elements. Run the mix through a phone speaker (literally) or a single laptop speaker. The track should feel like a record, not a phasey demo. Correlation meter should sit between 0 and +1 the vast majority of the time, dipping below 0 only briefly on stereo FX moments.
