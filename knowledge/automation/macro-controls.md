---
id: macro-controls
title: Macro controls
tags: [automation, macros, racks, performance]
synonyms: [macro knobs, instrument rack macros, audio rack macros, performance macros, mapped controls, multi-parameter knob, macro mapping]
intent: apply-automation
related: [parameter-modulation, live-clip-vs-arrangement-automation, filter-sweep-design]
spv: []
---

## What producers mean
A macro is a single knob (or button, in Live 12) that controls multiple parameters at once. Live's **Instrument Racks** and **Audio Effect Racks** expose up to 16 macros (Live 12). A producer wraps any chain of devices in a Rack, then maps a macro to, say, filter cutoff + reverb wet + delay feedback + chorus rate — turning that one macro becomes a "make it dreamier" knob. Macros are the bridge between sound design and performance: design once, control with one gesture. They also clean up automation lanes — automating the macro replaces automating four separate parameters.

## How to do it in Live 12 stock
- **Create a rack**:
  - Select one or more devices on a track → right-click → **Group**. Live wraps them in an Audio Effect Rack (for effects) or Instrument Rack (for instruments + effects).
  - Click the **Show / Hide Macros** button on the rack's title bar.
- **Map a parameter to a macro**:
  - Right-click any parameter on any device inside the rack → **Map to Macro 1** (or use **Configure** button on the rack title bar → click parameters → assign).
  - The macro now scales that parameter across the macro's 0–127 range.
  - The macro's **min / max** range can be set independently per mapped parameter — Macro 1 at 0 might leave the filter cutoff at 200 Hz, at 127 it goes to 18 kHz. A second mapped param could move *inversely* (Macro 1 at 0 = reverb 0%, Macro 1 at 127 = reverb 100%).
- **Semantic naming**:
  - Rename the macro to describe what it does: "Dreamy", "Aggressive", "Brightness", "Width", "Tension". Right-click the macro → **Rename**.
  - Naming is critical — six unnamed macros are unsearchable two weeks later.
  - Color-code macros (right-click → Color) by category: blue for tonal, red for FX, yellow for performance.
- **Macro snapshots** (Live 12):
  - Each rack has macro snapshots — save a "preset" of macro values for instant recall. Click the snapshot dropdown at top of macros → **Save Snapshot**. Recall later from the same menu.
  - Use snapshots for verse / chorus / bridge variations of the same rack.
- **Macro automation**:
  - Treat the macro like any parameter — automate it in Arrangement or Session clips. **A** to show automation, pick **Macro 1** from the device dropdown.
  - One macro automation replaces 4–8 lower-level parameter automations.
- **Macro-driven SPVs** (Aura-style sound preset variations):
  - Build a rack where Macro 1 = "warmth", Macro 2 = "brightness", Macro 3 = "width". An SPV moves all three at once for a known character. **applySpv('warm@bass', trackBass)** can drive macros if the rack is built to expose those semantic axes.
- **Performance macros vs sound-design macros**:
  - Sound-design macro: maps everything that shapes timbre — filter, drive, mod depth. Used while building the patch.
  - Performance macro: maps high-level "energy" or "intensity" — filter open + reverb up + width up + drive up. Used live or in arrangement.
- **Common macro recipes**:
  - "Drive" macro: maps Saturator drive + Glue comp drive + EQ low-mid boost.
  - "Air" macro: maps EQ Eight high shelf + Reverb wet send + chorus rate.
  - "Pump" macro: maps Compressor threshold + makeup gain + Utility gain (inverse).

## When to use
Any patch or chain used in more than one section. Anywhere you find yourself automating 3+ parameters in lockstep. Building project-wide character controls.

## When NOT to use
Skip on one-shot effect chains where a macro is overkill. Skip mapping macros to every parameter — leave 2–3 unmapped slots for future iteration. Don't bury macros under nested racks where they're hard to reach for performance.
