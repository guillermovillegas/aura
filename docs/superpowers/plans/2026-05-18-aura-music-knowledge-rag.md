# Aura music-production knowledge corpus + hybrid auto-RAG

**Goal:** give the Aura agent grounded knowledge of how producers
actually talk so it can act on "fatten the bass" / "less muddy" / "more
pumping" without asking the user to spell out devices and parameters.

**Approach:** human-editable markdown corpus + SQLite FTS5 retrieval +
hybrid auto-RAG (every chat turn auto-injects top-K snippets *and* the
agent has a `searchKnowledge` tool for explicit deeper lookups). No new
embedding service in v1; FTS5 is plenty at ~100-200 docs and we can swap
in sqlite-vec text embeddings later without changing the corpus shape.

**Why this shape (vs hand-baked paraphrase tables):**

- LLM stays in charge of interpretation. The corpus is *grounding*, not
  rules.
- Adding knowledge = drop a `.md` file. No data pipeline to maintain.
- Observable: retrievals show up as tool calls in the chat.
- Obsidian-compatible. Producers can contribute to the corpus through
  their own note-taking flow.
- Decoupled from the runtime — same corpus works under Anthropic today,
  Gemini Live or ElevenLabs tomorrow.

## Corpus shape

`knowledge/<category>/<concept>.md`. Frontmatter is the retrieval index;
the body is what the LLM reads.

```markdown
---
id: warm-vintage-character
title: Warm / vintage character
tags: [character, warmth, vintage]
synonyms: [analog, tape, retro, lo-fi-ish, old-school, fat]
intent: shape-character
related: [low-end-mud, brightness-air]
spv: [warm@bass, warm@vocal, warm@drums]
---

## What producers mean
"warm", "vintage", "analog", "tape", "fat" — the user wants softening of
high-frequency edges, gentle mid saturation, and reduced dynamic
spikiness. Not the same as "low-end weight" or "thickness".

## How to achieve it in Live 12 stock devices
- Saturator: drive 6–12 dB, type=Analog Clip, color=warm
- EQ Eight: high-shelf cut above 8 kHz, −2 dB
- Glue Compressor: ratio 4:1, attack 10 ms, soft knee

## When to use
Bass that sounds too clean; vocals that feel sterile; drums that need
weight without volume.
```

Categories (initial): `character/`, `dynamics/`, `low-end/`,
`brightness/`, `width-depth/`, `motion/`, `tempo-feel/`, `arrangement/`,
`mixing/`, `sampling/`.

## Retrieval

- **Auto-RAG (every turn):** before the LLM call, run
  `search_knowledge(userText, k=4)` and prepend the top-4 snippets to
  the system prompt as a "Relevant knowledge" block. Cheap (FTS5 query,
  <1 ms), high recall.
- **Tool-based (explicit):** `searchKnowledge(query, k)` is also exposed
  as a tool so the agent can pull more snippets when an initial turn is
  ambiguous ("which entry covers the *muddy* case?" → search again with
  a different query).

## Storage

- SQLite FTS5 virtual table `knowledge_fts(id, title, synonyms, body,
  tags)`. Tokenizer=`porter unicode61`. Lives in the existing
  `samples.db` next to the sample index.
- Indexer is a Tauri command that walks `knowledge/`, parses
  frontmatter via `gray-matter`-equivalent (or a tiny hand parser since
  Rust), upserts rows.
- Re-runs on app startup if any `.md` file under `knowledge/` has been
  modified.

## Research pipeline (re-runnable)

Crawlers in `scripts/research/` produce raw text under
`research/raw/` (gitignored). A separate `extract.ts` uses Anthropic to
convert raw text into draft `knowledge/*.md` files that I review before
committing.

Sources:
- Ableton Live 12 manual (own docs, authoritative for what the agent can
  *do*).
- Splice / Sweetwater / Output glossaries (producer-vocab pages).
- YouTube tutorial transcripts (Andrew Huang, In The Mix, Reid Stefan).
- Reddit r/edmproduction + r/WeAreTheMusicMakers — curated thread set.
- MusicCaps / MusicGen prompt datasets — how people describe music in
  plain English.

**Licensing:** raw text never enters git. Only the derived,
human-reviewed `knowledge/*.md` files do, which contain synthesized
notes — not verbatim copies.

## File structure

- `knowledge/` — committed corpus
- `knowledge/README.md` — schema + contribution notes
- `research/raw/` — gitignored crawler output
- `scripts/research/fetch-ableton-manual.ts`
- `scripts/research/fetch-glossaries.ts`
- `scripts/research/fetch-reddit.ts`
- `scripts/research/fetch-youtube.ts`
- `scripts/research/extract.ts`
- `src-tauri/src/knowledge.rs` — FTS5 indexer + searcher
- `src/lib/knowledge.ts` — bridge: `indexKnowledge()`, `searchKnowledge(q, k)`
- `src/agent/chat.ts` — add auto-RAG injection + `searchKnowledge` tool

## Out of scope for v1

- Vector embeddings (FTS5 first; swap when corpus > ~300 docs).
- User-editable knowledge UI inside Aura (use Obsidian or VS Code).
- Per-user knowledge profiles.

## Self-review (post-write)

- Scope check: this is one cohesive subsystem (corpus + indexer +
  retrieval + agent integration), small enough to land in one plan.
- Spec coverage: every requirement above maps to a task in the parent
  task list (#65–#70).
- No placeholders.
