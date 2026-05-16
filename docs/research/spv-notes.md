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

## v1.1 refinements done

The FX-registry gaps previously deferred have been filled. `src/engine/fx/registry.ts`
now exposes four new primitives and three new params on existing FX:

- `bitcrush` (`bits`, `sampleRate`, `mix`)
- `flanger` (`rate`, `depth`, `feedback`, `mix`)
- `phaser` (`rate`, `depth`, `stages`, `mix`)
- `gate` (`threshold`, `attack`, `release`, `hold`)
- `reverb.preDelay` (0–0.2 s)
- `delay.pingPong` (boolean — note: widens `FxIR.params` to `number | boolean`)
- `comp.knee` and `comp.makeup`

SPV entries refined to use the new primitives:

- **lo-fi** now uses real `bitcrush` instead of `distort + filter`.
- **crunchy** uses `bitcrush + saturate` — closer to the actual "bit-crushy" rationale.
- **flanged** uses the dedicated `flanger` FX (no more short-delay + chorus stack).
- **phasey** uses the dedicated `phaser` FX (no more chorus + LFO patch trick).
- **gated** uses the dedicated `gate` FX with a short verb behind it.
- **pumping** sets `comp.knee = 8` and `comp.makeup = 4 dB` for the classic
  sidechain pump feel.
- **distant** sets `reverb.preDelay = 0.04` so reflections sit behind the dry signal.
- **cathedral** sets `reverb.preDelay = 0.08` for hall-scale early-reflection spacing.
- **slapback** and **dub** set `delay.pingPong = true` for stereo bounce.

### Strudel-chain caveats

Strudel's stock chain API only natively exposes `.crush(bits)` of these. The
transpiler in `src/ir/transpile.ts` therefore:

- emits `.crush(bits)` for `bitcrush` (audibly correct);
- approximates `flanger` via a `.chorus()` chain (close but not identical);
- approximates `phaser` via a static `.lpf()` marker (audibly weakest);
- approximates `gate` with a `.gain(1)` marker and threshold in a comment
  (not audibly active);
- emits `reverb.preDelay` as a deferred comment (no Strudel native);
- marks `delay.pingPong` with a `/*pingPong*/` comment alongside the standard
  `.delay/.delaytime/.delayfb` chain.

Real audio implementations of these primitives are a follow-up. The IR
correctly carries the user's intent so a future Web Audio renderer can honour
the parameters fully.

## Ableton stock-device mapping — smoke-verify checklist (Sprint 2, Task 8)

`src/ableton/spv-mapping.ts` now exposes ~30 entries. The 6 originals
(`warm@bass`, `warm@vocal`, `punchy@drums`, `wide@*`, `shimmery@synth`,
`lo-fi@*`) target params that have been verified against running Live 12.
The newly added entries use parameter labels inferred from the Live 12 manual
and the Remotify Live-10 parameter list. The following lines carry an inline
`TODO smoke-verify:` comment and need to be confirmed against `parameter.name`
on a real Live set before we promote them from "best-guess" to "verified":

| Entry | Device | Param(s) | Why uncertain |
| --- | --- | --- | --- |
| `fat@drums` | Drum Buss | `Boom Amount` | Manual labels the knob "Boom"; LiveAPI may report just `Boom`. |
| `snappy@drums` | Transient Master | `Sustain` | Third-party M4L device; param label can differ by version. |
| `growly@bass` | Auto Filter | `Frequency`, `Resonance` | Some Live versions normalise Frequency 0–1 instead of Hz. |
| `wobbly@synth` | Auto Filter | `LFO Amount`, `LFO Rate` | LFO section's exact LiveAPI names not confirmed. |
| `chorused@synth` | Chorus-Ensemble | `Rate` | Param may be exposed as `LFO Rate` depending on mode. |
| `phasey@synth` | Phaser-Flanger | (device name + `Amount`, `Rate`) | Live 12 merges Phaser/Flanger; older Live had two separate devices. |
| `spacey@*` | Delay | `Feedback` | When L/R link is off, param splits into `L Feedback` / `R Feedback`. |
| `gated@*` | Gate | `Return` | Hysteresis param label can be terse (`Floor` vs `Return`). |
| `dub@*` | Echo | `L Time` | Sync mode changes whether `L Time` is ms or beat division. |
| `slapback@*` | Delay | `L Time` | Same caveat — needs Sync off to honour a raw ms value. |

The smoke test flow: load a known clip on a track in Live, run each entry via
the OSC bridge, and watch for any `parameter not found` error from the Aura
helper. Update the offending `paramName` string in `spv-mapping.ts` to match
the exact `parameter.name` the bridge reports.

## Search behaviour

`findEntries(query)` matches on substring of the word OR any of the contexts.
This means multi-word entries like `huge kick`, `tight snare`, `lazy hat`,
`small room`, `octave up`, `octave down`, and `pad-like` are matched whenever
the user types the exact bigram. Queries like `"big huge kick"` will still
match because `q.includes('huge kick')` holds. The lowercase normalisation
inside `applySpv` means casing in user input does not matter.
