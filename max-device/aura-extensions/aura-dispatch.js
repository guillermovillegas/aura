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

function dispatch(tool) {
  var args = Array.prototype.slice.call(arguments, 1);
  // Upstream may forward the original OSC selector (e.g. "/setTempo") as the
  // tool name. Strip a leading slash so the switch matches.
  if (typeof tool === 'string' && tool.charAt(0) === '/') {
    tool = tool.substring(1);
  }
  try {
    switch (tool) {
      case 'ping':
        outlet(0, ['/aura/reply', 'pong']);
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
      default:
        post('[aura] unknown tool: ' + tool + '\n');
    }
  } catch (e) {
    post('[aura] dispatch error: ' + (e && e.message ? e.message : String(e)) + '\n');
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
    'deleteTrack',
    'deleteClip',
    'deleteDevice',
    'loadLivePreset',
    'loadSampleIntoDrumPad',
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
