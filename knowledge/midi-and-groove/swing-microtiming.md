---
id: swing-microtiming
title: Swing and microtiming
tags: [midi, groove, swing, microtiming, feel]
synonyms: [swing percentage, mpc swing, shuffle, groove pool, 16th swing, 8th swing, swung hats, shuffle feel, dilla swing]
intent: midi-feel
related: [humanization, quantize-and-feel, velocity-layering]
spv: []
---

## What producers mean
Swing is the practice of delaying every other note in a subdivision — typically the off-16ths — by a percentage of the grid distance. **50% swing = straight** (no delay, mathematical grid). **54–58% = subtle shuffle**, the J Dilla / lo-fi feel. **62–67% = heavy swing**, classic MPC-60 and boom-bap. **75% = triplet swing**, where the swung note lands on the third of a triplet (the "swung 8ths" of jazz). Producers feel swing in their body — it's the difference between a hi-hat that drives and a hi-hat that bounces.

## How to do it in Live 12 stock
- **Live's Groove Pool** (View → Groove Pool, or hit Show/Hide Groove Pool):
  - Drag a groove from Live's stock **Swing and Groove** library (MPC-60, MPC-3000, Logic, Linn) onto the Groove Pool slot.
  - Set the **Groove** of any clip via the **Clip → Groove** dropdown.
  - **Timing** parameter (0–100%) controls how strongly the groove's timing template is applied.
  - **Quantize** parameter applies straight quantize before swing is applied.
  - **Random** adds humanization on top of swing.
  - **Velocity** parameter scales how much the groove's velocity template affects the clip's note velocities (negative values invert the dynamic).
  - Click **Commit** to bake the groove permanently into the clip's MIDI; otherwise it's applied non-destructively at playback time.
- **Swing without the Groove Pool** — in the Quantize dialog (Cmd/Ctrl+U), there's a **Swing** slider. Set quantize value to 1/16, swing 60%, hit OK. This bakes swing into selected notes.
- **Microtiming via MIDI Transform** (Live 12): the **Time Span** and **Time Warp** transforms let you push notes by a controlled offset along the grid — useful for back-beat snares pushed late by 8–15 ms (the "behind the beat" R&B feel) or hats pushed early by 5 ms (urgency, drum & bass).
- **Per-element microtiming on the drum bus** (no Groove Pool needed):
  - Insert **Utility** on the snare track, set **Delay** to +8 ms — snare now plays slightly behind the beat.
  - Insert **Utility** on a percussion track, set **Delay** to -5 ms — perc plays slightly ahead.
  - These per-track offsets stack with quantize/swing on the clips.
- **Common values by genre**:
  - Trap, drill, modern hip-hop: 50–53% (almost straight, very subtle)
  - Boom-bap, classic hip-hop: 60–66%
  - J Dilla / neo-soul: 55–58%, often with snare 10–20 ms late
  - House, techno: 50% (straight); some tech-house tracks use 52–54% for groove
  - Drum & bass: 50%, sometimes negative swing (hat ahead of grid)
  - Jazz / shuffle blues: 67–75% (triplet feel)
- Apply groove with **applyGroove(track, groovePoolSlot)** or via setting the clip's groove field. Then iterate on the **Timing** % until the drums lock with the rest of the session.

## When to use
Drums, bass, keys, any rhythmic part that needs human or genre-specific feel. Essential to nail per-genre — wrong swing = wrong genre.

## When NOT to use
Don't swing pads, sustained leads, or melodic phrases where every note is on a downbeat. Skip on techno where the aesthetic is locked-grid precision. Don't apply heavy swing to material recorded against a click — you'll fight the original feel.
