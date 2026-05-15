import { useIRStore } from './store';
import type { TrackIR, FxIR } from './schema';
import { SPV } from '@/spv/data';
import { validateFxParams, type FxType } from '@/engine/fx/registry';

export type ToolDef = {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
};

export const TOOLS: ToolDef[] = [
  {
    name: 'setTempo',
    description: 'Change session tempo in BPM.',
    input_schema: {
      type: 'object',
      properties: { bpm: { type: 'number', minimum: 20, maximum: 400 } },
      required: ['bpm'],
    },
  },
  {
    name: 'addTrack',
    description: 'Create a new track. kind ∈ drum|synth|sample|audio.',
    input_schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        kind: { type: 'string', enum: ['drum', 'synth', 'sample', 'audio'] },
        color: { type: 'string' },
        kitId: { type: 'string' },
      },
      required: ['id', 'name', 'kind', 'color'],
    },
  },
  {
    name: 'addClip',
    description: 'Insert a clip on an existing track.',
    input_schema: {
      type: 'object',
      properties: {
        trackId: { type: 'string' },
        id: { type: 'string' },
        start: { type: 'number', minimum: 0 },
        length: { type: 'number', minimum: 0.0625 },
        pattern: { type: 'string' },
      },
      required: ['trackId', 'id', 'start', 'length'],
    },
  },
  {
    name: 'applySpv',
    description: 'Apply a Semantic Production Vocabulary entry (e.g., "warm", "punchy") to a target track. The system maps the descriptor to a concrete set of mutations.',
    input_schema: {
      type: 'object',
      properties: {
        trackId: { type: 'string' },
        word: { type: 'string' },
        context: { type: 'string', description: 'Track context hint (drums, bass, vocal, keys, synth)' },
      },
      required: ['trackId', 'word'],
    },
  },
  {
    name: 'setMixer',
    description: 'Update mixer settings (volume in dB, pan -1..1, mute, solo) for a track.',
    input_schema: {
      type: 'object',
      properties: {
        trackId: { type: 'string' },
        volume: { type: 'number' },
        pan: { type: 'number' },
        mute: { type: 'boolean' },
        solo: { type: 'boolean' },
      },
      required: ['trackId'],
    },
  },
  {
    name: 'setSend',
    description: 'Set send amount from a track to a return bus (0..1).',
    input_schema: {
      type: 'object',
      properties: {
        trackId: { type: 'string' },
        returnId: { type: 'string' },
        amount: { type: 'number' },
      },
      required: ['trackId', 'returnId', 'amount'],
    },
  },
  {
    name: 'editClipPattern',
    description: "Replace a clip's Strudel mini-notation pattern.",
    input_schema: {
      type: 'object',
      properties: { clipId: { type: 'string' }, pattern: { type: 'string' } },
      required: ['clipId', 'pattern'],
    },
  },
  {
    name: 'quantizeClip',
    description: "Mark a clip's quantize strength (re-quantization in v1.1).",
    input_schema: {
      type: 'object',
      properties: { clipId: { type: 'string' }, strength: { type: 'number' } },
      required: ['clipId', 'strength'],
    },
  },
  {
    name: 'keySnapClip',
    description: "Mark a clip's key-snap strength.",
    input_schema: {
      type: 'object',
      properties: { clipId: { type: 'string' }, strength: { type: 'number' } },
      required: ['clipId', 'strength'],
    },
  },
  {
    name: 'setKey',
    description: 'Set session key.',
    input_schema: {
      type: 'object',
      properties: {
        root: { type: 'string' },
        mode: { type: 'string', enum: ['major', 'minor'] },
      },
      required: ['root', 'mode'],
    },
  },
  {
    name: 'removeTrack',
    description: 'Delete a track.',
    input_schema: {
      type: 'object',
      properties: { trackId: { type: 'string' } },
      required: ['trackId'],
    },
  },
];

type ToolCall = { name: string; input: Record<string, unknown> };

function genFxId(): string {
  return `f${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function applyToolCall(call: ToolCall): void {
  const store = useIRStore.getState();
  switch (call.name) {
    case 'setTempo': {
      const bpm = Number(call.input.bpm);
      store.setTempo(bpm);
      return;
    }
    case 'addTrack': {
      const kind = String(call.input.kind) as TrackIR['kind'];
      const kitId = String(call.input.kitId ?? '909');
      const track: TrackIR = {
        id: String(call.input.id),
        name: String(call.input.name),
        color: String(call.input.color),
        kind,
        instrument: kind === 'drum'
          ? { engine: 'drumKit', kitId }
          : { engine: 'subtractive', patch: {} },
        clips: [],
        fx: [],
        mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
      };
      store.addTrack(track);
      return;
    }
    case 'addClip': {
      store.addClip(String(call.input.trackId), {
        id: String(call.input.id),
        start: Number(call.input.start),
        length: Number(call.input.length),
        pattern: call.input.pattern ? String(call.input.pattern) : undefined,
        meta: {},
      });
      return;
    }
    case 'applySpv': {
      const trackId = String(call.input.trackId);
      const word = String(call.input.word).toLowerCase();
      const ctx = String(call.input.context ?? '*').toLowerCase();
      const entry = SPV.find((e) =>
        e.word === word && (e.context.includes(ctx) || e.context.includes('*'))
      );
      if (!entry) throw new Error(`SPV entry not found: ${word}@${ctx}`);
      for (const a of entry.actions) {
        if (a.kind === 'addFx') {
          const fx: FxIR = {
            id: genFxId(),
            type: a.fxType as FxIR['type'],
            params: validateFxParams(a.fxType as FxType, a.params),
            enabled: true,
          };
          store.addFx(trackId, fx);
        } else if (a.kind === 'setFxParam') {
          // not applied directly in v0.1
        } else if (a.kind === 'setSynthPatch') {
          store.setSynthPatch(trackId, a.patch);
        } else if (a.kind === 'setMixer') {
          store.setMixer(trackId, a.partial);
        } else if (a.kind === 'setSend') {
          store.setSend(trackId, a.returnId, a.amount);
        }
      }
      return;
    }
    case 'setMixer': {
      const { trackId, ...rest } = call.input as Record<string, unknown>;
      const partial: Record<string, unknown> = {};
      if (typeof rest.volume === 'number') partial.volume = rest.volume;
      if (typeof rest.pan === 'number') partial.pan = rest.pan;
      if (typeof rest.mute === 'boolean') partial.mute = rest.mute;
      if (typeof rest.solo === 'boolean') partial.solo = rest.solo;
      store.setMixer(String(trackId), partial);
      return;
    }
    case 'setSend': {
      store.setSend(String(call.input.trackId), String(call.input.returnId), Number(call.input.amount));
      return;
    }
    case 'editClipPattern': {
      store.editClipPattern(String(call.input.clipId), String(call.input.pattern));
      return;
    }
    case 'quantizeClip': {
      store.quantizeClip(String(call.input.clipId), Number(call.input.strength));
      return;
    }
    case 'keySnapClip': {
      store.keySnapClip(String(call.input.clipId), Number(call.input.strength));
      return;
    }
    case 'setKey': {
      const root = String(call.input.root) as Parameters<typeof store.setKey>[0];
      const mode = String(call.input.mode) as Parameters<typeof store.setKey>[1];
      store.setKey(root, mode);
      return;
    }
    case 'removeTrack': {
      store.removeTrack(String(call.input.trackId));
      return;
    }
    default:
      throw new Error(`Unknown tool: ${call.name}`);
  }
}
