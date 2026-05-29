# Third-Party Licenses

Aura is distributed under the [MIT License](./LICENSE). It ships with, links
against, or bundles a number of third-party components. The notable upstream
dependencies and their licenses are listed below, along with any obligations
that flow through to Aura distributors.

If you are bundling or redistributing Aura, you are responsible for complying
with each of these licenses.

---

## Producer Pal (Max for Live helper layer) — GPL-3.0-or-later

Vendored under `max-device/upstream/`. Aura's `Aura.amxd` Max for Live device
is derived from Producer Pal's LiveAPI helper layer, so **the `.amxd` device is
GPL-3.0-or-later**. The Aura companion application stays MIT because it
communicates with the device only over the OSC API boundary (a separate
process), not by linking the GPL code.

> **IMPORTANT:** if you modify or redistribute `Aura.amxd` (or the vendored
> `max-device/upstream/` sources), you must make the corresponding source
> available under GPL-3.0-or-later. The MIT-licensed companion in `src/` and
> `src-tauri/` is unaffected — the OSC process boundary keeps the two license
> domains separate. See `max-device/LICENSE` and `max-device/NOTICE.md`.

Upstream: https://github.com/asparagusbeard/producer-pal

> **Note:** the pre-pivot Aura was a Strudel-based DAW and depended on the
> AGPL-3.0 `@strudel/*` packages. Those dependencies were **removed** in the
> Ableton-companion pivot and are no longer part of the build — verify with
> `npm ls @strudel/core` (returns empty).

---

## Basic Pitch — MIT

When the Basic Pitch ONNX model is bundled with Aura for audio-to-MIDI
transcription, the upstream license (MIT, Spotify) applies to the bundled
model and tooling. Retain Spotify's copyright notice if you redistribute
the model file.

Upstream: https://github.com/spotify/basic-pitch

---

## LAION-CLAP — CC BY-NC 4.0 (Non-Commercial)

The LAION-CLAP audio embedding model is licensed under
**Creative Commons Attribution-NonCommercial 4.0** and may **not** be used in
commercial distributions of Aura.

> If you intend to distribute Aura **commercially**, you must either:
>
> 1. swap the audio encoder for one with a permissive/commercial license, or
> 2. obtain a separate commercial license for CLAP from the rights holders.
>
> Do **not** ship the CLAP weights inside a paid build of Aura.

Upstream: https://github.com/LAION-AI/CLAP

---

## Other notable dependencies

| Component       | License                  | Notes                                |
| --------------- | ------------------------ | ------------------------------------ |
| Tauri           | MIT OR Apache-2.0        | App framework                        |
| shadcn/ui       | MIT                      | Vendored React components            |
| Radix UI        | MIT                      | Primitive UI components              |
| rusqlite        | MIT                      | SQLite bindings for Rust             |
| sqlite-vec      | Apache-2.0               | Vector search SQLite extension       |
| symphonia       | MPL-2.0                  | Audio decoding (file-level copyleft) |
| ort             | MIT OR Apache-2.0        | ONNX Runtime bindings                |
| reqwest         | MIT OR Apache-2.0        | HTTP client                          |

`symphonia` is MPL-2.0: modifications to symphonia source files must be
published under MPL-2.0, but linking from MIT-licensed Aura source is fine.

For a full machine-readable dependency tree, run `cargo tree` inside
`src-tauri/` and `npm ls --all` at the project root.
