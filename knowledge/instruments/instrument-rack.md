---
id: instrument-rack
title: Instrument Rack (layering and macros)
tags: [instrument, rack, layering, macros, container]
synonyms: [instrument rack, rack, layered instrument, multi-instrument, macros, key zones, velocity zones]
intent: shape-instrument
related: [drum-rack, wavetable, drift, operator, electric]
spv: []
---

## What it is
Instrument Rack is a container that holds any number of parallel instrument (or effect) chains, each with its own key zone, velocity zone, and chain selector. Eight Macro knobs sit at the top of the rack and can be mapped to any parameter on any chain, with custom curves and ranges per mapping. Racks are how Live producers build splits (different sound per range), layers (multiple sounds per note), and one-knob "performance" instruments where a single macro sweeps many parameters at once.

## When to reach for it
- Layering two or more instruments (e.g. Drift sub + Wavetable pluck + Operator bell sparkle) under one MIDI track
- Key splits — bass below C3, keys above
- Velocity splits — soft = pad, hard = pluck
- Building one Macro that controls a complete transformation (filter cutoff + reverb wet + saturation drive all sweep together)
- Templating signature sounds so they can be reused via User Library
- Wrapping a single instrument purely to expose Macros for live performance

## Key parameters that matter
- Chain List — each chain is one instrument with its own zone settings
- Key Zone — note range the chain responds to (and crossfade zone for smooth blending)
- Velocity Zone — velocity range the chain responds to (with crossfade)
- Chain Selector — a separate 0-127 zone that lets you select chains via a Macro
- Macro mappings — Map Mode → drag/right-click parameters into Macros, set Min/Max/Curve per mapping
- Hide/show Chain List, Devices, Macros for clean UI when handing the rack to another user

## Signature uses
"Mega lead" rack combining 3 synths into one Macro 1 = "Brightness", Macro 2 = "Width", Macro 3 = "Pluck Tail". Key-split bass/keys rack for one-track live setups. Velocity-layered piano with soft pad and hard EP. Chain-selector preset morphs.

## Live 12 stock recipes
- Layered Wide Lead: Chain 1 = Wavetable Supersaw, Chain 2 = Drift Saw +5 cents detune pan -25, Chain 3 = Operator FM Bell octave up level -12 dB. Macro 1 → Filter Cutoff on all three; Macro 2 → Unison Detune on Wavetable + Drift detune amount; Macro 3 → Operator level.
- Velocity-Split Piano: Chain 1 = Electric (Rhodes) velocity 0-90, Chain 2 = Operator FM Bell velocity 91-127 level -6 dB. Both chains crossfade 10 velocity steps.
- Key-Split Bass/Keys: Chain 1 = Bass device, key zone C1-B2; Chain 2 = Drift Pad key zone C3-C6. One macro on each chain's filter cutoff.

## Pitfalls
- Macro mapping ranges and curves are easy to forget; always test the full 0-127 sweep
- Multiple synths in one rack multiply CPU — freeze the track when not actively editing
- Crossfade zones on Key/Velocity reduce phasing but can also lose punch on drums
- Mapping a Macro to a parameter that's already automated breaks the automation; pick one source of control

## Related instruments
- Drum Rack — the sibling rack designed for per-pad drum playback
- Any Live instrument can sit inside an Instrument Rack; this is the universal container
