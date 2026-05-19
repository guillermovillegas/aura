---
id: lfo-and-modulation-fundamentals
title: LFO and modulation fundamentals
tags: [synthesis, theory, lfo, modulation, primer]
synonyms: [lfo, low-frequency-oscillator, modulation, mod-matrix, mod-wheel, tempo-sync, free-running, one-shot]
intent: shape-synthesis
related: [envelope-fundamentals, filter-fundamentals, oscillator-fundamentals]
spv: []
---

## Concept
An LFO (Low-Frequency Oscillator) is an oscillator running at sub-audio rate (typically 0.01-30 Hz). Instead of being heard directly, it modulates other parameters: filter cutoff, oscillator pitch, amplitude (tremolo), pan, FM amount, wavetable position, anything routable. A **mod matrix** is the patching grid that decides which sources (LFOs, envelopes, velocity, mod wheel, aftertouch) modulate which destinations and by how much.

## Why it matters
Static patches die in the mix; modulated patches breathe. The difference between a "synth-y" and a "musical" sound is usually one slow LFO on filter cutoff or wavetable position. LFOs add the continuous motion that keeps the listener engaged. Multi-source modulation (mod wheel + velocity + LFO routed to filter, vibrato, brightness) is what makes patches expressive — the player's gestures change the timbre, not just the loudness.

## How it sounds
- **Slow LFO (0.1-0.5 Hz) on pitch**: drift, analog instability, "vintage" feel.
- **Faster LFO (5-7 Hz) on pitch**: vibrato.
- **LFO on amp**: tremolo (slow) or AM/ring-mod texture (audio rate).
- **LFO on filter cutoff**: filter wobble — slow gives evolving pad, fast tempo-sync gives dubstep wobble.
- **LFO on wavetable position**: timbral evolution, the signature modern pad/lead motion.
- **LFO shape matters**: triangle is smooth, square is rhythmic on/off, S&H (sample-and-hold) is random-stepped — classic for sci-fi laser effects.

## How to do it in Live 12
- **Drift, Analog, Wavetable, Operator**: each has 1-2 LFOs with shape selectors (sine, triangle, square, saw up, saw down, S&H, noise) and tempo-sync toggle.
- **Free-running** LFOs ignore tempo; **tempo-synced** LFOs lock to bar divisions (1/4, 1/8, 1/16, etc.).
- **One-shot / retrig LFO**: the LFO restarts on each note — effectively a second envelope. Useful for "every note starts with the same wobble".
- **LFO Tool / Max envelope follower** for routing audio to modulation.
- **Mod wheel → any parameter** via the device's mod matrix or via the global MIDI mapping.

## Common producer recipes
- **Analog drift**: triangle LFO 0.3 Hz, depth ±3 cents → oscillator 2 pitch. Subtle instability.
- **Dubstep wobble**: square or sine LFO tempo-synced 1/4 → filter cutoff, depth 70%. Classic Skrillex bass move.
- **Vocal vibrato sim**: triangle LFO 5.5 Hz, depth ±12 cents → main pitch, delayed onset 400 ms so it kicks in after the note starts.
- **Evolving pad**: triangle LFO 0.1 Hz → Wavetable position, depth 50%. Different overtones every few seconds.
- **Mod wheel → filter cutoff + LFO depth**: as you push the wheel, the patch gets brighter AND more animated. Classic expressive mapping.

## Related concepts
[[envelope-fundamentals]], [[filter-fundamentals]], [[oscillator-fundamentals]], [[wavetable-synthesis-primer]]
