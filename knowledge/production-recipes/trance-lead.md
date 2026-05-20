---
id: trance-lead
title: Trance lead (Wavetable + sync + portamento + filter envelope)
tags: [synth, lead, trance, melodic]
synonyms: [trance lead, uplifting lead, supersaw lead, prog lead]
intent: shape-production-recipe
related: [design-supersaw-lead, supersaw-stab, dnb-reese]
spv: []
---

## Target sound
A bright, sustained, expressive lead with oscillator sync giving the formant-sweeping character, slow portamento between notes, and a filter envelope that opens on each note. Sings through the mix and carries the melodic top line of a trance arrangement.

## When to use
User asks for "trance lead", "uplifting lead", "main lead", "anthem lead", "saw lead". Trance (132-140 BPM), uplifting trance, progressive house drops.

## Engineering rationale
- Wavetable's sync mode creates the formant-shifted character of classic trance leads.
- Portamento between notes (50-150 ms) is the defining performance feel — staccato leads don't sound trance.
- Filter envelope opening the LP on each note adds vocal expression.
- Wide unison (3-5 voices) thickens without becoming a stab.
- Bright tail with hall reverb + ping-pong delay = the open, soaring quality.

## Ops (executed in order on the target track)
1. ensureDevice: class=Wavetable
2. setDeviceParam: device=Wavetable param="Osc-1 Wave Pos" value=0.2
3. setDeviceParam: device=Wavetable param="Osc-1 Effect Mode" value=1
4. setDeviceParam: device=Wavetable param="Voice Count" value=5
5. setDeviceParam: device=Wavetable param="Glide Time" value=80
6. setDeviceParam: device=Wavetable param="Mono Mode" value=1
7. setDeviceParam: device=Wavetable param="Filter 1 Frequency" value=1800
8. setDeviceParam: device=Wavetable param="Filter 1 Resonance" value=0.4
9. setDeviceParam: device=Wavetable param="Env 2 Attack" value=5
10. setDeviceParam: device=Wavetable param="Env 2 Decay" value=400
11. setDeviceParam: device=Wavetable param="Env 2 Sustain" value=0.4
12. setDeviceParam: device=Wavetable param="Env 2 to Filter 1" value=0.6
13. setDeviceParam: device=Wavetable param="Amp Env Attack" value=15
14. setDeviceParam: device=Wavetable param="Amp Env Release" value=300
15. loadDevice: class="EQ Eight" position=after-Wavetable
16. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
17. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=150
18. loadDevice: class="Ping Pong Delay" position=after-EQEight
19. setDeviceParam: device="Ping Pong Delay" param="Beat Delay" value=6
20. setDeviceParam: device="Ping Pong Delay" param=Feedback value=0.4
21. setDeviceParam: device="Ping Pong Delay" param="Dry/Wet" value=0.25
22. loadDevice: class=Reverb position=after-PingPongDelay
23. setDeviceParam: device=Reverb param="Decay Time" value=3500
24. setDeviceParam: device=Reverb param=Predelay value=25
25. setDeviceParam: device=Reverb param="Dry/Wet" value=0.3

## Common pitfalls
- Polyphonic mode: trance leads must be mono with glide. Polyphony kills the portamento illusion.
- No filter envelope: leads sound static and flat, no vocal quality.
- Short release: kills the soaring quality between notes.
- Too dry: trance leads NEED the long reverb tail — that's the genre signature.
