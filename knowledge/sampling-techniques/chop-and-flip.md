---
id: chop-and-flip
title: Chop and flip
tags: [sampling-technique, chopping, hip-hop, resequencing]
synonyms: [chop the sample, flip a sample, slice and rearrange, sample flip, rearrange the chops, sliced loop, repitched chops, chopped soul]
intent: sampling-technique
related: [vinyl-sampling, granular-resampling, resampling]
spv: []
---

## What producers mean
"Chop and flip" is taking a recorded phrase — a soul vocal, a horn stab, a jazz piano lick — slicing it into small pieces, and reordering or repitching those pieces into a new musical idea. The original phrase is the source; the flip is the new arrangement. Producers distinguish "chop" (cut into pieces, often playable) from "flip" (the creative resequencing) — you can chop a sample without flipping it, but a real flip implies the source is no longer recognizable as the original phrase order.

## How to do it in Live 12 stock
- Drop the source audio onto an audio track (use **dropSample** or drag from Browser). Warp it so transients line up to the grid — right-click the clip, **Warp From Here (Straight)** if the source is in time, or manually drag warp markers onto downbeats for a free-tempo phrase.
- Right-click the clip → **Slice to New MIDI Track**. Choose slicing by **Warp Markers**, **Beat (1/8 or 1/16)**, or **Transients**. Live builds a Drum Rack with each slice on a pad and an empty MIDI clip — every chord/hit is now a playable pad.
- For pitched chops, drop the source onto **Simpler** instead, switch to **Slice** mode, slice by transient or beat division, then play the slices via MIDI. Use **createMidiClip** and **writeMidiNotes** to write the flip pattern.
- Repitch chops via the Drum Rack pad's **Simpler → Transpose** (semitones) and **Detune** (cents). Pitch up 5–7 semitones for the classic Kanye/J Dilla chipmunk soul; pitch down 3–5 semitones for darker, heavier flips.
- Resequence: write a new pattern that hits the chops out of order. Common flip moves — play the chord on beats 1 and 3 instead of every bar, stutter one syllable on the offbeat, hold the tail chop for two bars as a pad.
- Quantize the MIDI loosely (50–80%) so the flip feels played, not robotic. Add **groove** from the Groove Pool (MPC swing 63%) for boom-bap feel.
- Layer your own drums underneath; the chop is the melodic ID, the drums make it your beat.

## When to use
Sample-based hip-hop, lo-fi, soul flips, future-beat productions, any time you want to repurpose existing musical material into a new composition.

## When NOT to use
Skip when the source is a one-shot or single hit — there's nothing to slice into musical fragments. Skip on cleared commercial samples where the artistic value is hearing the original phrase verbatim; in that case loop and process, don't dismember.
