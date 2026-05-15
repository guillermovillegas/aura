# max-device/ — Aura.amxd source

Vendored from [Producer Pal](https://github.com/adamjmurray/producer-pal)
by Adam Murray (https://producer-pal.org), at commit
`ea43595e7b76a05ae1585a7688294efa0a153c79` (pinned in `.upstream-commit`).

## License

Producer Pal is licensed under **GNU General Public License v3.0 or later**
(SPDX `GPL-3.0-or-later`). The unmodified upstream LICENSE has been copied
to `max-device/LICENSE` so the attribution and the GPL-3 license text
travel together.

Because GPL-3 is copyleft, the Aura.amxd device — and any derivative
patcher source we put under `max-device/` — is itself GPL-3. The
Aura **companion** (Tauri/Rust + React/TS at the repo root) remains
MIT-licensed: it talks to the device only over OSC (a network/API
boundary), which is not considered linking under GPL-3, so there is no
copyleft contamination of the companion code.

If we ever bundle the compiled `Aura.amxd` artifact with the companion
installer, we must:

1. Ship the GPL-3 LICENSE alongside it.
2. Make the source for `max-device/` available to recipients on request
   (the public repo satisfies this).
3. Document the dual-license posture in `THIRD_PARTY_LICENSES.md` at the
   repo root.

## Layout

- `max-device/upstream/` — unmodified Producer Pal source at the pinned
  commit. Do not edit in place; treat as read-only mirror.
- `max-device/aura-extensions/` — Aura-specific additions (to be created
  in Sprint 2). Lives outside `upstream/` so re-vendoring is a clean
  `rsync` overwrite.
- `max-device/.upstream-commit` — the pinned upstream SHA used during
  vendoring. Update this whenever you re-vendor.
- `max-device/LICENSE` — verbatim copy of Producer Pal's `LICENSE`
  (Adam Murray's attribution preamble + full GPL-3 text).
- `max-device/aura-patcher-notes.md` — Sprint 2 to-do list for the
  patcher work.

## Sprint 2 plan

1. Strip Producer Pal's chat / Claude integration (we have our own agent
   in the companion).
2. Replace its MCP server with our `/aura/*` OSC server.
3. Expose the 10 LOM tools listed in
   `docs/superpowers/specs/2026-05-15-aura-ableton-companion-design.md`
   §7.
4. Compile to `Aura.amxd` and ship via Tauri `bundle.resources`.

Sprint 2 entry point will be `aura-extensions/aura-osc-server.js`.
