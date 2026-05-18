---
id: layering-stacking
title: Layering and Stacking
tags: [arrangement, layering, sound-design]
synonyms: [layer, stack, double, doubling, thicken, beef it up, fatten, fatter, more weight, reinforce, two of them, harmonize, octave up, octave down]
intent: shape-arrangement
related: [dynamic-arrangement, removing-elements, brightness-air, presence-clarity]
spv: [layer@arrangement, stack@arrangement, double@arrangement, thicken@arrangement]
---

## What producers mean
"Layer", "stack", "double" all mean adding another sound on top of an existing one to make it thicker, wider, or more weighty. "Double the vocal" usually means record/duplicate it and pan slightly. "Layer the kick" means stack a second kick (often a sub kick under a punchy top kick). "Beef it up" or "fatten" is non-specific — could mean layering, sub-octave, or harmonization depending on the source.

## How to achieve it in Live 12 stock devices
- Duplicate the track: right-click track header -> Duplicate (or Cmd/Ctrl+D). Preserves all clips, devices, and automation.
- For a kick layer: duplicate the kick track, swap the sample in the Drum Rack pad for a complementary one (sub kick under a tight transient kick). High-pass the top layer at ~80 Hz, low-pass the sub layer at ~120 Hz to avoid mud.
- For a vocal double: duplicate the track, pan original ~15 L and double ~15 R. Use Live's Tuner to confirm pitch match, or use a slight detune via Pitch Shifter device (+/- 5 cents).
- For melodic layering: duplicate the MIDI track, change the instrument preset (e.g., add a sine sub an octave below a saw lead), keep MIDI identical.
- Use a Track Group (Cmd/Ctrl+G) to bus the layered tracks together for shared processing.
- For instant width on a single track, use Live's Utility device with Width 130-150%, or duplicate and apply small Track Delay (10-20 ms) for a Haas effect — but watch mono compatibility.

## When to use
Use when a sound feels "thin", "weak", "small", or "doesn't cut through". Especially effective on kicks, basses, leads, and lead vocals.

## When NOT to use
Do not layer when the mix is already crowded — adding tracks without removing frequency space causes mud and phase issues. Check mono summing before committing wide doubles.
