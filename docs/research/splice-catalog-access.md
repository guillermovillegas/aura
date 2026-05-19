# Splice catalog access — programmatic search

Research session: 2026-05-18. Time-boxed 45 min.

## TL;DR

**YES — Splice's full sample catalog is queryable, anonymously, via an
undocumented public GraphQL endpoint.** The endpoint Splice's own
splice.com web app uses for sample search accepts unauthenticated POST
requests and returns the same data the web UI renders, including BPM,
key, duration, tags, and even time-limited signed S3 URLs for audition
MP3s. No login, no cookie, no API key required for read-only search.

Recommended next step: a thin server-side fetch tool (`splice_search`)
that calls this endpoint and surfaces results to the agent. Listed as
the new "preferred over Freesound" rung in the sound-sourcing decision
tree. **Do NOT ship the audition MP3 download path — those URLs are
free-tier previews of a paid catalog and re-distributing them via Aura
risks ToS issues.** Just return name + metadata and link out to
`https://splice.com/sounds/sample/<uuid>` for users to click into the
official browser to download.

## Endpoints — what works without auth

| Endpoint                                     | Status | Notes                                |
|----------------------------------------------|--------|--------------------------------------|
| `GET  https://api.splice.com/`               | 200    | Returns `{"hello":"musicians..."}`. No useful routes under `/v*`. |
| `GET  https://api.splice.com/v{1,2}/...`     | 404    | No public REST search.               |
| `GET  https://splice.com/sounds/search?q=X`  | 301 -> /sounds/search/samples | SSR shell renders default results only; query is applied client-side after hydration. Scraping the HTML returns the same generic top-results regardless of `q`. |
| `POST https://surfaces-graphql.splice.com/graphql` | 200 | **This is the one.** No auth, no rate-limit hit observed at 10 req/s. |
| `GET  https://graphql.splice.com/...`        | DNS NXDOMAIN | Referenced in page but not live. |

Introspection on `surfaces-graphql.splice.com` is disabled (HTTP 400
`INTROSPECTION_DISABLED`), but Apollo's "Did you mean ...?" hints in
validation errors leak enough type names to hand-build a working query.

## Working query (anonymous)

```bash
curl -sS \
  -H "Content-Type: application/json" \
  -H "Origin: https://splice.com" \
  -A "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" \
  -X POST \
  -d '{"query":"{assetsSearch(filter:{asset_type_slug:sample, query:\"amapiano\"}){items{... on SampleAsset{uuid name bpm key duration tags{label}}} response_metadata{records}}}"}' \
  https://surfaces-graphql.splice.com/graphql
```

Returns HTTP 200 and JSON like:

```json
{
  "data": {
    "assetsSearch": {
      "items": [
        {
          "uuid": "91bb3fd4-49b4-4fe1-bc0e-7a12e8a773c2",
          "name": "AudeoBox_-_Amapiano/Loops/Melodic_Loops/AB_AP_Fantastic_115_Melodic_Loop_Benoni_Cm.wav",
          "bpm": 115,
          "key": "c",
          "duration": 16700,
          "tags": [{"label": "amapiano"}, {"label": "songstarters"}]
        }
      ],
      "response_metadata": {"records": 14630}
    }
  }
}
```

The shape is identical to what Splice's web app embeds as
`<script type="application/json">` on the search page (verified by
scraping the SSR HTML and comparing).

## Schema notes (assembled from error responses)

- `assetsSearch(filter: AssetFiltersInput, pagination: Pagination?): AssetsSearchResult`
- `AssetFiltersInput` requires `asset_type_slug: AssetTypeSlug!`. Known
  slug: `sample`. Other plausible slugs from error hints: `pack`,
  `preset`, `midi`.
- Optional `query: String` for free-text search.
- `items` returns `[AnyAsset]`. Use inline fragment `... on SampleAsset`
  to pull sample-specific fields. Concrete types observed in errors:
  `SampleAsset`, `MidiAsset`, `GeneratedSampleAsset`, `LessonAsset`,
  `CollectionAsset`. Common parent interfaces: `IAsset`, `ISample`.
- `SampleAsset` confirmed fields: `uuid name bpm key duration tags{label} files{url asset_file_type_slug}`.
- `response_metadata.records` returns the global match count (14k+ for
  "amapiano", 3.4M for unfiltered).

## Audition MP3 preview URLs

Each `SampleAsset` carries `files[].url` — a presigned S3 URL valid for
~6 hours that returns a ~1KB scrambled MP3 audition. Anonymous GET to
the signed URL works (HTTP 200 `audio/mp3`). HEAD returns 403 (S3 quirk);
GET is the supported method.

**Policy concern:** these previews exist to drive the paid product. Do
not surface them as a download path inside Aura. The user clicking
through to `https://splice.com/sounds/sample/<uuid>` and downloading
inside the official Splice browser/client respects the subscription
model.

## GitHub recon

- No actively maintained public Splice API client found in a quick
  search ("splice-api", "splice sounds api", "splice scraper"). Stale
  repos from 2018-2020 target the old `api.splice.com/v3` routes that
  no longer respond.
- Splice has shipped a Live 12 native browser and a desktop app in
  2024-2025; the new surface (this `surfaces-graphql` host) is what
  those clients hit. It is undocumented and presumably unstable, but
  it works today and Splice has no public auth or developer program.

## Auth flow (for completeness)

Not needed for read-only search. Splice's own clients send a bearer
token (cookie `splice-session-jwt` for the web app) for personalized
endpoints — likes, library, downloads, paywalled fields. We do NOT
need any of that for `assetsSearch`. If a future feature wants the
user's own Splice library or downloads, the design is straightforward:
add a Settings page input for a session cookie (paste from devtools)
or run the user through OAuth-style cookie capture; proxy authed
requests in Rust. **Do not implement now.**

## Realistic options

| Option | Cost | Risk | Value |
|--------|------|------|-------|
| (a) Anonymous `assetsSearch` for catalog browsing | Low | Endpoint is undocumented; could change. Mitigation: feature-flag, treat as best-effort, fail soft to current findSample/freesound flow. | High — user gets full Splice catalog metadata at agent-tool latency without leaving Aura. |
| (b) User-pasted session cookie for personalized fields | Medium | Cookie handling, expiry, ToS interpretation. | Marginal — most production work happens in Live's Splice pane anyway. |
| (c) No programmatic access | Free | None | We ship the URL-handoff currently in `chat.ts` and stop. |

## Recommendation

Implement option (a) as a Rust-side tool `splice_search(query, k)` that
posts the GraphQL query above and returns `{name, bpm, key, tags,
spliceUrl}` for the top K hits. Wire into the agent's
sound-sourcing decision tree as step 4.5 (after `findSample` broaden,
before `freesound_search`):

> If findSample returns nothing after broaden, call `splice_search` —
> it knows about the full Splice catalog (3M+ samples) even when the
> user has not yet downloaded anything matching. Return the
> `https://splice.com/sounds/sample/<uuid>` link so the user clicks
> through to grab it inside Live's Splice pane.

Keep ToS conservative: metadata + link-out only, no preview MP3
streaming, no auto-download. The watcher we just shipped will pick
up the file the moment the user drops it in Live, closing the loop.

If Splice tightens the endpoint (adds auth or rate-limits), the agent
gracefully falls back to the existing handoff URL. Cost of a broken
client-side dependency is small.
