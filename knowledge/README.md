# Aura knowledge corpus

Markdown notes that ground Aura's agent in producer vocabulary. Every
chat turn auto-retrieves the top-K snippets relevant to what the user
said and injects them into the system prompt. The agent can also call
`searchKnowledge(query, k)` explicitly when it needs more depth.

The Rust side walks this tree on startup, parses each file's
frontmatter, and upserts rows into a SQLite FTS5 index. Drop a new
`.md` file in any subfolder and Aura picks it up on next launch.

## How the agent uses it

- **Auto-RAG (default):** every chat turn embeds the top-K snippets
  matching the user's message into the system prompt — the agent
  doesn't have to ask.
- **Explicit lookup:** the `searchKnowledge(query, k)` tool runs the
  same FTS5 query on demand when the agent needs deeper context for a
  specific action.
- **Compatibility re-ranking:** for sample/preset/pattern suggestions,
  matching corpus entries supply "reasons" the suggestion fits the
  current session.

## Categories

Each subfolder is one taxonomy bucket. The `intent` frontmatter (e.g.
`shape-character`, `diagnose-fix`) is how the agent groups files for
retrieval; the folder is how humans browse.

| Category | Files | Intent | Scope | Examples |
|---|---|---|---|---|
| [`ableton-library/`](ableton-library/) | 5 | reference-library | Live's factory + user library, preset formats, Splice integration. | [`factory-packs.md`](ableton-library/factory-packs.md), [`preset-formats.md`](ableton-library/preset-formats.md) |
| [`arrangement/`](arrangement/) | 8 | shape-arrangement | Macro-arrangement moves: call/response, removal, sixteen-bar roadmaps, turnarounds. | [`sixteen-bar-blocks-roadmap.md`](arrangement/sixteen-bar-blocks-roadmap.md), [`dynamic-arrangement.md`](arrangement/dynamic-arrangement.md) |
| [`automation/`](automation/) | 7 | apply-automation | Curves, filter sweeps, macros, parameter modulation, clip vs arrangement automation. | [`automation-curves.md`](automation/automation-curves.md), [`macro-controls.md`](automation/macro-controls.md) |
| [`brightness/`](brightness/) | 3 | shape-brightness | The bright/air/harsh axis — presence vs harshness. | [`brightness-air.md`](brightness/brightness-air.md), [`brightness-harsh.md`](brightness/brightness-harsh.md) |
| [`business/`](business/) | 5 | business-knowledge | Distribution, metadata, sample clearance, sync licensing, streaming-loudness strategy. | [`distribution-and-distros.md`](business/distribution-and-distros.md), [`sync-licensing-basics.md`](business/sync-licensing-basics.md) |
| [`character/`](character/) | 8 | shape-character | Tonal character vocabulary: warm/vintage, lo-fi, ethereal, aggressive, etc. | [`warm-vintage.md`](character/warm-vintage.md), [`lo-fi-character.md`](character/lo-fi-character.md) |
| [`collaboration/`](collaboration/) | 4 | collaboration | Stem handoff conventions, remote vocalist workflow, Splice collaboration. | [`sending-stems.md`](collaboration/sending-stems.md), [`session-handoff-conventions.md`](collaboration/session-handoff-conventions.md) |
| [`creative-process/`](creative-process/) | 6 | creative-process | Decision fatigue, finishing vs perfecting, blank-page strategies, versioning. | [`finishing-vs-perfecting.md`](creative-process/finishing-vs-perfecting.md), [`starting-from-blank.md`](creative-process/starting-from-blank.md) |
| [`dj-mixing/`](dj-mixing/) | 6 | dj-mixing | Beatmatching, EQ swap, harmonic mixing (Camelot), cue points. DJ-side, not production. | [`harmonic-mixing-camelot.md`](dj-mixing/harmonic-mixing-camelot.md), [`eq-swap-mixing.md`](dj-mixing/eq-swap-mixing.md) |
| [`dynamics/`](dynamics/) | 5 | shape-dynamics | Punchy/squashed/glued axis — compression-flavored descriptors. | [`punchy-transients.md`](dynamics/punchy-transients.md), [`sidechain-pumping.md`](dynamics/sidechain-pumping.md) |
| [`effects/`](effects/) | 6 | shape-effect | Per-effect family entries (reverb, delay, chorus, distortion, phaser, auto-filter). Aesthetic, not DSP-technique. | [`reverb-design.md`](effects/reverb-design.md), [`delay-techniques.md`](effects/delay-techniques.md) |
| [`film-scoring/`](film-scoring/) | 18 | shape-composer-style | Composer-specific entries (Zimmer, Williams, Herrmann, Morricone, Hisaishi…) + hybrid-scoring + trailer-sting recipes. | [`hans-zimmer.md`](film-scoring/hans-zimmer.md), [`braaam-and-trailer-stings.md`](film-scoring/braaam-and-trailer-stings.md) |
| [`genres/`](genres/) | 172 | shape-genre | One file per genre — tempo, instrumentation, signature moves. The biggest category; mostly synthesized from Wikipedia + community sources during the initial crawl. | [`2-step-garage.md`](genres/2-step-garage.md), [`acid-house.md`](genres/acid-house.md) |
| [`hardware-integration/`](hardware-integration/) | 3 | hardware-integration | Audio interface basics, external-instrument routing, MIDI clock + sync. | [`audio-interface-basics.md`](hardware-integration/audio-interface-basics.md), [`midi-clock-and-sync.md`](hardware-integration/midi-clock-and-sync.md) |
| [`instruments/`](instruments/) | 17 | shape-instrument | Live's stock instruments (Operator, Wavetable, Drift, Drum Rack, Collision, Electric…) — what each does, how to coax common sounds. | [`drift.md`](instruments/drift.md), [`drum-rack.md`](instruments/drum-rack.md) |
| [`live-performance/`](live-performance/) | 7 | live-performance | Push 3 workflow, Follow Actions, scene-launching, looper-as-instrument, set-list building. | [`push-3-workflow.md`](live-performance/push-3-workflow.md), [`follow-actions.md`](live-performance/follow-actions.md) |
| [`low-end/`](low-end/) | 5 | shape-low-end | Sub vs bass vs kick relationships — clarity, mud, tightness, weight. *Positive shaping* (cf. mix-problems for symptom-side). | [`low-end-mud.md`](low-end/low-end-mud.md), [`sub-bass-presence.md`](low-end/sub-bass-presence.md) |
| [`mastering/`](mastering/) | 6 | mastering-vocab | Mastering-chain vocabulary: LUFS targets, true-peak, dynamic range, reference tracks, tonal balance. | [`lufs-targets.md`](mastering/lufs-targets.md), [`mastering-chain.md`](mastering/mastering-chain.md) |
| [`metering/`](metering/) | 4 | metering-knowledge | K-system, LUFS vs dBFS, monitor calibration, true-peak/intersample. | [`lufs-vs-dbfs.md`](metering/lufs-vs-dbfs.md), [`true-peak-and-intersample.md`](metering/true-peak-and-intersample.md) |
| [`midi-and-groove/`](midi-and-groove/) | 6 | midi-feel | Quantize/feel, swing, humanization, velocity layering, voicings, articulation. | [`swing-microtiming.md`](midi-and-groove/swing-microtiming.md), [`humanization.md`](midi-and-groove/humanization.md) |
| [`mix-problems/`](mix-problems/) | 15 | diagnose-fix | *Symptom-driven* entries: "muddy", "harsh", "no punch", "over-compressed", "narrow stereo", etc. The first place to look when the user describes a problem. | [`muddy-mix.md`](mix-problems/muddy-mix.md), [`no-punch.md`](mix-problems/no-punch.md) |
| [`motion/`](motion/) | 5 | add-motion | Movement vocabulary: evolving textures, fluttering tremolo, swelling builds, rhythmic gating. | [`evolving-textural.md`](motion/evolving-textural.md), [`movement-modulation.md`](motion/movement-modulation.md) |
| [`orchestral/`](orchestral/) | 12 | shape-orchestral-production | Section writing, anatomy, arrangement templates, humanization, mixing — for orchestral-in-the-box work in Live 12. | [`orchestra-anatomy.md`](orchestral/orchestra-anatomy.md), [`orchestral-in-live-12.md`](orchestral/orchestral-in-live-12.md) |
| [`plugins/`](plugins/) | 10 | translate-plugin | Per-plugin entries (Pro-Q, Pro-C, Pro-L, Serum, Massive, Diva, Soothe, Decapitator…). Used to translate plugin-specific advice to/from Live stock. | [`fabfilter-pro-q.md`](plugins/fabfilter-pro-q.md), [`serum.md`](plugins/serum.md) |
| [`sampling-techniques/`](sampling-techniques/) | 6 | sampling-technique | Chop-and-flip, granular resampling, vinyl sampling, time-stretch artifacts, key/tempo detection, drum-layering. | [`chop-and-flip.md`](sampling-techniques/chop-and-flip.md), [`granular-resampling.md`](sampling-techniques/granular-resampling.md) |
| [`song-structure/`](song-structure/) | 7 | shape-arrangement | Phrasing (8/16/32 bars), dance-music structure, intro/outro conventions, tension/release, transitions/fills. *Form-side* (cf. arrangement/ for in-section move-side). | [`8-16-32-bar-phrasing.md`](song-structure/8-16-32-bar-phrasing.md), [`tension-and-release.md`](song-structure/tension-and-release.md) |
| [`sound-design/`](sound-design/) | 21 | design-sound | *Recipe-driven* — "program a 808", "design a reese bass", Operator deep-dives, sample-as-source. The cookbook. | [`program-a-808.md`](sound-design/program-a-808.md), [`design-reese-bass.md`](sound-design/design-reese-bass.md) |
| [`sound-design-principles/`](sound-design-principles/) | 15 | shape-sound-design-principle | *Philosophy-driven* — frequency real-estate, narrative function, negative space, harmonic series, foley approach. The why; sound-design/ is the how. | [`frequency-real-estate.md`](sound-design-principles/frequency-real-estate.md), [`narrative-function-of-sound.md`](sound-design-principles/narrative-function-of-sound.md) |
| [`synth-mapping/`](synth-mapping/) | 5 | shape-synthesis | Translate-from-X tables: Diva→Analog, Serum→Wavetable, Vital→Wavetable, Omnisphere→Rack, Massive→Operator/Wavetable. | [`serum-to-wavetable.md`](synth-mapping/serum-to-wavetable.md), [`diva-to-analog.md`](synth-mapping/diva-to-analog.md) |
| [`synthesis/`](synthesis/) | 15 | shape-synthesis | Synthesis fundamentals — additive, FM, granular, formant, envelope, LFO, filter, noise. Engine-agnostic primers. | [`fm-synthesis-primer.md`](synthesis/fm-synthesis-primer.md), [`filter-fundamentals.md`](synthesis/filter-fundamentals.md) |
| [`techniques/`](techniques/) | 17 | apply-technique | *DSP techniques*: parallel compression, OTT, mid-side EQ, sidechain variants, dynamic EQ, transient shaping, resampling. The how-to library; cf. effects/ for aesthetic-per-effect entries. | [`parallel-compression.md`](techniques/parallel-compression.md), [`sidechain-compression.md`](techniques/sidechain-compression.md) |
| [`tempo-feel/`](tempo-feel/) | 6 | shape-arrangement | Tempo & feel pivots: half-time, double-time, swing groove, rushing/dragging, tempo-genre targets. | [`half-time-feel.md`](tempo-feel/half-time-feel.md), [`tempo-genre-targets.md`](tempo-feel/tempo-genre-targets.md) |
| [`terms/`](terms/) | 12 | explain-term | Glossary entries — headroom, gain staging, attack time, phase, Q/bandwidth, insert vs send. | [`headroom.md`](terms/headroom.md), [`gain-staging.md`](terms/gain-staging.md) |
| [`theory/`](theory/) | 8 | music-theory | Chord functions, intervals, keys/modes, circle-of-fifths, melody writing, voicings, borrowed chords. | [`chord-functions.md`](theory/chord-functions.md), [`keys-and-modes.md`](theory/keys-and-modes.md) |
| [`tone-styles/`](tone-styles/) | 15 | shape-tone | Genre-flavored tonal palettes — 80s synthpop, 90s rave, dub techno cavern, drill 808, ambient spacious, club loud. | [`80s-synthpop.md`](tone-styles/80s-synthpop.md), [`dub-techno-cavern.md`](tone-styles/dub-techno-cavern.md) |
| [`vocal-tracking/`](vocal-tracking/) | 7 | vocal-tracking | *Recording-side* — mic technique, comping, double-tracking, cleanup, pitch-correction workflow, de-essing-while-tracking. | [`mic-technique.md`](vocal-tracking/mic-technique.md), [`comping-takes.md`](vocal-tracking/comping-takes.md) |
| [`vocals/`](vocals/) | 17 | vocal-processing | *Processing-side* — ad-libs, harmonies, doubling, telephone effects, half-pan doubles, de-essing-before-reverb, creative vocal FX. | [`ad-libs.md`](vocals/ad-libs.md), [`doubling-stacking.md`](vocals/doubling-stacking.md) |
| [`width-depth/`](width-depth/) | 5 | shape-space | Stereo placement vocabulary — dry-upfront, far-distant, mono-focused, spacious-reverb, wide-stereo. | [`wide-stereo.md`](width-depth/wide-stereo.md), [`spacious-reverb.md`](width-depth/spacious-reverb.md) |
| [`workflows/`](workflows/) | 9 | workflow-recipe | *Multi-step recipes* — "start a song", "finish a song", "make a drop", "build tension", gain-staging walkthrough, "mix a kick / vocal". cf. techniques/ for single-DSP-move recipes. | [`finish-a-song.md`](workflows/finish-a-song.md), [`make-a-drop.md`](workflows/make-a-drop.md) |

### Adjacent-category cheat sheet

A few pairs are close enough that the boundary is worth spelling out:

- **`sound-design/` vs `sound-design-principles/`** — recipe (program a
  reese bass in Operator) vs philosophy (why narrative function matters).
  If it has parameter values, it's `sound-design/`; if it teaches a way
  of thinking, it's `sound-design-principles/`.
- **`techniques/` vs `effects/`** — DSP technique (parallel comp,
  mid-side EQ) vs aesthetic-per-effect-family (reverb-design,
  delay-techniques). Both can talk about the same processor; technique
  is "how to use it"; effect is "what it sounds like".
- **`mix-problems/` vs `low-end/`/`brightness/`/`dynamics/`** — symptom
  vs positive shaping. If the user said "muddy", route to mix-problems;
  if they said "warm and present", route to character/brightness/low-end.
- **`vocals/` vs `vocal-tracking/`** — processing vs recording.
  De-essing-before-reverb-send lives in vocals; de-essing-while-tracking
  lives in vocal-tracking.
- **`arrangement/` vs `song-structure/` vs `tempo-feel/`** — in-section
  move vs whole-song form vs time-feel pivots. They overlap on intent
  (all `shape-arrangement`) but humans navigate them differently.
- **`synthesis/` vs `synth-mapping/`** — fundamentals (FM, filters) vs
  translate-from-third-party-synth (Diva→Analog).

## Schema

Every `.md` file under this tree must have this frontmatter, then the
four sections below in order. The indexer parses the frontmatter; the
LLM reads the body.

```markdown
---
id: warm-vintage          # kebab-case, matches filename
title: Warm / vintage character
tags: [character, warmth, vintage]
synonyms: [analog, tape, retro, fat]
intent: shape-character   # the agent's high-level intent category
related: [low-end-mud]    # other concept ids
spv: [warm@bass, warm@vocal]
---

## What producers mean
(2–4 sentences distinguishing this concept from adjacent ones.)

## How to achieve it in Live 12 stock devices
(bullet list of specific device parameter moves.)

## When to use
(1–2 sentences.)

## When NOT to use
(1–2 sentences. Common mistakes / when the user means something else.)
```

## Editing

- Drop a new `.md` file in any subfolder → Aura picks it up on next
  startup (mtime watch).
- Compatible with Obsidian; the frontmatter + tags work as graph nodes.
- Cross-link with `[[wiki-links]]` to other ids when relevant.

## Licensing

Synthesized notes only. Never paste verbatim from the Ableton manual,
glossaries, YouTube transcripts, or Reddit threads. Cite the *idea* in
your own words; the raw sources stay under `research/raw/`
(gitignored).
