import { invoke } from '@tauri-apps/api/core';

export type ParamSpec = {
  name: string;
  min: number;
  max: number;
  default: number;
};

export type ParamTable = Record<string, ParamSpec[]>;

type ProbePayload = {
  devices: ParamTable;
  source_path: string;
};

/**
 * Hard-coded fallback labels confirmed from Remotify + Live 12 manual
 * cross-check. Used until the user runs the param probe in Live, after
 * which probe data supersedes these. Intentionally a small surface — the
 * probe fills in the rest of the bands / params.
 */
export const FALLBACK: ParamTable = {
  'EQ Eight': [
    { name: '1 Filter On A', min: 0, max: 1, default: 0 },
    { name: '1 Frequency A', min: 30, max: 22000, default: 100 },
    { name: '1 Gain A', min: -15, max: 15, default: 0 },
  ],
  Saturator: [
    { name: 'Drive', min: -36, max: 36, default: 0 },
    { name: 'Dry/Wet', min: 0, max: 1, default: 1 },
    { name: 'Color', min: 0, max: 1, default: 0 },
  ],
  'Compressor 2': [
    { name: 'Threshold', min: -70, max: 0, default: -20 },
    { name: 'Ratio', min: 1, max: 100, default: 4 },
    { name: 'Attack', min: 0.01, max: 300, default: 1 },
    { name: 'Release', min: 1, max: 3000, default: 50 },
  ],
};

let cache: ParamTable | null = null;

/** Reset the module-level cache. Test-only. */
export function _resetParamCache(): void {
  cache = null;
}

/**
 * Load the param table. Returns probe data when available, otherwise the
 * static FALLBACK. The cache is shared across callers — call
 * `_resetParamCache()` from tests to re-exercise the load path.
 */
export async function loadParamTable(): Promise<ParamTable> {
  if (cache) return cache;
  try {
    const probe = await invoke<ProbePayload>('read_param_probe');
    cache = probe.devices;
    return cache;
  } catch {
    cache = FALLBACK;
    return cache;
  }
}

/**
 * Look up a parameter by exact name on a given device. Returns null if
 * the device or param isn't present in the supplied table.
 */
export function findParam(devices: ParamTable, deviceName: string, hint: string): ParamSpec | null {
  const list = devices[deviceName];
  if (!list) return null;
  return list.find((p) => p.name === hint) ?? null;
}
