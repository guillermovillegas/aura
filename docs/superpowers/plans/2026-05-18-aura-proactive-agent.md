# Aura proactive agent + composing tools

**Goal:** close the gap between "Aura sets up scaffolding then hands off
to user" and "Aura actually composes". Replace passive language ("Want
me to…") with action where the path is clear, and expand the tool
surface so Aura is no longer forced to ask for help when LOM operations
exist.

**Driving conversation:** the tech-house-bassline thread where the agent
correctly identified the path but couldn't write MIDI notes, set clip
loops, or route a sidechain — so it punted to manual steps for the user.

## Three subsystems, dispatched in parallel

### Subsystem A — MIDI/clip/routing tool surface

**Files:** `src/ableton/tools.ts`, `src/lib/bridge.ts` (no change —
tools are pure OSC), `max-device/aura-extensions/aura-dispatch.js`,
`max-device/aura-extensions/live-api-helper.js`, plus tests.

**New tools (all dispatched via OSC → Max v8 → LiveAPI):**

- `listTracks()` — returns `[{index, name, type, hasMidi, isArmed},
  …]`. The agent calls this before assuming track indices.
- `createMidiClip(trackIndex, sceneIndex, lengthBeats)` — creates an
  empty MIDI clip at the slot.
- `writeMidiNotes(trackIndex, sceneIndex, notes)` — `notes` is
  `[{pitch, startBeat, durationBeats, velocity}]`. Calls
  `clip.set_notes(...)` on the clip.
- `setClipLoop(trackIndex, sceneIndex, loop, startBeat, lengthBeats)`
- `armTrack(trackIndex, armed)`
- `launchClip(trackIndex, sceneIndex)`
- `launchScene(sceneIndex)`
- `setSidechainSource(targetTrackIndex, deviceIndex,
  sourceTrackIndex)` — wires a Compressor (or supported sidechain
  device) to listen to another track's output.

**Live LOM mapping is straightforward** for everything except
`setSidechainSource`, which requires walking the compressor device's
`parameters` to enable sidechain + set the routing pointer. Add an
integration smoke test note in the implementation.

**OSC payload encoding for writeMidiNotes:** flat list of floats (4
floats per note) preceded by note_count. Max-side V8 unpacks into the
`set_notes` 1.0 spec.

### Subsystem B — Agent intelligence + composer-side generators

**Files:** `src/agent/chat.ts`, new `src/agent/patterns/` directory.

**Prompt rewrite:**

- "Prefer acting over asking" — explicit. When the user gives a clear
  intent and the tool surface supports the action, execute first and
  ask after, with the action plan in the response.
- Provide an inline `actionFirst` mini-policy: `tempo|key|tracks|clips|
  sidechain` are all act-first by default; only escalate to clarifying
  questions when the user's request is genuinely ambiguous.
- When `findSample` returns zero results, internally call `findSample`
  *again* with a broader query (e.g. drop the most-specific token)
  before falling back to asking the user.

**Composer-side pattern generators** (TypeScript helpers, not LLM
tools — the agent picks parameters and calls `writeMidiNotes` itself):

- `src/agent/patterns/drums.ts` — `fourOnFloor(bars)`,
  `houseHatPattern(bars)`, `breakbeat(bars)`, `trapHats(bars)`.
- `src/agent/patterns/bass.ts` — `offBeat8ths(rootMidi, bars)`,
  `walking(rootMidi, scale, bars)`, `subPulse(rootMidi, bars)`.
- All return `Note[]` ready to hand to `writeMidiNotes`.

**Surface `freesound_search` as a tool** so the agent reaches Freesound
when the local library is empty.

### Subsystem C — Frontend polish (done inline, not delegated)

**File:** `src/ui/AuraChat.tsx`.

- Replace the bare `MessagePrimitive.Parts` Text renderer with
  `@assistant-ui/react-markdown`'s `MarkdownTextPrimitive` so
  `**bold**`, lists, code blocks, headings render.
- Tighten the assistant bubble's background so it's visible on the
  current dark theme regardless of width.

## Parallel execution

Worktree A handles Subsystem A. Worktree B handles Subsystem B. Both
will need to edit `src/ableton/tools.ts` (new entries in TOOLS array)
and `src/agent/chat.ts` (new switch cases in the tool-dispatch loop)
— so the agents must keep their edits narrow and the merger (me) will
resolve at integration. Subsystem C lands inline before dispatch.

## Out of scope here

- Audio-clip equivalents of the MIDI clip tools (similar shape, but
  punting until needed).
- Tempo automation / ramp.
- Per-action undo via stored snapshots (current `tap_undo` is fine).
- Observability (separate plan; tracked as task #74).
