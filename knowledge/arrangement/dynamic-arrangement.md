---
id: dynamic-arrangement
title: Dynamic Arrangement (Builds, Drops, Breakdowns)
tags: [arrangement, structure, energy]
synonyms: [build, build-up, riser, drop, breakdown, break, intro, outro, verse, chorus, hook, bridge, switch up, section change, energy curve, dynamics]
intent: shape-arrangement
related: [layering-stacking, removing-elements]
spv: [build@section, drop@section, breakdown@section, riser@build]
---

## What producers mean
"Needs a build" = the section before a drop should rise in energy (filter sweeps, snare rolls, risers, increasing density). "Drop" = the highest-energy section, usually after a build, where the main hook/beat hits hardest. "Breakdown" = stripped-back section, often after a drop, to reset energy. "Switch up" = abrupt section change. Producers think in 8/16/32-bar blocks and expect arrangement help to respect those boundaries.

## How to achieve it in Live 12 stock devices
- Work in Arrangement View (Tab to switch from Session). Identify section boundaries on the bar ruler.
- For a build (typically 8 or 16 bars before a drop):
  - Add a riser: Operator or Analog with a sawtooth, automate filter cutoff opening from low to high across the build, automate pitch up an octave.
  - Add a snare roll: place a snare hit, then use the MIDI clip's note repeat or duplicate notes in increasing density (8ths -> 16ths -> 32nds).
  - Automate a high-pass filter on the drum bus rising from 20 Hz toward ~800 Hz to thin the low end.
  - Automate reverb send up; cut all elements at the last beat for a one-bar silent gap before the drop.
- For a drop: ensure all main elements (kick, bass, lead, percussion) enter on bar 1 of the drop section. Use locators to mark it.
- For a breakdown: mute/remove kick and bass, keep melodic elements, often add a long reverb or vocal chop.
- Use Arrangement Locators (Ctrl/Cmd+L or right-click the scrub bar) to label INTRO / BUILD / DROP / BREAKDOWN.

## When to use
Use when the producer says the track is "flat", "doesn't go anywhere", "needs a moment", or names a specific section that's missing. Also when arranging from a loop into a full track.

## When NOT to use
Do not impose EDM build/drop logic on genres that don't use it (ambient, lo-fi, jazz, most hip-hop). Match dynamics to the genre's actual structural conventions.
