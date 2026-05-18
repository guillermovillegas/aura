# Aura research crawlers

Re-runnable scripts that fetch public producer-knowledge sources into
`research/raw/` (gitignored) and synthesize them into corpus drafts under
`knowledge/<category>/`.

## Workflow

```
crawl                       extract
------                      --------
fetch-*.ts  ->  research/raw/<source>/<id>.json
extract.ts  +  ANTHROPIC_API_KEY  ->  knowledge/<category>/<id>.md (or *.draft.md)
```

1. Run any crawler (idempotent — re-runs skip already-fetched files).
2. Inspect `research/raw/<source>/`.
3. Run `extract.ts --source=<source> --category=<category>` to synthesize
   drafts. Existing knowledge files are never overwritten; drafts land at
   `<id>.draft.md` for human review.
4. Diff, edit, commit.

## Scripts

| Script | Source | Status |
| --- | --- | --- |
| `fetch-musiccaps.ts` | google/MusicCaps CSV via HuggingFace | full |
| `fetch-reddit-corpus.ts` | Reddit public JSON API (curated subreddit + query list) | full |
| `fetch-ableton-manual.ts` | https://www.ableton.com/en/live-manual/12/ | full (tolerant) |
| `fetch-sweetwater-insync.ts` | https://www.sweetwater.com/insync/category/glossary/ | full (tolerant) |
| `fetch-splice-glossary.ts` | Splice blog | scaffold + seed-list (TODO) |
| `fetch-output-learn.ts` | https://output.com/blog | scaffold + best-effort discovery |
| `fetch-youtube-transcripts.ts` | curated channels | scaffold (needs transcript lib) |
| `extract.ts` | synthesize raw → knowledge drafts | full |
| `fetch-beatport-genres.ts` | https://www.beatport.com/genres (CF-prone) | full; falls back to sitemap |
| `fetch-residentadvisor-genres.ts` | ra.co facet pages (CF-prone) | full; logs + skips on block |
| `fetch-wikipedia-genres.ts` | MediaWiki REST + parse API | full; BFS through infobox subgenres/derivatives |
| `extract-genres.ts` | merges genre crawlers → `knowledge/genres/*.md` | full; templates evocation from parent slug |

## Running

```sh
# Pull MusicCaps (one-shot CSV mirror)
tsx scripts/research/fetch-musiccaps.ts --max=50

# Pull a slice of Reddit
tsx scripts/research/fetch-reddit-corpus.ts --max=24

# Crawl the Ableton manual
tsx scripts/research/fetch-ableton-manual.ts --max=20

# Synthesize 10 drafts into the techniques folder
export ANTHROPIC_API_KEY=sk-ant-...
tsx scripts/research/extract.ts --source=ableton-manual --category=techniques --limit=10
```

### Genre pipeline (taxonomy expansion)

```sh
# 1. Beatport (Cloudflare-prone; sitemap fallback). Caches HTML.
tsx scripts/research/fetch-beatport-genres.ts --max=200

# 2. Resident Advisor (Cloudflare-prone; skips silently when blocked).
tsx scripts/research/fetch-residentadvisor-genres.ts

# 3. Wikipedia — the reliable source. Pulls infoboxes, BFS-expands
#    subgenres/derivatives up to depth 2.
tsx scripts/research/fetch-wikipedia-genres.ts --max=200

# 4. Merge into knowledge/genres/*.md. Skip existing unless --force.
tsx scripts/research/extract-genres.ts            # safe, additive
tsx scripts/research/extract-genres.ts --force    # rewrite generated files
```

`extract-genres.ts` keys the "How to evoke" section off the closest parent
slug already present in `knowledge/genres/`. Run the crawlers in order;
each step is idempotent and uses the prior step's JSON as additional seeds
where helpful (Wikipedia BFS will pull Beatport/RA names too).

Common flags:

- `--max=<N>` — cap on items to fetch per run.
- `--refresh=true` — ignore cached `research/raw/` files and re-fetch.
- `--dry-run` — log what would be fetched without writing.

## Constraints

- Rate-limit: <= 1 request/sec per host. Enforced in `_shared.ts`.
- No verbatim copying. Raw text stays under `research/raw/` (gitignored);
  the extractor uses Anthropic's API to SYNTHESIZE into Aura's schema.
  The source URL is cited in an HTML comment at the bottom of each draft.
- Live 12 Suite stock devices only in recipes (enforced by the extract
  prompt).
- Frontmatter id must be kebab-case (Zod-validated).

## Licensing notes

- **MusicCaps** is CC-BY-SA-4.0 (Google). We synthesize, not redistribute.
- **Ableton manual**, **Sweetwater InSync**, **Splice blog**, **Output
  blog** — copyrighted. Synthesis only. Cite the URL.
- **Reddit** — content is owned by the original posters. We synthesize
  ideas in our own words.
- **YouTube transcripts** — auto-captions are subject to YouTube's TOS.
  Only used to seed synthesis; never republished verbatim.

## Adding a new source

1. Drop `fetch-<source>.ts` next to the others. Use `_shared.ts` helpers
   (politeFetch, saveRaw, parseArgs, slugify).
2. Each raw file is `{ url, fetched_at, title, body, meta? }` validated
   by `RawRecordSchema`.
3. `extract.ts --source=<source>` will pick it up automatically.
