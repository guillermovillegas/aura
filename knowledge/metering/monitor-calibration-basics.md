---
id: monitor-calibration-basics
title: Monitor calibration basics
tags: [metering, monitoring, calibration, spl, pink-noise]
synonyms: [calibrate monitors, 79 db spl, 83 db spl, pink noise calibration, reference listening level, mixing volume]
intent: metering-knowledge
related: [k-system-metering, ear-fatigue-and-breaks, reference-tracking-methodology]
spv: []
---

## What producers mean
Monitor calibration is setting your speakers' output volume to a known, repeatable sound pressure level so that mixing decisions happen at the same loudness every session. Without calibration, "10 on the monitor controller" means nothing — it might be 70 dB SPL on Monday and 85 dB SPL on Wednesday depending on the interface, the room, and your mood. With calibration, the same dial position always produces the same SPL, which means your ear's frequency response (Fletcher-Munson curves) stays consistent and your mixes start to translate.

## In practice

**The Bob Katz recommendation: 79 dB SPL C-weighted, slow.**

Katz's K-System (see `k-system-metering`) originally specified 83 dB SPL per channel (~86 dB SPL stereo) for film and serious mixing. For nearfield producers in untreated home studios, 79 dB SPL is a more practical default — quieter, less fatigue, less neighbor friction, still loud enough that low end reads accurately.

Some engineers calibrate even lower (~75 dB SPL) for long sessions. The principle is consistency, not the specific number. Pick a target and hit it reliably.

**What you need:**

1. **SPL meter** — a real one ($30-$80 budget options: Reed R8050, Galaxy Audio CM-140) or an iOS app (Decibel X, NIOSH SLM are well-calibrated for the iPhone microphone). C-weighted, slow response is the right setting.
2. **Pink noise source** — Live's Operator can generate pink noise, or download a -20 dBFS RMS pink noise WAV. Pink has equal energy per octave, which matches how the ear responds.
3. **A monitor controller or volume knob you can mark and return to.**

**Calibration procedure:**

1. Position your SPL meter at the listening position (where your ears go during mixing), pointing at the speakers, at ear height.
2. Play the pink noise file (or generate one) at -20 dBFS RMS through **one channel only** (left speaker). Mute the right.
3. Adjust your monitor volume until the SPL meter reads 79 dB SPL (or your chosen target).
4. Mute left, unmute right. Confirm the right speaker reads the same SPL. If not, your speakers are mismatched — fix at the interface output or speaker input level.
5. Both channels unmuted, the stereo SPL will read ~82 dB SPL (3 dB higher because correlated content sums coherently in mono and partially in stereo). That's expected.
6. **Mark the monitor controller position with tape.** That's your reference mixing volume.

**For setups without a dedicated monitor controller** (audio interface volume knob), mark the knob with a small piece of tape.

**Why the procedure uses pink noise:** music has variable RMS over time. Pink noise is constant. Calibrating to music gives a fluctuating SPL reading; calibrating to pink noise gives a steady one. Pink noise also reveals room frequency response issues at the same time — if pink noise sounds bass-heavy or sibilant at the listening position, the room (not the speakers) is the problem.

**Three-volume mixing discipline:**

- **Low (~65 dB SPL)** — reveals balance issues. Quiet listening exposes which elements disappear and which dominate.
- **Reference (~79 dB SPL)** — primary mixing decisions. Tonal balance is most accurate here per Fletcher-Munson.
- **Loud (~85-90 dB SPL)** — short bursts only. Reveals sub-bass and low-end issues. Don't sustain.

Set a marked position for each of those three points on your monitor controller. Switch between them deliberately rather than randomly twiddling volume.

**Room matters as much as speakers.** A $5,000 monitor pair in an untreated bedroom performs worse than a $500 pair in a properly treated room. Calibration assumes your room isn't lying to you about specific frequencies. If the room has bass nulls, you'll over-EQ low end to compensate, and your mixes will be too bass-heavy on other systems. Room treatment (bass traps, broadband absorption at first reflections, diffusion behind the listener) is a real prerequisite for serious mixing.

**Headphones calibration is different and harder.** Headphones bypass the room but introduce their own frequency response biases. The standard reference is the Sennheiser HD650 / HD600 (relatively neutral) or studio standards like the AKG K712. There's no equivalent SPL calibration for headphones — instead, learn one pair very well and use them as your reference for years. Calibration apps (Sonarworks SoundID Reference) flatten headphone response in software.

**Live 12 limitation.** Live has no built-in SPL or pink noise calibration utility. The producer handles calibration with hardware (SPL meter) and a one-time procedure. Live just plays back audio at whatever level the monitor controller is set to.

## Aura tools
Aura doesn't measure SPL — that requires hardware at the listening position. The agent can generate a pink noise tone via Operator (`generatePinkNoise(level=-20dBFS, channel='left')`) for use in calibration, and can remind producers of the procedure when monitoring inconsistency seems to be hurting decisions.

## When to use
Calibrate once when you set up a new room or change monitors. Recheck every 6-12 months or after any change to the monitoring chain. A calibrated room with marked volume positions removes one entire variable from mixing decisions.

## When NOT to use
Don't calibrate to an aspirational SPL you can't actually maintain. If 79 dB SPL is too loud for your apartment, calibrate to 70 dB SPL and stay consistent. Consistency matters more than the specific number.
