---
id: reverb-design
title: Reverb Design
tags: [effects, reverb, space, depth]
synonyms: [more space, ducked reverb, gated reverb, big room, hall, plate, ambience, verb, wash, tail, predelay, decay]
intent: shape-effect
related: [spacious-reverb, far-distant, vocal-reverb-sends, washed-out]
spv: [spacious@depth, dry@depth, ambient@depth, gated@reverb]
---

## What producers mean
Reverb is the perceived space around a source. "More space" usually means longer decay or a bigger algorithm; "ducked reverb" means the tail is sidechained down while the dry signal plays so the source stays intelligible; "gated reverb" is the 80s snare trick where a long reverb tail is hard-cut by a gate for a tight, punchy slam. The four parameters that matter most are pre-delay (separation between dry and wet), decay (how long the tail lasts), size (room dimensions / density), and mix (wet/dry balance). Engineers think in terms of intention: glue, depth, special-effect throw, or genre-defining color (plate on snare, hall on strings).

## How to achieve it in Live 12 stock devices
General reverb send (always-on glue space):
1. Create return track, `loadDevice` **Reverb**. Set Decay Time **1.4–2.0 s**, Pre-delay **15–30 ms**, Size medium, Diffusion Network on.
2. **EQ Eight** before Reverb on the return: high-pass at **200 Hz**, low-pass at **8–10 kHz** — keeps the tail from muddying the low end or hissing on top.
3. Use `setMixer` to send individual tracks at −20 to −12 dB.

Big lush hall:
1. `loadDevice` **Hybrid Reverb**, algorithm side **Hall**, convolution side a long IR. Decay **3.5–6 s**, Pre-delay **40–60 ms**, Mix on the return at 100% wet.
2. Add **Utility** with Width 130% after the Reverb for extra spread.

Plate on snare/vocal:
1. **Reverb**, algorithm Plate equivalent — High Cut **5 kHz**, Decay **1.2–1.6 s**, Pre-delay **20 ms**, Diffusion high.

Ducked reverb (vocal stays present, tail blooms in gaps):
1. Send vocal to a reverb return. `setSidechainSource` on a **Compressor** placed AFTER the Reverb on the return — sidechain key from the dry vocal track.
2. Ratio **4:1**, threshold so reverb ducks 6–10 dB during phrases, attack 5 ms, release 200 ms.

Gated reverb (80s snare):
1. Insert **Reverb** on the snare, Decay **1.8 s**, Mix 40%.
2. Follow with **Gate** (or use a `Multiband Dynamics` upward-expansion trick). Threshold tight, hold 120 ms, release 5 ms — chops the tail dead.

Producer phrasing → parameter map:
- "More space" → raise Decay Time and send level.
- "Pull it back" → increase Pre-delay and lower Size.
- "Tighter" → shorter Decay (0.8–1.2 s), High Cut earlier.
- "Bigger" → Hybrid Reverb Hall, longer Decay, longer Pre-delay.

Aura: `applySpv` "spacious vocal" loads the standard hall return at −15 dB; `applySpv` "ducked reverb" wires the sidechain Compressor automatically.

## When to use
Anytime a source feels glued to the speaker with no acoustic context. Vocals, snares, leads, plucks, piano. Sends are the rule, not inserts — insert reverbs eat individual track headroom and prevent shared space across the mix.

## When NOT to use
On bass and kick (mud, phase issues), on already-roomy live recordings (compounds and washes), on rapid percussive elements that need to stay tight. If the mix already feels distant or washed out, pull reverb returns down before reaching for EQ.
