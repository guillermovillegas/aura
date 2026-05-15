import type { ProjectIR, TrackIR, FxIR } from './schema';

function dbToGain(db: number): number {
  return Math.pow(10, db / 20);
}

type FxType = FxIR['type'];

function fxToStrudel(fx: FxIR): string {
  if (!fx.enabled) return '';
  const p = fx.params;
  const map: Record<FxType, () => string> = {
    eq: () => `.lpf(${p.lpf ?? 20000}).hpf(${p.hpf ?? 0})`,
    comp: () => `.compressor(${p.threshold ?? -18},${p.ratio ?? 4})`,
    saturate: () => `.shape(${(p.drive ?? 4) / 12})`,
    reverb: () => `.room(${p.wet ?? 0.2}).size(${p.size ?? 0.6})`,
    delay: () => `.delay(${p.wet ?? 0.25}).delaytime(${p.time ?? 0.375}).delayfb(${p.feedback ?? 0.3})`,
    filter: () => `.lpf(${p.cutoff ?? 1000}).resonance(${p.resonance ?? 0.2})`,
    distort: () => `.distort(${p.amount ?? 0.5})`,
    chorus: () => `.chorus(${p.rate ?? 1}).chorusDepth(${p.depth ?? 0.5})`,
    pitch: () => `.semitones(${p.semitones ?? 0})`,
    transient: () => `.attack(${p.attack ?? 0.5}).sustain(${p.sustain ?? 1})`,
    spread: () => `.pan(${p.width ?? 0.5})`,
  };
  return map[fx.type]?.() ?? '';
}

function trackToStrudel(track: TrackIR, orbit: number): string {
  if (track.clips.length === 0) return '';
  const pattern = track.clips.map((c) => c.pattern ?? '~').join(' ');
  const gain = dbToGain(track.mixer.volume).toFixed(3);
  const pan = ((track.mixer.pan + 1) / 2).toFixed(3); // -1..1 → 0..1
  const instr = track.instrument.engine === 'drumKit' ? 's' : 'note';
  const fxChain = track.fx.map(fxToStrudel).join('');
  return `$: ${instr}("${pattern}").gain(${gain}).pan(${pan})${fxChain}.orbit(${orbit})`;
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
