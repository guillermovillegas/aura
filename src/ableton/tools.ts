import { invoke } from '@tauri-apps/api/core';
import { send, arg, type OscArg } from './osc';

export type TrackInfo = {
  index: number;
  name: string;
  type: 'midi' | 'audio' | 'return' | 'main';
  hasMidiInput: boolean;
  isArmed: boolean;
  isVisible: boolean;
};

export type VerifyTrackResult = {
  index: number;
  name: string;
  type: 'midi' | 'audio' | 'return' | 'main';
  hasMidiInput: boolean;
  isArmed: boolean;
  outputRouting: string;
  deviceCount: number;
  devices: Array<{
    index: number;
    name: string;
    className: string;
    isInstrument: boolean;
    presetName?: string;
  }>;
  clipSlots: Array<{
    sceneIndex: number;
    hasClip: boolean;
    name?: string;
    lengthBeats?: number;
    noteCount?: number;
    isLooping?: boolean;
  }>;
};

export type MidiNote = {
  pitch: number;
  startBeat: number;
  durationBeats: number;
  velocity: number;
};

// Encode an array of MidiNotes into the flat OSC payload
// [noteCount, p1, s1, d1, v1, ...] consumed by writeMidiNotes in
// live-api-helper.js. Exported for unit testing.
export function encodeNoteArgs(notes: MidiNote[]): OscArg[] {
  const out: OscArg[] = [arg.i(notes.length)];
  for (const n of notes) {
    out.push(arg.i(n.pitch | 0));
    out.push(arg.f(Number(n.startBeat)));
    out.push(arg.f(Number(n.durationBeats)));
    out.push(arg.i(n.velocity | 0));
  }
  return out;
}

// Read-only: triggers a /aura/listTracks emit on the device, which writes
// ~/Music/Ableton/aura-tracks.json. The Tauri command read_tracks_probe
// then reads that file back.
export async function listTracks(): Promise<TrackInfo[]> {
  await send('/aura/listTracks');
  // Small grace period for the Max device to write the file before we read
  // it. The probe runs synchronously inside the V8 task; a single tick is
  // typically enough, but Live's filesystem write can be debounced.
  await new Promise((resolve) => setTimeout(resolve, 120));
  const probe = await invoke<{ tracks: TrackInfo[] }>('read_tracks_probe');
  return Array.isArray(probe?.tracks) ? probe.tracks : [];
}

// Read-only: triggers a /aura/verifyTrack emit on the device, which writes
// ~/Music/Ableton/aura-track-info.json. The Tauri command
// read_track_info_probe reads that file back. Mirrors listTracks().
export async function verifyTrack(
  trackIndex: number,
  sceneCap = 8,
): Promise<VerifyTrackResult | null> {
  await send('/aura/verifyTrack', arg.i(trackIndex | 0), arg.i(sceneCap | 0));
  await new Promise((resolve) => setTimeout(resolve, 120));
  const probe = await invoke<{ track: VerifyTrackResult }>('read_track_info_probe');
  return probe?.track ?? null;
}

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
    name: 'listTracks',
    description:
      'List all tracks in the current Live session (midi, audio, return, main) with their armed/visible state. Read-only. Returns an array of {index, name, type, hasMidiInput, isArmed, isVisible}.',
    input_schema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'verifyTrack',
    description:
      'Read-only post-write verification. Returns the ACTUAL state of a track from the LOM: {index, name, type, hasMidiInput, isArmed, outputRouting, deviceCount, devices[], clipSlots[]}. Call this AFTER multi-step compose flows (createMidiTrack → loadDevice/loadLivePreset → generatePattern/writeMidiNotes) to confirm the work landed. Smoking-gun field: outputRouting === "No Output" on a MIDI track with an instrument means the load silently failed — retry with a different device or preset name, or report the failure.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        sceneCap: {
          type: 'integer',
          minimum: 1,
          maximum: 64,
          default: 8,
          description: 'Inspect scenes 0..sceneCap-1. Default 8.',
        },
      },
      required: ['trackIndex'],
    },
  },
  {
    name: 'createMidiClip',
    description:
      'Create an empty MIDI clip at tracks[trackIndex].clip_slots[sceneIndex] with the given length in beats.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        sceneIndex: { type: 'integer', minimum: 0 },
        lengthBeats: { type: 'number', minimum: 0 },
      },
      required: ['trackIndex', 'sceneIndex', 'lengthBeats'],
    },
  },
  {
    name: 'writeMidiNotes',
    description:
      'Write MIDI notes into the clip at tracks[trackIndex].clip_slots[sceneIndex]. Creates the clip if it does not yet exist. Notes are {pitch (0-127), startBeat, durationBeats, velocity (0-127)}.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        sceneIndex: { type: 'integer', minimum: 0 },
        notes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              pitch: { type: 'integer', minimum: 0, maximum: 127 },
              startBeat: { type: 'number', minimum: 0 },
              durationBeats: { type: 'number', minimum: 0 },
              velocity: { type: 'integer', minimum: 0, maximum: 127 },
            },
            required: ['pitch', 'startBeat', 'durationBeats', 'velocity'],
          },
        },
      },
      required: ['trackIndex', 'sceneIndex', 'notes'],
    },
  },
  {
    name: 'setClipLoop',
    description:
      'Set looping properties on a clip. When loop is true, optionally set the loop start (beats) and length (beats).',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        sceneIndex: { type: 'integer', minimum: 0 },
        loop: { type: 'boolean' },
        startBeat: { type: 'number', minimum: 0 },
        lengthBeats: { type: 'number', minimum: 0 },
      },
      required: ['trackIndex', 'sceneIndex', 'loop'],
    },
  },
  {
    name: 'armTrack',
    description: 'Arm or disarm a track for recording / monitoring.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        armed: { type: 'boolean' },
      },
      required: ['trackIndex', 'armed'],
    },
  },
  {
    name: 'launchClip',
    description: 'Fire (launch) the clip at tracks[trackIndex].clip_slots[sceneIndex].',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        sceneIndex: { type: 'integer', minimum: 0 },
      },
      required: ['trackIndex', 'sceneIndex'],
    },
  },
  {
    name: 'launchScene',
    description: 'Fire (launch) the scene at the given index.',
    input_schema: {
      type: 'object',
      properties: { sceneIndex: { type: 'integer', minimum: 0 } },
      required: ['sceneIndex'],
    },
  },
  {
    name: 'setSidechainSource',
    description:
      'Configure sidechain routing on a sidechain-capable device (e.g. Compressor) at tracks[targetTrackIndex].devices[deviceIndex] to receive input from tracks[sourceTrackIndex]. Enables sidechain mode if needed.',
    input_schema: {
      type: 'object',
      properties: {
        targetTrackIndex: { type: 'integer', minimum: 0 },
        deviceIndex: { type: 'integer', minimum: 0 },
        sourceTrackIndex: { type: 'integer', minimum: 0 },
      },
      required: ['targetTrackIndex', 'deviceIndex', 'sourceTrackIndex'],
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
  {
    name: 'freesound_search',
    description:
      'Search Freesound.org for a sample when the local library has no good matches. Read-only. Returns metadata + a preview-quality MP3 URL per result.',
    input_schema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        k: { type: 'integer', minimum: 1, maximum: 20, default: 8 },
      },
      required: ['query'],
    },
  },
  {
    name: 'deleteTrack',
    description:
      'Delete a track by index. Tier-1 destructive: Live\'s undo + the action pill both rescue, so single-item deletes are act-first. For batch destructive operations ("delete all tracks", "clear the project"), enumerate the targets and CONFIRM with the user before calling this in a loop.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
      },
      required: ['trackIndex'],
    },
  },
  {
    name: 'deleteClip',
    description:
      'Delete the clip at tracks[trackIndex].clip_slots[sceneIndex]. Tier-1 destructive — Live\'s undo catches it.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        sceneIndex: { type: 'integer', minimum: 0 },
      },
      required: ['trackIndex', 'sceneIndex'],
    },
  },
  {
    name: 'deleteDevice',
    description:
      'Delete the device at tracks[trackIndex].devices[deviceIndex]. Tier-1 destructive — Live\'s undo catches it.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        deviceIndex: { type: 'integer', minimum: 0 },
      },
      required: ['trackIndex', 'deviceIndex'],
    },
  },
  {
    name: 'generateVariations',
    description:
      'Generate up to 3 deterministic variations of a drum/bass pattern, each on its own NEW MIDI track named "<base>-v1", "<base>-v2", "<base>-v3". Use when the user asks for "options", "variations", "try a few different ones", "give me choices". Cheaper than calling generatePattern N times AND keeps the user in control: they pick the one they like and delete the rest.',
    input_schema: {
      type: 'object',
      properties: {
        pattern: {
          type: 'string',
          enum: [
            'fourOnFloor',
            'houseHatPattern',
            'breakbeat',
            'trapHats',
            'offBeat8ths',
            'walking',
            'subPulse',
          ],
        },
        count: { type: 'integer', minimum: 1, maximum: 3, default: 3 },
        bars: { type: 'integer', minimum: 1, maximum: 32, default: 8 },
        rootMidi: { type: 'integer', minimum: 0, maximum: 127 },
        baseName: {
          type: 'string',
          description: 'Base track name; variants get v1/v2/v3 suffix.',
        },
      },
      required: ['pattern'],
    },
  },
  {
    name: 'listLivePresets',
    description:
      'Search the indexed Ableton Live preset library (stock Core Library + ~/Music/Ableton/User Library). Returns .adg (group/rack presets — drum racks WITH samples baked in, instrument racks) and .adv (single-device presets — e.g. an Operator sub-bass patch). Use BEFORE loadDevice for sound-making tracks: a tech-house drum rack preset gives you a track that actually plays, where a bare Drum Rack plays silence. Read-only.',
    input_schema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        category: {
          type: 'string',
          description:
            'Optional parent-folder filter (e.g. "Bass", "Drums", "Synths").',
        },
        fileType: {
          type: 'string',
          enum: ['adg', 'adv', 'alc'],
          description:
            '.adg = group/rack preset (most useful for drum kits). .adv = device preset (single instrument/effect patch).',
        },
        k: { type: 'integer', minimum: 1, maximum: 20, default: 8 },
      },
      required: ['query'],
    },
  },
  {
    name: 'loadLivePreset',
    description:
      'Load a Live factory or User Library preset (.adg or .adv) by absolute path onto a track. Prefer this over loadDevice when you want a track that actually makes sound — a drum-rack preset comes with samples in its pads, an Operator preset comes with a designed sound. Get the path from listLivePresets.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        presetPath: { type: 'string' },
      },
      required: ['trackIndex', 'presetPath'],
    },
  },
  {
    name: 'loadSampleIntoDrumPad',
    description:
      'Drop a sample audio file onto a specific MIDI-numbered pad inside a Drum Rack on a track. Use this when no fitting drum-rack preset exists and you need to populate a bare Drum Rack pad by pad. Common pad MIDI numbers: kick=36 (C1), snare=38 (D1), closed hat=42 (F#1), open hat=46 (A#1). trackIndex/deviceIndex points to the Drum Rack device.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        deviceIndex: { type: 'integer', minimum: 0 },
        padMidi: { type: 'integer', minimum: 0, maximum: 127 },
        samplePath: { type: 'string' },
      },
      required: ['trackIndex', 'deviceIndex', 'padMidi', 'samplePath'],
    },
  },
  {
    name: 'generatePattern',
    description:
      'Generate a stock drum or bass MIDI pattern and write it into a clip. Use this when the user wants a beat or bassline — much cheaper than asking the LLM to enumerate notes. Patterns: fourOnFloor, houseHatPattern, breakbeat, trapHats, offBeat8ths, walking, subPulse.',
    input_schema: {
      type: 'object',
      properties: {
        pattern: {
          type: 'string',
          enum: [
            'fourOnFloor',
            'houseHatPattern',
            'breakbeat',
            'trapHats',
            'offBeat8ths',
            'walking',
            'subPulse',
          ],
        },
        trackIndex: { type: 'integer', minimum: 0 },
        sceneIndex: { type: 'integer', minimum: 0, default: 0 },
        bars: { type: 'integer', minimum: 1, maximum: 32, default: 8 },
        rootMidi: {
          type: 'integer',
          minimum: 0,
          maximum: 127,
          description: 'For bass patterns: root note MIDI number.',
        },
      },
      required: ['pattern', 'trackIndex'],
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
    case 'freesound_search':
      // Read-only network call handled directly in chat.ts.
      return;
    case 'listTracks':
      // Read-only: handled inline by chat.ts via listTracks() above.
      return;
    case 'verifyTrack':
      // Read-only: handled inline by chat.ts via verifyTrack() above.
      return;
    case 'createMidiClip':
      return send(
        '/aura/createMidiClip',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
        arg.f(Number(call.input.lengthBeats)),
      );
    case 'writeMidiNotes': {
      const notes = Array.isArray(call.input.notes) ? (call.input.notes as MidiNote[]) : [];
      return send(
        '/aura/writeMidiNotes',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
        ...encodeNoteArgs(notes),
      );
    }
    case 'setClipLoop': {
      const args: OscArg[] = [
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
        arg.b(Boolean(call.input.loop)),
      ];
      if (typeof call.input.startBeat === 'number') {
        args.push(arg.f(Number(call.input.startBeat)));
        if (typeof call.input.lengthBeats === 'number') {
          args.push(arg.f(Number(call.input.lengthBeats)));
        }
      } else if (typeof call.input.lengthBeats === 'number') {
        // start defaults to 0 when only length is supplied
        args.push(arg.f(0));
        args.push(arg.f(Number(call.input.lengthBeats)));
      }
      return send('/aura/setClipLoop', ...args);
    }
    case 'armTrack':
      return send(
        '/aura/armTrack',
        arg.i(Number(call.input.trackIndex)),
        arg.b(Boolean(call.input.armed)),
      );
    case 'launchClip':
      return send(
        '/aura/launchClip',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
      );
    case 'launchScene':
      return send('/aura/launchScene', arg.i(Number(call.input.sceneIndex)));
    case 'setSidechainSource':
      return send(
        '/aura/setSidechainSource',
        arg.i(Number(call.input.targetTrackIndex)),
        arg.i(Number(call.input.deviceIndex)),
        arg.i(Number(call.input.sourceTrackIndex)),
      );
    case 'deleteTrack':
      return send('/aura/deleteTrack', arg.i(Number(call.input.trackIndex)));
    case 'deleteClip':
      return send(
        '/aura/deleteClip',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
      );
    case 'deleteDevice':
      return send(
        '/aura/deleteDevice',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.deviceIndex)),
      );
    case 'dropSample':
      return send(
        '/aura/dropSample',
        arg.s(String(call.input.path)),
        arg.i(Number(call.input.trackIndex)),
      );
    case 'listLivePresets':
      // Read-only: handled inline by chat.ts, mirrors findSample.
      return;
    case 'loadLivePreset':
      return send(
        '/aura/loadLivePreset',
        arg.i(Number(call.input.trackIndex)),
        arg.s(String(call.input.presetPath)),
      );
    case 'loadSampleIntoDrumPad':
      return send(
        '/aura/loadSampleIntoDrumPad',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.deviceIndex)),
        arg.i(Number(call.input.padMidi)),
        arg.s(String(call.input.samplePath)),
      );
    case 'generateVariations': {
      const { generateVariations } = await import('../agent/patterns');
      const pattern = String(call.input.pattern);
      const count = Math.min(3, Math.max(1, Number(call.input.count ?? 3)));
      const bars = Number(call.input.bars ?? 8);
      const baseName = String(call.input.baseName ?? pattern);
      const params: { bars: number; rootMidi?: number } = { bars };
      if (typeof call.input.rootMidi === 'number') {
        params.rootMidi = Number(call.input.rootMidi);
      }
      const variants = generateVariations(pattern, params, count);

      // Find the current track count so we know where the new ones land.
      // createMidiTrack appends to the session view, so the N new tracks
      // sit at indices [before .. before+N-1].
      const before = await listTracks();
      const startIdx = before.length;

      for (let i = 0; i < variants.length; i++) {
        await send('/aura/createMidiTrack', arg.s(`${baseName}-v${i + 1}`));
      }
      // Grace for Live to materialize the tracks before we write into them.
      await new Promise((resolve) => setTimeout(resolve, 200));

      for (let i = 0; i < variants.length; i++) {
        await send(
          '/aura/writeMidiNotes',
          arg.i(startIdx + i),
          arg.i(0),
          ...encodeNoteArgs(variants[i] as MidiNote[]),
        );
      }
      return;
    }
    case 'generatePattern': {
      const { generatePatternNotes } = await import('../agent/patterns');
      const pattern = String(call.input.pattern);
      const trackIndex = Number(call.input.trackIndex);
      const sceneIndex = Number(call.input.sceneIndex ?? 0);
      const bars = Number(call.input.bars ?? 8);
      const params: { bars: number; rootMidi?: number } = { bars };
      if (typeof call.input.rootMidi === 'number') {
        params.rootMidi = Number(call.input.rootMidi);
      }
      const notes = generatePatternNotes(pattern, params);
      // Reuse writeMidiNotes' flat float-list encoding so the v8 dispatch
      // doesn't need a separate JSON path. encodeNoteArgs is shape-stable
      // with MidiNote so the patterns module's note objects flow straight in.
      return send(
        '/aura/writeMidiNotes',
        arg.i(trackIndex),
        arg.i(sceneIndex),
        ...encodeNoteArgs(notes as MidiNote[]),
      );
    }
    default:
      throw new Error(`Unknown tool: ${call.name}`);
  }
}
