import { useIRStore } from './store';
import type { TrackIR } from './schema';
import { FX_REGISTRY, validateFxParams, type FxType, type FxParams } from '@/engine/fx/registry';
import { SPV } from '@/spv/data';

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
    name: 'removeTrack',
    description: 'Delete a track.',
    input_schema: {
      type: 'object',
      properties: { trackId: { type: 'string' } },
      required: ['trackId'],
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
    name: 'addFx',
    description: 'Append an FX to a track.',
    input_schema: {
      type: 'object',
      properties: {
        trackId: { type: 'string' },
        id: { type: 'string' },
        type: {
          type: 'string',
          enum: [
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
          ],
        },
        params: { type: 'object', additionalProperties: { type: ['number', 'boolean'] } },
      },
      required: ['trackId', 'id', 'type'],
    },
  },
  {
    name: 'setFxParam',
    description: 'Update a single FX parameter.',
    input_schema: {
      type: 'object',
      properties: {
        trackId: { type: 'string' },
        fxId: { type: 'string' },
        param: { type: 'string' },
        value: { type: 'number' },
      },
      required: ['trackId', 'fxId', 'param', 'value'],
    },
  },
  {
    name: 'removeFx',
    description: 'Remove an FX from a track.',
    input_schema: {
      type: 'object',
      properties: {
        trackId: { type: 'string' },
        fxId: { type: 'string' },
      },
      required: ['trackId', 'fxId'],
    },
  },
  {
    name: 'setSynthPatch',
    description: 'Merge synth patch parameters on a subtractive track.',
    input_schema: {
      type: 'object',
      properties: {
        trackId: { type: 'string' },
        patch: { type: 'object', additionalProperties: { type: 'number' } },
      },
      required: ['trackId', 'patch'],
    },
  },
  {
    name: 'applySpv',
    description:
      'Apply a Semantic Production Vocabulary entry (e.g., "warm", "punchy") to a target track. The system maps the descriptor to a concrete set of mutations.',
    input_schema: {
      type: 'object',
      properties: {
        trackId: { type: 'string' },
        word: { type: 'string' },
        context: {
          type: 'string',
          description: 'Track context hint (drums, bass, vocal, keys, synth)',
        },
      },
      required: ['trackId', 'word'],
    },
  },
  {
    name: 'findSample',
    description:
      "Search the user's indexed local samples for one matching the query. Returns up to k matches.",
    input_schema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        k: { type: 'integer', default: 8 },
      },
      required: ['query'],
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
    case 'setTempo':
      store.setTempo(Number(call.input.bpm));
      return;
    case 'setKey':
      store.setKey(
        String(call.input.root) as Parameters<typeof store.setKey>[0],
        String(call.input.mode) as Parameters<typeof store.setKey>[1],
      );
      return;
    case 'addTrack': {
      const kind = String(call.input.kind) as TrackIR['kind'];
      const kitId = String(call.input.kitId ?? '909');
      const track: TrackIR = {
        id: String(call.input.id),
        name: String(call.input.name),
        color: String(call.input.color),
        kind,
        instrument:
          kind === 'drum' ? { engine: 'drumKit', kitId } : { engine: 'subtractive', patch: {} },
        clips: [],
        fx: [],
        mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
      };
      store.addTrack(track);
      return;
    }
    case 'removeTrack':
      store.removeTrack(String(call.input.trackId));
      return;
    case 'addClip':
      store.addClip(String(call.input.trackId), {
        id: String(call.input.id),
        start: Number(call.input.start),
        length: Number(call.input.length),
        pattern: call.input.pattern ? String(call.input.pattern) : undefined,
        meta: {},
      });
      return;
    case 'editClipPattern':
      store.editClipPattern(String(call.input.clipId), String(call.input.pattern));
      return;
    case 'quantizeClip':
      store.quantizeClip(String(call.input.clipId), Number(call.input.strength));
      return;
    case 'keySnapClip':
      store.keySnapClip(String(call.input.clipId), Number(call.input.strength));
      return;
    case 'setMixer':
      store.setMixer(
        String(call.input.trackId),
        call.input as Parameters<typeof store.setMixer>[1],
      );
      return;
    case 'setSend':
      store.setSend(
        String(call.input.trackId),
        String(call.input.returnId),
        Number(call.input.amount),
      );
      return;
    case 'addFx': {
      const type = String(call.input.type) as FxType;
      if (!(type in FX_REGISTRY)) throw new Error(`Unknown FX type: ${type}`);
      const rawParams = (call.input.params as FxParams | undefined) ?? {};
      const params = validateFxParams(type, rawParams);
      store.addFx(String(call.input.trackId), {
        id: String(call.input.id),
        type,
        params,
        enabled: true,
      });
      return;
    }
    case 'setFxParam': {
      const raw = call.input.value;
      const value: number | boolean = typeof raw === 'boolean' ? raw : Number(raw);
      store.setFxParam(
        String(call.input.trackId),
        String(call.input.fxId),
        String(call.input.param),
        value,
      );
      return;
    }
    case 'removeFx':
      store.removeFx(String(call.input.trackId), String(call.input.fxId));
      return;
    case 'setSynthPatch':
      store.setSynthPatch(String(call.input.trackId), call.input.patch as Record<string, number>);
      return;
    case 'applySpv': {
      const trackId = String(call.input.trackId);
      const word = String(call.input.word).toLowerCase();
      const ctx = String(call.input.context ?? '*').toLowerCase();
      const entry = SPV.find(
        (e) => e.word === word && (e.context.includes(ctx) || e.context.includes('*')),
      );
      if (!entry) throw new Error(`SPV entry not found: ${word}@${ctx}`);
      for (const action of entry.actions) {
        if (action.kind === 'addFx') {
          const type = action.fxType as FxType;
          if (!(type in FX_REGISTRY)) continue;
          store.addFx(trackId, {
            id: genFxId(),
            type,
            params: validateFxParams(type, action.params),
            enabled: true,
          });
        } else if (action.kind === 'setSynthPatch') {
          store.setSynthPatch(trackId, action.patch);
        } else if (action.kind === 'setMixer') {
          store.setMixer(trackId, action.partial);
        } else if (action.kind === 'setSend') {
          store.setSend(trackId, action.returnId, action.amount);
        }
      }
      return;
    }
    case 'findSample':
      // Intercepted by the chat agent (returns a value rather than mutating IR).
      return;
    default:
      throw new Error(`Unknown tool: ${call.name}`);
  }
}
