/**
 * Build the four starter projects as .aura zip files.
 *
 * Each starter is a ProjectIR that validates against ProjectIRSchema and is
 * written as a zip containing `project.json`. Files are written to both
 *   - `examples/` (repo root, for visibility / version control inspection)
 *   - `src-tauri/resources/examples/` (bundled with the app)
 *
 * Run with: `npx tsx scripts/build-starters.ts`
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import { ProjectIRSchema, type ProjectIR, type TrackIR, type FxIR } from '../src/ir/schema.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

type NoteRoot = 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F' | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B';

function defaultMixer(volume = 0): TrackIR['mixer'] {
  return { volume, pan: 0, sends: [], mute: false, solo: false };
}

function clipPattern(id: string, length: number, pattern: string): TrackIR['clips'][number] {
  return { id, start: 0, length, pattern, meta: {} };
}

function fx(id: string, type: FxIR['type'], params: Record<string, number | boolean>): FxIR {
  return { id, type, params, enabled: true };
}

function project(
  tempo: number,
  keyRoot: NoteRoot,
  keyMode: 'major' | 'minor',
  arrangementLength: number,
  tracks: TrackIR[],
): ProjectIR {
  return {
    version: 1,
    meta: { tempo, key: { root: keyRoot, mode: keyMode }, timeSig: [4, 4] },
    tracks,
    returns: [],
    master: { volume: 0, pan: 0, mute: false, solo: false },
    arrangement: { length: arrangementLength },
  };
}

// --- Starter A: lo-fi-loop ---
// 78 BPM, F minor. 8 bars. Drums + Keys (subtractive). Saturate on Keys.
const loFiLoop: ProjectIR = project(78, 'F', 'minor', 8, [
  {
    id: 'tr-drums',
    name: 'Drums',
    color: '#d97757',
    kind: 'drum',
    instrument: { engine: 'drumKit', kitId: 'lofi-kit' },
    clips: [clipPattern('clip-drums', 8, 'bd ~ sd ~')],
    mixer: defaultMixer(-2),
    fx: [],
  },
  {
    id: 'tr-keys',
    name: 'Keys',
    color: '#7da7d9',
    kind: 'synth',
    instrument: {
      engine: 'subtractive',
      patch: { detune: 8, cutoff: 900, attack: 0.05, release: 0.4 },
    },
    clips: [clipPattern('clip-keys', 8, '<Fm Ab Bbm Eb>')],
    mixer: defaultMixer(-4),
    fx: [fx('fx-keys-sat', 'saturate', { drive: 4 })],
  },
]);

// --- Starter B: boom-bap ---
// 90 BPM, C minor. 16 bars. Drums + Bass + Keys.
const boomBap: ProjectIR = project(90, 'C', 'minor', 16, [
  {
    id: 'tr-drums',
    name: 'Drums',
    color: '#d97757',
    kind: 'drum',
    instrument: { engine: 'drumKit', kitId: 'boom-bap-kit' },
    clips: [clipPattern('clip-drums', 16, 'bd*2 ~ sd ~')],
    mixer: defaultMixer(-2),
    fx: [fx('fx-drums-sat', 'saturate', { drive: 2.5 })],
  },
  {
    id: 'tr-bass',
    name: 'Bass',
    color: '#b15bd6',
    kind: 'synth',
    instrument: {
      engine: 'subtractive',
      patch: { detune: 4, cutoff: 600, attack: 0.005, release: 0.25 },
    },
    clips: [clipPattern('clip-bass', 16, 'c2 c2 ~ eb2')],
    mixer: defaultMixer(-3),
    fx: [fx('fx-bass-eq', 'eq', { lowShelfFreq: 120, lowShelfGain: 3 })],
  },
  {
    id: 'tr-keys',
    name: 'Keys',
    color: '#7da7d9',
    kind: 'synth',
    instrument: {
      engine: 'subtractive',
      patch: { detune: 12, cutoff: 2400, attack: 0.01, release: 0.8 },
    },
    clips: [clipPattern('clip-keys', 16, 'Cm — Ab — Eb — Bb')],
    mixer: defaultMixer(-5),
    fx: [fx('fx-keys-rev', 'reverb', { wet: 0.25, size: 0.6, preDelay: 0.02 })],
  },
]);

// --- Starter C: ambient-pad ---
// 70 BPM, D minor. 24 bars. Pad + Texture. Reverb + Chorus.
const ambientPad: ProjectIR = project(70, 'D', 'minor', 24, [
  {
    id: 'tr-pad',
    name: 'Pad',
    color: '#9bb0ff',
    kind: 'synth',
    instrument: {
      engine: 'subtractive',
      patch: { detune: 22, cutoff: 1500, attack: 0.8, release: 2.5, lfoRate: 0.3, lfoDepth: 0.4 },
    },
    clips: [clipPattern('clip-pad', 24, '<Dm F Am C>')],
    mixer: defaultMixer(-4),
    fx: [fx('fx-pad-rev', 'reverb', { wet: 0.5, size: 0.85, preDelay: 0.04 })],
  },
  {
    id: 'tr-texture',
    name: 'Texture',
    color: '#c79bff',
    kind: 'synth',
    instrument: {
      engine: 'subtractive',
      patch: { detune: 14, cutoff: 2000, attack: 1.2, release: 3.0, octave: 1 },
    },
    clips: [clipPattern('clip-texture', 24, '<Dm5 F5 Am5 C5>')],
    mixer: defaultMixer(-8),
    fx: [fx('fx-tex-chorus', 'chorus', { rate: 0.4, depth: 0.5, mix: 0.6 })],
  },
]);

// --- Starter D: techno-sketch ---
// 128 BPM, A minor. 16 bars. Drums + Bass + Stab.
const technoSketch: ProjectIR = project(128, 'A', 'minor', 16, [
  {
    id: 'tr-drums',
    name: 'Drums',
    color: '#d97757',
    kind: 'drum',
    instrument: { engine: 'drumKit', kitId: 'techno-kit' },
    clips: [clipPattern('clip-drums', 16, 'bd*4')],
    mixer: defaultMixer(-2),
    // Sidechain-style pump compressor on Drums (applySpv "pumping" mapping)
    fx: [fx('fx-drums-comp', 'comp', { knee: 8, threshold: -18, ratio: 6, makeup: 4 })],
  },
  {
    id: 'tr-bass',
    name: 'Bass',
    color: '#b15bd6',
    kind: 'synth',
    instrument: {
      engine: 'subtractive',
      patch: { detune: 2, cutoff: 500, attack: 0.005, release: 0.2 },
    },
    clips: [clipPattern('clip-bass', 16, 'a1 ~ a1 ~')],
    mixer: defaultMixer(-3),
    fx: [],
  },
  {
    id: 'tr-stab',
    name: 'Stab',
    color: '#7df09b',
    kind: 'synth',
    instrument: {
      engine: 'subtractive',
      patch: { detune: 6, cutoff: 4000, attack: 0.005, release: 0.15 },
    },
    clips: [clipPattern('clip-stab', 16, 'a4 c5 e5 a5')],
    mixer: defaultMixer(-5),
    fx: [
      fx('fx-stab-filter', 'filter', { cutoff: 4000, resonance: 0.3, type: 1 }),
      fx('fx-stab-distort', 'distort', { drive: 6, mix: 0.5 }),
    ],
  },
]);

type Starter = { slug: string; project: ProjectIR };

const starters: Starter[] = [
  { slug: 'lo-fi-loop', project: loFiLoop },
  { slug: 'boom-bap', project: boomBap },
  { slug: 'ambient-pad', project: ambientPad },
  { slug: 'techno-sketch', project: technoSketch },
];

async function writeStarter(s: Starter): Promise<void> {
  // Fail-loudly schema validation.
  const validated = ProjectIRSchema.parse(s.project);

  const zip = new JSZip();
  zip.file('project.json', JSON.stringify(validated, null, 2));
  const buf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });

  const examplesDir = resolve(ROOT, 'examples');
  const resourcesDir = resolve(ROOT, 'src-tauri', 'resources', 'examples');
  mkdirSync(examplesDir, { recursive: true });
  mkdirSync(resourcesDir, { recursive: true });

  const filename = `${s.slug}.aura`;
  writeFileSync(resolve(examplesDir, filename), buf);
  writeFileSync(resolve(resourcesDir, filename), buf);
  console.log(
    `wrote ${filename} (${buf.byteLength}B) — tempo=${validated.meta.tempo} key=${validated.meta.key.root} ${validated.meta.key.mode} tracks=${validated.tracks.length}`,
  );
}

async function main(): Promise<void> {
  for (const s of starters) {
    await writeStarter(s);
  }
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
