---
id: washed-out
title: Washed-out mix
tags: [mix-problem, reverb, depth, diagnostic]
synonyms: [washed out, drowning in reverb, swimming, too much verb, smeared, too much space, distant, cloudy, soup, foggy, blurry mix, no focus]
intent: diagnose-fix
related: [muddy-mix, sterile-mix, spacious-reverb, reverb-design]
spv: []
---

## What producers mean
A "washed-out" mix has too much reverb (and often too much delay) obscuring everything — transients lose definition, individual elements blur into a continuous ambient cloud, the mix lacks focus and forward energy. Distinct from "muddy" (low-mid buildup) and "dull" (high-end loss): washed-out is specifically a *time-domain* problem — wet tails extend past where the next sound begins, creating overlap soup. Common in ambient and shoegaze on purpose; a problem in pop, hip-hop, dance where transient clarity defines the genre. Producers say "drowning in reverb", "swimming", "pull it forward", "too much verb on everything".

## Diagnostic check
- Bypass all reverb returns at once. If the mix instantly snaps into focus and feels more energetic, you had too much wet.
- Check per-track send levels. Are most tracks sending at −10 dB or louder? That's often excessive.
- Solo dry stems vs full mix — if the dry mix sounds tight and the full mix sounds blurry, the difference is reverb/delay.
- Look at reverb decay times. **Decay > 3 s** on a fast-tempo track means each reverb tail bleeds into the next bar.
- Count active reverbs. Three or more reverbs running simultaneously usually compound into wash.

## Live 12 stock-device fix recipe
1. Audit reverb sends: `listTracks`, identify all `Reverb` and `Hybrid Reverb` instances. Aim to consolidate to **2 returns max** — one short (plate-style, decay 1.2 s) and one long (hall, decay 2.5 s).
2. Lower send levels: `setMixer` send levels down to **−18 to −15 dB** for most tracks. Reserve −10 dB or hotter for elements that need overt space (lead vocal, snare).
3. Tighten decay times: **Reverb** Decay Time **1.2–1.6 s** for the main return; only use 2.5+ s for the dedicated long send.
4. Carve the reverb returns: on each reverb return, `loadDevice` **EQ Eight** — HP at **250 Hz** (kills wash in the low-mids), LP at **8–10 kHz** (kills brittle reverb sparkle).
5. Sidechain duck the reverb: place a **Compressor** AFTER the Reverb on the return, `setSidechainSource` from the lead vocal or kick. Ratio **4:1**, threshold for **6–8 dB** ducking during phrases. The tail blooms in gaps, source stays dry.
6. Pre-delay for clarity: increase **Pre-delay** on reverbs to **30–50 ms** — separates the dry transient from the wet tail, restoring punch.
7. Replace some reverb with delay: a single 1/8 dotted **Delay** at 25% mix often delivers the spatial feel of reverb without the wash. Swap reverb for delay on rhythmic elements.
8. Mute or kill any insert reverbs — they prevent shared space and stack tails per track.
9. A/B with all returns muted vs at new levels. The new state should feel tighter and more focused while still having ambient depth.

## Common root causes
- Reverb on every track as an insert rather than a shared send.
- Send levels set by ear too late at night (loudness fatigue inflates send levels).
- Long decay times (3 s+) on fast-tempo material — tails overlap bar to bar.
- Multiple reverbs (plate + hall + room + chamber) all running together.
- No HP on the reverb returns, so low-mid wash dominates.
- Reverb on bass and kick adding bottom-end smear.
- Stacking reverb AND delay AND chorus, all wet, on the same source.

## When to call it fixed
Transients should snap. The mix should feel like elements occupy distinct positions in a shared space, not float together in fog. Bypass test of all reverb returns: muting them should make the mix sound drier and *less* good (you do want some space) — but not "wow, that's so much better". If the fully-wet mix is now only marginally wetter than dry, you've found the right amount.
