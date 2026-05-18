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
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { helper: helper };
  module.exports.helper = helper;
}
