---
id: recorded-de-essing
title: Recorded de-essing — preventive vs corrective
tags: [vocal-tracking, sibilance, de-essing, recording]
synonyms: [sibilance at the source, preventive de-ess, off-axis mic, baked-in sibilance, harsh S on the take, tame S before tracking, S problem]
intent: vocal-tracking
related: [mic-technique, vocal-cleanup-breaths-clicks, recorded-de-essing]
spv: []
---

## What producers mean
There are two ways to handle sibilance: catch it at the source while tracking (preventive — mic placement, capsule angle, light analog de-ess on the way in) or fix it later with a dynamic processor (corrective — the standard mix-time de-ess chain). This file covers the tracking side. The producer says "the S's are baked in", "she's spitting on the consonants", or "let's de-ess before it hits tape" when they want the preventive approach.

## How to do it in Live 12 Suite
Preventive workflow before pressing record:
1. **Capsule angle** — point the mic 10–20° off-axis from the mouth. Sibilance is highly directional; rotating the capsule slightly away nulls the harshest energy at the source. This costs nothing and helps every singer.
2. **Distance** — sibilant singers benefit from 8–12 inches instead of 4–6. Up close, the high-frequency content is exaggerated by the same proximity geometry that boosts low end.
3. **Pop filter** — doubles as a slight HF diffuser. A nylon pop filter rolls off a hair of top-end; a metal one doesn't. For severely sibilant singers, the nylon pop filter is the better choice.
4. **Mic choice** — if available, swap a bright condenser (e.g. Neumann U87, AKG C414) for a darker dynamic or ribbon (SM7B, Royer R-121). Aura can't change mics but should suggest it.

Light de-essing during input monitoring (NOT printed to tape):
1. `armTrack` with monitoring set to Auto. Insert **Multiband Dynamics** on the input chain — but only on the monitor return, not the recorded signal. The producer wants the dry signal recorded so they have full control downstream.
2. In Live, the typical pattern is: record dry to the clip, but route a parallel send to a return track with the de-esser for headphone monitoring only. This is fiddly and many engineers skip it.

Corrective workflow on a take that already has hot S's:
1. **Clip-gain the worst syllables** down 2–3 dB. This is the most surgical fix and costs no plugin headroom.
2. Then apply the standard de-essing chain (see `de-essing` in the `vocals/` category). Multiband Dynamics in the 5–9 kHz band with 3–6 dB reduction, fast attack, 40–80 ms release.
3. If a take has a single "killer S" that survives all of the above, automate an EQ Eight notch (-6 dB at the offender, Q=8) just for that syllable using clip envelopes.

Tracking-stage decision: dry-record every time, but flag during tracking whether the take has manageable or unmanageable sibilance. Unmanageable means re-track with adjustments — no plugin chain fully rescues a take that's mostly hiss.

Aura tools: `armTrack` to record dry, `loadDevice` Multiband Dynamics if monitoring through a de-esser is wanted, and `setDeviceParam` for the band threshold.

## When to use
Singers with naturally sibilant delivery, bright condenser mics, sessions where the chain will use heavy saturation or air-band EQ (both exaggerate S's). Preventive is always cheaper than corrective.

## When NOT to use
Don't bake de-essing into the recorded signal — keep the dry signal pristine. Don't over-engineer mic technique for a singer who isn't sibilant; you'll dull a vocal that didn't need taming.
