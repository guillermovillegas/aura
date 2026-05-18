// live-api-helper.js — runs inside Max V8 context. Pure JS, no Node.
// LiveAPI is a global Max-provided constructor; available only when the
// containing device is loaded in Live.
/* eslint-disable */
/* global LiveAPI, File, post */

function logErr(label, e) {
  post('[aura] ' + label + ': ' + (e && e.message ? e.message : String(e)) + '\n');
}

function safe(fn, label) {
  try {
    return fn();
  } catch (e) {
    logErr(label, e);
    return null;
  }
}

// Probe-file root. Companion sends /aura/setProbeRoot at startup with
// the user's HOME so we can write JSON probes directly (avoiding a
// patcher [route → text @write] chain). Default falls back to the
// hard-coded user path so existing installs keep working.
var PROBE_ROOT = '/Users/guillermovillegas/Music/Ableton';
function setProbeRoot(path) {
  if (typeof path === 'string' && path.length > 0) {
    PROBE_ROOT = path.replace(/\/+$/, '');
    post('[aura] probe root: ' + PROBE_ROOT + '\n');
  }
}

// Direct probe-file write. Bypasses the Max patcher entirely so
// listTracks / verifyTrack work the moment aura.amxd loads — no manual
// [route → text @write] wiring required. Falls back to outlet emission
// for legacy patchers that already have the route chain.
function writeProbeFile(filename, content, outletSentinel) {
  var fullPath = PROBE_ROOT + '/' + filename;
  // Try Max's File API directly. Available in both js and v8 externals.
  try {
    if (typeof File === 'function') {
      var f = new File(fullPath, 'write');
      if (f && f.isopen) {
        f.linebreak = 'unix';
        f.eof = 0;
        f.writestring(content);
        f.close();
        return true;
      }
    }
  } catch (e) {
    post('[aura] direct probe write failed (' + fullPath + '): ' + (e && e.message ? e.message : e) + '\n');
  }
  // Fallback: emit on outlet so a legacy [route <sentinel>] →
  // [text @write] chain (if wired) can persist it.
  try {
    if (typeof outlet === 'function' && outletSentinel) {
      outlet(0, outletSentinel, content);
    }
  } catch (e) {
    // outlet not available in test sandbox — fine
  }
  return false;
}

// --- undo ---
// Pops one entry from Live's GLOBAL undo stack. Caveat: this is shared with
// the user's manual edits in Live, so an Aura pill click may undo a user
// action that occurred between two Aura-emitted actions. v1 accepts this.
function tapUndo() {
  return safe(function () {
    return new LiveAPI(null, 'live_set').call('tap_undo');
  }, 'tapUndo');
}

// --- session-level ---
function setTempo(bpm) {
  return safe(function () {
    return new LiveAPI(null, 'live_set').set('tempo', bpm);
  }, 'setTempo');
}

var ROOT_NOTE = {
  C: 0,
  'C#': 1,
  D: 2,
  'D#': 3,
  E: 4,
  F: 5,
  'F#': 6,
  G: 7,
  'G#': 8,
  A: 9,
  'A#': 10,
  B: 11,
};

function setKey(root, mode) {
  return safe(function () {
    var set = new LiveAPI(null, 'live_set');
    if (ROOT_NOTE[root] !== undefined) set.set('root_note', ROOT_NOTE[root]);
    set.set('scale_name', mode === 'minor' ? 'Minor' : 'Major');
    set.set('scale_mode', 1);
  }, 'setKey');
}

// --- tracks ---
function createMidiTrack(name) {
  return safe(function () {
    var set = new LiveAPI(null, 'live_set');
    set.call('create_midi_track', -1);
    var tracks = set.getcount('tracks');
    var t = new LiveAPI(null, 'live_set tracks ' + (tracks - 1));
    if (name) t.set('name', name);
    return tracks - 1;
  }, 'createMidiTrack');
}

function createAudioTrack(name) {
  return safe(function () {
    var set = new LiveAPI(null, 'live_set');
    set.call('create_audio_track', -1);
    var tracks = set.getcount('tracks');
    var t = new LiveAPI(null, 'live_set tracks ' + (tracks - 1));
    if (name) t.set('name', name);
    return tracks - 1;
  }, 'createAudioTrack');
}

function selectTrack(idx) {
  return safe(function () {
    return new LiveAPI(null, 'live_set view').set('selected_track', 'id ' + idx);
  }, 'selectTrack');
}

// --- devices ---
// insert_device only works for native Live devices. For M4L (Transient Master,
// some Ableton-shipped instruments) we fall back to browser.load_item.
var NATIVE_DEVICE_HINTS = [
  'EQ Eight',
  'EQ Three',
  'Saturator',
  'Compressor',
  'Compressor 2',
  'Limiter',
  'Reverb',
  'Delay',
  'Echo',
  'Chorus-Ensemble',
  'Utility',
  'Auto Filter',
  'Auto Pan',
  'Phaser-Flanger',
  'Redux',
  'Drum Buss',
];

function walkForName(node, name, depth) {
  if (depth === undefined) depth = 0;
  if (depth > 6) return null;
  var count = node.getcount('children');
  for (var i = 0; i < count; i++) {
    var child = new LiveAPI(null, node.path + ' children ' + i);
    var cn = child.get('name')[0];
    if (cn === name) return child;
    if (child.get('is_folder')[0]) {
      var hit = walkForName(child, name, depth + 1);
      if (hit) return hit;
    }
  }
  return null;
}

function loadDevice(trackIdx, deviceName) {
  return safe(function () {
    var t = new LiveAPI(null, 'live_set tracks ' + trackIdx);
    if (NATIVE_DEVICE_HINTS.indexOf(deviceName) >= 0) {
      t.call('insert_device', deviceName, -1);
      return t.getcount('devices') - 1;
    }
    // M4L / Pack fallback — walk browser and load_item.
    var browser = new LiveAPI(null, 'live_app browser');
    var folders = ['audio_effects', 'instruments', 'max_for_live'];
    for (var f = 0; f < folders.length; f++) {
      var root = new LiveAPI(null, 'live_app browser ' + folders[f]);
      var item = walkForName(root, deviceName);
      if (item) {
        // select target track first; load_item operates on selection
        new LiveAPI(null, 'live_set view').set('selected_track', 'id ' + trackIdx);
        browser.call('load_item', 'id ' + item.id);
        return t.getcount('devices') - 1;
      }
    }
    logErr('loadDevice', new Error('device not found: ' + deviceName));
    return null;
  }, 'loadDevice');
}

// Match a device on a track by name (returns index or -1).
function findDeviceIndex(trackIdx, deviceName) {
  var t = new LiveAPI(null, 'live_set tracks ' + trackIdx);
  var count = t.getcount('devices');
  for (var i = 0; i < count; i++) {
    var d = new LiveAPI(null, 'live_set tracks ' + trackIdx + ' devices ' + i);
    if (d.get('name')[0] === deviceName) return i;
  }
  return -1;
}

function setDeviceParam(trackIdx, deviceName, paramName, value) {
  return safe(function () {
    var idx = findDeviceIndex(trackIdx, deviceName);
    if (idx < 0) {
      logErr('setDeviceParam', new Error('device not on track: ' + deviceName));
      return;
    }
    var d = new LiveAPI(null, 'live_set tracks ' + trackIdx + ' devices ' + idx);
    var pcount = d.getcount('parameters');
    for (var p = 0; p < pcount; p++) {
      var param = new LiveAPI(
        null,
        'live_set tracks ' + trackIdx + ' devices ' + idx + ' parameters ' + p,
      );
      if (param.get('name')[0] === paramName) {
        param.set('value', value);
        return;
      }
    }
    logErr('setDeviceParam', new Error('param not found: ' + paramName + ' on ' + deviceName));
  }, 'setDeviceParam');
}

function dropSample(path, trackIdx) {
  return safe(function () {
    // Strategy: select track, then create_audio_clip at scene 0.
    new LiveAPI(null, 'live_set view').set('selected_track', 'id ' + trackIdx);
    var t = new LiveAPI(null, 'live_set tracks ' + trackIdx);
    // create_audio_clip(path, time_at_arrangement)
    t.call('create_audio_clip', path, 0);
  }, 'dropSample');
}

// --- load Live factory preset by absolute path (.adg / .adv) ---
//
// Live's browser is path-addressable: `live_app browser.load_item` takes a
// browser-item id. The reliable way to obtain that id for an arbitrary
// filesystem path is browser.load_by_path (Live 11+) or, lacking that,
// selecting the track and using browser_for_path → load_item. We try the
// fastest path first and fall back through several shapes the LOM has
// shipped across recent Live versions.
//
// UNCERTAINTY: the exact name of the load-by-absolute-path call has moved
// across Live versions: known shapes are
//   1. browser.call('load_by_relative_path', path)  // older
//   2. browser.call('load_item', 'path ' + path)    // some 11.x builds
//   3. browser.call('load_item', path)              // tried as a fallback
// We try them in order and log every failure for the user to diagnose.
function loadLivePreset(trackIdx, presetPath) {
  return safe(function () {
    // Select the target track first; load_item operates on the selection.
    new LiveAPI(null, 'live_set view').set('selected_track', 'id ' + trackIdx);
    var browser = new LiveAPI(null, 'live_app browser');

    // Strategy 1: load_by_relative_path with absolute path. Some Live
    // builds accept either flavor; LiveAPI's `call` method tolerates the
    // extra argument quietly when unsupported.
    var attempts = [
      { method: 'load_by_relative_path', args: [presetPath] },
      { method: 'load_item', args: [presetPath] },
      { method: 'load_by_path', args: [presetPath] },
    ];
    for (var i = 0; i < attempts.length; i++) {
      try {
        browser.call.apply(browser, [attempts[i].method].concat(attempts[i].args));
        post('[aura] loadLivePreset: ' + attempts[i].method + ' issued for ' + presetPath + '\n');
        return true;
      } catch (e) {
        // try next
      }
    }
    logErr('loadLivePreset', new Error('no working browser load method for ' + presetPath));
    return false;
  }, 'loadLivePreset');
}

// --- drop a sample into a specific Drum Rack pad ---
//
// LOM walk: tracks[i].devices[j].drum_pads[padMidi]. If the pad already has
// a chain, we replace the first device's sample slot; if not, we add a new
// chain via drum_pad.create_chain() (Live 11+; older builds expose
// add_chain). The Simpler inside each chain has a 'sample' device-property
// that accepts an absolute file path.
//
// UNCERTAINTY: the chain-creation call has multiple shapes across Live
// versions: `create_chain`, `add_chain`, or `create_audio_track`-style
// dispatch on the rack. We try the modern shape first and fall back. The
// sample-load step likewise tries `set` on the simpler's 'sample_file'
// property, then falls back to issuing a 'replace' call on the chain.
function loadSampleIntoDrumPad(trackIdx, deviceIdx, padMidi, samplePath) {
  return safe(function () {
    var padPath =
      'live_set tracks ' + trackIdx + ' devices ' + deviceIdx + ' drum_pads ' + padMidi;
    var pad = new LiveAPI(null, padPath);
    if (!pad || pad.id === 0) {
      logErr(
        'loadSampleIntoDrumPad',
        new Error('drum_pad not found at ' + padPath),
      );
      return false;
    }

    // Ensure the pad has a chain. drum_pads expose getcount('chains').
    var chainCount = 0;
    try {
      chainCount = pad.getcount('chains');
    } catch (e) {
      chainCount = 0;
    }
    if (chainCount === 0) {
      var created = false;
      var addAttempts = ['create_chain', 'add_chain'];
      for (var i = 0; i < addAttempts.length; i++) {
        try {
          pad.call(addAttempts[i]);
          created = true;
          break;
        } catch (e) {
          // next
        }
      }
      if (!created) {
        // Last resort: hot-swap by selecting the pad and using the browser
        // to load the sample. This relies on Simpler auto-creating a chain
        // on first drop.
        try {
          new LiveAPI(null, 'live_set view').set('selected_track', 'id ' + trackIdx);
          pad.call('select');
          var browser = new LiveAPI(null, 'live_app browser');
          browser.call('load_item', samplePath);
          return true;
        } catch (e2) {
          logErr('loadSampleIntoDrumPad', new Error('could not create chain on pad'));
          return false;
        }
      }
    }

    // Walk to the first device in the chain and set its sample. A fresh
    // chain may not yet have a sampler — load the sample via the browser
    // while the pad is selected, which lets Live materialize a Simpler.
    var chainPath = padPath + ' chains 0';
    var chain = new LiveAPI(null, chainPath);
    var devCount = 0;
    try {
      devCount = chain.getcount('devices');
    } catch (e) {
      devCount = 0;
    }

    if (devCount === 0) {
      try {
        new LiveAPI(null, 'live_set view').set('selected_track', 'id ' + trackIdx);
        pad.call('select');
        var browser2 = new LiveAPI(null, 'live_app browser');
        browser2.call('load_item', samplePath);
        return true;
      } catch (e) {
        logErr('loadSampleIntoDrumPad', new Error('failed to load sample via browser'));
        return false;
      }
    }

    // There's already a device — set its sample-file property if it's a
    // Simpler/Sampler. The LOM property is 'sample_file' on Simpler.
    var dev = new LiveAPI(null, chainPath + ' devices 0');
    try {
      dev.set('sample_file', samplePath);
      return true;
    } catch (e) {
      // Fall back to selecting + loading via browser.
      try {
        new LiveAPI(null, 'live_set view').set('selected_track', 'id ' + trackIdx);
        pad.call('select');
        var browser3 = new LiveAPI(null, 'live_app browser');
        browser3.call('load_item', samplePath);
        return true;
      } catch (e2) {
        logErr('loadSampleIntoDrumPad', e2);
        return false;
      }
    }
  }, 'loadSampleIntoDrumPad');
}

// --- listTracks (read-only via JSON dump) ---
// Writes the result to ~/Music/Ableton/aura-tracks.json so the companion can
// pick it up via the read_tracks_probe Tauri command. Mirrors probe-params.js.
function trackTypeFromPath(path) {
  // path examples:
  //   "live_set tracks 0"            → regular track (midi or audio)
  //   "live_set return_tracks 0"     → return
  //   "live_set master_track"        → main
  if (path.indexOf('return_tracks') >= 0) return 'return';
  if (path.indexOf('master_track') >= 0) return 'main';
  return null;
}

function collectTrackInfo(path, index) {
  var t = new LiveAPI(null, path);
  var name = t.get('name')[0];
  var hasMidi = t.get('has_midi_input')[0];
  var armed;
  try {
    armed = t.get('arm')[0];
  } catch (e) {
    armed = 0;
  }
  var visible;
  try {
    visible = t.get('is_visible')[0];
  } catch (e) {
    visible = 1;
  }
  var explicitType = trackTypeFromPath(path);
  var type;
  if (explicitType) {
    type = explicitType;
  } else {
    type = hasMidi ? 'midi' : 'audio';
  }
  return {
    index: index,
    name: name == null ? '' : String(name),
    type: type,
    hasMidiInput: !!hasMidi,
    isArmed: !!armed,
    isVisible: !!visible,
  };
}

function buildTrackList() {
  var set = new LiveAPI(null, 'live_set');
  var count = set.getcount('tracks');
  var list = [];
  for (var i = 0; i < count; i++) {
    list.push(collectTrackInfo('live_set tracks ' + i, i));
  }
  var rcount = set.getcount('return_tracks');
  for (var r = 0; r < rcount; r++) {
    list.push(collectTrackInfo('live_set return_tracks ' + r, count + r));
  }
  // master / main
  try {
    list.push(collectTrackInfo('live_set master_track', count + rcount));
  } catch (e) {
    // ignore — some Live versions may not expose master_track this way
  }
  return list;
}

function listTracks() {
  return safe(function () {
    var list = buildTrackList();
    var json = JSON.stringify(list);
    // Write probe JSON directly via Max File API — no patcher routing
    // required. The companion's read_tracks_probe Tauri command reads
    // PROBE_ROOT/aura-tracks.json back. Falls back to outlet for any
    // patcher that already has the legacy [route tracks-result] chain.
    writeProbeFile('aura-tracks.json', json, 'tracks-result');
    return list;
  }, 'listTracks');
}

// --- verifyTrack (read-only via JSON dump) ---
// Walks one track's devices and clip slots, builds a single JSON blob and
// writes it via outlet so the patcher can route it to
// ~/Music/Ableton/aura-track-info.json. The companion reads it back via
// the read_track_info_probe Tauri command to confirm a track's ACTUAL
// state after a write operation.
//
// outputRouting is the smoking-gun field: when a MIDI track shows
// "No Output", the previous loadDevice/loadLivePreset call silently failed.
//
// clipSlots defaults to scenes 0..7. Cap is configurable so a verification
// of a deep session doesn't bloat the OSC payload.
function readOutputRouting(t) {
  // Modern Live (11+) exposes output_routing_type as a JSON-encoded
  // {display_name, identifier}. Older builds fall back to a raw
  // current_output_routing string. Either way, we want the display name.
  try {
    var raw = t.get('output_routing_type');
    if (raw && raw.length) {
      var v = raw[0];
      if (typeof v === 'string') {
        try {
          var parsed = JSON.parse(v);
          if (parsed && parsed.display_name) return String(parsed.display_name);
        } catch (e) {
          // not JSON — treat the raw string as the display name itself
          if (v) return v;
        }
      } else if (v && v.display_name) {
        return String(v.display_name);
      }
    }
  } catch (e) {
    // try legacy
  }
  try {
    var legacy = t.get('current_output_routing');
    if (legacy && legacy.length && legacy[0]) return String(legacy[0]);
  } catch (e) {
    // give up
  }
  return '';
}

function readDeviceInfo(trackIdx, devIdx) {
  var d = new LiveAPI(
    null,
    'live_set tracks ' + trackIdx + ' devices ' + devIdx,
  );
  var name = '';
  var className = '';
  var isInstrument = false;
  var preset = '';
  try {
    name = String(d.get('name')[0] || '');
  } catch (e) {}
  try {
    className = String(d.get('class_name')[0] || '');
  } catch (e) {}
  try {
    // type=1 means instrument in the LOM device taxonomy
    var typeArr = d.get('type');
    if (typeArr && typeArr.length) isInstrument = Number(typeArr[0]) === 1;
  } catch (e) {}
  // class_display_name often carries the preset name when the device was
  // loaded from a .adv / .adg. Best-effort; absent for hand-built racks.
  try {
    var cdn = d.get('class_display_name');
    if (cdn && cdn.length && cdn[0]) preset = String(cdn[0]);
  } catch (e) {}
  var info = {
    index: devIdx,
    name: name,
    className: className,
    isInstrument: isInstrument,
  };
  if (preset && preset !== name) info.presetName = preset;
  return info;
}

function readClipSlotInfo(trackIdx, sceneIdx) {
  var slotPath = 'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx;
  var slot = new LiveAPI(null, slotPath);
  var has = false;
  try {
    has = !!slot.get('has_clip')[0];
  } catch (e) {
    has = false;
  }
  var out = { sceneIndex: sceneIdx, hasClip: has };
  if (!has) return out;
  var clip = new LiveAPI(null, slotPath + ' clip');
  try {
    var cn = clip.get('name');
    if (cn && cn.length && cn[0]) out.name = String(cn[0]);
  } catch (e) {}
  try {
    var ls = clip.get('length');
    if (ls && ls.length) out.lengthBeats = Number(ls[0]);
  } catch (e) {}
  try {
    // get_notes_extended would be richer but is expensive; the LOM exposes
    // a cached note count via getcount on Live 12. Fall back to 0.
    var nc = 0;
    try {
      nc = clip.getcount('notes');
    } catch (e1) {
      nc = 0;
    }
    out.noteCount = nc;
  } catch (e) {}
  try {
    var lp = clip.get('looping');
    if (lp && lp.length) out.isLooping = !!lp[0];
  } catch (e) {}
  return out;
}

function verifyTrack(trackIdx, sceneCap) {
  return safe(function () {
    var cap = typeof sceneCap === 'number' && sceneCap > 0 ? sceneCap | 0 : 8;
    var t = new LiveAPI(null, 'live_set tracks ' + trackIdx);
    if (!t || t.id === 0) {
      logErr('verifyTrack', new Error('track not found at index ' + trackIdx));
      var emptyJson = JSON.stringify({
        index: trackIdx,
        name: '',
        type: 'midi',
        hasMidiInput: false,
        isArmed: false,
        outputRouting: '',
        deviceCount: 0,
        devices: [],
        clipSlots: [],
      });
      writeProbeFile('aura-track-info.json', emptyJson, 'track-info-result');
      return null;
    }
    var name = '';
    try {
      name = String(t.get('name')[0] || '');
    } catch (e) {}
    var hasMidi = false;
    try {
      hasMidi = !!t.get('has_midi_input')[0];
    } catch (e) {}
    var armed = false;
    try {
      armed = !!t.get('arm')[0];
    } catch (e) {}

    var devCount = 0;
    try {
      devCount = t.getcount('devices');
    } catch (e) {
      devCount = 0;
    }
    var devices = [];
    for (var i = 0; i < devCount; i++) {
      devices.push(readDeviceInfo(trackIdx, i));
    }

    var clipSlots = [];
    for (var s = 0; s < cap; s++) {
      clipSlots.push(readClipSlotInfo(trackIdx, s));
    }

    var info = {
      index: trackIdx,
      name: name,
      type: hasMidi ? 'midi' : 'audio',
      hasMidiInput: hasMidi,
      isArmed: armed,
      outputRouting: readOutputRouting(t),
      deviceCount: devCount,
      devices: devices,
      clipSlots: clipSlots,
    };
    var json = JSON.stringify(info);
    // Direct file write via Max File API — no patcher routing needed.
    // Falls back to outlet for any legacy patcher with the route chain.
    writeProbeFile('aura-track-info.json', json, 'track-info-result');
    return info;
  }, 'verifyTrack');
}

// --- MIDI clips ---
function createMidiClip(trackIdx, sceneIdx, lengthBeats) {
  return safe(function () {
    var slot = new LiveAPI(
      null,
      'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx,
    );
    slot.call('create_clip', lengthBeats);
  }, 'createMidiClip');
}

// Decode a flat OSC payload (the form aura-dispatch passes through) into
// a notes array suitable for Live's add_new_notes call.
//   args layout: [noteCount, pitch1, start1, dur1, vel1, pitch2, ...]
function decodeNoteArgs(args) {
  var notes = [];
  if (!args || args.length < 1) return notes;
  var count = args[0] | 0;
  for (var i = 0; i < count; i++) {
    var base = 1 + i * 4;
    if (base + 3 >= args.length) break;
    notes.push({
      pitch: args[base] | 0,
      start_time: Number(args[base + 1]),
      duration: Number(args[base + 2]),
      velocity: args[base + 3] | 0,
      mute: 0,
    });
  }
  return notes;
}

function writeMidiNotes(trackIdx, sceneIdx, noteArgs) {
  return safe(function () {
    var notes = decodeNoteArgs(noteArgs);
    if (notes.length === 0) return;
    var slot = new LiveAPI(
      null,
      'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx,
    );
    var hasClip = slot.get('has_clip')[0];
    if (!hasClip) {
      // Auto-create the clip when the slot is empty so the agent can't
      // accidentally write into a non-existent clip. Round the length up
      // to the nearest 4-beat bar so loops feel natural in Session view.
      var maxEnd = 0;
      for (var i = 0; i < notes.length; i++) {
        var e = notes[i].start_time + notes[i].duration;
        if (e > maxEnd) maxEnd = e;
      }
      var lenBeats = maxEnd > 0 ? Math.ceil(maxEnd / 4) * 4 : 4;
      slot.call('create_clip', lenBeats);
    }
    var clip = new LiveAPI(
      null,
      'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx + ' clip',
    );
    // Live 11+ API: add_new_notes takes a dictionary {notes: [...]}.
    clip.call('add_new_notes', { notes: notes });
  }, 'writeMidiNotes');
}

function setClipLoop(trackIdx, sceneIdx, loop, startBeat, lengthBeats) {
  return safe(function () {
    var clip = new LiveAPI(
      null,
      'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx + ' clip',
    );
    clip.set('looping', loop ? 1 : 0);
    if (typeof startBeat === 'number' && !isNaN(startBeat)) {
      clip.set('loop_start', startBeat);
    }
    if (typeof lengthBeats === 'number' && !isNaN(lengthBeats)) {
      var start = typeof startBeat === 'number' && !isNaN(startBeat) ? startBeat : 0;
      clip.set('loop_end', start + lengthBeats);
    }
  }, 'setClipLoop');
}

function armTrack(trackIdx, armed) {
  return safe(function () {
    new LiveAPI(null, 'live_set tracks ' + trackIdx).set('arm', armed ? 1 : 0);
  }, 'armTrack');
}

function launchClip(trackIdx, sceneIdx) {
  return safe(function () {
    var slot = new LiveAPI(
      null,
      'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx,
    );
    var hasClip = slot.get('has_clip')[0];
    if (!hasClip) {
      logErr('launchClip', new Error('no clip at slot ' + trackIdx + '/' + sceneIdx));
      return;
    }
    var clip = new LiveAPI(
      null,
      'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx + ' clip',
    );
    clip.call('fire');
  }, 'launchClip');
}

function launchScene(sceneIdx) {
  return safe(function () {
    new LiveAPI(null, 'live_set scenes ' + sceneIdx).call('fire');
  }, 'launchScene');
}

// --- sidechain routing ---
// Returns the parameter index for `paramName` on the device at
// tracks[trackIdx].devices[deviceIdx], or -1 if not present.
function findParamIndex(trackIdx, deviceIdx, paramName) {
  var d = new LiveAPI(
    null,
    'live_set tracks ' + trackIdx + ' devices ' + deviceIdx,
  );
  var pcount = d.getcount('parameters');
  for (var p = 0; p < pcount; p++) {
    var param = new LiveAPI(
      null,
      'live_set tracks ' + trackIdx + ' devices ' + deviceIdx + ' parameters ' + p,
    );
    if (param.get('name')[0] === paramName) return p;
  }
  return -1;
}

// Match a sidechain candidate name from a list of acceptable names.
// Returns the first param name that exists on the device, else null.
function pickPresentParam(trackIdx, deviceIdx, candidateNames) {
  for (var i = 0; i < candidateNames.length; i++) {
    if (findParamIndex(trackIdx, deviceIdx, candidateNames[i]) >= 0) {
      return candidateNames[i];
    }
  }
  return null;
}

function setSidechainSource(targetTrackIdx, deviceIdx, sourceTrackIdx) {
  return safe(function () {
    var devicePath =
      'live_set tracks ' + targetTrackIdx + ' devices ' + deviceIdx;
    var d = new LiveAPI(null, devicePath);
    if (!d || d.id === 0) {
      logErr(
        'setSidechainSource',
        new Error('device not found at ' + targetTrackIdx + '/' + deviceIdx),
      );
      return;
    }
    // Sidechain controls live on the device's mixer/routing chain accessed
    // via the device's `view` or via the device's exposed parameters. The
    // Compressor exposes "Sidechain Mode" as a parameter when sidechain is
    // available. To toggle sidechain on and pick a source, we use the
    // device-level properties exposed on a Compressor:
    //   - parameter "Sidechain" or "S/C On"   (enable)
    //   - device property "available_input_routing_types"
    //     and "input_routing_type" on the audio_input_routing channel.
    //
    // Newer Live versions (11+) expose audio_inputs / audio_outputs on
    // devices that support sidechain. Try the modern API first; fall
    // back to the parameter-driven approach.
    var enabled = false;
    var enableParam = pickPresentParam(targetTrackIdx, deviceIdx, [
      'S/C On',
      'Sidechain',
      'Sidechain Mode',
    ]);
    if (enableParam) {
      var enableIdx = findParamIndex(targetTrackIdx, deviceIdx, enableParam);
      new LiveAPI(null, devicePath + ' parameters ' + enableIdx).set('value', 1);
      enabled = true;
    }
    // Modern API path: device.audio_inputs[0].routing_type
    var modernOk = false;
    try {
      var aiCount = d.getcount('audio_inputs');
      if (aiCount > 0) {
        // The sidechain input is typically the second audio_input (index 1)
        // because the first is the main audio in. Fall back to 0 if there's
        // only one.
        var inIdx = aiCount > 1 ? 1 : 0;
        var input = new LiveAPI(null, devicePath + ' audio_inputs ' + inIdx);
        // Routing type identifies a track. Iterate available types and find
        // one whose display_name matches the source track's name.
        var srcTrack = new LiveAPI(null, 'live_set tracks ' + sourceTrackIdx);
        var srcName = srcTrack.get('name')[0];
        var typesJson = input.get('available_routing_types');
        // available_routing_types comes back as a JSON-encoded list of
        // {display_name, identifier} on Live 11+. The LOM occasionally
        // returns it pre-parsed; handle both shapes.
        var types = null;
        if (typeof typesJson === 'string') {
          try {
            types = JSON.parse(typesJson);
          } catch (e1) {
            types = null;
          }
        } else if (typesJson && typesJson.available_routing_types) {
          types = typesJson.available_routing_types;
        }
        if (types && types.length) {
          for (var ti = 0; ti < types.length; ti++) {
            if (types[ti].display_name === srcName) {
              input.set('routing_type', JSON.stringify(types[ti]));
              modernOk = true;
              break;
            }
          }
        }
      }
    } catch (e) {
      // fall through to legacy
    }
    if (!enabled && !modernOk) {
      logErr(
        'setSidechainSource',
        new Error(
          'device does not appear sidechain-capable: ' + (d.get('name')[0] || ''),
        ),
      );
    }
  }, 'setSidechainSource');
}

function setMixer(trackIdx, kvPairs) {
  return safe(function () {
    for (var i = 0; i < kvPairs.length; i += 2) {
      var key = kvPairs[i];
      var val = kvPairs[i + 1];
      if (key === 'volume') {
        new LiveAPI(null, 'live_set tracks ' + trackIdx + ' mixer_device volume').set('value', val);
      } else if (key === 'panning') {
        new LiveAPI(null, 'live_set tracks ' + trackIdx + ' mixer_device panning').set('value', val);
      } else if (key === 'mute') {
        new LiveAPI(null, 'live_set tracks ' + trackIdx).set('mute', val ? 1 : 0);
      } else if (key === 'solo') {
        new LiveAPI(null, 'live_set tracks ' + trackIdx).set('solo', val ? 1 : 0);
      }
    }
  }, 'setMixer');
}

// --- destructive: tier-1 single-item deletes ---
// All three rely on Live's undo stack so the action pill click + Cmd+Z
// both still rescue. Tier-2 batch deletes (delete-all-tracks) are
// enforced via the system prompt — the agent must enumerate + confirm
// before calling these in a loop.
function deleteTrack(trackIdx) {
  return safe(function () {
    return new LiveAPI(null, 'live_set').call('delete_track', trackIdx);
  }, 'deleteTrack');
}

function deleteClip(trackIdx, sceneIdx) {
  return safe(function () {
    var slot = new LiveAPI(null, 'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx);
    return slot.call('delete_clip');
  }, 'deleteClip');
}

function deleteDevice(trackIdx, deviceIdx) {
  return safe(function () {
    var track = new LiveAPI(null, 'live_set tracks ' + trackIdx);
    return track.call('delete_device', deviceIdx);
  }, 'deleteDevice');
}

// --- groove ---
// Find a groove in live_set.groove_pool by name. Returns its LiveAPI id (as a
// string suitable for setting clip.groove) or null. UNCERTAINTY: the
// groove_pool LOM path is stable from Live 9 onward, but the per-groove
// `name` child differs subtly across builds (some builds expose `name`
// directly on the groove; some only on its child). We try both.
function findGrooveByName(name) {
  try {
    var pool = new LiveAPI(null, 'live_set groove_pool');
    var count = pool.getcount('grooves');
    for (var i = 0; i < count; i++) {
      var g = new LiveAPI(null, 'live_set groove_pool grooves ' + i);
      var gn = '';
      try {
        gn = g.get('name')[0];
      } catch (e) {
        gn = '';
      }
      if (gn === name) return g;
    }
  } catch (e) {
    logErr('findGrooveByName', e);
  }
  return null;
}

function applyGroove(trackIdx, sceneIdx, grooveName, amount, optionalPairs) {
  return safe(function () {
    var clipPath =
      'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx + ' clip';
    var clip = new LiveAPI(null, clipPath);
    if (!clip || clip.id === 0) {
      logErr('applyGroove', new Error('no clip at ' + trackIdx + '/' + sceneIdx));
      return false;
    }
    var groove = findGrooveByName(grooveName);
    if (groove && groove.id) {
      // Try a series of known shapes for assigning a groove to a clip. Live
      // 10 used `groove` as a settable id; Live 11+ uses `timing_groove`.
      var attempts = [
        { prop: 'groove', val: 'id ' + groove.id },
        { prop: 'timing_groove', val: 'id ' + groove.id },
      ];
      var assigned = false;
      for (var i = 0; i < attempts.length; i++) {
        try {
          clip.set(attempts[i].prop, attempts[i].val);
          post('[aura] applyGroove: set ' + attempts[i].prop + '\n');
          assigned = true;
          break;
        } catch (e) {
          // try next
        }
      }
      if (!assigned) {
        logErr('applyGroove', new Error('no working clip-groove property'));
      }
      // Amount + optional axes are set on the groove itself.
      try {
        groove.set('amount', amount);
      } catch (e) {
        /* not all builds expose amount */
      }
      for (var p = 0; p + 1 < optionalPairs.length; p += 2) {
        var key = optionalPairs[p];
        var val = optionalPairs[p + 1];
        try {
          if (key === 'timing') groove.set('timing_amount', val);
          else if (key === 'random') groove.set('random_amount', val);
          else if (key === 'velocity') groove.set('velocity_amount', val);
        } catch (e2) {
          // ignore — older builds may not support every axis
        }
      }
      return true;
    }
    // Fallback: no matching groove in the pool. Set raw clip swing if
    // possible. Live exposes clip-level 'swing_amount' on session clips.
    try {
      clip.set('swing_amount', amount);
      post('[aura] applyGroove: groove "' + grooveName + '" not in pool; set raw clip swing\n');
      return true;
    } catch (e) {
      logErr(
        'applyGroove',
        new Error(
          'groove "' + grooveName + '" not in pool and clip swing not supported',
        ),
      );
      return false;
    }
  }, 'applyGroove');
}

// --- quantize ---
// Live's clip.quantize takes a (grid_id, amount) pair. grid_id is an int
// constant in Live 11+ (see Live API docs Quantization enum). The mapping
// here matches stable values; if Live rejects the int we fall back to the
// string form some 10.x builds accept.
var GRID_ID = {
  '1/4': 4,
  '1/8': 5,
  '1/16': 6,
  '1/32': 7,
  '1/4t': 12,
  '1/8t': 13,
  '1/16t': 14,
};

function quantizeClip(trackIdx, sceneIdx, gridDivision, amount, swingPercent) {
  return safe(function () {
    var clipPath =
      'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx + ' clip';
    var clip = new LiveAPI(null, clipPath);
    if (!clip || clip.id === 0) {
      logErr('quantizeClip', new Error('no clip at ' + trackIdx + '/' + sceneIdx));
      return false;
    }
    // Optional pre-quantize swing — applied via the clip's swing_amount when
    // available. swingPercent 50..75 → 0..0.5 amount.
    if (typeof swingPercent === 'number' && swingPercent > 50) {
      try {
        clip.set('swing_amount', (swingPercent - 50) / 50);
      } catch (e) {
        /* fine, not all clips expose it */
      }
    }
    var gid = GRID_ID[gridDivision];
    var attempts = [];
    if (typeof gid === 'number') attempts.push([gid, amount]);
    attempts.push([gridDivision, amount]); // string form fallback
    for (var i = 0; i < attempts.length; i++) {
      try {
        clip.call('quantize', attempts[i][0], attempts[i][1]);
        post('[aura] quantizeClip: ' + gridDivision + ' @ ' + amount + '\n');
        return true;
      } catch (e) {
        // try next
      }
    }
    logErr('quantizeClip', new Error('no working clip.quantize shape'));
    return false;
  }, 'quantizeClip');
}

// --- automation ---
// Live exposes per-clip automation via clip.automation_envelope(parameter)
// → envelope.insert_step / add_value_at_time. The actual method names have
// drifted across versions; we try the modern shape first.
function writeAutomation(trackIdx, sceneIdx, deviceIdx, paramName, flatPoints) {
  return safe(function () {
    // Locate the device parameter object.
    var dPath = 'live_set tracks ' + trackIdx + ' devices ' + deviceIdx;
    var d = new LiveAPI(null, dPath);
    if (!d || d.id === 0) {
      logErr('writeAutomation', new Error('device not found at ' + trackIdx + '/' + deviceIdx));
      return false;
    }
    var pidx = -1;
    var pcount = d.getcount('parameters');
    for (var p = 0; p < pcount; p++) {
      var param = new LiveAPI(null, dPath + ' parameters ' + p);
      if (param.get('name')[0] === paramName) {
        pidx = p;
        break;
      }
    }
    if (pidx < 0) {
      logErr('writeAutomation', new Error('param not found: ' + paramName));
      return false;
    }
    var clipPath =
      'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx + ' clip';
    var clip = new LiveAPI(null, clipPath);
    if (!clip || clip.id === 0) {
      logErr('writeAutomation', new Error('no clip at ' + trackIdx + '/' + sceneIdx));
      return false;
    }
    var paramObj = new LiveAPI(null, dPath + ' parameters ' + pidx);

    // Decode flat points: [count, t1, v1, c1, t2, v2, c2, ...]
    var count = flatPoints[0] | 0;
    var points = [];
    for (var i = 0; i < count; i++) {
      var base = 1 + i * 3;
      if (base + 2 >= flatPoints.length) break;
      points.push({
        time: Number(flatPoints[base]),
        value: Number(flatPoints[base + 1]),
        curve: String(flatPoints[base + 2] || 'linear'),
      });
    }

    // Try to obtain an envelope via clip.automation_envelope or
    // create_automation_envelope. Modern shape first.
    var envelope = null;
    var envAttempts = ['automation_envelope', 'create_automation_envelope'];
    for (var a = 0; a < envAttempts.length; a++) {
      try {
        clip.call(envAttempts[a], 'id ' + paramObj.id);
        // Some builds return the envelope id via the next get; others
        // require subsequent traversal. We optimistically address by id.
        envelope = paramObj; // direct param access as fallback handle
        break;
      } catch (e) {
        // try next
      }
    }

    var inserted = 0;
    for (var pi = 0; pi < points.length; pi++) {
      var pt = points[pi];
      var ok = false;
      try {
        // Preferred: clip.call('add_value_at_time', ...) with the param id.
        clip.call('add_value_at_time', 'id ' + paramObj.id, pt.time, pt.value);
        ok = true;
      } catch (e) {
        // Fallback: paramObj.call('add_value_at_time', ...).
        try {
          paramObj.call('add_value_at_time', pt.time, pt.value);
          ok = true;
        } catch (e2) {
          // give up on this point
        }
      }
      if (ok) inserted++;
    }
    post('[aura] writeAutomation: inserted ' + inserted + '/' + points.length + ' points\n');
    return inserted > 0;
  }, 'writeAutomation');
}

// --- macro mapping ---
// Rack macros expose a learn-and-map pattern via the Rack device's
// `parameters` and chains. The official LOM uses `available_routing_types`
// for routing and `add_macro_mapping` / set on the rack's macro
// parameter. We try the known shapes.
function mapMacroToParam(
  trackIdx,
  rackDeviceIdx,
  paramTrackIdx,
  paramDeviceIdx,
  paramName,
  macroIdx,
) {
  return safe(function () {
    var rackPath = 'live_set tracks ' + trackIdx + ' devices ' + rackDeviceIdx;
    var rack = new LiveAPI(null, rackPath);
    if (!rack || rack.id === 0) {
      logErr('mapMacroToParam', new Error('rack not found'));
      return false;
    }
    var targetParamPath =
      'live_set tracks ' + paramTrackIdx + ' devices ' + paramDeviceIdx;
    var target = new LiveAPI(null, targetParamPath);
    var pcount = target.getcount('parameters');
    var paramObj = null;
    for (var p = 0; p < pcount; p++) {
      var cand = new LiveAPI(null, targetParamPath + ' parameters ' + p);
      if (cand.get('name')[0] === paramName) {
        paramObj = cand;
        break;
      }
    }
    if (!paramObj) {
      logErr('mapMacroToParam', new Error('param not found: ' + paramName));
      return false;
    }
    // Try add_macro_mapping (Live 11+).
    var attempts = [
      function () {
        rack.call('add_macro_mapping', macroIdx, 'id ' + paramObj.id);
      },
      function () {
        // Some older shapes: macro_to_parameter(idx, id)
        rack.call('macro_to_parameter', macroIdx, 'id ' + paramObj.id);
      },
    ];
    for (var i = 0; i < attempts.length; i++) {
      try {
        attempts[i]();
        post('[aura] mapMacroToParam: bound macro ' + macroIdx + '\n');
        return true;
      } catch (e) {
        // try next
      }
    }
    logErr('mapMacroToParam', new Error('no working macro-mapping API'));
    return false;
  }, 'mapMacroToParam');
}

// --- return tracks ---
function createReturnTrack(name) {
  return safe(function () {
    var set = new LiveAPI(null, 'live_set');
    set.call('create_return_track');
    var rcount = set.getcount('return_tracks');
    if (rcount > 0 && name) {
      var r = new LiveAPI(null, 'live_set return_tracks ' + (rcount - 1));
      r.set('name', name);
    }
    return rcount - 1;
  }, 'createReturnTrack');
}

// --- sends ---
// Convert dB to Live's 0..1 send value. Live's send.value is a normalized
// 0..1 representation; the exact mapping isn't a simple linear dB scale.
// For ergonomic use we treat 0 dB → 0.85 (Live's "unity" send tick) and
// scale linearly above/below in a way that feels musical. The helper
// writes the normalized value directly when the caller passes 0..1; if
// they pass anything below 0 or above 6 we assume dB.
function dbToSendValue(db) {
  // Live's mixer_device.sends[i].value is normalized 0..1 with a non-linear
  // taper. The exact curve isn't documented and varies by Live build, so
  // we approximate: -inf..0 dB → 0..0.85, 0..6 dB → 0.85..1.0. Good enough
  // for an agent-driven knob nudge.
  if (db <= -60) return 0;
  if (db <= 0) return 0.85 * (1 + db / 60); // -60..0 → 0..0.85
  return Math.min(1, 0.85 + (db / 6) * 0.15);
}

function setSend(trackIdx, returnIdx, db) {
  return safe(function () {
    var v = dbToSendValue(db);
    new LiveAPI(
      null,
      'live_set tracks ' + trackIdx + ' mixer_device sends ' + returnIdx,
    ).set('value', v);
  }, 'setSend');
}

// --- group tracks ---
// No direct API; pattern is select the tracks, then call the application
// view's group action. UNCERTAINTY: group_selected_tracks isn't always
// exposed; some Live builds require application.view.do_action or a key
// command. We try several shapes.
function groupTracks(groupName, trackIndices) {
  return safe(function () {
    if (!trackIndices || trackIndices.length === 0) {
      logErr('groupTracks', new Error('no track indices supplied'));
      return false;
    }
    // Selecting multiple tracks: set selected_track to the first, then
    // call select_track on each additional. Live's API surface for multi-
    // select is sparse, so single-select + group only catches the head
    // track in some builds. Document the gap.
    var view = new LiveAPI(null, 'live_set view');
    view.set('selected_track', 'id ' + trackIndices[0]);
    var appView = new LiveAPI(null, 'live_app view');
    var attempts = [
      function () {
        appView.call('group_selected_tracks');
      },
      function () {
        appView.call('do_action', 'GroupTracks');
      },
    ];
    for (var i = 0; i < attempts.length; i++) {
      try {
        attempts[i]();
        post('[aura] groupTracks: grouped via attempt ' + i + '\n');
        // Best-effort rename: the newly created group track is the
        // most-recently inserted group. Walk tracks looking for the new
        // group (is_foldable === 1) and rename it.
        var set = new LiveAPI(null, 'live_set');
        var count = set.getcount('tracks');
        for (var t = count - 1; t >= 0; t--) {
          var tt = new LiveAPI(null, 'live_set tracks ' + t);
          var foldable = 0;
          try {
            foldable = tt.get('is_foldable')[0];
          } catch (e) {
            foldable = 0;
          }
          if (foldable) {
            tt.set('name', groupName);
            break;
          }
        }
        return true;
      } catch (e) {
        // try next
      }
    }
    logErr('groupTracks', new Error('no working group-tracks API'));
    return false;
  }, 'groupTracks');
}

// --- color ---
// Live exposes color_index (1..70) directly. For hex strings we map to the
// nearest preset via a tiny LUT. The LUT is intentionally coarse — a full
// 70-entry table would be brittle across Live themes; the agent normally
// passes an explicit index when it cares.
function hexToColorIndex(hex) {
  // Strip # and parse.
  var h = String(hex).replace(/^#/, '');
  if (h.length === 3) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  }
  if (h.length !== 6) return 14; // default reasonable color
  var r = parseInt(h.substring(0, 2), 16);
  var g = parseInt(h.substring(2, 4), 16);
  var b = parseInt(h.substring(4, 6), 16);
  // Tiny LUT keyed by dominant channel — enough for "red/green/blue/orange/
  // purple" intent. Indices below are sane Live preset slots.
  if (r > 200 && g < 100 && b < 100) return 1; // red
  if (r > 200 && g > 150 && b < 100) return 5; // orange
  if (r > 200 && g > 200 && b < 100) return 9; // yellow
  if (g > 200 && r < 150 && b < 150) return 13; // green
  if (b > 200 && r < 150 && g < 150) return 19; // blue
  if (r > 150 && b > 200) return 23; // purple
  return 14;
}

function setTrackColor(trackIdx, color) {
  return safe(function () {
    var idx;
    if (typeof color === 'number') {
      idx = color | 0;
    } else {
      idx = hexToColorIndex(color);
    }
    new LiveAPI(null, 'live_set tracks ' + trackIdx).set('color_index', idx);
  }, 'setTrackColor');
}

// --- rename ---
function renameTrack(trackIdx, name) {
  return safe(function () {
    new LiveAPI(null, 'live_set tracks ' + trackIdx).set('name', name);
  }, 'renameTrack');
}

function renameScene(sceneIdx, name) {
  return safe(function () {
    new LiveAPI(null, 'live_set scenes ' + sceneIdx).set('name', name);
  }, 'renameScene');
}

// --- time signature ---
function setTimeSignature(numerator, denominator) {
  return safe(function () {
    var s = new LiveAPI(null, 'live_set');
    s.set('signature_numerator', numerator | 0);
    s.set('signature_denominator', denominator | 0);
  }, 'setTimeSignature');
}

// --- duplicate clip ---
function duplicateClip(srcTrack, srcScene, dstTrack, dstScene) {
  return safe(function () {
    var srcSlot = new LiveAPI(
      null,
      'live_set tracks ' + srcTrack + ' clip_slots ' + srcScene,
    );
    var dstSlot = new LiveAPI(
      null,
      'live_set tracks ' + dstTrack + ' clip_slots ' + dstScene,
    );
    // Modern shape: duplicate_clip_to takes an id.
    try {
      srcSlot.call('duplicate_clip_to', 'id ' + dstSlot.id);
      post('[aura] duplicateClip: duplicate_clip_to\n');
      return true;
    } catch (e) {
      // Fall through to manual copy.
    }
    // Fallback: read notes from src and add to a new clip on dst.
    var hasClip = 0;
    try {
      hasClip = srcSlot.get('has_clip')[0];
    } catch (e) {
      hasClip = 0;
    }
    if (!hasClip) {
      logErr('duplicateClip', new Error('source slot has no clip'));
      return false;
    }
    var srcClip = new LiveAPI(
      null,
      'live_set tracks ' + srcTrack + ' clip_slots ' + srcScene + ' clip',
    );
    var lengthBeats = 4;
    try {
      lengthBeats = Number(srcClip.get('length')[0]) || 4;
    } catch (e) {
      lengthBeats = 4;
    }
    dstSlot.call('create_clip', lengthBeats);
    // get_notes_extended → add_new_notes is the cleanest round-trip on
    // Live 11+. We attempt that and silently bail if the shape isn't
    // supported (in which case the dst clip is empty but at least exists).
    try {
      var notesJson = srcClip.call(
        'get_notes_extended',
        0,
        128,
        0,
        lengthBeats,
      );
      var parsed;
      if (typeof notesJson === 'string') {
        parsed = JSON.parse(notesJson);
      } else {
        parsed = notesJson;
      }
      if (parsed && parsed.notes && parsed.notes.length) {
        var dstClip = new LiveAPI(
          null,
          'live_set tracks ' + dstTrack + ' clip_slots ' + dstScene + ' clip',
        );
        dstClip.call('add_new_notes', { notes: parsed.notes });
      }
    } catch (e) {
      // best-effort
    }
    return true;
  }, 'duplicateClip');
}

// --- capture MIDI ---
// HIGH UNCERTAINTY: Live's "Capture MIDI" is a UI action, not a clean LOM
// call. We try application.action.do('Capture'), then the older
// application.view do_action shapes. If none work, the dispatch still
// returns cleanly so the agent surface stays consistent; the user gets a
// post() log explaining the gap.
function captureMidi() {
  return safe(function () {
    var attempts = [
      function () {
        new LiveAPI(null, 'live_app').call('action', 'Capture');
      },
      function () {
        new LiveAPI(null, 'live_app view').call('do_action', 'Capture');
      },
      function () {
        new LiveAPI(null, 'live_app').call('do_action', 'Capture');
      },
    ];
    for (var i = 0; i < attempts.length; i++) {
      try {
        attempts[i]();
        post('[aura] captureMidi: attempt ' + i + ' succeeded\n');
        return true;
      } catch (e) {
        // try next
      }
    }
    logErr(
      'captureMidi',
      new Error(
        'no working Capture MIDI API; user must use Cmd+Shift+C manually',
      ),
    );
    return false;
  }, 'captureMidi');
}

// --- view ---
function showView(viewName) {
  return safe(function () {
    var v = new LiveAPI(null, 'live_app view');
    var attempts = [
      function () {
        v.call('show_view', viewName);
      },
      function () {
        v.call('focus_view', viewName);
      },
    ];
    for (var i = 0; i < attempts.length; i++) {
      try {
        attempts[i]();
        post('[aura] showView: ' + viewName + ' (attempt ' + i + ')\n');
        return true;
      } catch (e) {
        // try next
      }
    }
    logErr('showView', new Error('no working show_view API for ' + viewName));
    return false;
  }, 'showView');
}

// Export for aura-dispatch.js. In Max V8, modules use CommonJS-style
// `module.exports`; in vitest's ESM loader the same object is reachable via
// named export `helper`.
var helper = {
  tapUndo: tapUndo,
  setTempo: setTempo,
  setKey: setKey,
  createMidiTrack: createMidiTrack,
  createAudioTrack: createAudioTrack,
  selectTrack: selectTrack,
  loadDevice: loadDevice,
  setDeviceParam: setDeviceParam,
  setMixer: setMixer,
  dropSample: dropSample,
  findDeviceIndex: findDeviceIndex,
  listTracks: listTracks,
  buildTrackList: buildTrackList,
  verifyTrack: verifyTrack,
  createMidiClip: createMidiClip,
  writeMidiNotes: writeMidiNotes,
  decodeNoteArgs: decodeNoteArgs,
  setClipLoop: setClipLoop,
  armTrack: armTrack,
  launchClip: launchClip,
  launchScene: launchScene,
  setSidechainSource: setSidechainSource,
  setProbeRoot: setProbeRoot,
  findParamIndex: findParamIndex,
  pickPresentParam: pickPresentParam,
  deleteTrack: deleteTrack,
  deleteClip: deleteClip,
  deleteDevice: deleteDevice,
  loadLivePreset: loadLivePreset,
  loadSampleIntoDrumPad: loadSampleIntoDrumPad,
  applyGroove: applyGroove,
  findGrooveByName: findGrooveByName,
  quantizeClip: quantizeClip,
  writeAutomation: writeAutomation,
  mapMacroToParam: mapMacroToParam,
  createReturnTrack: createReturnTrack,
  setSend: setSend,
  dbToSendValue: dbToSendValue,
  groupTracks: groupTracks,
  setTrackColor: setTrackColor,
  hexToColorIndex: hexToColorIndex,
  renameTrack: renameTrack,
  renameScene: renameScene,
  setTimeSignature: setTimeSignature,
  duplicateClip: duplicateClip,
  captureMidi: captureMidi,
  showView: showView,
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { helper: helper };
  module.exports.helper = helper;
}
