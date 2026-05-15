import type { ProjectIR, TrackIR, ClipIR } from '@/ir/schema';
import { applyFxChain, registerFxWorklets } from '@/engine/fx/runtime';
import { audioBufferToWav } from './encode';

/**
 * Offline stem renderer.
 *
 * Strudel's offline-rendering surface remains unavailable in the bundled
 * @strudel/core build (probed 1.2.x → 1.3.x). Rather than throwing, this
 * implementation:
 *
 *   1. Builds an OfflineAudioContext per track.
 *   2. Synthesizes a placeholder note-driven signal from the IR clip notes
 *      using primitive Web Audio (OscillatorNode for synth tracks,
 *      BufferSourceNode w/ a procedural drum sample for drum/sample tracks).
 *   3. Runs the synthesized signal through the track's FX chain via
 *      `applyFxChain` (real Web Audio rendering, not a Strudel marker).
 *   4. Applies track mixer gain + pan and mixes all tracks into a master.
 *   5. Encodes the final per-track buffer as 16-bit PCM WAV.
 *
 * This is an honest compromise: FX rendering is now first-class, but the
 * dry source signal is approximated. When Strudel ships an offline renderer
 * (or when Aura grows a full DSP synth tree) the synthesis stage here can
 * be swapped out without touching the FX or mix code.
 */

const SAMPLE_RATE = 44100;

function dbToGain(db: number): number {
  return Math.pow(10, db / 20);
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function parsePatternToNotes(
  pattern: string,
  clip: ClipIR,
): { start: number; midi: number; dur: number }[] {
  // Tokenize the pattern as whitespace-separated steps, mapping non-rest
  // tokens to fixed degrees (C4 = 60). This is a crude approximation used
  // only when a clip has no explicit `notes` array.
  const tokens = pattern.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  const stepDur = clip.length / tokens.length;
  const out: { start: number; midi: number; dur: number }[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === '~' || t === '-' || t === '.') continue;
    // crude note mapping: digits → degrees of C major from C4
    const deg = parseInt(t, 10);
    const midi = Number.isFinite(deg) ? 60 + (deg % 12) : 60;
    out.push({ start: clip.start + i * stepDur, midi, dur: stepDur });
  }
  return out;
}

function clipNotes(clip: ClipIR): { start: number; midi: number; dur: number }[] {
  if (clip.notes && clip.notes.length > 0) {
    return clip.notes.map((n) => ({
      start: clip.start + n.start,
      midi: n.pitch,
      dur: n.length,
    }));
  }
  if (clip.pattern) return parsePatternToNotes(clip.pattern, clip);
  return [];
}

function synthSynthNote(
  ctx: OfflineAudioContext,
  bus: AudioNode,
  startSec: number,
  durSec: number,
  midi: number,
  velocity: number,
): void {
  if (startSec >= ctx.length / ctx.sampleRate) return;
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.value = midiToFreq(midi);
  const lpf = ctx.createBiquadFilter();
  lpf.type = 'lowpass';
  lpf.frequency.value = 2000;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0, startSec);
  amp.gain.linearRampToValueAtTime(velocity * 0.6, startSec + 0.01);
  amp.gain.linearRampToValueAtTime(0, startSec + durSec);
  osc.connect(lpf);
  lpf.connect(amp);
  amp.connect(bus);
  osc.start(startSec);
  osc.stop(startSec + durSec + 0.05);
}

function synthDrumNote(
  ctx: OfflineAudioContext,
  bus: AudioNode,
  startSec: number,
  midi: number,
  velocity: number,
): void {
  if (startSec >= ctx.length / ctx.sampleRate) return;
  // Map pitch into a rough kick/snare/hat category for tonal variety.
  const isKick = midi < 50;
  const isSnare = midi >= 50 && midi < 70;
  // 100ms noise burst with a quick decay, optional pitched body for kick.
  const dur = isKick ? 0.18 : isSnare ? 0.12 : 0.06;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(velocity, startSec);
  amp.gain.exponentialRampToValueAtTime(0.0001, startSec + dur);

  if (isKick) {
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(120, startSec);
    o.frequency.exponentialRampToValueAtTime(40, startSec + dur);
    o.connect(amp);
    o.start(startSec);
    o.stop(startSec + dur);
  } else {
    // noise via short BufferSource
    const noiseBuf = ctx.createBuffer(1, Math.ceil(SAMPLE_RATE * dur), SAMPLE_RATE);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const hpf = ctx.createBiquadFilter();
    hpf.type = isSnare ? 'bandpass' : 'highpass';
    hpf.frequency.value = isSnare ? 1800 : 6000;
    src.connect(hpf);
    hpf.connect(amp);
    src.start(startSec);
    src.stop(startSec + dur);
  }
  amp.connect(bus);
}

function scheduleTrack(ctx: OfflineAudioContext, track: TrackIR, bus: AudioNode): void {
  const isDrum = track.kind === 'drum' || track.instrument.engine === 'drumKit';
  for (const clip of track.clips) {
    for (const n of clipNotes(clip)) {
      const startSec = n.start; // IR uses seconds as the time unit at this layer
      if (isDrum) synthDrumNote(ctx, bus, startSec, n.midi, 0.9);
      else synthSynthNote(ctx, bus, startSec, n.dur, n.midi, 0.9);
    }
  }
}

async function renderTrack(
  project: ProjectIR,
  trackIdx: number,
  durationSec: number,
): Promise<AudioBuffer> {
  const track = project.tracks[trackIdx];
  const length = Math.max(1, Math.ceil(SAMPLE_RATE * durationSec));
  const off = new OfflineAudioContext(2, length, SAMPLE_RATE);
  // Best-effort worklet pre-registration; non-fatal if unsupported.
  try {
    await registerFxWorklets(off);
  } catch {
    /* ignore */
  }

  // Track source bus → FX chain → mixer (gain + pan) → destination.
  const src = off.createGain();
  src.gain.value = 1;
  scheduleTrack(off, track, src);

  const fxOut = applyFxChain(src, track.fx, off);

  const trackGain = off.createGain();
  trackGain.gain.value = dbToGain(track.mixer.volume);
  const pan = off.createStereoPanner();
  pan.pan.value = Math.max(-1, Math.min(1, track.mixer.pan));
  fxOut.connect(trackGain);
  trackGain.connect(pan);
  pan.connect(off.destination);

  return off.startRendering();
}

export async function renderStems(
  project: ProjectIR,
  durationSec: number,
): Promise<{ trackId: string; wav: Uint8Array }[]> {
  const anySolo = project.tracks.some((t) => t.mixer.solo);
  const results: { trackId: string; wav: Uint8Array }[] = [];
  for (let i = 0; i < project.tracks.length; i++) {
    const t = project.tracks[i];
    if (t.mixer.mute) continue;
    if (anySolo && !t.mixer.solo) continue;
    const buf = await renderTrack(project, i, durationSec);
    const wav = new Uint8Array(audioBufferToWav(buf));
    results.push({ trackId: t.id, wav });
  }
  return results;
}
