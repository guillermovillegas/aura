---
id: mix-a-vocal
title: Mix a vocal
tags: [workflow, mixing, vocal, chain]
synonyms: [vocal-chain, mixing-vocals, lead-vocal, vox-mix, vocal-processing, treating-vocals]
intent: workflow-recipe
related: [gain-staging, de-essing, reverb-sends, finish-a-song]
spv: [vocalLeadFront, vocalDoubleSide]
---

## When to use this
A recorded lead vocal needs to sit on top of an instrumental and feel professional. The producer says "the vocal sounds amateur" or "how do I make this vocal pop?". This recipe assumes a reasonably clean recording — not a phone memo.

## Sequential recipe

1. **Gain stage the raw take to -18 dBFS RMS** — pull the clip gain or input trim so loud syllables peak around -6 dBFS and average sits at -18 dBFS. Every plugin downstream expects this level. setMixer(vocalIndex, volume=0) and adjust clip gain, never the fader.
2. **Subtractive corrective EQ (pre-comp)** — loadDevice(vocalIndex, 'EQ Eight', slot=1). High-pass 24 dB/oct at 80 Hz to kill rumble. Notch any obvious room resonance (sweep a narrow Q=8 boost, find the honk, then cut 3-5 dB at that frequency, typically 250-400 Hz).
3. **Gate or expander to clean breaths** — loadDevice(vocalIndex, 'Gate', threshold=-45dB, ratio=4:1, attack=1ms, hold=10ms, release=80ms). Set threshold so breaths drop 6-10 dB but speech remains untouched. If breaths sound unnatural after gating, switch to manual clip editing instead.
4. **First compressor — fast peak control** — loadDevice(vocalIndex, 'Compressor', ratio=3:1, attack=5ms, release=40ms, threshold for 3-4 dB GR on loud syllables, knee=2dB). This catches transients and tames dynamic range without changing tone.
5. **Second compressor — slow leveling** — loadDevice(vocalIndex, 'Compressor', ratio=2:1, attack=30ms, release=150ms, threshold for 2-3 dB GR continuous). Serial compression sounds more natural than one heavy compressor doing all the work.
6. **De-ess the sibilance** — loadDevice(vocalIndex, 'DeEsser', frequency=6500Hz, threshold for 3-5 dB GR on "s" and "t" sounds, mode='split-band'). Solo and sweep to find the harsh band, usually 5-8 kHz for adult voices.
7. **Tonal EQ (post-comp)** — loadDevice(vocalIndex, 'EQ Eight', slot=2). Gentle bell boost +2 dB at 200 Hz for body if thin, low shelf cut -2 dB at 250 Hz if muddy. High shelf +3 dB at 10 kHz for air. Bell boost +2 dB at 3 kHz for presence — but only if the mix lets it through.
8. **Saturation for character** — loadDevice(vocalIndex, 'Saturator', drive=2dB, type='Soft Sine', dry/wet=30%). This is the magic dust; adds harmonics without obvious distortion. Optional but separates pro from amateur.
9. **Set up reverb send** — createReturnTrack('VocalVerb'), loadDevice(returnIndex, 'Reverb', preset='Vocal Plate', decay=1.8s, predelay=20ms, high-cut=8kHz, low-cut=300Hz). Send the vocal -15 dB to start, taste up to -10 dB.
10. **Set up delay send** — createReturnTrack('VocalDelay'), loadDevice(returnIndex, 'Delay', sync=1/4-dotted, feedback=25%, dry/wet=100%, high-cut=5kHz). Send -18 dB. Sidechain the delay return to the vocal so echoes duck under live phrases: setSidechainSource(delayReturn, vocalIndex).
11. **Apply the SPV** — applySpv('vocalLeadFront', vocalIndex) which automates final fader rides on quieter words and pulls back on shouts. Optionally apply 'vocalDoubleSide' on doubled stacks for width.

## Decisions producers face
- **Male or female / range** → drives high-pass frequency (60 Hz male, 100 Hz female) and de-esser center.
- **Genre seating** — pop = vocal forward, dry-ish; hip-hop = present, doubled; indie = drier, lo-fi tilt; EDM = compressed hard, sidechained to kick.
- **One lead or stacked harmonies** → harmonies get the same chain at lower send levels, panned wider, with -3 dB high shelf to sit under the lead.
- **Live take or comp'd take** → comp'd takes need extra crossfade cleanup before the chain.
- **Tuning before or after the chain** → tune first on the raw take, then process. Pitched audio reacts predictably to compression.

## When NOT to use this
Skip this recipe for spoken-word podcasts, rap-style vocals that want a different chain (heavier compression, less reverb), or backing vocals where the goal is to disappear into the bed rather than sit on top. Backing vocals get a stripped-down version: EQ + one compressor + share the lead's reverb send at half level.
