# Live 12 LOM parameter-name reference

Date: 2026-05-20
Author: agent research session
Time budget: ~4h (Phase 2 of param-authoritative audit)

## TL;DR

`LiveAPI('live_set tracks T devices D parameters N').get('name')` returns
the **short parameter name as shown in the closed automation chooser**
([Cycling74 DeviceParameter docs][dp]). For most Live stock devices, this
short name is identical to the string Ableton's own MIDI Remote Scripts
use to refer to the parameter in `_Generic/Devices.py`. That file (the
"gluon mirror" of Ableton's shipped Python) is therefore the highest-
fidelity public source for canonical LOM parameter names short of
introspecting a live `device.parameters` collection.

This document captures the authoritative names per device class so the
production-recipe pipeline and `setDeviceParam` callers stop hitting
silent no-ops (`findParamIndex` substring-fallback masking misses).

Confidence legend:

- **HIGH** = name verified against gluon Devices.py *and* Live UI label
- **MEDIUM** = name in gluon Devices.py only, UI label not directly verified
- **LOW** = inferred from Live UI manual / community docs (no Python source)

Caveats:

- gluon Devices.py reflects Live 11.x; some Live 12 devices (Drift,
  Meld, Roar, Shifter, Spectral *, Auto Shift, Hybrid Reverb, Channel
  EQ, DrumSampler) are NOT in that file. For those, sources below are
  Ableton's published manual + cycling74 reference. Confidence drops.
- `device.parameters` on a real Live instance returns EVERY automatable
  param — not just the 8-per-bank subset gluon documents. The bank
  groupings are macro-mapping conveniences. So a name like `Voices`
  (Operator) or `Mono Mode` (Wavetable) is a real param even though it
  may not appear in the gluon bank tuples. When a name is observed in
  Live but not in gluon, we mark it `bank-extra:` below.

## Authoritative sources

- **gluon AbletonLive11_MIDIRemoteScripts/_Generic/Devices.py** ([github mirror][gluon11])
  — verbatim parameter-name tuples per device class
- **Cycling74 LOM `DeviceParameter` reference** ([docs][dp]) — confirms
  `name`, `min`, `max`, `default_value`, `is_quantized`, `value_items`
- **Cycling74 LOM `Device` / `RackDevice` / `Chain`** ([device][dev],
  [rackdevice][rack], [chain][chain]) — `getcount('parameters')`,
  parameters child enumeration, insert_device semantics
- **Ableton Live 12 manual** ([instrument ref][instr], [audio FX ref][fx])
  — UI labels (matched against gluon names where both exist)
- **AbletonOSC reference implementation** ([github][abosc]) — confirms
  generic enumeration pattern (`device.parameters[N].name`)
- **abl.device.drift~ Max object reference** ([cycling74][drift]) —
  DSP-level param names for Drift (note: these are NOT the LOM param
  names; LOM exposes UI-label names which are different — confidence LOW
  for Drift)
- **Producer Pal source** ([github][pp]) — uses dynamic enumeration only,
  no hardcoded param strings; confirms our approach
- **Existing aura research** —
  `docs/research/drum-rack-pad-insertion-2026-05-20.md` (drum-rack
  insertion protocol), `docs/research/spv-notes.md` (param-name
  verification checklist), Phase 3 `introspectDevice` helper (this PR)

[dp]: https://docs.cycling74.com/apiref/lom/deviceparameter/
[gluon11]: https://github.com/gluon/AbletonLive11_MIDIRemoteScripts/blob/main/_Generic/Devices.py
[dev]: https://docs.cycling74.com/apiref/lom/device/
[rack]: https://docs.cycling74.com/apiref/lom/rackdevice/
[chain]: https://docs.cycling74.com/apiref/lom/chain/
[instr]: https://www.ableton.com/en/manual/live-instrument-reference/
[fx]: https://www.ableton.com/en/manual/live-audio-effect-reference/
[abosc]: https://github.com/ideoforms/AbletonOSC/blob/master/abletonosc/device.py
[drift]: https://docs.cycling74.com/reference/abl.device.drift~
[pp]: https://github.com/adamjmurray/producer-pal

---

## Instruments

### Operator — class_name `"Operator"`

Source: gluon Devices.py OPR_BANK1..OPR_BANK8 (HIGH). Confirmed via Ableton
Live 12 manual Operator chapter.

Oscillator A (analogous for B/C/D — replace `A`/`Ae` with `B`/`Be` etc.):

| LOM `name` | Meaning | Range / notes |
|------------|---------|---------------|
| `Ae Attack` | Osc-A volume-envelope attack | ms |
| `Ae Decay` | Osc-A volume-envelope decay | ms |
| `Ae Sustain` | Osc-A volume-envelope sustain | 0-1 |
| `Ae Release` | Osc-A volume-envelope release | ms |
| `A Coarse` | Osc-A coarse pitch ratio | harmonic ratio (not octave); default 1 |
| `A Fine` | Osc-A fine tune | cents |
| `Osc-A Lev < Vel` | Osc-A level velocity sensitivity | -1 to 1 |
| `Osc-A Level` | Osc-A output level | dB |

(B/C/D oscillators: `Be Attack`, `B Coarse`, `Osc-B Level`, ...)

LFO (OPR_BANK5):

`Le Attack`, `Le Decay`, `Le Sustain`, `Le Release`, `LFO Rate`, `LFO Amt`,
`LFO Type`, `LFO R < K`

Filter (OPR_BANK6):

`Fe Attack`, `Fe Decay`, `Fe Sustain`, `Fe Release`, `Filter Freq`,
`Filter Res`, `Fe R < Vel`, `Fe Amount`

Pitch Modulation (OPR_BANK7):

`Pe Attack`, `Pe Decay`, `Pe Sustain`, `Pe Release`, `Pe Init`,
`Glide Time`, `Pe Amount`, `Spread`

Routing/Global (OPR_BANK8):

`Time < Key`, `Panorama`, `Pan < Key`, `Pan < Rnd`, `Algorithm`, `Time`,
`Tone`, `Volume`

bank-extra (real LiveAPI params, observable but not in macro banks):
`Voices` (mono = 1), `Glide` (on/off 0/1), `Transpose` (semitones),
`Osc-A Wave` (waveform index — sine=0), `Osc-A On` (0/1),
`Noise On` (0/1), `Noise Level`, `LFO On` (0/1). Confidence: MEDIUM —
names follow the UI label and the gluon naming convention but are not
in the macro bank tuples.

Range notes:
- `Algorithm`: 0-10 (enum, is_quantized=1) — 11 algorithms
- `Voices`: 1-16 (int)
- `Glide Time`: ms (typically 0-1000)
- `Pe Amount`: -48 to +48 semitones (per Live 12 manual)

### Wavetable — class_name `"InstrumentVector"`

Source: gluon WVT_BANK1..WVT_BANK8 (HIGH).

Osc 1 (analogous for Osc 2 — replace `1` with `2`):

| LOM `name` | Meaning |
|------------|---------|
| `Osc 1 Transp` | Semitone transpose |
| `Osc 1 Detune` | Cents detune |
| `Osc 1 Pos` | Wavetable position (0-1) |
| `Osc 1 Effect 1` | Effect-mode parameter 1 |
| `Osc 1 Effect 2` | Effect-mode parameter 2 |
| `Osc 1 Pan` | Pan |
| `Osc 1 Gain` | Gain (dB) |
| `Osc 1 On` | Enable (0/1) |

Filter 1 (analogous for Filter 2):

`Filter 1 On`, `Filter 1 Freq`, `Filter 1 Res`, `Filter 1 Drive`,
`Filter 1 Type` (enum), `Filter 1 Slope` (12/24), `Filter 1 LP/HP`,
`Filter 1 BP/NO/Morph`

Amp Envelope (WVT_BANK5):

`Amp Attack`, `Amp Decay`, `Amp Sustain`, `Amp Release`, `Amp A Slope`,
`Amp D Slope`, `Amp R Slope`, `Amp Loop Mode`

Env 2 / Env 3:

`Env 2 Attack`, `Env 2 Decay`, `Env 2 Sustain`, `Env 2 Release`,
`Env 3 Attack`, ...

LFO 1 / 2:

`LFO 1 Amount`, `LFO 1 Rate`, `LFO 1 S. Rate`, `LFO 1 Sync`, `LFO 2 Amount`, ...

Global (WVT_BANK8):

`Time`, `Global Mod Amount`, `Unison Amount`, `Transpose`, `Glide`,
`Sub Gain`, `Sub Transpose`, `Volume`

bank-extra: `Voices` (int), `Unison Mode` (enum), `Osc-1 Effect Mode`
(MEDIUM — Live manual labels the wavetable engine selector). Live 12
likely renamed `Osc 1 Effect Mode` — needs introspect verification.

NOTE: existing aura recipes use `Osc-1 Wave Pos` (with hyphen + "Wave"
prefix) — gluon Devices.py uses `Osc 1 Pos` (space, no "Wave"). The
gluon spelling wins. `Amp Env Attack` should become `Amp Attack`.

### Drift — class_name (Live 12+, exact LOM class TBD)

Source: cycling74 abl.device.drift~ reference (DSP-level names, NOT LOM
param names). Confidence: LOW. UI labels per Ableton manual ([instr ref][instr]):

`Osc 1 Type`, `Osc 1 Gain`, `Osc 1 Octave`, `Osc 1 Shape`, `Osc 1 Filter`,
`Osc 2 Type`, `Osc 2 Gain`, `Osc 2 Octave`, `Osc 2 Detune`, `Osc 2 Filter`,
`Noise Gain`, `Noise Filter`,
`LP Frequency`, `LP Resonance`, `HP Frequency`, `Filter Tracking`,
`Env 1 Attack`, `Env 1 Decay`, `Env 1 Sustain`, `Env 1 Release`,
`Env 2 Attack`, `Env 2 Decay`, `Env 2 Sustain`, `Env 2 Release`,
`LFO Rate`, `LFO Shape`, `LFO Amount`,
`Voice Mode`, `Voices`, `Transpose`, `Glide Time`, `Unison`,
`Stereo Spread`, `Drift`, `Volume`

Use `introspectDevice` to confirm exact spelling — recipes that target
Drift are SOURCE-MISSING; use Operator/Wavetable for now.

### Meld — class_name (Live 12.1+)

Confidence: LOW. No public Python script reference; UI-only. Recipes
should avoid Meld until introspected.

### Simpler — class_name `"OriginalSimpler"`

Source: gluon SIM_BANK1..SIM_BANK4 (HIGH).

`Ve Attack`, `Ve Decay`, `Ve Sustain`, `Ve Release`, `S Start`,
`S Loop Length`, `S Length`, `S Loop Fade`,
`Fe Attack`, `Fe Decay`, `Fe Sustain`, `Fe Release`, `Filter Freq`,
`Filter Res`, `Filt < Vel`, `Fe < Env`,
`L Attack`, `L Rate`, `L R < Key`, `L Wave`, `Vol < LFO`, `Filt < LFO`,
`Pitch < LFO`, `Pan < LFO`,
`Pe Attack`, `Pe Decay`, `Pe Sustain`, `Pe Release`, `Glide Time`,
`Spread`, `Pan`, `Volume`

### Sampler — class_name `"MultiSampler"`

Source: gluon SAM_BANK1..SAM_BANK8 (HIGH). Same envelope naming convention
(`Ve *`, `Fe *`, `Pe *`, `Oe *`, `Le *`). Filter freq/res = `Filter Freq` /
`Filter Res`. Transpose = `Transpose`.

### DrumSampler — class_name `"DrumSampler"` (Live 12.1+)

Confidence: MEDIUM (UI labels only). Likely params: `Volume`, `Pan`,
`Transpose`, `Detune`, `Start`, `End`, `Attack`, `Decay`, `Sustain`,
`Release`, `Filter Freq`, `Filter Res`, `Pitch Env Amount`, `Drive`.
Needs `introspectDevice` verification.

### Impulse — class_name `"InstrumentImpulse"`

Source: gluon IMP_BANK1..IMP_BANK8 (HIGH). Per slot 1-8:

`1 Start`, `1 Transpose`, `1 Stretch Factor`, `1 Saturator Drive`,
`1 Filter Freq`, `1 Filter Res`, `1 Pan`, `1 Volume` (etc., 2-8).

bank-extra: `Global Time`, `Global Transpose`.

### Collision — class_name `"Collision"`

Source: gluon COL_BANK1..COL_BANK6 (HIGH).

Mallet: `Mallet On/Off`, `Mallet Volume`, `Mallet Noise Amount`,
`Mallet Stiffness`, `Mallet Noise Color`.

Noise: `Noise Volume`, `Noise Filter Type`, `Noise Filter Freq`,
`Noise Filter Q`, `Noise Attack`, `Noise Decay`, `Noise Sustain`,
`Noise Release`.

Resonator 1 (analogous for Res 2):

`Res 1 Decay`, `Res 1 Material`, `Res 1 Type`, `Res 1 Quality`,
`Res 1 Tune`, `Res 1 Fine Tune`, `Res 1 Pitch Env.`,
`Res 1 Pitch Env. Time`, `Res 1 Listening L`, `Res 1 Listening R`,
`Res 1 Hit`, `Res 1 Brightness`, `Res 1 Inharmonics`, `Res 1 Radius`,
`Res 1 Opening`, `Res 1 Ratio`

NOTE: gluon uses `Res 1 Brightness`, NOT `Resonator Brightness` as the
existing aura recipes assumed. Recipes need updating.

### Tension — class_name `"StringStudio"`

Source: gluon TNS_BANK1..TNS_BANK8 (HIGH). Two HEAD/branches in the
gluon source (Live 12 renamed `Exciter` → `Excitator` between
versions); both names may appear depending on Live version.

`Excitator Type` (Live 11+) / `Exciter Type` (older), `String Decay`,
`Str Inharmon`, `Str Damping`, `Exc ForceMassProt`, `Exc FricStiff`,
`Exc Velocity`, `E Pos`, `Damper On`, `Body Type`, `Body Size`,
`Body Decay`, `Filter Freq`, `Filter Reso` (note: `Reso` not `Res`),
`Filter Type`, `Voices`, `Unison On/Off`, `Uni Detune`, `Porta On/Off`,
`Porta Time`, `Volume`. (LOW confidence between Exciter/Excitator —
recipes flagged TODO.)

### Electric — class_name `"LoungeLizard"`

Source: gluon ELC_BANK1..ELC_BANK5 (HIGH).

Mallet/Tine: `M Stiffness`, `M Force`, `Noise Pitch`, `Noise Decay`,
`Noise Amount`, `F Tine Color`, `F Tine Decay`, `F Tine Vol` (note:
`Vol` not `Volume`).

Tone/Damper: `F Tone Decay`, `F Tone Vol`, `F Release`, `Damp Tone`,
`Damp Balance`, `Damp Amount`.

Global: `Volume`, `Voices`, `Semitone`, `Detune`, `KB Stretch`, `PB Range`.

bank-extra: `M Decay` is NOT in gluon banks — likely the M envelope
decay. Verify via introspect. Recipe `rhodes-keys` uses `M Decay` —
SOURCE-MISSING.

NOTE: gluon uses `F Tine Vol` (not `F Tine Volume`). The aura recipe
uses `F Tine Volume`. Replace.

### Analog — class_name `"UltraAnalog"`

Source: gluon ALG_BANK1..ALG_BANK7 (HIGH).

`OSC1 Level`, `OSC1 Octave`, `OSC1 Semi`, `OSC1 Shape`, `OSC2 Level`,
`OSC2 Octave`, `OSC2 Semi`, `OSC2 Shape`, `OSC1 Balance`, `OSC2 Balance`,
`F1 Freq`, `F1 Resonance`, `F1 Type`, `F2 Freq`, `F2 Resonance`,
`F2 Type`, `FEG1 Attack`, `FEG1 Decay`, `FEG1 Sustain`, `FEG1 Rel`,
`AEG1 Attack`, `AEG1 Decay`, `AEG1 Sustain`, `AEG1 Rel`, `AMP1 Level`,
`AMP1 Pan`, `LFO1 Shape`, `LFO1 Speed`, `Volume`, `Noise On/Off`,
`Noise Level`, `Noise Color`, `Unison On/Off`, `Unison Detune`.

---

## Audio effects

### EQ Eight — class_name `"Eq8"`

Source: gluon EQ8_BANK1..EQ8_BANK7 (HIGH).

For band N in 1..8 (channel A):

`N Filter On A`, `N Frequency A`, `N Gain A`, `N Resonance A`,
`N Filter Type A`

Mid/Side has parallel `_B` variants when in M/S mode. Global:
`Adaptive Q`, `Scale`, `Output Gain`.

### Compressor — class_name `"Compressor2"` (the LOM class)

Source: gluon CP3_BANK1..CP3_BANK3 (HIGH).

`Threshold`, `Ratio`, `Attack`, `Release`, `Auto Release On/Off`,
`Env Mode`, `Knee`, `Model`, `Expansion Ratio`, `LookAhead`,
`S/C Listen`, `S/C Gain`, `Makeup`, `Dry/Wet`, `Output Gain`,
`S/C EQ On`, `S/C EQ Type`, `S/C EQ Freq`, `S/C EQ Q`, `S/C EQ Gain`,
`S/C On`, `S/C Mix`.

NOTE: device's UI-visible "name" is "Compressor" but its `class_name` is
`Compressor2`. Aura recipes use `deviceName="Compressor"` which is what
`device.get('name')` returns — that's correct for the
`findDeviceIndex` matcher. The class_name is only relevant inside drum
pad chain lookups.

### Glue Compressor — class_name `"GlueCompressor"`

Source: gluon GLU_BANK1..GLU_BANK2 (HIGH).

`Threshold`, `Ratio`, `Attack`, `Release`, `Peak Clip In`, `Range`,
`Dry/Wet`, `Makeup`, plus the same `S/C *` sidechain set as Compressor.

### Saturator — class_name `"Saturator"`

Source: gluon SAT_BANK1..SAT_BANK2 (HIGH).

`Drive`, `Base`, `Frequency`, `Width`, `Depth`, `Output`, `Dry/Wet`,
`Type` (enum: Analog Clip / Soft Sine / Medium Curve / Hard Curve /
Sinoid Fold / Digital Clip / Waveshaper).
Waveshaper-mode: `WS Drive`, `WS Lin`, `WS Curve`, `WS Damp`, `WS Depth`,
`WS Period`.

### Reverb — class_name `"Reverb"`

Source: gluon RVB_BANK1..RVB_BANK3 (HIGH).

`In Filter Freq`, `In Filter Width`, `PreDelay` (NOT `Predelay`!),
`ER Spin On`, `ER Spin Rate`, `ER Spin Amount`, `ER Shape`, `DecayTime`
(NOT `Decay Time`!), `HiShelf Freq`, `LowShelf Freq`, `Chorus Rate`,
`Density`, `HiShelf Gain`, `LowShelf Gain`, `Chorus Amount`, `Scale`,
`Freeze On`, `Room Size`, `Stereo Image`, `ER Level`, `Diffuse Level`,
`Dry/Wet`, `Quality`.

NOTE: `DecayTime` is one word, no space. Existing aura recipes use
`"Decay Time"` — will silently miss without substring fallback.
Likewise `PreDelay` capital-D, no space. Recipes use `"Predelay"` —
will miss.

### Hybrid Reverb — class_name (Live 11+, exact TBD)

Source: Ableton Live manual + community refs. Confidence: LOW for
exact LOM names.

UI labels: `Algorithm Type` (Dark Hall, Quartz, Shimmer, Tides, Prism),
`Predelay`, `Delay`, `Decay`, `Diffusion`, `Density`, `Damping`,
`Width`, `Modulation Amount`, `Modulation Rate`, `Mix` (Algo / Conv
balance), `Dry/Wet`.

Recipes that use Hybrid Reverb (lush-pad) need `Decay Time`
verified — may actually be `Decay` (no `Time`). Marked TODO.

### Auto Filter — class_name `"AutoFilter"`

Source: gluon AFL_BANK1..AFL_BANK3 (HIGH).

`Frequency`, `Resonance`, `Env. Attack`, `Env. Release`, `Env. Modulation`,
`LFO Amount`, `LFO Frequency` (NOT `LFO Rate`!), `LFO Phase`,
`Filter Type`, `LFO Quantize On`, `LFO Quantize Rate`, `LFO Stereo Mode`,
`LFO Spin`, `LFO Sync`, `LFO Sync Rate`, `LFO Offset`,
`LFO Waveform` (BOB-only), `S/C On`, `S/C Mix`, `S/C Gain`.

NOTE: gluon uses `LFO Frequency`, NOT `LFO Rate` (the latter is from
Operator). Aura recipes use `LFO Rate` for Auto Filter — silently no-op
without fallback. Replace with `LFO Frequency`.

Also: there is no `LFO Beats` in gluon — `LFO Sync Rate` is the synced
beat rate when `LFO Sync` is on. `LFO Shape` is NOT a param; the
shape selection is `LFO Waveform` (enum).

### Echo — class_name `"Echo"`

Source: gluon ECH_BANK1..ECH_BANK8 (HIGH).

`L Division`, `R Division`, `L Sync Mode`, `R Sync Mode`, `L 16th`,
`R 16th`, `L Sync`, `R Sync`, `L Time`, `R Time`, `L Offset`,
`R Offset`, `Link`, `Channel Mode`, `Feedback`, `Feedback Inv`,
`Input Gain`, `Output Gain`, `Clip Dry`, `Dry Wet` (NOTE: NO slash —
verbatim "Dry Wet" with a space), `Filter On`, `HP Freq`, `HP Res`,
`LP Freq`, `LP Res`, `Reverb Level`, `Reverb Decay`, `Reverb Loc`,
`Stereo Width`, `Mod Wave`, `Mod Sync`, `Mod Rate`, `Mod Freq`,
`Mod Phase`, `Dly < Mod`, `Flt < Mod`, `Mod 4x`, `Gate On`, `Gate Thr`,
`Gate Release`, `Duck On`, `Duck Thr`, `Duck Release`, `Env Mix`,
`Noise On`, `Noise Amt`, `Noise Mrph`, `Wobble On`, `Wobble Amt`,
`Wobble Mrph`, `Repitch`.

### Delay — class_name (Live 12 stock device, replaces older Simple/Ping-Pong Delay)

Source: Ableton Live 12 manual. Confidence: MEDIUM. UI labels:
`Sync` (L/R), `L 16th`, `R 16th`, `L Time`, `R Time`, `Link`,
`Feedback`, `Filter On`, `Filter Freq`, `Filter Width`, `Mode`,
`Dry/Wet`. May also expose `Ping Pong` / `Beat Delay` flags depending
on Live version. SOURCE-MISSING for exact LOM names — needs
introspect.

### Simple Delay / Ping Pong Delay (Live ≤ 11 stock; removed in Live 12)

Source: gluon SMD_BANK1 (Simple Delay) / PPG_BANK1 (Ping Pong Delay).
Live 12 consolidated both into the new `Delay` device.

**Simple Delay** (`SimpleDelay`):
`L Beat Delay`, `L Beat Swing`, `L Time Delay`, `R Beat Delay`,
`R Beat Swing`, `R Time Delay`, `Feedback`, `Dry/Wet`.

**Ping Pong Delay** (`PingPongDelay`):
`Filter Freq`, `Filter Width`, `Time Delay`, `Beat Delay`, `Beat Swing`,
`Delay Mode`, `Feedback`, `Dry/Wet`.

NOTE: Existing aura recipes target "Simple Delay" and "Ping Pong Delay"
by name; in Live 12 these will not exist on the device list because
the device was replaced. The recipes need to migrate to `Delay`. We
preserve current names but flag SOURCE-MISSING for the migration.

### Chorus-Ensemble — class_name (Live 11+)

Source: Ableton Live 12 manual chapter (LOW for LOM-exact names).
Older `Chorus` (`CHR_BANKS` in gluon) was replaced by Chorus-Ensemble.
UI labels: `Mode` (Chorus/Ensemble/Vibrato), `Rate`, `Amount`,
`Feedback`, `Output`, `Warmth`, `Dry/Wet`, plus mode-conditional
`Width`, `Delay Time`, `Taps`, `Offset`, `Shape`, `High-Pass Frequency`.

NOTE: aura recipes use `device="Chorus-Ensemble" param=Amount` — Amount
is likely correct (UI label). Recipes also use `param=Rate` — likely
correct.

### Utility — class_name `"StereoGain"`

Source: gluon UTL_BANK1..UTL_BANK2 (HIGH).

`Left Inv`, `Right Inv`, `Channel Mode`, `Stereo Width` (NOT `Width`!),
`Mono`, `Balance`, `Gain`, `Mute`, `Bass Mono`, `Bass Freq`, `DC Filter`.

NOTE: gluon names the stereo-width knob `Stereo Width`. Aura recipes use
`Width` — will miss exact-match. Some Live versions DO expose `Width`
as an alias / display name. Replace with `Stereo Width` to be safe; if
needed, the introspect can confirm both names.

### Drum Buss — class_name `"DrumBuss"`

Source: gluon DRB_BANK1..DRB_BANK2 (HIGH).

`Drive`, `Drive Type`, `Transients`, `Crunch`, `Boom Freq`, `Boom Amt`
(NOT `Boom`!), `Boom Decay`, `Boom Audition`, `Trim`, `Output Gain`,
`Dry/Wet`, `Compressor On`, `Damping Freq`.

NOTE: aura recipes use `param=Boom` — gluon says `Boom Amt`. Replace.

### Limiter — class_name (Live stock)

Source: Ableton manual + AbletonOSC. Confidence: MEDIUM.

UI labels: `Gain`, `Ceiling`, `Release` (Auto/Fast/Medium/Slow),
`Lookahead` (1.5ms / 3ms / 6ms), `Stereo`/`L/R` link. No SOURCE for
verbatim LOM names — likely match UI. SOURCE-MISSING for non-trivial use.

### Multiband Dynamics — class_name `"MultibandDynamics"`

Source: gluon MBD_BANK1..MBD_BANK6 (HIGH).

Global: `Master Output`, `Amount`, `Time Scaling`, `Soft Knee On/Off`,
`Peak/RMS Mode`, `Band Activator (High)`, `Band Activator (Mid)`,
`Band Activator (Low)`.

Per-band (replace `(Low)` with `(Mid)` / `(High)`):

`Input Gain (Low)`, `Below Threshold (Low)`, `Below Ratio (Low)`,
`Above Threshold (Low)`, `Above Ratio (Low)`, `Attack Time (Low)`,
`Release Time (Low)`, `Output Gain (Low)`.

Splits: `Low-Mid Crossover`, `Mid-High Crossover`.

### Erosion — class_name `"Erosion"`

Source: gluon ERO_BANK1 (HIGH).

`Frequency`, `Width`, `Mode`, `Amount`.

### Vinyl Distortion — class_name `"Vinyl"`

Source: gluon VDS_BANK1 (HIGH).

`Tracing Freq.` (note the period), `Tracing Width`, `Tracing Drive`,
`Crackle Density`, `Pinch Freq.`, `Pinch Width`, `Pinch Drive`,
`Crackle Volume`.

NOTE: aura recipes use `Crackle` — actual gluon name is
`Crackle Density` (the slider in the Crackle section). Replace.

### Redux — class_name `"Redux"`

Source: gluon RDX_BANK1 (HIGH).

`Bit Depth`, `Sample Mode`, `Sample Hard`, `Sample Soft`, `Bit On`.

NOTE: aura SPV uses `Bit Reduction` — gluon says `Bit Depth`. The Live
manual labels the knob "Bit Reduction" but the LOM short name is
`Bit Depth`. Replace.

### Gate — class_name `"Gate"`

Source: gluon GTE_BANK1..GTE_BANK2 (HIGH).

`Threshold`, `Return`, `FlipMode` (no space), `LookAhead` (no space),
`Attack`, `Hold`, `Release`, `Floor`, plus the `S/C *` sidechain set.

### Phaser-Flanger — class_name (Live 11+ — combines Phaser + Flanger)

Source: Ableton manual (LOW for LOM names). Pre-Live 11 had separate
`Phaser` and `Flanger`. Aura SPV uses "Phaser-Flanger" — verify with
introspect; otherwise recipes work on whichever device is loaded.

### Tube — class_name `"Tube"` (gluon DTB_BANK1, HIGH)

`Drive`, `Bias`, `Envelope`, `Tone`, `Attack`, `Release`, `Output`,
`Dry/Wet`.

### Overdrive — class_name `"Overdrive"` (gluon OVR_BANK1, HIGH)

`Filter Freq`, `Filter Width`, `Drive`, `Tone`, `Preserve Dynamics`,
`Dry/Wet`.

### Beat Repeat, Cabinet, Corpus, Filter Delay, Frequency Shifter, Grain Delay, Looper, Resonator, Vocoder, Amp, Pedal, EQ Three, Auto Pan/Tremolo, Phaser, Flanger

See gluon Devices.py BANK definitions — names are HIGH-confidence.
Quoting key ones used in current aura code:

- **EQ Three** (`FilterEQ3`): `GainLo`, `GainMid`, `GainHi`, `FreqLo`,
  `FreqHi`, `LowOn`, `MidOn`, `HighOn`.
- **Compressor (legacy `Compressor`, NOT `Compressor2`)**: not in gluon
  banks. Modern Live exposes `Compressor2`; legacy `Compressor` was
  removed.
- **Phaser** (`Phaser`): `Poles`, `Color`, `Frequency`,
  `Env. Modulation`, `Env. Attack`, `Env. Release`, `Feedback`,
  `LFO Amount`, `LFO Frequency`, `LFO Phase`, `LFO Sync`,
  `LFO Sync Rate`, `LFO Waveform`, `Dry/Wet`.

---

## Newer Live 12 devices (LOW confidence)

These devices are in Live 12 but not in gluon Devices.py. Their LOM
parameter names should be confirmed with `introspectDevice` before any
recipe sets them.

- **Roar** (saturation/distortion)
- **Shifter** (frequency / pitch shifter — replaces Frequency Shifter
  in some workflows)
- **Spectral Resonator**, **Spectral Time**
- **Auto Shift** (vocal pitch correction)
- **Channel EQ** (3-band channel EQ)
- **Granulator III** (M4L granular, technically still M4L so may not
  expose params at the LOM level the same way)

Recipes that target these are SOURCE-MISSING and tagged TODO.

---

## Aliases observed

Live's LOM short names sometimes differ from the UI label or the
automation-chooser long name. Known aliases (both work / one will be
returned by `.get('name')`):

- Reverb `DecayTime` (LOM short) vs `Decay Time` (UI / "Predelay" chooser)
- Reverb `PreDelay` (LOM short) vs `Predelay` (UI label)
- Echo `Dry Wet` (LOM short, no slash) vs `Dry/Wet` (UI label).
  Confidence: HIGH (gluon explicit).
- Compressor "device name" is `Compressor` but `class_name` is
  `Compressor2`.
- Wavetable `Osc 1 Pos` (LOM) vs `Wave Position` (UI label).
- Drum Buss `Boom Amt` (LOM) vs `Boom` (UI).

The `.get('name')[0]` form is what `findParamIndex` uses, so the LOM
short name is what `setDeviceParam` must pass. UI labels won't match.

---

## Verification protocol

1. Load device on a track in a real Live session.
2. Run `introspectDevice(trackIndex, deviceIndex)` from this PR.
3. The probe file `aura-device-introspect.json` enumerates every
   `device.parameters[N]` with `{index, name, min, max, default,
   isQuantized}`. The `name` is the LOM authoritative string to pass
   to setDeviceParam.
4. If a recipe's param string doesn't match any entry, fix the recipe
   per the table above (or open a TODO if no source confirms it).
