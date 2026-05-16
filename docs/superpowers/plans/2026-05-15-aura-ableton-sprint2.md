# Aura Ableton Companion — Sprint 2 Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aura.amxd runs inside Ableton Live 12 Suite, receives OSC on 127.0.0.1:8765, dispatches `/aura/*` to LiveAPI. A real chat command in the companion changes the user's Live session. Sprint 1's OSC echo is replaced by the real device.

**Architecture (Sprint 2 slice):**
- Max device with `[udpreceive 8765] → [OSC-route /aura] → [deferlow] → [v8 aura-dispatch.js]`.
- `aura-dispatch.js` runs inside Max's V8, holds a small LiveAPI helper, dispatches each OSC address to the right LOM operation.
- Companion gets a first-run `.amxd` installer that copies the device into `~/Music/Ableton/User Library/Presets/Audio Effects/Max Audio Effect/`.
- Device parameter names are probed at install time via a one-shot script and cached as JSON. SPV mapping uses those real strings.
- Whisper voice-to-chat re-wires against the new companion shape (was deferred from Sprint 1).
- `SampleBrowser.onPick` sends `/aura/dropSample` instead of being a TODO.

**Tech Stack (delta from Sprint 1):**
- Adds CNMAT `odot` package as a Max user-package dependency (documented; user installs via Max's Package Manager).
- Adds `tauri-plugin-fs` permissions for writing to the User Library on first run.
- Removes nothing — Sprint 1 surface stays intact.

**Spec reference:** `docs/superpowers/specs/2026-05-15-aura-ableton-companion-design.md`
**Sprint 1 plan:** `docs/superpowers/plans/2026-05-15-aura-ableton-foundation.md`
**Research:** in-conversation Sprint 2 resource research, 2026-05-15

**Repo root:** `/Users/guillermovillegas/development/aura`
**Branch:** `master` (HEAD = Sprint 1 milestone `c942d0b`)

---

## Division of labor

Sprint 2 has two kinds of work:

**Agent-doable** (parallel, no Max required) — Tasks 1, 2, 3, 6, 7, 8 below.
**User-must-do** (requires Max for Live + actual Live running) — Tasks 4, 5, 9 below.

Agents land their work first. The user then opens Max, drops in the V8 script the agents wrote, and tests against the real Live session.

---

## Parallelization map

```
1 (aura-dispatch.js + LiveAPI helper module)          ┐
2 (parameter-probe Max script + companion command)    │  parallel
3 (first-run .amxd installer in Rust)                 │  (no overlap)
6 (Whisper voice-to-chat rewire in companion)         │
7 (SampleBrowser onPick → /aura/dropSample)           │
8 (SPV expansion to 20+ entries, await param probe)   ┘
                       ↓
       4 (USER: open Producer Pal in Max, save as Aura.amxd)
                       ↓
       5 (USER: wire [udpreceive] → [v8] inside the patcher)
                       ↓
       9 (USER: live smoke — chat in companion changes Live)
```

Tasks 1–3, 6, 7 can run in parallel. Task 8 depends on Task 2's probe output. Tasks 4, 5, 9 are user-driven; agents prepare clear instructions.

---

## Task 1: aura-dispatch.js + LiveAPI helper (agent)

**Files:**
- Create: `max-device/aura-extensions/aura-dispatch.js` — the V8 script that runs inside Max
- Create: `max-device/aura-extensions/live-api-helper.js` — small LiveAPI wrapper (find device, set param, walk browser, etc.)
- Create: `tests/max-device/aura-dispatch.test.ts` — unit tests against a mocked LiveAPI surface

- [ ] **Step 1: Implement live-api-helper.js**

The helper exposes these utilities. Each is called from `aura-dispatch.js` with raw OSC args:

```js
// live-api-helper.js — runs inside Max V8 context. Pure JS, no Node.
// LiveAPI is a global Max-provided constructor; available only when the
// containing device is loaded in Live.

/* global LiveAPI, post */

function logErr(label, e) {
  post(`[aura] ${label}: ${e && e.message ? e.message : String(e)}\n`);
}

function safe(fn, label) {
  try {
    return fn();
  } catch (e) {
    logErr(label, e);
    return null;
  }
}

// --- session-level ---
function setTempo(bpm) {
  return safe(() => new LiveAPI(null, 'live_set').set('tempo', bpm), 'setTempo');
}

const ROOT_NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
function setKey(root, mode) {
  return safe(() => {
    const set = new LiveAPI(null, 'live_set');
    if (ROOT_NOTE[root] !== undefined) set.set('root_note', ROOT_NOTE[root]);
    set.set('scale_name', mode === 'minor' ? 'Minor' : 'Major');
    set.set('scale_mode', 1);
  }, 'setKey');
}

// --- tracks ---
function createMidiTrack(name) {
  return safe(() => {
    const set = new LiveAPI(null, 'live_set');
    set.call('create_midi_track', -1);
    const tracks = set.getcount('tracks');
    const t = new LiveAPI(null, `live_set tracks ${tracks - 1}`);
    if (name) t.set('name', name);
    return tracks - 1;
  }, 'createMidiTrack');
}

function createAudioTrack(name) {
  return safe(() => {
    const set = new LiveAPI(null, 'live_set');
    set.call('create_audio_track', -1);
    const tracks = set.getcount('tracks');
    const t = new LiveAPI(null, `live_set tracks ${tracks - 1}`);
    if (name) t.set('name', name);
    return tracks - 1;
  }, 'createAudioTrack');
}

function selectTrack(idx) {
  return safe(() => new LiveAPI(null, 'live_set view').set('selected_track', `id ${idx}`), 'selectTrack');
}

// --- devices ---
// insert_device only works for native Live devices. For M4L (Transient Master,
// some Ableton-shipped instruments) we fall back to browser.load_item.
const NATIVE_DEVICE_HINTS = [
  'EQ Eight', 'EQ Three', 'Saturator', 'Compressor', 'Compressor 2', 'Limiter',
  'Reverb', 'Delay', 'Echo', 'Chorus-Ensemble', 'Utility', 'Auto Filter',
  'Auto Pan', 'Phaser-Flanger', 'Redux', 'Drum Buss',
];

function loadDevice(trackIdx, deviceName) {
  return safe(() => {
    const t = new LiveAPI(null, `live_set tracks ${trackIdx}`);
    if (NATIVE_DEVICE_HINTS.includes(deviceName)) {
      t.call('insert_device', deviceName, -1);
      return t.getcount('devices') - 1;
    }
    // M4L / Pack fallback — walk browser and load_item.
    const browser = new LiveAPI(null, 'live_app browser');
    const folders = ['audio_effects', 'instruments', 'max_for_live'];
    for (const folder of folders) {
      const root = new LiveAPI(null, `live_app browser ${folder}`);
      const item = walkForName(root, deviceName);
      if (item) {
        // select target track first; load_item operates on selection
        new LiveAPI(null, 'live_set view').set('selected_track', `id ${trackIdx}`);
        browser.call('load_item', `id ${item.id}`);
        return t.getcount('devices') - 1;
      }
    }
    logErr('loadDevice', new Error(`device not found: ${deviceName}`));
    return null;
  }, 'loadDevice');
}

function walkForName(node, name, depth = 0) {
  if (depth > 6) return null;
  const count = node.getcount('children');
  for (let i = 0; i < count; i++) {
    const child = new LiveAPI(null, `${node.path} children ${i}`);
    const cn = child.get('name')[0];
    if (cn === name) return child;
    if (child.get('is_folder')[0]) {
      const hit = walkForName(child, name, depth + 1);
      if (hit) return hit;
    }
  }
  return null;
}

// Match a device on a track by name (returns index or -1).
function findDeviceIndex(trackIdx, deviceName) {
  const t = new LiveAPI(null, `live_set tracks ${trackIdx}`);
  const count = t.getcount('devices');
  for (let i = 0; i < count; i++) {
    const d = new LiveAPI(null, `live_set tracks ${trackIdx} devices ${i}`);
    if (d.get('name')[0] === deviceName) return i;
  }
  return -1;
}

function setDeviceParam(trackIdx, deviceName, paramName, value) {
  return safe(() => {
    const idx = findDeviceIndex(trackIdx, deviceName);
    if (idx < 0) {
      logErr('setDeviceParam', new Error(`device not on track: ${deviceName}`));
      return;
    }
    const d = new LiveAPI(null, `live_set tracks ${trackIdx} devices ${idx}`);
    const pcount = d.getcount('parameters');
    for (let p = 0; p < pcount; p++) {
      const param = new LiveAPI(null, `live_set tracks ${trackIdx} devices ${idx} parameters ${p}`);
      if (param.get('name')[0] === paramName) {
        param.set('value', value);
        return;
      }
    }
    logErr('setDeviceParam', new Error(`param not found: ${paramName} on ${deviceName}`));
  }, 'setDeviceParam');
}

function setMixer(trackIdx, kvPairs) {
  return safe(() => {
    const mixer = new LiveAPI(null, `live_set tracks ${trackIdx} mixer_device`);
    for (let i = 0; i < kvPairs.length; i += 2) {
      const key = kvPairs[i];
      const val = kvPairs[i + 1];
      if (key === 'volume') new LiveAPI(null, `live_set tracks ${trackIdx} mixer_device volume`).set('value', val);
      else if (key === 'panning') new LiveAPI(null, `live_set tracks ${trackIdx} mixer_device panning`).set('value', val);
      else if (key === 'mute') new LiveAPI(null, `live_set tracks ${trackIdx}`).set('mute', val ? 1 : 0);
      else if (key === 'solo') new LiveAPI(null, `live_set tracks ${trackIdx}`).set('solo', val ? 1 : 0);
    }
  }, 'setMixer');
}

// Export for aura-dispatch.js (in V8, top-level functions are global-ish but
// callers use the namespaced object for clarity).
var helper = { setTempo, setKey, createMidiTrack, createAudioTrack, selectTrack, loadDevice, setDeviceParam, setMixer, findDeviceIndex };
```

- [ ] **Step 2: Implement aura-dispatch.js**

```js
// aura-dispatch.js — dispatches OSC messages from [OSC-route /aura/...] to
// LiveAPI operations via the helper module.
//
// Receives the OSC address (after stripping /aura/) as the first argument,
// followed by the OSC payload arguments. Producer Pal patches in helper.js;
// we treat it as a sibling file loaded via `require` (Max V8 supports require).

/* global require, post, outlet */

const helper = require('./live-api-helper.js').helper || require('./live-api-helper.js');

function dispatch(tool, ...args) {
  try {
    switch (tool) {
      case 'ping':
        outlet(0, ['/aura/reply', 'pong']);
        return;
      case 'setTempo':
        helper.setTempo(args[0]);
        return;
      case 'setKey':
        helper.setKey(args[0], args[1]);
        return;
      case 'createMidiTrack':
        helper.createMidiTrack(args[0]);
        return;
      case 'createAudioTrack':
        helper.createAudioTrack(args[0]);
        return;
      case 'selectTrack':
        helper.selectTrack(args[0]);
        return;
      case 'loadDevice':
        helper.loadDevice(args[0], args[1]);
        return;
      case 'setDeviceParam':
        helper.setDeviceParam(args[0], args[1], args[2], args[3]);
        return;
      case 'setMixer':
        helper.setMixer(args[0], args.slice(1));
        return;
      default:
        post(`[aura] unknown tool: ${tool}\n`);
    }
  } catch (e) {
    post(`[aura] dispatch error: ${e.message}\n`);
  }
}

// Max calls anything().
function anything() {
  const msg = messagename;
  const args = arrayfromargs(arguments);
  // [OSC-route /aura] emits the suffix as the message name and packs the
  // payload as args. e.g., /aura/setTempo 90 → messagename='setTempo', args=[90]
  dispatch(msg, ...args);
}
```

- [ ] **Step 3: Unit tests**

Create `tests/max-device/aura-dispatch.test.ts` — runs in vitest with a fake LiveAPI:

```ts
import { describe, it, expect, beforeEach, vi } from 'vitest';

// Build a fake LiveAPI surface in module scope.
const created = new Map<string, FakeApi>();
class FakeApi {
  path: string;
  props: Record<string, unknown> = {};
  countMap: Record<string, number> = {};
  constructor(_cb: unknown, path: string) {
    this.path = path;
    created.set(path, this);
  }
  get(prop: string) { return [this.props[prop]]; }
  set(prop: string, v: unknown) { this.props[prop] = v; }
  call(method: string, ...args: unknown[]) {
    if (method === 'create_midi_track') this.countMap['tracks'] = (this.countMap['tracks'] ?? 0) + 1;
    if (method === 'create_audio_track') this.countMap['tracks'] = (this.countMap['tracks'] ?? 0) + 1;
    if (method === 'insert_device') this.countMap['devices'] = (this.countMap['devices'] ?? 0) + 1;
  }
  getcount(prop: string) { return this.countMap[prop] ?? 0; }
}

(globalThis as unknown as { LiveAPI: typeof FakeApi }).LiveAPI = FakeApi;
(globalThis as unknown as { post: (s: string) => void }).post = vi.fn();

describe('aura-dispatch helper', () => {
  beforeEach(() => created.clear());

  it('setTempo sets live_set tempo', async () => {
    const { helper } = (await import('../../max-device/aura-extensions/live-api-helper.js')) as unknown as {
      helper: { setTempo: (bpm: number) => void };
    };
    helper.setTempo(90);
    expect(created.get('live_set')?.props.tempo).toBe(90);
  });

  it('setKey sets root_note + scale_name + scale_mode', async () => {
    const { helper } = (await import('../../max-device/aura-extensions/live-api-helper.js')) as unknown as {
      helper: { setKey: (r: string, m: string) => void };
    };
    helper.setKey('C', 'minor');
    expect(created.get('live_set')?.props.root_note).toBe(0);
    expect(created.get('live_set')?.props.scale_name).toBe('Minor');
    expect(created.get('live_set')?.props.scale_mode).toBe(1);
  });
});
```

- [ ] **Step 4: Run + commit**

```bash
npm run lint && npm run format:check && npm run typecheck && npm run test -- tests/max-device
git add max-device/aura-extensions tests/max-device && git commit -m "$(cat <<'EOF'
feat(max-device): aura-dispatch.js + live-api-helper.js for V8 inside Aura.amxd

JS module the user drops into a [v8] object in Max. dispatch() routes
OSC messages (forwarded by [OSC-route /aura]) to LiveAPI operations:
setTempo, setKey (Live 12), createMidi/AudioTrack, selectTrack,
loadDevice, setDeviceParam, setMixer.

loadDevice uses insert_device for the 16 native Live audio FX and
falls back to a browser.load_item walk for M4L devices (e.g.,
Transient Master) per the Live 12 LOM constraints.

Tests run in vitest against a fake LiveAPI surface so the helpers
are unit-coverable without Live running.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 2: Parameter probe (agent)

**Files:**
- Create: `max-device/aura-extensions/probe-params.js` — one-shot V8 script the user runs once after loading the device. Walks the 8 SPV-targeted devices, dumps `{deviceName: [{name, min, max, default}, …]}` to a temp file the companion reads.
- Create: `src-tauri/src/commands/probe.rs` — Tauri command that reads the probe output and returns the JSON.
- Create: `src/ableton/device-params.ts` — typed accessor over the probe output, falls back to hard-coded names for the common devices when the probe hasn't run yet.

- [ ] **Step 1: probe-params.js**

```js
/* global LiveAPI, post, max */

const TARGETS = ['EQ Eight', 'Saturator', 'Compressor 2', 'Reverb', 'Delay', 'Chorus-Ensemble', 'Utility', 'Redux'];

function probeTrack(trackIdx) {
  const result = {};
  const t = new LiveAPI(null, `live_set tracks ${trackIdx}`);
  const count = t.getcount('devices');
  for (let i = 0; i < count; i++) {
    const d = new LiveAPI(null, `live_set tracks ${trackIdx} devices ${i}`);
    const dname = d.get('name')[0];
    if (!TARGETS.includes(dname)) continue;
    const pcount = d.getcount('parameters');
    const params = [];
    for (let p = 0; p < pcount; p++) {
      const param = new LiveAPI(null, `live_set tracks ${trackIdx} devices ${i} parameters ${p}`);
      params.push({
        name: param.get('name')[0],
        min: param.get('min')[0],
        max: param.get('max')[0],
        default: param.get('default_value')[0],
      });
    }
    result[dname] = params;
  }
  const json = JSON.stringify(result, null, 2);
  // Write to Max's temp path (forward-slash for cross-platform)
  max.outlet('probe-result', json);
  post(`[aura] probe complete: ${Object.keys(result).length} devices\n`);
}

function bang() { probeTrack(0); }
```

The companion calls this via a dedicated OSC message `/aura/probeTrack 0`; the result comes back through `[v8] → [outlet] → [coll]` and is written to `~/Music/Ableton/aura-probe.json`.

- [ ] **Step 2: Companion-side probe command**

```rust
// src-tauri/src/commands/probe.rs
use crate::error::{AuraError, AuraResult};
use serde::Serialize;
use std::path::PathBuf;

#[derive(Debug, Serialize)]
pub struct ProbeResult {
    pub devices: serde_json::Value,
    pub source_path: String,
}

#[tauri::command]
pub async fn read_param_probe() -> AuraResult<ProbeResult> {
    let path = dirs::home_dir()
        .ok_or_else(|| AuraError::Config("no home dir".into()))?
        .join("Music/Ableton/aura-probe.json");
    if !path.exists() {
        return Err(AuraError::Config(format!(
            "param probe not yet run; expected at {}",
            path.display()
        )));
    }
    let text = std::fs::read_to_string(&path).map_err(|e| AuraError::Api(format!("read: {e}")))?;
    let v: serde_json::Value = serde_json::from_str(&text).map_err(|e| AuraError::Api(format!("parse: {e}")))?;
    Ok(ProbeResult { devices: v, source_path: path.to_string_lossy().to_string() })
}
```

Add `dirs = "5"` to `src-tauri/Cargo.toml` if not present. Register the command in `lib.rs`.

- [ ] **Step 3: Typed accessor + fallback**

`src/ableton/device-params.ts`:

```ts
import { invoke } from '@tauri-apps/api/core';

export type ParamSpec = { name: string; min: number; max: number; default: number };

// Hard-coded fallback labels confirmed from Remotify + Live 12 manual cross-check.
// Used until the user runs the param probe in Live, after which probe data
// supersedes these.
const FALLBACK: Record<string, ParamSpec[]> = {
  'EQ Eight': [
    { name: '1 Filter On A', min: 0, max: 1, default: 0 },
    { name: '1 Frequency A', min: 30, max: 22000, default: 100 },
    { name: '1 Gain A', min: -15, max: 15, default: 0 },
    // ...remaining bands populated by probe
  ],
  Saturator: [
    { name: 'Drive', min: -36, max: 36, default: 0 },
    { name: 'Dry/Wet', min: 0, max: 1, default: 1 },
    { name: 'Color', min: 0, max: 1, default: 0 },
  ],
  'Compressor 2': [
    { name: 'Threshold', min: -70, max: 0, default: -20 },
    { name: 'Ratio', min: 1, max: 100, default: 4 },
    { name: 'Attack', min: 0.01, max: 300, default: 1 },
    { name: 'Release', min: 1, max: 3000, default: 50 },
  ],
};

let cache: Record<string, ParamSpec[]> | null = null;

export async function loadParamTable(): Promise<Record<string, ParamSpec[]>> {
  if (cache) return cache;
  try {
    const probe = await invoke<{ devices: Record<string, ParamSpec[]>; source_path: string }>('read_param_probe');
    cache = probe.devices;
    return cache;
  } catch {
    cache = FALLBACK;
    return cache;
  }
}

export function findParam(devices: Record<string, ParamSpec[]>, deviceName: string, hint: string): ParamSpec | null {
  const list = devices[deviceName];
  if (!list) return null;
  return list.find((p) => p.name === hint) ?? null;
}
```

- [ ] **Step 4: Tests + commit**

Add `tests/ableton/device-params.test.ts` covering fallback path. Commit.

---

## Task 3: First-run `.amxd` installer (agent)

**Files:**
- Create: `src-tauri/src/commands/install_amxd.rs`
- Modify: `src-tauri/src/lib.rs` (register)
- Create: `src/ableton/install.ts` (TS wrapper + first-run hook)
- Modify: `src/App.tsx` (call install on first launch after onboarding)
- Modify: `tauri.conf.json` `bundle.resources` to include `max-device/Aura.amxd` (the file the user produces in Task 4; until then the resource path is absent and install gracefully no-ops with a "build the device first" message).

- [ ] **Implementation**: a Tauri command that:
  1. Reads `Aura.amxd` from `$RESOURCES/max-device/`.
  2. Writes it to `~/Music/Ableton/User Library/Presets/Audio Effects/Max Audio Effect/Aura.amxd`.
  3. Reports success + the target path back to the user.
  4. Idempotent: skips copy if destination is newer than source.

Detailed step list mirrors prior installer-style tasks. Commit at the end.

---

## Task 4 (USER): Open Producer Pal in Max, save as Aura.amxd

**Prereq:** Ableton Live 12 Suite installed. CNMAT `odot` package installed via Max's Package Manager (Max → Help → Package Manager → search "odot").

**Steps for the user (no agent can do this):**

1. Open Live, create an empty project.
2. Drag `max-device/upstream/max-for-live-device/Producer_Pal.amxd` into an audio track.
3. Click the device's edit button (pencil icon) — Max opens the patcher.
4. File → Save As → `max-device/Aura.amxd` in the Aura repo.
5. Close the patcher. Now there's a clean `Aura.amxd` we can customize without modifying the upstream.

The agents writing JS in Task 1 produced `aura-dispatch.js` and `live-api-helper.js` in `max-device/aura-extensions/`. Those will be referenced from inside the patcher in Task 5.

---

## Task 5 (USER): Wire OSC inside Aura.amxd

**Steps:**

1. Open `Aura.amxd` for editing (pencil icon again).
2. **Strip the Producer Pal UI block**: identify the visible "Tab Setup / Server Status / Tab Context / Tab Main" bpatcher cluster — delete it. Keep only `[live.thisdevice]` and any object that must persist for the device to load.
3. **Add the OSC chain** (literally type these objects into the patcher):
   - `[live.thisdevice]` → bang on load
   - `[udpreceive 8765 @cnmat 1]` — CNMAT-flavored receive (requires odot)
   - `[OSC-route /aura]` — strips the /aura/ prefix, emits the rest as a Max message
   - `[deferlow]` — moves the message off the audio thread
   - `[v8 aura-dispatch.js]` — loads our script (path resolved relative to the .amxd location)
4. **Wire a status reply path**: outlet from `[v8]` → `[prepend /aura/reply]` → `[udpsend 127.0.0.1 8766]` so the companion can probe connectedness.
5. **Lock and save the patcher.** File → Save.
6. **Reload the device** in Live (right-click → Reload Max Device).
7. Verify in Max's console that the post() messages from aura-dispatch.js fire when you run `scripts/osc-smoke.mjs`.

If anything errors, the Max console shows the exception. Most likely failure: CNMAT not installed (install via Package Manager), or path to `aura-dispatch.js` mis-resolved (use absolute path during dev, fix to relative before shipping).

---

## Task 6: Whisper voice-to-chat rewire (agent)

The Sprint 1 Task 5 agent stubbed `src/ui/Chat.tsx`'s mic handler to drop `@/audio/encode`. Sprint 2 picks up the real path: record blob via the existing recorder, ship to the Rust `transcribe_audio` command, inject the transcript into the composer's input field.

Detailed steps mirror the original Sprint-1 Whisper plan (already in `2026-05-15-aura-whisper.md` if that file exists; otherwise re-implement from the existing `transcribe.rs` + `bridge.ts` surface).

---

## Task 7: SampleBrowser.onPick → /aura/dropSample (agent)

**Files:** modify `src/App.tsx`'s `handleSamplePick` (currently a TODO).

```ts
async function handleSamplePick(s: SampleRow) {
  const { send, arg } = await import('@/ableton/osc');
  // Default to dropping on the currently-selected track at scene slot 0.
  await send('/aura/dropSample', arg.s(s.path), arg.i(0));
}
```

Add `dropSample` to the LOM tool surface in `src/ableton/tools.ts` and to `aura-dispatch.js`'s switch.

---

## Task 8: SPV expansion 6 → 20+ entries (agent, depends on Task 2 probe)

After the user runs the parameter probe (Task 9 step 0), the agent expands `src/ableton/spv-mapping.ts` to cover at least 20 SPV entries with real, verified param names. Start with the high-value ones from the existing SPV: warm, punchy, wide, shimmery, lo-fi, pumping, distant, cathedral, slapback, dub, dark, bright, gritty, tight, fat, thin, aggressive, subtle, bouncy.

---

## Task 9 (USER): Live smoke

**Steps:**

0. Run the parameter probe once: in the companion, click "Probe Live device params" (or run `osc-smoke.mjs` modified to send `/aura/probeTrack 0`). Confirms the JSON lands at `~/Music/Ableton/aura-probe.json`.
1. With Live open + Aura.amxd loaded on the master track + companion running with the user's Anthropic key set:
2. Type: "set the tempo to 78"
3. Watch Live's tempo change.
4. Create a track named "Bass" via chat.
5. "Make the bass warm" — watch EQ Eight + Saturator load on the new track with the configured params.
6. Open the SampleBrowser, pick a kick — watch it drop into Live.
7. Report any failures back to the agent for follow-up fixes.

---

## Self-review

**Spec coverage** (against the Ableton companion design spec):
- §7 LOM tool surface — Tasks 1, 7 cover the dispatch side; Task 4-5 the device side. ✓
- §8 SPV mapping to stock devices — Tasks 2 + 8 (real param names → real mappings). ✓
- §9 Capture pipeline — explicitly deferred to Sprint 3 (record~ inside Live).
- §10 Companion UI — Task 6, 7 update the existing companion. ✓
- §13 Risks (parameter names, browser walk perf, M4L URI instability) — addressed via probe-first design.

**Placeholder scan:** The hard-coded FALLBACK param list in `device-params.ts` is intentionally small (3 devices, partial). The probe supersedes it on first real Live run. Documented in the file.

**Type consistency:** OSC arg constructors (`arg.i/f/s/b`) consistent across `osc.ts`, `tools.ts`, `spv-mapping.ts`, and now `App.tsx`'s sample-pick handler.

**Out of scope here, picked up in Sprint 3:**
- Recording audio inside Live → Basic Pitch → MIDI clip writeback.
- LOM-level undo (use Live's own undo stack via `live_set.tap_undo()`).
- Beta with real users.
- Distribution: signed Aura.amxd in a single installer, MAS / direct download.

---

*End of plan.*
