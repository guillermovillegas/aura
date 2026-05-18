---
id: quantize-and-feel
title: Quantize and feel
tags: [midi, groove, quantize, feel]
synonyms: [snap to grid, lock to grid, quantize amount, quantize strength, partial quantize, fix the timing, tighten up, loose quantize]
intent: midi-feel
related: [humanization, swing-microtiming, note-length-articulation]
spv: []
---

## What producers mean
Quantize moves notes onto a chosen grid (1/16, 1/8 triplet, etc.). Hard quantize at 100% snaps every note to the nearest grid point — perfectly tight, often perfectly stiff. Partial quantize (50%, 75%) pulls notes toward the grid by a percentage of their offset, preserving some of the played feel while cleaning sloppy timing. Producers reach for quantize when a recorded part is too loose to land in the pocket; they avoid 100% on parts where the human feel is the point. Knowing when to quantize and how hard is one of the core craft skills.

## How to do it in Live 12 stock
- **Quantize dialog** (Cmd/Ctrl+U with notes selected, or Cmd/Ctrl+Shift+U to repeat last settings):
  - **Quantize To**: pick the grid (1/16 is the default for most modern productions; 1/8 for ballads/slower; 1/16T for triplet hats; 1/32 for fast runs).
  - **Amount**: 0% = no change, 100% = snap fully. 50% pulls each note halfway toward its grid point, preserving original feel. 75% is the sweet spot for "tighten without flattening".
  - **Swing**: built into the dialog. See swing-microtiming.md.
  - **Start / End / Length**: check Start for most cases. Check End if you want note-ends to align too. Length re-fits note duration to grid.
- **Quantize → Record** in real-time:
  - Top toolbar **Record Quantization** dropdown — set to 1/16 or 1/8 to auto-quantize incoming MIDI as you play. Set to **None** to record raw timing for later cleanup.
- **Per-track quantize via Groove Pool**:
  - Drag a groove with **Quantize 100%** + **Timing 100%** for a "snap to groove" effect that combines grid + swing in one step.
- **Quantize ranges by part type**:
  - **Hi-hats / shaker / techno percussion**: 100% to 1/16. The aesthetic is locked.
  - **Kick / snare**: 90–100% to 1/16. Tight, but tiny offsets (1–3 ms) survive.
  - **Bassline**: 70–90% to 1/16 if recorded; 100% if programmed.
  - **Piano / keys**: 30–60% to 1/8. Preserve the played feel.
  - **Vocal MIDI / lead melodies**: usually no quantize. If used, 20–40% at most.
  - **Trap hi-hat rolls / 1/32 rolls**: 100% to the smallest subdivision used. Roll articulation depends on perfect grid.
- **Quantize and groove together**: bake quantize first (selects → Cmd/Ctrl+U), then apply Groove Pool feel on top. Order matters — if you apply groove then quantize, you remove the groove.
- **Re-quantize after editing**: if you've shifted notes around, run quantize again before bouncing/freezing. Sloppy MIDI quantized at 100% still sounds clean; quantized at 0% with the original sloppy timing still sounds sloppy.
- **Quantize length** separately from start: select notes, Quantize dialog with **Length** checked only, value 1/16, applies just to durations. Useful for cleaning ragged note-offs on chords.

## When to use
Whenever the recording or programming has timing problems that detract from the part. Always before bouncing/printing a part you'll commit to. As a final tightening pass on drums before mixing.

## When NOT to use
Skip on parts where the feel is the value — live drums, jazz piano, expressive vocal MIDI. Skip the 100% snap on anything organic. Don't quantize humanization back out of a part you just humanized.
