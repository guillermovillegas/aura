---
id: pwm-and-classic-waveform-tricks
title: PWM, sync, ring mod, and classic waveform tricks
tags: [synthesis, theory, pwm, sync, ring-modulation, am, primer]
synonyms: [pwm, pulse-width-modulation, hard-sync, ring-mod, am, amplitude-modulation, sync-sweep]
intent: shape-synthesis
related: [oscillator-fundamentals, fm-synthesis-primer, wavetable-synthesis-primer]
spv: []
---

## Concept
Beyond the basic shapes, classic analog synths introduced a handful of waveform-shaping tricks that produce harmonics no filter can subtract for you. The big four:
- **PWM (Pulse-Width Modulation)**: continuously varying the duty cycle of a pulse wave with an LFO. The waveform morphs between square (50%), narrow pulse (25%), and pinched pulse (5%), and the resulting beating sounds like a chorus inside a single oscillator.
- **Hard sync**: oscillator B's phase is reset every time oscillator A completes a cycle. As B's free-running frequency rises, its harmonic structure changes dramatically — used for screaming "sync sweep" leads.
- **Ring modulation**: two oscillators are multiplied; the output contains only the sum and difference frequencies, not the originals. Bell-like, metallic, often inharmonic.
- **Amplitude modulation (AM)**: one oscillator modulates another's amplitude. At sub-audio rate this is tremolo; at audio rate it produces FM-adjacent sidebands.

## Why it matters
Each trick belongs to a specific genre vocabulary. PWM is the Juno-60 string pad. Sync is the trance lead from the 1999-2003 era. Ring mod is the Doctor Who Dalek and most 70s sci-fi. AM is the "robot voice" or industrial texture. Recognizing the trick lets you reproduce a reference sound in minutes; missing it leaves you confused why your saw won't sound like the record.

## How it sounds
- **PWM pad**: thick, hollow, chorus-like motion without an actual chorus effect. The signature 80s synth-pop string pad.
- **Hard sync**: screaming, vocal, aggressive — sweep the synced oscillator's pitch up and you get the trance "EEEEEYAOOOOWWW" lead.
- **Ring mod**: clangorous, metallic, often atonal — robot voices, bell-tower stabs, sci-fi communicators.
- **AM**: tremolo when slow; metallic, FM-like when fast.

## How to do it in Live 12
- **PWM**: Analog OSC1 Pulse, automate or LFO the Width knob (depth 30-60%, rate 0.3 Hz triangle). Wavetable also has a PW Effect mode on the oscillator.
- **Hard sync**: Wavetable Effect mode Sync — the Effect amount controls the sync ratio. Modulate with an envelope or LFO for sync sweeps.
- **Ring mod**: Frequency Shifter device in Ring Mod mode after the synth; or Wavetable with the FM Effect at extreme settings; or Operator with non-harmonic ratios.
- **AM**: Frequency Shifter or Operator with an audio-rate modulator at integer ratios.

## Common producer recipes
- **Juno PWM pad**: Analog, OSC1 Pulse width 50%, LFO triangle 0.4 Hz depth 25% → PW. Filter LP24 cutoff 2 kHz. Built-in Chorus on. Slow attack 600 ms, release 1.5 s.
- **Trance sync lead**: Wavetable, Effect mode Sync, Effect amount automated 0 → 0.8 over 4 bars via envelope. Filter LP24 with envelope. Add portamento 80 ms.
- **Ring-mod stab**: Operator, A carrier ratio 1, B modulator ratio 2.41 (inharmonic), B level high (-3 dB), short envelope. Or Frequency Shifter Ring Mod mode on any sustained synth.
- **Industrial AM texture**: Operator algo 1, modulator at integer audio-rate ratio (8 or 16), automated level for movement.

## Related concepts
[[oscillator-fundamentals]], [[fm-synthesis-primer]], [[wavetable-synthesis-primer]]
