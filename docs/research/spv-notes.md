# Semantic Production Vocabulary — Expansion Notes

This note documents the categories added when growing the SPV from 21 to 76
entries, and the non-obvious design choices behind specific mappings.

## Categories added

| Category | Examples | Typical chain shape |
| --- | --- | --- |
| Genre vibes | trap, boom-bap, shoegaze, ambient, house, dnb, phonk, vaporwave, techno | 2–3 FX template that captures the canonical signature of the genre |
| Drum descriptors | crispy, snappy, thwacky, muddy, huge kick, tight snare, lazy hat | Transient shaping + targeted EQ + (optional) short room |
| Vocal flavours | intimate, airy, vintage, doubled, ethereal, broadcast | EQ + saturate ± reverb; doubled uses ultra-short delay |
| Bass shapes | subby, fingered, growly, round | Hard LP + sat/distort; transient pull-back on "fingered" |
| Spatial cues | close, distant, tunneled, cathedral, small room, outdoor | Reverb size/wet + LPF shaping |
| Modulation | wobbly, warbly, chorused, flanged, phasey, tremolo | Chorus/LFO/short-delay combos |
| Texture | smooth, scratchy, vinyl, tape, broken | Saturation/distort with band-restriction |
| Misc utility | glassy, dreamy, gated, pumping, crunchy, plucky, pad-like, resonant, octave up/down, slapback, dub | Mixed |

## Non-obvious mapping choices

- **lo-fi already existed** but used a generic `distort + filter@6k`. We kept it
  unchanged for backwards compatibility and added richer flavour words (`vinyl`,
  `tape`, `vaporwave`, `boom-bap`) for finer-grained intent.
- **trap** is a 3-stage chain: `saturate (drive 6)` for 808 weight, a
  pronounced `transient` boost for hat snap, then a small bright `reverb`
  (size 0.3, damp 0.6) so the hats feel "in the room" without smearing.
- **boom-bap** uses an aggressive `lpf @ 12k` to mimic the classic MPC
  sample-rate-reduction feel, paired with a hot `saturate (drive 7, mix 0.6)`.
- **doubled** simulates a doubler with a 25 ms delay (feedback 0) plus chorus —
  this is within the existing `delay` zod schema (`time` min 0) and reads as a
  classic doubling effect rather than a slap echo.
- **ethereal** layers a long verb, an octave-up pitch, and a 0.35 reverb send.
  The send hits the existing `r-reverb` bus convention already used by
  `shimmery@synth`.
- **flanged** is approximated with a 5 ms feedback delay (the schema allows
  `time >= 0`) combined with a 0.5 Hz chorus. We do not have a dedicated
  flanger FX; this composite is the closest the registry allows.
- **phasey / wobbly** lean on `setSynthPatch.lfoRate/Depth` because the FX
  registry has no phaser/dedicated LFO unit. `wobbly` also adds a high-Q
  `filter` (resonance 4) to give the audible squelch.
- **broken** intentionally uses a high-Q (`resonance 6`) filter on top of heavy
  distort + a narrow bandpass to evoke a literal "malfunctioning transmitter"
  rather than just "noisy".
- **subby** clamps `lpf` at 250 Hz so the bass track is genuinely sub-only —
  useful when stacking with a separate mid-bass.
- **huge kick** layers a transient `sustain 1.3` (above neutral) so the body
  rings, not just the click.

## FX-registry gaps observed (deferred)

These were wanted but not currently supported by `src/engine/fx/registry.ts`:

- A dedicated `bitcrush` FX — currently approximated via `distort + filter`.
- A dedicated `flanger` — approximated via short `delay` + `chorus`.
- A dedicated `phaser` — approximated via chorus + LFO patch params.
- `reverb.preDelay` — would help "distant" / "cathedral" feel more pre-spaced.
- `delay.pingPong` boolean — many dub/slapback presets want stereo ping-pong.
- A `gate` FX — `gated` currently uses an extreme `comp` with fast attack/release.
- `comp.knee` and `comp.makeup` — useful for "pumping" / sidechain feel.

These are intentionally not added in this pass; they belong to a follow-up FX
registry expansion.

## Search behaviour

`findEntries(query)` matches on substring of the word OR any of the contexts.
This means multi-word entries like `huge kick`, `tight snare`, `lazy hat`,
`small room`, `octave up`, `octave down`, and `pad-like` are matched whenever
the user types the exact bigram. Queries like `"big huge kick"` will still
match because `q.includes('huge kick')` holds. The lowercase normalisation
inside `applySpv` means casing in user input does not matter.
