import { create } from 'zustand';
import { ProjectIR, TrackIR, ClipIR, ProjectIRSchema } from './schema';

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
