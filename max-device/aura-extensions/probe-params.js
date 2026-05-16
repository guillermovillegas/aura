// probe-params.js — one-shot V8 script the user runs once after loading
// Aura.amxd inside Live. Walks the SPV-targeted devices on a track and
// dumps `{deviceName: [{name, min, max, default}, ...]}` for the companion
// to consume.
//
// Wiring: a [v8 probe-params.js] object receives a bang (or an int track
// index) from the patcher. The JSON result is emitted on outlet 0 packaged
// with the message 'probe-result' so a downstream [coll] / [text] /
// [conformpath] chain can persist it to
// `~/Music/Ableton/aura-probe.json`.

/* global LiveAPI, post, outlet, max, messagename, arrayfromargs */

const TARGETS = [
  'EQ Eight',
  'Saturator',
  'Compressor 2',
  'Reverb',
  'Delay',
  'Chorus-Ensemble',
  'Utility',
  'Redux',
];

function probeTrack(trackIdx) {
  const result = {};
  const t = new LiveAPI(null, 'live_set tracks ' + trackIdx);
  const count = t.getcount('devices');
  for (let i = 0; i < count; i++) {
    const d = new LiveAPI(null, 'live_set tracks ' + trackIdx + ' devices ' + i);
    const dname = d.get('name')[0];
    if (TARGETS.indexOf(dname) === -1) continue;
    const pcount = d.getcount('parameters');
    const params = [];
    for (let p = 0; p < pcount; p++) {
      const param = new LiveAPI(
        null,
        'live_set tracks ' + trackIdx + ' devices ' + i + ' parameters ' + p,
      );
      params.push({
        name: param.get('name')[0],
        min: param.get('min')[0],
        max: param.get('max')[0],
        default: param.get('default_value')[0],
      });
    }
    result[dname] = params;
  }
  const json = JSON.stringify(result, null, 2);
  // Emit on outlet 0 for the patcher to persist. Use a sentinel message
  // name so receivers can route deterministically.
  outlet(0, 'probe-result', json);
  post('[aura] probe complete: ' + Object.keys(result).length + ' devices\n');
  return result;
}

// Max calls bang() when the inlet receives a bang message.
function bang() {
  probeTrack(0);
}

// Max calls msg_int() when an integer is sent to the inlet — lets the
// patcher target a different track than 0.
function msg_int(v) {
  probeTrack(v);
}

// anything() catches stray messages so users can debug from the patcher.
function anything() {
  post('[aura] probe-params: unknown message ' + messagename + '\n');
}

// Export for unit-test consumption — Max V8 ignores module.exports but
// vitest can pick it up if we ever choose to cover this file directly.
if (typeof module !== 'undefined') {
  module.exports = { probeTrack, TARGETS };
}
