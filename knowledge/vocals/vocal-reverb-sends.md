---
id: vocal-reverb-sends
title: Vocal Reverb Sends
tags: [vocal, reverb, space, sends, depth]
synonyms: [verb on the vocal, vocal reverb, vocal verb, throw it on a reverb, reverb bus, vocal space, predelay, plate on vocal, hall on vocal, ducked reverb, sidechain the verb]
intent: vocal-processing
related: [width-depth, doubling-stacking, ad-libs, reverb-character]
spv: [reverb@vocal, spacious@vocal, ducked-reverb@vocal]
---

## What producers mean
Routing vocals to a reverb **send** (rather than inserting reverb on the channel) lets you blend wet/dry independently, share one reverb across multiple vocals, and process the wet signal separately. Predelay separates the dry vocal from its reverb tail so the words stay intelligible. Sidechain-ducking the reverb under the dry vocal keeps the tail audible only between phrases — the modern pop trick that makes a vocal feel both big and present.

## Live 12 stock recipe
Basic reverb bus setup:
1. Use one of Live's **Return tracks**. `loadDevice` **Hybrid Reverb** or **Reverb** on Return A.
2. Choose algorithm: **Plate** for pop/rock leads (bright, dense tail), **Room** for intimate/dry tracks (short, natural), **Hall** for ballads and pads (long, lush). Hybrid Reverb's Convolution side gives realistic spaces; the Algorithmic side mimics classic plates/halls.
3. On the vocal track, raise **Send A** to taste — start around **−18 dB** and adjust.
4. Set the Return track's reverb **Dry/Wet to 100%** — the dryness is controlled by the send level, not the device mix, when working in send architecture.

Predelay (critical for intelligibility):
1. On the Reverb device, set **Predelay 30–80 ms** for lead vocals. Longer predelay = more separation between dry word and tail = more intelligible vocal even with a long reverb.
2. Tempo-sync the predelay if your reverb supports it (Hybrid Reverb does) — e.g., dotted-16th predelay at the song tempo lands the tail rhythmically.

EQ the reverb return:
1. Add **EQ Eight** after the reverb device on the Return.
2. High-pass at **250–400 Hz** so the tail doesn't mud the low mids.
3. Low-pass at **8–10 kHz** so reverb sibilance doesn't compound de-essing problems.
4. Optional: dip 400–600 Hz on the return to keep the reverb behind the lead in the mid range.

Sidechain ducking the reverb tail (modern pop default):
1. After the EQ on the Return, add **Compressor** with Sidechain enabled, Audio From the dry vocal track, **Pre FX**.
2. Ratio 4:1, threshold low, **3–6 dB GR** triggered by the dry vocal.
3. Attack 5–20 ms, Release **150–300 ms** — the reverb pumps down while the singer is singing and swells back up between phrases.
4. Result: huge reverb that never fights the dry lead. This is what almost every contemporary pop record does.

Multiple reverb sends — common pro setup:
- Return A: short Plate (predelay 20 ms, decay 0.8 s) for body.
- Return B: long Hall (predelay 60 ms, decay 3 s) for tail and depth on choruses.
- Send dry to A always; automate B up only on hook/chorus moments.

Aura: `loadDevice` on a Return track, `setDeviceParam` for predelay/decay, and `applySpv` "vocal reverb" to set up the dry-track Compressor sidechain ducking the return. Recommend the two-return architecture for users who say "I want the vocal big but present".

## When to use
Every released vocal benefits from at least one reverb send. Plates for energy, halls for size, rooms for realism. Multiple sends with automation for dynamic arrangement.

## When NOT to use
Tight, dry genres — modern trap and drill leads are often nearly bone-dry with just a slap delay. Insert reverbs on the channel instead of sends are fine for set-and-forget tracks but lose the shared bus benefit. Don't pile on long reverbs without predelay — the words smear and the verse becomes unintelligible. Avoid skipping the sidechain duck on long tails — without it the tail piles up under the next line and the mix gets murky.
