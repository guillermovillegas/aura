type StrudelWebModule = {
  initStrudel?: () => Promise<void> | void;
  evaluate?: (code: string) => Promise<void> | void;
  hush?: () => void;
};

type Engine = {
  start: () => Promise<void>;
  stop: () => void;
  evaluate: (code: string) => Promise<void>;
  isPlaying: () => boolean;
  lastCode: () => string;
};

export function createEngine(): Engine {
  let initialized = false;
  let playing = false;
  let lastCode = '';
  let webModule: StrudelWebModule | null = null;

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
      // Register Aura synthdefs + load default kit.
      try {
        const { registerSubtractive } = await import('./synths/subtractive');
        registerSubtractive(mod);
        const { loadKit } = await import('./synths/drum-kit');
        await loadKit(mod, '909');
      } catch (regErr) {
        // eslint-disable-next-line no-console
        console.warn('Aura synth registration failed:', regErr);
      }
    } catch (err) {
      // Strudel may fail to init in non-browser/jsdom environments; degrade gracefully.
      // eslint-disable-next-line no-console
      console.warn('Strudel init failed:', err);
    }
    initialized = true;
  }

  return {
    async start() {
      await ensureInit();
      playing = true;
    },
    stop() {
      if (webModule && typeof webModule.hush === 'function') webModule.hush();
      playing = false;
    },
    async evaluate(code: string) {
      lastCode = code;
      await ensureInit();
      if (webModule && typeof webModule.evaluate === 'function') {
        await webModule.evaluate(code);
      }
    },
    isPlaying() {
      return playing;
    },
    lastCode() {
      return lastCode;
    },
  };
}
