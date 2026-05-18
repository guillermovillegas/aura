---
id: filter-sweep-design
title: Filter sweep design
tags: [automation, filter, transitions, motion]
synonyms: [filter sweep, filter automation, lpf sweep, hpf sweep, auto filter sweep, cutoff automation, lfo tool filter, filter open, filter close]
intent: apply-automation
related: [parameter-modulation, automation-curves, tension-and-release, transitions-and-fills]
spv: []
---

## What producers mean
A filter sweep is gradual cutoff automation — usually a low-pass closing/opening, sometimes a high-pass rising/falling — used as a transition device, a breakdown texture, or a sustained build effect. Closing the LPF darkens and "removes" a track from the mix; opening it brings it back. Rising HPF thins the low end out of a bus during a build; falling HPF returns weight on the drop. Almost every dance music transition involves at least one filter sweep on at least one bus.

## How to do it in Live 12 stock
- **Stock device**: **Auto Filter**. Place on any audio/instrument track or bus.
  - Filter Type: **Lowpass 12 dB / 24 dB** for warm sweeps; **Highpass 12 / 24** for thinning sweeps.
  - **Frequency** is the parameter you automate. Resonance 0 for clean sweeps; 20–40% for emphasis at cutoff (the classic resonant sweep); >50% is aggressive/squelchy.
- **Automating the cutoff in Arrangement view**:
  - Press **A** to expose automation lanes. Select **Auto Filter → Frequency** from the device parameter dropdown.
  - Draw the sweep curve:
    - LPF close into a breakdown: 18 kHz → 800 Hz across 4–8 bars.
    - LPF open into a drop: 800 Hz → 18 kHz across 4–8 bars, landing on the downbeat fully open.
    - HPF rise across a build: 30 Hz → 800 Hz across 8 bars.
  - **Bezier curves** (Live 12): drag the breakpoint's middle handle for exponential curve shapes. Filter sweeps sound musical with an exponential curve, not linear — human pitch perception is logarithmic, so an exponential cutoff sweep sounds even.
- **In-clip automation** for repeatable sweeps:
  - Open a clip's **Envelopes** lane. Choose **Auto Filter → Frequency** and draw a curve inside the clip. Loop the clip — sweep repeats with the clip.
- **LFO-driven sweeps** (continuous motion, not one-shot):
  - Live's **LFO** device (Live 12 Suite) → map output to Auto Filter Frequency. Rate 1/4 to 1 bar, depth 30–60%. The filter wobbles slowly; useful for sustained pads or dub effects.
  - For the side-chain-feeling wobble in dubstep / bass music, use **LFO Tool**'s curve, or build it with stock: **LFO** device with hand-drawn curve.
- **Sweep on a bus (group track)**:
  - Group tracks to a bus, place Auto Filter on the group, automate at the bus level — sweeps every element inside the group together with one envelope.
- **Resonance modulation** for extra drama:
  - Automate resonance alongside cutoff — start resonance 0, ramp to 50% as cutoff approaches its target. Adds whistle/emphasis exactly at peak sweep moment.
- **Use Live's Envelope Follower (Live 12)** to drive filter cutoff from a sidechain audio source — kick triggers filter close, releases back open. Different from LFO; tied to actual transient timing.
- Common sweep contexts:
  - Build into a drop: LPF open on the chord/lead bus, HPF rise on the drum bus.
  - Breakdown exit: LPF close on everything → 1 beat of silence → drop hits with LPF fully open.
  - DJ-style filter performance: LPF on the master, hand-automated for live filtering.

## When to use
Every section transition; sustained motion in breakdowns; dub effects; build-ups; any time you want a track to feel like it's "moving into" or "out of" the mix.

## When NOT to use
Skip on already-narrow-bandwidth elements like sub bass or bell-shaped leads where there's no top end to remove or expose. Don't overuse — a track with constant filter sweeping starts to feel seasick.
