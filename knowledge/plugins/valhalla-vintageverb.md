---
id: valhalla-vintageverb
title: Valhalla VintageVerb (3rd-party coloured reverb)
tags: [plugin, equivalent, reverb, space, character]
synonyms: [vintageverb, vintage verb, valhalla, valhalla vintageverb, valhalla reverb, the valhalla reverb, coloured reverb, lo-fi reverb plugin, 80s reverb]
intent: translate-plugin
related: [reverb-color, plate-reverb, hall-reverb, modulation, predelay, decay-time]
spv: []
---

## What producers mean
"Use VintageVerb" means a coloured, character-rich reverb — 80s digital hardware emulation with selectable modes (Hall, Plate, Room, Chamber, Cathedral, etc.) and three "color" modes (1970s lo-fi, 1980s warm-but-clean, Now hi-fi). Producers reach for it on vocals, snares, synths, and as a send reverb when they want a distinct vintage character rather than a transparent space. Distinct from algorithmic-but-clean reverbs (Lexicon, Live's Reverb on default) and convolution reverbs (room IRs).

## Live 12 stock equivalent
**Closest match:** Hybrid Reverb (for high-quality algorithm-plus-IR work, post-Live 11). Reverb (the classic device) for simpler / more aggressive coloration. Both benefit from EQ Eight and Saturator after for the "vintage" character.

Concrete recipes:
- **'80s plate on a snare** (VintageVerb 1980s Plate): Hybrid Reverb, Algorithm = Plate, Decay 1.2-1.8 s, Predelay 20-40 ms. Add EQ Eight after the reverb with HP at 200 Hz and a high shelf cut at 10 kHz (-3 dB) to mimic the bandwidth-limited 80s feel.
- **Lo-fi 70s hall on vocals** (VintageVerb 1970s Hall): Hybrid Reverb, Algorithm = Hall, Decay 2.0-2.8 s. Follow with Saturator (Soft Sine, 3 dB drive) and EQ Eight rolling off above 8 kHz and below 200 Hz. The roll-off + saturation is the "vintage" character.
- **Lush 80s synth chamber** (VintageVerb Chamber, Now mode): Hybrid Reverb, Algorithm = Chamber or use the Convolution side with a chamber IR. Decay 1.5-2.2 s. Light Chorus-Ensemble before the reverb on the send for that wide 80s synth shimmer.
- **Modulated decay tail** (VintageVerb's chorus-on-tail): Hybrid Reverb's modulation depth (or in the legacy Reverb device, the Chorus section). Increase modulation slightly for the slight pitch-wobble on long tails.
- **Cathedral / long ambient**: Hybrid Reverb, Hall algorithm, Decay 4-8 s, low diffusion, HP at 400 Hz to keep the low end out of the wash.

## When to recommend Live's tool instead of the plugin
Hybrid Reverb is genuinely modern and capable. For most production needs — snare plate, vocal hall, send reverb — Hybrid Reverb + post-EQ + post-Saturator gets you a vintage-flavored result. Tell the producer: "Hybrid Reverb covers the algorithms; the 'vintage' part is bandwidth-limiting and saturation, which you add after."

## When NOT to translate
VintageVerb's specific **mode-character interactions** — the way its 70s mode introduces particular artifacts that producers love — are sample-level fingerprints that don't reproduce exactly in Live. If the producer is using VintageVerb as a signature creative effect (not just "a reverb"), acknowledge: "VintageVerb has a specific coloration Hybrid Reverb doesn't exactly match. Closest in Live is Hybrid Reverb plus Saturator plus bandwidth-limiting EQ — a useful starting point, not a one-for-one." Offer that and let the producer A/B.
