# Content Security Policy

Aura's WKWebView ships a strict CSP. The current policy is set in
[`src-tauri/tauri.conf.json`](../../src-tauri/tauri.conf.json) under
`app.security.csp`:

```
default-src 'self';
script-src  'self' 'unsafe-inline';
style-src   'self' 'unsafe-inline';
img-src     'self' data: blob: asset: https://asset.localhost;
media-src   'self' data: blob: asset: https://asset.localhost;
font-src    'self' data:;
connect-src 'self' ipc: http://ipc.localhost
```

## Rationale per directive

- **`default-src 'self'`** — deny by default; every other directive is
  an explicit allow.
- **`script-src 'self' 'unsafe-inline'`** — Vite HMR and assistant-ui's
  shadow-DOM hydration inject inline scripts. We accept `unsafe-inline`
  for v1 because the renderer never executes untrusted strings: there is
  no `eval`, no `innerHTML` with model output, no
  `dangerouslySetInnerHTML`. (Audited 2026-05-20 — finding G5.)
- **`style-src 'self' 'unsafe-inline'`** — Tailwind's JIT output and
  Radix UI primitives emit inline style attributes. Removing
  `unsafe-inline` here breaks the entire UI.
- **`img-src 'self' data: blob: asset: https://asset.localhost`** —
  `data:` for icon-encoded SVGs; `blob:` for waveform thumbnails;
  `asset:` + `https://asset.localhost` are Tauri's protocol for serving
  bundled resources.
- **`media-src ...`** — same reasoning for audio previews.
- **`font-src 'self' data:`** — `data:` covers inline-base64 fonts that
  Tailwind/Radix can emit.
- **`connect-src 'self' ipc: http://ipc.localhost`** — the renderer
  itself does **not** make HTTP calls. All network I/O (Anthropic,
  Splice, Freesound) happens in the Rust process via `reqwest`. The
  only renderer-side "connections" are the Tauri IPC bridge
  (`ipc:` / `http://ipc.localhost`).

## What this does NOT cover

- The Rust HTTP client (`reqwest` in `src-tauri/src/commands/*.rs`) is
  unaffected by this CSP. That's intentional — Rust networking is
  audited per-command (see `splice.rs`, `freesound.rs`, `llm.rs`).
- If a future feature needs the renderer to fetch an HTTPS URL
  directly, add the origin to `connect-src` explicitly. Do **not**
  switch to `*`.

## Devtools gating

Related to CSP: the Tauri `devtools` feature is now behind the
`dev-tools` Cargo feature in
[`src-tauri/Cargo.toml`](../../src-tauri/Cargo.toml). `npm run dev`
passes `--features dev-tools` through; `tauri build` does not, so
release binaries can't be remote-inspected.

## Open follow-ups

- Replace `'unsafe-inline'` in `style-src` with hashes once Tailwind
  v4 + Radix shadow-DOM support nonces cleanly (Tailwind 4 is on the
  upgrade backlog — see deep-audit I4).
- Once Vite HMR is dev-only and the prod bundle has no inline
  `<script>`s, tighten `script-src` to `'self'`.
