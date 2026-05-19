# YouTube transcript fetch — current blocker

## Status: blocked at infra layer

`scripts/research/fetch-youtube-transcripts.ts` is a scaffold. The `fetcher` constant is hardcoded to `null` and no transcript library is installed (`grep youtube-transcript package.json` returns nothing). Running with `--live` falls back to dry-run.

## Unblock path

1. Add a dependency:
   - `npm i -D youtube-transcript` — simple, but historically the most-broken option whenever YouTube rotates its `INNERTUBE` keys / consent flow.
   - `npm i -D youtubei.js` — heavier (full Innertube client), more resilient, also supports channel search natively.
2. Implement the `TranscriptFetcher` interface in the script:
   - Use channel search to resolve a query to video IDs (youtubei.js: `client.search(term, { type: 'video' })` filtered by channel).
   - For each video, fetch captions: `Transcript.fetchTranscript(videoId)` (youtube-transcript) or `video.getTranscript()` (youtubei.js).
   - Respect the existing `politeFetch` + `rateLimit` pattern in `_shared.ts` (≥1 req/sec to youtube.com — youtubei.js does not honour this by default; wrap calls).
3. Cache shape already exists: `research/raw/youtube/<slug>.json` with `{ url, fetched_at, title, body, meta }`. No changes needed there.
4. Expect failures: many tutorial channels disable auto-captions (Mr. Bill, Au5 often). Build a graceful "no transcript available" skip rather than retrying.

## Verified during this audit

- `scripts/research/fetch-youtube-transcripts.ts` runs end-to-end in dry-run mode (output captured).
- The 4 channels currently in the script's `CURATED` array are a subset of the much larger inventory now in `youtube-production-channels.md`. When `fetcher` is wired up, expand `CURATED` from the watch-list synthesis section of that doc.

## Recommended next session

- 30 min: install `youtubei.js`, wire fetcher, fetch transcripts for the top 15 watch-list videos.
- 30 min: extract tips into corpus (`knowledge/techniques/`, `sound-design/`, etc.) following the copyright rules in `CLAUDE.md` — no >15-word quotes, synthesise.
- 15 min: dedupe against existing corpus before writing new files.
