# Aura.amxd patcher notes (Sprint 2 to-do)

What needs to happen inside Max:

1. Open `upstream/max-for-live-device/Producer_Pal.amxd` in Max for
   Live. (Sibling `.maxpat` tabs — `tab-context`, `tab-main`,
   `tab-setup`, `server-status` — are the patcher panels we'll edit.)
2. Save as `aura.amxd` at `max-device/aura.amxd`.
3. Strip the existing Claude MCP UI block (Producer Pal exposes its own
   chat surface — we have our own in the companion).
4. Add a single `[js aura-osc-server.js]` object that listens on
   `127.0.0.1:8765` for OSC messages and dispatches to LOM operations.
5. The `[js]` script bridges OSC ↔ `LiveAPI` calls.

## Tool mapping (OSC address → LOM operation)

- `/aura/ping` — reply `/aura/pong`
- `/aura/setTempo (float bpm)` — `live_set.tempo = bpm`
- `/aura/setKey (str root, str mode)` — Live 12 `root_note` + `scale_name`
- `/aura/createMidiTrack (str name)` — `live_set.create_midi_track(-1)`
- `/aura/createAudioTrack (str name)` — `live_set.create_audio_track(-1)`
- `/aura/selectTrack (int index)` — `live_set.view.selected_track`
- `/aura/loadDevice (int trackIdx, str name)` — look up device URI by
  name, then `track.load_device(uri)`
- `/aura/setDeviceParam (int trackIdx, str deviceName, str paramName, float value)`
- `/aura/setMixer (int trackIdx, ...string-value pairs)`
- `/aura/dropSample (str path, int trackIdx, int slotIdx)`

Each OSC handler should reply to `/aura/reply/<requestId>` with either
`ok` or an error string so the companion can surface failures inline in
the chat.

## Reference points inside upstream/

When implementing the OSC bridge, useful Producer Pal modules to study
(not vendor — read, then re-implement minimally for Aura):

- `upstream/src/` — the MCP server + LOM wrappers Producer Pal built.
  We want the LOM-call patterns; we throw away the MCP transport.
- `upstream/max-for-live-device/` — the compiled `.amxd` and its raw
  patcher source.
- `upstream/claude-desktop-extension/` — confirms what we're stripping
  (the Claude Desktop integration block).
- `upstream/docs/` — Producer Pal's own architecture notes; useful
  while we figure out how their `[js]` ↔ `LiveAPI` plumbing is laid
  out so we can mirror the working pattern.
