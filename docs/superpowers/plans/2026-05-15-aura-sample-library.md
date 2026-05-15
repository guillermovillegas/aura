# Aura Sample Library Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Local sample folder indexer (Splice downloads, user packs) + CLAP embeddings + sqlite-vec similarity search + optional Freesound API client; expose a `findSample` LLM tool and a sample-browser UI.

**Architecture:** Rust scans folders → extracts metadata (BPM, key, duration via Symphonia+rustfft) → computes LAION-CLAP audio embedding (ONNX via `ort`) → persists to SQLite with `sqlite-vec` for cosine-similarity queries. Frontend exposes a Sample Browser drawer; chat `findSample` tool calls the Rust command, returns top-k matches.

**Tech Stack:** Rust: `rusqlite` + `sqlite-vec`, `ort`, `walkdir`, `symphonia`, `rustfft`, `reqwest`. Frontend: shadcn drawer, WaveSurfer.js for previews.

**Depends on:** `2026-05-15-aura-foundation.md` complete. Synth+FX plan optional but useful.

---

## Pre-flight

Add to `src-tauri/Cargo.toml`:
```toml
rusqlite = { version = "0.31", features = ["bundled"] }
sqlite-vec = "0.1"
walkdir = "2"
once_cell = "1"
```

Add the LAION-CLAP audio encoder ONNX export at `src-tauri/resources/models/clap-audio.onnx` (export instructions in LAION-CLAP repo). Register in `tauri.conf.json`.

---

## Task 1: SQLite schema + migration

**Files:**
- Create: `src-tauri/src/storage/mod.rs`, `src-tauri/src/storage/db.rs`

- [ ] **Step 1: Implement**

Create `src-tauri/src/storage/mod.rs`:
```rust
pub mod db;
```

Create `src-tauri/src/storage/db.rs`:
```rust
use crate::error::{AuraError, AuraResult};
use rusqlite::{Connection, params};
use std::path::Path;
use std::sync::Mutex;

pub struct Db(pub Mutex<Connection>);

impl Db {
    pub fn open(path: &Path) -> AuraResult<Self> {
        let conn = Connection::open(path).map_err(|e| AuraError::Api(format!("db open: {e}")))?;
        unsafe { sqlite_vec::sqlite3_vec_init(); }
        conn.execute_batch(r#"
            CREATE TABLE IF NOT EXISTS samples (
                id TEXT PRIMARY KEY,
                path TEXT UNIQUE NOT NULL,
                filename TEXT NOT NULL,
                duration REAL,
                sample_rate INTEGER,
                bpm REAL,
                key_root TEXT,
                key_mode TEXT,
                kind TEXT,
                tags TEXT,
                hash TEXT,
                indexed_at INTEGER
            );
            CREATE VIRTUAL TABLE IF NOT EXISTS sample_vec USING vec0(
                id TEXT PRIMARY KEY,
                embedding float[512]
            );
        "#).map_err(|e| AuraError::Api(format!("schema: {e}")))?;
        Ok(Db(Mutex::new(conn)))
    }

    pub fn insert_sample(&self, s: &SampleRow) -> AuraResult<()> {
        let c = self.0.lock().map_err(|_| AuraError::Api("lock".into()))?;
        c.execute(
            "INSERT OR REPLACE INTO samples (id, path, filename, duration, sample_rate, bpm, key_root, key_mode, kind, tags, hash, indexed_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
            params![s.id, s.path, s.filename, s.duration, s.sample_rate, s.bpm, s.key_root, s.key_mode, s.kind, s.tags, s.hash, s.indexed_at],
        ).map_err(|e| AuraError::Api(format!("insert: {e}")))?;
        Ok(())
    }

    pub fn insert_embedding(&self, id: &str, emb: &[f32]) -> AuraResult<()> {
        let c = self.0.lock().map_err(|_| AuraError::Api("lock".into()))?;
        let blob: Vec<u8> = emb.iter().flat_map(|f| f.to_le_bytes()).collect();
        c.execute("INSERT OR REPLACE INTO sample_vec (id, embedding) VALUES (?, ?)", params![id, blob])
            .map_err(|e| AuraError::Api(format!("insert emb: {e}")))?;
        Ok(())
    }

    pub fn knn(&self, query_emb: &[f32], k: usize) -> AuraResult<Vec<SampleRow>> {
        let c = self.0.lock().map_err(|_| AuraError::Api("lock".into()))?;
        let blob: Vec<u8> = query_emb.iter().flat_map(|f| f.to_le_bytes()).collect();
        let mut stmt = c.prepare(
            "SELECT s.id, s.path, s.filename, s.duration, s.sample_rate, s.bpm, s.key_root, s.key_mode, s.kind, s.tags, s.hash, s.indexed_at, v.distance
             FROM sample_vec v JOIN samples s ON s.id = v.id
             WHERE v.embedding MATCH ? AND k = ?",
        ).map_err(|e| AuraError::Api(format!("prep: {e}")))?;
        let rows = stmt.query_map(params![blob, k as i64], |row| Ok(SampleRow {
            id: row.get(0)?, path: row.get(1)?, filename: row.get(2)?, duration: row.get(3)?,
            sample_rate: row.get(4)?, bpm: row.get(5)?, key_root: row.get(6)?, key_mode: row.get(7)?,
            kind: row.get(8)?, tags: row.get(9)?, hash: row.get(10)?, indexed_at: row.get(11)?,
        })).map_err(|e| AuraError::Api(format!("query: {e}")))?;
        rows.collect::<Result<Vec<_>, _>>().map_err(|e| AuraError::Api(e.to_string()))
    }
}

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct SampleRow {
    pub id: String,
    pub path: String,
    pub filename: String,
    pub duration: f64,
    pub sample_rate: i64,
    pub bpm: Option<f64>,
    pub key_root: Option<String>,
    pub key_mode: Option<String>,
    pub kind: Option<String>,
    pub tags: Option<String>,
    pub hash: Option<String>,
    pub indexed_at: i64,
}
```

- [ ] **Step 2: Build + commit**

```bash
cd src-tauri && cargo build && cd ..
git add src-tauri/src/storage && git commit -m "feat(rust): SQLite + sqlite-vec schema for samples + embeddings

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 2: Metadata extraction (BPM/key estimation)

**Files:**
- Create: `src-tauri/src/dsp/analysis.rs`

- [ ] **Step 1: Implement**

Create `src-tauri/src/dsp/analysis.rs`:
```rust
use crate::dsp::onset::detect_onsets;
use rustfft::{FftPlanner, num_complex::Complex32};

pub struct AudioFeatures {
    pub duration: f64,
    pub bpm: Option<f64>,
    pub key_root: Option<String>,
    pub key_mode: Option<String>,
}

pub fn estimate_bpm(samples: &[f32], sample_rate: u32) -> Option<f64> {
    let onsets = detect_onsets(samples, sample_rate);
    if onsets.len() < 4 { return None; }
    let mut intervals: Vec<f32> = onsets.windows(2).map(|w| w[1] - w[0]).collect();
    intervals.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let median = intervals[intervals.len() / 2];
    if median <= 0.0 { return None; }
    let bpm = (60.0 / median) as f64;
    // Snap into musical range
    let mut b = bpm;
    while b > 200.0 { b /= 2.0; }
    while b < 60.0 { b *= 2.0; }
    Some(b)
}

pub fn estimate_key(samples: &[f32], _sample_rate: u32) -> Option<(String, String)> {
    const KEYS: [&str; 12] = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
    const MAJOR_PROFILE: [f32; 12] = [6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88];
    const MINOR_PROFILE: [f32; 12] = [6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17];

    let frame = 4096;
    if samples.len() < frame { return None; }
    let mut planner = FftPlanner::<f32>::new();
    let fft = planner.plan_fft_forward(frame);
    let mut chroma = [0f32; 12];

    for chunk in samples.chunks(frame).take(64) {
        if chunk.len() < frame { continue; }
        let mut buf: Vec<Complex32> = chunk.iter().map(|&s| Complex32::new(s, 0.0)).collect();
        fft.process(&mut buf);
        for (i, c) in buf[..frame / 2].iter().enumerate() {
            let freq = i as f32 * 22050.0 / frame as f32;
            if freq < 50.0 { continue; }
            let midi = 12.0 * (freq / 440.0).log2() + 69.0;
            let pc = ((midi.round() as i32 % 12) + 12) % 12;
            chroma[pc as usize] += c.norm();
        }
    }

    let total: f32 = chroma.iter().sum();
    if total <= 0.0 { return None; }
    for v in chroma.iter_mut() { *v /= total; }

    let mut best = (0usize, "major", f32::NEG_INFINITY);
    for root in 0..12 {
        let mut maj = 0f32; let mut min = 0f32;
        for i in 0..12 {
            let idx = (i + root) % 12;
            maj += chroma[idx] * MAJOR_PROFILE[i];
            min += chroma[idx] * MINOR_PROFILE[i];
        }
        if maj > best.2 { best = (root, "major", maj); }
        if min > best.2 { best = (root, "minor", min); }
    }
    Some((KEYS[best.0].to_string(), best.1.to_string()))
}

pub fn features(samples: &[f32], sample_rate: u32) -> AudioFeatures {
    let duration = samples.len() as f64 / sample_rate as f64;
    let bpm = if duration > 2.0 { estimate_bpm(samples, sample_rate) } else { None };
    let key = if duration > 0.5 { estimate_key(samples, sample_rate) } else { None };
    AudioFeatures {
        duration,
        bpm,
        key_root: key.as_ref().map(|k| k.0.clone()),
        key_mode: key.map(|k| k.1),
    }
}
```

- [ ] **Step 2: Commit**

```bash
cd src-tauri && cargo build && cd ..
git add src-tauri/src/dsp/analysis.rs && git commit -m "feat(rust): BPM + key estimation via spectral-flux + Krumhansl profiles

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

Note: also `pub mod analysis;` in `src-tauri/src/dsp/mod.rs`.

---

## Task 3: CLAP embedding inference

**Files:**
- Create: `src-tauri/src/dsp/clap.rs`

- [ ] **Step 1: Implement**

Create `src-tauri/src/dsp/clap.rs`:
```rust
use crate::error::{AuraError, AuraResult};
use ndarray::Array2;
use ort::{session::Session, value::TensorRef};
use std::path::Path;

pub struct Clap {
    session: Session,
}

impl Clap {
    pub fn load(model: &Path) -> AuraResult<Self> {
        let session = Session::builder()
            .map_err(|e| AuraError::Api(format!("ort: {e}")))?
            .commit_from_file(model)
            .map_err(|e| AuraError::Api(format!("load: {e}")))?;
        Ok(Self { session })
    }

    pub fn embed(&mut self, audio_48000: &[f32]) -> AuraResult<Vec<f32>> {
        // LAION-CLAP audio encoder expects 48kHz mono, fixed length window (typically 10s).
        let target_len = 48000 * 10;
        let mut padded = audio_48000.to_vec();
        if padded.len() < target_len { padded.resize(target_len, 0.0); }
        else { padded.truncate(target_len); }
        let input = Array2::from_shape_vec((1, target_len), padded)
            .map_err(|e| AuraError::Api(format!("shape: {e}")))?;
        let outputs = self.session.run(ort::inputs![TensorRef::from_array_view(&input)
            .map_err(|e| AuraError::Api(format!("tensor: {e}")))?])
            .map_err(|e| AuraError::Api(format!("run: {e}")))?;
        let view = outputs[0].try_extract_tensor::<f32>().map_err(|e| AuraError::Api(format!("extract: {e}")))?;
        Ok(view.iter().copied().collect())
    }
}
```

- [ ] **Step 2: Build + commit**

```bash
cd src-tauri && cargo build && cd ..
git add src-tauri/src/dsp/clap.rs && git commit -m "feat(rust): CLAP audio embedding via ONNX

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

Add `pub mod clap;` to `dsp/mod.rs`.

---

## Task 4: Index command + folder scanning

**Files:**
- Create: `src-tauri/src/commands/library.rs`

- [ ] **Step 1: Implement**

Create `src-tauri/src/commands/library.rs`:
```rust
use crate::dsp::{analysis::features, clap::Clap, wav::decode_mono_22050};
use crate::error::{AuraError, AuraResult};
use crate::storage::db::{Db, SampleRow};
use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};
use uuid::Uuid;
use walkdir::WalkDir;

pub struct LibState {
    pub db: Db,
    pub clap: Mutex<Clap>,
}

#[derive(Debug, Deserialize)]
pub struct IndexFoldersReq { pub folders: Vec<String> }

#[derive(Debug, Serialize)]
pub struct IndexProgress { pub scanned: usize, pub indexed: usize, pub errors: usize }

#[tauri::command]
pub async fn index_folders(state: tauri::State<'_, LibState>, req: IndexFoldersReq) -> AuraResult<IndexProgress> {
    let mut scanned = 0usize;
    let mut indexed = 0usize;
    let mut errors = 0usize;
    let exts = ["wav", "aiff", "aif", "mp3", "flac"];

    for folder in req.folders {
        for entry in WalkDir::new(&folder).into_iter().filter_map(Result::ok) {
            if !entry.file_type().is_file() { continue; }
            let p = entry.path();
            let ext = p.extension().and_then(|s| s.to_str()).map(|s| s.to_lowercase()).unwrap_or_default();
            if !exts.contains(&ext.as_str()) { continue; }
            scanned += 1;
            match index_one(&state, p).await {
                Ok(_) => indexed += 1,
                Err(_) => errors += 1,
            }
        }
    }
    Ok(IndexProgress { scanned, indexed, errors })
}

async fn index_one(state: &tauri::State<'_, LibState>, path: &Path) -> AuraResult<()> {
    let bytes = std::fs::read(path).map_err(|e| AuraError::Api(format!("read: {e}")))?;
    let mono = decode_mono_22050(&bytes)?;
    let feats = features(&mono, 22050);
    // For CLAP we need 48k — resample
    let mono_48k = resample(&mono, 22050, 48000);
    let mut clap = state.clap.lock().map_err(|_| AuraError::Api("lock".into()))?;
    let emb = clap.embed(&mono_48k)?;
    drop(clap);
    let id = Uuid::new_v4().to_string();
    let row = SampleRow {
        id: id.clone(),
        path: path.to_string_lossy().to_string(),
        filename: path.file_name().and_then(|s| s.to_str()).unwrap_or("").to_string(),
        duration: feats.duration,
        sample_rate: 22050,
        bpm: feats.bpm,
        key_root: feats.key_root,
        key_mode: feats.key_mode,
        kind: None, tags: None,
        hash: None,
        indexed_at: SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs() as i64).unwrap_or(0),
    };
    state.db.insert_sample(&row)?;
    state.db.insert_embedding(&id, &emb)?;
    Ok(())
}

fn resample(input: &[f32], sr_in: u32, sr_out: u32) -> Vec<f32> {
    let ratio = sr_in as f64 / sr_out as f64;
    let len = ((input.len() as f64) / ratio).floor() as usize;
    (0..len).map(|i| {
        let src = i as f64 * ratio;
        let s0 = src.floor() as usize;
        let s1 = (s0 + 1).min(input.len() - 1);
        let f = (src - s0 as f64) as f32;
        input[s0] * (1.0 - f) + input[s1] * f
    }).collect()
}

#[derive(Debug, Deserialize)]
pub struct FindSampleReq { pub query: String, pub k: usize }

#[tauri::command]
pub async fn find_sample(state: tauri::State<'_, LibState>, req: FindSampleReq) -> AuraResult<Vec<SampleRow>> {
    // Text→CLAP would require a second text encoder ONNX. For v0.1, we use a simple text-tag search.
    // Future: load CLAP text encoder and call knn() with a real text embedding.
    let c = state.db.0.lock().map_err(|_| AuraError::Api("lock".into()))?;
    let pat = format!("%{}%", req.query.to_lowercase());
    let mut stmt = c.prepare("SELECT id, path, filename, duration, sample_rate, bpm, key_root, key_mode, kind, tags, hash, indexed_at FROM samples WHERE LOWER(filename) LIKE ? LIMIT ?")
        .map_err(|e| AuraError::Api(e.to_string()))?;
    let rows = stmt.query_map(rusqlite::params![pat, req.k as i64], |row| Ok(SampleRow {
        id: row.get(0)?, path: row.get(1)?, filename: row.get(2)?, duration: row.get(3)?,
        sample_rate: row.get(4)?, bpm: row.get(5)?, key_root: row.get(6)?, key_mode: row.get(7)?,
        kind: row.get(8)?, tags: row.get(9)?, hash: row.get(10)?, indexed_at: row.get(11)?,
    })).map_err(|e| AuraError::Api(e.to_string()))?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| AuraError::Api(e.to_string()))
}
```

Add `pub mod library;` to `commands/mod.rs`.

- [ ] **Step 2: Wire state in lib.rs**

In `src-tauri/src/lib.rs` setup closure:
```rust
let app_dir = app.path().app_data_dir().expect("app data dir");
std::fs::create_dir_all(&app_dir).ok();
let db = storage::db::Db::open(&app_dir.join("aura.db")).expect("open db");
let clap_path = app.path().resolve("resources/models/clap-audio.onnx", tauri::path::BaseDirectory::Resource).expect("clap path");
let clap = dsp::clap::Clap::load(&clap_path).expect("load clap");
app.manage(commands::library::LibState { db, clap: std::sync::Mutex::new(clap) });
```

And register:
```rust
.invoke_handler(tauri::generate_handler![
  commands::llm::llm_call,
  commands::capture::analyze_capture,
  commands::library::index_folders,
  commands::library::find_sample,
])
```

Add `mod storage;` to `lib.rs`.

- [ ] **Step 3: Build + commit**

```bash
cd src-tauri && cargo build && cd ..
git add -A && git commit -m "feat(rust): index_folders + find_sample commands

Walks folder, extracts BPM/key, embeds via CLAP, stores in sqlite-vec.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 5: findSample tool + frontend bridge

**Files:**
- Modify: `src/lib/bridge.ts`, `src/ir/tools.ts`

- [ ] **Step 1: Extend bridge**

Add to `src/lib/bridge.ts`:
```ts
export type SampleRow = {
  id: string; path: string; filename: string; duration: number; sample_rate: number;
  bpm: number | null; key_root: string | null; key_mode: string | null;
  kind: string | null; tags: string | null; hash: string | null; indexed_at: number;
};

export async function indexFolders(folders: string[]): Promise<{ scanned: number; indexed: number; errors: number }> {
  return invoke('index_folders', { req: { folders } });
}

export async function findSample(query: string, k: number = 8): Promise<SampleRow[]> {
  return invoke('find_sample', { req: { query, k } });
}
```

- [ ] **Step 2: Tool**

In `src/ir/tools.ts`:
```ts
{
  name: 'findSample',
  description: 'Search the user\'s indexed local samples for one matching the query. Returns up to k matches.',
  input_schema: {
    type: 'object',
    properties: { query: { type: 'string' }, k: { type: 'integer', default: 8 } },
    required: ['query'],
  },
},
```

And dispatch case (note: returns a value through a different mechanism than mutations — the chat agent invokes the bridge directly):
```ts
case 'findSample':
  // Handled by chat.ts; tool dispatcher here is a no-op so applyToolCall doesn't throw.
  return;
```

In `src/agent/chat.ts`, before calling `applyToolCall`, intercept `findSample`:
```ts
if (block.type === 'tool_use' && block.name === 'findSample') {
  const result = await findSample(String((block.input as any).query), Number((block.input as any).k ?? 8));
  // Append a tool_result back to the next turn — for v0.1, just include in assistant text
  assistantText += `\nFound ${result.length} samples: ${result.slice(0, 3).map((r) => r.filename).join(', ')}`;
  continue;
}
```

Add the import:
```ts
import { findSample } from '@/lib/bridge';
```

- [ ] **Step 3: Tests + commit**

(findSample needs real DB; mock via vi.mock in a test if needed, or skip.)

```bash
npm run typecheck
git add -A && git commit -m "feat: findSample tool — chat-driven local sample search

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 6: Sample browser UI (drawer)

**Files:**
- Create: `src/ui/SampleBrowser.tsx`

- [ ] **Step 1: Implement**

Create `src/ui/SampleBrowser.tsx`:
```tsx
import { useState } from 'react';
import { findSample, indexFolders, type SampleRow } from '@/lib/bridge';
import { open } from '@tauri-apps/plugin-dialog';

export function SampleBrowser({ onPick }: { onPick: (s: SampleRow) => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SampleRow[]>([]);
  const [status, setStatus] = useState<string>('');

  async function pickFolder() {
    const dir = await open({ directory: true, multiple: false });
    if (typeof dir === 'string') {
      setStatus('Indexing…');
      const r = await indexFolders([dir]);
      setStatus(`Indexed ${r.indexed}/${r.scanned} (${r.errors} errors)`);
    }
  }

  async function search() {
    const r = await findSample(query, 16);
    setResults(r);
  }

  return (
    <div className="p-3 bg-bg-1 border border-line rounded w-[320px] flex flex-col gap-2">
      <div className="flex gap-1">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && search()}
          placeholder="search samples…"
          className="flex-1 bg-bg-3 border border-line text-xs px-2 py-1.5 rounded text-text-1"
        />
        <button onClick={search} className="text-2xs px-2 py-1.5 bg-bg-3 border border-line rounded text-text-1">go</button>
      </div>
      <button onClick={pickFolder} className="text-2xs px-2 py-1.5 bg-bg-3 border border-line-strong rounded text-text-1 text-left">+ index folder…</button>
      {status && <div className="text-2xs text-text-4">{status}</div>}
      <div className="flex flex-col gap-1 max-h-64 overflow-y-auto">
        {results.map((r) => (
          <button key={r.id} onClick={() => onPick(r)} className="text-left px-2 py-1.5 bg-bg-3 border border-line rounded text-text-1 text-2xs hover:bg-bg-2">
            <div className="font-semibold truncate">{r.filename}</div>
            <div className="text-text-4">{r.bpm ? `${r.bpm.toFixed(0)} BPM · ` : ''}{r.key_root ?? ''} {r.key_mode ?? ''} · {r.duration.toFixed(1)}s</div>
          </button>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Tauri dialog plugin**

```bash
cd src-tauri && cargo add tauri-plugin-dialog && cd ..
npm install @tauri-apps/plugin-dialog
```

Register in `src-tauri/src/lib.rs`:
```rust
.plugin(tauri_plugin_dialog::init())
```

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat(ui): SampleBrowser drawer — index, search, pick

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 7: Drop sample → create sample track + clip

**Files:**
- Modify: `src/ui/App.tsx` to wire `onPick`

- [ ] **Step 1: Implement**

In `App.tsx`:
```tsx
function handleSamplePick(s: SampleRow) {
  const trackId = `t${useIRStore.getState().project.tracks.length + 1}`;
  applyToolCall({
    name: 'addTrack',
    input: { id: trackId, name: s.filename.slice(0, 16), kind: 'sample', color: '#3ddc97' },
  });
  applyToolCall({
    name: 'addClip',
    input: { trackId, id: `c${Date.now()}`, start: 0, length: Math.max(1, Math.ceil(s.duration / (60 / useIRStore.getState().project.meta.tempo))) , pattern: `s("${s.path}")` },
  });
}
```

Render `<SampleBrowser onPick={handleSamplePick} />` as a drawer triggered by a button in `Chat`'s composer area, or as a sidebar in v1.1. For MVP, render it under the chat above the composer.

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: sample-to-track flow — pick from browser → addTrack + addClip

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 8: Freesound API client (optional, gated by user key)

**Files:**
- Create: `src-tauri/src/commands/freesound.rs`

- [ ] **Step 1: Implement**

Create `src-tauri/src/commands/freesound.rs`:
```rust
use crate::error::{AuraError, AuraResult};
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct FreesoundReq { pub api_key: String, pub query: String, pub limit: usize }

#[derive(Debug, Serialize, Deserialize)]
pub struct FreesoundResult {
    pub id: i64,
    pub name: String,
    pub preview_hq: String,
    pub duration: f64,
    pub license: String,
}

#[tauri::command]
pub async fn freesound_search(req: FreesoundReq) -> AuraResult<Vec<FreesoundResult>> {
    if req.api_key.is_empty() { return Err(AuraError::Config("no Freesound key".into())); }
    let client = reqwest::Client::new();
    let resp = client.get("https://freesound.org/apiv2/search/text/")
        .query(&[("query", &req.query), ("page_size", &req.limit.to_string()), ("fields", &"id,name,duration,license,previews".to_string())])
        .header("Authorization", format!("Token {}", req.api_key))
        .send().await?;
    if !resp.status().is_success() {
        return Err(AuraError::Api(format!("freesound: {}", resp.status())));
    }
    let v: serde_json::Value = resp.json().await?;
    let arr = v.get("results").and_then(|r| r.as_array()).cloned().unwrap_or_default();
    Ok(arr.into_iter().filter_map(|r| {
        let id = r.get("id")?.as_i64()?;
        let name = r.get("name")?.as_str()?.to_string();
        let duration = r.get("duration")?.as_f64()?;
        let license = r.get("license")?.as_str()?.to_string();
        let preview = r.get("previews")?.get("preview-hq-mp3")?.as_str()?.to_string();
        Some(FreesoundResult { id, name, duration, license, preview_hq: preview })
    }).collect())
}
```

Register in `lib.rs` and `commands/mod.rs`.

- [ ] **Step 2: Commit**

```bash
cd src-tauri && cargo build && cd ..
git add -A && git commit -m "feat(rust): Freesound search (BYOK Freesound token)

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 9: Smoke test

- [ ] **Step 1: Run dev, manually:**
  - Click "+ index folder" → pick a folder with WAVs → wait → see counts
  - Search "kick" → list returns matches
  - Click a result → sample track + clip appears, plays back
  - In chat: "find a dusty snare" → findSample tool fires → assistant lists 3 matches

- [ ] **Step 2: Final commit**

```bash
git commit --allow-empty -m "milestone: sample library v0.1 — index, search, drop-to-track

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Self-Review

Spec coverage: §11 sample library ✓ (indexer, CLAP embeddings, sqlite-vec, Splice-folder-on-disk approach, optional Freesound).

Placeholder scan: `findSample` v0.1 uses filename LIKE search rather than text-encoder CLAP, explicitly noted as "future: load CLAP text encoder." Acceptable — actionable, not a TBD.

Type consistency: `SampleRow` shape consistent between Rust serialization and TS bridge type.

Deferred: CLAP text encoder for true semantic search; tag auto-classification (kick/snare/pad); waveform thumbnails in browser; drag-to-timeline.

---

*End of plan.*
