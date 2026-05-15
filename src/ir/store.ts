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

type MixerPartial = Partial<{ volume: number; pan: number; mute: boolean; solo: boolean }>;

type IRStore = {
  project: ProjectIR;
  replace: (p: ProjectIR) => void;
  setTempo: (bpm: number) => void;
  setKey: (root: ProjectIR['meta']['key']['root'], mode: ProjectIR['meta']['key']['mode']) => void;
  addTrack: (t: TrackIR) => void;
  removeTrack: (id: string) => void;
  addClip: (trackId: string, clip: ClipIR) => void;
  addFx: (trackId: string, fx: FxIR) => void;
  setFxParam: (trackId: string, fxId: string, param: string, value: number | boolean) => void;
  removeFx: (trackId: string, fxId: string) => void;
  setSynthPatch: (trackId: string, patch: Record<string, number>) => void;
  setMixer: (trackId: string, partial: MixerPartial) => void;
  setSend: (trackId: string, returnId: string, amount: number) => void;
  quantizeClip: (clipId: string, strength: number) => void;
  keySnapClip: (clipId: string, strength: number) => void;
  editClipPattern: (clipId: string, pattern: string) => void;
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
      t.id === trackId ? { ...t, clips: [...t.clips, clip] } : t,
    );
    const next = { ...current, tracks };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },

  addFx: (trackId, fx) => {
    const current = get().project;
    if (!current.tracks.some((t) => t.id === trackId)) {
      throw new Error(`Track not found: ${trackId}`);
    }
    const tracks = current.tracks.map((t) => (t.id === trackId ? { ...t, fx: [...t.fx, fx] } : t));
    const next = { ...current, tracks };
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
    const tracks = get().project.tracks.map((t) => {
      if (t.id !== trackId) return t;
      if (t.instrument.engine !== 'subtractive') {
        return { ...t, instrument: { engine: 'subtractive' as const, patch: { ...patch } } };
      }
      return {
        ...t,
        instrument: { engine: 'subtractive' as const, patch: { ...t.instrument.patch, ...patch } },
      };
    });
    const next = { ...get().project, tracks };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },

  setMixer: (trackId, partial) => {
    const tracks = get().project.tracks.map((t) =>
      t.id === trackId ? { ...t, mixer: { ...t.mixer, ...partial } } : t,
    );
    const next = { ...get().project, tracks };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },

  setSend: (trackId, returnId, amount) => {
    const tracks = get().project.tracks.map((t) => {
      if (t.id !== trackId) return t;
      const has = t.mixer.sends.some((s) => s.id === returnId);
      const sends = has
        ? t.mixer.sends.map((s) => (s.id === returnId ? { ...s, amount } : s))
        : [...t.mixer.sends, { id: returnId, amount }];
      return { ...t, mixer: { ...t.mixer, sends } };
    });
    const next = { ...get().project, tracks };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },

  quantizeClip: (clipId, strength) => {
    const tracks = get().project.tracks.map((t) => ({
      ...t,
      clips: t.clips.map((c) =>
        c.id === clipId ? { ...c, meta: { ...c.meta, quantize: strength } } : c,
      ),
    }));
    const next = { ...get().project, tracks };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },

  keySnapClip: (clipId, strength) => {
    const tracks = get().project.tracks.map((t) => ({
      ...t,
      clips: t.clips.map((c) =>
        c.id === clipId ? { ...c, meta: { ...c.meta, keySnap: strength } } : c,
      ),
    }));
    const next = { ...get().project, tracks };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },

  editClipPattern: (clipId, pattern) => {
    const tracks = get().project.tracks.map((t) => ({
      ...t,
      clips: t.clips.map((c) => (c.id === clipId ? { ...c, pattern } : c)),
    }));
    const next = { ...get().project, tracks };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },
}));
