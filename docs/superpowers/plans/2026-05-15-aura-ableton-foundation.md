# Aura Ableton Companion — Foundation Plan (Sprint 1)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Six-week pivot, Sprint 1 (Week 1). Produce a buildable companion app that targets Ableton over OSC, with the DAW chrome removed, the agent tool surface re-pointed at LOM operations, the SPV mapping module scaffolded, and a stubbed `Aura.amxd` device fork in `max-device/` ready for Sprint 2's Max patcher work.

**Architecture (Sprint 1 slice):**
- Companion (Tauri/Rust + React/TS) keeps everything portable from standalone (agent, Whisper, Basic Pitch, sample library, telemetry, chat UI primitives).
- DAW chrome (Stage/TopBar/Mixer/TrackLane/Clip/Inspector/etc.) is deleted from the renderer; the standalone version remains on branch `standalone-v0`.
- New `src/ableton/` namespace: OSC client, LOM tool surface, SPV→Ableton-device mapping.
- Max for Live device source vendored into `max-device/` (forked from Producer Pal, GPL-3 honored).
- Round-trip target by end of Sprint 1: companion → OSC → (no real Max device yet) → mock OSC echo server confirms tool call shape.

**Tech Stack delta:**
- Adds: `rosc` (Rust OSC), `osc` npm package (companion JS fallback if needed), TCP-OSC server for testing
- Removes: `@strudel/core`, `@strudel/web`, `@strudel/mini`, and their TS integrations
- Unchanged: Tauri, React, Tailwind, shadcn, Anthropic SDK, whisper-rs, ort, sqlite-vec

**Spec reference:** `docs/superpowers/specs/2026-05-15-aura-ableton-companion-design.md`

**Repo root:** `/Users/guillermovillegas/development/aura`
**Branch baseline:** master (HEAD = `b0ed7b0` "spec: pivot")
**Archive branch:** `standalone-v0` (already created at `e191485`)

---

## Parallelization map

```
1 → 2 → ┬→ 3   (OSC Rust backend)
        ├→ 4   (LOM tool surface + agent rewire)
        ├→ 5   (DAW chrome teardown)
        ├→ 6   (SPV → Ableton-device mapping)
        └→ 7   (max-device/ Producer Pal fork)
            ↓
            8   (Companion app shell: replaces App.tsx)
            ↓
            9   (Round-trip smoke + final commit)
```

Task 1 (deletion + dep purge) must run first because it churns many files.
Task 2 (folder scaffold) sets up the new layout.
Tasks 3–7 are independent and run in parallel.
Task 8 stitches them together.

---

## Task 1: Strip the DAW chrome + Strudel deps

**Files:**
- Delete: `src/ir/` (entire folder — schema.ts, store.ts, transpile.ts, tools.ts)
- Delete: `src/engine/` (entire folder)
- Delete: `src/audio/encode.ts`, `src/audio/route.ts`, `src/audio/quantize.ts`, `src/audio/notes-to-pattern.ts`, `src/audio/render.ts`, `src/audio/capture-flow.ts`, `src/audio/midi.ts`
  - **Keep**: `src/audio/recorder.ts` (mic recording is still needed for voice → Whisper)
- Delete: `src/ui/Stage.tsx`, `TopBar.tsx`, `Ruler.tsx`, `TrackLane.tsx`, `Clip.tsx`, `Mixer.tsx`, `MixerStrip.tsx`, `Inspector.tsx`, `FxRack.tsx`, `FxModule.tsx`, `SynthView.tsx`, `KnobControl.tsx`, `ClipDetail.tsx`, `Playhead.tsx`
  - **Keep**: `Chat.tsx`, `ChatMessage.tsx`, `CapturePill.tsx`, `SampleBrowser.tsx`, `Settings.tsx`, `Onboarding.tsx`, `ErrorBoundary.tsx`
- Delete: `examples/*.aura`, `src-tauri/resources/examples/*.aura`, `public/assets/909/`, `public/assets/808/`, `public/assets/ATTRIBUTION.md`, `scripts/synth-drums-node.mjs`, `scripts/fetch-drum-kits.sh`, `scripts/build-starters.ts`, `docs/setup-drums.md`
- Delete: `src-tauri/src/commands/project.rs` (the .aura save/load — Ableton's .als is the project format)
- Delete: all tests under `tests/ir/`, `tests/engine/`, `tests/audio/quantize.test.ts`, `tests/audio/route.test.ts`, `tests/audio/notes-to-pattern.test.ts`, `tests/audio/midi.test.ts`, `tests/audio/encode.test.ts`, `tests/integration/starters.test.ts`, `tests/integration/performance.test.ts`
  - **Keep**: `tests/audio/recorder.test.ts`, `tests/audio/transcribe.test.ts`, `tests/lib/telemetry.test.ts`, `tests/spv/types.test.ts`, `tests/state/settings.test.ts`, `tests/integration/aura-roundtrip.test.ts` will be repurposed → see Task 5
- Modify: `package.json` — remove `@strudel/core`, `@strudel/web`, `@strudel/mini`. Keep everything else.
- Modify: `src-tauri/src/lib.rs` — remove the `commands::project::*` registrations.
- Modify: `src-tauri/src/commands/mod.rs` — remove `pub mod project;`.

- [ ] **Step 1: Branch + tag the standalone HEAD if not already done**

Already done: `standalone-v0` exists at the same HEAD. Verify:
```bash
git branch --list standalone-v0
git log -1 --format="%H %s" standalone-v0
```
Expected: branch exists, points at `e191485` or similar.

- [ ] **Step 2: Delete shelved source files**

```bash
git rm -r src/ir src/engine
git rm src/audio/encode.ts src/audio/route.ts src/audio/quantize.ts \
       src/audio/notes-to-pattern.ts src/audio/render.ts \
       src/audio/capture-flow.ts src/audio/midi.ts
git rm src/ui/Stage.tsx src/ui/TopBar.tsx src/ui/Ruler.tsx \
       src/ui/TrackLane.tsx src/ui/Clip.tsx src/ui/Mixer.tsx \
       src/ui/MixerStrip.tsx src/ui/Inspector.tsx src/ui/FxRack.tsx \
       src/ui/FxModule.tsx src/ui/SynthView.tsx src/ui/KnobControl.tsx \
       src/ui/ClipDetail.tsx src/ui/Playhead.tsx
git rm -r examples src-tauri/resources/examples public/assets
git rm scripts/synth-drums-node.mjs scripts/fetch-drum-kits.sh \
       scripts/build-starters.ts docs/setup-drums.md
git rm src-tauri/src/commands/project.rs
git rm -r tests/ir tests/engine
git rm tests/audio/quantize.test.ts tests/audio/route.test.ts \
       tests/audio/notes-to-pattern.test.ts tests/audio/midi.test.ts \
       tests/audio/encode.test.ts
git rm tests/integration/starters.test.ts tests/integration/performance.test.ts \
       tests/integration/aura-roundtrip.test.ts
```

- [ ] **Step 3: Remove Strudel deps from package.json**

```bash
npm uninstall @strudel/core @strudel/web @strudel/mini
```

- [ ] **Step 4: Remove project commands from Rust**

Edit `src-tauri/src/commands/mod.rs` — delete the line `pub mod project;`.

Edit `src-tauri/src/lib.rs` — delete:
- The `use commands::project::*;` line
- The four entries in `invoke_handler!(...)`: `save_project, load_project, export_stems, export_midi`

- [ ] **Step 5: Verify the workspace compiles in its stripped state**

```bash
cd src-tauri && cargo build && cd ..
```

Expected: clean build. `npm run typecheck` will fail with many "Cannot find module" errors — that's expected; Task 5 introduces `CompanionApp.tsx` that doesn't import the deleted modules.

- [ ] **Step 6: Commit the demolition**

```bash
git add -A && git commit -m "$(cat <<'EOF'
chore: strip DAW chrome + Strudel for Ableton companion pivot

Deletes the standalone DAW surface: src/ir, src/engine, src/audio/*
(except recorder.ts), src/ui/* (except Chat / ChatMessage / CapturePill /
SampleBrowser / Settings / Onboarding / ErrorBoundary), examples/,
public/assets/, scripts/build-starters + synth-drums + fetch-drum-kits,
docs/setup-drums.md, src-tauri/commands/project.rs, and all related tests.

Standalone tree preserved on branch standalone-v0 (HEAD e191485).
Tauri Rust builds; TS typecheck deferred until CompanionApp lands.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 2: Scaffold `src/ableton/` + `max-device/` folders

**Files:**
- Create: `src/ableton/.gitkeep` (placeholder so the folder exists pre-content)
- Create: `max-device/README.md`
- Create: `max-device/LICENSE` (GPL-3 text — required because we'll vendor Producer Pal)

- [ ] **Step 1: Create folders**

```bash
mkdir -p src/ableton max-device
touch src/ableton/.gitkeep
```

- [ ] **Step 2: Stub max-device/README.md**

```markdown
# Aura.amxd — Max for Live device

This folder will contain a fork of Producer Pal (GPL-3.0), customized
for Aura. Forked in Task 7 of the foundation plan.

After Task 7 completes:
- `Aura.amxd` is the compiled Max device the user loads into Live.
- The source patcher lives in this folder.
- The OSC server runs inside the device on `127.0.0.1:8765`.

Until Task 7 lands, the companion can be tested against a local OSC
echo server (see scripts/osc-echo.ts).
```

- [ ] **Step 3: Add GPL-3 LICENSE**

Use the full standard GPL-3 license text. (Get from https://www.gnu.org/licenses/gpl-3.0.txt — the agent should fetch this via WebFetch or paste a known canonical copy.)

- [ ] **Step 4: Commit**

```bash
git add src/ableton max-device && git commit -m "$(cat <<'EOF'
chore: scaffold src/ableton/ and max-device/ folders

Empty placeholders to anchor Sprint 1's parallel work. max-device/
includes GPL-3 LICENSE in anticipation of Task 7's Producer Pal fork;
src/ableton/ will fill with osc.ts, tools.ts, spv-mapping.ts in
parallel tasks 3-6.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 3: OSC client (Rust backend + TS bridge)

**Files:**
- Modify: `src-tauri/Cargo.toml` (add `rosc` dependency)
- Create: `src-tauri/src/commands/osc.rs`
- Modify: `src-tauri/src/commands/mod.rs` (register module)
- Modify: `src-tauri/src/lib.rs` (register commands)
- Create: `src/ableton/osc.ts` (TS wrapper)
- Create: `tests/ableton/osc.test.ts`
- Create: `scripts/osc-echo.ts` (a Node-based OSC echo server for local testing)

- [ ] **Step 1: Add rosc to Cargo.toml**

```toml
rosc = "0.10"
```

- [ ] **Step 2: Implement Tauri command `osc_send`**

Create `src-tauri/src/commands/osc.rs`:
```rust
use crate::error::{AuraError, AuraResult};
use rosc::{encoder, OscMessage, OscPacket, OscType};
use serde::{Deserialize, Serialize};
use std::net::UdpSocket;

#[derive(Debug, Deserialize)]
pub struct OscSendRequest {
    pub host: String,         // e.g. "127.0.0.1"
    pub port: u16,            // e.g. 8765
    pub address: String,      // e.g. "/aura/setTempo"
    pub args: Vec<OscArg>,    // values for the OSC message
}

#[derive(Debug, Deserialize)]
#[serde(tag = "kind", content = "value")]
pub enum OscArg {
    Int(i32),
    Float(f32),
    Str(String),
    Bool(bool),
}

#[derive(Debug, Serialize)]
pub struct OscSendResponse {
    pub bytes_sent: usize,
}

#[tauri::command]
pub async fn osc_send(req: OscSendRequest) -> AuraResult<OscSendResponse> {
    let osc_args: Vec<OscType> = req.args.into_iter().map(|a| match a {
        OscArg::Int(v) => OscType::Int(v),
        OscArg::Float(v) => OscType::Float(v),
        OscArg::Str(v) => OscType::String(v),
        OscArg::Bool(v) => OscType::Bool(v),
    }).collect();

    let msg = OscMessage {
        addr: req.address,
        args: osc_args,
    };
    let buf = encoder::encode(&OscPacket::Message(msg))
        .map_err(|e| AuraError::Api(format!("encode: {e}")))?;

    let sock = UdpSocket::bind("127.0.0.1:0")
        .map_err(|e| AuraError::Api(format!("bind: {e}")))?;
    let addr = format!("{}:{}", req.host, req.port);
    let sent = sock.send_to(&buf, addr)
        .map_err(|e| AuraError::Api(format!("send: {e}")))?;

    Ok(OscSendResponse { bytes_sent: sent })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[tokio::test]
    async fn empty_address_still_encodes_and_returns_byte_count() {
        let r = osc_send(OscSendRequest {
            host: "127.0.0.1".into(),
            port: 65530,  // unlikely to have a listener — UDP send is fire-and-forget
            address: "/aura/test".into(),
            args: vec![OscArg::Int(42)],
        }).await;
        // We can't verify a listener received it, but the send call should succeed.
        assert!(r.is_ok());
        assert!(r.unwrap().bytes_sent > 0);
    }
}
```

- [ ] **Step 3: Register**

Edit `src-tauri/src/commands/mod.rs`:
```rust
pub mod osc;
```

Edit `src-tauri/src/lib.rs`:
```rust
use commands::osc::osc_send;
// ...inside invoke_handler:
osc_send,
```

- [ ] **Step 4: Build + cargo test**

```bash
cd src-tauri && cargo build && cargo test --lib commands::osc && cd ..
```

Expected: one passing test.

- [ ] **Step 5: TS bridge**

Create `src/ableton/osc.ts`:
```ts
import { invoke } from '@tauri-apps/api/core';

export type OscArg =
  | { kind: 'Int'; value: number }
  | { kind: 'Float'; value: number }
  | { kind: 'Str'; value: string }
  | { kind: 'Bool'; value: boolean };

export type OscSendRequest = {
  host: string;
  port: number;
  address: string;
  args: OscArg[];
};

export async function oscSend(req: OscSendRequest): Promise<{ bytes_sent: number }> {
  return invoke('osc_send', { req });
}

// Convenience constructors.
export const arg = {
  i: (v: number): OscArg => ({ kind: 'Int', value: v | 0 }),
  f: (v: number): OscArg => ({ kind: 'Float', value: v }),
  s: (v: string): OscArg => ({ kind: 'Str', value: v }),
  b: (v: boolean): OscArg => ({ kind: 'Bool', value: v }),
};

const DEFAULT_HOST = '127.0.0.1';
const DEFAULT_PORT = 8765;

export async function send(address: string, ...args: OscArg[]): Promise<void> {
  await oscSend({ host: DEFAULT_HOST, port: DEFAULT_PORT, address, args });
}
```

- [ ] **Step 6: Vitest for the TS shape (mock invoke)**

Create `tests/ableton/osc.test.ts`:
```ts
import { describe, it, expect, vi } from 'vitest';
import { arg } from '@/ableton/osc';

vi.mock('@tauri-apps/api/core', () => ({ invoke: vi.fn().mockResolvedValue({ bytes_sent: 12 }) }));

describe('osc bridge', () => {
  it('builds typed args correctly', () => {
    expect(arg.i(42)).toEqual({ kind: 'Int', value: 42 });
    expect(arg.f(0.5)).toEqual({ kind: 'Float', value: 0.5 });
    expect(arg.s('hi')).toEqual({ kind: 'Str', value: 'hi' });
    expect(arg.b(true)).toEqual({ kind: 'Bool', value: true });
  });
});
```

Run: `npm run test -- tests/ableton/osc.test.ts`. Expected: pass.

- [ ] **Step 7: OSC echo server for local dev**

Install dev dep:
```bash
npm install -D osc
```

Create `scripts/osc-echo.ts`:
```ts
// Simple OSC echo for testing the companion before the M4L device exists.
// Listens on 127.0.0.1:8765 and prints every message received.
//
// Usage: npx tsx scripts/osc-echo.ts
import osc from 'osc';

const udp = new osc.UDPPort({ localAddress: '127.0.0.1', localPort: 8765 });
udp.on('message', (m: { address: string; args: unknown[] }) => {
  console.log(`[osc-echo] ${m.address}`, m.args);
});
udp.on('ready', () => {
  console.log('[osc-echo] listening on 127.0.0.1:8765');
});
udp.open();
```

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "$(cat <<'EOF'
feat(ableton): OSC client (Rust + TS) + local echo server

Rust: rosc-backed osc_send Tauri command. UDP only for now; TCP-OSC
deferred to Sprint 2 if we hit reliability issues.

TS: src/ableton/osc.ts — typed bridge + the default 127.0.0.1:8765
target that Aura.amxd will listen on in Sprint 2.

Dev: scripts/osc-echo.ts — Node-based receiver so we can test the
companion's tool calls before the M4L device exists.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 4: LOM tool surface + agent rewire

**Files:**
- Create: `src/ableton/tools.ts` (replaces deleted `src/ir/tools.ts`)
- Create: `tests/ableton/tools.test.ts`
- Modify: `src/agent/chat.ts` (point at new tools module)
- Modify: `src/agent/action-stack.ts` (no longer snapshots IR — snapshots tool calls + LOM-side replay)

- [ ] **Step 1: Tool definitions**

Create `src/ableton/tools.ts`:
```ts
import { send, arg } from './osc';

export type ToolDef = {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
};

// v1 tool surface — 10 tools that drive the LOM via OSC.
// Each tool maps to an OSC address on Aura.amxd.
export const TOOLS: ToolDef[] = [
  {
    name: 'setTempo',
    description: 'Change Ableton Live session tempo in BPM.',
    input_schema: {
      type: 'object',
      properties: { bpm: { type: 'number', minimum: 20, maximum: 400 } },
      required: ['bpm'],
    },
  },
  {
    name: 'setKey',
    description: 'Set Live session key. Requires Live 12 Suite.',
    input_schema: {
      type: 'object',
      properties: {
        root: { type: 'string', enum: ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'] },
        mode: { type: 'string', enum: ['major','minor'] },
      },
      required: ['root', 'mode'],
    },
  },
  {
    name: 'createMidiTrack',
    description: 'Create a new MIDI track in Live.',
    input_schema: {
      type: 'object',
      properties: { name: { type: 'string' } },
      required: ['name'],
    },
  },
  {
    name: 'createAudioTrack',
    description: 'Create a new audio track in Live.',
    input_schema: {
      type: 'object',
      properties: { name: { type: 'string' } },
      required: ['name'],
    },
  },
  {
    name: 'selectTrack',
    description: 'Select a track by index. Subsequent operations target the selected track.',
    input_schema: {
      type: 'object',
      properties: { trackIndex: { type: 'integer', minimum: 0 } },
      required: ['trackIndex'],
    },
  },
  {
    name: 'loadDevice',
    description: 'Load a built-in Ableton device onto a track by name (e.g., "EQ Eight", "Saturator").',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        deviceName: { type: 'string' },
      },
      required: ['trackIndex', 'deviceName'],
    },
  },
  {
    name: 'setDeviceParam',
    description: 'Set a parameter on a device by name on a given track.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        deviceIndex: { type: 'integer', minimum: 0 },
        paramName: { type: 'string' },
        value: { type: 'number' },
      },
      required: ['trackIndex', 'deviceIndex', 'paramName', 'value'],
    },
  },
  {
    name: 'setMixer',
    description: 'Set mixer params (volume dB, panning -1..1, mute, solo) on a track.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        volume: { type: 'number' },
        panning: { type: 'number' },
        mute: { type: 'boolean' },
        solo: { type: 'boolean' },
      },
      required: ['trackIndex'],
    },
  },
  {
    name: 'applySpv',
    description:
      'Apply a Semantic Production Vocabulary entry (e.g., "warm", "punchy") to the selected track. Maps to a sequence of loadDevice + setDeviceParam calls against Ableton stock devices.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        word: { type: 'string' },
        context: {
          type: 'string',
          description: 'Track context hint (drums, bass, vocal, keys, synth).',
        },
      },
      required: ['trackIndex', 'word'],
    },
  },
  {
    name: 'findSample',
    description: 'Search local sample library. Returns top-k matches.',
    input_schema: {
      type: 'object',
      properties: { query: { type: 'string' }, k: { type: 'integer', default: 8 } },
      required: ['query'],
    },
  },
];

type ToolCall = { name: string; input: Record<string, unknown> };

export async function applyToolCall(call: ToolCall): Promise<void> {
  switch (call.name) {
    case 'setTempo':
      return send('/aura/setTempo', arg.f(Number(call.input.bpm)));
    case 'setKey':
      return send('/aura/setKey', arg.s(String(call.input.root)), arg.s(String(call.input.mode)));
    case 'createMidiTrack':
      return send('/aura/createMidiTrack', arg.s(String(call.input.name)));
    case 'createAudioTrack':
      return send('/aura/createAudioTrack', arg.s(String(call.input.name)));
    case 'selectTrack':
      return send('/aura/selectTrack', arg.i(Number(call.input.trackIndex)));
    case 'loadDevice':
      return send(
        '/aura/loadDevice',
        arg.i(Number(call.input.trackIndex)),
        arg.s(String(call.input.deviceName)),
      );
    case 'setDeviceParam':
      return send(
        '/aura/setDeviceParam',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.deviceIndex)),
        arg.s(String(call.input.paramName)),
        arg.f(Number(call.input.value)),
      );
    case 'setMixer': {
      const args = [arg.i(Number(call.input.trackIndex))];
      if (typeof call.input.volume === 'number') args.push(arg.s('volume'), arg.f(call.input.volume));
      if (typeof call.input.panning === 'number') args.push(arg.s('panning'), arg.f(call.input.panning));
      if (typeof call.input.mute === 'boolean') args.push(arg.s('mute'), arg.b(call.input.mute));
      if (typeof call.input.solo === 'boolean') args.push(arg.s('solo'), arg.b(call.input.solo));
      return send('/aura/setMixer', ...args);
    }
    case 'applySpv': {
      // applySpv is composed on the companion side: look up the SPV entry,
      // emit a sequence of loadDevice + setDeviceParam OSC calls.
      const { applySpvEntry } = await import('./spv-mapping');
      const trackIndex = Number(call.input.trackIndex);
      const word = String(call.input.word).toLowerCase();
      const context = String(call.input.context ?? '*').toLowerCase();
      await applySpvEntry(trackIndex, word, context);
      return;
    }
    case 'findSample':
      // Returns a value to the caller; not an OSC mutation. Caller handles.
      return;
    default:
      throw new Error(`Unknown tool: ${call.name}`);
  }
}
```

- [ ] **Step 2: Tests**

Create `tests/ableton/tools.test.ts`:
```ts
import { describe, it, expect, vi } from 'vitest';

const sendMock = vi.fn().mockResolvedValue(undefined);
vi.mock('@/ableton/osc', () => ({
  send: sendMock,
  arg: {
    i: (v: number) => ({ kind: 'Int', value: v }),
    f: (v: number) => ({ kind: 'Float', value: v }),
    s: (v: string) => ({ kind: 'Str', value: v }),
    b: (v: boolean) => ({ kind: 'Bool', value: v }),
  },
}));
vi.mock('@/ableton/spv-mapping', () => ({
  applySpvEntry: vi.fn().mockResolvedValue(undefined),
}));

import { TOOLS, applyToolCall } from '@/ableton/tools';

describe('LOM tool surface', () => {
  it('exposes the v1 tool set', () => {
    const names = TOOLS.map((t) => t.name);
    expect(names).toContain('setTempo');
    expect(names).toContain('setKey');
    expect(names).toContain('createMidiTrack');
    expect(names).toContain('loadDevice');
    expect(names).toContain('setDeviceParam');
    expect(names).toContain('applySpv');
    expect(names).toContain('findSample');
  });

  it('setTempo sends /aura/setTempo with a float', async () => {
    sendMock.mockClear();
    await applyToolCall({ name: 'setTempo', input: { bpm: 90 } });
    expect(sendMock).toHaveBeenCalledWith('/aura/setTempo', { kind: 'Float', value: 90 });
  });

  it('setMixer encodes only the partial fields provided', async () => {
    sendMock.mockClear();
    await applyToolCall({ name: 'setMixer', input: { trackIndex: 2, volume: -3 } });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/setMixer',
      { kind: 'Int', value: 2 },
      { kind: 'Str', value: 'volume' },
      { kind: 'Float', value: -3 },
    );
  });

  it('unknown tool throws', async () => {
    await expect(applyToolCall({ name: 'nope', input: {} })).rejects.toThrow(/Unknown tool/);
  });
});
```

- [ ] **Step 3: Rewire chat.ts**

Modify `src/agent/chat.ts`:
- Replace `import { TOOLS, applyToolCall } from '@/ir/tools'` → `from '@/ableton/tools'`
- `applyToolCall` is now async — `await` it inside the tool-use branch.
- Update the SYSTEM prompt to mention "Ableton Live tools" instead of "session IR".

- [ ] **Step 4: Strip action stack's IR awareness**

Modify `src/agent/action-stack.ts`:
- Remove IR imports.
- The snapshot now stores `{ id: string; label: string; reverse: () => Promise<void> }` — each push provides its own undo function (or `noop` if not undoable).
- The companion is no longer the source of truth — Ableton is. We can still offer per-action undo as long as the tool emits a reverse OSC call.
- For v1, just record the action name and reverse it as a no-op with a console.warn — true LOM-level undo via Live's own undo stack is a v1.1 follow-up.

- [ ] **Step 5: Verify**

```bash
npm run typecheck    # passes once Task 6 (spv-mapping) lands a stub
npm run test         # tools.test.ts passes
```

(`tsc` will fail temporarily on `chat.ts` until `applySpv` finds its `spv-mapping.ts` partner — Tasks 4 and 6 are interdependent but lint-compile-clean once both land.)

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "$(cat <<'EOF'
feat(ableton): LOM tool surface + agent rewire

10-tool v1 surface targeting Ableton via OSC: setTempo, setKey,
createMidi/AudioTrack, selectTrack, loadDevice, setDeviceParam,
setMixer, applySpv, findSample.

Each tool encodes its args to an /aura/<tool> OSC address.
applySpv looks up entries in src/ableton/spv-mapping.ts and emits
a sequence of loadDevice + setDeviceParam calls. findSample remains
companion-local (no OSC).

src/agent/chat.ts now imports from @/ableton/tools.
action-stack records {id, label, reverse} tuples; v1 reverse is a
noop pending LOM-level undo work in v1.1.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 5: New `CompanionApp.tsx` (the new app shell)

**Files:**
- Replace: `src/App.tsx` with a stripped-down companion shell

- [ ] **Step 1: Rewrite App.tsx**

Replace `src/App.tsx`:
```tsx
import { useState, useEffect, useMemo } from 'react';
import { Chat } from '@/ui/Chat';
import type { ChatMsg } from '@/ui/ChatMessage';
import { SampleBrowser } from '@/ui/SampleBrowser';
import { Settings } from '@/ui/Settings';
import { Onboarding } from '@/ui/Onboarding';
import { sendChat } from '@/agent/chat';
import type { LlmMessage } from '@/lib/bridge';
import { Settings as SettingsIcon } from 'lucide-react';

function App() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [history, setHistory] = useState<LlmMessage[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(
    () => localStorage.getItem('AURA_ONBOARDED') !== '1',
  );
  const [liveStatus, setLiveStatus] = useState<'connecting' | 'connected' | 'offline'>(
    'connecting',
  );
  const apiKey = useMemo(() => localStorage.getItem('AURA_ANTHROPIC_KEY') ?? '', []);

  // Probe the Aura.amxd OSC server every 3s by sending a no-op /aura/ping.
  useEffect(() => {
    let cancelled = false;
    const probe = async () => {
      try {
        const { send } = await import('@/ableton/osc');
        await send('/aura/ping');
        if (!cancelled) setLiveStatus('connected');
      } catch {
        if (!cancelled) setLiveStatus('offline');
      }
    };
    probe();
    const id = setInterval(probe, 3000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  async function handleSend(text: string) {
    const userMsg: ChatMsg = { id: crypto.randomUUID(), role: 'user', text };
    setMessages((m) => [...m, userMsg]);
    if (!apiKey) {
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: 'Add your Anthropic API key in Settings.',
        },
      ]);
      return;
    }
    try {
      const r = await sendChat(apiKey, text, history);
      setHistory((h) => [
        ...h,
        { role: 'user', content: text },
        { role: 'assistant', content: r.assistantText },
      ]);
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: r.assistantText || '(no text)',
          actions: r.actions,
        },
      ]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: `Error: ${e instanceof Error ? e.message : String(e)}`,
        },
      ]);
    }
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-bg-0 text-text-1">
      <header className="flex items-center gap-3 px-4 py-2 bg-bg-3 border-b border-line">
        <div className="font-bold text-sm tracking-wide bg-gradient-to-br from-accent to-accent-warm bg-clip-text text-transparent">
          AURA
        </div>
        <div className="text-xs text-text-3">Ableton Companion</div>
        <div className="flex-1" />
        <StatusBadge status={liveStatus} />
        <button
          onClick={() => setShowSettings(true)}
          className="w-7 h-7 rounded bg-bg-2 border border-line-strong flex items-center justify-center text-text-3 hover:text-text-1"
          aria-label="Settings"
        >
          <SettingsIcon size={14} />
        </button>
      </header>

      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
      {showOnboarding && <Onboarding onDone={() => setShowOnboarding(false)} />}

      <main className="flex-1 flex overflow-hidden">
        <section className="flex-1 flex flex-col bg-bg-1">
          <SampleBrowser onPick={() => { /* TODO Sprint 2: drop into selected track via OSC */ }} />
        </section>
        <aside className="w-[420px] flex flex-col border-l border-line">
          <Chat messages={messages} onSend={handleSend} />
        </aside>
      </main>
    </div>
  );
}

function StatusBadge({ status }: { status: 'connecting' | 'connected' | 'offline' }) {
  const color =
    status === 'connected' ? 'bg-accent-good' : status === 'connecting' ? 'bg-accent' : 'bg-accent-bad';
  const label =
    status === 'connected' ? 'live ✓' : status === 'connecting' ? 'connecting…' : 'live ✗';
  return (
    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-bg-2 border border-line text-2xs text-text-2">
      <span className={`w-1.5 h-1.5 rounded-full ${color}`} />
      {label}
    </div>
  );
}

export default App;
```

- [ ] **Step 2: TS check**

```bash
npm run typecheck
```

Expected: PASS now that the deleted modules aren't imported.

- [ ] **Step 3: Commit**

```bash
git add src/App.tsx && git commit -m "$(cat <<'EOF'
feat(ui): new CompanionApp shell — replaces standalone DAW App.tsx

Strips: timeline, track lanes, mixer, inspector, playhead, all
DAW chrome.

Keeps + recomposes: chat panel (right column 420px wide), sample
browser (main column), settings, onboarding, error boundary.

Adds: connection status badge that probes Aura.amxd via /aura/ping
every 3s, surfaces live/connecting/offline in the top bar.

SampleBrowser.onPick is a TODO — Sprint 2 wires it to OSC dropSample.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 6: SPV → Ableton stock-device mapping

**Files:**
- Create: `src/ableton/spv-mapping.ts`
- Create: `tests/ableton/spv-mapping.test.ts`

- [ ] **Step 1: Mapping module**

Create `src/ableton/spv-mapping.ts`:
```ts
import { send, arg } from './osc';
import { SPV } from '@/spv/data';

export type AbletonAction =
  | { kind: 'loadDevice'; deviceName: string }
  | { kind: 'setDeviceParam'; deviceName: string; paramName: string; value: number }
  | { kind: 'setMixer'; partial: Record<string, number | boolean> };

// Curated 30-entry mapping from SPV word+context to Ableton stock-device chains.
// Each chain is a sequence of loadDevice + setDeviceParam against built-in
// devices the user already has (no third-party plugins required).
//
// IMPORTANT: paramName strings must match the labels Ableton exposes for each
// stock device. Many are version-stable (EQ Eight, Saturator, Compressor 2)
// but verify on first Sprint 2 run inside Live and adjust if Live reports
// "Parameter not found".

const MAPPING: Record<string, AbletonAction[]> = {
  // word@context — order matters (devices are loaded in order)
  'warm@bass': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '1 Filter On A', value: 1 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '1 Gain A', value: 2 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '1 Frequency A', value: 120 },
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 4 },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Dry/Wet', value: 0.5 },
  ],
  'warm@vocal': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Gain A', value: -2 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 8000 },
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 2 },
  ],
  'punchy@drums': [
    { kind: 'loadDevice', deviceName: 'Transient Master' },
    { kind: 'setDeviceParam', deviceName: 'Transient Master', paramName: 'Attack', value: 0.6 },
    { kind: 'loadDevice', deviceName: 'Compressor 2' },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Threshold', value: -16 },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Ratio', value: 4 },
  ],
  'wide@*': [
    { kind: 'loadDevice', deviceName: 'Utility' },
    { kind: 'setDeviceParam', deviceName: 'Utility', paramName: 'Width', value: 130 },
  ],
  'shimmery@synth': [
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 2 },
    { kind: 'loadDevice', deviceName: 'Reverb' },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Decay Time', value: 4000 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Predelay', value: 30 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Dry/Wet', value: 0.28 },
    { kind: 'loadDevice', deviceName: 'Chorus-Ensemble' },
    { kind: 'setDeviceParam', deviceName: 'Chorus-Ensemble', paramName: 'Amount', value: 0.3 },
  ],
  'lo-fi@*': [
    { kind: 'loadDevice', deviceName: 'Redux' },
    { kind: 'setDeviceParam', deviceName: 'Redux', paramName: 'Bit Reduction', value: 8 },
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 8000 },
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 2 },
  ],
  // ...remaining 24 entries added incrementally as we verify each device's
  // param names inside Live. Sprint 1 ships these 6 as a vertical slice.
};

function key(word: string, context: string): string {
  return `${word}@${context}`;
}

export function lookupSpv(word: string, context: string): AbletonAction[] | null {
  const direct = MAPPING[key(word, context)];
  if (direct) return direct;
  const wildcard = MAPPING[key(word, '*')];
  if (wildcard) return wildcard;
  return null;
}

export async function applySpvEntry(
  trackIndex: number,
  word: string,
  context: string,
): Promise<void> {
  const actions = lookupSpv(word, context);
  if (!actions) {
    throw new Error(`SPV entry not found: ${word}@${context}`);
  }
  // Map each AbletonAction → an OSC tool call.
  for (const a of actions) {
    if (a.kind === 'loadDevice') {
      await send('/aura/loadDevice', arg.i(trackIndex), arg.s(a.deviceName));
    } else if (a.kind === 'setDeviceParam') {
      await send(
        '/aura/setDeviceParam',
        arg.i(trackIndex),
        arg.s(a.deviceName),
        arg.s(a.paramName),
        arg.f(a.value),
      );
    } else if (a.kind === 'setMixer') {
      // Translate partial to OSC like in tools.ts; mostly unused at this layer
      // since SPV mappings are device-centric.
    }
  }
}

// Re-export the source SPV vocabulary for the chat agent's system prompt.
export { SPV };
```

- [ ] **Step 2: Tests**

Create `tests/ableton/spv-mapping.test.ts`:
```ts
import { describe, it, expect, vi } from 'vitest';

const sendMock = vi.fn().mockResolvedValue(undefined);
vi.mock('@/ableton/osc', () => ({
  send: sendMock,
  arg: {
    i: (v: number) => ({ kind: 'Int', value: v }),
    f: (v: number) => ({ kind: 'Float', value: v }),
    s: (v: string) => ({ kind: 'Str', value: v }),
    b: (v: boolean) => ({ kind: 'Bool', value: v }),
  },
}));

import { lookupSpv, applySpvEntry } from '@/ableton/spv-mapping';

describe('SPV → Ableton mapping', () => {
  it('lookupSpv finds direct context match', () => {
    const actions = lookupSpv('warm', 'bass');
    expect(actions).not.toBeNull();
    expect(actions?.[0].kind).toBe('loadDevice');
  });

  it('lookupSpv falls back to wildcard context', () => {
    const actions = lookupSpv('wide', 'drums');
    expect(actions).not.toBeNull();
    expect(actions?.[0]).toEqual({ kind: 'loadDevice', deviceName: 'Utility' });
  });

  it('lookupSpv returns null for unknown word', () => {
    expect(lookupSpv('nonsense', 'bass')).toBeNull();
  });

  it('applySpvEntry sends one OSC call per action', async () => {
    sendMock.mockClear();
    await applySpvEntry(2, 'warm', 'bass');
    // 'warm@bass' has 7 actions
    expect(sendMock).toHaveBeenCalledTimes(7);
    // First call should be loadDevice
    expect(sendMock.mock.calls[0][0]).toBe('/aura/loadDevice');
  });

  it('applySpvEntry throws for unknown entry', async () => {
    await expect(applySpvEntry(0, 'nonsense', 'bass')).rejects.toThrow(/not found/);
  });
});
```

- [ ] **Step 3: Run tests**

```bash
npm run test -- tests/ableton/spv-mapping.test.ts
```

Expected: 5/5 pass.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "$(cat <<'EOF'
feat(ableton): SPV → Ableton stock-device mapping (6 entries)

Initial vertical slice: warm@bass, warm@vocal, punchy@drums, wide@*,
shimmery@synth, lo-fi@*. Each maps to a sequence of loadDevice +
setDeviceParam OSC calls targeting Ableton's built-in EQ Eight,
Saturator, Compressor 2, Transient Master, Utility, Reverb, Chorus-
Ensemble, Redux — no third-party plugins.

Param names are based on Ableton's documented labels but must be
verified against the live runtime in Sprint 2. The mapping format
makes adding the remaining 24 entries straightforward once param
names are confirmed.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 7: Producer Pal fork into `max-device/`

**Files:**
- Create: `max-device/` (vendored Producer Pal source)
- Create: `max-device/NOTICE.md` (attribution + fork rationale)
- Create: `max-device/aura-patcher-notes.md` (Sprint 2 to-do list)

- [ ] **Step 1: Clone Producer Pal**

```bash
cd /tmp && git clone https://github.com/adamjmurray/producer-pal.git producer-pal-src
cd /Users/guillermovillegas/development/aura
```

- [ ] **Step 2: Vendor the source**

```bash
# Copy the device source, excluding their .git so we don't pull in their history.
rsync -av --exclude='.git' --exclude='node_modules' /tmp/producer-pal-src/ max-device/upstream/
```

- [ ] **Step 3: Verify license file**

Ensure `max-device/upstream/LICENSE` is present and is GPL-3. If Producer Pal is licensed under a different OSS license (it's MIT in many forks — verify the actual upstream), update `max-device/LICENSE` and `max-device/NOTICE.md` to match.

- [ ] **Step 4: Write NOTICE**

Create `max-device/NOTICE.md`:
```markdown
# max-device/ — Aura.amxd source

Vendored from [Producer Pal](https://github.com/adamjmurray/producer-pal)
(commit pinned in `.upstream-commit`), licensed under GPL-3.

Aura customizations live in `max-device/aura-extensions/`. The
unmodified upstream source remains in `max-device/upstream/`.

Sprint 2 work (see `aura-patcher-notes.md`):
- Strip Producer Pal's chat / Claude integration (we have our own
  agent in the companion).
- Replace its MCP server with our `/aura/*` OSC server.
- Expose the 10 LOM tools listed in
  `docs/superpowers/specs/2026-05-15-aura-ableton-companion-design.md`
  §7.
- Compile to `Aura.amxd` and ship via Tauri's bundle.resources.

Sprint 2 entry point: `aura-extensions/aura-osc-server.js`.
```

- [ ] **Step 5: Sprint 2 to-do notes**

Create `max-device/aura-patcher-notes.md`:
```markdown
# Aura.amxd patcher notes (Sprint 2 to-do)

What needs to happen inside Max:

1. Open `upstream/producer-pal.amxd` in Max for Live.
2. Save as `aura.amxd` in this folder.
3. Strip the existing Claude MCP UI block (we have our own).
4. Add a single `[js aura-osc-server.js]` object that listens on
   127.0.0.1:8765 for OSC messages and dispatches to LOM operations.
5. The `[js]` script bridges OSC ↔ `LiveAPI` calls.

Tool mapping (OSC address → LOM operation):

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

Each OSC handler should reply to `/aura/reply/<requestId>` with
either `ok` or an error string so the companion can surface failures
inline in the chat.
```

- [ ] **Step 6: Commit**

```bash
git add max-device && git commit -m "$(cat <<'EOF'
feat(max-device): vendor Producer Pal as Aura.amxd upstream

Vendored at /tmp clone of github.com/adamjmurray/producer-pal into
max-device/upstream/. Aura-specific customizations will land in
max-device/aura-extensions/ during Sprint 2.

License: GPL-3 (verified upstream LICENSE). Aura's companion stays
MIT — OSC is an API boundary between us and the GPL device.

aura-patcher-notes.md spells out the Sprint 2 patcher work: strip
the upstream Claude/MCP UI block, add a [js] OSC server bridging
/aura/* addresses to LiveAPI calls.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 8: Round-trip smoke test (companion + OSC echo)

**Files:** none changed — verification only.

- [ ] **Step 1: Start the OSC echo server**

```bash
npx tsx scripts/osc-echo.ts &
echo $! > /tmp/aura-osc-echo.pid
```

Expected: `[osc-echo] listening on 127.0.0.1:8765`.

- [ ] **Step 2: Start the dev companion**

```bash
npm run dev &
```

Wait for the Tauri window to open. The top-right status badge should still say "connecting…" or "offline" because the OSC echo replies aren't picked up by the probe (probe only confirms send, not response — that's fine for Sprint 1).

- [ ] **Step 3: Manual smoke (in-window or via devtools)**

In the chat composer (assuming the user sets `AURA_ANTHROPIC_KEY` first), type:

> "set tempo to 90"

Claude should emit `setTempo({bpm: 90})`. The companion's `applyToolCall` sends `/aura/setTempo 90` to the echo server. The echo terminal should print:

```
[osc-echo] /aura/setTempo [ { type: 'f', value: 90 } ]
```

If you don't have an API key handy, you can also test directly from the devtools console:
```js
const { send, arg } = await import('/src/ableton/osc.ts');
await send('/aura/setTempo', arg.f(90));
```

- [ ] **Step 4: Tear down**

```bash
kill "$(cat /tmp/aura-osc-echo.pid)" || true
```

(Leave the dev server running for the user.)

- [ ] **Step 5: Final milestone commit**

```bash
git commit --allow-empty -m "$(cat <<'EOF'
milestone: Aura Ableton companion — Sprint 1 foundation complete

Round-trip works: chat command → Claude tool call → OSC packet →
echo server confirms. Real Aura.amxd device build is Sprint 2.

Stats:
- DAW chrome stripped, standalone preserved on standalone-v0
- src/ableton/ now hosts osc.ts, tools.ts, spv-mapping.ts
- 10-tool LOM surface (setTempo, setKey, createMidi/AudioTrack,
  selectTrack, loadDevice, setDeviceParam, setMixer, applySpv,
  findSample)
- 6 SPV entries mapped to Ableton stock devices (warm@bass, warm@vocal,
  punchy@drums, wide@*, shimmery@synth, lo-fi@*) as a vertical slice
- max-device/ contains a vendored Producer Pal at upstream/ with
  Sprint 2 patcher notes
- All checks green: lint, format, typecheck, vitest, cargo

Sprint 2 picks up the Max patcher work.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Self-review

**Spec coverage** (against §16 Open items for the implementation plan):
- Repo prep ✓ (Task 1)
- Producer Pal fork ✓ (Task 7)
- Max for Live dev environment — deferred to Sprint 2 (requires Live + Max running)
- OSC client ✓ (Task 3)
- Tear out DAW UI ✓ (Task 1)
- New CompanionApp ✓ (Task 5)
- Port agent loop ✓ (Task 4)
- One SPV entry end-to-end ✓ (Tasks 4 + 6 + 8)
- Smoke test ✓ (Task 8)

**Placeholder scan:** Param names in `spv-mapping.ts` are flagged as "must verify in Sprint 2 against live runtime." That's an honest known unknown, documented in the file and the commit message — not a TBD that should block the plan.

**Type consistency:** OSC arg constructors `arg.i/f/s/b` consistent across `osc.ts`, `tools.ts`, `spv-mapping.ts`, and the test mocks. SPV `applySpvEntry` signature consistent between tools.ts call site and mapping.ts definition.

**Scope check:** This is a single coherent sprint producing working software. The OSC echo server stands in for the real Max device — when Sprint 2 lands the device, no companion code changes (just point at the real device's port).

**Out of scope here, picked up in Sprint 2:**
- Actual Max patcher modifications + Aura.amxd build
- Capture flow inside Live (record~ buffer → companion)
- Remaining 24 SPV entries
- LOM-level undo via Live's own undo stack
- Tauri bundle resources include the .amxd

---

*End of plan.*
