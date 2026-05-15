// Drum kit loader — maps Strudel sample names to WAV URLs.
//
// NOTE: 909/808 WAVs are not committed to the repo yet. `loadKit` gracefully
// no-ops if the Strudel runtime doesn't expose `samples` OR if the asset
// files are missing (HEAD probe fails). See docs/research/scaffolding-notes.md.

const KIT_909 = {
  bd: '/assets/909/bd.wav',
  sd: '/assets/909/sd.wav',
  hh: '/assets/909/hh.wav',
  oh: '/assets/909/oh.wav',
  cp: '/assets/909/cp.wav',
} as const;

const KIT_808 = {
  bd: '/assets/808/bd.wav',
  sd: '/assets/808/sd.wav',
  hh: '/assets/808/hh.wav',
  cp: '/assets/808/cp.wav',
} as const;

type StrudelSamples = {
  samples?: (map: Record<string, string>) => Promise<void> | void;
};

async function probe(url: string): Promise<boolean> {
  if (typeof fetch !== 'function') return false;
  try {
    const r = await fetch(url, { method: 'HEAD' });
    return r.ok;
  } catch {
    return false;
  }
}

export async function loadKit(strudelWeb: unknown, kitId: '909' | '808'): Promise<void> {
  const mod = strudelWeb as StrudelSamples;
  if (typeof mod?.samples !== 'function') return;
  const kit = kitId === '808' ? KIT_808 : KIT_909;
  // Soft-skip when the asset files aren't present yet — silent drums until
  // commissioned samples land.
  const firstUrl = Object.values(kit)[0];
  const present = await probe(firstUrl);
  if (!present) return;
  await mod.samples(kit);
}
