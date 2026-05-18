---
id: velocity-layering
title: Velocity layering and mapping
tags: [midi, groove, velocity, sound-design]
synonyms: [velocity to filter, velocity zones, velocity split, velocity crossfade, dynamic velocity, velocity mod, key tracking velocity]
intent: midi-feel
related: [humanization, swing-microtiming, drum-sample-layering]
spv: []
---

## What producers mean
Velocity layering is using a note's MIDI velocity to do more than just control loudness — mapping velocity to filter cutoff, sample selection, aux send level, or modulation depth so quiet notes sound different in *character*, not just quieter. The classic example: a real piano's quiet notes are darker and warmer; loud notes are brighter and harder. A velocity-mapped sampler can mimic this. In drum kits, velocity selects between a soft hit sample and a hard hit sample (round-robin or layered) so repeated hits don't sound identical.

## How to do it in Live 12 stock
- **Velocity → filter cutoff** (synth dynamics):
  - On **Operator**, **Analog**, or **Wavetable**, locate the **Velocity** modulation amount on the filter. Set Velocity to **+30 to +60** on the filter cutoff. Now soft notes are darker, loud notes are brighter — instant dynamic life.
  - On **Wavetable**, use the Mod Matrix: source **Velocity**, destination **Filter 1 Freq**, amount +40%.
- **Velocity → amp envelope** (default behavior + extension):
  - All Live synths route velocity to amp by default. Increase **Velocity** on the amp envelope to +50% for more dynamic response; reduce to 0% for compressed/fixed dynamics (techno bass, for instance).
- **Velocity → sample selection in Drum Rack / Instrument Rack**:
  - Open the rack's **Chain Selector** view. Each chain has a velocity range. Set Chain 1's velocity zone to 1–63 (soft hits), Chain 2 to 64–127 (hard hits). Different samples now play depending on velocity.
  - For smoother transitions, overlap the zones (Chain 1: 1–80, Chain 2: 60–127) with a fade — Live crossfades within the overlap region.
- **Velocity → aux send**: insert **Velocity** MIDI effect → followed by a script-route, or use **Max for Live MIDI Tools** (Suite) to map velocity to a send level. Quick path: have velocity drive a Wavetable's Mod Matrix that targets the dry/wet of an effect chain.
- **Velocity contour on arps**: in **Arpeggiator** MIDI effect, set **Velocity Decay** so each successive note in the arp is slightly softer — emulates the natural fade of a real performer's accents.
- **Inverse velocity** (loud = darker, for resonant or aggressive textures): set the velocity-to-filter modulation amount to **negative** (-30). Loud notes close the filter; useful for filter-screaming acid bass leads where harder presses are darker, not brighter.
- **Round-robin via velocity humanization**: humanize velocity ±15 and set up 3 chains across the velocity range. Even on a fixed pattern, you get organic variation across hits.
- Bake velocity changes via **MIDI Transform → Velocity** with **Random** or **Curve** to draw a velocity contour across selected notes (crescendo, decrescendo, accent every 4th).

## When to use
Any sampled instrument that should respond dynamically (piano, drums, keys, guitars). Synths where you want playing dynamics to feel responsive instead of flat. Drum programming where repetitive notes (16th hats, snare rolls) need variation to avoid machine-gun effect.

## When NOT to use
Don't velocity-modulate sustained pads or drones — velocity is set once at note-on and won't continue to control sound during sustain (use aftertouch or modulation wheel instead). Skip on parts where the producer specifically wants flat, fixed dynamics (techno, hard-locked synth bass).
