// aura-dispatch.js — dispatches OSC messages from [OSC-route /aura/...] to
// LiveAPI operations via the helper module.
//
// Receives the OSC address (after stripping /aura/) as the messagename,
// followed by the OSC payload arguments. Producer Pal patches in helper.js;
// we treat it as a sibling file loaded via `require` (Max V8 supports require).
/* eslint-disable */
/* global require, post, outlet, messagename, arrayfromargs */

post('[aura] aura-dispatch.js loading...\n');

var helperModule, helper;
try {
  helperModule = require('./live-api-helper.js');
  helper = helperModule.helper || helperModule;
  post('[aura] live-api-helper loaded via require\n');
} catch (e) {
  post('[aura] require failed: ' + (e && e.message ? e.message : String(e)) + '\n');
  helper = {};
}

var ACK_SENTINEL = '__rid__';

function dispatch(tool) {
  var args = Array.prototype.slice.call(arguments, 1);
  // Upstream may forward the original OSC selector (e.g. "/setTempo") as the
  // tool name. Strip a leading slash so the switch matches.
  if (typeof tool === 'string' && tool.charAt(0) === '/') {
    tool = tool.substring(1);
  }

  // ACK envelope: when the companion has detected a v2 device it prepends
  // ['__rid__', <requestId>] to every mutation payload. Strip it so the
  // verb handlers see their original argument positions, and remember the
  // requestId so we can write exactly one ACK record afterwards.
  var reqId = null;
  if (args.length >= 2 && args[0] === ACK_SENTINEL) {
    reqId = args[1];
    args = args.slice(2);
  }

  if (reqId == null) {
    // Legacy / read-only path: run the verb, log-and-swallow on throw,
    // write no ACK (matches the pre-ACK behavior exactly).
    try {
      runVerb(tool, args);
    } catch (e) {
      post('[aura] dispatch error: ' + (e && e.message ? e.message : String(e)) + '\n');
    }
    return;
  }

  // Acked mutation: capture both soft failures (helper.fail → takeFailure)
  // and thrown LOM exceptions, then append one record the companion's
  // read_ack command can match by requestId.
  if (helper.takeFailure) helper.takeFailure(); // clear any stale failure
  var status = 'ok';
  var errCode = null;
  var errMsg = null;
  try {
    runVerb(tool, args);
    var failure = helper.takeFailure ? helper.takeFailure() : null;
    if (failure) {
      status = 'error';
      errCode = failure.code;
      errMsg = failure.message;
    }
  } catch (e) {
    status = 'error';
    errCode = 'lom_exception';
    errMsg = (e && e.message) ? e.message : String(e);
    post('[aura] dispatch error: ' + errMsg + '\n');
  }
  if (helper.appendAck) {
    var rec = { requestId: reqId, verb: tool, ts: Date.now(), status: status };
    if (status === 'error') rec.error = { code: errCode, message: errMsg };
    helper.appendAck(rec);
  }
}

// Runs a single verb against the helper. Exceptions propagate to the
// caller (dispatch), which decides whether to swallow (legacy) or record
// them in an ACK (v2 mutation path).
function runVerb(tool, args) {
    switch (tool) {
      case 'ping':
        outlet(0, ['/aura/reply', 'pong']);
        return;
      case 'healthcheck':
        helper.healthcheck(args[0]);
        return;
      case 'tapUndo':
        helper.tapUndo();
        return;
      case 'setTempo':
        helper.setTempo(args[0]);
        return;
      case 'setKey':
        helper.setKey(args[0], args[1]);
        return;
      case 'createMidiTrack':
        helper.createMidiTrack(args[0]);
        return;
      case 'createAudioTrack':
        helper.createAudioTrack(args[0]);
        return;
      case 'selectTrack':
        helper.selectTrack(args[0]);
        return;
      case 'loadDevice':
        helper.loadDevice(args[0], args[1]);
        return;
      case 'setDeviceParam':
        helper.setDeviceParam(args[0], args[1], args[2], args[3]);
        return;
      case 'setMixer':
        helper.setMixer(args[0], args.slice(1));
        return;
      case 'dropSample':
        // args: [path, trackIndex]
        helper.dropSample(args[0], args[1] == null ? 0 : args[1]);
        return;
      case 'listTracks':
        helper.listTracks();
        return;
      case 'verifyTrack':
        // args: [trackIndex, sceneCap?]
        helper.verifyTrack(args[0], args[1]);
        return;
      case 'createMidiClip':
        // args: [trackIndex, sceneIndex, lengthBeats]
        helper.createMidiClip(args[0], args[1], args[2]);
        return;
      case 'writeMidiNotes':
        // args: [trackIndex, sceneIndex, noteCount, p1, s1, d1, v1, ...]
        helper.writeMidiNotes(args[0], args[1], args.slice(2));
        return;
      case 'setClipLoop':
        // args: [trackIndex, sceneIndex, loop, startBeat?, lengthBeats?]
        helper.setClipLoop(args[0], args[1], args[2], args[3], args[4]);
        return;
      case 'armTrack':
        // args: [trackIndex, armed]
        helper.armTrack(args[0], args[1]);
        return;
      case 'launchClip':
        // args: [trackIndex, sceneIndex]
        helper.launchClip(args[0], args[1]);
        return;
      case 'launchScene':
        // args: [sceneIndex]
        helper.launchScene(args[0]);
        return;
      case 'setSidechainSource':
        // args: [targetTrackIndex, deviceIndex, sourceTrackIndex]
        helper.setSidechainSource(args[0], args[1], args[2]);
        return;
      case 'setProbeRoot':
        // args: [absoluteHomePathToWriteProbeFilesUnder]
        helper.setProbeRoot(args[0]);
        return;
      case 'deleteTrack':
        // args: [trackIndex]
        helper.deleteTrack(args[0]);
        return;
      case 'deleteClip':
        // args: [trackIndex, sceneIndex]
        helper.deleteClip(args[0], args[1]);
        return;
      case 'deleteDevice':
        // args: [trackIndex, deviceIndex]
        helper.deleteDevice(args[0], args[1]);
        return;
      case 'loadLivePreset':
        // args: [trackIndex, presetPath]
        helper.loadLivePreset(args[0], args[1]);
        return;
      case 'loadSampleIntoDrumPad':
        // args: [trackIndex, deviceIndex, padMidi, samplePath]
        helper.loadSampleIntoDrumPad(args[0], args[1], args[2], args[3]);
        return;
      case 'applyGroove':
        // args: [trackIndex, sceneIndex, grooveName, amount, ...labelValuePairs]
        // Optional label/value pairs: 'timing' f, 'random' f, 'velocity' f.
        helper.applyGroove(args[0], args[1], args[2], args[3], args.slice(4));
        return;
      case 'quantizeClip':
        // args: [trackIndex, sceneIndex, gridDivision, amount, swingPercent?]
        helper.quantizeClip(args[0], args[1], args[2], args[3], args[4]);
        return;
      case 'writeAutomation':
        // args: [trackIndex, sceneIndex, deviceIndex, paramName, pointCount,
        //        t1, v1, c1, t2, v2, c2, ...]
        helper.writeAutomation(
          args[0],
          args[1],
          args[2],
          args[3],
          args.slice(4),
        );
        return;
      case 'mapMacroToParam':
        // args: [trackIdx, rackDeviceIdx, paramTrackIdx, paramDeviceIdx, paramName, macroIdx]
        helper.mapMacroToParam(args[0], args[1], args[2], args[3], args[4], args[5]);
        return;
      case 'createReturnTrack':
        helper.createReturnTrack(args[0]);
        return;
      case 'setSend':
        // args: [trackIdx, returnIdx, db]
        helper.setSend(args[0], args[1], args[2]);
        return;
      case 'groupTracks':
        // args: [groupName, count, idx1, idx2, ...]
        helper.groupTracks(args[0], args.slice(2, 2 + (args[1] | 0)));
        return;
      case 'setTrackColor':
        // args: [trackIdx, color]  (color is int or hex string)
        helper.setTrackColor(args[0], args[1]);
        return;
      case 'renameTrack':
        helper.renameTrack(args[0], args[1]);
        return;
      case 'renameScene':
        helper.renameScene(args[0], args[1]);
        return;
      case 'setTimeSignature':
        helper.setTimeSignature(args[0], args[1]);
        return;
      case 'duplicateClip':
        helper.duplicateClip(args[0], args[1], args[2], args[3]);
        return;
      case 'captureMidi':
        helper.captureMidi();
        return;
      case 'showView':
        helper.showView(args[0]);
        return;
      case 'dragClipToArrangement':
        // args: [srcTrackIdx, srcSceneIdx, targetTrackIdx, targetTime]
        helper.dragClipToArrangement(args[0], args[1], args[2], args[3]);
        return;
      case 'addArrangementLocator':
        // args: [time, name]
        helper.addArrangementLocator(args[0], args[1]);
        return;
      case 'recordIntoSession':
        // args: [trackIdx, sceneIdx, bars]
        helper.recordIntoSession(args[0], args[1], args[2]);
        return;
      case 'wrapInRack':
        // args: [trackIdx, deviceIdx]
        helper.wrapInRack(args[0], args[1]);
        return;
      case 'setClipName':
        // args: [trackIdx, sceneIdx, name]
        helper.setClipName(args[0], args[1], args[2]);
        return;
      case 'setClipColor':
        // args: [trackIdx, sceneIdx, color]
        helper.setClipColor(args[0], args[1], args[2]);
        return;
      case 'transposeClip':
        // args: [trackIdx, sceneIdx, semitones]
        helper.transposeClip(args[0], args[1], args[2]);
        return;
      case 'scaleClipVelocities':
        // args: [trackIdx, sceneIdx, factor]
        helper.scaleClipVelocities(args[0], args[1], args[2]);
        return;
      case 'reverseClip':
        // args: [trackIdx, sceneIdx]
        helper.reverseClip(args[0], args[1]);
        return;
      case 'freezeTrack':
        helper.freezeTrack(args[0]);
        return;
      case 'flattenTrack':
        helper.flattenTrack(args[0]);
        return;
      case 'buildDrumKit':
        // args: [trackIdx, kvCount, role1, path1, role2, path2, ...]
        helper.buildDrumKit(args[0], args.slice(2, 2 + (args[1] | 0) * 2));
        return;
      case 'buildDrumSynthKit':
        // args: [trackIdx, deviceIdx?]
        helper.buildDrumSynthKit(args[0], args[1]);
        return;
      case 'loadPadDevice':
        // args: [trackIdx, rackDeviceIdx, padMidi, deviceClass]
        helper.loadPadDevice(args[0], args[1], args[2], args[3]);
        return;
      case 'setPadDeviceParam':
        // args: [trackIdx, rackDeviceIdx, padMidi, deviceName, paramName, value]
        helper.setPadDeviceParam(args[0], args[1], args[2], args[3], args[4], args[5]);
        return;
      case 'buildDrumSynthKitV2':
        // args: [trackIdx, deviceIdx?, deviceClass?, replaceExisting?]
        // V2 uses the Producer Pal-verified protocol: insert_chain at the
        // Drum Rack level, set in_note, then insert_device on the new
        // chain with a NATIVE class (default "DrumSampler"). See
        // docs/research/drum-rack-pad-insertion-2026-05-20.md.
        // replaceExisting=true makes V2 delete pre-existing pad chains
        // before rebuilding — required for the synthetic-Operator kit
        // when the rack already has DrumSamplers from a prior call.
        helper.buildDrumSynthKitV2(
          args[0],
          args[1],
          args[2],
          args[3] === 1 || args[3] === true || args[3] === 'true',
        );
        return;
      case 'listDrumPads':
        // args: [trackIdx, deviceIdx?]
        helper.listDrumPads(args[0], args[1]);
        return;
      case 'introspectDevice':
        // args: [trackIdx, deviceIdx?]
        // Writes aura-device-introspect.json with every parameter's LOM
        // name + min/max/default/is_quantized + value_items for enums.
        helper.introspectDevice(args[0], args[1]);
        return;
      case 'readSessionState':
        // Read-only — writes ~/Music/Ableton/aura-session-state.json.
        helper.readSessionState();
        return;
      default:
        post('[aura] unknown tool: ' + tool + '\n');
    }
}

// Max calls anything() for any inbound message that isn't a recognized verb.
// [OSC-route /aura] emits the suffix as the message name and packs the
// payload as args. e.g., /aura/setTempo 90 → messagename='setTempo', args=[90]
function anything() {
  var msg = messagename;
  // odot's o.route strips the matched prefix but keeps the leading slash on
  // the remaining address (e.g. /aura/setTempo → /setTempo). v8 doesn't fall
  // through to anything() for slash-prefixed selectors, so we also register
  // explicit handlers below — but if we do land here, strip the slash.
  if (typeof msg === 'string' && msg.charAt(0) === '/') {
    msg = msg.substring(1);
  }
  var args = arrayfromargs(arguments);
  var allArgs = [msg].concat(args);
  dispatch.apply(null, allArgs);
}

// v8 routes inbound messages by exact selector match against globals on
// `this`. JS can't declare functions named "/ping", so we install slash-
// prefixed handlers as properties. Each forwards into dispatch() with the
// slash stripped.
(function installSlashHandlers() {
  if (typeof this === 'undefined') return;
  var verbs = [
    'ping',
    'healthcheck',
    'tapUndo',
    'setTempo',
    'setKey',
    'createMidiTrack',
    'createAudioTrack',
    'selectTrack',
    'loadDevice',
    'setDeviceParam',
    'setMixer',
    'dropSample',
    'listTracks',
    'verifyTrack',
    'createMidiClip',
    'writeMidiNotes',
    'setClipLoop',
    'armTrack',
    'launchClip',
    'launchScene',
    'setSidechainSource',
    'setProbeRoot',
    'deleteTrack',
    'deleteClip',
    'deleteDevice',
    'loadLivePreset',
    'loadSampleIntoDrumPad',
    'applyGroove',
    'quantizeClip',
    'writeAutomation',
    'mapMacroToParam',
    'createReturnTrack',
    'setSend',
    'groupTracks',
    'setTrackColor',
    'renameTrack',
    'renameScene',
    'setTimeSignature',
    'duplicateClip',
    'captureMidi',
    'showView',
    'dragClipToArrangement',
    'addArrangementLocator',
    'recordIntoSession',
    'wrapInRack',
    'setClipName',
    'setClipColor',
    'transposeClip',
    'scaleClipVelocities',
    'reverseClip',
    'freezeTrack',
    'flattenTrack',
    'buildDrumKit',
    'buildDrumSynthKit',
    'buildDrumSynthKitV2',
    'loadPadDevice',
    'setPadDeviceParam',
    'listDrumPads',
    'introspectDevice',
    'readSessionState',
  ];
  for (var i = 0; i < verbs.length; i++) {
    (function (verb) {
      this['/' + verb] = function () {
        var args = arrayfromargs(arguments);
        dispatch.apply(null, [verb].concat(args));
      };
    }).call(this, verbs[i]);
  }
}).call(this);

// Expose for unit testing under Node/vitest.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { dispatch: dispatch };
}
