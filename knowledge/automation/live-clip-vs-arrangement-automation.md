---
id: live-clip-vs-arrangement-automation
title: Clip vs arrangement automation
tags: [automation, clips, arrangement, workflow]
synonyms: [clip envelope, arrangement automation, session automation, clip automation, modulation envelope, automation override, automation layering]
intent: apply-automation
related: [automation-curves, macro-controls, parameter-modulation]
spv: []
---

## What producers mean
Live offers two places to write automation: **inside a clip** (Session or Arrangement clip envelopes that loop with the clip) and **on the arrangement timeline** (a linear envelope spanning the song). Clip envelopes are loop-relative — every time the clip plays they replay from the start. Arrangement automation is timeline-absolute — it runs once, at the times you drew it. Knowing which to use determines whether a filter sweep repeats every 2 bars (clip) or sweeps once across an 8-bar build (arrangement). Both can coexist on the same parameter; arrangement automation overrides clip envelopes unless you re-enable.

## How to do it in Live 12 stock
- **Clip envelope** (in Session View clip or Arrangement clip):
  - Open the clip in the Clip View pane at the bottom.
  - Click the **Envelope** box (small E icon) to expand envelope view.
  - Choose **Device** + **Parameter** from dropdowns at the left.
  - Draw points across the clip's length — automation loops with the clip.
  - **Loop length** can differ from clip length: e.g., a clip is 4 bars but the filter envelope loops every 1 bar — drag the envelope's loop brace shorter than the clip's loop brace.
- **Arrangement automation** (timeline-linear):
  - Press **A** in Arrangement view → automation lanes appear.
  - Click the track header's automation dropdown → choose **Device** + **Parameter**.
  - Draw breakpoints with the pencil tool (B) or click + drag.
  - Spans the entire arrangement; doesn't loop.
- **When clip envelope is right**:
  - Repeating filter wobble that should reset each clip launch.
  - Per-loop LFO-like modulation (1-bar filter sweep that repeats every bar).
  - Session view template loops where you want consistent built-in motion.
  - Riffs where the envelope is part of the part's identity.
- **When arrangement automation is right**:
  - Build-up across 8 bars where the sweep must continue past one clip's loop.
  - Section-wide moves: drop the entire mix's master volume by 1 dB during verse.
  - One-shot section transitions that won't repeat.
  - Anything spanning multiple clips on the same track.
- **Coexistence rule**:
  - Arrangement automation **overrides** clip envelopes when both exist on the same parameter.
  - The track's automation arm state (the red **Re-Enable Automation** button) shows when arrangement automation is being bypassed (e.g., you nudged a parameter live). Click to re-engage.
- **Convert clip envelope to arrangement**:
  - Drag a Session clip to Arrangement view (or use **dragToArrangement**) — the clip's envelopes come along inside it and continue to loop with the clip.
  - To convert clip envelopes to absolute arrangement automation, **resample** the track — the modulation is baked into the resulting audio and you can then automate the underlying parameter cleanly on the new audio track.
- **Modulation envelopes** in clip view:
  - Beyond automation, clips also have **modulation** envelopes (bipolar, relative to the parameter's current value). Use these for offset-only motion that doesn't override the param's "home" value.
  - Switch between Automation / Modulation via the clip envelope dropdown.
- **Workflow tip**: for repeating texture motion (per-loop LFO-style), use clip envelopes. For section-level moves (build, drop, fade), use arrangement automation. Mix both freely — clip for "always-on" modulation, arrangement for "section-specific" overrides.

## When to use
Use clip envelopes for repeating modulation that should travel with the clip wherever it's placed. Use arrangement automation for one-time, section-defining moves across the song's timeline.

## When NOT to use
Don't fight the system — if you find yourself drawing the same envelope 8 times across an arrangement, that's a clip envelope job. Conversely, if you're trying to make a clip envelope behave differently each time it plays, you actually want arrangement automation.
