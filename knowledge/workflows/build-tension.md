---
id: build-tension
title: Build tension
tags: [workflow, arrangement, transitions, build]
synonyms: [riser, build-up, snare-roll, filter-sweep, fill, tension, anticipation, pre-drop]
intent: workflow-recipe
related: [make-a-drop, breakdown-design, transitions]
spv: [riserClimb, snareRollAccel]
---

## When to use this
A section needs to lead into a higher-energy section. The producer says "this transition feels flat" or "I need a build". Applies to drops, choruses, second verses, bridges — anywhere energy must escalate.

## Sequential recipe

1. **Decide the build length** — 4 bars for a small transition (verse into pre-chorus), 8 bars for a standard build (breakdown into drop), 16 bars for a major arrangement-level climb. Mark the boundaries before writing.
2. **Riser as the spine** — createMidiTrack('riser') or use an audio track. dropSample('white_noise_riser_8bar') or generate one: loadDevice(riserIndex, 'Operator', preset='Noise', then EQ Eight with automated HPF sweeping from 200 Hz to 8 kHz across the full build length). The riser is the constant rising-pitch element under everything else.
3. **Add a snare roll that accelerates** — generatePattern('snareRoll', percIndex, bars=buildLength, mode='accelerating'). Start at quarter notes, halve every two bars: 1/4 → 1/8 → 1/16 → 1/32 in the last bar. The acceleration is what creates urgency.
4. **Filter-sweep the bass and chords up and out** — automate a low-pass filter on the bass and chord tracks. setDeviceParam(bassIndex, filterCutoff, automationCurve='exponential', start=20kHz, end=200Hz, length=buildLength). The bass disappears by the last bar. This vacuum is what makes the drop hit.
5. **Layer a tonal riser at the song's key** — load a synth pad and write a single note (the root, e.g. A2 if key is A minor) sustained across the build. Automate its pitch upward by an octave across the build length. setDeviceParam(padIndex, oscPitch, start=0, end=+12). Pitch rising = tension rising.
6. **Reverse cymbal at the start** — dropSample('reverse_crash_4bar') at the first beat of the build, sized to match the build length. Reverse cymbals naturally swell into the next downbeat.
7. **Add a noise sweep separate from the riser** — dropSample('noise_sweep_8bar') one bar before the drop. This is the final "whoosh" that overlaps the riser's peak.
8. **Drum drop-out at the right moment** — for standard 8-bar builds, the kick should drop out for the last 1-2 bars while the snare roll continues. For 4-bar builds, drop out the last half-bar. Automate the drum group volume: setMixer(drumGroup, automation: -inf dB at bar -1 of drop).
9. **Pitch up the snare on the final hit** — the last snare hit before the drop should be pitched +2-4 semitones for one of two effects: the lead-in feels like a wind-up. setDeviceParam(snareIndex, samplePitch, automation point at last hit) or use a separate one-shot.
10. **Impact and silence beat** — leave one beat of silence between the build's end and the drop's downbeat. dropSample('impact_sub_hit') on the silence beat. The silence is the most underused tension tool — let the listener anticipate.
11. **Apply the build SPV** — applySpv('riserClimb', buildGroup) for filter and volume automation curves across the riser stack, or applySpv('snareRollAccel', percIndex) for the accelerating snare pattern with velocity ramp.

## Decisions producers face
- **Subtle or obvious build** — pop transitions favor subtle (one riser, one fill). EDM favors obvious (everything-and-the-kitchen-sink). Match the genre.
- **Tonal or atonal riser** — tonal risers (synth pitched up) reinforce the key and feel musical. Atonal risers (white noise) feel cinematic and abstract. Layer both for the strongest builds.
- **Drop-out timing** — full drum drop-out at bar -1 = dramatic. Partial drop-out = gentler. Constant drums = old-school 90s build (rare today).
- **Final beat: silence or impact** — silence builds more anticipation; impact builds more energy. Test both.
- **Reverb tail or dry** — wetting the riser with long reverb (decay=4s) makes it feel larger. Dry risers feel tighter and more aggressive.

## When NOT to use this
Skip this recipe when the transition should feel smooth rather than escalating — gentle song-form transitions in folk, jazz, ambient, or singer-songwriter material. A "build" in those contexts is a single chord change and a vocal cue, not a multi-element snare-roll riser stack. Forcing tension architecture onto subtle music sounds like a kid found their first riser sample.
