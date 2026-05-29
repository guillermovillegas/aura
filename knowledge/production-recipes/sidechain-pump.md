---
id: sidechain-pump
title: Sidechain pump (kick-ducked rhythmic compression)
tags: [mixing, sidechain, pump, dynamics, dance, low-end]
synonyms: [sidechain, pump, ducking, kick duck, pumping, sidechain compression, four-on-floor pump]
intent: shape-production-recipe
related: [pumping, sidechain-with-shaper-lfo, low-end-mono, glue]
spv: [pumping]
---

## Target sound
The classic house/techno/EDM "breathing" pump: the bass (or pads, or the whole mix bus) ducks on every kick and swells back in between, locking the low end to the groove and clearing space for the kick transient. The pump IS the rhythm.

## When to use
User asks to "sidechain the bass to the kick", "make it pump", "duck the bass under the kick", "add that pumping feel", "glue the low end to the kick". Apply to the track you want to duck (usually bass, pads, or a sub) — NOT the kick.

## Engineering rationale
- Low threshold + high ratio (8:1) so the kick triggers obvious gain reduction.
- Fast attack (~1 ms) clamps the instant the kick hits; medium release (~140 ms) governs how the level swells back — release length is the pump's "shape" and should roughly match the tempo (longer = slower breath).
- The compressor needs a TRIGGER: route the kick track as its sidechain input. The ops below configure the compressor's curve; the routing is a separate step (see below) because it's not a device parameter.

## Ops (executed in order on the target track)
1. loadDevice: class=Compressor
2. setDeviceParam: device=Compressor param=Threshold value=-20
3. setDeviceParam: device=Compressor param=Ratio value=8
4. setDeviceParam: device=Compressor param=Attack value=1
5. setDeviceParam: device=Compressor param=Release value=140

## After the recipe (REQUIRED for an actual pump)
- Route the kick as the trigger: call `setSidechainSource(trackIndex=<this track>, sourceTrackIndex=<kick track>)`. Without the routing the compressor only reacts to this track's own level — no pump.
- No-routing alternative (sample-free / no spare kick bus): an Auto Pan in volume mode synced to 1/4 fakes the pump by dipping the level on each beat. Less precise than true sidechain but needs no routing.

## Common pitfalls
- Applying it to the KICK instead of the bass — the kick should never duck itself.
- Release too long: the level never recovers and the bass disappears. Too short: a click/distortion artifact instead of a smooth swell.
- Forgetting the sidechain routing: a compressor with no external trigger does nothing rhythmic.
