import { useIRStore } from './store';
import type { TrackIR } from './schema';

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
];

type ToolCall = { name: string; input: Record<string, unknown> };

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
    case 'findSample':
      // findSample is intercepted by the chat agent (it returns a value rather
      // than mutating the IR). This case is a no-op so applyToolCall never
      // throws if it slips through.
      return;
    default:
      throw new Error(`Unknown tool: ${call.name}`);
  }
}
