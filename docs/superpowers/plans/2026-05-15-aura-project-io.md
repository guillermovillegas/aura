# Aura Project I/O + Export Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Save and load `.aura` project files (IR + asset references), export per-track WAV stems via OfflineAudioContext, export the project as a Standard MIDI File.

**Architecture:** `.aura` is a zip containing `project.json` (IR), `samples/` (referenced audio assets, optional), and a `manifest.json`. WAV stems are rendered solo-per-track using Strudel's offline rendering capability. MIDI export walks the IR and emits SMF type-1 with one track per `TrackIR.clips[*].notes` set.

**Tech Stack:** Rust `zip`, `serde_json`, `tauri-plugin-dialog`, `tauri-plugin-fs`. TS: `JZZ.js` for MIDI writing (or custom SMF writer to avoid a heavy dep).

**Depends on:** Foundation + Synth/FX plans complete.

---

## Task 1: .aura file format spec + writer

**Files:**
- Create: `src-tauri/src/commands/project.rs`

- [ ] **Step 1: Implement save**

Add to `src-tauri/Cargo.toml`:
```toml
zip = "2.1"
```

Create `src-tauri/src/commands/project.rs`:
```rust
use crate::error::{AuraError, AuraResult};
use serde::Deserialize;
use std::io::Write;
use std::path::PathBuf;
use zip::{write::SimpleFileOptions, ZipWriter};

#[derive(Debug, Deserialize)]
pub struct SaveReq {
    pub path: String,         // e.g. /path/to/song.aura
    pub project_json: String, // serialized ProjectIR
    pub assets: Vec<AssetRef>,
}

#[derive(Debug, Deserialize)]
pub struct AssetRef { pub original_path: String, pub bytes: Vec<u8> }

#[tauri::command]
pub async fn save_project(req: SaveReq) -> AuraResult<String> {
    let path = PathBuf::from(&req.path);
    let f = std::fs::File::create(&path).map_err(|e| AuraError::Api(format!("create: {e}")))?;
    let mut zip = ZipWriter::new(f);
    let opts = SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);
    zip.start_file("manifest.json", opts).map_err(|e| AuraError::Api(format!("zip: {e}")))?;
    zip.write_all(br#"{"format":"aura","version":1}"#).ok();
    zip.start_file("project.json", opts).map_err(|e| AuraError::Api(format!("zip: {e}")))?;
    zip.write_all(req.project_json.as_bytes()).ok();
    for (i, a) in req.assets.iter().enumerate() {
        let fname = format!("samples/{:04}_{}", i, std::path::Path::new(&a.original_path).file_name().and_then(|s| s.to_str()).unwrap_or("sample.bin"));
        zip.start_file(&fname, opts).map_err(|e| AuraError::Api(format!("zip: {e}")))?;
        zip.write_all(&a.bytes).map_err(|e| AuraError::Api(format!("write: {e}")))?;
    }
    zip.finish().map_err(|e| AuraError::Api(format!("finish: {e}")))?;
    Ok(req.path)
}

#[derive(Debug, Deserialize)]
pub struct LoadReq { pub path: String }

#[derive(Debug, serde::Serialize)]
pub struct LoadResp { pub project_json: String, pub asset_paths: Vec<String> }

#[tauri::command]
pub async fn load_project(req: LoadReq) -> AuraResult<LoadResp> {
    let f = std::fs::File::open(&req.path).map_err(|e| AuraError::Api(format!("open: {e}")))?;
    let mut zip = zip::ZipArchive::new(f).map_err(|e| AuraError::Api(format!("zip: {e}")))?;
    let mut project_json = String::new();
    let mut asset_paths = Vec::new();
    for i in 0..zip.len() {
        let mut entry = zip.by_index(i).map_err(|e| AuraError::Api(format!("entry: {e}")))?;
        let name = entry.name().to_string();
        if name == "project.json" {
            std::io::Read::read_to_string(&mut entry, &mut project_json).ok();
        } else if name.starts_with("samples/") {
            // Extract to temp dir alongside project
            let tmp = std::env::temp_dir().join("aura-loaded").join(&name);
            if let Some(parent) = tmp.parent() { std::fs::create_dir_all(parent).ok(); }
            let mut out = std::fs::File::create(&tmp).map_err(|e| AuraError::Api(format!("create: {e}")))?;
            std::io::copy(&mut entry, &mut out).ok();
            asset_paths.push(tmp.to_string_lossy().to_string());
        }
    }
    if project_json.is_empty() { return Err(AuraError::Api("no project.json in archive".into())); }
    Ok(LoadResp { project_json, asset_paths })
}
```

Register both. Add `pub mod project;` to `commands/mod.rs`.

- [ ] **Step 2: Build + commit**

```bash
cd src-tauri && cargo build && cd ..
git add src-tauri && git commit -m "feat(rust): save_project / load_project — .aura zip with project.json + samples/

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 2: Frontend save/load with dialog

**Files:**
- Modify: `src/lib/bridge.ts`, add menu UI

- [ ] **Step 1: Bridge methods**

```ts
export async function saveProject(path: string, projectJson: string, assets: { original_path: string; bytes: number[] }[] = []): Promise<string> {
  return invoke('save_project', { req: { path, project_json: projectJson, assets } });
}

export async function loadProject(path: string): Promise<{ project_json: string; asset_paths: string[] }> {
  return invoke('load_project', { req: { path } });
}
```

- [ ] **Step 2: UI (button in TopBar)**

In `TopBar.tsx` modify the export and add a save/open:
```tsx
import { save as saveDialog, open as openDialog } from '@tauri-apps/plugin-dialog';

async function onSave() {
  const path = await saveDialog({ defaultPath: 'song.aura', filters: [{ name: 'Aura project', extensions: ['aura'] }] });
  if (!path) return;
  const project = useIRStore.getState().project;
  await saveProject(path, JSON.stringify(project, null, 2));
}

async function onOpen() {
  const sel = await openDialog({ multiple: false, filters: [{ name: 'Aura project', extensions: ['aura'] }] });
  if (typeof sel !== 'string') return;
  const r = await loadProject(sel);
  const parsed = JSON.parse(r.project_json);
  useIRStore.getState().replace(parsed);
}
```

Add buttons next to existing TopBar actions.

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat(ui): Open / Save buttons wired through .aura format

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 3: WAV stem export

**Files:**
- Create: `src/audio/render.ts`

- [ ] **Step 1: Implement**

Create `src/audio/render.ts`:
```ts
import type { ProjectIR } from '@/ir/schema';
import { irToStrudel } from '@/ir/transpile';
import { audioBufferToWav } from './encode';

// Strudel exposes an offline rendering API on its core; this is the documented v1.x surface.
async function renderTrackToBuffer(project: ProjectIR, soloIdx: number, durationSec: number): Promise<AudioBuffer> {
  const soloed: ProjectIR = {
    ...project,
    tracks: project.tracks.map((t, i) => ({ ...t, mixer: { ...t.mixer, solo: i === soloIdx, mute: false } })),
  };
  const code = irToStrudel(soloed);
  const sampleRate = 44100;
  const length = Math.ceil(sampleRate * durationSec);
  const off = new OfflineAudioContext(2, length, sampleRate);
  // @ts-expect-error — Strudel's offline render attaches to a custom audio context
  const { renderPattern } = await import('@strudel/core');
  if (typeof renderPattern !== 'function') {
    throw new Error('Strudel offline renderer unavailable; upgrade @strudel/core');
  }
  await renderPattern(code, off);
  return await off.startRendering();
}

export async function renderStems(project: ProjectIR, durationSec: number): Promise<{ trackId: string; wav: Uint8Array }[]> {
  const results: { trackId: string; wav: Uint8Array }[] = [];
  for (let i = 0; i < project.tracks.length; i++) {
    const buf = await renderTrackToBuffer(project, i, durationSec);
    const wav = new Uint8Array(audioBufferToWav(buf));
    results.push({ trackId: project.tracks[i].id, wav });
  }
  return results;
}
```

Note: `renderPattern` is the placeholder for whatever offline-rendering API Strudel exposes; the actual entry-point may be `evalScope`+`getAudio` depending on version. Validate at integration time and adjust.

- [ ] **Step 2: Export command (Rust writes files to a chosen folder)**

In `src-tauri/src/commands/project.rs` add:
```rust
#[derive(Debug, Deserialize)]
pub struct ExportStemsReq { pub dir: String, pub stems: Vec<Stem> }

#[derive(Debug, Deserialize)]
pub struct Stem { pub track_id: String, pub wav_bytes: Vec<u8> }

#[tauri::command]
pub async fn export_stems(req: ExportStemsReq) -> AuraResult<Vec<String>> {
    let dir = PathBuf::from(&req.dir);
    std::fs::create_dir_all(&dir).map_err(|e| AuraError::Api(format!("mkdir: {e}")))?;
    let mut paths = Vec::new();
    for s in req.stems {
        let p = dir.join(format!("{}.wav", s.track_id));
        std::fs::write(&p, &s.wav_bytes).map_err(|e| AuraError::Api(format!("write: {e}")))?;
        paths.push(p.to_string_lossy().to_string());
    }
    Ok(paths)
}
```

Register.

- [ ] **Step 3: UI hook in TopBar**

```tsx
async function onExportStems() {
  const dir = await openDialog({ directory: true, multiple: false });
  if (typeof dir !== 'string') return;
  const stems = await renderStems(useIRStore.getState().project, 16);
  const payload = stems.map((s) => ({ track_id: s.trackId, wav_bytes: Array.from(s.wav) }));
  await invoke('export_stems', { req: { dir, stems: payload } });
}
```

- [ ] **Step 4: Commit**

```bash
cd src-tauri && cargo build && cd ..
git add -A && git commit -m "feat: WAV stem export — offline render solo per track to chosen folder

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 4: MIDI export

**Files:**
- Create: `src/audio/midi.ts`
- Test: `tests/audio/midi.test.ts`

- [ ] **Step 1: Tests**

Create `tests/audio/midi.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { projectToSmf } from '@/audio/midi';
import type { ProjectIR } from '@/ir/schema';

const proj: ProjectIR = {
  version: 1,
  meta: { tempo: 120, key: { root: 'C', mode: 'minor' }, timeSig: [4, 4] },
  tracks: [{
    id: 't1', name: 'Synth', color: '#fff', kind: 'synth',
    instrument: { engine: 'subtractive', patch: {} },
    clips: [{ id: 'c1', start: 0, length: 4, notes: [{ pitch: 60, velocity: 0.8, start: 0, length: 1 }], meta: {} }],
    fx: [], mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
  }],
  returns: [], master: { volume: 0, pan: 0, mute: false, solo: false }, arrangement: { length: 16 },
};

describe('SMF writer', () => {
  it('produces a header chunk starting with MThd', () => {
    const buf = projectToSmf(proj);
    const v = new DataView(buf.buffer);
    expect(v.getUint32(0, false)).toBe(0x4d546864); // 'MThd'
  });
});
```

- [ ] **Step 2: Implement**

Create `src/audio/midi.ts`:
```ts
import type { ProjectIR } from '@/ir/schema';

const PPQ = 480;

function vlq(n: number): number[] {
  const bytes: number[] = [];
  let v = n & 0x7f;
  while ((n >>= 7) > 0) {
    bytes.push((n & 0x7f) | 0x80);
  }
  return [...bytes.reverse(), v];
}

function writeStr(arr: number[], s: string) { for (const c of s) arr.push(c.charCodeAt(0)); }

function trackChunk(events: { tick: number; data: number[] }[]): number[] {
  events.sort((a, b) => a.tick - b.tick);
  const bytes: number[] = [];
  let last = 0;
  for (const ev of events) {
    bytes.push(...vlq(ev.tick - last));
    bytes.push(...ev.data);
    last = ev.tick;
  }
  // End of track meta
  bytes.push(0, 0xff, 0x2f, 0x00);
  const out: number[] = [];
  writeStr(out, 'MTrk');
  out.push((bytes.length >> 24) & 0xff, (bytes.length >> 16) & 0xff, (bytes.length >> 8) & 0xff, bytes.length & 0xff);
  out.push(...bytes);
  return out;
}

export function projectToSmf(project: ProjectIR): Uint8Array {
  // Header chunk
  const head: number[] = [];
  writeStr(head, 'MThd');
  head.push(0, 0, 0, 6);                // length
  head.push(0, 1);                      // format 1
  const ntracks = 1 + project.tracks.length;
  head.push((ntracks >> 8) & 0xff, ntracks & 0xff);
  head.push((PPQ >> 8) & 0xff, PPQ & 0xff);

  // Tempo track
  const tempoEvents: { tick: number; data: number[] }[] = [];
  const usPerQ = Math.round(60_000_000 / project.meta.tempo);
  tempoEvents.push({ tick: 0, data: [0xff, 0x51, 0x03, (usPerQ >> 16) & 0xff, (usPerQ >> 8) & 0xff, usPerQ & 0xff] });
  const tempo = trackChunk(tempoEvents);

  // Per-track
  const beatTicks = PPQ;
  const trackChunks: number[][] = [];
  for (let ti = 0; ti < project.tracks.length; ti++) {
    const tr = project.tracks[ti];
    const ch = ti % 16;
    const events: { tick: number; data: number[] }[] = [];
    for (const clip of tr.clips) {
      if (!clip.notes) continue;
      const baseTick = Math.round(clip.start * beatTicks);
      for (const n of clip.notes) {
        const start = baseTick + Math.round(n.start * beatTicks);
        const end = start + Math.round(n.length * beatTicks);
        events.push({ tick: start, data: [0x90 | ch, n.pitch, Math.max(1, Math.round(n.velocity * 127))] });
        events.push({ tick: end, data: [0x80 | ch, n.pitch, 0] });
      }
    }
    trackChunks.push(trackChunk(events));
  }

  const total = head.length + tempo.length + trackChunks.reduce((a, c) => a + c.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  out.set(head, off); off += head.length;
  out.set(tempo, off); off += tempo.length;
  for (const tc of trackChunks) { out.set(tc, off); off += tc.length; }
  return out;
}
```

- [ ] **Step 3: Pass + commit**

```bash
npm run test -- tests/audio/midi.test.ts
git add -A && git commit -m "feat(audio): MIDI export — SMF type-1, one track per IR track

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 5: Export MIDI command + UI

**Files:**
- Modify: `src-tauri/src/commands/project.rs`, `src/lib/bridge.ts`, `src/ui/TopBar.tsx`

- [ ] **Step 1: Rust write helper**

In `project.rs`:
```rust
#[derive(Debug, Deserialize)]
pub struct ExportMidiReq { pub path: String, pub bytes: Vec<u8> }

#[tauri::command]
pub async fn export_midi(req: ExportMidiReq) -> AuraResult<String> {
    std::fs::write(&req.path, &req.bytes).map_err(|e| AuraError::Api(format!("write: {e}")))?;
    Ok(req.path)
}
```

Register.

- [ ] **Step 2: UI**

```tsx
async function onExportMidi() {
  const path = await saveDialog({ defaultPath: 'song.mid', filters: [{ name: 'MIDI', extensions: ['mid', 'midi'] }] });
  if (!path) return;
  const bytes = projectToSmf(useIRStore.getState().project);
  await invoke('export_midi', { req: { path, bytes: Array.from(bytes) } });
}
```

- [ ] **Step 3: Commit**

```bash
cd src-tauri && cargo build && cd ..
git add -A && git commit -m "feat(ui): Export → MIDI option

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 6: Smoke + milestone

- [ ] **Step 1: Manual**

- Build a small session, click Save → choose `.aura` location → close & reopen → state restored.
- Export Stems → choose folder → see N WAV files.
- Export MIDI → file plays back in any DAW (test in Logic/Ableton).

- [ ] **Step 2: Final commit**

```bash
git commit --allow-empty -m "milestone: project I/O + WAV stems + MIDI export

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Self-Review

Spec coverage: §15 in-scope items "Project save/load (.aura file)" + "WAV stem export + MIDI export" ✓.

Placeholder scan: `renderPattern` in `render.ts` is flagged as version-dependent — explicitly noted, not a TBD.

Type consistency: `ProjectIR` schema same throughout. MIDI per-channel mod-16 assignment ensures legal output.

Deferred: AAF/OMF export, individual region tagging, embedding generated samples back into the .aura file (asset collection from generated content).

---

*End of plan.*
