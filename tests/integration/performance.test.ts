import { describe, it, expect, beforeEach } from 'vitest';
import { useIRStore, createEmptyProject } from '@/ir/store';
import { irToStrudel } from '@/ir/transpile';
import { applyToolCall } from '@/ir/tools';
import type { FxIR, ProjectIR, ReturnIR, TrackIR } from '@/ir/schema';
import { defaultParams, type FxType } from '@/engine/fx/registry';

/**
 * Performance smoke test for the chat-driven editing hot path.
 *
 * Measured on a clean run (macOS, M-class hardware, Node 20 + Vitest 2, jsdom):
 *   - 50 add-clip mutations (median of 3):   ~30-90 ms
 *   - irToStrudel of full heavy project:    ~2-8 ms
 *   - single setFxParam + transpile:        ~1-4 ms
 *
 * Budgets are generous enough to absorb CI noise (~2-3x observed local times)
 * without hiding real regressions. If a future change pushes any metric near
 * its budget, that's the signal to optimize, not to raise the limit.
 */
const MUTATION_BUDGET_MS = 150; // 50 add-clip calls
const TRANSPILE_BUDGET_MS = 50; // one transpile of the full project
const ROUNDTRIP_BUDGET_MS = 10; // single mutation + transpile

const FX_TYPES: readonly FxType[] = [
  'eq',
  'comp',
  'saturate',
  'reverb',
  'delay',
  'filter',
  'distort',
  'chorus',
  'pitch',
  'transient',
  'spread',
  'bitcrush',
  'flanger',
  'phaser',
  'gate',
];

type TrackKind = TrackIR['kind'];

interface TrackSpec {
  readonly kind: TrackKind;
  readonly name: string;
  readonly color: string;
  readonly clipCount: number;
  readonly fxCount: number;
}

const TRACK_SPECS: readonly TrackSpec[] = [
  { kind: 'drum', name: 'Drums', color: '#ff5e7a', clipCount: 4, fxCount: 4 },
  { kind: 'synth', name: 'Bass', color: '#7aa2ff', clipCount: 3, fxCount: 5 },
  { kind: 'synth', name: 'Lead', color: '#7affd1', clipCount: 5, fxCount: 4 },
  { kind: 'synth', name: 'Pad', color: '#c87aff', clipCount: 3, fxCount: 5 },
  { kind: 'synth', name: 'Pluck', color: '#ffd17a', clipCount: 4, fxCount: 3 },
  { kind: 'sample', name: 'Vox Chops', color: '#ff7ad1', clipCount: 6, fxCount: 4 },
  { kind: 'sample', name: 'Perc', color: '#7affb6', clipCount: 5, fxCount: 3 },
  { kind: 'audio', name: 'Guitar Loop', color: '#d1ff7a', clipCount: 3, fxCount: 5 },
];

function makeFx(index: number, total: number, startOffset: number): FxIR {
  const fxType = FX_TYPES[(startOffset + index) % FX_TYPES.length];
  const params = defaultParams(fxType);
  return {
    id: `fx-${startOffset}-${index}-${total}`,
    type: fxType,
    params,
    enabled: true,
  };
}

function makeReturn(id: string, name: string, fxType: FxType): ReturnIR {
  return {
    id,
    name,
    fx: [
      { id: `${id}-fx1`, type: fxType, params: defaultParams(fxType), enabled: true },
      {
        id: `${id}-fx2`,
        type: 'eq',
        params: defaultParams('eq'),
        enabled: true,
      },
    ],
    mixer: { volume: -6, pan: 0, mute: false, solo: false },
  };
}

function buildHeavyProject(): ProjectIR {
  const project = createEmptyProject();
  project.meta.tempo = 124;
  project.arrangement.length = 64;

  const returnReverb = makeReturn('ret-rev', 'Reverb', 'reverb');
  const returnDelay = makeReturn('ret-dly', 'Delay', 'delay');
  project.returns.push(returnReverb, returnDelay);

  TRACK_SPECS.forEach((spec, trackIdx) => {
    const trackId = `t${trackIdx + 1}`;
    const clips = Array.from({ length: spec.clipCount }, (_, i) => ({
      id: `${trackId}-c${i + 1}`,
      start: i * 4 + (trackIdx % 2 === 0 ? 0 : 0.5),
      length: 2 + ((i + trackIdx) % 3),
      pattern: spec.kind === 'drum' ? 'bd ~ sd ~ bd bd sd ~' : 'c3 e3 g3 b3',
      meta: { quantize: 0.8, keySnap: spec.kind === 'drum' ? 0 : 0.5 },
    }));

    const fx: FxIR[] = Array.from({ length: spec.fxCount }, (_, i) =>
      makeFx(i, spec.fxCount, trackIdx),
    );

    const instrument: TrackIR['instrument'] =
      spec.kind === 'drum'
        ? { engine: 'drumKit', kitId: '909' }
        : {
            engine: 'subtractive',
            patch: {
              cutoff: 1200 + trackIdx * 50,
              resonance: 0.3,
              attack: 0.01,
              decay: 0.2,
              sustain: 0.6,
              release: 0.4,
              oscMix: 0.5,
              detune: 0.02,
              glide: 0.0,
            },
          };

    const track: TrackIR = {
      id: trackId,
      name: spec.name,
      color: spec.color,
      kind: spec.kind,
      instrument,
      clips,
      fx,
      mixer: {
        volume: -6 + trackIdx,
        pan: ((trackIdx % 5) - 2) * 0.2,
        sends: [
          { id: 'ret-rev', amount: 0.15 + (trackIdx % 4) * 0.05 },
          { id: 'ret-dly', amount: 0.1 + (trackIdx % 3) * 0.05 },
        ],
        mute: false,
        solo: false,
      },
    };

    project.tracks.push(track);
  });

  const totalClips = project.tracks.reduce((sum, t) => sum + t.clips.length, 0);
  if (totalClips < 30) {
    throw new Error(`buildHeavyProject expected >= 30 clips, got ${totalClips}`);
  }

  return project;
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function measure(fn: () => void, runs = 3): number {
  const samples: number[] = [];
  // One untimed warmup to stabilize the JIT and module-level caches.
  fn();
  for (let i = 0; i < runs; i++) {
    const start = performance.now();
    fn();
    samples.push(performance.now() - start);
  }
  return median(samples);
}

describe('performance smoke', () => {
  beforeEach(() => {
    useIRStore.setState({ project: createEmptyProject() });
  });

  it(`adding 50 clips completes under ${MUTATION_BUDGET_MS}ms`, () => {
    const elapsed = measure(() => {
      useIRStore.setState({ project: buildHeavyProject() });
      // Pick the first track to receive new clips.
      const trackId = useIRStore.getState().project.tracks[0].id;
      for (let i = 0; i < 50; i++) {
        applyToolCall({
          name: 'addClip',
          input: {
            trackId,
            id: `bench-clip-${i}`,
            start: 100 + i * 0.25,
            length: 1,
            pattern: 'bd ~ sd ~',
          },
        });
      }
    });

    console.log(`[perf] 50 add-clip mutations: ${elapsed.toFixed(2)}ms`);
    expect(elapsed).toBeLessThan(MUTATION_BUDGET_MS);
  });

  it(`transpiling a heavy project completes under ${TRANSPILE_BUDGET_MS}ms`, () => {
    const project = buildHeavyProject();
    useIRStore.setState({ project });

    let codeLength = 0;
    const elapsed = measure(() => {
      const code = irToStrudel(project);
      codeLength = code.length;
    });

    console.log(`[perf] irToStrudel (heavy project, ${codeLength} chars): ${elapsed.toFixed(2)}ms`);
    expect(elapsed).toBeLessThan(TRANSPILE_BUDGET_MS);
    expect(codeLength).toBeGreaterThan(0);
  });

  it(`a tool-call round-trip completes under ${ROUNDTRIP_BUDGET_MS}ms`, () => {
    // Build once outside the timed block — round-trip cost is mutation+transpile only.
    useIRStore.setState({ project: buildHeavyProject() });

    // Find a track that has at least one FX and pick a numeric param to twiddle.
    const project = useIRStore.getState().project;
    const trackWithFx = project.tracks.find((t) => t.fx.length > 0);
    if (!trackWithFx) throw new Error('expected at least one track with FX');
    const fx = trackWithFx.fx[0];
    const numericParam = Object.entries(fx.params).find(([, v]) => typeof v === 'number');
    if (!numericParam) throw new Error('expected at least one numeric FX param');
    const [paramName] = numericParam;

    let counter = 0;
    const elapsed = measure(() => {
      counter += 1;
      applyToolCall({
        name: 'setFxParam',
        input: {
          trackId: trackWithFx.id,
          fxId: fx.id,
          param: paramName,
          // Stay inside any plausible numeric param range (defaults already valid).
          value: (typeof numericParam[1] === 'number' ? numericParam[1] : 0) + counter * 0.0001,
        },
      });
      const code = irToStrudel(useIRStore.getState().project);
      if (code.length === 0) throw new Error('empty transpile output');
    });

    console.log(`[perf] setFxParam + irToStrudel round-trip: ${elapsed.toFixed(2)}ms`);
    expect(elapsed).toBeLessThan(ROUNDTRIP_BUDGET_MS);
  });
});
