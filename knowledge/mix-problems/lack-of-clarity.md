---
id: lack-of-clarity
title: Lack of clarity
tags: [mix-problem, masking, diagnostic, frequency-carving]
synonyms: [unclear, "can't hear the vocal", "everything blends together", washy, undefined, indistinct, "instruments fighting", "nothing stands out", smeared, mushy, "no separation", "wall of sound" in a bad way]
intent: diagnose-fix
related: [muddy-mix, harsh-mix, narrow-stereo]
spv: []
---

## What producers mean
"Lack of clarity" is the umbrella complaint for masking — multiple instruments occupying the same frequency range and competing for the listener's attention so that none of them win. It's different from muddy (which is specifically low-mid stacking) and different from narrow (which is stereo placement). Clarity issues happen across the entire spectrum: pad and vocal both sitting at 1 kHz, snare and lead synth both crowding 2.5 kHz, bass and kick both pushing 80 Hz. The fix is frequency carving and decisive placement, not more EQ.

## Diagnostic check
- Solo pairs of suspect tracks (vocal + lead, kick + bass, snare + guitar) — if either disappears when the other is added, that's masking.
- Use Spectrum analyzer with multiple tracks routed in — visually see where energy stacks.
- Mute the most important element (usually lead vocal). Does the rest of the mix sound full and balanced? If yes, the vocal has nowhere to live.
- Listen on a phone speaker — masking is most exposed on small playback systems.

## Live 12 stock-device fix recipe
1. `listTracks` and assign each track a primary frequency range (sub, low, low-mid, mid, upper-mid, presence, air). Every track should "own" one or two ranges.
2. On masking pairs, use complementary EQ Eight cuts: if vocal lives at 2.5 kHz, cut 2.5 kHz on the synth pad with a bell, Q 1.5, -3 dB.
3. Sidechain Compressor (Compressor in sidechain mode) between the two competing tracks — e.g., the pad ducks 2 dB when the vocal sings, attack 5 ms, release 100 ms. Subtle, frequency-aware ducking.
4. For full-spectrum ducking, use Multiband Dynamics with external sidechain (vocal feeds it) — duck the 1–4 kHz band on the synth bus only when vocal is present.
5. High-pass everything aggressively: anything not contributing below 100 Hz gets HP'd at 100–150 Hz with EQ Eight.
6. Use `applySpv` to apply pre-built clarity SPVs if available — vocal-pocket carving on a busy backing.
7. Pan decisively — two competing midrange elements can live together if one is left and one is right.

## Common root causes
- All synths using full-range presets with no carving.
- Reverbs adding 1–3 kHz energy that competes with the vocal.
- Doubled rhythm guitars panned the same direction with identical EQ.
- Bass and kick both with prominent 80 Hz fundamentals and no carving between them.
- Multiple percussion layers all in the 5–8 kHz range.
- No arrangement-level thinking — every part playing constantly with no space.

## When to call it fixed
You can identify and follow every important element (vocal lyrics, bassline notes, kick pattern, lead melody) in a single pass without straining. A/B against the reference at matched loudness — the reference and your mix should feel similarly defined. Bypass your carving cuts; if the mix collapses into mush, the cuts are doing real work.
