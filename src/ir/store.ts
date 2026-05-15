import { create } from 'zustand';
import { ProjectIR, TrackIR, ClipIR, FxIR, ProjectIRSchema } from './schema';

export function createEmptyProject(): ProjectIR {
  return {
    version: 1,
    meta: { tempo: 120, key: { root: 'C', mode: 'minor' }, timeSig: [4, 4] },
    tracks: [],
    returns: [],
    master: { volume: 0, pan: 0, mute: false, solo: false },
    arrangement: { length: 16 },
  };
}

type IRStore = {
  project: ProjectIR;
  replace: (p: ProjectIR) => void;
  setTempo: (bpm: number) => void;
  setKey: (root: ProjectIR['meta']['key']['root'], mode: ProjectIR['meta']['key']['mode']) => void;
  addTrack: (t: TrackIR) => void;
  removeTrack: (id: string) => void;
  addClip: (trackId: string, clip: ClipIR) => void;
  addFx: (trackId: string, fx: FxIR) => void;
  setFxParam: (trackId: string, fxId: string, param: string, value: number) => void;
  removeFx: (trackId: string, fxId: string) => void;
  setSynthPatch: (trackId: string, patch: Record<string, number>) => void;
};

export const useIRStore = create<IRStore>((set, get) => ({
  project: createEmptyProject(),

  replace: (p) => {
    const validated = ProjectIRSchema.parse(p);
    set({ project: validated });
  },

  setTempo: (bpm) => {
    const next = { ...get().project, meta: { ...get().project.meta, tempo: bpm } };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },

  setKey: (root, mode) => {
    const next = { ...get().project, meta: { ...get().project.meta, key: { root, mode } } };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },

  addTrack: (t) => {
    const next = { ...get().project, tracks: [...get().project.tracks, t] };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },

  removeTrack: (id) => {
    const next = { ...get().project, tracks: get().project.tracks.filter((t) => t.id !== id) };
    set({ project: next });
  },

  addFx: (trackId, fx) => {
    const tracks = get().project.tracks.map((t) =>
      t.id === trackId ? { ...t, fx: [...t.fx, fx] } : t
    );
    const next = { ...get().project, tracks };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },

  setFxParam: (trackId, fxId, param, value) => {
    const tracks = get().project.tracks.map((t) =>
      t.id === trackId
        ? {
            ...t,
            fx: t.fx.map((f) =>
              f.id === fxId ? { ...f, params: { ...f.params, [param]: value } } : f,
            ),
          }
        : t,
    );
    const next = { ...get().project, tracks };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },

  removeFx: (trackId, fxId) => {
    const tracks = get().project.tracks.map((t) =>
      t.id === trackId ? { ...t, fx: t.fx.filter((f) => f.id !== fxId) } : t,
    );
    set({ project: { ...get().project, tracks } });
  },

  setSynthPatch: (trackId, patch) => {
    const tracks = get().project.tracks.map((t) =>
      t.id === trackId && t.instrument.engine === 'subtractive'
        ? {
            ...t,
            instrument: {
              engine: 'subtractive' as const,
              patch: { ...t.instrument.patch, ...patch },
            },
          }
        : t,
    );
    set({ project: { ...get().project, tracks } });
  },

  addClip: (trackId, clip) => {
    const current = get().project;
    if (!current.tracks.some((t) => t.id === trackId)) {
      throw new Error(`Track not found: ${trackId}`);
    }
    const tracks = current.tracks.map((t) =>
      t.id === trackId ? { ...t, clips: [...t.clips, clip] } : t
    );
    const next = { ...current, tracks };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },
}));
