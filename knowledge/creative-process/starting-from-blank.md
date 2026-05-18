---
id: starting-from-blank
title: Starting from blank
tags: [creative-process, writer's-block, sketch, ideation]
synonyms: [blank page, writer's block, beat block, can't start, no ideas, stuck, kickoff]
intent: creative-process
related: [finishing-vs-perfecting, reference-tracking-methodology, iteration-and-versioning]
spv: []
---

## What producers mean
"Starting from blank" describes the resistance to opening Live and committing to anything when no idea is pre-formed. It's not a lack of ability — it's an excess of optionality. With 4,000 presets and 600 samples one click away, the producer freezes. When someone says "I have beat block" or "I can't get past the kick drum," this is the problem.

## In practice

**Three reliable starting strategies:**

1. **Reference-track anchor.** Drop a commercial song you love onto an audio track at -12 dB. Loop a 16-bar section. Sketch around it — match the tempo, swap your kick for a similar one, write a melody that fits the chord rhythm. The reference is scaffolding. Delete it when your sketch stands on its own. See `reference-tracking-methodology`.

2. **Constraint as fuel.** Choose three constraints before opening Live:
   - One synth and one drum kit, no other instruments
   - One sample folder, no Splice browsing
   - 30 minutes, then save and walk away regardless of state
   - One chord progression and one tempo, no second-guessing
   Constraints kill the optionality that creates paralysis. The producer who limits themselves finishes; the one with unlimited choice browses presets for two hours.

3. **Capture-first.** If a melodic fragment is humming in your head, record it before opening anything else. Voice memo on your phone, or call `record(midi)` on a keyboard track in Live. The fragment becomes the seed. Trying to "find" an idea inside Live is harder than capturing one that already exists.

**The 30-minute sketch rule:** any session that doesn't have a loopable 8-bar sketch within 30 minutes is in trouble. At minute 30, save what exists, name the file, walk away. Sessions that drag past 90 minutes without a sketch typically end in zero usable material.

**Antidotes to specific blocks:**

- **"I don't know what genre to make"** → pick one with a clear BPM. Hip-hop at 90, house at 122, DnB at 174. The BPM does half the work.
- **"My drums sound bad"** → load a Splice loop, time-stretch to your project tempo, leave it as a temporary reference rhythm. Build around it. You can chop or replace later.
- **"My chords are boring"** → start with two chords, not four. A two-chord vamp leaves room for melodic interest to carry the song.
- **"I don't have a melody"** → write the bass line first. Many memorable songs are bass-led (Daft Punk "Around the World," Seinfeld theme). The melody emerges from what the bass implies.
- **"Everything I make sounds the same"** → change one foundational variable from your last session: a different tempo, different key, different lead synth. Force novelty at the foundation; familiarity at the foundation produces familiarity at the surface.

**The blank-project default:** Live's default template is empty MIDI and audio tracks. Customize it. Set up a template with:
- A kick drum on track 1 with a Glue Compressor + EQ
- A bass track with sidechain routing from the kick
- A chord track with a default Wavetable pad
- A return track with reverb and delay pre-loaded
- The Limiter on the master
- Project key set to A minor, tempo 120
Starting from this template eliminates 5-10 minutes of setup friction every session.

## Aura tools
Aura's `startProject(genre, vibe)` instantiates a template session with the conventions above. `findSample('reference: <descriptor>')` drops a vibe anchor. The agent should default to the 30-minute sketch flow described in `workflows/start-a-song.md` when a producer says they don't know where to start — explicit recipe beats open-ended encouragement.

## When to use
Use the constraint-and-anchor approach whenever an empty session feels heavy. Producers who keep a personal template and a curated reference playlist eliminate most blank-page anxiety mechanically.

## When NOT to use
Don't apply this when the producer is **finishing** an existing session — switching to "start fresh" mode mid-mix is procrastination dressed up as inspiration. Identify whether the session needs starting or finishing energy and pick the matching workflow.
