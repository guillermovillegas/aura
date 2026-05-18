---
id: automation-curves
title: Automation curves and shapes
tags: [automation, curves, bezier, shapes]
synonyms: [bezier handles, exponential automation, s-curve, linear automation, logarithmic curve, smooth automation, automation shape, curve handles]
intent: apply-automation
related: [volume-rides, filter-sweep-design, parameter-modulation]
spv: []
---

## What producers mean
The shape of an automation line between two breakpoints is as important as the points themselves. A volume fade from 0 dB to -inf over 8 bars sounds different as a **linear** ramp (drops fast at first, perceptually) vs an **exponential** ramp (perceived as even throughout) vs an **S-curve** (slow start, fast middle, slow end). Live 12 added Bezier handles to every automation segment, so producers no longer need to fake curves with extra breakpoints. Choosing the right curve shape is the difference between an automation move that feels musical and one that feels mechanical.

## How to do it in Live 12 stock
- **Drawing curves** in Live 12:
  - Place two breakpoints on an automation lane.
  - Hover the segment between them — a small middle handle appears.
  - Drag the handle up/down → the segment becomes a curve.
  - Drag up = concave (curve bulges up); drag down = convex (curve bulges down).
  - Cmd/Ctrl+click the handle to reset to linear.
- **Linear** (no curve handle):
  - Equal change per unit time. Math-correct, but perceptually mismatched for log-scaled parameters (pitch, frequency, dB).
  - Best for: dry/wet wet sends (linear is fine perceptually), pan automation, simple parameter ramps.
- **Exponential** (concave curve, bulges up early or down late depending on direction):
  - For *falling* values (e.g., volume fade-out): start drops slowly, then accelerates → matches log-perception so the fade sounds even.
  - For *rising* values (e.g., filter cutoff opening): starts slowly, then accelerates → "lifts off" feel.
  - Best for: volume fades, filter sweeps, pitch rises, reverb wet ramps.
- **Logarithmic** (convex curve, opposite of exponential):
  - Fast start, slow finish → "lands gently" or "starts decisively".
  - Best for: filter sweeps coming *into* a section that should settle, vocal ride that punches early then holds.
- **S-curve** (requires intermediate breakpoint):
  - In Live 12 you can fake S-curves by adding a midpoint breakpoint and pulling the two half-segments in opposite directions (one concave, one convex).
  - Best for: smooth slow-fast-slow transitions; tempo changes; long crossfades between sections.
- **Stepped automation** (no curve, instant jumps):
  - Hold Cmd/Ctrl while clicking to place breakpoints with no interpolation, or use right-click → **Hold Mode**.
  - Best for: program changes, on/off switches (delay feedback dropout, FX bypass).
- **Snap behavior** while drawing:
  - Hold Shift while dragging a breakpoint to constrain to grid.
  - Cmd/Ctrl temporarily disables snap for sub-grid precision.
- **Real-world curve choices**:
  - 8-bar volume fade-out at song end: exponential.
  - Filter sweep into a drop: exponential rising, with final 1/4 bar curve forced near-linear so the landing point is precise.
  - Tempo ritardando: S-curve so the slowdown feels organic.
  - Sidechain pump replacement via LFO custom shape: S-curve descent, exponential return.
  - Reverb send swell across a breakdown: linear or slight exponential.
- **Test** by ear with the loop running. The right curve is the one that sounds *invisible* — listeners shouldn't notice the automation is happening, just feel the result.

## When to use
Any automation envelope with more than 2 bars between breakpoints. Long automations always sound more musical with a curve than as linear ramps.

## When NOT to use
Skip curves on very short automations (under 1/4 note) — linear is fine; the ear can't distinguish curve shape at that scale. Skip on instant parameter changes where you want a hard step.
