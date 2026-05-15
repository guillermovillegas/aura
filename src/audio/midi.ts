import type { ProjectIR } from '@/ir/schema';

const PPQ = 480;

function vlq(n: number): number[] {
  const bytes: number[] = [];
  const v = n & 0x7f;
  while ((n >>= 7) > 0) {
    bytes.push((n & 0x7f) | 0x80);
  }
  return [...bytes.reverse(), v];
}

function writeStr(arr: number[], s: string): void {
  for (const c of s) arr.push(c.charCodeAt(0));
}

function trackChunk(events: { tick: number; data: number[] }[]): number[] {
  events.sort((a, b) => a.tick - b.tick);
  const bytes: number[] = [];
  let last = 0;
  for (const ev of events) {
    bytes.push(...vlq(ev.tick - last));
    bytes.push(...ev.data);
    last = ev.tick;
  }
  // End-of-track meta event
  bytes.push(0, 0xff, 0x2f, 0x00);

  const out: number[] = [];
  writeStr(out, 'MTrk');
  out.push(
    (bytes.length >> 24) & 0xff,
    (bytes.length >> 16) & 0xff,
    (bytes.length >> 8) & 0xff,
    bytes.length & 0xff,
  );
  out.push(...bytes);
  return out;
}

export function projectToSmf(project: ProjectIR): Uint8Array {
  const head: number[] = [];
  writeStr(head, 'MThd');
  head.push(0, 0, 0, 6); // header length
  head.push(0, 1); // format 1
  const ntracks = 1 + project.tracks.length;
  head.push((ntracks >> 8) & 0xff, ntracks & 0xff);
  head.push((PPQ >> 8) & 0xff, PPQ & 0xff);

  // Tempo track (track 0)
  const tempoEvents: { tick: number; data: number[] }[] = [];
  const usPerQ = Math.round(60_000_000 / project.meta.tempo);
  tempoEvents.push({
    tick: 0,
    data: [0xff, 0x51, 0x03, (usPerQ >> 16) & 0xff, (usPerQ >> 8) & 0xff, usPerQ & 0xff],
  });
  const tempo = trackChunk(tempoEvents);

  // Per-track MTrk chunks
  const beatTicks = PPQ;
  const trackChunks: number[][] = [];
  for (let ti = 0; ti < project.tracks.length; ti++) {
    const tr = project.tracks[ti];
    const ch = ti % 16;
    const events: { tick: number; data: number[] }[] = [];
    for (const clip of tr.clips) {
      if (!clip.notes) continue;
      const baseTick = Math.round(clip.start * beatTicks);
      for (const n of clip.notes) {
        const start = baseTick + Math.round(n.start * beatTicks);
        const end = start + Math.round(n.length * beatTicks);
        events.push({
          tick: start,
          data: [0x90 | ch, n.pitch, Math.max(1, Math.round(n.velocity * 127))],
        });
        events.push({ tick: end, data: [0x80 | ch, n.pitch, 0] });
      }
    }
    trackChunks.push(trackChunk(events));
  }

  const total = head.length + tempo.length + trackChunks.reduce((a, c) => a + c.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  out.set(head, off);
  off += head.length;
  out.set(tempo, off);
  off += tempo.length;
  for (const tc of trackChunks) {
    out.set(tc, off);
    off += tc.length;
  }
  return out;
}
