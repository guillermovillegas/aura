import { describe, it, expect, beforeEach } from 'vitest';
import { useIRStore, createEmptyProject } from '@/ir/store';

describe('IR store', () => {
  beforeEach(() => {
    useIRStore.setState({ project: createEmptyProject() });
  });

  it('starts with an empty project', () => {
    const p = useIRStore.getState().project;
    expect(p.tracks).toHaveLength(0);
    expect(p.meta.tempo).toBe(120);
  });

  it('adds a track', () => {
    useIRStore.getState().addTrack({
      id: 't1',
      name: 'Drums',
      color: '#ff5e7a',
      kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [],
      fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    expect(useIRStore.getState().project.tracks).toHaveLength(1);
    expect(useIRStore.getState().project.tracks[0].name).toBe('Drums');
  });

  it('sets tempo', () => {
    useIRStore.getState().setTempo(78);
    expect(useIRStore.getState().project.meta.tempo).toBe(78);
  });

  it('rejects invalid tempo via validation', () => {
    expect(() => useIRStore.getState().setTempo(-5)).toThrow();
  });

  it('adds a clip to an existing track', () => {
    useIRStore.getState().addTrack({
      id: 't1',
      name: 'Drums',
      color: '#ff5e7a',
      kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [],
      fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    useIRStore
      .getState()
      .addClip('t1', { id: 'c1', start: 0, length: 4, pattern: 'bd ~ sd ~', meta: {} });
    expect(useIRStore.getState().project.tracks[0].clips).toHaveLength(1);
  });

  it('throws when adding clip to nonexistent track', () => {
    expect(() =>
      useIRStore
        .getState()
        .addClip('nope', { id: 'c1', start: 0, length: 4, pattern: 'bd', meta: {} }),
    ).toThrow();
  });
});
