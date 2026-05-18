---
id: make-a-drop
title: Make a drop
tags: [workflow, arrangement, edm, drop]
synonyms: [drop-section, building-a-drop, big-moment, edm-drop, chorus-replacement, payoff]
intent: workflow-recipe
related: [build-tension, breakdown-design, sidechain-bass]
spv: [dropImpactWide]
---

## When to use this
The producer is writing electronic music and needs the high-energy payoff section — the moment after the breakdown where everything hits. Says "I need a drop" or "this build needs somewhere to land". Applies to house, dubstep, trap, future bass, big-room, drum & bass.

## Sequential recipe

1. **Define the drop's length first** — most modern drops are 16 or 32 bars. Decide before writing. createMidiTrack for placeholder if needed and mark the section boundaries in the arrangement view.
2. **Write the build before the drop** — 8 bars minimum. Build is where you remove low end (HPF automation on the bass), pile on snare rolls, risers, and white-noise sweeps. The build must end on a beat of silence or near-silence one beat before the drop — that gap is what makes the drop hit.
3. **Place the impact hit on the downbeat** — dropSample('impact_boom_long') exactly on bar 1 of the drop. Pull it down to -8 dB. This is the cinematic "boom" that announces the drop. Pair with a reverse crash one bar earlier on a dedicated FX track.
4. **Drop kick lands on the same downbeat** — the kick pattern starts immediately, no delay. generatePattern('fourOnFloor', drumIndex, bars=16) for house, generatePattern('trapDrop', drumIndex) for trap with the kick on 1 and the 808 sliding.
5. **Bass enters with the kick** — the drop's bass should be the main melodic identity. Layer two basses: a sub (sine, Operator preset 'Sine Sub') for the low end, and a mid bass (Wavetable, preset 'Reese' for DnB or 'Growl Bass' for dubstep) for character. Sidechain both to the kick: setSidechainSource(subBass, kick) and setSidechainSource(midBass, kick).
6. **Bring back the chord / lead from the breakdown** — the listener heard a melody in the breakdown; the drop must reference it. Reuse the same MIDI on a thicker patch (Wavetable saw stack with detune=15c, voices=7, unison spread=80%). generateVariations(breakdownChordTrack, mode='octaveUp', bars=16) to write the drop layer.
7. **Add the top-end percussion loop** — createMidiTrack('topPerc'), dropSample('shaker_groove_120') or generatePattern('hihatRolls', topPercIndex, density='high', bars=16). This sits at 6-12 kHz and provides energy continuity.
8. **Stack ear-candy FX every 4 bars** — every 4 bars place a small accent: a vocal chop, a tom fill, a reverse hi-hat, a riser tail. dropSample on an FX track at each 4-bar boundary. Mute everything in solo and check timing.
9. **Pump the master with sidechain glue** — setSidechainSource(masterBus, kick, mode='glue', depth=2dB, attack=5ms, release=200ms). This is the subtle whole-mix pump that makes drops feel alive.
10. **Apply the drop SPV** — applySpv('dropImpactWide', dropSectionBus) which automates filter open, stereo width opening, and reverb tail bloom across the first 4 bars of the drop.
11. **Reference and gain stage** — A/B against a reference drop in the same genre at matched loudness. Your drop's perceived energy should equal or exceed the reference. If it feels limp, the issue is usually the contrast with the build, not the drop itself — pull more out of the breakdown.

## Decisions producers face
- **Drop type** — sustained chord drop (house, future bass), bass-led drop (dubstep, DnB), vocal-chop drop (pop-EDM), or rhythmic drop (techno, tech house). Each has a different focal element.
- **Half-time or full-time** — dubstep and trap typically halve the drum tempo at the drop, doubling perceived weight. House and techno stay on the grid.
- **Second drop variation** — the second drop must differ from the first. Common moves: add an extra layer, change the bass pattern, add a vocal hook, or breakdown-and-rebuild halfway through.
- **Length** — 16 bars feels club-standard, 32 bars feels album-cut. Shorter drops have higher impact per second.
- **Wide or focused** — wide stereo drops feel epic; focused mono-leaning drops feel aggressive. Pick based on subgenre.

## When NOT to use this
Skip when writing genres that do not use the build/drop convention — ambient, jazz, classical, most indie rock, lo-fi hip-hop. Forcing a drop structure onto music that wants gradual development will feel mechanical. Also skip on a first sketch; design the loop and the breakdown first, then write the drop into the arrangement.
