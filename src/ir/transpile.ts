import type { ProjectIR, TrackIR } from './schema';

function dbToGain(db: number): number {
  return Math.pow(10, db / 20);
}

function trackToStrudel(track: TrackIR, orbit: number): string {
  if (track.clips.length === 0) return '';
  const pattern = track.clips.map((c) => c.pattern ?? '~').join(' ');
  const gain = dbToGain(track.mixer.volume).toFixed(3);
  const pan = ((track.mixer.pan + 1) / 2).toFixed(3); // -1..1 → 0..1
  const instr = track.instrument.engine === 'drumKit' ? 's' : 'note';
  return `$: ${instr}("${pattern}").gain(${gain}).pan(${pan}).orbit(${orbit})`;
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
