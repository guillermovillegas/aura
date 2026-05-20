---
id: synthetic-drum-kit
title: Synthetic drum kit (zero samples — Operator per pad)
tags: [drum, synth, kit, sample-free, meta-recipe]
synonyms: [zero-config-kit, sample-free-kit, op-kit, no-splice-kit, synthesized-kit]
intent: shape-production-recipe
related: [pad-kick, pad-snare, pad-clap, pad-closedHat, pad-openHat, pad-crash, pad-ride, pad-tom, pad-perc1, pad-perc2]
spv: []
---

## Target sound
A complete 909/808-style drum kit assembled with ZERO samples. Each of the 10 canonical Drum Rack pads gets its own Operator instance, tuned with role-specific drum-synthesis params (sine + pitch envelope for kick/tom, noise + amp envelope for snare/hat/clap/cymbal, FM for metallic perc). Triggered with the standard pad MIDI map (kick=36, snare=38, ...), the kit produces audible drums on phone, laptop, and club speakers.

## When to use
- User asks for "drums" / "a kit" / "beat" AND findSample returns nothing AND no indexed sample folders are populated.
- User explicitly asks for "synthetic drums", "no samples", "drum synthesis", "from scratch drums".
- User has no Splice and the agent has already tried listLivePresets without a hit.

## How it works
This is a META-recipe. Calling `applySyntheticDrumKit({trackIndex})` triggers:
1. `buildDrumSynthKitV2(trackIndex, -1, "Operator")` — inserts a Drum Rack on the track if missing, then for each of the 10 canonical pads inserts a chain bound to the pad MIDI and drops a native Operator into that chain.
2. For each pad, the runtime then applies the matching `pad-<role>` recipe via the pad-context executor, which dispatches `loadDevice` / `setDeviceParam` against `live_set tracks T devices D chains C devices E` instead of the track-level path. The Operator is tuned in place; any auxiliary EQ Eight / Auto Filter / Saturator the pad recipe asks for is inserted into the same pad chain after the Operator.

## Pad coverage
| MIDI | Role        | Recipe slug      |
|------|-------------|------------------|
| 36   | kick        | pad-kick         |
| 38   | snare       | pad-snare        |
| 39   | clap        | pad-clap         |
| 42   | closedHat   | pad-closedHat    |
| 46   | openHat     | pad-openHat      |
| 49   | crash       | pad-crash        |
| 51   | ride        | pad-ride         |
| 45   | tom1        | pad-tom          |
| 50   | perc1       | pad-perc1        |
| 52   | perc2       | pad-perc2        |

## Why not "load a drum-rack preset and shape it"
- M4L V8 LOM can't reach `live_app browser`, so .adg drum-rack presets never come in pre-filled — they land as bare empty racks regardless of what listLivePresets shows on disk.
- Drum Synths (DS Kick etc.) are M4L devices; Chain.insert_device silently drops them.
- The reliable from-zero path is therefore: native Drum Rack + native Operator per pad + per-pad param shaping. That is what this recipe does.

## Caveats
- Operator parameter names ("Osc-A Volume Attack", "Noise On", "Pitch Env Decay") are best-effort from Live 12 LOM exposure. The pad-context executor's helper resolves params by case-insensitive substring match; failures are logged + skipped, NOT crashes.
- The kit's relative levels are tuned for a balanced mix at default pad velocities. If the user complains the kick is too loud or the hat is too quiet, set pad volumes individually rather than re-tuning the recipes.
- Adding a return-track reverb after applySyntheticDrumKit lifts the clap / crash significantly; consider doing this when the user wants a "lush" feel.

## Ops (this is the meta — handled by the applySyntheticDrumKit tool, NOT parsed line-by-line)
- invokeTool: name=buildDrumSynthKitV2 deviceClass=Operator
- forEachPad: recipe="pad-<role>" target=pad

Note: this recipe's Ops section is intentionally non-numbered so the production-recipes parser skips it. Orchestration lives in the applySyntheticDrumKit tool handler.
