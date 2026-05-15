import { describe, it, expect } from 'vitest';
import { projectToSmf } from '@/audio/midi';
import type { ProjectIR } from '@/ir/schema';

const proj: ProjectIR = {
  version: 1,
  meta: { tempo: 120, key: { root: 'C', mode: 'minor' }, timeSig: [4, 4] },
  tracks: [
    {
      id: 't1',
      name: 'Synth',
      color: '#fff',
      kind: 'synth',
      instrument: { engine: 'subtractive', patch: {} },
      clips: [
        {
          id: 'c1',
          start: 0,
          length: 4,
          notes: [{ pitch: 60, velocity: 0.8, start: 0, length: 1 }],
          meta: {},
        },
      ],
      fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    },
  ],
  returns: [],
  master: { volume: 0, pan: 0, mute: false, solo: false },
  arrangement: { length: 16 },
};

describe('SMF writer', () => {
  it('produces a header chunk starting with MThd', () => {
    const buf = projectToSmf(proj);
    const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    expect(v.getUint32(0, false)).toBe(0x4d546864); // 'MThd'
  });

  it('declares format 1 with N+1 tracks and PPQ 480', () => {
    const buf = projectToSmf(proj);
    const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    // header length is 6 at bytes 4..8
    expect(v.getUint32(4, false)).toBe(6);
    // format
    expect(v.getUint16(8, false)).toBe(1);
    // ntracks = tempo + per-track => 1 + 1
    expect(v.getUint16(10, false)).toBe(2);
    // division
    expect(v.getUint16(12, false)).toBe(480);
  });

  it('emits an MTrk chunk after the header', () => {
    const buf = projectToSmf(proj);
    const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    // header is 14 bytes; next 4 bytes should be 'MTrk'
    expect(v.getUint32(14, false)).toBe(0x4d54726b);
  });

  it('contains a note-on and note-off for the single clip note', () => {
    const buf = projectToSmf(proj);
    // Search for 0x90 (note-on ch 0) and 0x80 (note-off ch 0)
    let foundOn = false;
    let foundOff = false;
    for (let i = 0; i < buf.length - 2; i++) {
      if (buf[i] === 0x90 && buf[i + 1] === 60) foundOn = true;
      if (buf[i] === 0x80 && buf[i + 1] === 60) foundOff = true;
    }
    expect(foundOn).toBe(true);
    expect(foundOff).toBe(true);
  });
});
