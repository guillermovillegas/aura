---
id: motion-design-tools
title: Motion design tools
tags: [sound-design, principle, motion, lfo, envelope, automation, mod-matrix]
synonyms: [motion design, LFO, envelope, mod matrix, automation, modulation routing, motion engines]
intent: shape-sound-design-principle
related: [spectral-motion, narrative-function-of-sound, sound-as-space]
spv: []
---

## The four motion engines
Sound design has exactly four basic mechanisms for producing motion. Every technique that adds variation over time uses one or a combination:

1. **LFO** (Low-Frequency Oscillator) — periodic, predictable
2. **Envelope** — triggered, single-pass
3. **Mod matrix** — flexible routing of one signal modulating another
4. **Automation** — hand-drawn or recorded over time

Knowing which engine fits a task speeds up design and avoids the bad habit of using one engine for everything.

## LFO — periodic motion

### When to use
- Vibrato (5-7 Hz on pitch)
- Tremolo (2-8 Hz on amplitude)
- Slow filter sweeps (0.05-0.3 Hz on cutoff for atmospheric breathing)
- Pan modulation (0.1-0.5 Hz for slow stereo motion)
- Wobble bass (1/4, 1/8, 1/16 sync rates on filter)

### When NOT to use
- One-off events
- Motion that should not repeat
- Anything requiring a precise endpoint shape

### Shapes
Sine (smooth), Triangle (linear), Square (on/off), Sawtooth (ramp up or down, snap back), Sample-and-Hold (random stepped), User-drawn (Live 12 LFO devices support custom shapes).

## Envelope — triggered, single-pass

### When to use
- Attack-shaping (decay from a peak after note-on)
- Per-note motion (filter sweep that happens once per note)
- Pluck/percussive shape (fast attack, fast decay)
- Pad shape (slow attack, long sustain, slow release)

### When NOT to use
- Motion not synchronized to note triggers
- Motion that's longer than a typical note duration
- Section-long shapes (use automation)

### Stages
ADSR (Attack, Decay, Sustain, Release) is the basic four-stage envelope. Many synths have more complex multi-stage envelopes for layered shapes.

## Mod matrix — flexible routing

### What it is
A connection grid in a synth or plugin where any modulation source (LFO, envelope, velocity, mod wheel, aftertouch) can be routed to any destination (cutoff, pitch, level, etc.) with adjustable amount.

### When to use
- Complex multi-source modulation (e.g. velocity affects filter cutoff AND attack envelope simultaneously)
- Expressive performance routing (mod wheel controls vibrato amount; aftertouch opens filter)
- Layered modulation where two LFOs at different rates modulate one parameter

### In Live 12
Wavetable has a built-in mod matrix; Operator routes via the front-panel mod sources; for stock devices without a mod matrix, use Live's Mod Source devices (LFO, Envelope Follower, MIDI Effects) on the track sending CC to plugin parameters.

## Automation — hand-drawn

### When to use
- Section-long changes (filter opens across a 32-bar buildup)
- One-time events (a single pitch drop at a transition)
- Complex shapes that no LFO can produce
- Modulation tied to song structure rather than note triggers

### How to draw in Live 12
- Click the track's automation lane (A toggle on the track)
- Select the parameter to automate from the dropdown
- Click to add breakpoints; drag to shape
- Right-click to set curve shape (linear, exponential, S-curve)

### When NOT to use
- Per-note motion (use envelope)
- Periodic motion (use LFO)

## Combining motion engines
The richest sound design uses multiple engines simultaneously on different destinations:
- LFO on filter cutoff (atmospheric)
- Envelope on amplitude (per-note shape)
- Velocity (via mod matrix) on filter resonance (touch sensitivity)
- Automation on reverb send (sound moves further away in the second half)

Each engine controls a different parameter; they don't interfere.

## How to evoke in Live 12 stock devices
- **Wavetable / Drift** internal mod matrix — fastest way to design multi-source modulation in one instrument
- **LFO MIDI device** (Live 12 modulators) — modulate any device parameter from a freestanding LFO; useful when the synth has only one internal LFO and you need two
- **Envelope Follower** — drive a parameter from the level of an audio signal; e.g. drive filter cutoff from a drum loop for "ducked" filter motion
- **Track automation lane** — for section-long shapes
- **Clip envelope** — for clip-specific shapes that retrigger with the clip

## Common pitfalls
- **All motion on one parameter** — stack of LFOs on filter; they fight; spread modulation across destinations
- **Wrong engine** — using a slow LFO when a section-long automation is what you mean; the LFO repeats and feels artificial
- **No motion at all** — a sound with no modulation feels lifeless; even a small amount of LFO motion on filter or pitch adds breath

## When to invoke
User asks "modulation", "LFO", "envelope", "automation", "make this move", "mod matrix", "modulation routing".
