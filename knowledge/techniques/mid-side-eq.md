---
id: mid-side-eq
title: Mid/Side EQ
tags: [technique, eq, stereo, width]
synonyms: [M/S EQ, mid-side equalization, stereo EQ, center/sides EQ, sum/difference EQ]
intent: apply-technique
related: [m-s-processing, frequency-carving, wide-spacious, focused-center]
spv: [wide@mix, center@vocal, airy@sides]
---

## What producers mean
Mid/Side EQ lets producers tone-shape the **center** of a stereo image separately from the **sides**. Common moves: cut mud in the mid channel to clear the vocal, boost air on the sides to widen without affecting the lead, high-pass the sides below 120 Hz to keep bass mono and punchy.

## How it works
A stereo signal can be decoded into Mid (L+R, the mono center) and Side (L-R, the difference — everything panned away from center). EQ each channel independently, then re-encode back to stereo. The result: surgical control over where in the stereo field your EQ moves land.

## How to do it in Live 12 Suite
1. Insert **EQ Eight** on the target track (bus, master, or stereo source).
2. At the bottom-left of EQ Eight, click the **Edit** mode selector → choose **M** (Mid) or **S** (Side). Live's EQ Eight has native M/S — no decoder needed.
3. Make your moves on the chosen channel, then switch to the other channel and repeat.
4. Common moves:
   - **Mid HPF 30-40 Hz** + small dip 200-400 Hz to clean center mud.
   - **Sides HPF 100-150 Hz** to keep low end mono and tight.
   - **Sides shelf +2-3 dB @ 10 kHz** for air and width without brightening the vocal.
   - **Mid dip 2-4 kHz** if the vocal is fighting cymbals — opens space without dulling the sides.
5. Use **loadDevice** to insert EQ Eight, then **setDeviceParam** to set each band's frequency/gain/Q. The M/S edit-mode toggle is exposed as a device parameter.

## When to use
Mix bus and mastering work; making a vocal sit without dulling the whole mix; widening hats/reverb tails; keeping low end mono on a bus that has stereo content.

## When NOT to use
Mono sources — there are no "sides" on a mono track, so M/S is meaningless. Also skip on a single instrument that doesn't have meaningful stereo content; a normal stereo EQ is simpler.

## Common mistakes
- Big side boosts in the low-mids → phasey, hollow center that collapses to mono badly.
- Forgetting to check **mono compatibility** after M/S moves. Always sum-check.
- Confusing "Mid" with "Mids" (the frequency range). Mid = center channel, not midrange.
- Using huge Q boosts on the side channel — sides are mathematically fragile and weird boosts pump unnaturally.
