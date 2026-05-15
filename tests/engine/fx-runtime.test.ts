import { describe, it, expect, beforeEach } from 'vitest';
import type { FxIR } from '@/ir/schema';
import { applyFxChain } from '@/engine/fx/runtime';
import { defaultParams } from '@/engine/fx/registry';

// ---------------------------------------------------------------------------
// Mock BaseAudioContext for jsdom. We track every created node + every
// connect() call so we can assert on graph topology without real WebAudio.
// ---------------------------------------------------------------------------

type MockNode = {
  __type: string;
  __id: number;
  __ctx: MockCtx;
  __connections: MockNode[];
  connect: (dest: MockNode | { value?: number }, _o?: number, _i?: number) => MockNode;
  disconnect: () => void;
  // Param-ish fields populated as needed by individual node types
  [k: string]: unknown;
};

type MockCtx = {
  sampleRate: number;
  nodes: MockNode[];
  destination: MockNode;
  createBiquadFilter: () => MockNode;
  createGain: () => MockNode;
  createDynamicsCompressor: () => MockNode;
  createWaveShaper: () => MockNode;
  createDelay: (max?: number) => MockNode;
  createConvolver: () => MockNode;
  createOscillator: () => MockNode;
  createStereoPanner: () => MockNode;
  createChannelSplitter: (n?: number) => MockNode;
  createChannelMerger: (n?: number) => MockNode;
  createBuffer: (ch: number, len: number, sr: number) => AudioBuffer;
};

function makeAudioParam(initial = 0): { value: number } {
  return { value: initial };
}

function makeMockCtx(): MockCtx {
  const ctx = {} as MockCtx;
  ctx.sampleRate = 44100;
  ctx.nodes = [];

  let idCounter = 0;
  function track(type: string, extra: Partial<MockNode> = {}): MockNode {
    const node: MockNode = {
      __type: type,
      __id: idCounter++,
      __ctx: ctx,
      __connections: [],
      connect(dest) {
        if (dest && typeof (dest as MockNode).__type === 'string') {
          this.__connections.push(dest as MockNode);
        }
        return dest as MockNode;
      },
      disconnect() {
        this.__connections.length = 0;
      },
      ...extra,
    };
    ctx.nodes.push(node);
    return node;
  }

  ctx.createBiquadFilter = () =>
    track('BiquadFilter', {
      type: 'lowpass',
      frequency: makeAudioParam(350),
      Q: makeAudioParam(1),
      gain: makeAudioParam(0),
    });
  ctx.createGain = () => track('Gain', { gain: makeAudioParam(1) });
  ctx.createDynamicsCompressor = () =>
    track('DynamicsCompressor', {
      threshold: makeAudioParam(-24),
      knee: makeAudioParam(30),
      ratio: makeAudioParam(12),
      attack: makeAudioParam(0.003),
      release: makeAudioParam(0.25),
    });
  ctx.createWaveShaper = () => track('WaveShaper', { curve: null, oversample: 'none' });
  ctx.createDelay = (max = 1) =>
    track('Delay', { delayTime: makeAudioParam(0), maxDelayTime: max });
  ctx.createConvolver = () => track('Convolver', { buffer: null });
  ctx.createOscillator = () =>
    track('Oscillator', {
      frequency: makeAudioParam(440),
      detune: makeAudioParam(0),
      start: () => {},
      stop: () => {},
    });
  ctx.createStereoPanner = () => track('StereoPanner', { pan: makeAudioParam(0) });
  ctx.createChannelSplitter = (_n = 6) => track('ChannelSplitter');
  ctx.createChannelMerger = (_n = 6) => track('ChannelMerger');
  ctx.createBuffer = (ch, len, sr) => {
    const channels: Float32Array[] = [];
    for (let i = 0; i < ch; i++) channels.push(new Float32Array(len));
    return {
      numberOfChannels: ch,
      length: len,
      sampleRate: sr,
      duration: len / sr,
      getChannelData: (i: number) => channels[i],
      copyFromChannel: () => {},
      copyToChannel: () => {},
    } as unknown as AudioBuffer;
  };
  ctx.destination = track('Destination');
  return ctx;
}

function asCtx(c: MockCtx): BaseAudioContext {
  return c as unknown as BaseAudioContext;
}

function asNode(n: MockNode): AudioNode {
  return n as unknown as AudioNode;
}

function makeFx(
  type: FxIR['type'],
  enabled = true,
  overrides: Record<string, number | boolean> = {},
): FxIR {
  return {
    id: `${type}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    params: { ...defaultParams(type), ...overrides },
    enabled,
  };
}

describe('applyFxChain', () => {
  let ctx: MockCtx;
  let input: MockNode;

  beforeEach(() => {
    ctx = makeMockCtx();
    input = ctx.createGain();
  });

  it('returns the input node when fx is empty (identity)', () => {
    const out = applyFxChain(asNode(input), [], asCtx(ctx));
    expect(out).toBe(asNode(input));
  });

  it('returns the input node when all fx are disabled', () => {
    const out = applyFxChain(
      asNode(input),
      [makeFx('eq', false), makeFx('comp', false)],
      asCtx(ctx),
    );
    expect(out).toBe(asNode(input));
  });

  it('skips disabled fx in the middle of a chain', () => {
    const nodesBefore = ctx.nodes.length;
    applyFxChain(
      asNode(input),
      [makeFx('eq'), makeFx('comp', false), makeFx('filter')],
      asCtx(ctx),
    );
    const created = ctx.nodes.length - nodesBefore;
    // eq creates 2 nodes; comp(disabled)=0; filter creates 1 → 3 total
    expect(created).toBe(3);
  });

  it.each([
    ['eq'],
    ['comp'],
    ['saturate'],
    ['reverb'],
    ['delay'],
    ['filter'],
    ['distort'],
    ['chorus'],
    ['pitch'],
    ['transient'],
    ['spread'],
    ['bitcrush'],
    ['flanger'],
    ['phaser'],
    ['gate'],
  ] as const)('builds %s without throwing (smoke)', (type) => {
    expect(() =>
      applyFxChain(asNode(input), [makeFx(type as FxIR['type'])], asCtx(ctx)),
    ).not.toThrow();
  });

  it('produces a non-input output node for an enabled chain of 3 fx', () => {
    const out = applyFxChain(
      asNode(input),
      [makeFx('eq'), makeFx('filter'), makeFx('distort')],
      asCtx(ctx),
    );
    expect(out).not.toBe(asNode(input));
  });

  it('connects the input to the first stage', () => {
    applyFxChain(asNode(input), [makeFx('filter')], asCtx(ctx));
    // input should connect to at least one downstream node
    expect(input.__connections.length).toBeGreaterThan(0);
  });

  it('builds ping-pong delay topology (2 delay nodes) when pingPong=true', () => {
    const nodesBefore = ctx.nodes.length;
    applyFxChain(asNode(input), [makeFx('delay', true, { pingPong: true })], asCtx(ctx));
    const created = ctx.nodes.slice(nodesBefore);
    const delays = created.filter((n) => n.__type === 'Delay');
    expect(delays.length).toBe(2);
  });

  it('builds N allpass biquads for phaser with stages=N', () => {
    const nodesBefore = ctx.nodes.length;
    applyFxChain(asNode(input), [makeFx('phaser', true, { stages: 6 })], asCtx(ctx));
    const created = ctx.nodes.slice(nodesBefore);
    const allpass = created.filter(
      (n) => n.__type === 'BiquadFilter' && (n as { type?: string }).type === 'allpass',
    );
    expect(allpass.length).toBe(6);
  });

  it('builds reverb with a Convolver and pre-delay DelayNode', () => {
    const nodesBefore = ctx.nodes.length;
    applyFxChain(asNode(input), [makeFx('reverb')], asCtx(ctx));
    const created = ctx.nodes.slice(nodesBefore);
    expect(created.some((n) => n.__type === 'Convolver')).toBe(true);
    expect(created.some((n) => n.__type === 'Delay')).toBe(true);
  });

  it('spread uses ChannelSplitter + ChannelMerger', () => {
    const nodesBefore = ctx.nodes.length;
    applyFxChain(asNode(input), [makeFx('spread')], asCtx(ctx));
    const created = ctx.nodes.slice(nodesBefore);
    expect(created.some((n) => n.__type === 'ChannelSplitter')).toBe(true);
    expect(created.some((n) => n.__type === 'ChannelMerger')).toBe(true);
  });

  it('chains 15 fx types together without error', () => {
    const all: FxIR['type'][] = [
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
    expect(() =>
      applyFxChain(
        asNode(input),
        all.map((t) => makeFx(t)),
        asCtx(ctx),
      ),
    ).not.toThrow();
  });
});
