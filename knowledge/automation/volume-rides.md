---
id: volume-rides
title: Volume rides
tags: [automation, mixing, vocals, dynamics]
synonyms: [vocal ride, ride the vocal, bus rides, mix automation, gain rides, level automation, volume automation, ride the fader]
intent: apply-automation
related: [filter-sweep-design, automation-curves, live-clip-vs-arrangement-automation]
spv: []
---

## What producers mean
A "volume ride" is hand-drawn level automation that adjusts a track's gain across a section — phrase by phrase, word by word, or hit by hit. Mix engineers ride vocals to push every consonant and quiet word into the same perceived level *before* compression, instead of relying on a compressor to do all the dynamics work. Result: less compression artifact, more transparent dynamics. Producers ride drum buses to push specific drum hits into prominence (the snare on bar 4 of every 8-bar phrase, for instance) and ride the bass against the kick for subtle pumping. Riding is hands-on, ear-driven, and the opposite of "set the threshold and walk away".

## How to do it in Live 12 stock
- **Arrangement view setup**:
  - Press **A** to show automation lanes on every track, or select a track and press **B**.
  - Choose the **Mixer → Volume** parameter from the lane dropdown. Live shows a horizontal line at the current fader position.
  - Draw points with **Draw mode** (B toggle) or click and drag in a section to create breakpoints.
- **Vocal ride workflow**:
  1. **Compress lightly first** — VocalCompressor or Glue Comp with 2:1 ratio, 2–3 dB GR on peaks. Ride the rest manually.
  2. Loop the vocal section. Listen with the full mix.
  3. For every word that sits too low, draw a +2 to +4 dB bump from just before the consonant to the end of the word.
  4. For every word that pokes out, draw a -2 to -4 dB dip.
  5. Aim for *every syllable* to feel equally present. The fader graph will look like a heartbeat — constant micro-moves.
- **Drum bus rides**:
  - Snare emphasis: +1 to +2 dB on the backbeat of every 4 bars during chorus.
  - Kick emphasis: +1 dB on the downbeat of each section's start.
  - Drum bus -1 dB during verse, 0 dB during chorus — keeps verse drums supportive and chorus drums dominant.
- **Bass rides** for genres without sidechain:
  - Manually dip the bass -2 dB under each kick hit, draw a quick V-shape across the kick's transient window.
  - Push bass +1 dB during the busiest melodic moments.
- **Live drawing tools**:
  - **Bezier handles** (Live 12) — drag a breakpoint's middle handle for curve shapes. Exponential curves work for fades; S-curves for smooth dips.
  - **Snap to grid** off when drawing rides — you want sub-grid precision.
  - **MIDI controller fader → record automation**: arm Automation Record (top toolbar), assign a MIDI fader (Cmd/Ctrl+M, then move the fader, click the volume), record-pass while playing the section, then refine the resulting envelope.
- **Why ride instead of compress harder**: a 6 dB ride before a 3 dB compressor sounds way more natural than a 9 dB compressor. The ride preserves transients, the compressor only tames remaining peaks.

## When to use
Vocals in every genre (essential for pop, R&B, rock, indie). Drum buses where specific hits should pop. Bass when sidechain isn't appropriate. Any track where dynamics matter more than absolute consistency.

## When NOT to use
Skip rides on consistent-level material (pads, sustained synths, programmed parts at fixed velocity) — there's nothing varying to ride. Don't ride a track you're going to heavily compress later; rides get erased by aggressive compression.
