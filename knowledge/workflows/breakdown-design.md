---
id: breakdown-design
title: Breakdown design
tags: [workflow, arrangement, breakdown, dynamics]
synonyms: [strip-back, break, intro-break, mid-break, contrast-section, quiet-section, breather]
intent: workflow-recipe
related: [build-tension, make-a-drop, arrangement-conventions]
spv: [breakdownIntimate]
---

## When to use this
The arrangement needs a quieter contrast section before a high-energy return. The producer says "the song is too constant" or "I need a breather before the drop". Breakdowns are the inhale that gives the exhale (drop / chorus) its power.

## Sequential recipe

1. **Place the breakdown where it earns the return** — most common positions: bars 33-48 (after first drop, before second drop) for club tracks, or after the first chorus for pop. Mark the section boundary; breakdowns are typically 8 or 16 bars.
2. **Identify what to keep and what to mute** — call listTracks. The strip-back rule of thumb: keep one melodic element (chord or pad), keep the vocal if present, mute everything rhythmic. Drums out, bass out, percussion out, leads out.
3. **Filter and re-pitch the kept element** — the pad or chord that remains needs treatment to feel like a different space. loadDevice(chordIndex, 'EQ Eight') with HPF automation rising to 200 Hz, OR add reverb: loadDevice(chordIndex, 'Reverb', preset='Long Hall', decay=4s, dry/wet=40%). The element should feel further away than it did in the previous section.
4. **Introduce a new melodic idea** — this is the moment to write the song's most memorable melody. createMidiTrack('breakLead'), generatePattern('melodicHook', breakLeadIndex, bars=8, key=projectKey). Load an emotional patch: loadDevice(breakLeadIndex, 'Wavetable', preset='Piano Soft') or 'Operator' with a bell-like preset.
5. **Add a sub-pad for warmth** — createMidiTrack('subPad'), write whole notes following the chord progression, loadDevice(subPadIndex, 'Wavetable', preset='Warm Pad') with attack=800ms so it swells in. Pull to -18 dB; this is glue, not a feature.
6. **Reintroduce vocals or a vocal chop** — if there's a vocal, the breakdown is its showcase. Mute the doubles and harmonies, leave only the lead, lean into reverb (vocal reverb send up to -6 dB instead of -15 dB). Or dropSample('vocal_chop_emotive') for instrumental tracks.
7. **One percussive heartbeat only** — total silence in percussion feels jarring. Leave one element: a soft kick on beat 1 of each bar, OR a shaker pattern, OR a single rim click. createMidiTrack and generatePattern('downbeatOnly', percIndex, bars=8).
8. **Sound design textures** — dropSample('vinyl_crackle_loop') or dropSample('field_recording_rain') at -24 dB on a dedicated texture track. These sub-audible textures make the breakdown feel like a different room without the listener consciously hearing them.
9. **Automate the breakdown into existence** — at the boundary between the previous section and the breakdown, automate a downsweep: setDeviceParam(drumGroupBus, lowpassCutoff, automation: 20kHz→200Hz across 1 bar). The drums dissolve rather than cut abruptly.
10. **Plan the exit before writing the entrance** — the last 2 bars of the breakdown become the build into the next section. Write the snare roll, riser, and re-pitched elements in place before considering the breakdown complete. See workflow:build-tension for the build details.
11. **Apply the breakdown SPV** — applySpv('breakdownIntimate', breakdownGroup) which sets reverb sends, EQ tilt (darker), and automation curves consistent with intimate-space treatment.

## Decisions producers face
- **Length** — 8 bars feels tight, 16 bars feels cinematic, 32 bars risks losing momentum unless the new melody is exceptional.
- **Vocal-led or melody-led** — vocal breakdowns put the singer front-and-center; melody-led breakdowns showcase a new instrumental hook. Both are valid; not both at once.
- **Total silence vs minimal pulse** — true silence (no percussion) reads as song-form / album style. Minimal pulse (heartbeat kick) reads as club-aware.
- **Same chords or new chords** — repeating the existing progression with new instrumentation creates continuity. Introducing a new progression creates a "B section" feel. Pop favors the former, post-rock the latter.
- **Reverb tail of the previous section** — let it bleed into the first bar of the breakdown unmuted. Hard cuts break the spell.

## When NOT to use this
Skip this recipe in genres that maintain consistent energy throughout — minimal techno, certain DJ tools, hardcore, footwork. Also skip if the arrangement is already short (under 3 minutes); breakdowns eat real estate. A 2:30 pop song uses a bridge or middle-8 instead of a full strip-back breakdown.
