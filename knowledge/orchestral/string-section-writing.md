---
id: string-section-writing
title: String section writing
tags: [orchestral, strings, technique, articulation, voicing]
synonyms: [string writing, divisi, pizzicato, tremolo, col legno, harmonics, double stops, string articulations]
intent: shape-orchestral-production
related: [orchestra-anatomy, mockup-and-realism, voicing-and-doubling, orchestral-mixing]
spv: []
---

## What the string section does
The string section is the orchestra's emotional engine. It can sustain (pads, swells), articulate fast (runs, ostinati), play chordally, play melodically, and accompany dialogue more transparently than any other family. Most cues spend at least half their time on strings.

## Articulations — what each one does
- **Sustain (arco / legato)** — bowed long notes; the default. Use for melody, pads, sustained accompaniment.
- **Staccato** — short detached bow strokes; rhythmic figures, accents. Crisper than spiccato.
- **Spiccato** — bouncing bow; light, fast detached notes. The most common short articulation for fast accompaniment.
- **Marcato** — accented, separated notes with weight; declamatory.
- **Pizzicato (pizz)** — plucked. Light, dry, percussive; great for rhythmic accompaniment or transparent texture. Bartok pizz (snap pizz) is a louder snap against the fingerboard.
- **Tremolo** — rapid back-and-forth bow strokes on a single pitch; tension, suspense, shimmer. Fingered tremolo alternates between two pitches.
- **Trill** — rapid alternation between two adjacent pitches with the left hand; ornamental tension.
- **Sul ponticello** — bowing near the bridge; thin, glassy, harmonics-rich, eerie. Common in horror.
- **Sul tasto** — bowing over the fingerboard; soft, flutey, less harmonic content. For tender material.
- **Col legno** — striking with the wood of the bow; percussive clicks (Holst's Mars).
- **Harmonics** — touched lightly at nodal points; flute-like, pure, otherworldly.

## Voicing
- **Divisi** — splitting a section into multiple parts (e.g. violins 1 divided into upper and lower halves playing different notes). Allows real chords from one section.
- **Double stops** — two notes played simultaneously by one player; possible but limits articulation choices.
- **Unisons across sections** — violin 1 + violin 2 in unison is brighter than divisi; viola + cello in unison is rich tenor. Doubling at the octave is standard for melodic prominence.

## Bowing direction
Down-bow (heavier) and up-bow (lighter) shape accent and phrasing. For mockup work, vary velocity on slurred passages so accents fall on down-bow positions (typically beat 1, 3 in common time).

## Common pitfalls in mockup
- All sustains with no articulation change — sounds like a synth pad
- Pizz used for melody — pizz is hard to sustain a melodic line; use for rhythm/accompaniment
- Tremolo at the wrong speed for the tempo — let the library handle the speed (measured tremolo) or use the unmeasured patch and trust it
- Heavy reverb on pizz — kills the dry attack that makes pizz identifiable

## How to evoke in Live 12 stock devices
- Sample-library sustains: CC1 dynamic curve drawn for every phrase; light Hybrid Reverb hall send (1.8 s 18% wet)
- Tension as a string substitute: Bow excitator Force 0.7, Damping 0.18, Decay 0.85, Body Violin medium
- Tremolo emulation: Beat Repeat 1/32 chance 100% on a sustained patch; or Tension with Excitator Velocity LFO at 8 Hz
- Pizz: Tension Plectrum Force 0.55, Damping 0.6, Decay 0.25, Body Guitar small, very dry; or sample-library pizz patch with light Drum Buss Transients +6%
- Sul ponticello fake: EQ Eight cut 200 Hz to 2 kHz by 6 dB on a sustain patch, boost 5 kHz +3 dB, add Saturator Soft Sine 1 dB

## When to invoke
User asks for "string writing", "string articulation", "pizzicato", "tremolo", "divisi", "sul ponticello", "make my strings more real".
