# Third-Party Licenses

Aura is distributed under the [MIT License](./LICENSE). It ships with, links
against, or bundles a number of third-party components. The notable upstream
dependencies and their licenses are listed below, along with any obligations
that flow through to Aura distributors.

If you are bundling or redistributing Aura, you are responsible for complying
with each of these licenses.

---

## Strudel — AGPL-3.0

Packages: `@strudel/core`, `@strudel/mini`, `@strudel/web`, and other
`@strudel/*` packages.

Aura consumes Strudel **as an unmodified npm dependency** through the public
`@strudel/*` API. Because Aura does not modify Strudel and only calls into it
across a well-defined API boundary, Aura's own source code remains licensed
under the MIT License.

> **IMPORTANT:** forking or modifying any `@strudel/*` package would force the
> modified package — and any code statically linked to it — under the
> AGPL-3.0. Anyone bundling Aura with a modified Strudel must comply with
> AGPL-3.0, including the network-use source-availability clause. If you plan
> to ship modified Strudel, **publish the modified source under AGPL-3.0 and
> review your entire bundle with counsel** before distributing.

Upstream: https://github.com/tidalcycles/strudel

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
