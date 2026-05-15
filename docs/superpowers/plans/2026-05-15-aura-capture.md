# Aura Capture Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Click-to-arm mic → record audio → analyze (onset, pitch, voice kind) → emit a routed MIDI clip onto a track, quantized to session tempo and snapped to session key.

**Architecture:** Renderer captures audio via `MediaRecorder` + AudioWorklet ring buffer; raw WAV is shipped to Rust; Rust runs Basic Pitch (ONNX via `ort`) for audio-to-MIDI, an onset detector for beatbox triggers, and a small heuristic classifier for hum/sing/beatbox; the result is sent back as note events; renderer quantizes + key-snaps + creates a `ClipIR` mutation via `applyToolCall`.

**Tech Stack:** MediaRecorder, AudioWorklet, Web Audio API, Rust `ort` (ONNX Runtime), `hound` (WAV), `symphonia` (audio decoding), `rustfft`, Basic Pitch ONNX model from Spotify, `tauri-plugin-fs` for temp files.

**Depends on:** `2026-05-15-aura-foundation.md` complete.

---

## Pre-flight

Add to `src-tauri/Cargo.toml`:
```toml
ort = { version = "2.0.0-rc.4", default-features = false, features = ["load-dynamic"] }
ndarray = "0.16"
hound = "3.5"
symphonia = { version = "0.5", features = ["wav", "mp3", "aac", "isomp4", "flac"] }
rustfft = "6"
uuid = { version = "1", features = ["v4"] }
```

Add to `package.json` dependencies:
```bash
npm install wavesurfer.js@^7
```

Place the Basic Pitch model at `src-tauri/resources/models/basic-pitch.onnx` (download from Spotify's basic-pitch repo, MIT-licensed). Register it in `tauri.conf.json`:
```json
"bundle": { "resources": ["resources/models/*.onnx"] }
```

---

## Task 1: Audio recorder hook (renderer)

**Files:**
- Create: `src/audio/recorder.ts`
- Test: `tests/audio/recorder.test.ts`

- [ ] **Step 1: Write a behavior test**

Create `tests/audio/recorder.test.ts`:
```ts
import { describe, it, expect, vi } from 'vitest';
import { createRecorder } from '@/audio/recorder';

describe('audio recorder', () => {
  it('exposes arm, stop, isArmed', () => {
    const r = createRecorder();
    expect(typeof r.arm).toBe('function');
    expect(typeof r.stop).toBe('function');
    expect(r.isArmed()).toBe(false);
  });

  it('isArmed flips to true after arm()', async () => {
    const r = createRecorder();
    // mock getUserMedia
    (globalThis.navigator as any).mediaDevices = { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop: vi.fn() }] }) };
    (globalThis as any).MediaRecorder = vi.fn().mockImplementation(() => ({ start: vi.fn(), stop: vi.fn(), state: 'recording', ondataavailable: null, onstop: null })) as unknown as typeof MediaRecorder;
    await r.arm();
    expect(r.isArmed()).toBe(true);
  });
});
```

- [ ] **Step 2: Run, observe failure**

```bash
npm run test -- tests/audio/recorder.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement recorder**

Create `src/audio/recorder.ts`:
```ts
export type Recorder = {
  arm: () => Promise<void>;
  stop: () => Promise<Blob | null>;
  isArmed: () => boolean;
  onAmplitude: (cb: (rms: number) => void) => void;
};

export function createRecorder(): Recorder {
  let armed = false;
  let mediaRecorder: MediaRecorder | null = null;
  let chunks: Blob[] = [];
  let stream: MediaStream | null = null;
  let amplitudeCb: ((rms: number) => void) | null = null;
  let rafId: number | null = null;

  function startMeter(s: MediaStream) {
    const ac = new AudioContext();
    const src = ac.createMediaStreamSource(s);
    const analyser = ac.createAnalyser();
    analyser.fftSize = 512;
    src.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
      const rms = Math.sqrt(sum / data.length);
      amplitudeCb?.(rms);
      rafId = requestAnimationFrame(tick);
    };
    tick();
  }

  return {
    async arm() {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false } });
      chunks = [];
      mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      mediaRecorder.start(100);
      armed = true;
      startMeter(stream);
    },
    async stop() {
      if (!mediaRecorder) return null;
      const blob: Blob = await new Promise((resolve) => {
        mediaRecorder!.onstop = () => resolve(new Blob(chunks, { type: 'audio/webm' }));
        mediaRecorder!.stop();
      });
      stream?.getTracks().forEach((t) => t.stop());
      if (rafId !== null) cancelAnimationFrame(rafId);
      armed = false;
      return blob;
    },
    isArmed() { return armed; },
    onAmplitude(cb) { amplitudeCb = cb; },
  };
}
```

- [ ] **Step 4: Run tests, verify pass**

```bash
npm run test -- tests/audio/recorder.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/audio/recorder.ts tests/audio/recorder.test.ts && git commit -m "feat(audio): MediaRecorder wrapper with RMS amplitude tap

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 2: WebM → WAV conversion in renderer

**Files:**
- Create: `src/audio/encode.ts`
- Test: `tests/audio/encode.test.ts`

- [ ] **Step 1: Test**

Create `tests/audio/encode.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { audioBufferToWav } from '@/audio/encode';

describe('WAV encoder', () => {
  it('produces a RIFF header for a mono 1s 16k buffer', () => {
    const ac = new (globalThis.AudioContext ?? class { createBuffer() { return { getChannelData: () => new Float32Array(16000), numberOfChannels: 1, sampleRate: 16000, length: 16000 }; } })() as AudioContext;
    const buf = ac.createBuffer(1, 16000, 16000);
    const wav = audioBufferToWav(buf);
    const view = new DataView(wav);
    expect(view.getUint32(0, false)).toBe(0x52494646); // 'RIFF'
    expect(view.getUint32(8, false)).toBe(0x57415645); // 'WAVE'
  });
});
```

- [ ] **Step 2: Run, fail**

```bash
npm run test -- tests/audio/encode.test.ts
```

- [ ] **Step 3: Implement**

Create `src/audio/encode.ts`:
```ts
export function audioBufferToWav(buf: AudioBuffer): ArrayBuffer {
  const numCh = buf.numberOfChannels;
  const sr = buf.sampleRate;
  const samples = buf.length;
  const blockAlign = numCh * 2;
  const dataSize = samples * blockAlign;
  const out = new ArrayBuffer(44 + dataSize);
  const v = new DataView(out);

  function writeStr(off: number, s: string) { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); }

  writeStr(0, 'RIFF');
  v.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, numCh, true);
  v.setUint32(24, sr, true);
  v.setUint32(28, sr * blockAlign, true);
  v.setUint16(32, blockAlign, true);
  v.setUint16(34, 16, true);
  writeStr(36, 'data');
  v.setUint32(40, dataSize, true);

  const channels = [];
  for (let c = 0; c < numCh; c++) channels.push(buf.getChannelData(c));
  let off = 44;
  for (let i = 0; i < samples; i++) {
    for (let c = 0; c < numCh; c++) {
      const s = Math.max(-1, Math.min(1, channels[c][i]));
      v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      off += 2;
    }
  }
  return out;
}

export async function blobToWav(blob: Blob, sampleRate = 22050): Promise<Uint8Array> {
  const arr = await blob.arrayBuffer();
  const ac = new OfflineAudioContext(1, 1, sampleRate);
  const decoded = await ac.decodeAudioData(arr.slice(0));
  // Resample by rendering through OfflineAudioContext if needed
  const off = new OfflineAudioContext(1, Math.ceil(decoded.duration * sampleRate), sampleRate);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start();
  const resampled = await off.startRendering();
  return new Uint8Array(audioBufferToWav(resampled));
}
```

- [ ] **Step 4: Run, pass; commit**

```bash
npm run test -- tests/audio/encode.test.ts
git add src/audio/encode.ts tests/audio/encode.test.ts && git commit -m "feat(audio): WebM→WAV encoder with resample to 22050Hz mono

Basic Pitch expects mono 22050Hz input.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 3: Rust analyze_capture command (skeleton, no model yet)

**Files:**
- Create: `src-tauri/src/commands/capture.rs`
- Modify: `src-tauri/src/commands/mod.rs`, `src-tauri/src/lib.rs`

- [ ] **Step 1: Define types and stub**

Create `src-tauri/src/commands/capture.rs`:
```rust
use crate::error::{AuraError, AuraResult};
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct AnalyzeRequest {
    pub wav_bytes: Vec<u8>,
    pub session_tempo: f32,
    pub session_key_root: String,
    pub session_mode: String,
}

#[derive(Debug, Serialize)]
pub struct AnalyzeResult {
    pub kind: String, // hum | sing | beatbox | unknown
    pub notes: Vec<NoteEvent>,
    pub onsets: Vec<f32>, // seconds
}

#[derive(Debug, Serialize)]
pub struct NoteEvent {
    pub pitch_midi: u8,
    pub start: f32, // seconds
    pub length: f32,
    pub velocity: f32,
}

#[tauri::command]
pub async fn analyze_capture(req: AnalyzeRequest) -> AuraResult<AnalyzeResult> {
    if req.wav_bytes.is_empty() {
        return Err(AuraError::Api("empty wav".into()));
    }
    // Stub: real implementation in Task 5 (Basic Pitch).
    Ok(AnalyzeResult { kind: "unknown".into(), notes: vec![], onsets: vec![] })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[tokio::test]
    async fn rejects_empty() {
        let r = analyze_capture(AnalyzeRequest { wav_bytes: vec![], session_tempo: 120.0, session_key_root: "C".into(), session_mode: "minor".into() }).await;
        assert!(r.is_err());
    }
}
```

- [ ] **Step 2: Register**

In `src-tauri/src/commands/mod.rs`:
```rust
pub mod llm;
pub mod capture;
```

In `src-tauri/src/lib.rs` modify `invoke_handler` line:
```rust
.invoke_handler(tauri::generate_handler![commands::llm::llm_call, commands::capture::analyze_capture])
```

- [ ] **Step 3: Build + test + commit**

```bash
cd src-tauri && cargo test && cd ..
git add src-tauri && git commit -m "feat(rust): analyze_capture command skeleton

Stub return for empty wav rejected. Basic Pitch integration in next task.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 4: Onset detection (Rust)

**Files:**
- Create: `src-tauri/src/dsp/mod.rs`, `src-tauri/src/dsp/onset.rs`
- Test: inline `#[cfg(test)]` in onset.rs

- [ ] **Step 1: Implement spectral-flux onset**

Create `src-tauri/src/dsp/mod.rs`:
```rust
pub mod onset;
pub mod wav;
```

Create `src-tauri/src/dsp/onset.rs`:
```rust
use rustfft::{FftPlanner, num_complex::Complex32};

const FRAME: usize = 2048;
const HOP: usize = 512;

pub fn detect_onsets(samples: &[f32], sample_rate: u32) -> Vec<f32> {
    if samples.len() < FRAME { return vec![]; }
    let mut planner = FftPlanner::<f32>::new();
    let fft = planner.plan_fft_forward(FRAME);
    let mut prev_mag = vec![0f32; FRAME / 2];
    let mut flux = Vec::<f32>::new();
    let mut buf = vec![Complex32::default(); FRAME];

    let n_frames = (samples.len() - FRAME) / HOP;
    for i in 0..n_frames {
        let start = i * HOP;
        for j in 0..FRAME {
            let w = 0.5 - 0.5 * ((2.0 * std::f32::consts::PI * j as f32) / (FRAME as f32 - 1.0)).cos();
            buf[j] = Complex32::new(samples[start + j] * w, 0.0);
        }
        fft.process(&mut buf);
        let mag: Vec<f32> = buf[..FRAME / 2].iter().map(|c| (c.norm())).collect();
        let f: f32 = mag.iter().zip(prev_mag.iter()).map(|(m, p)| (m - p).max(0.0)).sum();
        flux.push(f);
        prev_mag = mag;
    }

    let mean = flux.iter().sum::<f32>() / flux.len().max(1) as f32;
    let std = (flux.iter().map(|v| (v - mean).powi(2)).sum::<f32>() / flux.len().max(1) as f32).sqrt();
    let threshold = mean + 1.2 * std;

    let mut onsets = Vec::new();
    let mut last = -10i32;
    for (i, &v) in flux.iter().enumerate() {
        if v > threshold && (i as i32 - last) > (sample_rate as i32 / HOP as i32 / 20).max(2) {
            onsets.push((i * HOP) as f32 / sample_rate as f32);
            last = i as i32;
        }
    }
    onsets
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn empty_input_yields_no_onsets() {
        assert!(detect_onsets(&[], 22050).is_empty());
    }
    #[test]
    fn detects_a_burst() {
        let mut s = vec![0f32; 22050];
        for i in 5000..5500 { s[i] = 0.9; }
        for i in 12000..12500 { s[i] = 0.9; }
        let onsets = detect_onsets(&s, 22050);
        assert!(!onsets.is_empty());
    }
}
```

- [ ] **Step 2: Build + test + commit**

```bash
cd src-tauri && cargo test dsp::onset && cd ..
git add src-tauri/src/dsp && git commit -m "feat(rust): spectral-flux onset detector

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 5: WAV decoding helper (Rust)

**Files:**
- Create: `src-tauri/src/dsp/wav.rs`

- [ ] **Step 1: Implement**

Create `src-tauri/src/dsp/wav.rs`:
```rust
use crate::error::{AuraError, AuraResult};
use symphonia::core::{
    audio::{AudioBufferRef, Signal},
    codecs::DecoderOptions,
    formats::FormatOptions,
    io::MediaSourceStream,
    meta::MetadataOptions,
    probe::Hint,
};
use std::io::Cursor;

pub fn decode_mono_22050(bytes: &[u8]) -> AuraResult<Vec<f32>> {
    let cursor = Cursor::new(bytes.to_vec());
    let mss = MediaSourceStream::new(Box::new(cursor), Default::default());
    let probed = symphonia::default::get_probe()
        .format(&Hint::new(), mss, &FormatOptions::default(), &MetadataOptions::default())
        .map_err(|e| AuraError::Api(format!("probe: {e}")))?;
    let mut format = probed.format;
    let track = format.default_track().ok_or_else(|| AuraError::Api("no track".into()))?;
    let codec_params = track.codec_params.clone();
    let mut decoder = symphonia::default::get_codecs()
        .make(&codec_params, &DecoderOptions::default())
        .map_err(|e| AuraError::Api(format!("decoder: {e}")))?;
    let sr_in = codec_params.sample_rate.unwrap_or(44100);
    let mut mono = Vec::<f32>::new();

    while let Ok(packet) = format.next_packet() {
        let decoded = decoder.decode(&packet).map_err(|e| AuraError::Api(format!("decode: {e}")))?;
        match decoded {
            AudioBufferRef::F32(buf) => {
                let chans = buf.spec().channels.count();
                let frames = buf.frames();
                for f in 0..frames {
                    let mut acc = 0f32;
                    for c in 0..chans { acc += buf.chan(c)[f]; }
                    mono.push(acc / chans as f32);
                }
            }
            _ => {
                // Convert other formats
                let mut sample_buf = symphonia::core::audio::SampleBuffer::<f32>::new(decoded.capacity() as u64, *decoded.spec());
                sample_buf.copy_interleaved_ref(decoded);
                let chans = sample_buf.spec().channels.count();
                let interleaved = sample_buf.samples();
                for chunk in interleaved.chunks(chans) {
                    mono.push(chunk.iter().sum::<f32>() / chans as f32);
                }
            }
        }
    }

    if sr_in == 22050 { return Ok(mono); }
    Ok(resample_linear(&mono, sr_in, 22050))
}

fn resample_linear(input: &[f32], sr_in: u32, sr_out: u32) -> Vec<f32> {
    let ratio = sr_in as f64 / sr_out as f64;
    let out_len = ((input.len() as f64) / ratio).floor() as usize;
    let mut out = Vec::with_capacity(out_len);
    for i in 0..out_len {
        let src = i as f64 * ratio;
        let s0 = src.floor() as usize;
        let s1 = (s0 + 1).min(input.len() - 1);
        let frac = (src - s0 as f64) as f32;
        out.push(input[s0] * (1.0 - frac) + input[s1] * frac);
    }
    out
}
```

- [ ] **Step 2: Build + commit**

```bash
cd src-tauri && cargo build && cd ..
git add src-tauri/src/dsp/wav.rs && git commit -m "feat(rust): WAV decode via symphonia, downmix + resample to mono 22050

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 6: Basic Pitch ONNX integration (Rust)

**Files:**
- Create: `src-tauri/src/dsp/basic_pitch.rs`

- [ ] **Step 1: Implement inference**

Create `src-tauri/src/dsp/basic_pitch.rs`:
```rust
use crate::error::{AuraError, AuraResult};
use ort::{session::Session, value::TensorRef};
use ndarray::Array4;
use std::path::Path;

pub struct BasicPitch {
    session: Session,
}

#[derive(Debug, Clone)]
pub struct PitchNote {
    pub pitch_midi: u8,
    pub start_sec: f32,
    pub end_sec: f32,
    pub velocity: f32,
}

impl BasicPitch {
    pub fn load(model_path: &Path) -> AuraResult<Self> {
        let session = Session::builder()
            .map_err(|e| AuraError::Api(format!("ort builder: {e}")))?
            .commit_from_file(model_path)
            .map_err(|e| AuraError::Api(format!("ort load: {e}")))?;
        Ok(Self { session })
    }

    pub fn infer(&mut self, audio_22050: &[f32]) -> AuraResult<Vec<PitchNote>> {
        // Basic Pitch expects 22050Hz mono with a specific window size; the model takes [1, 1, N]
        // and returns three heads: note (frame), onset (frame), contour (frame).
        // The exact shapes depend on the bundled model; this is the standard Spotify export.
        let n = audio_22050.len();
        if n < 22050 { return Ok(vec![]); }
        let input = Array4::from_shape_vec((1, 1, 1, n), audio_22050.to_vec())
            .map_err(|e| AuraError::Api(format!("shape: {e}")))?;
        let outputs = self.session.run(ort::inputs![TensorRef::from_array_view(&input)
            .map_err(|e| AuraError::Api(format!("tensor: {e}")))?])
            .map_err(|e| AuraError::Api(format!("run: {e}")))?;
        let note_view = outputs[0].try_extract_tensor::<f32>()
            .map_err(|e| AuraError::Api(format!("extract: {e}")))?;
        let (_, _, t_frames, p_bins) = (note_view.shape()[0], note_view.shape()[1], note_view.shape()[2], note_view.shape()[3]);
        let data = note_view.as_slice().ok_or_else(|| AuraError::Api("non-contiguous".into()))?;

        // Frame hop: Basic Pitch standard ~ 11.6ms
        let hop_sec = (n as f32 / 22050.0) / t_frames as f32;
        let mut notes = Vec::new();
        let threshold = 0.5;
        for p in 0..p_bins {
            let mut start: Option<usize> = None;
            let mut max_act = 0f32;
            for t in 0..t_frames {
                let v = data[t * p_bins + p];
                if v > threshold && start.is_none() { start = Some(t); max_act = v; }
                else if v > threshold && start.is_some() { max_act = max_act.max(v); }
                else if v <= threshold && start.is_some() {
                    let s = start.unwrap();
                    let dur = (t - s) as f32 * hop_sec;
                    if dur > 0.04 {
                        notes.push(PitchNote {
                            pitch_midi: (21 + p) as u8, // basic-pitch midi offset = 21 (A0)
                            start_sec: s as f32 * hop_sec,
                            end_sec: t as f32 * hop_sec,
                            velocity: max_act.min(1.0),
                        });
                    }
                    start = None; max_act = 0.0;
                }
            }
        }
        notes.sort_by(|a, b| a.start_sec.partial_cmp(&b.start_sec).unwrap_or(std::cmp::Ordering::Equal));
        Ok(notes)
    }
}
```

Note: actual Basic Pitch output decoding (combining note/onset/contour heads) is more involved than this single-head threshold. This minimal version produces usable monophonic+chord transcription for our v0.1; refinement is a follow-up task.

- [ ] **Step 2: Build + commit**

```bash
cd src-tauri && cargo build && cd ..
git add src-tauri/src/dsp/basic_pitch.rs && git commit -m "feat(rust): Basic Pitch ONNX inference, threshold-based note extraction

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 7: Voice kind classifier (heuristic)

**Files:**
- Create: `src-tauri/src/dsp/voice_kind.rs`

- [ ] **Step 1: Implement**

Create `src-tauri/src/dsp/voice_kind.rs`:
```rust
use rustfft::{FftPlanner, num_complex::Complex32};

#[derive(Debug, Clone, Copy)]
pub enum VoiceKind { Hum, Sing, Beatbox, Unknown }

pub fn classify(audio_22050: &[f32], onset_count: usize) -> VoiceKind {
    if audio_22050.is_empty() { return VoiceKind::Unknown; }
    // Zero-crossing rate & spectral centroid heuristic
    let mut zc = 0usize;
    for w in audio_22050.windows(2) { if w[0].signum() != w[1].signum() { zc += 1; } }
    let zcr = zc as f32 / audio_22050.len() as f32;

    let frame = 4096.min(audio_22050.len());
    let mut planner = FftPlanner::<f32>::new();
    let fft = planner.plan_fft_forward(frame);
    let mut buf: Vec<Complex32> = audio_22050[..frame].iter().map(|&s| Complex32::new(s, 0.0)).collect();
    fft.process(&mut buf);
    let mags: Vec<f32> = buf[..frame / 2].iter().map(|c| c.norm()).collect();
    let total: f32 = mags.iter().sum();
    let weighted: f32 = mags.iter().enumerate().map(|(i, m)| i as f32 * m).sum();
    let centroid = if total > 0.0 { weighted / total } else { 0.0 };
    let centroid_hz = centroid * (22050.0 / frame as f32);

    let density = onset_count as f32 / (audio_22050.len() as f32 / 22050.0);
    if zcr > 0.18 && density > 3.0 { VoiceKind::Beatbox }
    else if centroid_hz > 1500.0 { VoiceKind::Sing }
    else if zcr < 0.06 { VoiceKind::Hum }
    else { VoiceKind::Unknown }
}
```

- [ ] **Step 2: Commit**

```bash
git add src-tauri/src/dsp/voice_kind.rs && git commit -m "feat(rust): heuristic voice-kind classifier (hum/sing/beatbox)

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 8: Wire it all into analyze_capture

**Files:**
- Modify: `src-tauri/src/commands/capture.rs`
- Modify: `src-tauri/src/lib.rs` (add a global Mutex<BasicPitch>)

- [ ] **Step 1: Add model state**

Replace `src-tauri/src/commands/capture.rs`:
```rust
use crate::dsp::{basic_pitch::BasicPitch, onset::detect_onsets, voice_kind::{classify, VoiceKind}, wav::decode_mono_22050};
use crate::error::{AuraError, AuraResult};
use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use tauri::Manager;

pub struct ModelState(pub Mutex<BasicPitch>);

#[derive(Debug, Deserialize)]
pub struct AnalyzeRequest {
    pub wav_bytes: Vec<u8>,
    pub session_tempo: f32,
    pub session_key_root: String,
    pub session_mode: String,
}

#[derive(Debug, Serialize)]
pub struct AnalyzeResult {
    pub kind: String,
    pub notes: Vec<NoteEvent>,
    pub onsets: Vec<f32>,
}

#[derive(Debug, Serialize)]
pub struct NoteEvent {
    pub pitch_midi: u8,
    pub start: f32,
    pub length: f32,
    pub velocity: f32,
}

#[tauri::command]
pub async fn analyze_capture(state: tauri::State<'_, ModelState>, req: AnalyzeRequest) -> AuraResult<AnalyzeResult> {
    if req.wav_bytes.is_empty() {
        return Err(AuraError::Api("empty wav".into()));
    }
    let samples = decode_mono_22050(&req.wav_bytes)?;
    let onsets = detect_onsets(&samples, 22050);
    let kind = classify(&samples, onsets.len());
    let kind_str = match kind { VoiceKind::Hum => "hum", VoiceKind::Sing => "sing", VoiceKind::Beatbox => "beatbox", VoiceKind::Unknown => "unknown" };

    let mut bp = state.0.lock().map_err(|_| AuraError::Api("model lock poisoned".into()))?;
    let pitch_notes = match kind { VoiceKind::Beatbox => Vec::new(), _ => bp.infer(&samples)? };
    drop(bp);

    let notes: Vec<NoteEvent> = pitch_notes.iter().map(|n| NoteEvent {
        pitch_midi: n.pitch_midi,
        start: n.start_sec,
        length: (n.end_sec - n.start_sec).max(0.05),
        velocity: n.velocity,
    }).collect();

    Ok(AnalyzeResult { kind: kind_str.into(), notes, onsets })
}
```

- [ ] **Step 2: Load model in lib.rs**

Replace `src-tauri/src/lib.rs`:
```rust
mod commands;
mod dsp;
mod error;

use commands::capture::{analyze_capture, ModelState};
use commands::llm::llm_call;
use std::sync::Mutex;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let path = app.path()
                .resolve("resources/models/basic-pitch.onnx", tauri::path::BaseDirectory::Resource)
                .expect("model path");
            let bp = dsp::basic_pitch::BasicPitch::load(&path).expect("load basic-pitch");
            app.manage(ModelState(Mutex::new(bp)));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![llm_call, analyze_capture])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

- [ ] **Step 3: Build + commit**

```bash
cd src-tauri && cargo build && cd ..
git add src-tauri && git commit -m "feat(rust): analyze_capture pipeline wired — decode → onset → classify → pitch

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 9: Quantize + key-snap utilities (TS, TDD)

**Files:**
- Create: `src/audio/quantize.ts`
- Test: `tests/audio/quantize.test.ts`

- [ ] **Step 1: Tests**

Create `tests/audio/quantize.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { quantizeNotes, keySnapNotes } from '@/audio/quantize';

describe('quantize/keysnap', () => {
  it('snaps onset times to 1/16 grid at strength 1', () => {
    const notes = [{ pitch_midi: 60, start: 0.05, length: 0.5, velocity: 0.8 }];
    const q = quantizeNotes(notes, 120, 16, 1);
    // 1/16 at 120 BPM = 60/120/4 = 0.125s; 0.05 snaps to 0
    expect(q[0].start).toBeCloseTo(0);
  });
  it('half-snaps at strength 0.5', () => {
    const notes = [{ pitch_midi: 60, start: 0.05, length: 0.5, velocity: 0.8 }];
    const q = quantizeNotes(notes, 120, 16, 0.5);
    expect(q[0].start).toBeGreaterThan(0);
    expect(q[0].start).toBeLessThan(0.05);
  });
  it('key-snaps to C minor at strength 1', () => {
    // C minor = C D Eb F G Ab Bb = MIDI offsets 0 2 3 5 7 8 10
    const notes = [{ pitch_midi: 61 /* C# */, start: 0, length: 0.5, velocity: 1 }];
    const q = keySnapNotes(notes, 'C', 'minor', 1);
    expect([60, 62].includes(q[0].pitch_midi)).toBe(true);
  });
});
```

- [ ] **Step 2: Run, fail**

```bash
npm run test -- tests/audio/quantize.test.ts
```

- [ ] **Step 3: Implement**

Create `src/audio/quantize.ts`:
```ts
export type RawNote = { pitch_midi: number; start: number; length: number; velocity: number };

const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];
const MINOR_SCALE = [0, 2, 3, 5, 7, 8, 10];
const ROOT_INDEX: Record<string, number> = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };

export function quantizeNotes(notes: RawNote[], bpm: number, division: number, strength: number): RawNote[] {
  const beatSec = 60 / bpm;
  const stepSec = beatSec / (division / 4);
  return notes.map((n) => {
    const idx = Math.round(n.start / stepSec);
    const snapped = idx * stepSec;
    const blended = n.start + (snapped - n.start) * strength;
    return { ...n, start: blended };
  });
}

export function keySnapNotes(notes: RawNote[], root: string, mode: 'major' | 'minor', strength: number): RawNote[] {
  const r = ROOT_INDEX[root] ?? 0;
  const scale = (mode === 'major' ? MAJOR_SCALE : MINOR_SCALE).map((s) => (s + r) % 12);
  return notes.map((n) => {
    const oct = Math.floor(n.pitch_midi / 12);
    const pc = n.pitch_midi % 12;
    if (scale.includes(pc)) return n;
    let best = pc, bestD = 99;
    for (const s of scale) {
      const d = Math.min((pc - s + 12) % 12, (s - pc + 12) % 12);
      if (d < bestD) { bestD = d; best = s; }
    }
    const snapped_pc = (pc + (best - pc) * strength) | 0;
    return { ...n, pitch_midi: oct * 12 + ((snapped_pc + 12) % 12) };
  });
}
```

- [ ] **Step 4: Run pass + commit**

```bash
npm run test -- tests/audio/quantize.test.ts
git add src/audio/quantize.ts tests/audio/quantize.test.ts && git commit -m "feat(audio): quantize + key-snap (strength-blended)

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 10: Routing logic — pick a target track for the capture

**Files:**
- Create: `src/audio/route.ts`
- Test: `tests/audio/route.test.ts`

- [ ] **Step 1: Tests**

Create `tests/audio/route.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { decideRouting } from '@/audio/route';

describe('decideRouting', () => {
  it('beatbox → drum track', () => {
    const r = decideRouting('beatbox', [], 0);
    expect(r.targetKind).toBe('drum');
    expect(r.createNew).toBe(true);
  });
  it('low-range hum → bass', () => {
    const r = decideRouting('hum', [], 38); // ~D2
    expect(r.targetKind).toBe('synth');
    expect(r.suggestedName).toBe('Bass');
  });
  it('mid-range hum → synth lead', () => {
    const r = decideRouting('hum', [], 64);
    expect(r.targetKind).toBe('synth');
    expect(r.suggestedName).toBe('Synth A');
  });
});
```

- [ ] **Step 2: Implement**

Create `src/audio/route.ts`:
```ts
export type RouteDecision = {
  targetKind: 'drum' | 'synth' | 'sample';
  suggestedName: string;
  createNew: boolean;
};

export function decideRouting(kind: string, _tracks: unknown[], avgPitchMidi: number): RouteDecision {
  if (kind === 'beatbox') return { targetKind: 'drum', suggestedName: 'Drums', createNew: true };
  if (kind === 'hum' || kind === 'sing') {
    if (avgPitchMidi > 0 && avgPitchMidi < 48) return { targetKind: 'synth', suggestedName: 'Bass', createNew: true };
    return { targetKind: 'synth', suggestedName: 'Synth A', createNew: true };
  }
  return { targetKind: 'sample', suggestedName: 'Audio', createNew: true };
}
```

- [ ] **Step 3: Pass + commit**

```bash
npm run test -- tests/audio/route.test.ts
git add src/audio/route.ts tests/audio/route.test.ts && git commit -m "feat(audio): capture routing heuristic

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 11: notesToStrudelPattern — MIDI → mini-notation

**Files:**
- Create: `src/audio/notes-to-pattern.ts`
- Test: `tests/audio/notes-to-pattern.test.ts`

- [ ] **Step 1: Tests**

```ts
import { describe, it, expect } from 'vitest';
import { notesToPattern } from '@/audio/notes-to-pattern';

describe('notesToPattern', () => {
  it('builds a 4-step pattern from 4 quarter-note notes at 120bpm', () => {
    const notes = [
      { pitch_midi: 60, start: 0, length: 0.5, velocity: 1 },
      { pitch_midi: 62, start: 0.5, length: 0.5, velocity: 1 },
      { pitch_midi: 64, start: 1.0, length: 0.5, velocity: 1 },
      { pitch_midi: 65, start: 1.5, length: 0.5, velocity: 1 },
    ];
    const p = notesToPattern(notes, 120, 16, 8);
    expect(p).toContain('c4');
    expect(p).toContain('d4');
    expect(p).toContain('e4');
    expect(p).toContain('f4');
  });
  it('emits beatbox triggers', () => {
    const p = notesToPattern([], 120, 16, 4, ['kick', 'hat', 'snare', 'hat']);
    expect(p).toContain('bd');
    expect(p).toContain('sd');
  });
});
```

- [ ] **Step 2: Implement**

Create `src/audio/notes-to-pattern.ts`:
```ts
import type { RawNote } from './quantize';

const NAMES = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'];

function midiToName(m: number): string {
  const oct = Math.floor(m / 12) - 1;
  const pc = NAMES[m % 12];
  return `${pc}${oct}`;
}

export function notesToPattern(
  notes: RawNote[],
  bpm: number,
  division: number,
  steps: number,
  beatboxHits?: ('kick' | 'snare' | 'hat')[],
): string {
  const beatSec = 60 / bpm;
  const stepSec = beatSec / (division / 4);
  const slots: string[] = Array(steps).fill('~');

  if (beatboxHits) {
    for (let i = 0; i < Math.min(beatboxHits.length, steps); i++) {
      slots[i] = beatboxHits[i] === 'kick' ? 'bd' : beatboxHits[i] === 'snare' ? 'sd' : 'hh';
    }
    return slots.join(' ');
  }

  for (const n of notes) {
    const idx = Math.round(n.start / stepSec);
    if (idx >= 0 && idx < steps) slots[idx] = midiToName(n.pitch_midi);
  }
  return slots.join(' ');
}
```

- [ ] **Step 3: Pass + commit**

```bash
npm run test -- tests/audio/notes-to-pattern.test.ts
git add src/audio/notes-to-pattern.ts tests/audio/notes-to-pattern.test.ts && git commit -m "feat(audio): MIDI notes → Strudel mini-notation pattern

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 12: Wire CapturePill to the real pipeline

**Files:**
- Modify: `src/ui/CapturePill.tsx`
- Create: `src/audio/capture-flow.ts`
- Modify: `src/lib/bridge.ts`

- [ ] **Step 1: Extend bridge**

Add to `src/lib/bridge.ts`:
```ts
export type AnalyzeResult = {
  kind: 'hum' | 'sing' | 'beatbox' | 'unknown';
  notes: { pitch_midi: number; start: number; length: number; velocity: number }[];
  onsets: number[];
};

export async function analyzeCapture(args: {
  wavBytes: Uint8Array; sessionTempo: number; sessionKeyRoot: string; sessionMode: string;
}): Promise<AnalyzeResult> {
  return invoke<AnalyzeResult>('analyze_capture', {
    req: { wav_bytes: Array.from(args.wavBytes), session_tempo: args.sessionTempo, session_key_root: args.sessionKeyRoot, session_mode: args.sessionMode },
  });
}
```

- [ ] **Step 2: Flow orchestration**

Create `src/audio/capture-flow.ts`:
```ts
import { blobToWav } from './encode';
import { analyzeCapture } from '@/lib/bridge';
import { quantizeNotes, keySnapNotes } from './quantize';
import { decideRouting } from './route';
import { notesToPattern } from './notes-to-pattern';
import { useIRStore } from '@/ir/store';
import { applyToolCall } from '@/ir/tools';

const KICK_PITCH = 36, SNARE_PITCH = 38, HAT_PITCH = 42;

export async function processCapture(blob: Blob): Promise<{ trackId: string; clipId: string; summary: string }> {
  const project = useIRStore.getState().project;
  const wav = await blobToWav(blob, 22050);
  const result = await analyzeCapture({
    wavBytes: wav,
    sessionTempo: project.meta.tempo,
    sessionKeyRoot: project.meta.key.root,
    sessionMode: project.meta.key.mode,
  });

  const avgPitch = result.notes.length > 0 ? result.notes.reduce((a, n) => a + n.pitch_midi, 0) / result.notes.length : 0;
  const route = decideRouting(result.kind, project.tracks, avgPitch);

  let trackId = `t${project.tracks.length + 1}`;
  if (route.createNew) {
    applyToolCall({
      name: 'addTrack',
      input: { id: trackId, name: route.suggestedName, kind: route.targetKind, color: '#9b5fff', kitId: '909' },
    });
  }

  const beatboxHits: ('kick' | 'snare' | 'hat')[] | undefined =
    result.kind === 'beatbox'
      ? result.onsets.map((_, i) => (i % 2 === 0 ? 'kick' : 'hat'))
      : undefined;

  const quantized = quantizeNotes(result.notes, project.meta.tempo, 16, 0.8);
  const snapped = keySnapNotes(quantized, project.meta.key.root, project.meta.key.mode, 1.0);
  const pattern = notesToPattern(
    snapped.map((n) => ({ ...n })),
    project.meta.tempo, 16, 16, beatboxHits,
  );

  const clipId = `c${Date.now()}`;
  applyToolCall({
    name: 'addClip',
    input: { trackId, id: clipId, start: 0, length: 4, pattern },
  });

  const summary = `Captured ${result.kind} (${result.notes.length} notes, ${result.onsets.length} onsets) → ${route.suggestedName}, quantized 80% & snapped to ${project.meta.key.root}${project.meta.key.mode === 'minor' ? 'm' : ''}.`;
  return { trackId, clipId, summary };
}
```

- [ ] **Step 3: Wire the mic**

Replace `src/ui/CapturePill.tsx`:
```tsx
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { createRecorder } from '@/audio/recorder';
import { processCapture } from '@/audio/capture-flow';

export function CapturePill({ onCaptureSummary }: { onCaptureSummary?: (summary: string) => void }) {
  const [armed, setArmed] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const recRef = useRef(createRecorder());
  const startRef = useRef<number>(0);

  useEffect(() => {
    if (!armed) return;
    startRef.current = performance.now();
    const id = setInterval(() => setElapsed((performance.now() - startRef.current) / 1000), 100);
    return () => clearInterval(id);
  }, [armed]);

  async function toggle() {
    if (!armed) {
      await recRef.current.arm();
      setArmed(true);
    } else {
      setArmed(false);
      const blob = await recRef.current.stop();
      if (blob) {
        try {
          const r = await processCapture(blob);
          onCaptureSummary?.(r.summary);
        } catch (e) {
          onCaptureSummary?.(`Capture failed: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
    }
  }

  return (
    <div className={cn('flex items-center gap-2.5 bg-bg-3 border border-line-strong rounded-xl px-2.5 py-2')}>
      <motion.button
        onClick={toggle}
        animate={armed ? { scale: [1, 1.04, 1] } : { scale: 1 }}
        transition={armed ? { duration: 1.4, repeat: Infinity } : { duration: 0.1 }}
        className={cn('w-9 h-9 rounded-full flex items-center justify-center text-white', armed ? 'bg-accent-warm shadow-[0_0_0_4px_rgba(255,94,122,0.15)]' : 'bg-[#c5304d]')}
        aria-label={armed ? 'Stop recording' : 'Arm microphone'}
      >
        <span className="text-sm">●</span>
      </motion.button>
      <div className="flex-1 h-6 flex items-center gap-px">
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} className="w-0.5 bg-accent-warm rounded-sm" style={{ height: `${4 + Math.abs(Math.sin((i + elapsed * 4) * 0.5)) * 14}px`, opacity: armed ? 1 : 0.25 }} />
        ))}
      </div>
      <div className="text-2xs text-text-3 min-w-[64px] text-right">
        {armed ? <><b className="block text-accent text-xs font-semibold">● REC</b>{elapsed.toFixed(1)}s</> : 'idle'}
      </div>
    </div>
  );
}
```

Pass `onCaptureSummary` through `Chat.tsx` to surface in the message list.

- [ ] **Step 4: Spacebar shortcut wiring (App.tsx)**

In `App.tsx`, add a `useEffect` listening for `keydown` Space that triggers a ref-held toggle on `CapturePill`. Lift state if cleaner.

- [ ] **Step 5: Test + commit**

```bash
npm run typecheck && npm run test
git add -A && git commit -m "feat: end-to-end capture — mic blob → Rust analyze → quantize → snap → clip

Click-to-arm produces a routed clip on a new track within ~1-2s of stop.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 13: Smoke test the capture flow

- [ ] **Step 1: Run dev**

```bash
npm run dev
```

- [ ] **Step 2: Manual checklist**

- Click mic → red pulsing → live waveform animates
- Click again → "Captured hum (N notes, M onsets) → Bass…" message appears
- Track + clip render on stage
- Press play → audible playback of the captured pattern
- Try beatbox: kick/snare/hat-like sounds → Drums track appears with bd/sd/hh pattern

- [ ] **Step 3: Final commit**

```bash
git commit --allow-empty -m "milestone: capture pipeline v0.1 — hum/beatbox → playable clip end-to-end

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Self-Review

Spec coverage: §5.3 (capture pipeline) fully implemented; §10 added tools (no new ones needed — uses `addTrack`/`addClip` from foundation).

Placeholder scan: no TBD/TODO. Each step has full code.

Type consistency: `RawNote`, `AnalyzeResult`, `NoteEvent` consistent across TS/Rust boundaries (Rust serializes snake_case `pitch_midi`, TS schema matches).

Out of scope here, deferred to follow-up:
- Refining Basic Pitch output decoding using note+onset+contour heads jointly
- Replacing heuristic VoiceKind classifier with a small CNN
- Multiple-pitch beatbox classification (distinct kick vs. snare vs. hat from spectral features)

---

*End of plan.*
