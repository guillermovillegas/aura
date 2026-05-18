---
id: delay-techniques
title: Delay Techniques
tags: [effects, delay, echo, time-based]
synonyms: [throw delay, feedback freakout, tempo-sync, slap, ping-pong, tape delay, dub delay, dotted eighths, echo, repeats, bouncing delay]
intent: shape-effect
related: [reverb-design, vocal-delay-throws, dub-style-effects]
spv: [delayed@effect, slap@delay, dub@delay, pingpong@delay]
---

## What producers mean
Delay is repetition of a signal at a discrete time interval, unlike reverb which is diffuse reflections. The flavor depends on time, feedback, and color. "Slap" is a single fast echo (60–120 ms, no feedback) for old-school presence; "ping-pong" alternates L/R taps for stereo width; "tape" adds wow/flutter and high-frequency loss per repeat; "dub-style" pushes feedback near self-oscillation and modulates filters mid-tail; "dotted-8ths" is the Edge/EDM trick (3/16 sync) that produces a galloping rhythmic counterline. Producers "throw delay" on a specific word or hit — a one-shot send that creates a tail without delaying the dry source.

## How to achieve it in Live 12 stock devices
Slap delay (rockabilly, vintage vocal):
1. `loadDevice` **Delay**, Sync off, Time L/R both **80–110 ms**, Feedback **0%**, Mix **15–25%**.
2. **EQ Eight** on the delay output rolling off above 6 kHz for a vintage tone.

Ping-pong (stereo bouncing):
1. **Delay**, Link off. L = 1/4, R = 3/8 (or 3/16 and 1/4) for cross-rhythm. Feedback **35–50%**, Ping Pong button engaged.
2. Width 100%, Filter band-pass 200 Hz – 5 kHz.

Tape delay (warm, degrading):
1. **Echo**, Mode **Sync**, Time 1/4 dotted, Feedback **40%**.
2. Character section: Wobble **30%**, Flutter **20%**, Noise **10%** — emulates tape transport instability. Engage **Drive** at 3–5 dB.
3. Filter: HP 200 Hz, LP 4–5 kHz — every repeat darker and grimier.

Dub-style delay (Jamaican / King Tubby):
1. **Echo**, Feedback **70–85%** (just under self-oscillation), Filter sweepable via macro.
2. Add **Auto Filter** post-Echo, LP cutoff automated by hand or mapped to a macro — manually ride the tail's brightness.
3. `setMixer` send level automated to bring the throw in on a single word, then back down.

Dotted-8ths (anthemic lead):
1. **Delay**, Sync on, Time **3/16** both sides, Feedback **30–45%**, Mix **30%** on a return.
2. **EQ Eight** post-Delay: gentle HP at 250 Hz so the rhythmic echo doesn't muddy the chord bed.

Feedback freakout (special effect / build-up):
1. **Echo**, automate Feedback from 50% → 95% over 2 bars, simultaneously sweep Filter from open to narrow band-pass. Cut Feedback hard at the drop.

Throw delay (one-word vocal throw):
1. Vocal → return with **Echo**, 100% wet, Feedback **25%**, Time 1/4 dotted.
2. Send level normally **−∞**, automate up to **−6 dB** for the throw word only via `setMixer` automation.

Aura: `applySpv` "dotted delay" loads the 3/16 Delay on a return; `applySpv` "tape delay" loads the Echo recipe with wobble/flutter preset.

## When to use
Vocals (throws, slap, dotted reinforcement), leads (rhythmic interest), guitars (slapback, dub), drums (parallel delay return for groove). Tempo-sync defaults; free-time only when intentionally dragging behind the grid.

## When NOT to use
Bass and kick — comb filtering and timing smear. Already-rhythmic percussion at fast subdivisions where the delay would clash with the source. Avoid stacking delay on a vocal that already has reverb without first carving low-mids on the delay return — the two effects compound into wash.
