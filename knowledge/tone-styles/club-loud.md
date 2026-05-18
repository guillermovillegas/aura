---
id: club-loud
title: Club loud
tags: [tone-style, club, loud, dance, master]
synonyms: [club loud, festival loud, big room, peak loud, mastered for clubs]
intent: shape-tone
related: [dnb-tech, 90s-rave, modern-pop-glossy, drill-808]
spv: []
---

## What it sounds like
Thick, dense, dynamically squashed but punchy. Kick and bass cut through a loud system. No headroom but no obvious clipping. The mix translates from headphones to a large PA without losing weight.

## Reference tracks/artists
Modern Drumcode releases, ANNA, Charlotte de Witte, FISHER club edits, Big Room main-stage records.

## The chain (in order)
1. Glue Compressor — Ratio 4:1, Attack 0.3 ms (fastest), Release 0.1 s, Threshold for ~2 dB GR, Makeup auto. Catches transients.
2. Drum Buss — Drive 3 dB, Crunch 15%, Boom off (unless bus is just drums), Transients +0.2, Compressor on. Adds bus glue.
3. Multiband Dynamics — all three bands set to upward compression below threshold, +1.5 dB lows, +1 dB mids, +1.5 dB highs. Density without harshness.
4. EQ Eight — gentle high shelf +1 dB @ 12 kHz, low shelf +0.5 dB @ 80 Hz.
5. Limiter — Ceiling -0.5 dB, Lookahead 3 ms, Release "Auto", aim 3-4 dB GR on peaks.

## When to apply
On drum bus, full mix bus, or the master when target is club/festival loudness. Trigger phrases: "louder", "club ready", "festival", "big room", "needs more weight", "translate to a PA".

## Common pitfalls
- The Limiter alone cannot do this — needs upstream compression to feed it correctly
- Drum Buss on a full mix can over-emphasise drums; bypass Boom and lower Drive
- Multiband upward mode can squash dynamics into a wall — leave one band at unity if mix feels flat
- Ceiling at 0 dB risks inter-sample peaks; -0.5 dB is safer for codecs
