import type { ProjectIR, TrackIR, FxIR } from './schema';

function dbToGain(db: number): number {
  return Math.pow(10, db / 20);
}

type FxType = FxIR['type'];

function num(v: number | boolean | undefined, fallback: number): number {
  return typeof v === 'number' ? v : fallback;
}
function bool(v: number | boolean | undefined, fallback: boolean): boolean {
  return typeof v === 'boolean' ? v : fallback;
}

function fxToStrudel(fx: FxIR): string {
  if (!fx.enabled) return '';
  const p = fx.params;
  const map: Record<FxType, () => string> = {
    eq: () => `.lpf(${num(p.lpf, 20000)}).hpf(${num(p.hpf, 0)})`,
    // comp.knee and comp.makeup are not directly expressible on Strudel's
    // .compressor(threshold, ratio); we encode threshold + ratio only and
    // approximate makeup via an additional .gain bump. // approximated
    comp: () => {
      const t = num(p.threshold, -18);
      const r = num(p.ratio, 4);
      const makeup = num(p.makeup, 0);
      const base = `.compressor(${t},${r})`;
      // makeup gain in dB → linear factor
      return makeup > 0 ? `${base}.gain(${Math.pow(10, makeup / 20).toFixed(3)})` : base;
    },
    saturate: () => `.shape(${num(p.drive, 4) / 12})`,
    // reverb.preDelay: Audible rendering handled by src/engine/fx/runtime.ts
    // when used via renderStems; Strudel chain marker preserved for in-app
    // playback approximation.
    reverb: () => `.room(${num(p.wet, 0.2)}).size(${num(p.size, 0.6)})`,
    delay: () => {
      const base = `.delay(${num(p.wet, 0.25)}).delaytime(${num(p.time, 0.375)}).delayfb(${num(p.feedback, 0.3)})`;
      // delay.pingPong: Audible rendering handled by src/engine/fx/runtime.ts
      // when used via renderStems; Strudel chain marker preserved for in-app
      // playback approximation.
      return bool(p.pingPong, false) ? `${base}/*pingPong*/` : base;
    },
    filter: () => `.lpf(${num(p.cutoff, 1000)}).resonance(${num(p.resonance, 0.2)})`,
    distort: () => `.distort(${num(p.amount, 0.5)})`,
    chorus: () => `.chorus(${num(p.rate, 1)}).chorusDepth(${num(p.depth, 0.5)})`,
    pitch: () => `.semitones(${num(p.semitones, 0)})`,
    transient: () => `.attack(${num(p.attack, 0.5)}).sustain(${num(p.sustain, 1)})`,
    spread: () => `.pan(${num(p.width, 0.5)})`,
    // bitcrush → Strudel has .crush(bits)
    bitcrush: () => `.crush(${num(p.bits, 8)})`,
    // flanger: Audible rendering handled by src/engine/fx/runtime.ts when used
    // via renderStems; Strudel chain marker (chorus approximation) preserved
    // for in-app playback approximation.
    flanger: () => `.chorus(${num(p.rate, 0.5)}).chorusDepth(${num(p.depth, 0.4)})/*flanger*/`,
    // phaser: Audible rendering handled by src/engine/fx/runtime.ts when used
    // via renderStems; Strudel chain marker (filter-sweep approximation)
    // preserved for in-app playback approximation.
    phaser: () => `.lpf(${(1000 + num(p.depth, 0.5) * 4000).toFixed(0)})/*phaser*/`,
    // gate: Audible rendering handled by src/engine/fx/runtime.ts (AudioWorklet)
    // when used via renderStems; Strudel chain marker preserved for in-app
    // playback approximation.
    gate: () => `.gain(1)/*gate t=${num(p.threshold, -40)}*/`,
  };
  return map[fx.type]?.() ?? '';
}

// Patch parameters we ship as Strudel chain methods. The subtractive synthdef
// reads these from its `value` argument. Strudel passes through unknown keys
// to the synthdef regardless of whether the chain name is canonical.
const SUBTRACTIVE_CHAIN_PARAMS = [
  'detune',
  'cutoff',
  'resonance',
  'attack',
  'release',
  'lfoRate',
  'lfoDepth',
];

function subtractivePatchToChain(patch: Record<string, number>): string {
  const parts: string[] = [];
  for (const key of SUBTRACTIVE_CHAIN_PARAMS) {
    const v = patch[key];
    if (typeof v === 'number') parts.push(`.${key}(${v})`);
  }
  return parts.join('');
}

function trackToStrudel(track: TrackIR, orbit: number): string {
  if (track.clips.length === 0) return '';
  const pattern = track.clips.map((c) => c.pattern ?? '~').join(' ');
  const gain = dbToGain(track.mixer.volume).toFixed(3);
  const pan = ((track.mixer.pan + 1) / 2).toFixed(3); // -1..1 → 0..1
  const fxChain = track.fx.map(fxToStrudel).join('');

  // Drum tracks: s("bd ~ sd ~") — pattern names sample slots.
  // Subtractive tracks: note("c4 e4").s("sub").<patch params> — route through
  // the custom synthdef registered in src/engine/synths/subtractive.ts.
  // Other engines (sampler, drum kits handled above) currently fall back to
  // Strudel's default note() with no instrument selection.
  let core: string;
  if (track.instrument.engine === 'drumKit') {
    core = `s("${pattern}")`;
  } else if (track.instrument.engine === 'subtractive') {
    const patchChain = subtractivePatchToChain(
      track.instrument.patch as Record<string, number>,
    );
    core = `note("${pattern}").s("sub")${patchChain}`;
  } else {
    core = `note("${pattern}")`;
  }
  return `$: ${core}.gain(${gain}).pan(${pan})${fxChain}.orbit(${orbit})`;
}

export function irToStrudel(project: ProjectIR): string {
  const anySolo = project.tracks.some((t) => t.mixer.solo);
  const audible = project.tracks.filter((t) => !t.mixer.mute && (!anySolo || t.mixer.solo));
  const lines: string[] = [];
  lines.push(`setcpm(${project.meta.tempo}/4)`);
  audible.forEach((t, i) => {
    const code = trackToStrudel(t, i);
    if (code) lines.push(code);
  });
  return lines.join('\n');
}
