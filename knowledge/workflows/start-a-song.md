---
id: start-a-song
title: Start a song
tags: [workflow, arrangement, sketch]
synonyms: [starting, opening, kick-off, getting-going, blank-page, first-thirty-minutes, sketch, skeleton]
intent: workflow-recipe
related: [tempo-genre-targets, fourOnFloor, compose-chord-progression, gain-staging]
spv: []
---

## When to use this
The producer just opened an empty project and says "I don't know where to start" or "help me sketch something". This recipe gets a loopable 8-bar idea down in roughly thirty minutes so momentum exists before perfectionism kicks in.

## Sequential recipe

1. **Lock the tempo first** — call setTempo(120) for house/pop, 140 for techno/dubstep half-time, 90 for hip-hop, 174 for DnB. Tempo decides everything downstream, so commit before any notes exist.
2. **Set the key** — call setKey('A', 'minor'). A minor is the most-used key in modern electronic and pop music; it sits in vocal range and every sample pack ships content in it. Only deviate if the producer has a specific reference track.
3. **Drop a reference loop for vibe** — call findSample with a descriptor like "warm analog drums 120bpm" and dropSample on a new audio track at bar 1. Pull it down to -12 dB on the mixer (setMixer trackIndex volume=-12). This is a temporary anchor; mute or delete once the kit is built.
4. **Build the rhythm spine** — createMidiTrack('drums'), then generatePattern('fourOnFloor', drumIndex, bars=8). For broken-beat genres use 'breakbeat' or 'amenBreak'. The pattern should be on the grid, no swing yet.
5. **Load a drum kit that fits the vibe** — loadDevice(drumIndex, 'DrumRack', preset='House Kit 808') or similar. If the producer said "lo-fi", reach for a dusty MPC-style kit instead.
6. **Add a chord layer** — createMidiTrack('chords'), then load a soft poly first: loadDevice(chordIndex, 'Wavetable', preset='Warm Pad'). Now writeChordProgression(chordIndex, 'pop-minor', bars=8) writes a voice-led i-VI-III-VII loop in the session key (A minor). For other vibes pass a different slug ('lofi', 'trap', 'edm-minor', 'neosoul') — call listChordProgressions() if unsure. Keep it ducking-friendly — bring chord track down to -10 dB.
7. **Add a bass that locks to the kick** — createMidiTrack('bass'), generatePattern('rootFollow', bassIndex, source=chordIndex) so the bass plays the root of each chord on the offbeats. Load a sub: loadDevice(bassIndex, 'Operator', preset='Sine Sub'). Sidechain it: setSidechainSource(bassIndex, drumIndex, band='kick').
8. **Add one melodic hook** — createMidiTrack('lead'), composeWithContext(leadIndex, 'lead', bars=4). This reads the chord and bass tracks already in the session and writes a chord-aware motif that complements them. Pick a plucky preset: loadDevice(leadIndex, 'Wavetable', preset='Pluck Bell').
9. **Quick gain stage** — confirm the master bus peaks at about -6 dBFS with no clipping. If anything is screaming, pull the offender down 3-6 dB on its mixer fader. Do not reach for the master fader.
10. **Loop bars 1-8 and walk away for two minutes** — fresh ears decide whether this sketch is worth developing or worth scrapping. Save the project before the break.

## Decisions producers face
- **Genre target** → drives BPM, drum pattern choice, and default kit. Ask if the producer hasn't named one.
- **Vibe (warm / clean / aggressive)** → drives device chain. Warm = analog presets + tape saturation; clean = Wavetable + minimal FX; aggressive = distorted bass + tight transients.
- **Vocal-led or instrumental** → if vocal, leave a 200 Hz-3 kHz pocket empty in the chord layer. If instrumental, the chord layer can fill that space with movement.
- **Loop-based or arrangement-first** — most producers should loop. Cinematic / song-form writers may prefer sketching a 32-bar arrangement skeleton instead.
- **Sample-first or synth-first** — sample-first is faster to vibe; synth-first gives more control over the final mix.

## When NOT to use this
Skip this recipe when the producer already has a clear reference track, a vocal stem to build around, or a specific melodic idea humming in their head. In those cases jump straight to capturing the existing idea rather than building from defaults — boilerplate kills momentum when inspiration is already present.
