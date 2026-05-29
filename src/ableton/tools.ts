import { invoke } from '@tauri-apps/api/core';
import { send, sendMutation, arg, type OscArg } from './osc';

// Mutations dispatched from applyToolCall go through the ACK path so a
// confirmed in-Live failure (or an unloaded device) surfaces as a thrown
// error instead of a bogus "ok". The existing call sites pass a full
// `/aura/<verb>` address; strip the prefix to the bare verb sendMutation
// expects. When the companion hasn't detected a v2 device, sendMutation is
// equivalent to send (see osc.ts).
function mutate(address: string, ...args: OscArg[]): Promise<void> {
  return sendMutation(address.replace(/^\/aura\//, ''), ...args);
}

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
    // notes readback (composer feature): populated when the clip exists and
    // the probe enumerated notes via get_notes_extended. Capped at 256;
    // notesTruncated is true if the clip had more.
    notes?: Array<{
      pitch: number;
      start: number;
      duration: number;
      velocity: number;
    }>;
    notesTruncated?: boolean;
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

// Poll a probe-read invoke until it returns successfully or the deadline
// passes. Used after we've cleared the probe file and sent an OSC request
// so we never read stale data from a prior session.
async function pollProbe<T>(
  read: () => Promise<T>,
  timeoutMs = 4000,
  intervalMs = 50,
): Promise<T | null> {
  const deadline = Date.now() + timeoutMs;
  let lastErr: unknown;
  while (Date.now() < deadline) {
    try {
      return await read();
    } catch (e) {
      lastErr = e;
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }
  console.warn('[aura] probe poll timed out:', lastErr);
  return null;
}

// Read-only: triggers a /aura/listTracks emit on the device, which writes
// ~/Music/Ableton/aura-tracks.json. We clear the file first so a stale file
// from a previous session can't be mistaken for current state, then poll.
export async function listTracks(): Promise<TrackInfo[]> {
  try {
    await invoke('clear_probe_file', { name: 'aura-tracks.json' });
  } catch (e) {
    console.warn('[aura] clear_probe_file(aura-tracks.json) failed:', e);
  }
  await send('/aura/listTracks');
  const probe = await pollProbe<{ tracks: TrackInfo[] }>(() =>
    invoke<{ tracks: TrackInfo[] }>('read_tracks_probe'),
  );
  return Array.isArray(probe?.tracks) ? probe!.tracks : [];
}

// Read-only: triggers a /aura/verifyTrack emit on the device, which writes
// ~/Music/Ableton/aura-track-info.json. Same clear-then-poll pattern as
// listTracks to guarantee freshness.
export async function verifyTrack(
  trackIndex: number,
  sceneCap = 8,
): Promise<VerifyTrackResult | null> {
  try {
    await invoke('clear_probe_file', { name: 'aura-track-info.json' });
  } catch (e) {
    console.warn('[aura] clear_probe_file(aura-track-info.json) failed:', e);
  }
  await send('/aura/verifyTrack', arg.i(trackIndex | 0), arg.i(sceneCap | 0));
  const probe = await pollProbe<{ track: VerifyTrackResult }>(() =>
    invoke<{ track: VerifyTrackResult }>('read_track_info_probe'),
  );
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
    description:
      'Set a parameter on a device by name on a given track. The Max helper resolves the device by name (case-sensitive), not by slot index.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        deviceName: { type: 'string' },
        paramName: { type: 'string' },
        value: { type: 'number' },
      },
      required: ['trackIndex', 'deviceName', 'paramName', 'value'],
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
    name: 'listIndexedFolders',
    description:
      'List every sample folder Aura has indexed, grouped by parent directory, with sample counts and provenance labels (Splice, Ableton User Library, Native Instruments, Apple Loops, etc.). Read-only. Call this BEFORE guessing where samples live — e.g. if the user asks "do I have any Splice kicks?", first listIndexedFolders to confirm the Splice cache is indexed, THEN findSample. Returns Array<{folder, sampleCount, sources[]}>.',
    input_schema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'addReference',
    description:
      'Pin a sample, preset, or aesthetic description as a reference for the current Live project. ' +
      'The compatibility scorer uses references for timbre similarity. Cap 5 per project; oldest evicted (LRU). ' +
      'Use `source: "sample"` with a samplePath for an existing local sample. ' +
      'Use `source: "description"` for a free-text aesthetic ("warm 808 bass, slight saturation, vinyl crackle") — encodes via CLAP text branch if available. ' +
      'Use `source: "preset"` for a Live preset (preset path supplied as label).',
    input_schema: {
      type: 'object',
      properties: {
        source: { type: 'string', enum: ['sample', 'preset', 'description'] },
        label: {
          type: 'string',
          description:
            'For sample/preset: absolute path or filename. For description: the text itself.',
        },
      },
      required: ['source', 'label'],
    },
  },
  {
    name: 'listReferences',
    description:
      'List references pinned to the current Live project. Returns array of {id, source, label, addedAt}.',
    input_schema: { type: 'object', properties: {} },
  },
  {
    name: 'clearReferences',
    description: 'Clear all references for the current Live project.',
    input_schema: { type: 'object', properties: {} },
  },
  {
    name: 'setBreakFlag',
    description:
      'Toggle a per-axis compatibility break flag for the current session. ' +
      'When a flag is true, that dimension is excluded from scoreSampleFit ' +
      'without penalty — useful when the user wants intentional cross-pollination ' +
      '(e.g. drop a 130 BPM jersey sample onto a 174 DNB session). ' +
      'Axis values: "genre" (ignore genre fit), "key" (ignore Camelot key match), ' +
      '"tempo" (ignore BPM compatibility). ' +
      'Returns the full updated BreakFlags state. ' +
      'Flags reset to all-false on app launch; explicit reset via setBreakFlag with value=false.',
    input_schema: {
      type: 'object',
      properties: {
        axis: { type: 'string', enum: ['genre', 'key', 'tempo'] },
        value: { type: 'boolean' },
      },
      required: ['axis', 'value'],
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
      'Write MIDI notes into the clip at tracks[trackIndex].clip_slots[sceneIndex]. Creates the clip if it does not yet exist. Notes are {pitch (0-127), startBeat, durationBeats, velocity (0-127)}. Example: a 1-bar C-minor stab = {"trackIndex":0,"sceneIndex":0,"notes":[{"pitch":48,"startBeat":0,"durationBeats":1,"velocity":100},{"pitch":51,"startBeat":0,"durationBeats":1,"velocity":100},{"pitch":55,"startBeat":0,"durationBeats":1,"velocity":100}]}.',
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
    name: 'splice_search',
    description:
      'Search the Splice catalog for samples by query. Returns metadata only (name, BPM, key, tags, sample-page URL) — NOT preview audio. ' +
      'Use this AFTER findSample returns thin results, when the user has Splice access. The agent reports findings as a checklist with sample-page links the user can open in Live\'s Splice browser; ' +
      'once they drag a sample to a track, the file watcher auto-indexes it and findSample finds it next time. ' +
      'Do not call this for routine sample lookups — findSample (local index) is faster and free.',
    input_schema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        pageSize: { type: 'integer', minimum: 1, maximum: 50, default: 20 },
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
    name: 'applyGroove',
    description:
      'Apply a groove from Live\'s Groove Pool to the clip at tracks[trackIndex].clip_slots[sceneIndex]. Use this when a clip feels stiff/robotic — a swing groove (e.g. "MPC 16 Swing 58") loosens straight 16ths far more musically than just nudging notes. amount 0..1 = how strongly the groove is applied. Optional timing/random/velocity 0..1 scale each axis of the groove. If the named groove isn\'t loaded in the Groove Pool, the helper falls back to setting raw swing on the clip and logs which path succeeded.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        sceneIndex: { type: 'integer', minimum: 0 },
        grooveName: {
          type: 'string',
          description: 'Groove label (e.g. "MPC 16 Swing 58") or absolute path to an .agr.',
        },
        amount: { type: 'number', minimum: 0, maximum: 1 },
        timing: { type: 'number', minimum: 0, maximum: 1 },
        random: { type: 'number', minimum: 0, maximum: 1 },
        velocity: { type: 'number', minimum: 0, maximum: 1 },
      },
      required: ['trackIndex', 'sceneIndex', 'grooveName', 'amount'],
    },
  },
  {
    name: 'quantizeClip',
    description:
      'Quantize all notes in the clip at tracks[trackIndex].clip_slots[sceneIndex] to a grid. Use this for cleanup after live MIDI recording or to tighten a generated pattern. amount 0..1 = how hard to pull notes to the grid (1.0 = exact). swingPercent 50..75 adds swing; 50 = none, 66 ≈ triplet feel. For groove feel beyond plain swing, prefer applyGroove.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        sceneIndex: { type: 'integer', minimum: 0 },
        gridDivision: {
          type: 'string',
          enum: ['1/4', '1/8', '1/16', '1/32', '1/4t', '1/8t', '1/16t'],
        },
        amount: { type: 'number', minimum: 0, maximum: 1 },
        swingPercent: { type: 'number', minimum: 50, maximum: 75 },
      },
      required: ['trackIndex', 'sceneIndex', 'gridDivision', 'amount'],
    },
  },
  {
    name: 'writeAutomation',
    description:
      'Write automation points (breakpoints) into a clip\'s automation lane for a device parameter. points are [{time (beats), value, curve?}]. Use this for filter sweeps, volume rides, send automation. The clip must already exist at tracks[trackIndex].clip_slots[sceneIndex]; the parameter is identified by deviceIndex + paramName. Example: a 4-bar Auto Filter sweep = {"trackIndex":0,"sceneIndex":0,"deviceIndex":1,"paramName":"Frequency","points":[{"time":0,"value":300},{"time":16,"value":12000,"curve":"exponential"}]}.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        sceneIndex: { type: 'integer', minimum: 0 },
        deviceIndex: { type: 'integer', minimum: 0 },
        paramName: { type: 'string' },
        points: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              time: { type: 'number', minimum: 0 },
              value: { type: 'number' },
              curve: { type: 'string', enum: ['linear', 'exponential', 'sCurve'] },
            },
            required: ['time', 'value'],
          },
        },
      },
      required: ['trackIndex', 'sceneIndex', 'deviceIndex', 'paramName', 'points'],
    },
  },
  {
    name: 'mapMacroToParam',
    description:
      'Map a macro knob on an Instrument/Audio Effect Rack to a parameter on a device INSIDE that rack. rackDeviceIndex points to the Rack on tracks[trackIndex]; paramTrackIndex/paramDeviceIndex/paramName point to the target (typically on the same track inside the rack chain). macroIndex 0..7. Use for high-leverage sound-design moves: one knob morphs cutoff + reverb + drive together. Example: map Macro 1 to the filter inside the rack = {"trackIndex":0,"rackDeviceIndex":0,"macroIndex":0,"paramTrackIndex":0,"paramDeviceIndex":1,"paramName":"Frequency"}.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        rackDeviceIndex: { type: 'integer', minimum: 0 },
        paramTrackIndex: { type: 'integer', minimum: 0 },
        paramDeviceIndex: { type: 'integer', minimum: 0 },
        paramName: { type: 'string' },
        macroIndex: { type: 'integer', minimum: 0, maximum: 7 },
      },
      required: [
        'trackIndex',
        'rackDeviceIndex',
        'paramTrackIndex',
        'paramDeviceIndex',
        'paramName',
        'macroIndex',
      ],
    },
  },
  {
    name: 'createReturnTrack',
    description:
      'Create a new Return track (for shared FX like reverb/delay). Use this before setSend if no return track exists yet. Returns are addressed via setSend\'s returnIndex (0 = first return added).',
    input_schema: {
      type: 'object',
      properties: { name: { type: 'string' } },
      required: ['name'],
    },
  },
  {
    name: 'setSend',
    description:
      'Set the send amount in dB from tracks[trackIndex] to return track returnIndex. Use for bus routing — e.g. send a vocal to a reverb return. Range typically -inf..6 dB; 0 = unity.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        returnIndex: { type: 'integer', minimum: 0 },
        db: { type: 'number' },
      },
      required: ['trackIndex', 'returnIndex', 'db'],
    },
  },
  {
    name: 'groupTracks',
    description:
      'Group the listed track indices into a Group track. Use to organize related tracks (e.g. all drum tracks into a "Drums" group). The helper selects the tracks then calls Live\'s group_selected_tracks action. May be fragile across Live versions; if grouping fails, the user can group manually in Live.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndices: {
          type: 'array',
          items: { type: 'integer', minimum: 0 },
        },
        groupName: { type: 'string' },
      },
      required: ['trackIndices', 'groupName'],
    },
  },
  {
    name: 'setTrackColor',
    description:
      'Set the track color. color may be either a Live color index (1..70) or a hex string (e.g. "#FF8800"); hex is mapped to the nearest preset slot. Use to visually organize tracks by role (drums red, bass blue, etc.).',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        color: {
          oneOf: [
            { type: 'integer', minimum: 1, maximum: 70 },
            { type: 'string' },
          ],
        },
      },
      required: ['trackIndex', 'color'],
    },
  },
  {
    name: 'renameTrack',
    description: 'Rename a track. Use after createMidiTrack/createAudioTrack when the user gives a better name later, or after a sound-design pass.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        name: { type: 'string' },
      },
      required: ['trackIndex', 'name'],
    },
  },
  {
    name: 'renameScene',
    description: 'Rename a scene by index. Use to label arrangement sections (Intro, Drop, Break).',
    input_schema: {
      type: 'object',
      properties: {
        sceneIndex: { type: 'integer', minimum: 0 },
        name: { type: 'string' },
      },
      required: ['sceneIndex', 'name'],
    },
  },
  {
    name: 'setTimeSignature',
    description: 'Set the Live session time signature. Common values: 4/4 (default), 3/4 (waltz), 6/8, 7/8.',
    input_schema: {
      type: 'object',
      properties: {
        numerator: { type: 'integer', minimum: 1, maximum: 32 },
        denominator: { type: 'integer', enum: [1, 2, 4, 8, 16, 32] },
      },
      required: ['numerator', 'denominator'],
    },
  },
  {
    name: 'duplicateClip',
    description:
      'Copy a clip from tracks[srcTrack].clip_slots[srcScene] to tracks[dstTrack].clip_slots[dstScene]. Use to seed variations: duplicate a known-good clip then quantize/groove/edit the copy. Overwrites the destination slot.',
    input_schema: {
      type: 'object',
      properties: {
        srcTrack: { type: 'integer', minimum: 0 },
        srcScene: { type: 'integer', minimum: 0 },
        dstTrack: { type: 'integer', minimum: 0 },
        dstScene: { type: 'integer', minimum: 0 },
      },
      required: ['srcTrack', 'srcScene', 'dstTrack', 'dstScene'],
    },
  },
  {
    name: 'captureMidi',
    description:
      'Trigger Live\'s Capture MIDI (Cmd+Shift+C). Captures the most recent MIDI input into the armed track. Best-effort: the underlying LOM action call has changed across Live versions; the helper tries several shapes and logs which (if any) succeeded.',
    input_schema: { type: 'object', properties: {} },
  },
  {
    name: 'showView',
    description: 'Switch Live\'s focus between Session, Arrangement, Browser, or Detail view.',
    input_schema: {
      type: 'object',
      properties: {
        viewName: { type: 'string', enum: ['Session', 'Arrangement', 'Browser', 'Detail'] },
      },
      required: ['viewName'],
    },
  },
  {
    name: 'dragClipToArrangement',
    description:
      'Copy a Session-view clip (tracks[srcTrackIndex].clip_slots[srcSceneIndex]) into the Arrangement timeline at targetTime (in beats) on targetTrackIndex. Useful for laying out a song from session-view clips. Live LOM uncertainty: the helper tries duplicate_clip_to_arrangement_view first, then a manual create_midi_clip + add_new_notes fallback.',
    input_schema: {
      type: 'object',
      properties: {
        srcTrackIndex: { type: 'integer', minimum: 0 },
        srcSceneIndex: { type: 'integer', minimum: 0 },
        targetTrackIndex: { type: 'integer', minimum: 0 },
        targetTime: { type: 'number', minimum: 0 },
      },
      required: ['srcTrackIndex', 'srcSceneIndex', 'targetTrackIndex', 'targetTime'],
    },
  },
  {
    name: 'addArrangementLocator',
    description:
      'Add a named locator (cue point) at the given time (in beats) in the Arrangement timeline ruler. Use to mark sections (Intro, Drop, Break) so the user can navigate the timeline quickly.',
    input_schema: {
      type: 'object',
      properties: {
        time: { type: 'number', minimum: 0 },
        name: { type: 'string' },
      },
      required: ['time', 'name'],
    },
  },
  {
    name: 'recordIntoSession',
    description:
      'Arm tracks[trackIndex], fire the clip slot at sceneIndex with auto-stop after `bars` bars of recording, then disarm. Use to capture a live performance into Session view. Caveat: relies on the user already routing MIDI input or live audio into the target track.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        sceneIndex: { type: 'integer', minimum: 0 },
        bars: { type: 'integer', minimum: 1, maximum: 64 },
      },
      required: ['trackIndex', 'sceneIndex', 'bars'],
    },
  },
  {
    name: 'wrapInRack',
    description:
      'Wrap an existing device (tracks[trackIndex].devices[deviceIndex]) in an Instrument or Audio Effect Rack so its parameters can be macro-mapped. Pair with mapMacroToParam to expose a small set of high-leverage knobs. LOM uncertainty: not directly exposed in older Live; helper tries device.group_in_rack, then a select+action fallback.',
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
    name: 'setClipName',
    description: 'Set the name of the clip at tracks[trackIndex].clip_slots[sceneIndex].',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        sceneIndex: { type: 'integer', minimum: 0 },
        name: { type: 'string' },
      },
      required: ['trackIndex', 'sceneIndex', 'name'],
    },
  },
  {
    name: 'setClipColor',
    description:
      'Set the color of the clip at tracks[trackIndex].clip_slots[sceneIndex]. Accepts a Live color index (1..70) or a hex string ("#FF8800").',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        sceneIndex: { type: 'integer', minimum: 0 },
        color: { oneOf: [{ type: 'integer', minimum: 1, maximum: 70 }, { type: 'string' }] },
      },
      required: ['trackIndex', 'sceneIndex', 'color'],
    },
  },
  {
    name: 'transposeClip',
    description:
      'Shift every note in the clip at tracks[trackIndex].clip_slots[sceneIndex] by `semitones`. Pitches are clamped to [0,127]. Use for quick key changes or octave moves.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        sceneIndex: { type: 'integer', minimum: 0 },
        semitones: { type: 'integer', minimum: -48, maximum: 48 },
      },
      required: ['trackIndex', 'sceneIndex', 'semitones'],
    },
  },
  {
    name: 'scaleClipVelocities',
    description:
      'Multiply every note velocity in the clip at tracks[trackIndex].clip_slots[sceneIndex] by `factor`. Velocities are clamped to [1,127]. Use 0.5 to soften, 1.5 to push harder.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        sceneIndex: { type: 'integer', minimum: 0 },
        factor: { type: 'number', minimum: 0, maximum: 4 },
      },
      required: ['trackIndex', 'sceneIndex', 'factor'],
    },
  },
  {
    name: 'reverseClip',
    description:
      'Reverse the time order of every note in the clip at tracks[trackIndex].clip_slots[sceneIndex]. Used for risers and vocal-reverse effects.',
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
    name: 'freezeTrack',
    description:
      'Freeze tracks[trackIndex] — Live renders the track to audio in the background to save CPU. Pair with flattenTrack to commit the rendered audio.',
    input_schema: {
      type: 'object',
      properties: { trackIndex: { type: 'integer', minimum: 0 } },
      required: ['trackIndex'],
    },
  },
  {
    name: 'flattenTrack',
    description:
      'Flatten tracks[trackIndex] — replace the track contents with its frozen-rendered audio. Track must already be frozen (call freezeTrack first).',
    input_schema: {
      type: 'object',
      properties: { trackIndex: { type: 'integer', minimum: 0 } },
      required: ['trackIndex'],
    },
  },
  {
    name: 'listDrumPads',
    description:
      'Inspect what is currently in a Drum Rack on a given track. Returns the populated pads with their MIDI note + display name + canonical role (kick/snare/clap/closedHat/...) when the note matches the standard map. CRITICAL: bare Drum Racks loaded via loadLivePreset / loadDevice are EMPTY — every pad has no sample, every triggered MIDI note produces silence. Always call listDrumPads BEFORE writing patterns on a drum track. If `populated` is empty or thin, call buildDrumKit or loadSampleIntoDrumPad to fill the rack first; the user will hear nothing otherwise.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        deviceIndex: { type: 'integer', minimum: 0, default: 0 },
      },
      required: ['trackIndex'],
    },
  },
  {
    name: 'introspectDevice',
    description:
      'Dump every LiveAPI parameter on a device with its authoritative LOM `name`, min, max, defaultValue, isQuantized and (for enums) valueItems. Use this when a setDeviceParam call appears to silently no-op — the recipe paramName probably does not match the real LOM name (case-sensitive, punctuation- and spacing-sensitive). The returned `name` strings are the EXACT strings to pass to setDeviceParam. Common gotchas: Reverb uses `DecayTime` (one word) and `PreDelay` (capital D, no space); Operator uses `A Coarse` not `Osc-A Coarse`; Wavetable uses `Osc 1 Pos` not `Osc-1 Wave Pos`; Auto Filter LFO rate is `LFO Frequency` not `LFO Rate`; Drum Buss uses `Boom Amt` not `Boom`; Utility width is `Stereo Width` not `Width`; Vinyl Distortion crackle slider is `Crackle Density` not `Crackle`; Redux bit knob is `Bit Depth` not `Bit Reduction`. After running introspect, fix the recipe / SPV entry to use the verbatim LOM name from the result.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        deviceIndex: {
          type: 'integer',
          minimum: 0,
          default: 0,
          description: 'Device slot index on the track (0 = first device, 1 = second, etc).',
        },
      },
      required: ['trackIndex'],
    },
  },
  {
    name: 'buildDrumSynthKitV2',
    description:
      'CORRECT pad-chain insertion using the Producer Pal-validated protocol: rack.insert_chain() → chain.set("in_note", padMidi) → chain.insert_device(deviceClass). Use this for native instruments on Drum Rack pads. deviceClass MUST be a NATIVE Live class (DrumSampler, Simpler, Operator, Wavetable, Analog, Drift, Bass, Tension, Collision, Electric) — NOT a Max for Live class name (DS Kick / DS Snare / DS HH etc. are M4L devices that Chain.insert_device silently drops). Each pad ends up routing kick=36, snare=38, clap=39, closedHat=42, openHat=46, crash=49, ride=51, tom1=45, perc1=50, perc2=52. Returns {trackIndex, deviceIndex, pads:[{role, midi, deviceClass}], failures:[{midi, reason}]} so the agent can honestly report partial success.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        deviceIndex: {
          type: 'integer',
          minimum: 0,
          description: 'Index of an existing Drum Rack on the track; omit to auto-create / find',
        },
        deviceClass: {
          type: 'string',
          default: 'DrumSampler',
          description: 'Native Live device class to insert on each pad. Defaults to DrumSampler (empty sampler ready for a sample drop). Use Simpler for older Live builds, or Operator for sample-free synthesis. Cannot be a Max for Live name.',
        },
        replaceExisting: {
          type: 'boolean',
          default: false,
          description: 'When true, DELETE any pad chain that already exists before rebuilding with the requested deviceClass. Use when you want to swap an existing rack (e.g., DrumSampler → Operator for the synthetic kit). When false (default), pre-existing chains are preserved with via:"preexisting".',
        },
      },
      required: ['trackIndex'],
    },
  },
  {
    name: 'buildDrumSynthKit',
    description:
      'DEPRECATED — superseded by buildDrumSynthKitV2. Original implementation tried inserting M4L Drum Synth devices (DS Kick / DS Snare / etc.) into pad chains; Chain.insert_device silently no-ops on M4L classes by LOM design. Kept for backwards reference. Use buildDrumSynthKitV2 instead.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        deviceIndex: {
          type: 'integer',
          minimum: 0,
          default: 0,
          description: 'Index of an existing Drum Rack on the track; omit to auto-create / find',
        },
      },
      required: ['trackIndex'],
    },
  },
  {
    name: 'buildDrumKit',
    description:
      'Convenience: lay out a fresh Drum Rack on tracks[trackIndex] (if one is not already present) and drop the provided samples into the CANONICAL pads: kick=36 (C1), snare=38 (D1), clap=39 (D#1), closedHat=42 (F#1), openHat=46 (A#1), perc1=50 (D2), perc2=51 (D#2). Sets each pad\'s note-out so writeMidiNotes(pitch=36) plays the kick the agent loaded. Returns the pad map (role → padMidi → samplePath). PREFER THIS over N sequential loadSampleIntoDrumPad calls when the user asks for "a drum kit" AND findSample has hits. If findSample returns no samples, use buildDrumSynthKit (no-sample path).',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        samples: {
          type: 'object',
          properties: {
            kick: { type: 'string' },
            snare: { type: 'string' },
            clap: { type: 'string' },
            closedHat: { type: 'string' },
            openHat: { type: 'string' },
            perc1: { type: 'string' },
            perc2: { type: 'string' },
          },
        },
      },
      required: ['trackIndex', 'samples'],
    },
  },
  {
    name: 'applySyntheticDrumKit',
    description:
      'Build a complete sample-free synthetic drum kit on the target track using Operator on every canonical pad inside a Drum Rack. Each pad is tuned with role-specific drum-synthesis params (sine + pitch env for kick, noise + amp env for snare/hat/clap, FM for metallic perc) — produces real 808/909-style sound from zero samples. Use this WHEN the user has no Splice / no sample library and asks for drums. Internally: buildDrumSynthKitV2(deviceClass=Operator) + applyProductionRecipe-equivalent (pad-context) for each canonical pad. Returns {trackIndex, deviceIndex, pads:[{role, midi, recipeId, stepCount, errorCount}], failures:[]}.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        intensity: {
          type: 'number',
          minimum: 0,
          maximum: 1,
          default: 0.7,
          description: 'Optional intensity 0..1 scaling for amplitudes / depths that scale (drive, mod depth). 1.0 = full recipe, 0.5 = halved. Pitch / frequency / envelope times are NOT scaled.',
        },
      },
      required: ['trackIndex'],
    },
  },
  {
    name: 'listProductionRecipes',
    description:
      'List every production recipe shipped in knowledge/production-recipes/. Read-only. Returns Array<{id, title, tags, synonyms, summary}>. Call this when the user names a sound role you might have a recipe for (sub bass, 808, tech house kick, supersaw stab, reese, wobble, lo-fi keys, etc) so you can pick the right slug for applyProductionRecipe. Cheaper and more authoritative than searchKnowledge for role-named inserts.',
    input_schema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'applyProductionRecipe',
    description:
      'Apply a curated multi-step production recipe to a track. Reads the recipe markdown from knowledge/production-recipes/<role>.md (id matches role), parses its Ops section, and executes each step in order via the existing dispatch (loadDevice, setDeviceParam, setMixer, applySpv). Use this ANY time you put an instrument on a track with a role-named purpose ("sub bass", "808", "tech house kick", "supersaw stab") — it does the engineering work the bare instrument lacks. List available recipes by calling listProductionRecipes. PRINTS each step + result to chat so the user sees the engineering.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        role: {
          type: 'string',
          description: 'Slug of a recipe in knowledge/production-recipes/. e.g. "sub-bass", "tech-house-kick", "808".',
        },
        intensity: {
          type: 'number',
          minimum: 0,
          maximum: 1,
          default: 0.7,
          description: 'Optional intensity 0..1 scaling for amplitudes / depths that scale (drive, mod depth, reverb wet). 1.0 = full recipe, 0.5 = halved.',
        },
      },
      required: ['trackIndex', 'role'],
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
  {
    name: 'composeWithContext',
    description:
      'Compose a SINGLE pattern aware of what is already on adjacent tracks. Reads the existing clips on the session (via verifyTrack with notes-readback), then generates a pattern that COMPLEMENTS them — bass leaves space for kick attacks, melody calls/responses with bass, hats fill kick+snare gaps. Use this INSTEAD of generatePattern when other tracks already have notes. Returns {notes, reasoning[]} so the agent can explain why each rhythmic choice was made.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        role: { type: 'string', enum: ['kick', 'snare', 'hat', 'bass', 'lead', 'pad', 'perc'] },
        bars: { type: 'integer', minimum: 1, maximum: 16, default: 4 },
        sceneIndex: { type: 'integer', minimum: 0, default: 0 },
        complexity: { type: 'number', minimum: 0, maximum: 1, default: 0.5 },
        swing: {
          type: 'number',
          minimum: 0,
          maximum: 1,
          description:
            'Groove. 0 = straight; 0.5 = light swing; 0.6-0.66 = hard triplet swing. House ~0.55, boom-bap ~0.62, techno ~0. Delays off-grid 8ths/16ths on hats/perc/bass.',
        },
      },
      required: ['trackIndex', 'role'],
    },
  },
  {
    name: 'composeFullArrangement',
    description:
      'Compose MULTIPLE tracks in one negotiated pass — yields the most musically coherent result because every track is aware of every other. Use for "build a tech house skeleton" / "add drums bass and melody" / "create the verse" type asks. Each track gets a role assignment (kick/snare/hat/bass/lead/pad), the composer reasons about call-and-response + voice leading + rhythmic complementarity, then emits patterns for all of them. Returns ComposerOutput[] — write each via writeMidiNotes.',
    input_schema: {
      type: 'object',
      properties: {
        tracks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              trackIndex: { type: 'integer', minimum: 0 },
              role: {
                type: 'string',
                enum: ['kick', 'snare', 'hat', 'bass', 'lead', 'pad', 'perc'],
              },
            },
            required: ['trackIndex', 'role'],
          },
        },
        bars: { type: 'integer', minimum: 1, maximum: 16, default: 4 },
        sceneIndex: { type: 'integer', minimum: 0, default: 0 },
        complexity: { type: 'number', minimum: 0, maximum: 1, default: 0.5 },
        swing: {
          type: 'number',
          minimum: 0,
          maximum: 1,
          description:
            'Groove for the whole arrangement. 0 = straight; ~0.55 house/garage; ~0.62 boom-bap/lofi; ~0 techno/dnb. Delays off-grid notes on hats/perc/bass.',
        },
      },
      required: ['tracks'],
    },
  },
  {
    name: 'writeChordProgression',
    description:
      'Write a real, voice-led CHORD progression (with 7ths/9ths where the style calls for it) into a clip — the right tool for "give me a lofi chord progression", "drop some neo-soul chords", "add a pad progression in F minor". One chord per bar, cycled across `bars`. Pick a named `progression` (pop-axis I–V–vi–IV, pop-minor, 50s, edm-minor, trap, lofi ii7–V7–Imaj7–vi7, neosoul, jazz-251, minor-251, rock-mixo, andalusian, canon) — or call listChordProgressions first. If you omit `key`, the live session key (or A minor) is used. Voicing "open" applies a drop-2 spread for a lusher sound. Returns the chord reasoning. Insert a pad/keys instrument on the track first (e.g. Wavetable, Electric) and shape it, then write the progression.',
    input_schema: {
      type: 'object',
      properties: {
        trackIndex: { type: 'integer', minimum: 0 },
        progression: {
          type: 'string',
          enum: [
            'pop-axis',
            'pop-minor',
            '50s',
            'edm-minor',
            'trap',
            'lofi',
            'neosoul',
            'jazz-251',
            'minor-251',
            'rock-mixo',
            'andalusian',
            'canon',
          ],
        },
        key: {
          type: 'object',
          description: 'Optional. Defaults to the live session key, else A minor.',
          properties: {
            root: {
              type: 'string',
              enum: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
            },
          },
        },
        bars: { type: 'integer', minimum: 1, maximum: 16, default: 4 },
        sceneIndex: { type: 'integer', minimum: 0, default: 0 },
        voicing: { type: 'string', enum: ['close', 'open'], default: 'close' },
      },
      required: ['trackIndex', 'progression'],
    },
  },
  {
    name: 'listChordProgressions',
    description:
      'List the named chord progressions writeChordProgression understands, with their roman-numeral sketches. Call this when unsure which slug to use.',
    input_schema: { type: 'object', properties: {} },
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
      return mutate('/aura/setTempo', arg.f(Number(call.input.bpm)));
    case 'setKey':
      return mutate('/aura/setKey', arg.s(String(call.input.root)), arg.s(String(call.input.mode)));
    case 'createMidiTrack':
      return mutate('/aura/createMidiTrack', arg.s(String(call.input.name)));
    case 'createAudioTrack':
      return mutate('/aura/createAudioTrack', arg.s(String(call.input.name)));
    case 'selectTrack':
      return mutate('/aura/selectTrack', arg.i(Number(call.input.trackIndex)));
    case 'loadDevice':
      return mutate(
        '/aura/loadDevice',
        arg.i(Number(call.input.trackIndex)),
        arg.s(String(call.input.deviceName)),
      );
    case 'setDeviceParam':
      return mutate(
        '/aura/setDeviceParam',
        arg.i(Number(call.input.trackIndex)),
        arg.s(String(call.input.deviceName)),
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
      return mutate('/aura/setMixer', ...args);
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
    case 'listIndexedFolders':
      // Read-only: handled inline by chat.ts.
      return;
    case 'addReference':
    case 'listReferences':
    case 'clearReferences':
      // Per-project reference store ops — handled inline by chat.ts.
      return;
    case 'setBreakFlag':
      // Pure state mutation on the SessionContext store; no LOM dispatch.
      // Handled inline by chat.ts.
      return;
    case 'searchKnowledge':
      // Read-only retrieval. Caller handles the lookup and stuffs the
      // result into the tool_result content for the next LLM turn.
      return;
    case 'freesound_search':
      // Read-only network call handled directly in chat.ts.
      return;
    case 'splice_search':
      // Read-only network call handled directly in chat.ts. Metadata-only
      // surface — no preview MP3 URLs surfaced.
      return;
    case 'listTracks':
      // Read-only: handled inline by chat.ts via listTracks() above.
      return;
    case 'verifyTrack':
      // Read-only: handled inline by chat.ts via verifyTrack() above.
      return;
    case 'createMidiClip':
      return mutate(
        '/aura/createMidiClip',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
        arg.f(Number(call.input.lengthBeats)),
      );
    case 'writeMidiNotes': {
      const notes = Array.isArray(call.input.notes) ? (call.input.notes as MidiNote[]) : [];
      return mutate(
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
      return mutate('/aura/setClipLoop', ...args);
    }
    case 'armTrack':
      return mutate(
        '/aura/armTrack',
        arg.i(Number(call.input.trackIndex)),
        arg.b(Boolean(call.input.armed)),
      );
    case 'launchClip':
      return mutate(
        '/aura/launchClip',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
      );
    case 'launchScene':
      return mutate('/aura/launchScene', arg.i(Number(call.input.sceneIndex)));
    case 'setSidechainSource':
      return mutate(
        '/aura/setSidechainSource',
        arg.i(Number(call.input.targetTrackIndex)),
        arg.i(Number(call.input.deviceIndex)),
        arg.i(Number(call.input.sourceTrackIndex)),
      );
    case 'deleteTrack':
      return mutate('/aura/deleteTrack', arg.i(Number(call.input.trackIndex)));
    case 'deleteClip':
      return mutate(
        '/aura/deleteClip',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
      );
    case 'deleteDevice':
      return mutate(
        '/aura/deleteDevice',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.deviceIndex)),
      );
    case 'dropSample':
      return mutate(
        '/aura/dropSample',
        arg.s(String(call.input.path)),
        arg.i(Number(call.input.trackIndex)),
      );
    case 'listLivePresets':
      // Read-only: handled inline by chat.ts, mirrors findSample.
      return;
    case 'loadLivePreset':
      return mutate(
        '/aura/loadLivePreset',
        arg.i(Number(call.input.trackIndex)),
        arg.s(String(call.input.presetPath)),
      );
    case 'loadSampleIntoDrumPad':
      return mutate(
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
        await mutate('/aura/createMidiTrack', arg.s(`${baseName}-v${i + 1}`));
      }
      // Grace for Live to materialize the tracks before we write into them.
      await new Promise((resolve) => setTimeout(resolve, 200));

      for (let i = 0; i < variants.length; i++) {
        await mutate(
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
      return mutate(
        '/aura/writeMidiNotes',
        arg.i(trackIndex),
        arg.i(sceneIndex),
        ...encodeNoteArgs(notes as MidiNote[]),
      );
    }
    case 'applyGroove': {
      const args: OscArg[] = [
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
        arg.s(String(call.input.grooveName)),
        arg.f(Number(call.input.amount)),
      ];
      // Optional axes are appended as label/value pairs so the helper can
      // skip ones the user didn't specify.
      if (typeof call.input.timing === 'number')
        args.push(arg.s('timing'), arg.f(Number(call.input.timing)));
      if (typeof call.input.random === 'number')
        args.push(arg.s('random'), arg.f(Number(call.input.random)));
      if (typeof call.input.velocity === 'number')
        args.push(arg.s('velocity'), arg.f(Number(call.input.velocity)));
      return mutate('/aura/applyGroove', ...args);
    }
    case 'quantizeClip': {
      const args: OscArg[] = [
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
        arg.s(String(call.input.gridDivision)),
        arg.f(Number(call.input.amount)),
      ];
      if (typeof call.input.swingPercent === 'number')
        args.push(arg.f(Number(call.input.swingPercent)));
      return mutate('/aura/quantizeClip', ...args);
    }
    case 'writeAutomation': {
      const points = Array.isArray(call.input.points)
        ? (call.input.points as Array<{ time: number; value: number; curve?: string }>)
        : [];
      const args: OscArg[] = [
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
        arg.i(Number(call.input.deviceIndex)),
        arg.s(String(call.input.paramName)),
        arg.i(points.length),
      ];
      for (const p of points) {
        args.push(arg.f(Number(p.time)));
        args.push(arg.f(Number(p.value)));
        args.push(arg.s(String(p.curve ?? 'linear')));
      }
      return mutate('/aura/writeAutomation', ...args);
    }
    case 'mapMacroToParam':
      return mutate(
        '/aura/mapMacroToParam',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.rackDeviceIndex)),
        arg.i(Number(call.input.paramTrackIndex)),
        arg.i(Number(call.input.paramDeviceIndex)),
        arg.s(String(call.input.paramName)),
        arg.i(Number(call.input.macroIndex)),
      );
    case 'createReturnTrack':
      return mutate('/aura/createReturnTrack', arg.s(String(call.input.name)));
    case 'setSend':
      return mutate(
        '/aura/setSend',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.returnIndex)),
        arg.f(Number(call.input.db)),
      );
    case 'groupTracks': {
      const indices = Array.isArray(call.input.trackIndices)
        ? (call.input.trackIndices as number[])
        : [];
      const args: OscArg[] = [
        arg.s(String(call.input.groupName)),
        arg.i(indices.length),
      ];
      for (const i of indices) args.push(arg.i(Number(i)));
      return mutate('/aura/groupTracks', ...args);
    }
    case 'setTrackColor': {
      const color = call.input.color;
      const args: OscArg[] = [arg.i(Number(call.input.trackIndex))];
      if (typeof color === 'number') {
        args.push(arg.i(color));
      } else {
        args.push(arg.s(String(color)));
      }
      return mutate('/aura/setTrackColor', ...args);
    }
    case 'renameTrack':
      return mutate(
        '/aura/renameTrack',
        arg.i(Number(call.input.trackIndex)),
        arg.s(String(call.input.name)),
      );
    case 'renameScene':
      return mutate(
        '/aura/renameScene',
        arg.i(Number(call.input.sceneIndex)),
        arg.s(String(call.input.name)),
      );
    case 'setTimeSignature':
      return mutate(
        '/aura/setTimeSignature',
        arg.i(Number(call.input.numerator)),
        arg.i(Number(call.input.denominator)),
      );
    case 'duplicateClip':
      return mutate(
        '/aura/duplicateClip',
        arg.i(Number(call.input.srcTrack)),
        arg.i(Number(call.input.srcScene)),
        arg.i(Number(call.input.dstTrack)),
        arg.i(Number(call.input.dstScene)),
      );
    case 'captureMidi':
      return mutate('/aura/captureMidi');
    case 'showView':
      return mutate('/aura/showView', arg.s(String(call.input.viewName)));
    case 'dragClipToArrangement':
      return mutate(
        '/aura/dragClipToArrangement',
        arg.i(Number(call.input.srcTrackIndex)),
        arg.i(Number(call.input.srcSceneIndex)),
        arg.i(Number(call.input.targetTrackIndex)),
        arg.f(Number(call.input.targetTime)),
      );
    case 'addArrangementLocator':
      return mutate(
        '/aura/addArrangementLocator',
        arg.f(Number(call.input.time)),
        arg.s(String(call.input.name)),
      );
    case 'recordIntoSession':
      return mutate(
        '/aura/recordIntoSession',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
        arg.i(Number(call.input.bars)),
      );
    case 'wrapInRack':
      return mutate(
        '/aura/wrapInRack',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.deviceIndex)),
      );
    case 'setClipName':
      return mutate(
        '/aura/setClipName',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
        arg.s(String(call.input.name)),
      );
    case 'setClipColor': {
      const color = call.input.color;
      const args: OscArg[] = [
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
      ];
      if (typeof color === 'number') args.push(arg.i(color));
      else args.push(arg.s(String(color)));
      return mutate('/aura/setClipColor', ...args);
    }
    case 'transposeClip':
      return mutate(
        '/aura/transposeClip',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
        arg.i(Number(call.input.semitones)),
      );
    case 'scaleClipVelocities':
      return mutate(
        '/aura/scaleClipVelocities',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
        arg.f(Number(call.input.factor)),
      );
    case 'reverseClip':
      return mutate(
        '/aura/reverseClip',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.sceneIndex)),
      );
    case 'freezeTrack':
      return mutate('/aura/freezeTrack', arg.i(Number(call.input.trackIndex)));
    case 'flattenTrack':
      return mutate('/aura/flattenTrack', arg.i(Number(call.input.trackIndex)));
    case 'buildDrumKit': {
      const samples = (call.input.samples ?? {}) as Record<string, unknown>;
      // Canonical role order — keep stable so the LOM dispatch lands pads
      // in a predictable sequence even when the agent supplies a subset.
      const ROLE_KEYS = [
        'kick',
        'snare',
        'clap',
        'closedHat',
        'openHat',
        'perc1',
        'perc2',
      ] as const;
      const pairs: Array<[string, string]> = [];
      for (const role of ROLE_KEYS) {
        const v = samples[role];
        if (typeof v === 'string' && v.length > 0) pairs.push([role, v]);
      }
      const args: OscArg[] = [
        arg.i(Number(call.input.trackIndex)),
        arg.i(pairs.length),
      ];
      for (const [role, path] of pairs) {
        args.push(arg.s(role));
        args.push(arg.s(path));
      }
      return mutate('/aura/buildDrumKit', ...args);
    }
    case 'buildDrumSynthKit': {
      const trackIndex = Number(call.input.trackIndex);
      const deviceIndex =
        call.input.deviceIndex == null ? -1 : Number(call.input.deviceIndex);
      return mutate(
        '/aura/buildDrumSynthKit',
        arg.i(trackIndex),
        arg.i(deviceIndex),
      );
    }
    case 'loadPadDevice': {
      return mutate(
        '/aura/loadPadDevice',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.deviceIndex)),
        arg.i(Number(call.input.padMidi)),
        arg.s(String(call.input.deviceClass)),
      );
    }
    case 'setPadDeviceParam': {
      return mutate(
        '/aura/setPadDeviceParam',
        arg.i(Number(call.input.trackIndex)),
        arg.i(Number(call.input.deviceIndex)),
        arg.i(Number(call.input.padMidi)),
        arg.s(String(call.input.deviceName)),
        arg.s(String(call.input.paramName)),
        arg.f(Number(call.input.value)),
      );
    }
    case 'buildDrumSynthKitV2': {
      const trackIndex = Number(call.input.trackIndex);
      const deviceIndex =
        call.input.deviceIndex == null ? -1 : Number(call.input.deviceIndex);
      const deviceClass =
        typeof call.input.deviceClass === 'string' && call.input.deviceClass.length > 0
          ? call.input.deviceClass
          : 'DrumSampler';
      const replaceExisting = call.input.replaceExisting === true ? 1 : 0;
      return mutate(
        '/aura/buildDrumSynthKitV2',
        arg.i(trackIndex),
        arg.i(deviceIndex),
        arg.s(deviceClass),
        arg.i(replaceExisting),
      );
    }
    case 'composeWithContext':
    case 'composeFullArrangement':
    case 'writeChordProgression':
    case 'listChordProgressions':
      // Handled inline by chat.ts — these read session/clip state, run the
      // pure composer, and (for writers) emit notes via writeMidiNotes. No
      // direct OSC dispatch here.
      return;
    default:
      throw new Error(`Unknown tool: ${call.name}`);
  }
}
