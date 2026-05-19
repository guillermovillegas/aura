# Aura compatibility mesh v1

**Goal:** when the user asks Aura to find a sample, preset, or pattern,
results are scored and re-ranked by **musical fit to the current
session** — not just lexical tag match. The agent presents each
suggestion with concrete *reasons* the user can override.

**Companion docs:**
- `docs/research/musical-compatibility-layer.md` — prior-art survey, full
  Camelot wheel, BPM tolerance math, energy curves, citations. Read this
  first if any decision below feels unmotivated.

**Locked product decisions (10):**

| Axis | Choice |
|---|---|
| Filter mode | Post-rank only — return all, sorted by score, never silently drop |
| SessionContext source | Auto-derive everything from LOM + chat history; never prompt user |
| Cross-genre warnings | Never warn — rank with reasons, no editorial |
| Break-rules escape hatch | Per-axis flags from day one: `breakGenre`, `breakKey`, `breakTempo` |
| Splice server filter | No — fetch broadly, re-rank client-side |
| References | Cap 5, LRU, **persist per Live `.als` project file** |
| Tuning System Builder | Detect non-12-TET, disable key-match scoring, warn once |
| MusicNN | Deferred to v1.5 — CLAP-only for v1 |
| Compatibility trace | Yes, log full `{score, dimensions, contextSnapshot, sampleId}` per scored result |
| Asymmetric scoring | Skip — direction is fixed (sample-on-session) |

These are non-negotiable for v1. Anything not on this list is open and
should be decided in the implementing PR.

---

## Why hybrid (vs pure rules or pure embeddings)

Hard rules over-prune ("rejects every interesting cross-genre move").
Pure embeddings under-explain ("agent says it fits but can't tell you
why"). Hybrid:

- **Hard scoring** for the dimensions where there's an industry standard
  (Camelot key, BPM math) — transparent, defensible, the user can
  point at the rule.
- **Soft scoring** for the dimensions where similarity is fuzzy (timbre,
  aesthetic vibe) — CLAP cosine to a reference set.
- **Graph scoring** for genre adjacency — derived from the existing
  `knowledge/genres/` corpus, no new content to maintain.
- **Explanation layer** turns each dimension's score into a sentence
  fragment ("Camelot 8A↔8B, tempo ✓, timbre 0.81"). Agent surfaces
  reasons every time.

---

## Architecture

### Data model

```ts
// src/agent/context.ts
export type Mode = 'major' | 'minor';

export type KeyOf = {
  root: 'C'|'C#'|'D'|'D#'|'E'|'F'|'F#'|'G'|'G#'|'A'|'A#'|'B';
  mode: Mode;
};

export type Section = 'intro'|'build'|'drop'|'breakdown'|'outro'|'unknown';

export type SessionContext = {
  bpm: number | null;          // from LOM Song.tempo
  key: KeyOf | null;           // from LOM Song.scale_root/scale_mode (Live 12)
  genre: string | null;        // inferred from track names + chat history
  section: Section;            // inferred from chat ("now let's build the drop")
  tuning: '12-TET' | 'custom'; // from LOM TuningSystem
  references: ReferenceItem[]; // cap 5, LRU
  breakFlags: { genre: boolean; key: boolean; tempo: boolean };
  projectKey: string | null;   // .als file path, used to scope references
};

export type ReferenceItem = {
  id: string;          // uuid
  source: 'sample'|'preset'|'description';
  label: string;       // human-readable
  embedding: number[]; // 512-dim CLAP (or text-encoded CLAP)
  addedAt: number;     // ms epoch
};
```

### Scoring API

```ts
// src/agent/score.ts
export type ScoreDimensions = {
  tempo: number;   // 0..1
  key: number;     // 0..1 (always 0 if tuning='custom' or breakKey)
  genre: number;   // 0..1 (0 if breakGenre)
  timbre: number;  // 0..1 (cosine to references; null if no references)
  energy: number;  // 0..1 (rms-based, optional in v1)
};

export type ScoreResult = {
  score: number;             // weighted aggregate, 0..1
  dimensions: ScoreDimensions;
  reasons: string[];         // ["Camelot 8A→8B", "tempo ✓ 126/128", "timbre 0.81"]
  warnings: string[];        // ["cross-genre: tagged jazz, you're in tech-house"]
  transition?: string;       // e.g. "same key", "fifth up", "relative", "energy boost"
};

export type Candidate = {
  id: string;
  bpm: number | null;
  key: KeyOf | null;
  tags: string[];
  embedding: number[] | null;
  // ...source-specific fields
};

export function scoreSampleFit(
  candidate: Candidate,
  context: SessionContext,
): ScoreResult;
```

`scoreSampleFit` is pure, synchronous, no I/O. Tested against a fixture
table.

### Persistence

References persist in SQLite, scoped by `.als` project path:

```sql
CREATE TABLE session_references (
  id TEXT PRIMARY KEY,
  project_path TEXT NOT NULL,   -- .als absolute path
  source TEXT NOT NULL,         -- 'sample' | 'preset' | 'description'
  label TEXT NOT NULL,
  embedding BLOB NOT NULL,      -- 512 f32
  added_at INTEGER NOT NULL,    -- ms epoch
  UNIQUE(project_path, id)
);
CREATE INDEX session_references_proj ON session_references(project_path);
```

LRU eviction at cap 5: on insert, if `count(project_path) >= 5`, delete
oldest by `added_at`.

### Project path detection

LOM exposes the current set via `LiveSet.file_path` (Live 12). Add an
OSC verb `/aura/getProjectPath` that writes `aura-project-path.json`
through the same probe pattern as `listTracks`. Falls back to "default"
project ID if Live hasn't saved.

### Genre inference (no user prompt)

Heuristic ladder, first hit wins:

1. **Chat history** — most recent genre word the user used (matched
   against `knowledge/genres/*.md` slugs + synonyms).
2. **Track names** — if any existing track is named "Tech Bass" or
   "Drum & Bass Kick", match against corpus.
3. **Tempo bucket** — if bpm in [80, 95] AND key minor → "hip-hop";
   [124, 132] AND four-on-floor pattern detected → "tech-house". Use
   the corpus's `## Tempo & feel` blocks as the lookup.
4. Default `null`. Score uses tempo + timbre only.

Pre-cache the bucket lookup at startup (parse all `knowledge/genres/`
frontmatter, build a `bpm-bucket → [genres]` map).

---

## File-by-file plan

```
src/agent/
├── context.ts             NEW — SessionContext type + persistence helpers
├── context-derive.ts      NEW — LOM polling + chat-history genre inference
├── score.ts               NEW — scoreSampleFit + dimension scorers
├── camelot.ts             NEW — Camelot wheel table + transition math
├── tempo-math.ts          NEW — BPM compat (exact / 2x / 0.5x / ±%)
├── genre-graph.ts         NEW — corpus-derived adjacency graph
├── chat.ts                EDIT — wire SessionContext into auto-RAG block,
│                                 re-rank findSample / spliceSearch hits
└── trace.ts               EDIT — extend trace shape with score data

src-tauri/src/
├── commands/
│   ├── project.rs         NEW — get_project_path (probe-file pattern)
│   ├── session_refs.rs    NEW — add/list/clear session references
│   └── library.rs         EDIT — find_sample returns embedding too
├── storage/db.rs          EDIT — session_references table migration
└── lib.rs                 EDIT — register new commands

max-device/aura-extensions/
└── live-api-helper.js     EDIT — getProjectPath() + readTuningSystem()
                                   write probe JSON, mirror listTracks

knowledge/
└── (no new files in v1; v1.5 may add agent-self-doc on the mesh)

tests/
├── unit/agent/score.test.ts        NEW
├── unit/agent/camelot.test.ts      NEW
├── unit/agent/tempo-math.test.ts   NEW
└── unit/agent/genre-graph.test.ts  NEW
```

---

## Tasks (ordered by leverage)

### Task 1: Camelot wheel + tempo math (4h)

**Files:**
- Create: `src/agent/camelot.ts`
- Create: `src/agent/tempo-math.ts`
- Create: `tests/unit/agent/camelot.test.ts`
- Create: `tests/unit/agent/tempo-math.test.ts`

- [ ] Step 1: Write `camelot.test.ts` with 30+ cases (all 24 keys → codes; transitions: same/fifth/relative; should return label + score 0..1)
- [ ] Step 2: Implement `camelot.ts` — 24-entry table, `keyToCamelot`, `camelotDistance`, `transitionLabel`
- [ ] Step 3: Write `tempo-math.test.ts` — direct match, ±6%, half-time, double-time, ±15% (capped score)
- [ ] Step 4: Implement `tempo-math.ts` — `tempoFit(candidate, target) → {score, label}`
- [ ] Step 5: All tests green. Commit: `feat(agent): Camelot wheel + tempo-math scorers`

### Task 2: Genre adjacency graph (3h)

**Files:**
- Create: `src/agent/genre-graph.ts`
- Create: `tests/unit/agent/genre-graph.test.ts`

- [ ] Step 1: Write test — given the existing `knowledge/genres/*.md`, "tech-house" ↔ "house" should score ≥0.7, "tech-house" ↔ "jazz" should score ≤0.3
- [ ] Step 2: Implement loader — parse all `genres/*.md` frontmatter (id, related, tags) at startup, build adjacency map
- [ ] Step 3: Implement `genreFit(candidateTags, contextGenre) → {score, reasons}` using BFS distance in the related graph + tag overlap
- [ ] Step 4: Cache parsed graph in module-level Map. Re-parse only if corpus reindexed.
- [ ] Step 5: Tests green. Commit: `feat(agent): genre adjacency graph from corpus`

### Task 3: SessionContext type + LOM auto-derive (5h)

**Files:**
- Create: `src/agent/context.ts`, `src/agent/context-derive.ts`
- Edit: `max-device/aura-extensions/live-api-helper.js`
- Create: `src-tauri/src/commands/project.rs`
- Edit: `src-tauri/src/lib.rs`, `src/lib/bridge.ts`

- [ ] Step 1: Add `getProjectPath` + `readTuningSystem` to `live-api-helper.js` (probe-file pattern, same as `listTracks`)
- [ ] Step 2: Add `get_project_path` Tauri command + TS bridge
- [ ] Step 3: Implement `deriveSessionContext()` in `context-derive.ts`:
  - polls LOM for bpm, key, scale_mode, project_path, tuning
  - reads chat history (last 20 user messages) for genre keywords
  - falls back to tempo-bucket → genre inference
  - returns full `SessionContext`
- [ ] Step 4: Wire into `chat.ts` — call once per user turn before tool dispatch, attach to system prompt as a `Session:` block
- [ ] Step 5: Manual sanity check: open Live, type a chat turn, confirm context block contains correct bpm/key/genre.
- [ ] Step 6: Commit: `feat(agent): SessionContext auto-derived from Live + chat`

### Task 4: scoreSampleFit + post-rank in findSample / spliceSearch (4h)

**Files:**
- Create: `src/agent/score.ts`
- Create: `tests/unit/agent/score.test.ts`
- Edit: `src/agent/chat.ts`

- [ ] Step 1: Write `score.test.ts` — fixtures for {context, candidate} → expected score + dimensions
- [ ] Step 2: Implement `scoreSampleFit`. Weights: tempo 0.3, key 0.25, genre 0.2, timbre 0.2 (or 0 if no references), energy 0.05 (v1: stub to 0.5)
- [ ] Step 3: Tuning gate — if `context.tuning === 'custom'`, force `dimensions.key = null`, append warning once per session
- [ ] Step 4: Per-axis break flags zero out the matching dimension (no penalty, no reason)
- [ ] Step 5: Wire into `findSample` handler in `chat.ts`: after results return, run `scoreSampleFit` on each, sort desc by score, attach `score + reasons` to each result before the agent sees them
- [ ] Step 6: Same for `splice_search` results
- [ ] Step 7: Tests green. Commit: `feat(agent): scoreSampleFit + post-rank for findSample/spliceSearch`

### Task 5: Per-project reference store + LRU (3h)

**Files:**
- Edit: `src-tauri/src/storage/db.rs` (migration)
- Create: `src-tauri/src/commands/session_refs.rs`
- Edit: `src-tauri/src/lib.rs`, `src/lib/bridge.ts`
- Edit: `src/agent/context-derive.ts` (hydrate references)
- Edit: `src/ableton/tools.ts` (new agent tools)

- [ ] Step 1: Schema migration — add `session_references` table
- [ ] Step 2: Rust commands: `add_session_reference`, `list_session_references`, `clear_session_references`. LRU on insert (cap 5).
- [ ] Step 3: Bridge wrappers + Zod validation
- [ ] Step 4: Agent tools `addReference(label, description?)`, `listReferences()`, `clearReferences()`. Description → text-encoded CLAP embedding (uses existing CLAP model).
- [ ] Step 5: Hydrate `context.references` from DB in `deriveSessionContext`
- [ ] Step 6: Commit: `feat(agent): per-project reference store (cap 5, LRU)`

### Task 6: Compatibility tracing (2h)

**Files:**
- Edit: `src/agent/trace.ts`
- Edit: `src-tauri/src/commands/chat_traces.rs` (extend schema)
- Edit: `src/agent/chat.ts`

- [ ] Step 1: Extend `chat_traces` schema with `compat_data` BLOB column (JSON of `{contextSnapshot, scoredCandidates: Array<{id, score, dimensions, reasons, accepted: boolean | null}>}`)
- [ ] Step 2: After each scored search, write a compat-trace alongside the existing turn trace
- [ ] Step 3: Surface in Settings → Session log tab: a "Compatibility data" expand panel
- [ ] Step 4: Commit: `feat(observability): score traces for future re-ranker`

### Task 7: Per-axis break flags via agent tool (1h)

**Files:**
- Edit: `src/agent/context.ts` (already has the type; add a session-wide mutable store)
- Edit: `src/ableton/tools.ts`
- Edit: `src/agent/chat.ts`

- [ ] Step 1: Agent tool `setBreakFlag({axis: 'genre'|'key'|'tempo', value: boolean})`
- [ ] Step 2: Reset flags on session start
- [ ] Step 3: Surface current flag state in the system prompt's `Session:` block ("breakGenre=true: ignoring genre fit this turn")
- [ ] Step 4: Commit: `feat(agent): per-axis compatibility break flags`

### Task 8: End-to-end smoke test (1h)

- [ ] Step 1: With Live open at 126 BPM in C minor, ask Aura "find me some jersey kicks" — expect agent to surface results with `score: 0.X, reasons: [...]`, including a Camelot label
- [ ] Step 2: Set tempo to 174 BPM in Live, repeat — expect same query to return different ordering, with half-time match noted
- [ ] Step 3: Enable `breakTempo`, ask again — tempo should drop out of reasons
- [ ] Step 4: No code changes from this task — verify the build holds. Write findings to PR description.

---

## Total estimate: ~23h (~3 focused days)

Was ~5d in the research doc; the locked decisions simplified some
choices (no genre prompt, no server-side Splice filter) but added a
few (per-axis flags, per-project refs).

---

## Non-goals for v1 (deferred)

- **MusicNN auto-tagging.** v1.5 — when we want absolute genre claims
  beyond tag text.
- **Compatibility-panel UI.** v1 surfaces scores inline in chat results;
  v1.5 adds a dedicated panel.
- **Energy/section scoring beyond stub 0.5.** v1 ships energy
  dimension wired but always 0.5. v1.5 adds RMS at index time + section
  inference.
- **Auto-mashup mode.** Sample-to-sample compatibility (asymmetric).
- **Reference learning.** Storing user accepts/rejects to fine-tune
  weights — designed for in v1's trace schema, but no model trained.
- **Cross-session genre persistence beyond chat history.** Each Live
  project gets its own clean slate of references; genre is re-derived
  fresh per turn.

---

## Risks + open implementation questions

1. **LOM key access.** Live 12 exposes `Song.scale_root_name` and
   `Song.scale_mode`. Confirm these via Max's `LiveAPI` before Task 3 —
   if not directly available, fall back to a track-name parse or skip
   key in auto-derive.
2. **Splice metadata reliability.** Splice's `bpm` and `key` fields are
   producer-self-reported. Some samples have wrong tags. Score still
   uses them but we should weight Splice-derived data slightly lower
   than CLAP timbre similarity for the same candidate. Decide in Task 4.
3. **`.als` path detection.** If user hasn't saved the set, there's no
   path. Use a stable in-memory project ID per app launch + a "no
   project saved yet" badge so the user knows references are ephemeral.
4. **Genre inference false positives.** "Drum" in a track name doesn't
   imply DnB. Match should require multi-word match or explicit genre
   tag. Decide regex strictness in Task 3.
5. **Reference text-encoding cost.** CLAP text encoder isn't currently
   loaded — we use the audio encoder. Either ship the text encoder
   (`clap-text.onnx`) or restrict `addReference` to sample/preset
   sources only (no free-text descriptions). Decide before Task 5.

---

## Definition of done (v1)

- All 7 build tasks merged
- 4 new unit test files, all green
- One smoke test in PR description showing different rankings for
  different Live tempos
- Trace data visible in Settings → Session log
- No regressions in existing 198/198 tests
- One commit per task, plus a PR-level "merge: compatibility mesh v1"

---

## Suggested execution mode

Subagent-driven, fresh subagent per task, with the user reviewing
between tasks 1+2 (pure logic, easy to verify), tasks 3+4 (integration
points, need a real Live session for smoke check), and tasks 5+6+7
(persistence + observability — review the schema before commit).
