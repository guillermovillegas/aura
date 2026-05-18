---
id: missing-low-end
title: Missing low end
tags: [mix-problem, low-end, diagnostic, sub-bass]
synonyms: [thin, "no bass", "no weight", "no sub", weak low end, "no bottom", "bass disappeared", "sounds small", lightweight, "no body", "no foundation", anemic, hollow]
intent: diagnose-fix
related: [muddy-mix, no-punch, sub-bass-presence, fat-bass-weight]
spv: []
---

## What producers mean
"Missing low end" means the mix lacks the weight and foundation that makes it feel physically present, especially on club systems, car subs, or large monitors. It's distinct from "thin" mid-range — this is specifically about content below ~120 Hz, where the sub fundamentals, kick body, and bass weight live. Often the bass and kick *look* fine in solo but don't translate, because the low end was rolled off, masked, or never actually generated. Common on tracks mixed on small speakers or laptops that can't reproduce the missing range.

## Diagnostic check
- Check with Spectrum analyzer (Live's stock or any) — is there meaningful content below 80 Hz? If the chart drops off a cliff at 100 Hz, you're missing sub.
- Solo the bass — does it have a real fundamental, or only harmonics? A bass at 50 Hz with no 50 Hz content is mostly mid-range.
- Listen on headphones with good low-end extension (not earbuds) or a subwoofer — laptop speakers will lie about the low end every time.
- A/B against a reference at matched loudness — does the reference visibly and audibly have more sub energy?
- Check high-pass filters across all tracks — did you HP the bass or kick by accident?

## Live 12 stock-device fix recipe
1. `listTracks` and identify bass, sub, kick, and any low-end-relevant tracks.
2. On the bass, `loadDevice` EQ Eight: confirm no HP is engaged, or move HP to 25–30 Hz max. Add a bell boost +2–3 dB at 50–80 Hz (depending on the note range) to reinforce fundamentals.
3. If the bass synth produces no real sub, add Operator or use a sine sub layer: route a parallel track with a Tuner-locked sine following the bass MIDI, low-passed at 120 Hz.
4. On the kick, EQ Eight: bell +2 dB at 60 Hz, ensure low shelf isn't cutting below 40 Hz.
5. Use Saturator on the bass (Soft Sine, Drive 15–25%) — adds harmonics so the bassline reads even on speakers without sub extension.
6. Insert Utility on the bass and kick with Bass Mono engaged (sums below ~120 Hz to mono) — keeps sub energy focused and avoids stereo phase loss.
7. Sidechain bass to kick (Compressor in sidechain mode) — kick triggers a 3–5 dB duck on the bass so both can occupy 50–80 Hz without masking.
8. Master bus EQ Eight: low shelf +1 dB at 50 Hz if the whole mix needs reinforcement, but fix the source tracks first.

## Common root causes
- Aggressive high-pass on the bass or kick "to clean up" the mix, removed the fundamentals.
- Bass preset that's all harmonics, no real low frequency content.
- Mixed entirely on headphones or laptop speakers — sub never heard, never balanced.
- Sub and kick masking each other, both apparently weak when summed.
- Stereo bass with phase issues collapsing in mono on club PA systems.
- Limiter rolling off low end at the threshold via intermodulation.

## When to call it fixed
On a subwoofer or large monitor, the mix should have visceral weight comparable to the reference. Check on multiple systems: car, phone speaker, headphones, monitors — the bass note movement should be audible on all (via harmonics on small speakers, fundamentals on large). Spectrum analyzer should show meaningful energy from 40–120 Hz, not a cliff at 100.
