import { describe, it, expect } from 'vitest';
import { irToStrudel } from '@/ir/transpile';
import type { ProjectIR } from '@/ir/schema';

function baseProject(): ProjectIR {
  return {
    version: 1,
    meta: { tempo: 120, key: { root: 'C', mode: 'minor' }, timeSig: [4, 4] },
    tracks: [],
    returns: [],
    master: { volume: 0, pan: 0, mute: false, solo: false },
    arrangement: { length: 16 },
  };
}

describe('IR → Strudel transpiler', () => {
  it('emits setcpm matching tempo', () => {
    const p = baseProject();
    p.meta.tempo = 90;
    const code = irToStrudel(p);
    expect(code).toContain('setcpm(90/4)');
  });

  it('emits a drum track', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1',
      name: 'Drums',
      color: '#ff5e7a',
      kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'bd ~ sd ~', meta: {} }],
      fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    const code = irToStrudel(p);
    expect(code).toContain('s("bd ~ sd ~")');
  });

  it('applies mixer volume and pan', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1',
      name: 'Drums',
      color: '#ff5e7a',
      kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'bd', meta: {} }],
      fx: [],
      mixer: { volume: -6, pan: -0.5, sends: [], mute: false, solo: false },
    });
    const code = irToStrudel(p);
    expect(code).toContain('.gain(');
    expect(code).toContain('.pan(');
  });

  it('skips muted tracks', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1',
      name: 'Drums',
      color: '#ff5e7a',
      kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'bd sd', meta: {} }],
      fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: true, solo: false },
    });
    const code = irToStrudel(p);
    expect(code).not.toContain('bd sd');
  });

  it('emits .lpf for a filter FX', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1',
      name: 'Synth',
      color: '#ffa84a',
      kind: 'synth',
      instrument: { engine: 'subtractive', patch: {} },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'c4', meta: {} }],
      fx: [{ id: 'f1', type: 'filter', enabled: true, params: { cutoff: 800, resonance: 0.4 } }],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    const code = irToStrudel(p);
    expect(code).toMatch(/\.lpf\(800\)/);
  });

  it('chains multiple FX in order', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1',
      name: 'Synth',
      color: '#ffa84a',
      kind: 'synth',
      instrument: { engine: 'subtractive', patch: {} },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'c4', meta: {} }],
      fx: [
        { id: 'f1', type: 'saturate', enabled: true, params: { drive: 4, mix: 0.5 } },
        { id: 'f2', type: 'reverb', enabled: true, params: { wet: 0.2, size: 0.6 } },
      ],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    const code = irToStrudel(p);
    const satIdx = code.indexOf('.shape(');
    const verbIdx = code.indexOf('.room(');
    expect(satIdx).toBeGreaterThan(0);
    expect(verbIdx).toBeGreaterThan(satIdx);
  });

  it('omits disabled FX', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1',
      name: 'Synth',
      color: '#ffa84a',
      kind: 'synth',
      instrument: { engine: 'subtractive', patch: {} },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'c4', meta: {} }],
      fx: [{ id: 'f1', type: 'reverb', enabled: false, params: { wet: 0.5 } }],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    const code = irToStrudel(p);
    expect(code).not.toContain('.room(');
  });

  it('emits .crush(bits) for a bitcrush FX', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1',
      name: 'Synth',
      color: '#fff',
      kind: 'synth',
      instrument: { engine: 'subtractive', patch: {} },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'c4', meta: {} }],
      fx: [
        {
          id: 'f1',
          type: 'bitcrush',
          enabled: true,
          params: { bits: 6, sampleRate: 22050, mix: 0.5 },
        },
      ],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    const code = irToStrudel(p);
    expect(code).toContain('.crush(6)');
  });

  it('omits disabled flanger from output', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1',
      name: 'Synth',
      color: '#fff',
      kind: 'synth',
      instrument: { engine: 'subtractive', patch: {} },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'c4', meta: {} }],
      fx: [
        {
          id: 'f1',
          type: 'flanger',
          enabled: false,
          params: { rate: 0.5, depth: 0.4, feedback: 0.4, mix: 0.5 },
        },
      ],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    const code = irToStrudel(p);
    expect(code).not.toContain('flanger');
    expect(code).not.toMatch(/\.chorus\(/);
  });

  it('marks delay.pingPong when enabled', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1',
      name: 'Synth',
      color: '#fff',
      kind: 'synth',
      instrument: { engine: 'subtractive', patch: {} },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'c4', meta: {} }],
      fx: [
        {
          id: 'f1',
          type: 'delay',
          enabled: true,
          params: { wet: 0.3, time: 0.25, feedback: 0.4, pingPong: true },
        },
      ],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    const code = irToStrudel(p);
    expect(code).toContain('pingPong');
  });

  it('only plays solo tracks when any solo is set', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1',
      name: 'Drums',
      color: '#ff5e7a',
      kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'bd sd', meta: {} }],
      fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    p.tracks.push({
      id: 't2',
      name: 'Bass',
      color: '#4a6bff',
      kind: 'synth',
      instrument: { engine: 'subtractive', patch: {} },
      clips: [{ id: 'c2', start: 0, length: 4, pattern: 'c2 e2', meta: {} }],
      fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: true },
    });
    const code = irToStrudel(p);
    expect(code).not.toContain('bd sd');
    expect(code).toContain('c2 e2');
  });
});
