// live-api-helper.js — runs inside Max V8 context. Pure JS, no Node.
// LiveAPI is a global Max-provided constructor; available only when the
// containing device is loaded in Live.
/* eslint-disable */
/* global LiveAPI, File, post */

// --- Max post() tee → aura-max.log -------------------------------------------
// Every post() call inside this device normally vanishes into Live's Max
// Console, which is invisible to the Aura companion. We monkey-patch the
// global post so every line is also appended to ~/Music/Ableton/aura-max.log
// (under whatever PROBE_ROOT the companion configured). The companion's
// Settings > "Max Log" tab tails that file.
//
// Approach A from the spec: reassign `post`. If v8 silently rejects the
// reassignment, the file will simply never grow — the rest of the device
// keeps working because we call the original via __origPost.
function _appendMaxLog(line) {
  if (!line || typeof File !== 'function') return;
  try {
    var path = PROBE_ROOT + '/aura-max.log';
    var f = new File(path, 'readwrite');
    if (!f || !f.isopen) {
      f = new File(path, 'write');
      if (!f || !f.isopen) return;
    }
    f.position = f.eof;
    f.writestring(new Date().toISOString() + ' ' + line + '\n');
    var size = f.eof;
    f.close();
    if (size > 2 * 1024 * 1024) _rotateMaxLog(path);
  } catch (e) {}
}

function _rotateMaxLog(path) {
  try {
    var cur = new File(path, 'read');
    if (!cur || !cur.isopen) return;
    var content = cur.readstring(cur.eof);
    cur.close();
    var rotated = new File(path + '.1', 'write');
    if (rotated && rotated.isopen) {
      rotated.writestring(content);
      rotated.close();
    }
    var clean = new File(path, 'write');
    if (clean && clean.isopen) clean.close();
  } catch (e) {}
}

var __origPost = (typeof post === 'function') ? post : null;
if (__origPost) {
  try {
    post = function () {
      var args = Array.prototype.slice.call(arguments);
      try {
        __origPost.apply(null, args);
      } catch (e) {}
      try {
        var line = args.map(String).join('');
        // strip trailing newline so we don't write two
        if (line.charAt(line.length - 1) === '\n') {
          line = line.slice(0, -1);
        }
        if (line.length > 0) _appendMaxLog(line);
      } catch (e) {}
    };
  } catch (e) {
    // post is read-only in this v8 build — silently fall through; the
    // log file just won't grow until someone migrates call sites.
  }
}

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

// --- Soft-failure channel for the ACK protocol -------------------------------
// Some helpers (setDeviceParam, loadDevice) detect a non-fatal failure —
// e.g. the device isn't on the track, or the param name doesn't match a
// LOM parameter — and historically just logged and returned. That made the
// failure invisible to the companion. `fail(code, message)` records a
// structured failure that the dispatcher reads after the verb runs and
// folds into the ACK record. It still posts to the Max log for humans.
var __pendingFailure = null;
function fail(code, message) {
  __pendingFailure = { code: code, message: message };
  post('[aura] ' + code + ': ' + message + '\n');
}
// Read-and-clear the pending failure. The dispatcher calls this once per
// acked verb; returns null when the verb reported no soft failure.
function takeFailure() {
  var f = __pendingFailure;
  __pendingFailure = null;
  return f;
}

// --- ACK log -----------------------------------------------------------------
// Append one newline-delimited JSON record per acknowledged mutation to
// ~/Music/Ableton/aura-acks.ndjson (under PROBE_ROOT). The companion's
// `read_ack` Rust command tails this file to confirm a mutation actually
// reached Live (vs. the old "OSC packet sent == success" lie). Rotated at
// 1 MB, mirroring _appendMaxLog.
function appendAck(record) {
  if (typeof File !== 'function') return;
  try {
    var path = PROBE_ROOT + '/aura-acks.ndjson';
    var f = new File(path, 'readwrite');
    if (!f || !f.isopen) {
      f = new File(path, 'write');
      if (!f || !f.isopen) return;
    }
    f.position = f.eof;
    f.writestring(JSON.stringify(record) + '\n');
    var size = f.eof;
    f.close();
    if (size > 1024 * 1024) _rotateAckLog(path);
  } catch (e) {}
}

function _rotateAckLog(path) {
  try {
    var cur = new File(path, 'read');
    if (!cur || !cur.isopen) return;
    var content = cur.readstring(cur.eof);
    cur.close();
    var rotated = new File(path + '.1', 'write');
    if (rotated && rotated.isopen) {
      rotated.writestring(content);
      rotated.close();
    }
    var clean = new File(path, 'write');
    if (clean && clean.isopen) clean.close();
  } catch (e) {}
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

// Boot marker — confirms the device picked up the new logger code on reload.
post('[aura] live-api-helper loaded; logger ready\n');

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
  // Audio effects
  'EQ Eight',
  'EQ Three',
  'Saturator',
  'Compressor',
  'Compressor 2',
  'Glue Compressor',
  'Limiter',
  'Reverb',
  'Hybrid Reverb',
  'Delay',
  'Echo',
  'Chorus-Ensemble',
  'Utility',
  'Auto Filter',
  'Auto Pan',
  'Phaser-Flanger',
  'Redux',
  'Drum Buss',
  'Multiband Dynamics',
  'Erosion',
  'Vinyl Distortion',
  // Instruments (verified to work via track.insert_device)
  'Operator',
  'Wavetable',
  'Analog',
  'Bass',
  'Drift',
  'Meld',
  'Tension',
  'Collision',
  'Electric',
  'Simpler',
  'Sampler',
  'DrumSampler',
  // Drum Rack / racks — Live's insert_device accepts BOTH "Drum Rack" and
  // the LOM class "DrumGroupDevice". Some builds only accept one. The
  // resolver below tries both forms and returns the first that lands.
  'Drum Rack',
  'DrumGroupDevice',
  'Instrument Rack',
  'InstrumentGroupDevice',
  'Audio Effect Rack',
  'AudioEffectGroupDevice',
  'MIDI Effect Rack',
];

// Aliases — class names Live accepts vs. user-facing display names.
// When the agent asks for "Drum Rack" and that fails, try "DrumGroupDevice".
var DEVICE_NAME_ALIASES = {
  'Drum Rack': ['DrumGroupDevice', 'Drum Rack'],
  'DrumGroupDevice': ['DrumGroupDevice', 'Drum Rack'],
  'Instrument Rack': ['InstrumentGroupDevice', 'Instrument Rack'],
  'Audio Effect Rack': ['AudioEffectGroupDevice', 'Audio Effect Rack'],
};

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
    var beforeCount = t.getcount('devices');

    // Build the list of names to try: aliased forms first, then the literal.
    var attempts = DEVICE_NAME_ALIASES[deviceName]
      ? DEVICE_NAME_ALIASES[deviceName].slice()
      : [deviceName];
    // If the literal isn't in attempts (alias didn't include it), append.
    if (attempts.indexOf(deviceName) < 0) attempts.push(deviceName);

    for (var i = 0; i < attempts.length; i++) {
      var name = attempts[i];
      if (NATIVE_DEVICE_HINTS.indexOf(name) < 0) continue;
      try {
        t.call('insert_device', name, -1);
        var afterCount = t.getcount('devices');
        if (afterCount > beforeCount) {
          post('[aura] loadDevice: inserted "' + name + '" (' +
            beforeCount + '→' + afterCount + ')\n');
          return afterCount - 1;
        }
        // insert_device returned ok but didn't add a device — try next alias
        post('[aura] loadDevice: "' + name +
          '" returned ok but device count unchanged — trying next\n');
      } catch (e) {
        post('[aura] loadDevice: "' + name + '" threw: ' +
          (e && e.message ? e.message : e) + '\n');
      }
    }

    // Browser-walk fallback is dead in M4L V8 (Browser API not reachable).
    // Don't bother. Report honest failure through the ACK channel.
    fail('device_not_found',
      'loadDevice: device not found: ' + deviceName + ' — tried [' +
      attempts.join(', ') + ']. Check NATIVE_DEVICE_HINTS / DEVICE_NAME_ALIASES.');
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
      fail('device_not_found', 'setDeviceParam: device not on track: ' + deviceName);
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
    fail('param_not_found', 'setDeviceParam: param not found: ' + paramName + ' on ' + deviceName);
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
// Walk the LOM Browser tree to find a loadable item whose name matches
// `presetPath`'s basename, then `load_item` it onto the indexed track.
//
// The previous implementation passed an OS filesystem path to
// `browser.call('load_by_relative_path', ...)` etc. — none of those methods
// exist on `live_app browser` in the documented LOM. LiveAPI's `call`
// silently no-ops on unknown methods, so the dispatcher cheerfully reported
// success while Live's session stayed empty (verifyTrack → devices: []).
//
// UNVERIFIED: Cycling74's public LOM docs do not enumerate Browser /
// BrowserItem properties (https://docs.cycling74.com/apiref/lom/ omits
// them; the browser PDF chapter is page-linked but not extracted). The
// property/method names below (`packs`, `user_library`, `current_project`,
// `instruments`, `drums`, `sounds`, `audio_effects`, `max_for_live`,
// `plug_ins`, `samples`, `is_folder`, `is_loadable`, `name`, `uri`, and
// `load_item`) come from the project author's prior research and the
// Producer Pal forum thread (https://cycling74.com/forums/producer-pal-...).
// They need verification against a running Live 12 session.
// Live's Browser API is NOT exposed to M4L V8 (live_app browser returns
// id=0 — confirmed empirically on Live 12, also matches Producer Pal's
// observation). We can't load .adg/.adv files via LiveAPI at all. Instead
// infer the device CLASS from the preset path and use track.insert_device
// (which DOES work) to put a working stock instrument on the track. The
// agent's loadSampleIntoDrumPad / buildDrumKit / applySpv / setDeviceParam
// then shape it the rest of the way.
function inferDeviceClassFromPath(presetPath, stem) {
  var p = String(presetPath || '').toLowerCase();
  var s = String(stem || '').toLowerCase();
  // Drum racks first — most distinctive folder marker
  if (p.indexOf('/drum racks/') >= 0 || p.indexOf('/drum rack ') >= 0) {
    return 'Drum Rack';
  }
  if (s.indexOf('kit') >= 0 || s.indexOf('drums') >= 0 || s.indexOf('drum rack') >= 0) {
    return 'Drum Rack';
  }
  // Bass-family hint by folder or stem
  if (p.indexOf('/bass/') >= 0 || s.indexOf('bass') >= 0 || s.indexOf('sub') >= 0 || s.indexOf('808') >= 0) {
    return 'Operator';
  }
  // Plucked / stab / lead → Wavetable is the closest swiss-army synth
  if (
    p.indexOf('/plucked/') >= 0 ||
    p.indexOf('/leads/') >= 0 ||
    s.indexOf('stab') >= 0 ||
    s.indexOf('lead') >= 0 ||
    s.indexOf('pluck') >= 0
  ) {
    return 'Wavetable';
  }
  // Pad / atmosphere → Wavetable handles wide unison + slow LFOs well
  if (p.indexOf('/pad') >= 0 || s.indexOf('pad') >= 0 || s.indexOf('atmosphere') >= 0) {
    return 'Wavetable';
  }
  // Keys / mallet
  if (s.indexOf('mallet') >= 0 || s.indexOf('marimba') >= 0 || s.indexOf('bell') >= 0) {
    return 'Collision';
  }
  if (s.indexOf('rhodes') >= 0 || s.indexOf('wurli') >= 0 || s.indexOf('electric') >= 0) {
    return 'Electric';
  }
  // Plucked string family
  if (s.indexOf('guitar') >= 0 || s.indexOf('harp') >= 0 || s.indexOf('koto') >= 0) {
    return 'Tension';
  }
  // Default: Wavetable. Most versatile melodic synth.
  return 'Wavetable';
}

function loadLivePreset(trackIdx, presetPath) {
  return safe(function () {
    post('[aura] loadLivePreset v3-insert ENTER track=' + trackIdx + ' path=' + presetPath + '\n');
    var basename = (presetPath || '').split('/').pop() || '';
    var stem = basename.replace(/\.(adg|adv|als|alc)$/i, '');
    if (!stem) {
      logErr('loadLivePreset', new Error('empty preset basename: ' + presetPath));
      return false;
    }
    var deviceClass = inferDeviceClassFromPath(presetPath, stem);
    post('[aura] loadLivePreset v3-insert stem=' + stem + ' inferredClass=' + deviceClass + '\n');

    // Use the working insert_device LOM call (the Browser walk path is
    // a dead end in M4L V8 — see comment above). We can't load the .adg
    // file content, but we CAN put a stock instrument of the right
    // FAMILY on the track. Caller is expected to follow up with
    // loadSampleIntoDrumPad / setDeviceParam / applySpv to shape it.
    var track = new LiveAPI(null, 'live_set tracks ' + trackIdx);
    if (!track || !track.id || String(track.id) === '0') {
      logErr('loadLivePreset', new Error('no track at index ' + trackIdx));
      return false;
    }
    try {
      track.call('insert_device', deviceClass, -1);
      var newIdx = track.getcount('devices') - 1;
      post(
        '[aura] loadLivePreset v3-insert inserted ' + deviceClass +
        ' at deviceIndex=' + newIdx + ' (preset content not loaded — shape via SPV/params)\n',
      );
      return true;
    } catch (e) {
      logErr('loadLivePreset', e);
      return false;
    }
  }, 'loadLivePreset');
}

// Legacy BFS walker — keep as a fallback diagnostic for the day Live
// exposes the Browser API. Wired into `findBrowserItemByName` below.
function loadLivePreset_legacy(trackIdx, presetPath) {
  return safe(function () {
    post('[aura] loadLivePreset legacy ENTER track=' + trackIdx + ' path=' + presetPath + '\n');
    var basename = (presetPath || '').split('/').pop() || '';
    var stem = basename.replace(/\.(adg|adv|als|alc)$/i, '');
    if (!stem) {
      logErr('loadLivePreset', new Error('empty preset basename: ' + presetPath));
      return false;
    }
    post('[aura] loadLivePreset legacy stem=' + stem + '\n');

    // 1. Resolve target track ID. selected_track wants the LOM id of the
    // track, not its index — passing 'id <index>' will either no-op or
    // (worse) point at a stale unrelated object.
    var track = new LiveAPI(null, 'live_set tracks ' + trackIdx);
    if (!track || !track.id || String(track.id) === '0') {
      logErr('loadLivePreset', new Error('no track at index ' + trackIdx));
      return false;
    }
    var view = new LiveAPI(null, 'live_set view');
    view.set('selected_track', 'id ' + track.id);

    // 2. Walk the browser tree for an item whose name (with or without
    // .adg/.adv extension) matches the preset basename. Stops at the
    // first hit across the well-known roots.
    var item = findBrowserItemByName(stem, 8);
    if (!item || !item.id || String(item.id) === '0') {
      logErr('loadLivePreset', new Error('browser item not found for: ' + stem));
      return false;
    }

    // 3. Load. UNVERIFIED: the call signature might be `load_item <int id>`
    // rather than the `'id <id>'` string form — try both.
    var browser = new LiveAPI(null, 'live_app browser');
    var loaded = false;
    var lastErr = null;
    var attempts = [
      ['load_item', 'id ' + item.id],
      ['load_item', item.id],
    ];
    for (var a = 0; a < attempts.length; a++) {
      try {
        browser.call.apply(browser, attempts[a]);
        loaded = true;
        break;
      } catch (e) {
        lastErr = e;
      }
    }
    if (!loaded) {
      logErr('loadLivePreset', lastErr || new Error('load_item call failed'));
      return false;
    }
    post('[aura] loadLivePreset: loaded ' + stem + ' onto track ' + trackIdx + ' (item id ' + item.id + ')\n');
    return true;
  }, 'loadLivePreset');
}

// Roots on `live_app browser` (per LOM Browser). UNVERIFIED: confirm the
// exact root names against Live 12. If any root throws / has id 0 in this
// install, it's silently skipped.
var BROWSER_ROOTS = [
  'packs',
  'user_library',
  'current_project',
  'drums',
  'instruments',
  'sounds',
  'audio_effects',
  'max_for_live',
  'plug_ins',
  'samples',
];

function findBrowserItemByName(name, maxDepth) {
  var lower = String(name).toLowerCase();
  post('[aura] findBrowserItemByName: target=' + lower + '\n');

  // FIRST: discover what `live_app browser` ACTUALLY exposes. The naive
  // path 'live_app browser <root>' returns id=0 for every name we tried
  // — that means LOM doesn't expose Browser children via the path
  // grammar we assumed. Dump the browser object's info + properties so
  // we can see the real surface, then descend from there.
  var browser;
  try {
    browser = new LiveAPI(null, 'live_app browser');
  } catch (e) {
    post('[aura]   live_app browser construct threw: ' + e + '\n');
    return null;
  }
  if (!browser || !browser.id || String(browser.id) === '0') {
    post('[aura]   live_app browser itself has id=0 (browser not exposed at all)\n');
    return null;
  }
  post('[aura]   live_app browser id=' + browser.id + '\n');

  // Try common property names — each `get()` either returns a value or
  // throws. Many LOM browsers expose categories as PROPERTIES (not path
  // children), e.g. `browser.get('audio_effects')` returns a path to a
  // BrowserItem you can then walk.
  var propNames = [
    'audio_effects', 'instruments', 'midi_effects', 'sounds', 'drums',
    'samples', 'plugins', 'clips', 'max_for_live', 'user_library',
    'current_project', 'packs', 'hotswap_target',
  ];
  for (var p = 0; p < propNames.length; p++) {
    var v = null;
    try { v = browser.get(propNames[p]); } catch (e) { v = null; }
    if (v != null) {
      var vs = String(v);
      if (vs && vs !== '0' && vs !== 'null') {
        post('[aura]   browser.' + propNames[p] + ' = ' + vs.substring(0, 200) + '\n');
      }
    }
  }

  // Also dump getcount on common collection names to find the real one.
  var countNames = ['items', 'children', 'audio_effects', 'instruments', 'tags'];
  for (var c = 0; c < countNames.length; c++) {
    var n = 0;
    try { n = Number(browser.getcount(countNames[c])); } catch (e) { n = -1; }
    if (n > 0) {
      post('[aura]   browser.getcount("' + countNames[c] + '") = ' + n + '\n');
    }
  }

  // And dump info — Max's LiveAPI exposes a comprehensive description.
  // It's verbose; truncate to keep the log readable.
  try {
    var info = String(browser.info || '');
    if (info) {
      var slice = info.length > 2000 ? info.substring(0, 2000) + '… [truncated]' : info;
      post('[aura]   browser.info:\n' + slice + '\n');
    } else {
      post('[aura]   browser.info is empty\n');
    }
  } catch (e) {
    post('[aura]   browser.info threw: ' + e + '\n');
  }

  post('[aura] findBrowserItemByName: discovery dump complete — fix incoming\n');
  return null;
}

function bfsBrowserItem(rootNode, targetLower, maxDepth) {
  // Storing LiveAPI references across loop iterations is unsafe in V8 —
  // the wrapper may rebind. Carry path strings instead and re-instantiate
  // LiveAPI per descent. UNVERIFIED: `unquotedpath` is the canonical way
  // to get a path back; fall back to constructing 'live_app browser <root>
  // children N ...' if that's missing.
  var rootPath;
  try {
    rootPath = rootNode.unquotedpath || rootNode.path;
  } catch (e) {
    rootPath = null;
  }
  if (!rootPath) return null;

  var queue = [{ pathStr: String(rootPath), depth: 0 }];
  while (queue.length > 0) {
    var cur = queue.shift();
    var node;
    try {
      node = new LiveAPI(null, cur.pathStr);
    } catch (e) {
      continue;
    }
    if (!node || !node.id || String(node.id) === '0') continue;

    var childCount = 0;
    try {
      // UNVERIFIED: getcount('children') is the standard LOM enumeration
      // call. If BrowserItem uses a different shape (e.g. .get('children')
      // returning an array, or a separate `info`), this will return 0 and
      // the walk will terminate at that node.
      childCount = Number(node.getcount('children')) || 0;
    } catch (e) {
      childCount = 0;
    }

    for (var i = 0; i < childCount; i++) {
      var childPath = cur.pathStr + ' children ' + i;
      var child;
      try {
        child = new LiveAPI(null, childPath);
      } catch (e) {
        continue;
      }
      if (!child || !child.id || String(child.id) === '0') continue;

      var childName = '';
      try {
        var nameArr = child.get('name');
        // LiveAPI .get() returns an array-like; unwrap defensively.
        if (nameArr && nameArr.length != null) {
          childName = String(nameArr[0] != null ? nameArr[0] : nameArr).toLowerCase();
        } else {
          childName = String(nameArr).toLowerCase();
        }
      } catch (e) {}

      if (
        childName === targetLower ||
        childName === targetLower + '.adg' ||
        childName === targetLower + '.adv' ||
        childName === targetLower + '.als' ||
        childName === targetLower + '.alc'
      ) {
        // Prefer leaves that are actually loadable; otherwise return whatever
        // matched — Live will reject unloadable items at call time.
        var loadable = 0;
        try {
          var l = child.get('is_loadable');
          loadable = Number(l && l.length != null ? l[0] : l) || 0;
        } catch (e) {}
        if (loadable === 1) return child;
        // Stash a fallback and keep looking for a loadable match.
        if (!bfsBrowserItem._fallback) bfsBrowserItem._fallback = child;
      }

      // Descend only into folders.
      var isFolder = false;
      try {
        var f = child.get('is_folder');
        isFolder = Number(f && f.length != null ? f[0] : f) === 1;
      } catch (e) {}
      if (isFolder && cur.depth + 1 <= maxDepth) {
        queue.push({ pathStr: childPath, depth: cur.depth + 1 });
      }
    }
  }
  var fb = bfsBrowserItem._fallback;
  bfsBrowserItem._fallback = null;
  return fb || null;
}

// --- canonical Drum Rack pad MIDI conventions ---
// When buildDrumKit / loadSampleIntoDrumPad is invoked, the helper aligns
// the pad's note-OUT so writeMidiNotes(pitch=padMidi) plays the same sample
// the agent just dropped in. Without this, Live's default Drum Rack maps
// each pad's note-out one-to-one with its note-in, which is fine EXCEPT
// when an existing rack preset has been transposed — patterns then trigger
// the wrong pad. We pin note-out to note-in here as the canonical convention.
function alignDrumPadNoteOut(trackIdx, deviceIdx, padMidi) {
  return safe(function () {
    var padPath =
      'live_set tracks ' + trackIdx + ' devices ' + deviceIdx + ' drum_pads ' + padMidi;
    var pad = new LiveAPI(null, padPath);
    if (!pad || pad.id === 0) return false;
    // The chain inside the pad exposes its own note-out / out_note property.
    // Across Live versions this lives on the chain ('chains 0') as
    // `out_note` (Live 11+) or on `mixer_device` (older). Try both.
    var chainCount = 0;
    try {
      chainCount = pad.getcount('chains');
    } catch (e) {
      chainCount = 0;
    }
    if (chainCount === 0) return false;
    var chain = new LiveAPI(null, padPath + ' chains 0');
    var attempts = [
      function () {
        chain.set('out_note', padMidi);
      },
      function () {
        new LiveAPI(null, padPath + ' chains 0 mixer_device').set('out_note', padMidi);
      },
    ];
    for (var i = 0; i < attempts.length; i++) {
      try {
        attempts[i]();
        post(
          '[aura] alignDrumPadNoteOut: pad ' +
            padMidi +
            ' note-out pinned (attempt ' +
            i +
            ')\n',
        );
        return true;
      } catch (e) {
        // try next
      }
    }
    return false;
  }, 'alignDrumPadNoteOut');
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
          alignDrumPadNoteOut(trackIdx, deviceIdx, padMidi);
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
        alignDrumPadNoteOut(trackIdx, deviceIdx, padMidi);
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
      alignDrumPadNoteOut(trackIdx, deviceIdx, padMidi);
      return true;
    } catch (e) {
      // Fall back to selecting + loading via browser.
      try {
        new LiveAPI(null, 'live_set view').set('selected_track', 'id ' + trackIdx);
        pad.call('select');
        var browser3 = new LiveAPI(null, 'live_app browser');
        browser3.call('load_item', samplePath);
        alignDrumPadNoteOut(trackIdx, deviceIdx, padMidi);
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
  // Read back notes via get_notes_extended so the cross-track composer can
  // reason about what is already on the clip. Capped at 256 notes; sets a
  // truncated flag when there is more.
  try {
    var len = typeof out.lengthBeats === 'number' && out.lengthBeats > 0
      ? out.lengthBeats
      : 0;
    if (len > 0) {
      var raw = clip.call('get_notes_extended', 0, 128, 0, len);
      // get_notes_extended returns a JSON string in modern Live builds;
      // older builds return a parsed structure. Handle both shapes.
      var parsed = null;
      if (typeof raw === 'string') {
        try { parsed = JSON.parse(raw); } catch (eJson) { parsed = null; }
      } else if (raw && typeof raw === 'object') {
        parsed = raw;
      }
      if (parsed && parsed.notes && parsed.notes.length) {
        var src = parsed.notes;
        var CAP = 256;
        var truncated = src.length > CAP;
        var take = truncated ? CAP : src.length;
        var notesArr = [];
        for (var ni = 0; ni < take; ni++) {
          var nn = src[ni];
          notesArr.push({
            pitch: Number(nn.pitch),
            start: Number(nn.start_time),
            duration: Number(nn.duration),
            velocity: Number(nn.velocity),
          });
        }
        out.notes = notesArr;
        if (truncated) {
          out.notesTruncated = true;
          try { post('verifyTrack: clip notes truncated at ' + CAP + ' (had ' + src.length + ')\n'); } catch (eP) {}
        }
      } else {
        out.notes = [];
      }
    } else {
      out.notes = [];
    }
  } catch (eNotes) {
    out.notes = [];
  }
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
    post('[aura] writeMidiNotes track=' + trackIdx + ' scene=' + sceneIdx + ' noteCount=' + notes.length + '\n');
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
      post('[aura] writeMidiNotes: created clip lenBeats=' + lenBeats + '\n');
    }
    var clip = new LiveAPI(
      null,
      'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx + ' clip',
    );

    // Delegate to the shared legacy writer. The newer `add_new_notes` dict
    // API silently no-ops from V8 (see writeNotesLegacy for the why).
    writeNotesLegacy(clip, notes);
    post('[aura] writeMidiNotes: wrote ' + notes.length + ' notes\n');
  }, 'writeMidiNotes');
}

// Write `notes` into an already-resolved clip using the legacy multi-call
// API (select_all_notes → replace_selected_notes → notes/note*/done). This
// sequence is stable across Live 9-12 in M4L V8 and REPLACES all existing
// notes atomically. The newer `add_new_notes` dict API silently no-ops from
// V8 because LiveAPI.call's dict-arg marshaling drops the object (returns ok
// but writes 0 notes) — so every caller that used the object form
// (replaceClipNotes → transposeClip/scaleClipVelocities/reverseClip, the
// duplicateClip fallback, dragClipToArrangement) was silently writing
// nothing. Pass a JSON string to add_new_notes only as a last-ditch fallback.
// `notes` entries use get_notes_extended/decodeNoteArgs shape:
// {pitch, start_time, duration, velocity, mute?}.
function writeNotesLegacy(clip, notes) {
  if (!clip || !notes || notes.length === 0) return false;
  try {
    clip.call('select_all_notes');
    clip.call('replace_selected_notes');
    clip.call('notes', notes.length);
    for (var j = 0; j < notes.length; j++) {
      var n = notes[j];
      clip.call(
        'note',
        n.pitch | 0,
        Number(n.start_time) || 0,
        Number(n.duration) || 0.25,
        n.velocity | 0,
        n.mute ? 1 : 0,
      );
    }
    clip.call('done');
    return true;
  } catch (e) {
    logErr('writeNotesLegacy legacy', e);
  }
  try {
    clip.call('add_new_notes', JSON.stringify({ notes: notes }));
    return true;
  } catch (e) {
    logErr('writeNotesLegacy JSON fallback', e);
    return false;
  }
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
        writeNotesLegacy(dstClip, parsed.notes);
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

// --- canonical drum pad map (Drum Rack MIDI convention) ---
// All Aura-generated drum patterns hit these pads. buildDrumKit lays the
// kit out in this exact order so writeMidiNotes(pitch=36) ALWAYS plays the
// kick the agent loaded, regardless of which Live preset was wrapping the
// Drum Rack before.
var DRUM_PAD_MAP = {
  kick: 36,
  snare: 38,
  clap: 39,
  closedHat: 42,
  openHat: 46,
  crash: 49,
  ride: 51,
  tom1: 45,
  tom2: 47,
  tom3: 48,
  perc1: 50,
  perc2: 51,
  perc3: 52,
  perc4: 53,
};

// listDrumPads — inspect what's currently in a Drum Rack on a given
// track + device index. Returns the populated pads (those that have a
// sample loaded) with their MIDI note + display name. Empty pads are
// omitted to keep the payload small. The agent calls this AFTER
// loadLivePreset (which inserts an EMPTY rack) to decide whether to
// trigger buildDrumKit / loadSampleIntoDrumPad to fill it, and so it
// knows which existing pads to write patterns against.
//
// Writes ~/Music/Ableton/aura-drum-pads.json with shape:
//   { trackIdx, deviceIdx, totalPadsScanned, populated:
//     [{midi, name, role?, hasSample}] }
// where `role` is reverse-mapped from DRUM_PAD_MAP when the MIDI note
// matches our canonical convention (kick=36 etc).
function listDrumPads(trackIdx, deviceIdx) {
  return safe(function () {
    var didx = deviceIdx == null ? 0 : (deviceIdx | 0);
    var devicePath = 'live_set tracks ' + trackIdx + ' devices ' + didx;
    var device = new LiveAPI(null, devicePath);
    if (!device || !device.id || String(device.id) === '0') {
      writeProbeFile(
        'aura-drum-pads.json',
        JSON.stringify({
          trackIdx: trackIdx,
          deviceIdx: didx,
          error: 'no device at ' + devicePath,
          populated: [],
        }),
        'drum-pads-result',
      );
      return;
    }

    // Reverse-lookup: midi -> role
    var roleByMidi = {};
    for (var role in DRUM_PAD_MAP) {
      if (Object.prototype.hasOwnProperty.call(DRUM_PAD_MAP, role)) {
        roleByMidi[DRUM_PAD_MAP[role]] = role;
      }
    }

    // Drum Rack pads in Live's API are indexed by MIDI note 0-127. Walk
    // the standard kit range (35-81) which covers GM percussion. Each
    // pad has a `name` property and a `chains` collection; if
    // chains count > 0 AND the chain has a device, the pad is populated.
    var populated = [];
    var scanned = 0;
    for (var midi = 35; midi <= 81; midi++) {
      var padPath = devicePath + ' drum_pads ' + midi;
      var pad;
      try { pad = new LiveAPI(null, padPath); } catch (e) { continue; }
      if (!pad || !pad.id || String(pad.id) === '0') continue;
      scanned++;
      var padName = '';
      try { padName = String(pad.get('name')); } catch (e) {}
      var chainCount = 0;
      try { chainCount = Number(pad.getcount('chains')) || 0; } catch (e) {}
      // A pad with at least one chain that has at least one device is
      // considered populated. The default empty rack has chains=0 on
      // every pad.
      var hasSample = false;
      var devices = [];
      if (chainCount > 0) {
        try {
          var chain = new LiveAPI(null, padPath + ' chains 0');
          var devCount = Number(chain.getcount('devices')) || 0;
          hasSample = devCount > 0;
          // Enumerate the actual device chain inside chains[0]. Previously
          // we only flagged hasSample boolean — that hid the difference
          // between an empty DrumSampler vs an Operator-with-tuning. Now
          // we surface name + class_name per device so the agent can
          // verify recipe targeting really hit Operator and not DrumSampler.
          for (var d = 0; d < devCount && d < 8; d++) {
            try {
              var dev = new LiveAPI(null, padPath + ' chains 0 devices ' + d);
              if (!dev || !dev.id || String(dev.id) === '0') continue;
              var devName = '';
              var devClass = '';
              try { devName = String(dev.get('name')); } catch (e) {}
              try { devClass = String(dev.get('class_name')); } catch (e) {}
              devices.push({ index: d, name: devName, className: devClass });
            } catch (e) {}
          }
        } catch (e) {}
      }
      if (hasSample || padName) {
        populated.push({
          midi: midi,
          name: padName,
          role: roleByMidi[midi] || null,
          hasSample: hasSample,
          chainCount: chainCount,
          deviceCount: devices.length,
          devices: devices,
        });
      }
    }

    writeProbeFile(
      'aura-drum-pads.json',
      JSON.stringify({
        trackIdx: trackIdx,
        deviceIdx: didx,
        totalPadsScanned: scanned,
        populated: populated,
      }),
      'drum-pads-result',
    );
  }, 'listDrumPads');
}

// introspectDevice — dump every LiveAPI device.parameters[*] for the
// device at tracks[trackIdx].devices[deviceIdx]. Writes
// ~/Music/Ableton/aura-device-introspect.json so the agent can read
// the authoritative LOM parameter names + ranges + defaults straight
// from the running Live session.
//
// Purpose: when a setDeviceParam call silently no-ops (paramName
// doesn't match), the engineer can call introspectDevice + inspect
// the probe to learn the correct string. Encoded as a tool so the
// agent can self-diagnose param-name mismatches end-to-end.
//
// Shape:
//   { trackIdx, deviceIdx, className, name, parameterCount,
//     parameters: [{ index, name, min, max, defaultValue,
//                    isQuantized, valueItems? }] }
// valueItems is included only when isQuantized is true (enum / bool).
function introspectDevice(trackIdx, deviceIdx) {
  return safe(function () {
    var didx = deviceIdx == null ? 0 : (deviceIdx | 0);
    var devicePath = 'live_set tracks ' + trackIdx + ' devices ' + didx;
    var device = new LiveAPI(null, devicePath);
    if (!device || !device.id || String(device.id) === '0') {
      writeProbeFile(
        'aura-device-introspect.json',
        JSON.stringify({
          trackIdx: trackIdx,
          deviceIdx: didx,
          error: 'no device at ' + devicePath,
          parameters: [],
        }),
        'device-introspect-result',
      );
      return;
    }

    var className = '';
    var displayName = '';
    try { className = String(device.get('class_name')[0] || ''); } catch (e) {}
    try { displayName = String(device.get('name')[0] || ''); } catch (e) {}

    var pcount = 0;
    try { pcount = Number(device.getcount('parameters')) || 0; } catch (e) {}

    var params = [];
    for (var p = 0; p < pcount; p++) {
      var paramPath = devicePath + ' parameters ' + p;
      var param;
      try { param = new LiveAPI(null, paramPath); } catch (e) { continue; }
      if (!param || !param.id || String(param.id) === '0') continue;
      var name = '';
      var minV = null;
      var maxV = null;
      var defaultV = null;
      var isQuant = 0;
      var valueItems = null;
      try { name = String(param.get('name')[0] || ''); } catch (e) {}
      try {
        var minArr = param.get('min');
        if (minArr && minArr.length) minV = Number(minArr[0]);
      } catch (e) {}
      try {
        var maxArr = param.get('max');
        if (maxArr && maxArr.length) maxV = Number(maxArr[0]);
      } catch (e) {}
      try {
        var dArr = param.get('default_value');
        if (dArr && dArr.length) defaultV = Number(dArr[0]);
      } catch (e) {}
      try {
        var qArr = param.get('is_quantized');
        if (qArr && qArr.length) isQuant = Number(qArr[0]) ? 1 : 0;
      } catch (e) {}
      if (isQuant) {
        try {
          var items = param.get('value_items');
          if (items && items.length) {
            // LiveAPI returns a flat array of strings for StringVector
            valueItems = [];
            for (var vi = 0; vi < items.length; vi++) {
              valueItems.push(String(items[vi]));
            }
          }
        } catch (e) {}
      }
      var entry = {
        index: p,
        name: name,
        min: minV,
        max: maxV,
        defaultValue: defaultV,
        isQuantized: isQuant ? true : false,
      };
      if (valueItems !== null) entry.valueItems = valueItems;
      params.push(entry);
    }

    var payload = JSON.stringify({
      trackIdx: trackIdx,
      deviceIdx: didx,
      className: className,
      name: displayName,
      parameterCount: pcount,
      parameters: params,
    });
    writeProbeFile(
      'aura-device-introspect.json',
      payload,
      'device-introspect-result',
    );
  }, 'introspectDevice');
}

// --- dragClipToArrangement ---
// Copy a Session-view clip into the Arrangement timeline at `targetTime`
// (in beats). LOM uncertainty: Live exposes
// duplicate_clip_slot_to_arrangement_view on some 11/12 builds; older
// builds need a manual read/write via get_notes_extended + create_midi_clip
// in arrangement. We try the modern shape first.
function dragClipToArrangement(srcTrackIdx, srcSceneIdx, targetTrackIdx, targetTime) {
  return safe(function () {
    var slotPath =
      'live_set tracks ' + srcTrackIdx + ' clip_slots ' + srcSceneIdx;
    var slot = new LiveAPI(null, slotPath);
    if (!slot || slot.id === 0) {
      logErr('dragClipToArrangement', new Error('source slot not found'));
      return false;
    }
    var hasClip = 0;
    try {
      hasClip = slot.get('has_clip')[0];
    } catch (e) {
      hasClip = 0;
    }
    if (!hasClip) {
      logErr('dragClipToArrangement', new Error('source slot has no clip'));
      return false;
    }
    var srcClip = new LiveAPI(null, slotPath + ' clip');
    var lengthBeats = 4;
    try {
      lengthBeats = Number(srcClip.get('length')[0]) || 4;
    } catch (e) {}
    var targetTrack = new LiveAPI(null, 'live_set tracks ' + targetTrackIdx);

    // Strategy 1: native duplicate-to-arrangement.
    try {
      slot.call('duplicate_clip_to_arrangement_view', targetTime);
      post('[aura] dragClipToArrangement: duplicate_clip_to_arrangement_view\n');
      return true;
    } catch (e) {
      // try next
    }

    // Strategy 2: track.create_midi_clip(start, end) then copy notes via
    // get_notes_extended.
    try {
      targetTrack.call('create_midi_clip', targetTime, targetTime + lengthBeats);
      // Find the just-created arrangement clip — it's the highest-time clip
      // on the track. Live exposes arrangement_clips as a list; address by
      // count and walk backwards.
      var arrCount = 0;
      try {
        arrCount = targetTrack.getcount('arrangement_clips');
      } catch (e1) {
        arrCount = 0;
      }
      if (arrCount > 0) {
        var dst = new LiveAPI(
          null,
          'live_set tracks ' + targetTrackIdx + ' arrangement_clips ' + (arrCount - 1),
        );
        try {
          var notesJson = srcClip.call(
            'get_notes_extended',
            0,
            128,
            0,
            lengthBeats,
          );
          var parsed = typeof notesJson === 'string' ? JSON.parse(notesJson) : notesJson;
          if (parsed && parsed.notes && parsed.notes.length) {
            writeNotesLegacy(dst, parsed.notes);
          }
        } catch (e2) {
          // best-effort
        }
      }
      post('[aura] dragClipToArrangement: created arrangement clip via create_midi_clip\n');
      return true;
    } catch (e) {
      // fall through
    }

    logErr('dragClipToArrangement', new Error('no working arrangement-clip API'));
    return false;
  }, 'dragClipToArrangement');
}

// --- arrangement locators ---
function addArrangementLocator(time, name) {
  return safe(function () {
    var ls = new LiveAPI(null, 'live_set');
    try {
      ls.call('set_or_delete_cue');
    } catch (e) {
      // Fallback: some builds use set_or_delete_locator(time)
      try {
        ls.call('set_or_delete_locator', time);
      } catch (e2) {
        logErr('addArrangementLocator', e2);
        return false;
      }
    }
    if (typeof name === 'string' && name.length > 0) {
      // The newly added locator is the one closest to `time` — walk and rename.
      var count = 0;
      try {
        count = ls.getcount('cue_points');
      } catch (e) {
        count = 0;
      }
      for (var i = 0; i < count; i++) {
        var cp = new LiveAPI(null, 'live_set cue_points ' + i);
        var t = 0;
        try {
          t = Number(cp.get('time')[0]);
        } catch (e3) {}
        if (Math.abs(t - time) < 0.001) {
          try {
            cp.set('name', name);
          } catch (e4) {}
          break;
        }
      }
    }
    post('[aura] addArrangementLocator: t=' + time + ' name=' + name + '\n');
    return true;
  }, 'addArrangementLocator');
}

// --- recordIntoSession ---
// Arm, fire the clip slot with record_length, then disarm. LOM uncertainty:
// fire() takes a record_length argument on Live 11+ but the exact shape
// changes (some builds expect (record_length, launch_quantization, ...)).
function recordIntoSession(trackIdx, sceneIdx, bars) {
  return safe(function () {
    var sig = 4; // beats per bar; we don't read time_sig because the call uses beats
    var lengthBeats = Math.max(1, (bars | 0)) * sig;
    var t = new LiveAPI(null, 'live_set tracks ' + trackIdx);
    try {
      t.set('arm', 1);
    } catch (e) {
      logErr('recordIntoSession', new Error('could not arm track'));
      return false;
    }
    var slot = new LiveAPI(
      null,
      'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx,
    );
    var attempts = [
      function () {
        slot.call('fire', lengthBeats);
      },
      function () {
        slot.call('fire');
      },
    ];
    var fired = false;
    for (var i = 0; i < attempts.length; i++) {
      try {
        attempts[i]();
        fired = true;
        break;
      } catch (e) {
        // try next
      }
    }
    if (!fired) {
      logErr('recordIntoSession', new Error('could not fire clip slot'));
      try {
        t.set('arm', 0);
      } catch (e) {}
      return false;
    }
    post('[aura] recordIntoSession: armed + fired ' + bars + ' bars\n');
    return true;
  }, 'recordIntoSession');
}

// --- wrapInRack ---
// Wrap an existing device on a track in an Instrument/Audio Effect Rack.
// LOM uncertainty: not directly exposed in older Live. We try
// device.call('group_in_rack'), then a select+action fallback.
function wrapInRack(trackIdx, deviceIdx) {
  return safe(function () {
    var dPath = 'live_set tracks ' + trackIdx + ' devices ' + deviceIdx;
    var d = new LiveAPI(null, dPath);
    if (!d || d.id === 0) {
      logErr('wrapInRack', new Error('device not found'));
      return false;
    }
    var attempts = [
      function () {
        d.call('group_in_rack');
      },
      function () {
        // Modern alternative on some Live builds.
        d.call('group');
      },
      function () {
        // Last resort: select the device and trigger Live's group action via
        // the application view.
        new LiveAPI(null, 'live_set view').set('selected_track', 'id ' + trackIdx);
        new LiveAPI(null, 'live_set view').set('selected_device', 'id ' + d.id);
        new LiveAPI(null, 'live_app view').call('do_action', 'GroupDevice');
      },
    ];
    for (var i = 0; i < attempts.length; i++) {
      try {
        attempts[i]();
        post('[aura] wrapInRack: attempt ' + i + ' succeeded\n');
        return true;
      } catch (e) {
        // try next
      }
    }
    logErr('wrapInRack', new Error('no working group-in-rack API'));
    return false;
  }, 'wrapInRack');
}

// --- clip name / color ---
function setClipName(trackIdx, sceneIdx, name) {
  return safe(function () {
    var clip = new LiveAPI(
      null,
      'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx + ' clip',
    );
    if (!clip || clip.id === 0) {
      logErr('setClipName', new Error('no clip'));
      return false;
    }
    clip.set('name', name);
    return true;
  }, 'setClipName');
}

function setClipColor(trackIdx, sceneIdx, color) {
  return safe(function () {
    var clip = new LiveAPI(
      null,
      'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx + ' clip',
    );
    if (!clip || clip.id === 0) {
      logErr('setClipColor', new Error('no clip'));
      return false;
    }
    var idx = typeof color === 'number' ? color | 0 : hexToColorIndex(color);
    clip.set('color_index', idx);
    return true;
  }, 'setClipColor');
}

// --- read existing notes from a clip via get_notes_extended ---
// Returns an array of LOM-shaped note dicts, or [] on failure / empty clip.
function readClipNotes(trackIdx, sceneIdx) {
  var clipPath =
    'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx + ' clip';
  var clip = new LiveAPI(null, clipPath);
  if (!clip || clip.id === 0) return null;
  var length = 4;
  try {
    length = Number(clip.get('length')[0]) || 4;
  } catch (e) {}
  try {
    var raw = clip.call('get_notes_extended', 0, 128, 0, length);
    var parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (parsed && parsed.notes) return { notes: parsed.notes, length: length };
  } catch (e) {
    // older builds
    try {
      clip.call('select_all_notes');
      var raw2 = clip.call('get_selected_notes_extended');
      var parsed2 = typeof raw2 === 'string' ? JSON.parse(raw2) : raw2;
      if (parsed2 && parsed2.notes) return { notes: parsed2.notes, length: length };
    } catch (e2) {
      // give up
    }
  }
  return { notes: [], length: length };
}

// Replace clip notes — clears then re-adds the supplied notes array.
function replaceClipNotes(trackIdx, sceneIdx, notes) {
  var clipPath =
    'live_set tracks ' + trackIdx + ' clip_slots ' + sceneIdx + ' clip';
  var clip = new LiveAPI(null, clipPath);
  if (!clip || clip.id === 0) return false;
  // The legacy select_all_notes → replace_selected_notes → notes/note*/done
  // sequence in writeNotesLegacy replaces ALL existing notes atomically, so
  // no separate remove_notes_extended is needed. (The old object
  // add_new_notes form no-opped in V8 — transposeClip/scaleClipVelocities/
  // reverseClip were writing zero notes.)
  return writeNotesLegacy(clip, notes);
}

// --- pure transforms ---
// Exported for unit testing without a LiveAPI dependency.
function transposeNotes(notes, semitones) {
  var out = [];
  for (var i = 0; i < notes.length; i++) {
    var n = notes[i];
    var p = (n.pitch | 0) + (semitones | 0);
    if (p < 0) p = 0;
    if (p > 127) p = 127;
    out.push({
      pitch: p,
      start_time: Number(n.start_time),
      duration: Number(n.duration),
      velocity: n.velocity | 0,
      mute: n.mute ? 1 : 0,
    });
  }
  return out;
}

function scaleVelocities(notes, factor) {
  var f = Number(factor);
  var out = [];
  for (var i = 0; i < notes.length; i++) {
    var n = notes[i];
    var v = Math.round((n.velocity | 0) * f);
    if (v < 1) v = 1;
    if (v > 127) v = 127;
    out.push({
      pitch: n.pitch | 0,
      start_time: Number(n.start_time),
      duration: Number(n.duration),
      velocity: v,
      mute: n.mute ? 1 : 0,
    });
  }
  return out;
}

function reverseNotes(notes, clipLength) {
  var out = [];
  for (var i = 0; i < notes.length; i++) {
    var n = notes[i];
    var dur = Number(n.duration);
    var newStart = clipLength - Number(n.start_time) - dur;
    if (newStart < 0) newStart = 0;
    out.push({
      pitch: n.pitch | 0,
      start_time: newStart,
      duration: dur,
      velocity: n.velocity | 0,
      mute: n.mute ? 1 : 0,
    });
  }
  return out;
}

function transposeClip(trackIdx, sceneIdx, semitones) {
  return safe(function () {
    var snapshot = readClipNotes(trackIdx, sceneIdx);
    if (!snapshot || !snapshot.notes.length) {
      logErr('transposeClip', new Error('clip empty or unreadable'));
      return false;
    }
    var shifted = transposeNotes(snapshot.notes, semitones);
    return replaceClipNotes(trackIdx, sceneIdx, shifted);
  }, 'transposeClip');
}

function scaleClipVelocities(trackIdx, sceneIdx, factor) {
  return safe(function () {
    var snapshot = readClipNotes(trackIdx, sceneIdx);
    if (!snapshot || !snapshot.notes.length) {
      logErr('scaleClipVelocities', new Error('clip empty or unreadable'));
      return false;
    }
    var scaled = scaleVelocities(snapshot.notes, factor);
    return replaceClipNotes(trackIdx, sceneIdx, scaled);
  }, 'scaleClipVelocities');
}

function reverseClip(trackIdx, sceneIdx) {
  return safe(function () {
    var snapshot = readClipNotes(trackIdx, sceneIdx);
    if (!snapshot || !snapshot.notes.length) {
      logErr('reverseClip', new Error('clip empty or unreadable'));
      return false;
    }
    var reversed = reverseNotes(snapshot.notes, snapshot.length);
    return replaceClipNotes(trackIdx, sceneIdx, reversed);
  }, 'reverseClip');
}

// --- freeze / flatten ---
// Both are best-effort: Live's LOM exposes them as track methods on
// recent builds but not on every version Aura targets.
function freezeTrack(trackIdx) {
  return safe(function () {
    var t = new LiveAPI(null, 'live_set tracks ' + trackIdx);
    var attempts = ['freeze', 'freeze_track'];
    for (var i = 0; i < attempts.length; i++) {
      try {
        t.call(attempts[i]);
        post('[aura] freezeTrack: ' + attempts[i] + '\n');
        return true;
      } catch (e) {
        // try next
      }
    }
    logErr('freezeTrack', new Error('no working freeze API'));
    return false;
  }, 'freezeTrack');
}

function flattenTrack(trackIdx) {
  return safe(function () {
    var t = new LiveAPI(null, 'live_set tracks ' + trackIdx);
    var attempts = ['flatten', 'flatten_track'];
    for (var i = 0; i < attempts.length; i++) {
      try {
        t.call(attempts[i]);
        post('[aura] flattenTrack: ' + attempts[i] + '\n');
        return true;
      } catch (e) {
        // try next
      }
    }
    logErr('flattenTrack', new Error('no working flatten API'));
    return false;
  }, 'flattenTrack');
}

// --- buildDrumKit ---
// Convenience helper: ensure the track has a Drum Rack (loads one if not),
// then drops each provided sample onto the canonical pad. Returns a pad
// map so the caller can confirm what landed where.
//
// `samplesKv` is a flat list [role1, path1, role2, path2, ...] passed via
// OSC. Roles map to DRUM_PAD_MAP keys (kick, snare, clap, closedHat,
// openHat, perc1, perc2, ...).
// buildDrumSynthKit — fills a Drum Rack with Live's stock Drum Synth
// devices (DS Kick, DS Snare, DS Clap, DS HH, DS Cymbal, DS Tom, DS Clang,
// DS FM). NO samples required. Use when findSample returns nothing or the
// user explicitly wants a synthesized kit. Each pad gets its own DS device
// inserted into chain[0]; note-out is pinned so generatePattern's canonical
// MIDI notes (kick=36 etc) trigger the right synth.
//
// DS class names are guesses based on the Live 12 device browser display
// names. If insert_device throws for a given name, the failure is logged
// and we move on to the next pad — the agent's verifyTrack + listDrumPads
// will surface whatever did land.
var DS_PAD_KIT = [
  { role: 'kick', midi: 36, ds: 'DS Kick' },
  { role: 'snare', midi: 38, ds: 'DS Snare' },
  { role: 'clap', midi: 39, ds: 'DS Clap' },
  { role: 'closedHat', midi: 42, ds: 'DS HH' },
  { role: 'openHat', midi: 46, ds: 'DS HH' },
  { role: 'crash', midi: 49, ds: 'DS Cymbal' },
  { role: 'ride', midi: 51, ds: 'DS Cymbal' },
  { role: 'tom1', midi: 45, ds: 'DS Tom' },
  { role: 'perc1', midi: 50, ds: 'DS Clang' },
  { role: 'perc2', midi: 52, ds: 'DS FM' },
];

function buildDrumSynthKit(trackIdx, deviceIdx) {
  return safe(function () {
    post('[aura] buildDrumSynthKit ENTER track=' + trackIdx + '\n');
    // Treat null/undefined/-1 as "auto-detect" — find or create a Drum Rack.
    var didx = (deviceIdx == null || (deviceIdx | 0) < 0)
      ? ensureDrumRackOnTrack(trackIdx)
      : (deviceIdx | 0);
    if (didx < 0) {
      logErr('buildDrumSynthKit', new Error('no Drum Rack on track ' + trackIdx));
      writeProbeFile(
        'aura-drum-kit.json',
        JSON.stringify({ trackIndex: trackIdx, deviceIndex: -1, pads: [], error: 'no Drum Rack' }),
        'drum-kit-result',
      );
      return null;
    }
    var devicePath = 'live_set tracks ' + trackIdx + ' devices ' + didx;
    var track = new LiveAPI(null, 'live_set tracks ' + trackIdx);
    var view = new LiveAPI(null, 'live_set view');
    try { view.set('selected_track', 'id ' + track.id); } catch (e) {}

    var pads = [];
    for (var i = 0; i < DS_PAD_KIT.length; i++) {
      var spec = DS_PAD_KIT[i];
      var padPath = devicePath + ' drum_pads ' + spec.midi;
      var pad;
      try { pad = new LiveAPI(null, padPath); } catch (e) { continue; }
      if (!pad || !pad.id || String(pad.id) === '0') {
        post('[aura] buildDrumSynthKit: no pad at midi=' + spec.midi + '\n');
        continue;
      }
      // Select pad — some LOM versions route track.insert_device to the
      // selected pad's chain. Belt-and-suspenders.
      try { pad.call('select'); } catch (e) {}

      // Ensure pad has a chain. Empty pads expose chains=0; some Live
      // builds auto-materialize on first device insert.
      var chainCount = 0;
      try { chainCount = Number(pad.getcount('chains')) || 0; } catch (e) {}
      if (chainCount === 0) {
        // Try common chain-creation method names. If none work, fall
        // through and hope insert_device auto-creates.
        var addAttempts = ['create_chain', 'add_chain'];
        for (var a = 0; a < addAttempts.length; a++) {
          try { pad.call(addAttempts[a]); break; } catch (e) {}
        }
      }

      // Try multiple LOM method names + VERIFY the device actually
      // landed (chain.getcount('devices') > 0 after the call). Previous
      // run logged "success" but the rack was visually empty — chain.
      // insert_device returned ok without actually inserting. We now
      // measure the device count before + after each attempt and only
      // count it as success when the count went up.
      var beforeCount = 0;
      var chainPath = padPath + ' chains 0';
      try {
        var chainProbe = new LiveAPI(null, chainPath);
        if (chainProbe && chainProbe.id && String(chainProbe.id) !== '0') {
          beforeCount = Number(chainProbe.getcount('devices')) || 0;
        }
      } catch (e) {}

      // Attempt menu — each tuple is (path-string, method, argList).
      // Stops at the first that yields a verified device-count delta.
      var attempts = [
        // 1) chain-level insert (the canonical pattern when it works)
        [chainPath, 'insert_device', [spec.ds, -1]],
        [chainPath, 'add_device', [spec.ds]],
        [chainPath, 'create_device', [spec.ds]],
        // 2) pad-level (some Live builds expose this)
        [padPath, 'create_device', [spec.ds]],
        [padPath, 'add_device', [spec.ds]],
        // 3) track-level with the pad selected — Live routes to hot-swap
        ['live_set tracks ' + trackIdx, 'insert_device', [spec.ds, -1]],
      ];

      var insertedVia = null;
      for (var k = 0; k < attempts.length; k++) {
        var ap = attempts[k];
        try {
          var node = new LiveAPI(null, ap[0]);
          if (!node || !node.id || String(node.id) === '0') continue;
          node.call.apply(node, [ap[1]].concat(ap[2]));
          // VERIFY: re-read chain device count
          var verifyChain = new LiveAPI(null, chainPath);
          var afterCount = 0;
          if (verifyChain && verifyChain.id && String(verifyChain.id) !== '0') {
            afterCount = Number(verifyChain.getcount('devices')) || 0;
          }
          if (afterCount > beforeCount) {
            insertedVia = ap[0].split(' ').pop() + '.' + ap[1];
            post(
              '[aura] buildDrumSynthKit: pad=' + spec.midi + ' (' + spec.role +
              ') ← ' + spec.ds + ' VERIFIED via ' + insertedVia +
              ' (devices ' + beforeCount + ' → ' + afterCount + ')\n',
            );
            beforeCount = afterCount;
            break;
          }
          // No-op silently succeeded — log + try next
          post(
            '[aura] buildDrumSynthKit: ' + ap[0].split(' ').pop() + '.' + ap[1] +
            ' returned ok but device count unchanged (' + afterCount + ') — trying next\n',
          );
        } catch (e) {
          post(
            '[aura] buildDrumSynthKit: ' + ap[0].split(' ').pop() + '.' + ap[1] +
            ' threw for ' + spec.role + ': ' + (e && e.message ? e.message : e) + '\n',
          );
        }
      }

      var inserted = insertedVia !== null;
      if (!inserted) {
        post(
          '[aura] buildDrumSynthKit: FAILED pad=' + spec.midi + ' (' + spec.role +
          ') — all ' + attempts.length + ' insert paths returned ok but did not land a device. ' +
          'M4L V8 LOM gap. User must drag ' + spec.ds + ' onto the pad manually.\n',
        );
      } else {
        alignDrumPadNoteOut(trackIdx, didx, spec.midi);
        pads.push({ role: spec.role, midi: spec.midi, deviceClass: spec.ds, via: insertedVia });
      }
    }

    var payload = JSON.stringify({
      trackIndex: trackIdx,
      deviceIndex: didx,
      pads: pads,
      placedCount: pads.length,
    });
    writeProbeFile('aura-drum-kit.json', payload, 'drum-kit-result');
    post('[aura] buildDrumSynthKit complete: ' + pads.length + '/' + DS_PAD_KIT.length + ' pads\n');
    return pads.length;
  }, 'buildDrumSynthKit');
}

// --- buildDrumSynthKitV2 ---
// V8-only Drum Rack pad-loader using the Producer Pal-verified protocol:
//   1) device.call('insert_chain')               — at the Drum Rack level
//   2) newChain.set('in_note', padMidi)          — bind chain to a pad
//   3) newChain.call('insert_device', NATIVE)    — load a NATIVE Live device
//
// Why this exists: V1 (buildDrumSynthKit) tried to call insert_device on
// `drum_pads M chains 0` (which doesn't exist for empty pads — the pad's
// `chains` is read-only) AND used "DS Kick"-style M4L class names that
// Live's LOM silently rejects. See
// docs/research/drum-rack-pad-insertion-2026-05-20.md for the full
// root-cause analysis and Cycling74 / Producer Pal source links.
//
// Default device class is "DrumSampler" (native, Live 12.1+). Pass a
// different `deviceClass` to override (e.g. "Simpler" on older Live).
// Drum Synth devices ("DS Kick" etc.) are M4L and cannot be loaded this
// way — that path remains closed and is documented in chat.ts KNOWN LOM
// GAPS.
var V2_PAD_ROLES = [
  { role: 'kick', midi: 36 },
  { role: 'snare', midi: 38 },
  { role: 'clap', midi: 39 },
  { role: 'closedHat', midi: 42 },
  { role: 'openHat', midi: 46 },
  { role: 'crash', midi: 49 },
  { role: 'ride', midi: 51 },
  { role: 'tom1', midi: 45 },
  { role: 'perc1', midi: 50 },
  { role: 'perc2', midi: 52 },
];

function buildDrumSynthKitV2(trackIdx, deviceIdx, deviceClass, replaceExisting) {
  return safe(function () {
    var cls = (typeof deviceClass === 'string' && deviceClass.length > 0)
      ? deviceClass
      : 'DrumSampler';
    var replace = !!replaceExisting;
    post('[aura] buildDrumSynthKitV2 ENTER track=' + trackIdx +
      ' deviceClass=' + cls + ' replaceExisting=' + replace + '\n');

    var didx = (deviceIdx == null || (deviceIdx | 0) < 0)
      ? ensureDrumRackOnTrack(trackIdx)
      : (deviceIdx | 0);
    if (didx < 0) {
      writeProbeFile(
        'aura-pad-loader-result.json',
        JSON.stringify({
          trackIndex: trackIdx,
          deviceIndex: -1,
          pads: [],
          error: 'no Drum Rack',
        }),
        'pad-loader-result',
      );
      return null;
    }

    var devicePath = 'live_set tracks ' + trackIdx + ' devices ' + didx;
    var rack = new LiveAPI(null, devicePath);
    if (!rack || !rack.id || String(rack.id) === '0') {
      writeProbeFile(
        'aura-pad-loader-result.json',
        JSON.stringify({
          trackIndex: trackIdx,
          deviceIndex: didx,
          pads: [],
          error: 'rack not addressable',
        }),
        'pad-loader-result',
      );
      return null;
    }

    var pads = [];
    var failures = [];

    for (var i = 0; i < V2_PAD_ROLES.length; i++) {
      var spec = V2_PAD_ROLES[i];
      var padMidi = spec.midi;

      // Step 0: check if this pad already has a chain bound to it.
      var existing = findChainByInNote(devicePath, padMidi);
      if (existing.chainIndex >= 0 && existing.deviceCount > 0) {
        if (!replace) {
          post('[aura] padloader: pad=' + padMidi + ' (' + spec.role +
            ') already has ' + existing.deviceCount + ' device(s) — skipping (replaceExisting=false)\n');
          pads.push({
            role: spec.role,
            midi: padMidi,
            deviceClass: cls,
            via: 'preexisting',
            chainIndex: existing.chainIndex,
          });
          continue;
        }
        // replaceExisting=true — delete the existing chain so we can build
        // fresh with the requested deviceClass. The LOM exposes delete_chain
        // on Drum Rack; arg is the chain index.
        var deleted = false;
        try {
          rack.call('delete_chain', existing.chainIndex);
          deleted = true;
          post('[aura] padloader: pad=' + padMidi + ' (' + spec.role +
            ') deleted existing chain ' + existing.chainIndex + ' for replacement\n');
        } catch (e) {
          // Some Live builds don't expose delete_chain — fall back to
          // re-using the existing chain and just trying to swap its first
          // device via class-name swap. Worst case we log and skip.
          post('[aura] padloader: pad=' + padMidi + ' delete_chain failed: ' + e + '\n');
        }
        if (!deleted) {
          failures.push({
            pad: padMidi,
            role: spec.role,
            step: 'delete_chain',
            err: 'delete_chain unavailable; chain preserved with existing device(s)',
          });
          pads.push({
            role: spec.role,
            midi: padMidi,
            deviceClass: cls,
            via: 'preexisting-could-not-replace',
            chainIndex: existing.chainIndex,
          });
          continue;
        }
        // After delete the indices may have shifted; subsequent
        // chainsBefore/chainsAfter math handles the new layout.
      }

      // Step 1: insert_chain at the rack level.
      var chainsBefore = 0;
      try { chainsBefore = Number(rack.getcount('chains')) || 0; } catch (e) {}

      var insertOk = false;
      try {
        rack.call('insert_chain');
        insertOk = true;
      } catch (e) {
        failures.push({ pad: padMidi, role: spec.role, step: 'insert_chain', err: String(e && e.message ? e.message : e) });
        continue;
      }

      var chainsAfter = 0;
      try { chainsAfter = Number(rack.getcount('chains')) || 0; } catch (e) {}
      if (chainsAfter <= chainsBefore) {
        failures.push({ pad: padMidi, role: spec.role, step: 'insert_chain', err: 'chain count did not increase (' + chainsBefore + '→' + chainsAfter + ')' });
        continue;
      }

      var newChainIndex = chainsAfter - 1;
      var newChainPath = devicePath + ' chains ' + newChainIndex;
      var newChain = new LiveAPI(null, newChainPath);
      if (!newChain || !newChain.id || String(newChain.id) === '0') {
        failures.push({ pad: padMidi, role: spec.role, step: 'address_new_chain', err: 'chain object not addressable at ' + newChainPath });
        continue;
      }

      // Step 2: bind chain to the pad by setting in_note.
      try {
        newChain.set('in_note', padMidi);
      } catch (e) {
        failures.push({ pad: padMidi, role: spec.role, step: 'set_in_note', err: String(e && e.message ? e.message : e) });
        continue;
      }

      // Step 3: insert_device on the new chain with a native class.
      var devBefore = 0;
      try { devBefore = Number(newChain.getcount('devices')) || 0; } catch (e) {}

      try {
        newChain.call('insert_device', cls);
      } catch (e) {
        failures.push({ pad: padMidi, role: spec.role, step: 'insert_device', err: String(e && e.message ? e.message : e) });
        continue;
      }

      var devAfter = 0;
      try { devAfter = Number(newChain.getcount('devices')) || 0; } catch (e) {}

      if (devAfter > devBefore) {
        post('[aura] padloader: pad=' + padMidi + ' ← ' + cls +
          ' (via live.object) — chain[' + newChainIndex + '] devices ' +
          devBefore + ' → ' + devAfter + '\n');
        pads.push({
          role: spec.role,
          midi: padMidi,
          deviceClass: cls,
          via: 'insert_chain+insert_device',
          chainIndex: newChainIndex,
        });
      } else {
        failures.push({
          pad: padMidi,
          role: spec.role,
          step: 'insert_device',
          err: 'device count unchanged (' + devBefore + '→' + devAfter + ') — class "' + cls + '" likely not a native Live device',
        });
      }
    }

    var payload = JSON.stringify({
      trackIndex: trackIdx,
      deviceIndex: didx,
      deviceClass: cls,
      placedCount: pads.length,
      pads: pads,
      failures: failures,
    });
    writeProbeFile('aura-pad-loader-result.json', payload, 'pad-loader-result');
    post('[aura] buildDrumSynthKitV2 complete: ' + pads.length + '/' +
      V2_PAD_ROLES.length + ' pads, ' + failures.length + ' failure(s)\n');
    return pads.length;
  }, 'buildDrumSynthKitV2');
}

// --- pad-context device ops ---
// Address devices INSIDE a Drum Rack pad chain so synthetic-kit recipes can
// tune the Operator that buildDrumSynthKitV2 dropped onto each pad. The
// addressing path is:
//   live_set tracks T devices D chains C devices E
// where C is the chain index bound to the pad's MIDI note (resolved via
// findChainByInNote) and E is the index of the device class we want to
// reach (or -1 to insert after the last device on that chain).

function findChainDeviceIndexByClass(chainPath, classOrName) {
  var chain = new LiveAPI(null, chainPath);
  if (!chain || !chain.id || String(chain.id) === '0') return -1;
  var n = 0;
  try { n = Number(chain.getcount('devices')) || 0; } catch (e) {}
  var wanted = String(classOrName || '').toLowerCase();
  for (var i = 0; i < n; i++) {
    var d = new LiveAPI(null, chainPath + ' devices ' + i);
    if (!d || !d.id || String(d.id) === '0') continue;
    var cn = '';
    var nm = '';
    try { cn = String(d.get('class_name')[0] || ''); } catch (e) {}
    try { nm = String(d.get('name')[0] || ''); } catch (e) {}
    if (cn.toLowerCase() === wanted || nm.toLowerCase() === wanted) return i;
  }
  return -1;
}

// loadPadDevice(trackIdx, rackDeviceIdx, padMidi, deviceClass)
// Inserts a NATIVE device into the chain bound to padMidi, AFTER any
// existing devices on that chain. Returns 1 on apparent success, 0 on
// failure (probe file logged either way).
function loadPadDevice(trackIdx, rackDeviceIdx, padMidi, deviceClass) {
  return safe(function () {
    var devicePath = 'live_set tracks ' + trackIdx + ' devices ' + rackDeviceIdx;
    var loc = findChainByInNote(devicePath, padMidi);
    if (loc.chainIndex < 0) {
      logErr('loadPadDevice', new Error('no chain for pad=' + padMidi));
      return;
    }
    var chainPath = devicePath + ' chains ' + loc.chainIndex;
    var chain = new LiveAPI(null, chainPath);
    var before = 0;
    try { before = Number(chain.getcount('devices')) || 0; } catch (e) {}
    try {
      chain.call('insert_device', String(deviceClass));
    } catch (e) {
      logErr('loadPadDevice', new Error('insert_device failed: ' + (e && e.message ? e.message : e)));
      return;
    }
    var after = 0;
    try { after = Number(chain.getcount('devices')) || 0; } catch (e) {}
    post('[aura] loadPadDevice: track=' + trackIdx + ' pad=' + padMidi +
      ' class=' + deviceClass + ' chain=' + loc.chainIndex +
      ' devices ' + before + '→' + after + '\n');
  }, 'loadPadDevice');
}

// setPadDeviceParam(trackIdx, rackDeviceIdx, padMidi, deviceName, paramName, value)
// Resolves the chain bound to padMidi, finds the device by class_name or
// name within that chain, then sets the named param. Failures are logged +
// skipped (consistent with track-level setDeviceParam).
function setPadDeviceParam(trackIdx, rackDeviceIdx, padMidi, deviceName, paramName, value) {
  return safe(function () {
    var devicePath = 'live_set tracks ' + trackIdx + ' devices ' + rackDeviceIdx;
    var loc = findChainByInNote(devicePath, padMidi);
    if (loc.chainIndex < 0) {
      logErr('setPadDeviceParam', new Error('no chain for pad=' + padMidi));
      return;
    }
    var chainPath = devicePath + ' chains ' + loc.chainIndex;
    var devIdx = findChainDeviceIndexByClass(chainPath, deviceName);
    if (devIdx < 0) {
      logErr('setPadDeviceParam', new Error('device not in pad chain: pad=' +
        padMidi + ' device=' + deviceName));
      return;
    }
    var d = new LiveAPI(null, chainPath + ' devices ' + devIdx);
    var pcount = 0;
    try { pcount = Number(d.getcount('parameters')) || 0; } catch (e) {}
    var wanted = String(paramName || '').toLowerCase();
    var fallback = -1;
    for (var p = 0; p < pcount; p++) {
      var param = new LiveAPI(null, chainPath + ' devices ' + devIdx + ' parameters ' + p);
      var pn = '';
      try { pn = String(param.get('name')[0] || ''); } catch (e) {}
      if (pn === paramName) {
        try { param.set('value', value); } catch (e) {
          logErr('setPadDeviceParam', new Error('set failed for ' + paramName + ': ' + (e && e.message ? e.message : e)));
        }
        return;
      }
      // Case-insensitive substring fallback — Operator param names vary by
      // build (e.g. "Osc-A Volume Attack" vs "A:Volume:Attack").
      if (fallback < 0 && pn.toLowerCase().indexOf(wanted) >= 0) fallback = p;
    }
    if (fallback >= 0) {
      var pf = new LiveAPI(null, chainPath + ' devices ' + devIdx + ' parameters ' + fallback);
      try { pf.set('value', value); } catch (e) {}
      return;
    }
    logErr('setPadDeviceParam', new Error('param not found: ' + paramName +
      ' on pad=' + padMidi + ' device=' + deviceName));
  }, 'setPadDeviceParam');
}

// Find the first chain on a Drum Rack whose in_note matches padMidi.
// Returns { chainIndex, deviceCount } where chainIndex=-1 means none.
function findChainByInNote(devicePath, padMidi) {
  var rack = new LiveAPI(null, devicePath);
  if (!rack || !rack.id || String(rack.id) === '0') {
    return { chainIndex: -1, deviceCount: 0 };
  }
  var count = 0;
  try { count = Number(rack.getcount('chains')) || 0; } catch (e) {}
  for (var i = 0; i < count; i++) {
    var c = new LiveAPI(null, devicePath + ' chains ' + i);
    if (!c || !c.id || String(c.id) === '0') continue;
    var inNote = -2;
    try { inNote = Number(c.get('in_note')[0]); } catch (e) {}
    if (inNote === padMidi) {
      var devs = 0;
      try { devs = Number(c.getcount('devices')) || 0; } catch (e) {}
      return { chainIndex: i, deviceCount: devs };
    }
  }
  return { chainIndex: -1, deviceCount: 0 };
}

function ensureDrumRackOnTrack(trackIdx) {
  var t = new LiveAPI(null, 'live_set tracks ' + trackIdx);
  var count = 0;
  try {
    count = t.getcount('devices');
  } catch (e) {
    count = 0;
  }
  for (var i = 0; i < count; i++) {
    var d = new LiveAPI(null, 'live_set tracks ' + trackIdx + ' devices ' + i);
    var cn = '';
    try {
      cn = String(d.get('class_name')[0] || '');
    } catch (e) {}
    if (cn === 'DrumGroupDevice') return i;
  }
  // Not found — load a fresh Drum Rack via the browser walk fallback in
  // loadDevice.
  loadDevice(trackIdx, 'Drum Rack');
  try {
    return t.getcount('devices') - 1;
  } catch (e) {
    return -1;
  }
}

function buildDrumKit(trackIdx, samplesKv) {
  return safe(function () {
    var deviceIdx = ensureDrumRackOnTrack(trackIdx);
    if (deviceIdx < 0) {
      logErr('buildDrumKit', new Error('could not create / find Drum Rack'));
      var emptyJson = JSON.stringify({
        trackIndex: trackIdx,
        deviceIndex: -1,
        pads: [],
        error: 'no Drum Rack',
      });
      writeProbeFile('aura-drum-kit.json', emptyJson, 'drum-kit-result');
      return null;
    }
    var pads = [];
    for (var i = 0; i + 1 < samplesKv.length; i += 2) {
      var role = String(samplesKv[i]);
      var path = String(samplesKv[i + 1]);
      var pad = DRUM_PAD_MAP[role];
      if (typeof pad !== 'number') {
        post('[aura] buildDrumKit: unknown role "' + role + '" — skipped\n');
        continue;
      }
      loadSampleIntoDrumPad(trackIdx, deviceIdx, pad, path);
      alignDrumPadNoteOut(trackIdx, deviceIdx, pad);
      pads.push({ role: role, padMidi: pad, samplePath: path });
    }
    var result = { trackIndex: trackIdx, deviceIndex: deviceIdx, pads: pads };
    writeProbeFile('aura-drum-kit.json', JSON.stringify(result), 'drum-kit-result');
    post('[aura] buildDrumKit: ' + pads.length + ' pads on track ' + trackIdx + '\n');
    return result;
  }, 'buildDrumKit');
}

// --- readSessionState (read-only via JSON dump) ---
// Snapshots bpm + scale root + scale mode + tuning system + project path
// into ~/Music/Ableton/aura-session-state.json. The companion's
// read_session_state_probe Tauri command reads it back to derive the
// per-turn SessionContext used by the compatibility scorer.
//
// LOM property names below are best-effort: Live 12 exposes
// scale_name / scale_mode / root_note via live_set, plus tuning_system
// on newer builds. We guard each get() in try/catch so a missing
// property degrades to null rather than crashing the dispatch.
function readSessionState() {
  try {
    var liveSet = new LiveAPI(null, 'live_set');

    var bpm = null;
    try {
      var bpmArr = liveSet.get('tempo');
      if (bpmArr && bpmArr.length) bpm = parseFloat(bpmArr[0]);
      if (isNaN(bpm)) bpm = null;
    } catch (e) {}

    // scaleRoot: integer 0..11 in Live 12 (`root_note`); fall back to
    // `scale_name` for older builds.
    var scaleRoot = null;
    try {
      var rootArr = liveSet.get('root_note');
      if (rootArr && rootArr.length && rootArr[0] !== undefined && rootArr[0] !== null) {
        scaleRoot = rootArr[0];
      }
    } catch (e) {}
    if (scaleRoot === null) {
      try {
        var nameArr = liveSet.get('scale_name');
        if (nameArr && nameArr.length) scaleRoot = nameArr[0];
      } catch (e2) {}
    }

    // scaleMode: 'minor'/'major' string in Live 12 (`scale_mode`), or 0/1
    // integer in older builds. Pass through whatever Live gives us; the
    // TS side normalises.
    var scaleMode = null;
    try {
      var modeArr = liveSet.get('scale_mode');
      if (modeArr && modeArr.length && modeArr[0] !== undefined && modeArr[0] !== null) {
        scaleMode = modeArr[0];
      }
    } catch (e) {}

    // Tuning: Live 12 exposes `tuning_system` on Song. Legacy builds
    // default to 12-TET. LOM property name unverified for Live 12.x —
    // fix here if your readback shows null.
    var tuning = '12-TET';
    try {
      var tsArr = liveSet.get('tuning_system');
      if (tsArr && tsArr.length) {
        var ts = tsArr[0];
        if (typeof ts === 'string') {
          var tsL = ts.toLowerCase();
          if (tsL !== '' && tsL !== 'equal' && tsL !== '12-tet') {
            tuning = 'custom';
          }
        } else if (typeof ts === 'number' && ts !== 0) {
          tuning = 'custom';
        }
      }
    } catch (e) {}

    // Project path: Live exposes the current set's file path via
    // `file_path` on live_set in newer builds. Best-effort.
    var projectPath = '';
    try {
      var pathArr = liveSet.get('file_path');
      if (pathArr && pathArr.length && typeof pathArr[0] === 'string') {
        projectPath = pathArr[0];
      }
    } catch (e) {}

    var payload = JSON.stringify({
      bpm: bpm,
      scaleRoot: scaleRoot,
      scaleMode: scaleMode,
      tuning: tuning,
      projectPath: projectPath,
    });
    writeProbeFile('aura-session-state.json', payload, 'session-state-result');
    return payload;
  } catch (e) {
    logErr('readSessionState', e);
    return null;
  }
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
  findBrowserItemByName: findBrowserItemByName,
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
  alignDrumPadNoteOut: alignDrumPadNoteOut,
  dragClipToArrangement: dragClipToArrangement,
  addArrangementLocator: addArrangementLocator,
  recordIntoSession: recordIntoSession,
  wrapInRack: wrapInRack,
  setClipName: setClipName,
  setClipColor: setClipColor,
  transposeClip: transposeClip,
  scaleClipVelocities: scaleClipVelocities,
  reverseClip: reverseClip,
  freezeTrack: freezeTrack,
  flattenTrack: flattenTrack,
  buildDrumKit: buildDrumKit,
  buildDrumSynthKit: buildDrumSynthKit,
  buildDrumSynthKitV2: buildDrumSynthKitV2,
  loadPadDevice: loadPadDevice,
  setPadDeviceParam: setPadDeviceParam,
  listDrumPads: listDrumPads,
  introspectDevice: introspectDevice,
  readSessionState: readSessionState,
  // pure transforms (exported for tests)
  transposeNotes: transposeNotes,
  scaleVelocities: scaleVelocities,
  reverseNotes: reverseNotes,
  DRUM_PAD_MAP: DRUM_PAD_MAP,
  // ACK protocol surface (used by the dispatcher)
  appendAck: appendAck,
  takeFailure: takeFailure,
};

// Healthcheck probe — companion's structural fix for the "OSC returns
// 'ok' even when Aura.amxd isn't loaded" footgun. The companion clears
// aura-health.json, sends /aura/healthcheck <requestId>, polls for the
// file to reappear. If file lands within ~1s, the device is genuinely
// alive; otherwise the device isn't loaded on any track in Live and the
// agent should stop and tell the user.
function healthcheck(requestId) {
  var payload = JSON.stringify({
    requestId: typeof requestId === 'string' || typeof requestId === 'number'
      ? requestId
      : null,
    nowMs: Date.now(),
    liveApiAvailable: typeof LiveAPI === 'function',
    // Bumped to v2 to signal ACK-protocol support: the companion only
    // enables ACK-waiting (and the __rid__ OSC envelope) when it sees v2,
    // so an older device still works fire-and-forget.
    version: 'aura-mxd-v2',
  });
  writeProbeFile('aura-health.json', payload, 'health-result');
}

helper.healthcheck = healthcheck;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { helper: helper };
  module.exports.helper = helper;
}
