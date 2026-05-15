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
      id: 't1', name: 'Drums', color: '#ff5e7a', kind: 'drum',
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
      id: 't1', name: 'Drums', color: '#ff5e7a', kind: 'drum',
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
      id: 't1', name: 'Drums', color: '#ff5e7a', kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'bd sd', meta: {} }],
      fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: true, solo: false },
    });
    const code = irToStrudel(p);
    expect(code).not.toContain('bd sd');
  });

  it('only plays solo tracks when any solo is set', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1', name: 'Drums', color: '#ff5e7a', kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'bd sd', meta: {} }],
      fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    p.tracks.push({
      id: 't2', name: 'Bass', color: '#4a6bff', kind: 'synth',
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
