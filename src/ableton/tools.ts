import { send, arg, type OscArg } from './osc';

export type ToolDef = {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
};

// v1 tool surface — 10 tools that drive the LOM via OSC.
// Each tool maps to an OSC address on Aura.amxd.
export const TOOLS: ToolDef[] = [
  {
    name: 'setTempo',
    description: 'Change Ableton Live session tempo in BPM.',
    input_schema: {
      type: 'object',
      properties: { bpm: { type: 'number', minimum: 20, maximum: 400 } },
      required: ['bpm'],
    },
  },
  {
    name: 'setKey',
    description: 'Set Live session key. Requires Live 12 Suite.',
    input_schema: {
      type: 'object',
      properties: {
        root: {
          type: 'string',
          enum: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
        },
        mode: { type: 'string', enum: ['major', 'minor'] },
      },
      required: ['root', 'mode'],
    },
  },
  {
    name: 'createMidiTrack',
    description: 'Create a new MIDI track in Live.',
    input_schema: {
      type: 'object',
      properties: { name: { type: 'string' } },
      required: ['name'],
    },
  },
  {
    name: 'createAudioTrack',
    description: 'Create a new audio track in Live.',
    input_schema: {
      type: 'object',
      properties: { name: { type: 'string' } },
      required: ['name'],
    },
  },
  {
    name: 'selectTrack',
    description: 'Select a track by index. Subsequent operations target the selected track.',
    input_schema: {
      type: 'object',
      properties: { trackIndex: { type: 'integer', minimum: 0 } },
      required: ['trackIndex'],
    },
  },
  {
    name: 'loadDevice',
    description:
      'Load a built-in Ableton device onto a track by name (e.g., "EQ Eight", "Saturator").',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        deviceName: { type: 'string' },
      },
      required: ['trackIndex', 'deviceName'],
    },
  },
  {
    name: 'setDeviceParam',
    description: 'Set a parameter on a device by name on a given track.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        deviceIndex: { type: 'integer', minimum: 0 },
        paramName: { type: 'string' },
        value: { type: 'number' },
      },
      required: ['trackIndex', 'deviceIndex', 'paramName', 'value'],
    },
  },
  {
    name: 'setMixer',
    description: 'Set mixer params (volume dB, panning -1..1, mute, solo) on a track.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        volume: { type: 'number' },
        panning: { type: 'number' },
        mute: { type: 'boolean' },
        solo: { type: 'boolean' },
      },
      required: ['trackIndex'],
    },
  },
  {
    name: 'applySpv',
    description:
      'Apply a Semantic Production Vocabulary entry (e.g., "warm", "punchy") to the selected track. Maps to a sequence of loadDevice + setDeviceParam calls against Ableton stock devices.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        word: { type: 'string' },
        context: {
          type: 'string',
          description: 'Track context hint (drums, bass, vocal, keys, synth).',
        },
      },
      required: ['trackIndex', 'word'],
    },
  },
  {
    name: 'findSample',
    description: 'Search local sample library. Returns top-k matches.',
    input_schema: {
      type: 'object',
      properties: { query: { type: 'string' }, k: { type: 'integer', default: 8 } },
      required: ['query'],
    },
  },
  {
    name: 'dropSample',
    description:
      'Drop an audio sample file onto a track in Live as an audio clip at scene 0. The path must be an absolute filesystem path to an audio file.',
    input_schema: {
      type: 'object',
      properties: {
        path: { type: 'string' },
        trackIndex: { type: 'integer', minimum: 0 },
      },
      required: ['path', 'trackIndex'],
    },
  },
  {
    name: 'searchKnowledge',
    description:
      'Search the music-production knowledge corpus for guidance on what producers mean by vague terms (warm, fat, punchy, muddy, etc.) and which Live 12 stock-device moves implement them. Returns top-K matching markdown snippets with frontmatter (id, title, tags, synonyms, spv). Use this when the user phrasing is ambiguous or you need concrete parameter targets.',
    input_schema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Free-text query, e.g. "muddy low end" or "fatten bass".' },
        k: { type: 'integer', minimum: 1, maximum: 10, default: 4 },
      },
      required: ['query'],
    },
  },
];

// Internal-only — NOT in TOOLS array; called directly from action-stack
// reverse closures wired up in chat.ts. Kept out of the TOOLS surface so
// Claude doesn't try to "undo" as part of a tool plan.
//
// Caveat: tap_undo pops Live's GLOBAL undo stack. If the user manually
// edits something in Live between Aura actions, an Aura pill click will
// undo the user's manual edit, not the targeted Aura action. v1 accepts
// this; per-action bookkeeping is Sprint 3+ territory.
export async function undoLastLiveAction(): Promise<void> {
  await send('/aura/tapUndo');
}

type ToolCall = { name: string; input: Record<string, unknown> };

export async function applyToolCall(call: ToolCall): Promise<void> {
  switch (call.name) {
    case 'setTempo':
      return send('/aura/setTempo', arg.f(Number(call.input.bpm)));
    case 'setKey':
      return send('/aura/setKey', arg.s(String(call.input.root)), arg.s(String(call.input.mode)));
    case 'createMidiTrack':
      return send('/aura/createMidiTrack', arg.s(String(call.input.name)));
    case 'createAudioTrack':
      return send('/aura/createAudioTrack', arg.s(String(call.input.name)));
    case 'selectTrack':
      return send('/aura/selectTrack', arg.i(Number(call.input.trackIndex)));
    case 'loadDevice':
      return send(
        '/aura/loadDevice',
        arg.i(Number(call.input.trackIndex)),
        arg.s(String(call.input.deviceName)),
      );
    case 'setDeviceParam':
      return send(
        '/aura/setDeviceParam',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.deviceIndex)),
        arg.s(String(call.input.paramName)),
        arg.f(Number(call.input.value)),
      );
    case 'setMixer': {
      const args: OscArg[] = [arg.i(Number(call.input.trackIndex))];
      if (typeof call.input.volume === 'number')
        args.push(arg.s('volume'), arg.f(call.input.volume));
      if (typeof call.input.panning === 'number')
        args.push(arg.s('panning'), arg.f(call.input.panning));
      if (typeof call.input.mute === 'boolean') args.push(arg.s('mute'), arg.b(call.input.mute));
      if (typeof call.input.solo === 'boolean') args.push(arg.s('solo'), arg.b(call.input.solo));
      return send('/aura/setMixer', ...args);
    }
    case 'applySpv': {
      // applySpv is composed on the companion side: look up the SPV entry,
      // emit a sequence of loadDevice + setDeviceParam OSC calls.
      const { applySpvEntry } = await import('./spv-mapping');
      const trackIndex = Number(call.input.trackIndex);
      const word = String(call.input.word).toLowerCase();
      const context = String(call.input.context ?? '*').toLowerCase();
      await applySpvEntry(trackIndex, word, context);
      return;
    }
    case 'findSample':
      // Returns a value to the caller; not an OSC mutation. Caller handles.
      return;
    case 'searchKnowledge':
      // Read-only retrieval. Caller handles the lookup and stuffs the
      // result into the tool_result content for the next LLM turn.
      return;
    case 'dropSample':
      return send(
        '/aura/dropSample',
        arg.s(String(call.input.path)),
        arg.i(Number(call.input.trackIndex)),
      );
    default:
      throw new Error(`Unknown tool: ${call.name}`);
  }
}
