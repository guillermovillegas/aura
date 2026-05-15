type StrudelWebModule = {
  initStrudel?: () => Promise<void> | void;
  evaluate?: (code: string) => Promise<void> | void;
  hush?: () => void;
  // Strudel exposes its audio context in various ways depending on version.
  // We probe a few common names and resume whichever one we find.
  getAudioContext?: () => AudioContext | undefined;
  audioContext?: AudioContext;
};

type Engine = {
  start: () => Promise<void>;
  stop: () => void;
  evaluate: (code: string) => Promise<void>;
  isPlaying: () => boolean;
  lastCode: () => string;
  onPlayStateChange: (cb: (playing: boolean) => void) => void;
  // Approximate elapsed seconds since play was started. 0 when stopped.
  elapsedSec: () => number;
};

export function createEngine(): Engine {
  let initialized = false;
  let playing = false;
  let lastCode = '';
  let webModule: StrudelWebModule | null = null;
  let playStartAt: number | null = null;
  const listeners: Array<(p: boolean) => void> = [];

  function notify(): void {
    for (const cb of listeners) cb(playing);
  }

  function resumeAudioContext(): Promise<void> {
    // Try the standard Strudel locations, then fall back to the shared __auraCtx
    // populated by the subtractive synthdef.
    const ctxs: Array<AudioContext | undefined> = [];
    if (webModule?.getAudioContext) ctxs.push(webModule.getAudioContext());
    if (webModule?.audioContext) ctxs.push(webModule.audioContext);
    const w = window as unknown as { __auraCtx?: AudioContext };
    if (w.__auraCtx) ctxs.push(w.__auraCtx);
    return Promise.all(
      ctxs
        .filter((c): c is AudioContext => !!c && c.state === 'suspended')
        .map((c) => c.resume().catch(() => {})),
    ).then(() => undefined);
  }

  async function ensureInit(): Promise<void> {
    if (initialized) return;
    if (typeof window === 'undefined') {
      initialized = true;
      return;
    }
    try {
      // @ts-expect-error @strudel/web has no type declarations
      const mod = (await import('@strudel/web')) as unknown as StrudelWebModule;
      webModule = mod;
      if (typeof mod.initStrudel === 'function') {
        await mod.initStrudel();
      }
      try {
        const { registerSubtractive } = await import('./synths/subtractive');
        registerSubtractive(mod);
        const { loadKit } = await import('./synths/drum-kit');
        await loadKit(mod, '909');
      } catch (regErr) {
        console.warn('Aura synth registration failed:', regErr);
      }
    } catch (err) {
      console.warn('Strudel init failed:', err);
    }
    initialized = true;
  }

  return {
    async start() {
      await ensureInit();
      // A click on Play is the user gesture Web Audio needs.
      await resumeAudioContext();
      // Re-evaluate the latest code so Strudel actually begins scheduling.
      // (Strudel.evaluate is what triggers playback for the current pattern.)
      if (lastCode && webModule && typeof webModule.evaluate === 'function') {
        await webModule.evaluate(lastCode);
      }
      playing = true;
      playStartAt = performance.now();
      notify();
    },
    stop() {
      if (webModule && typeof webModule.hush === 'function') webModule.hush();
      playing = false;
      playStartAt = null;
      notify();
    },
    async evaluate(code: string) {
      lastCode = code;
      await ensureInit();
      if (webModule && typeof webModule.evaluate === 'function') {
        // Strudel will pick up the new code on the next cycle if it was already
        // playing. If we're not playing, this still primes lastCode for start().
        await webModule.evaluate(code);
      }
    },
    isPlaying() {
      return playing;
    },
    lastCode() {
      return lastCode;
    },
    onPlayStateChange(cb) {
      listeners.push(cb);
    },
    elapsedSec() {
      if (!playing || playStartAt === null) return 0;
      return (performance.now() - playStartAt) / 1000;
    },
  };
}
