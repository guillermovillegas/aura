import { describe, it, expect } from 'vitest';
import { audioBufferToWav } from '@/audio/encode';

describe('WAV encoder', () => {
  it('produces a RIFF header for a mono 1s 16k buffer', () => {
    const fakeBuf = {
      getChannelData: () => new Float32Array(16000),
      numberOfChannels: 1,
      sampleRate: 16000,
      length: 16000,
    } as unknown as AudioBuffer;
    const wav = audioBufferToWav(fakeBuf);
    const view = new DataView(wav);
    expect(view.getUint32(0, false)).toBe(0x52494646); // 'RIFF'
    expect(view.getUint32(8, false)).toBe(0x57415645); // 'WAVE'
  });
});
