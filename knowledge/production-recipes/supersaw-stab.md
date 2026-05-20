---
id: supersaw-stab
title: Supersaw stab (Wavetable detuned saws + chorus + plate)
tags: [synth, lead, stab, supersaw, future-bass]
synonyms: [supersaw, big stab, chord stab, festival stab]
intent: shape-production-recipe
related: [design-supersaw-lead, trance-lead, dnb-reese]
spv: [punchy@synth]
---

## Target sound
A wide, thick chord stab built from many detuned saws (the classic JP-8000 / future bass texture). Short attack, fast decay, no sustain. Stereo image filling the field but with a strong center. Lush enough to carry the harmonic content of a drop in one hit.

## When to use
User asks for "supersaw", "festival stab", "big stab", "future bass stab", "EDM stab". Future bass, hardstyle, trance, festival house, drops in general.

## Engineering rationale
- Wavetable's saw with unison stacks gets you the JP-8000 texture without third-party plugins.
- Short attack + short decay = stab feel (long attack + sustain = pad).
- Chorus thickens the unison further; plate reverb provides a tight, controlled tail.
- HP at 100 Hz keeps the stab out of the sub region (clears space for the bass).
- Drum-Buss-style limiter at end keeps the wide stack from clipping the master.

## Ops (executed in order on the target track)
1. ensureDevice: class=Wavetable
2. setDeviceParam: device=Wavetable param="Osc-1 Wave Pos" value=0
3. setDeviceParam: device=Wavetable param="Osc-1 Effect Mode" value=2
4. setDeviceParam: device=Wavetable param="Osc-1 Effect 1" value=0.6
5. setDeviceParam: device=Wavetable param="Voice Count" value=7
6. setDeviceParam: device=Wavetable param="Amp Env Attack" value=5
7. setDeviceParam: device=Wavetable param="Amp Env Decay" value=400
8. setDeviceParam: device=Wavetable param="Amp Env Sustain" value=0
9. setDeviceParam: device=Wavetable param="Amp Env Release" value=200
10. loadDevice: class="EQ Eight" position=after-Wavetable
11. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
12. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=100
13. loadDevice: class="Chorus-Ensemble" position=after-EQEight
14. setDeviceParam: device="Chorus-Ensemble" param=Amount value=0.4
15. loadDevice: class=Reverb position=after-ChorusEnsemble
16. setDeviceParam: device=Reverb param="Decay Time" value=1800
17. setDeviceParam: device=Reverb param=Predelay value=15
18. setDeviceParam: device=Reverb param="Dry/Wet" value=0.22

## Common pitfalls
- Too many voices (>9): muddy, phase-cancelling, eats CPU.
- No HP: stab competes with bass at 60-120 Hz, mix collapses.
- Long attack: turns the stab into a pad.
- Massive reverb: muddies the drop — keep predelay short, decay <2s, wet <30%.
