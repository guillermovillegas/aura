---
id: de-essing
title: De-essing
tags: [vocal, dynamics, frequency-control]
synonyms: [de-ess, deess, sibilance, harsh-S, ess, sssss, splatty, spitty, hissy, tame the S, T-sounds, sharp consonants, ch sounds]
intent: vocal-processing
related: [brightness-harsh, vocal-saturation, pitch-tuning, dynamic-eq]
spv: [sibilance@vocal, harsh@vocal, splatty@vocal]
---

## What producers mean
De-essing tames the harsh "ssss", "shhh", "ch", and sometimes "t" consonants that get exaggerated by bright EQ, compression, or saturation. The complaint usually sounds like "the S's are killing me", "the vocal is splatty", or "every word ending in -s pokes out". The fix is frequency-dependent gain reduction that only ducks during sibilant moments — it must be dynamic, not a static EQ cut, otherwise the whole vocal goes dull.

## Live 12 stock recipe
Use **Multiband Dynamics** in downward-compression mode on the sibilance band.

1. `loadDevice` Multiband Dynamics on the vocal track, after main compression but before reverb/delay sends.
2. Disable Low band (Low/Mid crossover at 20 Hz → effectively bypassed) and disable High band (Mid/High at 20 kHz). Use **only the Mid band** so you have a single isolated band.
3. Better approach: enable two crossovers around **4 kHz** and **9–10 kHz**, then work the High band so it covers ~5–9 kHz where most female sibilance lives. For deeper male voices, slide the window down to 4–7 kHz; for breathy female to 6–10 kHz. Solo the band to find the offender.
4. Set the High band Above threshold to engage with **3–6 dB** reduction on the loudest S's. Ratio around 4:1.
5. Attack **0.5–2 ms** (fast enough to catch the consonant transient), Release **40–80 ms** so it lets go before the next syllable.
6. Use `setDeviceParam` to fine-tune the threshold while the user previews — the visual band meter tells you when sibilance is being grabbed.

Alternative dynamic-EQ-style approach: stack two **EQ Eight** bands — one static narrow-Q cut at the sibilance peak (Gain −2 dB), and a Compressor sidechained from a parallel send that's EQ'd to only pass 5–9 kHz. The Multiband Dynamics route is simpler and what Aura should reach for first via `applySpv` when the user says "de-ess".

Bonus: if the user only hates the S's on specific words, clip-gain those syllables down 2–3 dB before de-essing — surgical and free of artifacts.

## When to use
Any time bright mics (condensers, ribbons through bright pres), aggressive top-end EQ, exciters, or saturation are pushing sibilance over the edge. Modern pop and rap vocals almost always need at least light de-essing because the chain pushes the air band hard.

## When NOT to use
De-essing is not a substitute for fixing brightness — if the *whole* vocal is harsh, EQ the upper-mid problem first; only de-ess what remains. Don't apply it as a static notch — a fixed cut at 7 kHz kills sparkle on every word, not just on sibilants. Avoid pushing reduction past 6–8 dB; the result becomes lispy ("essshhhh" → "eshhh") and the vocal sounds underwater. Rappers leaning into S/T sounds stylistically (Migos-style triplets, hard "TUH") may want the consonants — confirm before de-essing aggressively.
