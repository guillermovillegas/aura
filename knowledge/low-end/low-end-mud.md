---
id: low-end-mud
title: Removing Low-End Mud and Low-Mid Clutter
tags: [low-end, eq, clarity, mix-fix]
synonyms: [muddy, mud, boxy, woolly, cluttered, congested, thick in a bad way, boomy in a bad way, lacks clarity, soupy, blanket on the mix, undefined low-mids]
intent: shape-low-end
related: [bass-clarity-rolloff, fat-bass-weight, tight-controlled-bass]
spv: [muddy@mix, boxy@vocal, woolly@bass, congested@low-mids]
---

## What producers mean
"Muddy" almost always points to a buildup between roughly 150 Hz and 400 Hz where the fundamentals of bass, kick body, low piano, low guitar, and male vocal chest resonance pile up. The mix feels blanketed; individual sources lose definition. "Boxy" is the narrower complaint around 300–500 Hz; "woolly" leans 180–250 Hz on bass and toms.

## How to achieve it in Live 12 stock devices
- EQ Eight on the offending source: bell cut at 200–400 Hz, Q 1.0–1.8, -3 to -6 dB. Sweep with a narrow boost first to find the worst frequency, then invert.
- On busy stems (guitar bus, pad bus, vocal), cut a broad 1–2 dB shelf or wide bell at 250 Hz to make space for the bass and kick.
- Multiband Dynamics: target 180–350 Hz with downward compression, threshold so it only triggers on the loudest blooms (2–4 dB GR), attack 10 ms, release 80 ms — dynamic mud reduction.
- High-pass non-bass elements (pads, hats, vocals, FX) at 80–120 Hz with EQ Eight HP slope 24/48 dB/oct to clear the low-mid foundation.
- Saturator (Soft Sine, low Drive) AFTER the cut to re-add controlled harmonic richness without bringing back the build-up.

## When to use
Whenever the mix sounds blanketed, when summing stems reveals a buildup the soloed tracks didn't show, or after adding multiple low-mid-heavy parts (Rhodes + bass + kick + male vocal).

## When NOT to use
On a single soloed source that needs body — over-scooping 250 Hz makes vocals thin and acoustic guitars brittle. Always re-check cuts in the full mix context.
