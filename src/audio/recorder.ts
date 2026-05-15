export type Recorder = {
  arm: () => Promise<void>;
  stop: () => Promise<Blob | null>;
  isArmed: () => boolean;
  onAmplitude: (cb: (rms: number) => void) => void;
};

export function createRecorder(): Recorder {
  let armed = false;
  let mediaRecorder: MediaRecorder | null = null;
  let chunks: Blob[] = [];
  let stream: MediaStream | null = null;
  let amplitudeCb: ((rms: number) => void) | null = null;
  let rafId: number | null = null;

  function startMeter(s: MediaStream) {
    const ac = new AudioContext();
    const src = ac.createMediaStreamSource(s);
    const analyser = ac.createAnalyser();
    analyser.fftSize = 512;
    src.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / data.length);
      amplitudeCb?.(rms);
      rafId = requestAnimationFrame(tick);
    };
    tick();
  }

  return {
    async arm() {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: false },
      });
      chunks = [];
      mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      mediaRecorder.start(100);
      armed = true;
      startMeter(stream);
    },
    async stop() {
      if (!mediaRecorder) return null;
      const blob: Blob = await new Promise((resolve) => {
        mediaRecorder!.onstop = () => resolve(new Blob(chunks, { type: 'audio/webm' }));
        mediaRecorder!.stop();
      });
      stream?.getTracks().forEach((t) => t.stop());
      if (rafId !== null) cancelAnimationFrame(rafId);
      armed = false;
      return blob;
    },
    isArmed() {
      return armed;
    },
    onAmplitude(cb) {
      amplitudeCb = cb;
    },
  };
}
