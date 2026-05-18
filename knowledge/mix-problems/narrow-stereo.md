---
id: narrow-stereo
title: Narrow stereo image
tags: [mix-problem, stereo, width, diagnostic]
synonyms: [narrow, mono-sounding, "no width", "everything in the middle", flat stereo, "lacks width", centered, "small sounding", "no spread", claustrophobic, "all on top of each other"]
intent: diagnose-fix
related: [lack-of-clarity, muddy-mix, missing-low-end]
spv: []
---

## What producers mean
"Narrow" means the stereo field collapses toward the center — even though tracks are panned, the mix feels like it's coming out of a single small speaker between the monitors. The complaint is usually about *perceived* width: producers expect a modern mix to fill the space between the speakers and slightly beyond, and when it doesn't, they describe it as small, mono, or claustrophobic. Real cause is usually a combination of mono-recorded sources hard-centered, missing stereo content in the mids and highs, and no decorrelation between left and right.

## Diagnostic check
- Sum to mono with Utility (Width 0%) — if the mix barely changes, you have a stereo width problem, not a phase problem.
- Look at the Spectrum analyzer in stereo mode, or use a correlation meter — values pinned near +1 across the spectrum mean everything is center-correlated.
- Solo the busses: are reverbs, delays, and any "wide" elements actually stereo, or duplicated mono?
- Check pan positions in `listTracks` — is everything at C (center) or only within ±20%?

## Live 12 stock-device fix recipe
1. Use `listTracks` to inventory pan positions and identify mono vs stereo sources.
2. Pan mono elements decisively — rhythm guitars hard L/R, percussion at ±40–70%, backing vocals spread. Use `setDeviceParam` on Track Pan.
3. On mono synths/guitars, `loadDevice` a short Delay (1 ms L / 15 ms R, no feedback, 100% wet on a return) or use Haas-style Utility offset for instant width — but check mono compatibility after.
4. Add Chorus-Ensemble on pads and lead synths: Classic mode, Amount 30–40%, Rate slow (0.3–0.6 Hz) — stereo decorrelation without obvious modulation.
5. On reverb returns, insert Utility with Width 130–150% to push reverb tails wider than the dry signal.
6. Use a Mid/Side EQ Eight (M/S mode) on the master bus: gentle high-shelf +1.5 dB above 8 kHz on the Side channel only — adds air width without affecting mono content.
7. Confirm with mono check via Utility Width 0% — anything that disappears is phase-cancelling and needs different treatment.

## Common root causes
- Every track recorded mono and panned center by default.
- Reverb sends running in mono or with identical L/R.
- Bass and kick correctly centered, but mids and highs also centered with nothing claimed by the sides.
- Stereo synth presets that are actually mono with a stereo wrapper doing nothing.
- Over-aggressive mid/side processing that crushed the sides earlier in the chain.
- Headphone-only mixing — small speakers and headphones mask narrow-image issues.

## When to call it fixed
A/B in mono against the stereo version — the stereo version should feel notably bigger but the mono fold-down should still be balanced and clear. On a reference track at matched loudness, your mix should occupy similar perceived width. Walk away from the monitors a few feet; the mix should still feel spacious, not like a point source.
