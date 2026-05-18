---
id: dark-muffled
title: Dark / Muffled / Tamed Highs
tags: [character, eq, low-pass, dark]
synonyms: [dark, muffled, dull, muddy-treble, smothered, behind-a-wall, underwater, veiled, tamed, soft]
intent: shape-character
related: [warm-vintage, lo-fi-character, bright-air]
spv: [dark@pad, muffled@vocal, underwater@synth, tamed@hat]
---

## What producers mean
Either intentional aesthetic ("dark pad", "muffled vocal for a verse drop") or corrective ("too bright / harsh / piercing"). The user wants high-frequency energy reduced — but distinguish: corrective requests target 2–6 kHz harshness, aesthetic requests want a full low-pass below ~5 kHz. Also distinguish from "muddy" (which usually means 200–500 Hz buildup, NOT this concept — that's a low-mid problem, not a treble problem).

## How to achieve it in Live 12 stock devices
- EQ Eight: low-pass at 4–8 kHz with Q 0.7 for aesthetic darkness; for corrective, bell cut 2–4 dB around the offending region (find via narrow-Q sweep).
- Auto Filter: type=Low-pass, 12 or 24 dB/oct, cutoff 2–6 kHz, drive off, resonance low (under 0.2) so it doesn't whistle. Modulate cutoff with envelope follower for "behind a wall" pumping.
- Multiband Dynamics: compress the high band (>5 kHz) aggressively, threshold low, ratio 4:1, for dynamic darkening that only ducks loud highs (de-harshing).
- For "underwater" specifically: Auto Filter low-pass at 1–2 kHz plus Chorus-Ensemble Classic mode + small Reverb send (decay 1–2 s, high cut hard).
- Saturator with high-cut filter post-drive, type=Soft Sine — softens highs while adding low-mid weight.

## When to use
Pads or synths that need to sit behind a vocal, vocal effects for verses/breakdowns, taming a harsh sample, creating contrast before a bright drop.

## When NOT to use
If the user said "muddy" without qualifying — they almost certainly mean low-mid buildup (cut 200–400 Hz), not too much treble. Confirm. Also don't over-dark a lead element the user wants prominent.
