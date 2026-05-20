---
id: bright-stab
title: Bright stab (Wavetable + short attack + chorus + delay)
tags: [synth, stab, bright, lead]
synonyms: [bright stab, chord stab, glossy stab, pop stab]
intent: shape-production-recipe
related: [supersaw-stab, house-pluck]
spv: [punchy@synth]
---

## Target sound
A short, bright, polished chord hit with a tight attack, instant decay, and stereo-widened ping-pong delay tail. Sits forward in the mix — opposite of a pad. The "answer" element in a call-and-response melodic phrase.

## When to use
User asks for "bright stab", "chord stab", "glossy stab", "pop stab", "shiny stab". Pop, future bass, EDM, melodic house, trap melodies.

## Engineering rationale
- Wavetable with single voice + slight chorus = wide enough to feel polished but not as wide as a supersaw.
- Short envelope (attack 1 ms, decay 250 ms, no sustain) = stab shape.
- Bright filter (open) gives the glossy top. Resonance kept low so it doesn't whistle.
- Chorus + ping-pong delay = the pop-stab shimmer signature.
- Plate reverb at low wet adds polish without softening the attack.

## Ops (executed in order on the target track)
1. ensureDevice: class=Wavetable
2. setDeviceParam: device=Wavetable param="Osc-1 Wave Pos" value=0.3
3. setDeviceParam: device=Wavetable param="Voice Count" value=1
4. setDeviceParam: device=Wavetable param="Amp Env Attack" value=1
5. setDeviceParam: device=Wavetable param="Amp Env Decay" value=250
6. setDeviceParam: device=Wavetable param="Amp Env Sustain" value=0
7. setDeviceParam: device=Wavetable param="Amp Env Release" value=150
8. setDeviceParam: device=Wavetable param="Filter 1 Frequency" value=6000
9. setDeviceParam: device=Wavetable param="Filter 1 Resonance" value=0.15
10. loadDevice: class="EQ Eight" position=after-Wavetable
11. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
12. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=120
13. loadDevice: class="Chorus-Ensemble" position=after-EQEight
14. setDeviceParam: device="Chorus-Ensemble" param=Amount value=0.3
15. loadDevice: class="Ping Pong Delay" position=after-ChorusEnsemble
16. setDeviceParam: device="Ping Pong Delay" param="Beat Delay" value=6
17. setDeviceParam: device="Ping Pong Delay" param=Feedback value=0.3
18. setDeviceParam: device="Ping Pong Delay" param="Dry/Wet" value=0.25
19. loadDevice: class=Reverb position=after-PingPongDelay
20. setDeviceParam: device=Reverb param="Decay Time" value=1200
21. setDeviceParam: device=Reverb param="Dry/Wet" value=0.18

## Common pitfalls
- Long attack: turns the stab into a pad.
- Filter cranked + high resonance: piercing and harsh.
- Heavy reverb: smears the attack, kills the gloss.
- No chorus: stab sounds dry and small.
