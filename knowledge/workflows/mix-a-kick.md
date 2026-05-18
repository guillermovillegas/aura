---
id: mix-a-kick
title: Mix a kick
tags: [workflow, mixing, drums, low-end, kick]
synonyms: [kick-drum, punchy-kick, kick-chain, processing-kick, thump, four-on-floor-kick]
intent: workflow-recipe
related: [gain-staging, sidechain-bass, low-end-management, mix-a-vocal]
spv: [kickPunchTight, kickClubReady]
---

## When to use this
The kick feels weak, flabby, lost in the mix, or lacks club-ready impact. The producer says "my kick isn't punching" or "the kick disappears on small speakers". This recipe works for sampled one-shots; synthesized kicks (Operator-style) need additional tuning steps not covered here.

## Sequential recipe

1. **Pick the right source before processing** — call findSample with a descriptor matching the genre: "punchy house kick 909", "trap kick long tail", "techno kick sub-heavy". The right sample saves 80% of the mixing work. dropSample on a clean kick track.
2. **Tune the kick to the song's key** — most kicks have a fundamental around 50-60 Hz. If your song is in A minor, the kick's tail should hit A (55 Hz) or E (41 Hz, the fifth). loadDevice(kickIndex, 'Sampler') and detune ±semitones until the kick sits harmonically with the bass.
3. **High-pass everything below 30 Hz** — loadDevice(kickIndex, 'EQ Eight', slot=1). HPF at 30 Hz, 24 dB/oct. There is no useful information below this; it only wastes headroom and confuses limiters.
4. **Carve the mud** — same EQ, bell cut -4 dB at 250-350 Hz, Q=1.5. This is the cardboard-box frequency. Almost every kick benefits from this cut.
5. **Boost the punch band** — bell boost +2-3 dB at 60-80 Hz for sub weight, OR boost +2 dB at 100 Hz if the kick competes with a sub-bass below it. Pick one zone, not both.
6. **Boost the click** — bell boost +3 dB at 3-5 kHz, Q=2. This is the beater attack that translates on small speakers and earbuds. Without it the kick vanishes on phones.
7. **Transient shape for snap** — loadDevice(kickIndex, 'TransientShaper', attack=+4dB, sustain=-2dB). More attack adds clickiness; reducing sustain tightens the tail and prevents it from masking the bass.
8. **Compress for glue, not control** — loadDevice(kickIndex, 'Compressor', ratio=4:1, attack=10ms, release=80ms, threshold for 2-3 dB GR). Slow-ish attack lets the transient through. Fast attack would kill the punch you just added.
9. **Parallel saturation for weight** — createReturnTrack('KickSat') or use a parallel chain. loadDevice on it: 'Saturator' drive=8dB, type='Analog Clip', then 'EQ Eight' HPF at 60 Hz. Send the kick -6 dB to this return. The saturated copy adds harmonics that make the kick audible on speakers too small to reproduce 60 Hz.
10. **Set up the sidechain bus** — setSidechainSource(bassIndex, kickIndex, threshold=-20dB, ratio=4:1, attack=1ms, release=120ms) so the bass ducks 4-6 dB every kick hit. This is what creates club "pump" and lets the kick own the low end.
11. **Apply the SPV** — applySpv('kickPunchTight', kickIndex) for tight modern punch, or applySpv('kickClubReady', kickIndex) for big-room club presence with extended sub support.
12. **Reference check at low volume** — turn the monitors down to barely-audible. If you can still hear the kick clearly, it will translate everywhere. If it vanishes, push the 3-5 kHz click band another +1 dB.

## Decisions producers face
- **Punchy vs sub-heavy** — house/techno wants both; trap wants sub-heavy with a separate 808; rock wants click-forward with minimal sub. Decide before EQing.
- **Layered or single kick** — layering a sub kick (sine wave at song key) under a clicky top kick gives the most flexibility. Single kick is faster but constrains the genre.
- **Sidechain duck depth** — 2-3 dB for subtle modern pop, 4-6 dB for house, 8-12 dB for big-room EDM "pump effect". More is not better.
- **Tail length** — long tails (trap 808-style) need EQ taming around 100 Hz and tend to clash with bass. Short tails (techno) leave room for sub bass underneath.
- **Mono or stereo** — kicks should be mono below 200 Hz. If your sample has stereo width in the low end, collapse it: loadDevice(kickIndex, 'Utility', bassMono=200Hz).

## When NOT to use this
Skip this recipe when the kick is a textural element rather than the rhythmic anchor — lo-fi hip-hop muffled kicks, ambient kicks, or footwork kicks where the genre intentionally avoids modern punch. Also skip if you have not yet committed to a kick sample; recipe assumes the source is right and only processing remains.
