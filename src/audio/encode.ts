/**
 * Encode an AudioBuffer as a 16-bit PCM WAV (little-endian). Internal helper
 * for blobToWav — the standalone stem-render path that used the previous
 * exported version is gone, so this stays private to the module.
 */
function audioBufferToWav(buffer: AudioBuffer): ArrayBuffer {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numFrames * blockAlign;
  const headerSize = 44;
  const totalSize = headerSize + dataSize;

  const out = new ArrayBuffer(totalSize);
  const view = new DataView(out);

  function writeStr(offset: number, s: string): void {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  }

  // RIFF header
  writeStr(0, 'RIFF');
  view.setUint32(4, totalSize - 8, true);
  writeStr(8, 'WAVE');

  // fmt chunk
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bytesPerSample * 8, true);

  // data chunk
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) channels.push(buffer.getChannelData(c));

  let offset = headerSize;
  for (let i = 0; i < numFrames; i++) {
    for (let c = 0; c < numChannels; c++) {
      let s = channels[c][i];
      if (s > 1) s = 1;
      else if (s < -1) s = -1;
      const int16 = s < 0 ? s * 0x8000 : s * 0x7fff;
      view.setInt16(offset, int16 | 0, true);
      offset += 2;
    }
  }

  return out;
}

/**
 * Decode a Blob (e.g. from MediaRecorder webm), downmix to mono, resample to
 * the target sample rate (default 16 kHz to match Whisper's expected input),
 * and return 16-bit PCM WAV bytes.
 */
export async function blobToWav(blob: Blob, sampleRate = 16000): Promise<Uint8Array> {
  const arr = await blob.arrayBuffer();
  // decodeAudioData needs a real AudioContext-derived target; the first
  // OfflineAudioContext is throwaway, sized 1 frame just to satisfy the API.
  const ac = new OfflineAudioContext(1, 1, sampleRate);
  const decoded = await ac.decodeAudioData(arr.slice(0));
  const off = new OfflineAudioContext(1, Math.ceil(decoded.duration * sampleRate), sampleRate);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start();
  const resampled = await off.startRendering();
  return new Uint8Array(audioBufferToWav(resampled));
}
