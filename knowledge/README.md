# Aura knowledge corpus

Markdown notes that ground Aura's agent in producer vocabulary. Every
chat turn auto-retrieves the top-K snippets relevant to what the user
said and injects them into the system prompt. The agent can also call
`searchKnowledge(query, k)` explicitly when it needs more depth.

**Schema** — every `.md` file under this tree must have this
frontmatter, then the four sections below in order. The indexer parses
frontmatter; the LLM reads the body.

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

## Licensing

Synthesized notes only. Never paste verbatim from the Ableton manual,
glossaries, YouTube transcripts, or Reddit threads. Cite the *idea* in
your own words; the raw sources stay under `research/raw/`
(gitignored).
