# Musical compatibility layer — prior art + v1 sketch

Research session: 2026-05-18. Time-boxed ~90 min.

## TL;DR

Aura's agent retrieves samples by lexical tag-match today, which means a
request like "find me a jersey kick" returns anything tagged `jersey`
regardless of whether the kick will actually sit in the user's current
project (tempo, key, energy, timbre, aesthetic). A **musical
compatibility layer** sitting between retrieval and the agent's
recommendation flow would let the agent reason about FIT, not just match.

The strongest design from the prior art is a **hybrid score**:

1. A small set of **hard-ish music-theory rules** (Camelot harmonic
   distance, BPM ratio compatibility) producing transparent, reasoned
   filters with explicit warnings.
2. A **soft embedding similarity** axis (we already have a 512-d CLAP
   vector per sample — barely used by the agent today) producing a
   non-explainable "vibe" score.
3. A **genre / aesthetic adjacency** axis driven by the existing
   `knowledge/genres/` corpus + SPV vocabulary, producing semantic
   reasons ("tech-house and minimal techno share the rolling-percussive
   spine").
4. An **explanation step** that surfaces 1-2 reasons per hit, so the
   agent's suggestion reads as "this kick fits because: tempo matches
   126, key is compatible (relative major), CLAP similarity = 0.78 to
   your reference snare, tagged tech-house".

This is the v1 design. The dependencies — CLAP embeddings (have),
per-sample key+BPM (mostly have), session-context surfacing (need), a
`scoreSampleFit` function (need) — are all incremental on the existing
stack.

---

## Section 1: Problem framing

Aura users are solo producers working inside Ableton Live. The chat agent
brokers between the user's intent ("find me a jersey kick") and a stack
of catalog tools: `findSample` over a local sqlite index, `splice_search`
over Splice's catalog, `listLivePresets` over Live's factory + User
Library, and `freesound_search` as a last resort. Today every one of
those tools does lexical / FTS matching. The agent has no way to ask
**"of these 8 results, which one will actually FIT what the user is
making right now?"** That decision currently happens implicitly — the
LLM picks the top-ranked hit on whatever heuristic the underlying tool
used, usually filename similarity.

The contradiction is real and worth naming:

- Pure **hard rules** (only suggest tracks in 8A or 8B or 7A or 9A,
  only suggest within ±3 BPM, only suggest within the same genre tag)
  over-prune. Producers regularly break rules: cross-genre BPM doubling
  is half the appeal of jersey/dnb crossover, half-time pop drops are a
  staple of modern hip-hop, and "wrong key" samples often work if you
  pitch them.
- Pure **vibes-based embedding similarity** (cosine-distance over CLAP
  vectors and trust the model) under-explains. The agent can't tell the
  user *why* a sample fits, which is the whole point of a "production
  assistant" vs an autocomplete.

The right answer is the boring hybrid that DJ software has converged on
for two decades: hard rules with **scored relaxations and explicit
warnings**, plus a soft similarity score, plus a verbal explanation.
Mixed In Key + Rekordbox have spent 20 years refining exactly this UX
for live DJs; the open question for Aura is how to translate it into the
**studio / composition** workflow instead of the **two-decks crossfade**
workflow. The signal is similar; the consequence is different.

The third consideration: Aura users are **creative**, and the agent's
job is to *reduce randomness in the picking step* — not to enforce
rigid rules. A compatibility layer should be a way for the agent to
defend its picks with reasons, not a way to refuse interesting cross-
pollination. An "I want to break the rules" escape hatch is part of v1,
not v2.

---

## Section 2: Prior-art survey

### 2.1 DJ software — Camelot / harmonic mixing

**Mixed In Key** — the canonical Camelot wheel implementation.
Developed by Mark Davis around 2006 as a DJ-friendly relabeling of the
circle of fifths. Twelve numbered codes around the wheel (1 through 12)
crossed with a major/minor letter (A = minor inner ring, B = major
outer ring), giving 24 codes total. The compatible-key rules are simple
and total-ordered by ear:

- **Same code** (e.g. 8A → 8A) — perfect.
- **±1 number, same letter** (8A → 7A, 8A → 9A) — perfect fifth /
  perfect fourth move; the canonical "energy shift" transition.
- **Same number, different letter** (8A → 8B) — relative major/minor;
  mode change with no tonic shift.
- **Less-common but documented**: "energy boost" = +7 (jump halfway
  around the wheel + flip letter), "mood change" = +2.

Independent comparisons say MIK's algorithm is a bit more accurate than
Rekordbox / Serato out of the box, but Rekordbox's built-in detection
("Track Analysis") is good enough that many DJs skip MIK. Common
limitation across all of them: they detect only major / minor mode,
which means modal music (Dorian, Mixolydian, Phrygian) gets squeezed
into the wrong bucket and the Camelot wheel produces a confidently wrong
answer.

Sources:
- https://mixedinkey.com/harmonic-mixing-guide/
- https://dj.studio/blog/camelot-wheel
- https://mixedinkey.com/harmonic-mixing-guide/pioneer-dj-rekordbox-key-detection/

**Rekordbox Track Suggestion** (Pioneer) — uses key + BPM + tags +
"mood" (a high/low energy proxy derived from spectral analysis) to rank
candidate next-tracks. Not public algorithm. The relevant signal for
Aura is that Pioneer found energy-as-a-scalar valuable enough to compute
and surface; it's a much-cheaper-to-explain signal than embedding
distance.

**dj.studio, mixed.dj, PulseDJ** (newer AI-assisted DJ tools) — push
the same Camelot+BPM combo and layer LLM-generated transition
suggestions on top. Notable: they treat compatibility as
**asymmetric** (mixing INTO a track has different rules than mixing
OUT, because the outgoing track's last 16 bars don't have to match the
incoming track's first 16). For a studio-composition assistant, this is
relevant for **arrangement** suggestions (intro/build/drop transitions)
even though it's overkill for sample retrieval.

**BPM tolerance practice in the industry** (from
https://www.mixgraph.io/learn/bpm-guide):
- ±1-2 BPM: imperceptible drift; no warp needed for short blends.
- ±3-5 BPM: warp/pitch-adjust required, audible if listening for it.
- > 5 BPM and not a 1:2 / 2:1 ratio: not beat-matchable in the
  conventional sense.
- **Half-time (½×) and double-time (2×) ratios** are first-class
  compatible: 70↔140, 75↔150, 87.5↔175. This is exactly why a 140-BPM
  trap loop and a 70-BPM hip-hop beat are interchangeable swaps in many
  beat scenes.

**Pitch shifting tolerance** (from
https://forum.ableton.com/viewtopic.php?t=200628 and similar):
- ±1-2 semitones: essentially free, transparent to most listeners.
- ±3-5 semitones: audible artifacts on transient-rich content (drums,
  vocals); usable for pads and sustained material.
- > 5 semitones: structural; sounds like a different instrument.
  Beyond this, formant preservation matters more than pitch shift
  quality.

These numbers anchor the "scoreKeyFit" and "scoreTempoFit" functions in
Section 4.

### 2.2 Streaming / discovery — Spotify, Pandora, Last.fm

**Spotify Audio Features** (was Echo Nest, since 2014). The canonical
12-dim scalar fingerprint per track:
`danceability`, `energy`, `valence`, `acousticness`, `instrumentalness`,
`liveness`, `speechiness`, `tempo`, `key`, `mode`, `loudness`,
`time_signature`. Definitions per Spotify's docs:

- **danceability** — combines tempo, rhythm stability, beat strength,
  regularity. 0..1.
- **energy** — perceived intensity. Inputs include dynamic range,
  loudness, timbre, onset rate, entropy. 0..1.
- **valence** — musical positivity (happy / cheerful / euphoric vs sad
  / depressed / angry). 0..1.
- **acousticness** — confidence the track is acoustic. 0..1.
- **instrumentalness** — confidence the track is instrumental (no
  vocals). 0..1.
- **liveness** — confidence the track was recorded live. 0..1.
- **speechiness** — proportion of spoken word. 0..1.
- **loudness, tempo, key, mode, time_signature** — physical.

Spotify deprecated the public Audio Features API access for new
applicants in late 2024, citing security; this is a strong signal that
they consider the feature derivation itself competitive moat. The
*shape* of the API is still the most useful single template for what
"musical features per track" should look like in a recommender.

Sources:
- https://developer.spotify.com/documentation/web-api/reference/get-audio-features
- https://www.researchgate.net/publication/395985412 (validation paper:
  Spotify's valence/energy/danceability correlate with human ratings
  reasonably well — useful confirmation we should compute them too)

**Pandora Music Genome Project** — the inverse approach. 450+ hand-
tagged attributes per song (rhythm syncopation, vocal harmonies, key
tonality, displayed instrumental proficiency, lyrical themes…), labeled
by musicologists at 20-30 min per song. Combined into ~2000 focus
traits. Inspirational structure: extreme dimensionality, manual labels,
human-readable axes. We can't replicate the manual labeling, but we can
borrow the *shape* — instead of a single embedding vector, decompose
"compatibility" into a handful of axes that the agent can talk about
("genre fit", "energy fit", "timbre fit", "key fit"). The corpus of 430
markdown files in `knowledge/` is essentially Aura's small version of
the same idea applied to producer vocabulary.

Sources:
- https://en.wikipedia.org/wiki/Music_Genome_Project
- https://www.pandora.com/about/mgp

**Last.fm / collaborative filtering** — recommend tracks by "people
who listened to X also listened to Y". Strong for shared taste,
useless for a **single-producer solo-session** tool: Aura has one user,
no scrobble graph, no co-occurrence signal at the catalog level. Skip
collaborative filtering for v1.

### 2.3 Sample marketplaces + production assistants

**Splice "Similar Sounds" (SiSo)** — 2019 feature, find perceptually
similar samples to a seed. Powered by an internal audio embedding (not
public, but architecturally identical to what we have with CLAP).
**Magic Fit** — announced summer 2026, "adapts sounds to match the
harmonic and rhythmic context of a producer's session" — exactly the
problem statement of this document. Splice hasn't shipped Magic Fit yet
so we can't reverse engineer it, but the framing confirms this is the
right product surface to chase. **Variations / Craft** are
generative-AI features, less directly relevant.

Sources:
- https://splice.com/innovation
- https://musictech.com/news/music/splice-introduces-raft-of-new-generative-ai-features-which-ensure-fair-compensation-for-original-sample-creators/

**Loopcloud** — sample auditioning that automatically time-stretches
+ pitch-shifts loops to match the session's BPM + key as you preview.
This is the **closest existing product** to what an Aura compatibility
layer should feel like from the user's POV. The trick is that
Loopcloud knows the session BPM+key because the user wires it up via a
DAW bridge plugin — exactly the role Aura's Max-for-Live device plays
for Ableton.

Sources:
- https://output.com/blog/best-music-loop-subscriptions

**Output Arcade Kit Generator + Session Key** — every kit in Arcade
auto-pitches and time-stretches to match the host DAW's tempo and key.
Same idea as Loopcloud but scoped to drum kits + curated content. The
UX lesson: "fit" is invisible — the sample is just transparently
adapted. The user doesn't pick the right key sample; the tool makes
whatever sample they picked fit.

Sources:
- https://shop.output.com/blog/kit-generator-arcade-plugin-vst-update-1-6-samples-personalized
- https://support.output.com/en/articles/10297596-sampler-generator

**iZotope Neutron Mix Assistant + Nectar Vocal Assistant** —
analytical, not retrieval. Listens to a track and **diagnoses** —
sibilance frequency, resonant peaks, masking between tracks, vocal
timbre type (sung vs rapped vs spoken), dynamic inconsistency.
Not directly compatible with sample retrieval, but the *shape of the
analysis* (frequency-domain features + content-type classification) is
exactly what we'd need to score timbre/energy fit beyond CLAP's opaque
512-d vector.

Sources:
- https://www.izotope.com/en/products/neutron/features/mix-assistant.html
- https://www.izotope.com/en/learn/nectar-vocal-assistant

**Ableton Live 12 native features** that the compatibility layer
should be aware of and not duplicate:
- **Scale lock per clip + Key & Scale awareness in the Inspector**:
  Live knows the project's intended key/scale and can globally lock
  notes to it. Aura can READ this (LOM exposes
  `Live.Song.scale_name`, `Live.Song.root_note`,
  `Live.Song.scale_mode`) — there's no need to ask the user for
  session key if they've set it in Live.
- **Tuning System Builder**: arbitrary microtonal systems per track.
  Aura should NOT try to second-guess this; if a track has a tuning
  system attached, compatibility-by-Camelot is meaningless and the
  agent should say so explicitly ("you're in a custom 17-EDO tuning,
  Camelot key-match doesn't apply here").
- **MIDI Tools (Connect, Time Warp, Recombine, Rhythm, Seed,
  Shape, Stacks, Velocity Shaper, Euclidean Sequencer)**: native
  generative MIDI manipulation. The agent could chain these together
  for "fit" purposes (drop a clip in, apply Connect to repair leaps),
  but that's an Arrangement-level question, not a sample-retrieval
  question. Keep out of scope for v1.

Sources:
- https://www.ableton.com/en/live-manual/12/using-tuning-systems/
- https://www.ableton.com/en/live-manual/12/midi-tools/
- https://help.ableton.com/hc/en-us/articles/11425083250972-Keys-and-Scales-in-Live-12-FAQ

### 2.4 Academic + open-source MIR

**Essentia** (UPF Barcelona, C++ with Python bindings, also runs in
JS via WASM). Probably the right "compute a feature" library for Aura
to lean on long-term. Computes — out of the box — every Spotify-like
feature plus a lot more: key/scale detection, BPM + onset rate,
rhythm descriptors, danceability, loudness (EBU R128 integrated),
spectral centroid / rolloff / flatness, chroma / HPCP, MFCCs,
embeddings via shipped TensorFlow models (MusicNN, VGGish, OpenL3,
Discogs-Effnet). Faster than librosa (~2× per benchmarks). MIT-style
license.

Sources:
- https://essentia.upf.edu/models.html
- https://transactions.ismir.net/articles/10.5334/tismir.111

**librosa** — Python equivalent, much more popular but slower.
Pure-Python (NumPy + SciPy), so embedding into a Rust/Tauri app is
ugly. If we ever want a "rich features" pass over the library, we want
Essentia.

**CLAP (LAION-CLAP)** — what Aura has wired up today. Joint text+audio
embedding, 512-d, trained on a music+text contrastive objective. State
of the art for zero-shot text-to-audio retrieval. Benchmarks (Slakh2100
Inst-Sim-ABX): LAION-CLAP hits 71.9% human-agreement on similarity
judgments. Weakness: opaque — the 512-d vector encodes "this sounds
like that" but doesn't decompose into interpretable axes. Strength:
zero-shot, no training pipeline.

Source:
- https://arxiv.org/pdf/2601.19109 (perceptual alignment study)

**OpenL3** — older, smaller (6144-d but distillable), trained on
audio-visual correspondence. Comparable to CLAP-M for music tasks
per benchmarks; we don't need to switch.

**MusicNN** — small CNN trained on MagnaTagATune (50 tags: guitar,
classical, slow, techno, strings, drums, electronic, rock, fast,
piano, ambient, beat, violin, vocal, synth, female, indian, opera,
male, singing, vocals, no vocals, country, metal, choral, …).
**Highly relevant for Aura**: we could run MusicNN over the indexed
sample library and get an interpretable tag vector per sample, which
the agent can reason about by name ("this is tagged techno + synth +
fast → probably fits a tech-house session"). Open source, MIT, ~50ms
per sample on CPU.

Sources:
- https://github.com/jordipons/musicnn
- https://arxiv.org/pdf/1909.06654

**Auto-mashup / harmonic-compatibility academic work**:
- **Davies et al. (AutoMashUpper, ISMIR 2013)** — harmonic similarity
  via beat-synchronous chromagrams; allows mashup of tracks in
  different keys by hypothesizing the pitch-shift transform that
  maximizes chromagram overlap. Useful idea for cross-key sample
  pairing in Aura: instead of "is this sample in 8A or not", we can
  compute "if I shift this sample by N semitones, how compatible
  does it become with the session key?".
- **AutoMashup (Stoter et al., arxiv 2025)** — modernization using
  COCOLA + pretrained audio embeddings for zero-shot compatibility
  estimation. Compatibility is **asymmetric** (track-A-on-track-B fit
  ≠ B-on-A fit). Relevant for layering decisions (which sample is the
  "context", which is the "addition").
- **Modeling Stem Compatibility (Bittner et al., arxiv 2021)** — uses
  contrastive learning over real-vs-synthetic stem pairs to learn a
  compatibility model. We don't need to train one; pretrained CLAP
  cosine is a good-enough proxy.

Sources:
- https://archives.ismir.net/ismir2013/paper/000077.pdf
- https://arxiv.org/pdf/2103.14208
- https://arxiv.org/pdf/2508.06516

---

## Section 3: Music-theory background

### 3.1 The Camelot wheel — full table

| Camelot | Musical key      | Camelot | Musical key       |
|---------|------------------|---------|-------------------|
| 1A      | A♭ minor (G♯m)   | 1B      | B major           |
| 2A      | E♭ minor (D♯m)   | 2B      | F♯ major (G♭ maj) |
| 3A      | B♭ minor         | 3B      | D♭ major (C♯ maj) |
| 4A      | F minor          | 4B      | A♭ major          |
| 5A      | C minor          | 5B      | E♭ major          |
| 6A      | G minor          | 6B      | B♭ major          |
| 7A      | D minor          | 7B      | F major           |
| 8A      | A minor          | 8B      | C major           |
| 9A      | E minor          | 9B      | G major           |
| 10A     | B minor          | 10B     | D major           |
| 11A     | F♯ minor (G♭m)   | 11B     | A major           |
| 12A     | C♯ minor (D♭m)   | 12B     | E major           |

(The numerical ordering walks the circle of fifths; the letter
distinguishes minor (A) from relative major (B). 8A and 8B share the
same notes, just different tonic.)

### 3.2 Compatibility transitions

Given a track in Camelot code `Nx` (where N ∈ 1..12, x ∈ {A,B}):

| Transition          | Camelot rule                    | Music-theory name        | Score |
|---------------------|---------------------------------|--------------------------|-------|
| Perfect / identical | `Nx`                            | Same key                 | 1.0   |
| Adjacent fifth up   | `(N+1)x`                        | Up a fifth               | 0.9   |
| Adjacent fifth down | `(N-1)x`                        | Down a fifth             | 0.9   |
| Relative mode flip  | `N(¬x)`                         | Relative major/minor     | 0.85  |
| Diagonal up         | `(N+1)(¬x)`                     | Modulation with mode flip | 0.6  |
| Diagonal down       | `(N-1)(¬x)`                     | Modulation with mode flip | 0.6  |
| Energy boost / mood | `(N+7)x` mod 12                 | Halfway-around-the-wheel | 0.5   |
| Whole-step up/down  | `(N+2)x` or `(N-2)x`            | Whole tone modulation    | 0.4   |
| Other               | anything else                   | Dissonant transition     | 0.1-0.3 |

(Arithmetic on N is mod 12, so `12+1 = 1`. The "energy boost" rule is
controversial — some DJ tools omit it because it's audibly aggressive.
Aura should compute it but only surface it as an option when the user
asks for energy contrast.)

Pseudocode:

```ts
function camelotDistance(a: CamelotCode, b: CamelotCode): number {
  if (a === b) return 1.0;
  const dN = Math.min(Math.abs(a.n - b.n), 12 - Math.abs(a.n - b.n));
  const sameLetter = a.letter === b.letter;
  if (dN === 0 && !sameLetter) return 0.85;       // 8A↔8B
  if (dN === 1 && sameLetter)  return 0.9;        // 8A↔7A or 9A
  if (dN === 1 && !sameLetter) return 0.6;        // 8A↔9B
  if (dN === 2 && sameLetter)  return 0.4;
  if (dN === 7) return 0.5;                       // energy boost
  return Math.max(0.1, 1 - dN * 0.1);
}
```

### 3.3 BPM compatibility math

```ts
function tempoFit(sampleBpm: number, sessionBpm: number): number {
  if (!sampleBpm || !sessionBpm) return 0.5;       // unknown → neutral
  // Try direct, halved, and doubled — return the best.
  const candidates = [sampleBpm, sampleBpm * 2, sampleBpm / 2];
  return Math.max(...candidates.map(c => {
    const diff = Math.abs(c - sessionBpm);
    if (diff <= 1)   return 1.0;
    if (diff <= 3)   return 0.95;
    if (diff <= 6)   return 0.85;   // ±~5% — warp territory but clean
    if (diff <= 12)  return 0.6;    // ±~10% — audible warp artifacts
    return 0.2;
  }));
}
```

The 5% / 10% inflection points map directly to Ableton's Warp engine
quality: under 5% adjustment is transparent, 5-10% is noticeable on
transient-rich content, > 10% is structural.

### 3.4 Key-shift tolerance

Same idea applied to pitch:

```ts
function keyFit(sampleKey: Key, sessionKey: Key): { score: number, shift: number } {
  // Find the semitone shift that minimizes Camelot distance.
  const candidates = [-5,-4,-3,-2,-1,0,1,2,3,4,5,6].map(shift => {
    const shifted = transposeKey(sampleKey, shift);
    const dist = camelotDistance(camelot(shifted), camelot(sessionKey));
    // Penalize big shifts (audio artifacts).
    const shiftPenalty = shift === 0 ? 0
                       : Math.abs(shift) <= 2 ? 0.05
                       : Math.abs(shift) <= 5 ? 0.2
                       : 0.5;
    return { score: dist - shiftPenalty, shift };
  });
  return candidates.reduce((a, b) => b.score > a.score ? b : a);
}
```

Drums / percussion / vocal one-shots should skip key matching entirely —
they're either un-pitched or context-dependent.

### 3.5 Energy / section conventions

Track sections in EDM-adjacent genres typically follow:

| Section      | Energy | Density | Notes                              |
|--------------|--------|---------|------------------------------------|
| Intro        | low    | sparse  | drums only or pad-only; no bass   |
| Build        | rising | rising  | risers, snares rolling, filter open |
| Drop         | peak   | dense   | full mix; this is where the kick lands |
| Breakdown    | low    | sparse  | strip back to atmospheric, often pitched percussion |
| Outro        | falling| sparse  | mirror intro; designed to mix into next track |

Tempos cluster per genre with a known feel-window (Aura's system
prompt already hardcodes most of these): house 120-124, tech-house
124-128, techno 128-135, DnB 170-176, etc. The compatibility layer
should use `currentSection` to bias what *kind* of element is suggested:
a breakdown shouldn't get a kick suggestion; a build wants risers, not
loops.

---

## Section 4: Recommended v1 architecture

### 4.1 What we already store vs what to add

**Currently stored (`samples` table)**: id, path, filename, duration,
sample_rate, bpm (optional), key_root + key_mode (optional), kind,
tags, hash, indexed_at, plus a 512-d CLAP embedding in `sample_vec`.

**Missing for compatibility scoring**:
- **Reliable key detection on every sample**. `analysis::features` in
  `src-tauri/src/dsp/analysis.rs` populates `key_root` and `key_mode`
  for some samples but not all (single-note one-shots fail). We need a
  more robust pass — Essentia's `KeyExtractor` is the canonical
  reference, but binding Essentia into Rust is non-trivial.
  **Cheap v1 alternative**: extract key from the filename. Splice
  samples consistently embed `_Cm_`, `_F#maj_`, `_Bb_` etc. in their
  filenames. A regex pass over filenames covers ~70% of the Splice
  cache for free.
- **Energy + danceability scalars per sample**. Cheap to compute from
  `mono` + RMS + onset rate; can be derived in `analysis::features`
  during indexing in one pass.
- **An optional per-sample tag vector**. MusicNN over each 10-s window
  during indexing → 50-tag vector → store as JSON in `samples.tags`.
  Adds ~50ms per sample to indexing on CPU; tolerable for a one-shot
  background pass.

### 4.2 `SessionContext` shape

```ts
type SessionContext = {
  // Required — set from Live LOM at session start + on user-initiated change.
  bpm: number;
  key: { root: string; mode: 'major' | 'minor' | 'dorian' | ... };

  // Optional — derived or set by the user via `setSessionContext` command.
  genre?: string;                  // a knowledge/genres/ slug
  currentSection?: 'intro' | 'build' | 'drop' | 'breakdown' | 'outro';
  references?: Array<{             // CLAP-embedded reference tracks
    label: string;                 // "the snare reference" / "the track I'm chasing"
    embedding: number[];           // 512-d
  }>;
  aestheticTags?: string[];        // SPV-style: "punchy", "warm", "rolling"
  intentionalBreak?: boolean;      // user explicitly asked to cross-pollinate
};
```

**How it's set**:
- **Auto-derived at session start** from Live's LOM: `bpm` from
  `Live.Song.tempo`, `key` from `Live.Song.scale_name` +
  `Live.Song.root_note` if the user has set them.
- **On change**: Aura already polls Live for tempo; add a similar poll
  for scale + root, debounced.
- **Explicit user override** via a `setSessionContext` chat command:
  "we're making a deep house track at 122 in G minor, references are
  the kerri chandler 2016 set" — the agent extracts {genre,
  references[]} and persists into context.
- The context is **process-local** — reset on app restart unless
  pinned to a project file. v1 doesn't bother persisting.

### 4.3 `scoreSampleFit` shape

```ts
type FitScore = {
  score: number;                   // 0..1 aggregate
  dimensions: {
    tempo: { score: number; suggestedShift?: { ratio: number } };
    key:   { score: number; suggestedShift?: { semitones: number } };
    genre: { score: number };
    timbre:{ score: number };      // CLAP cosine to references[]
    energy:{ score: number };
  };
  reasons: string[];               // "Tempo matches 126 exactly",
                                   // "C minor → 5A, session is 8A — diagonal modulation"
  warnings: string[];              // "Sample is 3 semitones below session key",
                                   // "Sample BPM 87, session 126 — not 1:1 or half/double"
};

function scoreSampleFit(sample: SampleRow, ctx: SessionContext): FitScore {
  const tempo = tempoFit(sample.bpm, ctx.bpm);
  const key   = isPitched(sample.kind)
                  ? keyFit(sample.key, ctx.key)
                  : { score: 0.5, shift: 0 };
  const genre = genreFit(sample.tags, ctx.genre);
  const timbre= ctx.references?.length
                  ? meanCosine(sample.embedding, ctx.references)
                  : 0.5;
  const energy= energyFit(sample.energy, ctx.currentSection);

  // Weighted aggregate. Tunable. For drums, timbre + tempo matter most;
  // for pitched material, key + tempo + timbre.
  const w = isPitched(sample.kind)
              ? { tempo: 0.25, key: 0.3, genre: 0.2, timbre: 0.2, energy: 0.05 }
              : { tempo: 0.3,  key: 0.05,genre: 0.25,timbre: 0.3, energy: 0.1 };
  const score = (tempo.score * w.tempo) + (key.score * w.key)
              + (genre.score * w.genre) + (timbre * w.timbre)
              + (energy.score * w.energy);

  return { score, dimensions: {tempo, key, genre, timbre, energy},
           reasons: explainReasons(...), warnings: explainWarnings(...) };
}
```

The `genreFit` function uses the existing `knowledge/genres/` corpus.
Two genres are compatible if (a) their tempo ranges overlap (already
in the markdown), (b) they share defining sonic elements (parsable
section), or (c) they're listed in each other's `related:` frontmatter.
This is a small graph traversal; precompute at indexing time.

### 4.4 How the agent incorporates scores

Three options, ordered by amount-of-product-change:

**A. Re-rank `findSample` results** (cheapest, smallest surface change).
After `findSample` returns its K candidates, run `scoreSampleFit` on
each one and sort by `score` desc. Return top-K with `score`,
`reasons`, `warnings` attached. The agent then **picks the top one and
defends it** in its response: "I picked X.wav because it matches your
126 BPM exactly and the rolling tech-house tag aligns with your project
genre. Caveat: it's in F minor, 2 semitones below your G minor — Live
will pitch-shift it cleanly".

This is the recommended v1 path.

**B. Pre-filter at query time**. Pass `SessionContext` into
`findSample` as a query parameter, only return candidates with `score
> 0.5`. Risk: aggressive pruning when context is sparse (no genre
set, no references) means lots of zero-results.

**C. Surface a compatibility panel UI**. After agent picks, show the
user a side-panel with the FitScore breakdown for the chosen sample.
Click "see other candidates" to compare. Costs UI work; great UX, but
shouldn't gate v1.

Recommendation: ship A in v1, plan for C in v1.5.

### 4.5 Hard rules vs soft embeddings — when to use each

| Signal               | Type     | When to use as hard filter                | When to use as soft score |
|----------------------|----------|-------------------------------------------|---------------------------|
| BPM > 12 BPM off + not 2:1 ratio | Hard | always — unsalvageable                  | rarely                    |
| Key mismatch         | Soft     | never — too restrictive                   | always — surface as warning + shift suggestion |
| Genre mismatch       | Soft     | never                                     | always                    |
| CLAP cosine          | Soft     | never                                     | when reference[] provided |
| `kind = vocal` requested for a drums query | Hard | yes — wrong category               | n/a                       |

The agent's job is to surface the soft scores as **reasons**, not to
hide candidates. A 0.3-fit sample with an interesting reason
("dissonant intentional clash; sample is a tritone below session, which
many DnB producers use for tension") is sometimes exactly what the user
wants.

### 4.6 Intentional cross-pollination escape hatch

User commands like "I want something unexpected", "break the rules",
"surprise me", "give me something weird" set
`SessionContext.intentionalBreak = true`. When that flag is on:
- `scoreSampleFit` inverts the weighting: low-score-but-coherent
  results bubble up (cross-genre but tempo-compatible).
- The agent's response template changes from "this fits because…" to
  "this BREAKS your context because… — try it?".
- Warnings become features ("3 semitones off — pitch this UP for a
  tense bridge").

Implementation is a single boolean + a re-weighting; not a separate
code path.

---

## Section 5: Concrete next steps (ordered by leverage)

1. **`SessionContext` data type + persistence** — 0.5 day.
   New file `src/session/context.ts`. Auto-derive from Live LOM at app
   start. Add a `setSessionContext` chat-side tool the agent can call
   when the user gives explicit cues ("we're making deep house at 122").
   Surface in trace/debug UI.

2. **Filename-based key extraction pass** — 0.5 day.
   In `src-tauri/src/commands/library.rs`'s `index_one_sync`, parse the
   filename for `_Cm_`, `_F#maj_`, `_Bb_` etc. as a fallback when
   `analysis::features` returns None for key. Splice's catalog uses
   this convention consistently; covers ~70% of the user's library for
   ~30 LOC.

3. **Camelot + tempo + key fit math** — 1 day.
   New file `src/musical/camelot.ts` + `src/musical/compatibility.ts`.
   Implement `camelotDistance`, `tempoFit`, `keyFit`, `scoreSampleFit`
   per Section 4 pseudocode. Unit tests on the boundary cases (12↔1,
   2:1 ratio, modal keys).

4. **Genre adjacency graph from knowledge corpus** — 1 day.
   Parse the `knowledge/genres/*.md` frontmatter `related:` field +
   the `## Tempo & feel` section into a small in-memory graph. Used
   by `genreFit` to score "tech-house ↔ minimal techno" higher than
   "tech-house ↔ ambient".

5. **Re-rank in `findSample`** — 0.5 day.
   In `chat.ts`'s `findSample` tool branch, after the Rust call
   returns, run `scoreSampleFit` on each result, sort by score, attach
   `reasons` + `warnings` to the JSON the LLM sees. The system prompt
   tells the LLM to use those fields in its response.

6. **Energy + RMS scalar at index time** — 0.5 day.
   Add `rms`, `onset_rate`, `peak` columns to `samples`. Compute in
   `analysis::features`. Used by `energyFit`.

7. **CLAP text-encoder for "reference-by-description" timbre matches** —
   1 day.
   Bundle the LAION-CLAP text encoder ONNX alongside the audio encoder
   we already have. When the user says "find something that sounds
   like 'vintage analog wobble'", the text encoder produces a 512-d
   vector usable as a synthetic reference. Doubles down on existing
   infrastructure.

8. **(stretch) MusicNN tag vector** — 1.5 days.
   Bundle MusicNN ONNX. Run during indexing → 50-tag vector → store
   in `samples.tags` as JSON. Lets the agent reason about samples
   semantically without needing user-supplied references.

9. **(stretch) UI: compatibility panel** — 2 days.
   React panel showing the FitScore breakdown for the agent's pick +
   top-3 alternates. Clickable to re-rank by a single dimension.

Total v1 scope (items 1-7): ~5 days of build, hits the core
"reasoned, hybrid recommendation" capability. Items 8-9 are v1.5.

---

## Section 6: Open questions for the user

1. **Compatibility as pre-filter or post-rank?** Default
   recommendation: post-rank (return everything, sorted). But there's
   a case for pre-filter when the candidate set is huge (Splice search
   returns 1000s of hits). Should the v1 cutoff be a hard threshold,
   or just "top 8 by score"?

2. **How aggressively should the agent warn about cross-genre choices?**
   Example: user is in a tech-house session, agent finds a perfect
   tempo match that happens to be a tagged jazz one-shot. Does the
   agent say "this is jazz, FYI" every time, or only when score < 0.4?

3. **Should `SessionContext` auto-derive from Live, or wait for user
   to set it?** Auto-derive is friendlier; user-set is more honest
   about what the agent knows. Hybrid: auto-derive bpm + key from
   LOM, but ask once for genre on first chat turn of a session.

4. **Compatibility-aware Splice catalog search?** Splice's GraphQL
   endpoint accepts `bpm` and `key` filters. We could send
   `SessionContext.bpm ± 6, key + relative modes` to Splice and only
   pull pre-filtered results. Risk: same pre-filter prune issue as
   (1), but at network-call time.

5. **How does the agent handle "I want to break the rules"?** Single
   flag `intentionalBreak`, or a per-axis flag ("break the genre rule
   but keep tempo")? My recommendation is single flag for v1, per-axis
   in v1.5.

6. **Tuning System Builder respect?** If the user has a non-12-TET
   tuning attached to the Live set, Camelot key-match is meaningless.
   Should the agent (a) detect this from LOM and explicitly disable
   key matching, (b) ignore it, (c) refuse to suggest pitched material
   altogether? My recommendation: (a) + warn.

7. **References: how many, how persistent?** Up to N reference
   embeddings in `SessionContext.references`. Recommendation: cap at
   5, replace LRU, command to clear. Should references persist across
   sessions on the same Live project? Easier to ship if no, but
   producers WILL want this.

8. **MusicNN tag vector vs CLAP embedding — both, or one?** They're
   complementary. CLAP for similarity-to-reference, MusicNN for
   absolute tag claims ("this sample is tagged techno + synth + fast").
   v1.5 question.

9. **Asymmetric compatibility?** AutoMashup research shows fit is
   directional (A-as-context-for-B ≠ B-as-context-for-A). For sample
   retrieval — adding to a session — direction is fixed (sample on
   top of session). Probably not worth modeling for v1, but worth a
   sanity check before we commit.

10. **What does "good" look like for evaluation?** No labelled test
    set exists for "did the agent pick the right sample for this
    session". A possible eval: chat traces are already logged
    (`chat_traces` table) — a follow-up "did this sample end up
    being used (i.e., did the user not delete the track within N
    minutes)?" signal could feed a future re-ranking model. Out of
    scope for v1 but worth designing the trace to support it.

---

## Citations + reading list

DJ + harmonic mixing:
- [Mixed In Key — Harmonic Mixing Guide](https://mixedinkey.com/harmonic-mixing-guide/)
- [DJ.Studio — The DJ's Guide to the Camelot Wheel](https://dj.studio/blog/camelot-wheel)
- [Mixed In Key — Rekordbox key detection](https://mixedinkey.com/harmonic-mixing-guide/pioneer-dj-rekordbox-key-detection/)
- [Mixgraph — BPM compatibility guide](https://www.mixgraph.io/learn/bpm-guide)
- [Mixgraph — half-time / double-time tool](https://www.mixgraph.io/tools/half-time-double-time)
- [Digital DJ Tips — half/double-time mixing](https://www.digitaldjtips.com/how-to-mix-using-half-time-and-double-time-bpms/)

Streaming features + recommendation:
- [Spotify — Audio Features API reference](https://developer.spotify.com/documentation/web-api/reference/get-audio-features)
- [Validating Spotify's valence/energy/danceability (Park & Greenberg, 2025)](https://www.researchgate.net/publication/395985412)
- [Pandora — Music Genome Project (Wikipedia)](https://en.wikipedia.org/wiki/Music_Genome_Project)
- [Pandora — about MGP](https://www.pandora.com/about/mgp)

Sample marketplaces + production assistants:
- [Splice — Innovation timeline](https://splice.com/innovation)
- [MusicTech — Splice generative AI features (2026)](https://musictech.com/news/music/splice-introduces-raft-of-new-generative-ai-features-which-ensure-fair-compensation-for-original-sample-creators/)
- [Output — Arcade Kit Generator](https://shop.output.com/blog/kit-generator-arcade-plugin-vst-update-1-6-samples-personalized)
- [Output — Sampler Generator help](https://support.output.com/en/articles/10297596-sampler-generator)
- [iZotope — Neutron 4 Mix Assistant](https://www.izotope.com/en/products/neutron/features/mix-assistant.html)
- [iZotope — Nectar Vocal Assistant](https://www.izotope.com/en/learn/nectar-vocal-assistant)

Ableton Live 12:
- [Ableton — Using Tuning Systems](https://www.ableton.com/en/live-manual/12/using-tuning-systems/)
- [Ableton — Keys and Scales in Live 12 FAQ](https://help.ableton.com/hc/en-us/articles/11425083250972-Keys-and-Scales-in-Live-12-FAQ)
- [Ableton — MIDI Tools](https://www.ableton.com/en/live-manual/12/midi-tools/)

MIR + open source:
- [Essentia (UPF) — features + models](https://essentia.upf.edu/models.html)
- [Essentia.js paper (TISMIR)](https://transactions.ismir.net/articles/10.5334/tismir.111)
- [musicnn — pre-trained CNN tagger](https://github.com/jordipons/musicnn)
- [musicnn paper (arXiv 1909.06654)](https://arxiv.org/pdf/1909.06654)
- [LAION-CLAP perceptual alignment study (arXiv 2601.19109)](https://arxiv.org/pdf/2601.19109)
- [Davies et al. — AutoMashUpper (ISMIR 2013)](https://archives.ismir.net/ismir2013/paper/000077.pdf)
- [Bittner et al. — Stem compatibility (arXiv 2103.14208)](https://arxiv.org/pdf/2103.14208)
- [Stoter et al. — AutoMashup (arXiv 2508.06516)](https://arxiv.org/pdf/2508.06516)
