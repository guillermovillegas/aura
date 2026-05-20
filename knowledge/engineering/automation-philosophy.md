---
id: automation-philosophy
title: Automation philosophy — when, where, how much
tags: [engineering, automation, mixing, arrangement]
synonyms: [automate, automation-curves, parameter-automation, riding-faders]
intent: shape-engineering
related: [automation-curves, dynamic-arrangement, sidechain-math, finish-a-song]
spv: []
---

## Automation as the third dimension
Static mix decisions answer "what does this sound like?" Automation answers "what does this sound like at this moment?" A mix without automation sounds like a beat; a mix with automation sounds like a song. The difference is the listener's attention being guided.

## What to automate, by priority
1. Vocal rides: ride 0.5-2 dB on phrases that lean back or push forward; this is the most-noticed automation in any mix.
2. Filter sweeps on builds: high-pass climbing from 100 Hz to 1 kHz over 8 bars before a drop is the EDM staple.
3. Reverb / delay sends: send level rises into a transition, falls on the drop. Adds and subtracts space.
4. Drum bus level into the drop: -2 dB right before, full level at bar 1. Creates contrast.
5. Synth filter cutoff during sustained sections: 4-8 bar slow opens / closes keep the timbre alive.

## How much
Subtle automation (0.5-2 dB level, 5-10% filter cutoff) is felt, not heard, and is the bulk of professional mixes. Dramatic automation (filter from 200 Hz to 20 kHz, level +6 dB) is for transitions and arrangement moves.

If you can name the automation while listening (the filter just opened), it is doing its job for an arrangement move. If you can name it during a chorus, you have overdone it.

## When not to automate
- Verses that already have arrangement variation: layering automation on top adds noise without function.
- The first time through an idea: leave automation for the repeat so the listener notices the difference.
- Genre-defining static elements: a tech-house bassline that pumps with the kick should not also be automated; the pump is the motion.

## Curve shapes
- Linear: predictable, often too mechanical. Use for slow rides.
- Exponential: starts slow, accelerates. Use for filter sweeps on builds.
- Logarithmic: starts fast, slows. Use for releases out of a drop.
- Step: snap to value at a specific point. Use for arrangement gates (mute / unmute).

In Live 12: click on the automation curve handle to switch between linear and B-spline (smooth) interpolation. Right-click a curve segment to access shape presets.

## Where producers go wrong
- Automating everything: a static reference is what makes automation feel like motion. If everything moves, nothing does.
- Automating master fader: kills the arrangement work; use bus level instead.
- Automation that is not committed to the project: render the section, A/B without the automation, and check the move actually adds something.
- Macro-mapped automation that automates 4 parameters at once with poorly chosen ranges: one of the four will sound wrong, breaking the whole move.
