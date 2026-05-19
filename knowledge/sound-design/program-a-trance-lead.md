---
id: program-a-trance-lead
title: Program a trance lead from scratch
tags: [sound-design, lead, trance, walkthrough, wavetable]
synonyms: [trance-lead, uplifting-trance-lead, sync-lead, vandalism, jp-style-lead, hands-up]
intent: shape-sound-design
related: [wavetable, wavetable-synthesis-primer, pwm-and-classic-waveform-tricks, program-a-supersaw-lead]
spv: []
---

## Target sound (what we're after)
The screaming, sweeping, vocal-like lead synth that defined 90s-2000s trance and continues in uplifting trance and modern festival drops. Two flavors: (1) the **sync sweep** lead (Roland JP-8000 era — hard-sync ratio automated for the rising "EEEYAAOOW" sweep), and (2) the **detuned saw** lead with portamento and filter envelope. Pitch-bend ready, expressive, sits forward in the mix.

## Reference tracks
- Robert Miles - Children (1996) — early trance lead vocabulary
- Tiësto - Adagio for Strings, Lethal Industry — JP-8000 supersaw + sync
- Above & Beyond, Armin van Buuren — uplifting trance leads
- Hardwell, Headhunterz — modern hard-style / hard-trance leads

## Step-by-step in Live 12
1. `createMidiTrack('Trance Lead')`
2. `loadDevice` → **Wavetable**
3. OSC 1:
   - Wavetable: Basic, **Saw**
   - Effect mode: **Sync** (this is the sync sweep ingredient)
   - Effect amount: 0.2 starting value (we'll modulate this)
4. OSC 1 Unison:
   - Voices: 5
   - Detune: 0.25
   - Spread: 0.5
5. OSC 2:
   - Wavetable: Basic, **Saw**
   - Coarse: +7 semitones (fifth above for thickness — characteristic of hard-trance)
   - Level: -10 dB
   - Voices: 3, detune 0.2, spread 0.4
6. Filter 1:
   - Type: LP24
   - Cutoff: 1.5 kHz
   - Resonance: 25% (resonant filter character — trance signature)
   - Envelope amount: +40% (significant filter sweep on each note)
7. Filter Envelope (Env 2):
   - Attack: 5 ms
   - Decay: 600 ms
   - Sustain: 50%
   - Release: 400 ms
8. Pitch / Mod routing:
   - LFO 1 → OSC 1 Effect amount, **slow envelope ramp** if available, OR map mod wheel to Effect amount manually for live sync-sweep control.
   - Mod wheel → Filter cutoff (player can open the filter mid-phrase).
9. Voices: 1, **Mono**, **Glide on**, portamento **80 ms** (essential trance lead trick — slides between notes).
10. Amp envelope:
    - Attack: 5 ms
    - Decay: 0 ms
    - Sustain: 100%
    - Release: 300 ms
11. Add **EQ Eight**: HP 12 dB at 100 Hz, bell +2 dB at 5 kHz for cut.
12. Add **Chorus-Ensemble**: rate 0.5 Hz, amount 35%, dry/wet 30%.
13. Add **Ping Pong Delay**: 1/4 dotted, feedback 40%, dry/wet 25%.
14. Add **Hybrid Reverb**: Hall, decay 3 s, dry/wet 25%, predelay 30 ms.
15. Pitch bend range: set to ±2 semitones (default) — leave headroom for expressive bends mid-phrase.

## Why this works (the synthesis principle)
Hard sync forces one oscillator's phase to reset at another oscillator's frequency. As you push the synced oscillator's pitch higher (via the Effect amount), its harmonic structure shifts dramatically — producing a screaming, vocal-formant-like sweep no static waveform can match. This is the JP-8000 trade secret. The added fifth-up second OSC fattens the lead into anthemic territory — trance leads are famously thick because they're playing two notes per note. Portamento is non-negotiable: trance leads slide between notes, never hop. The high resonance + envelope on the filter gives every note its own "wow" envelope, which is half of trance's emotional vocabulary. See [[pwm-and-classic-waveform-tricks]] for sync theory and [[unison-and-supersaw]] for the unison background.

## Variations
- **Vandalism-style modern festival trance**: switch OSC 1 to a Vocal wavetable, deeper sync sweep envelope, layered with [[program-a-supersaw-lead]] in a Rack.
- **Soft uplifting trance lead (Above & Beyond)**: lower resonance to 10%, slower filter envelope (decay 1.5 s), more reverb (40% wet), gentler chorus.
- **Hard trance / hardstyle lead**: heavier distortion (Saturator drive 12 dB), more aggressive filter envelope, faster portamento (30 ms).
- **Pluck-trance hybrid**: amp decay 200 ms, sustain 60% — gives lead a slight pluck at the start.

## Related concepts
[[wavetable-synthesis-primer]], [[pwm-and-classic-waveform-tricks]], [[unison-and-supersaw]], [[program-a-supersaw-lead]], [[wavetable]]
