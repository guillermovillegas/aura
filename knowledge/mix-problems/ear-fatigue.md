---
id: ear-fatigue
title: Ear fatigue
tags: [mix-problem, listening, diagnostic, ear-fatigue]
synonyms: [fatiguing, tiring, "hurts after a while", exhausting, "can't listen long", "ears ringing", draining, "I keep turning it down", "uncomfortable to listen to", grating]
intent: diagnose-fix
related: [harsh-mix, over-compressed, lack-of-clarity]
spv: []
---

## What producers mean
"Ear fatigue" is the meta-complaint — the mix may sound impressive for the first ten seconds, but listening for two or three minutes leaves the listener tired, reaching for the volume knob, or unwilling to play it again. Unlike "harsh" (specific upper-mid pain) or "over-compressed" (no dynamics), ear fatigue is a composite symptom: usually a combination of upper-mid resonance, sustained high RMS with no dynamic relief, distortion artifacts from limiter abuse, and unmasked sibilance. Producers often don't notice it on their own track because they've acclimated; fresh ears flag it instantly.

## Diagnostic check
- Play the mix for 3 minutes at moderate volume in a fresh listening session (not after a long mix session). Do you want to keep listening or stop?
- Check both halves: is fatigue worst in the upper mids (harshness), the constant loudness (compression), or both?
- LUFS short-term should fluctuate at least 3 LU across a song. If flat, dynamics are crushed.
- Look at the master with a Spectrum analyzer — sustained energy above 5 kHz that never drops is fatiguing.
- A/B against a reference at matched loudness for 3 minutes each — which one do you want to keep playing?

## Live 12 stock-device fix recipe
1. `listTracks` and identify the loudest/brightest contributors: vocals, cymbals, lead synths, distorted elements.
2. On each, `loadDevice` EQ Eight with surgical cuts at resonant frequencies (sweep with a narrow +4 dB Q 6 bell to find — typically 2.5, 3.5, or 4.5 kHz). Cut -2 to -4 dB.
3. Apply de-essing via EQ Eight in dynamic-band mode on vocals: bell at 6–8 kHz, threshold engaging only on sibilance, range -5 dB.
4. Reduce master limiter GR — if currently averaging 3+ dB, back off until GR averages 1 dB with occasional 2 dB peaks.
5. On the master bus, Multiband Dynamics: gentle downward compression on the 2–5 kHz band, 1–2 dB GR, slow attack/release — keeps spikes in check without dulling the mix.
6. Insert Saturator (Soft Sine, low Drive 5–10%) on the master before the limiter — gentle harmonic smoothing rounds harshness.
7. Glue Compressor on master with gentle settings: ratio 2:1, attack 30 ms, release auto, GR 1 dB — restores macro-dynamics if mix is too flat.
8. Take 15-minute ear breaks; re-audit after fresh ears.

## Common root causes
- Cumulative upper-mid boost — every track has +2 dB at 3 kHz "for presence."
- Master limiter doing 4+ dB of gain reduction, generating intermodulation distortion.
- No de-essing on bright sources, sustained sibilant energy.
- Reverbs with no high-shelf taming on the wet signal, accumulating top-end wash.
- Mixed too loud for too long — producer fatigue masks mix fatigue.
- Flat dynamics from over-compression: no quiet moments mean no relief.

## When to call it fixed
You and a fresh listener can play the full song at moderate volume twice in a row without wanting to stop. A/B against the reference: both should be equally easy to listen to for 5+ minutes. If you instinctively turn down your mix but not the reference, fatigue is still present. Trust fresh ears over your own — book a re-listen the next morning.
