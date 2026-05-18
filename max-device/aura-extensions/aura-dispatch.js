// aura-dispatch.js — dispatches OSC messages from [OSC-route /aura/...] to
// LiveAPI operations via the helper module.
//
// Receives the OSC address (after stripping /aura/) as the messagename,
// followed by the OSC payload arguments. Producer Pal patches in helper.js;
// we treat it as a sibling file loaded via `require` (Max V8 supports require).
/* eslint-disable */
/* global require, post, outlet, messagename, arrayfromargs */

var helperModule = require('./live-api-helper.js');
var helper = helperModule.helper || helperModule;

function dispatch(tool) {
  var args = Array.prototype.slice.call(arguments, 1);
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
  var args = arrayfromargs(arguments);
  var allArgs = [msg].concat(args);
  dispatch.apply(null, allArgs);
}

// Expose for unit testing under Node/vitest.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { dispatch: dispatch };
}
