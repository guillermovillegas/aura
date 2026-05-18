// live-api-helper.js — runs inside Max V8 context. Pure JS, no Node.
// LiveAPI is a global Max-provided constructor; available only when the
// containing device is loaded in Live.
/* eslint-disable */
/* global LiveAPI, post */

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
    // Emit on outlet so the patcher can route to a [text] or
    // [conformpath] → file-write chain. Sentinel message name lets
    // routes target this output deterministically.
    if (typeof outlet === 'function') {
      outlet(0, 'tracks-result', json);
    }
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
      if (typeof outlet === 'function') outlet(0, 'track-info-result', emptyJson);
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
    if (typeof outlet === 'function') {
      // The patcher must route 'track-info-result' to a
      // [text @write ~/Music/Ableton/aura-track-info.json] chain (mirror of
      // 'tracks-result' for listTracks).
      outlet(0, 'track-info-result', json);
    }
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
  findParamIndex: findParamIndex,
  pickPresentParam: pickPresentParam,
  deleteTrack: deleteTrack,
  deleteClip: deleteClip,
  deleteDevice: deleteDevice,
  loadLivePreset: loadLivePreset,
  loadSampleIntoDrumPad: loadSampleIntoDrumPad,
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { helper: helper };
  module.exports.helper = helper;
}
