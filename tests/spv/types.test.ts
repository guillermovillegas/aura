import { describe, it, expect, beforeEach } from 'vitest';
import { findEntries, SPV } from '@/spv/data';
import { applyToolCall } from '@/ir/tools';
import { useIRStore, createEmptyProject } from '@/ir/store';

describe('SPV', () => {
  it('has at least 60 entries', () => {
    expect(findEntries('').length).toBeGreaterThanOrEqual(60);
  });
  it('finds "warm" in bass context', () => {
    const matches = findEntries('warm bass');
    const e = matches.find((m) => m.word === 'warm' && m.context.includes('bass'));
    expect(e).toBeDefined();
    expect(e!.actions.length).toBeGreaterThan(0);
  });
  it('finds "punchy" in drums context', () => {
    const matches = findEntries('punchy drums');
    const e = matches.find((m) => m.word === 'punchy' && m.context.includes('drums'));
    expect(e).toBeDefined();
  });

  it('every entry has a non-empty actions array and rationale', () => {
    for (const e of SPV) {
      expect(e.actions.length).toBeGreaterThan(0);
      expect(e.rationale.length).toBeGreaterThan(0);
      expect(e.context.length).toBeGreaterThan(0);
    }
  });

  it('finds "trap" entry for drum context', () => {
    const matches = findEntries('trap drums');
    const e = matches.find((m) => m.word === 'trap');
    expect(e).toBeDefined();
    expect(e!.actions.some((a) => a.kind === 'addFx')).toBe(true);
  });

  it('finds "shoegaze" via wildcard context', () => {
    const e = SPV.find((x) => x.word === 'shoegaze');
    expect(e).toBeDefined();
    // It should add chorus + reverb
    const fxTypes = e!.actions
      .filter((a) => a.kind === 'addFx')
      .map((a) => (a as { fxType: string }).fxType);
    expect(fxTypes).toContain('chorus');
    expect(fxTypes).toContain('reverb');
  });
});

describe('SPV applyToolCall integration', () => {
  beforeEach(() => {
    useIRStore.setState({ project: createEmptyProject() });
  });

  it('applySpv "lo-fi" adds bitcrush + filter', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Keys', kind: 'synth', color: '#fff' },
    });
    applyToolCall({ name: 'applySpv', input: { trackId: 't1', word: 'lo-fi', context: 'keys' } });
    const fx = useIRStore.getState().project.tracks[0].fx;
    expect(fx.some((f) => f.type === 'bitcrush')).toBe(true);
    expect(fx.some((f) => f.type === 'filter')).toBe(true);
  });

  it('applySpv "trap" on drums adds saturate + transient + reverb', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Drums', kind: 'drum', color: '#fff' },
    });
    applyToolCall({ name: 'applySpv', input: { trackId: 't1', word: 'trap', context: 'drums' } });
    const fx = useIRStore.getState().project.tracks[0].fx;
    expect(fx.some((f) => f.type === 'saturate')).toBe(true);
    expect(fx.some((f) => f.type === 'transient')).toBe(true);
    expect(fx.some((f) => f.type === 'reverb')).toBe(true);
  });

  it('applySpv "subby" on bass adds eq with low LPF', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Bass', kind: 'synth', color: '#fff' },
    });
    applyToolCall({ name: 'applySpv', input: { trackId: 't1', word: 'subby', context: 'bass' } });
    const fx = useIRStore.getState().project.tracks[0].fx;
    const eq = fx.find((f) => f.type === 'eq');
    expect(eq).toBeDefined();
    expect(eq!.params.lpf).toBeLessThanOrEqual(500);
  });

  it('applySpv "intimate" on vocal adds gentle comp + sat (no big verb)', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Vox', kind: 'synth', color: '#fff' },
    });
    applyToolCall({
      name: 'applySpv',
      input: { trackId: 't1', word: 'intimate', context: 'vocal' },
    });
    const fx = useIRStore.getState().project.tracks[0].fx;
    expect(fx.some((f) => f.type === 'comp')).toBe(true);
    expect(fx.some((f) => f.type === 'saturate')).toBe(true);
    expect(fx.some((f) => f.type === 'reverb')).toBe(false);
  });

  it('applySpv "ethereal" on vocal also sets a reverb send', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Vox', kind: 'synth', color: '#fff' },
    });
    applyToolCall({
      name: 'applySpv',
      input: { trackId: 't1', word: 'ethereal', context: 'vocal' },
    });
    const t = useIRStore.getState().project.tracks[0];
    expect(t.mixer.sends.some((s) => s.id === 'r-reverb' && s.amount > 0)).toBe(true);
  });

  it('applySpv "cathedral" adds a long, large reverb', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Pad', kind: 'synth', color: '#fff' },
    });
    applyToolCall({
      name: 'applySpv',
      input: { trackId: 't1', word: 'cathedral', context: 'synth' },
    });
    const verb = useIRStore.getState().project.tracks[0].fx.find((f) => f.type === 'reverb');
    expect(verb).toBeDefined();
    expect(verb!.params.size).toBeGreaterThanOrEqual(0.9);
  });

  it('applySpv "plucky" on synth mutates patch envelope', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Synth', kind: 'synth', color: '#fff' },
    });
    applyToolCall({ name: 'applySpv', input: { trackId: 't1', word: 'plucky', context: 'synth' } });
    const t = useIRStore.getState().project.tracks[0];
    const patch = (t.instrument as { engine: 'subtractive'; patch: Record<string, number> }).patch;
    expect(patch.attack).toBeLessThan(0.05);
    expect(patch.release).toBeLessThan(0.5);
  });
});
