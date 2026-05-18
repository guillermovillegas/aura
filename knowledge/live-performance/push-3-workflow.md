---
id: push-3-workflow
title: Push 3 workflow for live performance
tags: [live-performance, push, hardware, controller]
synonyms: [push 3, push three, hardware workflow, standalone push, push session, clip launching from hardware, push pads, push controller]
intent: live-performance
related: [scene-launching-conventions, follow-actions, midi-mapping-live-use, capture-midi]
spv: []
---

## What producers mean
Push 3 is Ableton's flagship hardware controller, available in two variants — controller-only (tethered to a computer running Live) and standalone (runs Live's audio engine on the device itself, no computer). Producers talking about a "Push workflow" usually mean using the 8x8 RGB pad grid for clip and scene launching, the encoders for parameter control, and the dedicated step-sequencer mode for beat programming — all without looking at the screen. "Standalone Push" is the new piece: a self-contained instrument you can take on stage.

## How to do it in Live 12 Suite
Push 3 has dedicated modes accessed via top-row buttons. The performance-relevant ones:

1. **Session mode** — the 8x8 grid mirrors the Session View. Each pad is a clip; press to launch, press the right-column pads to launch scenes. RGB color matches the clip color in Live, so the grid is readable at a glance under stage lighting.

2. **Note mode** — the pad grid becomes a chromatic or in-scale instrument keyboard. With Push 3, the In Key vs Chromatic toggle (Shift + Layout) lets you constrain pads to the song scale — wrong notes simply don't exist on the grid.

3. **Step sequencer** — the bottom rows are pitch, top rows are steps. Hold a pitch pad while pressing step pads to enter notes. Useful for live beat construction without breaking visual focus.

4. **Clip recording** — arm a track on Push, press Record. Push captures audio (standalone) or MIDI to a new clip in the focused scene. The clip auto-loops at the global quantize setting.

5. **Macro / device control** — the 8 encoders map to the selected device's parameters. For a performance set, dial in macros on a Rack so each encoder controls something musically meaningful (filter cutoff, reverb wet, drum kit pitch).

Performance workflow:
1. Build the Live Set in Session View with each section as a scene (intro, verse, drop, breakdown...). See `scene-launching-conventions`.
2. Color-code clips by role (drums red, bass orange, lead yellow, FX purple) so the Push grid is readable.
3. Set global quantize to **1 bar** so scene launches lock to the next downbeat.
4. Map macros on a master FX rack — filter sweep, reverb throw, beat repeat — to the 8 encoders for live tweaking.
5. Standalone-mode caveat: not every plugin runs on Push 3 hardware (no third-party VSTs). Plan the set around stock devices and Max for Live.

Aura tools: Push hardware integration sits outside the Live API surface Aura controls — Aura can prepare the Set (scenes, clip naming, macro mapping) but can't push pads on the user's behalf. `launchClip`, `launchScene`, and `setMacro` are the relevant tools to mirror what Push triggers.

## When to use
Live performance, jam sessions, beat-making away from the computer screen, finger-drumming, when the producer wants to perform a release-ready Live Set in a club or studio session.

## When NOT to use
Detailed arrangement editing, mixing decisions that need a screen-sized waveform view, or precision automation drawing. Push is for performance and composition energy, not for the bench-work phases.
