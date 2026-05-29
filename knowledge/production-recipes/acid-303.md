---
id: acid-303
title: Acid 303 (squelchy resonant bass/lead)
tags: [bass, lead, acid, 303, synth, resonant]
synonyms: [acid, 303, acid bass, acid line, squelch, tb-303, roland 303, acid lead]
intent: shape-production-recipe
related: [growly, aggressive, sub-bass, reese]
spv: [growly, aggressive]
---

## Target sound
The unmistakable Roland TB-303 squelch: a mono saw/square through a steep resonant low-pass whose cutoff envelope "wahs" on every note, with overdrive grit on top and note-to-note slides. Acid house, acid techno, electro, psytrance.

## When to use
User asks for "acid", "303", "acid bass", "squelchy bass", "acid line", "TB-303". Insert an Operator (or Wavetable) on a MIDI track first, then apply this recipe; write a mono 16th-note line with occasional slides.

## Engineering rationale
- Mono (1 voice): the 303 is monophonic, and overlapping voices kill the slide behavior.
- High filter resonance (~0.8): the resonant peak is the whole sound — it's what "squelches".
- Cutoff envelope: each note opens and closes the filter; envelope amount + decay set how pronounced the wah is. (Set the Auto Filter envelope/LFO depth to taste — see below.)
- Overdrive after the filter: the 303's character comes from pushing the resonant peak into saturation.
- Slides (legato + pitch glide) between notes give the acid "rubber-band" motion.

## Ops (executed in order on the target track)
1. ensureDevice: class=Operator
2. setDeviceParam: device=Operator param=Voices value=1
3. loadDevice: class="Auto Filter" position=after-Operator
4. setDeviceParam: device="Auto Filter" param=Frequency value=600
5. setDeviceParam: device="Auto Filter" param=Resonance value=0.8
6. loadDevice: class=Saturator position=after-AutoFilter
7. setDeviceParam: device=Saturator param=Drive value=8
8. setDeviceParam: device=Saturator param="Dry/Wet" value=0.6

## After the recipe
- Set Operator's Osc-A to a SAW or SQUARE wave (sharp harmonics) — a sine has nothing for the resonant filter to bite. (The oscillator waveform isn't set here to avoid guessing the enum across Live builds.)
- Turn up the Auto Filter envelope amount (and a short envelope decay) so the cutoff "wahs" per note; a touch of LFO adds movement.
- For the rising acid build, automate Auto Filter `Frequency` upward with `writeAutomation`.
- Write a mono 16th line; use overlapping/legato notes for slides.

## Common pitfalls
- Polyphonic patch: overlapping notes muddy the squelch and break slides — keep it mono.
- Low resonance: without the resonant peak it's just a filtered bass, not acid.
- Sine oscillator: no harmonics for the filter to emphasize — use saw/square.
