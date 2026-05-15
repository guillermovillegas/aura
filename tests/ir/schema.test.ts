import { describe, it, expect } from 'vitest';
import { ProjectIR, TrackIR, ClipIR, validateProject } from '@/ir/schema';

describe('IR schema', () => {
  it('accepts a minimal valid project', () => {
    const p: ProjectIR = {
      version: 1,
      meta: { tempo: 120, key: { root: 'C', mode: 'minor' }, timeSig: [4, 4] },
      tracks: [],
      returns: [],
      master: { volume: 0, pan: 0, mute: false, solo: false },
      arrangement: { length: 16 },
    };
    expect(() => validateProject(p)).not.toThrow();
  });

  it('rejects negative tempo', () => {
    const bad = {
      version: 1,
      meta: { tempo: -10, key: { root: 'C', mode: 'minor' }, timeSig: [4, 4] },
      tracks: [],
      returns: [],
      master: { volume: 0, pan: 0, mute: false, solo: false },
      arrangement: { length: 16 },
    };
    expect(() => validateProject(bad)).toThrow();
  });

  it('rejects invalid key root', () => {
    const bad = {
      version: 1,
      meta: { tempo: 120, key: { root: 'H', mode: 'minor' }, timeSig: [4, 4] },
      tracks: [],
      returns: [],
      master: { volume: 0, pan: 0, mute: false, solo: false },
      arrangement: { length: 16 },
    };
    expect(() => validateProject(bad)).toThrow();
  });

  it('accepts a track with a clip', () => {
    const t: TrackIR = {
      id: 't1',
      name: 'Drums',
      color: '#ff5e7a',
      kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'bd ~ sd ~', meta: {} }],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
      fx: [],
    };
    const p: ProjectIR = {
      version: 1,
      meta: { tempo: 120, key: { root: 'C', mode: 'minor' }, timeSig: [4, 4] },
      tracks: [t],
      returns: [],
      master: { volume: 0, pan: 0, mute: false, solo: false },
      arrangement: { length: 16 },
    };
    expect(() => validateProject(p)).not.toThrow();
  });

  it('rejects a clip with negative length', () => {
    const bad: ClipIR = { id: 'c1', start: 0, length: -1, pattern: 'bd', meta: {} };
    expect(() => ClipIR.parse(bad)).toThrow();
  });
});
