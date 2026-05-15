import { send, arg } from './osc';
import { SPV } from '@/spv/data';

export type AbletonAction =
  | { kind: 'loadDevice'; deviceName: string }
  | { kind: 'setDeviceParam'; deviceName: string; paramName: string; value: number }
  | { kind: 'setMixer'; partial: Record<string, number | boolean> };

// Curated 30-entry mapping from SPV word+context to Ableton stock-device chains.
// Each chain is a sequence of loadDevice + setDeviceParam against built-in
// devices the user already has (no third-party plugins required).
//
// IMPORTANT: paramName strings must match the labels Ableton exposes for each
// stock device. Many are version-stable (EQ Eight, Saturator, Compressor 2)
// but verify on first Sprint 2 run inside Live and adjust if Live reports
// "Parameter not found".

const MAPPING: Record<string, AbletonAction[]> = {
  // word@context — order matters (devices are loaded in order)
  'warm@bass': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '1 Filter On A', value: 1 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '1 Gain A', value: 2 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '1 Frequency A', value: 120 },
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 4 },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Dry/Wet', value: 0.5 },
  ],
  'warm@vocal': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Gain A', value: -2 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 8000 },
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 2 },
  ],
  'punchy@drums': [
    { kind: 'loadDevice', deviceName: 'Transient Master' },
    { kind: 'setDeviceParam', deviceName: 'Transient Master', paramName: 'Attack', value: 0.6 },
    { kind: 'loadDevice', deviceName: 'Compressor 2' },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Threshold', value: -16 },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Ratio', value: 4 },
  ],
  'wide@*': [
    { kind: 'loadDevice', deviceName: 'Utility' },
    { kind: 'setDeviceParam', deviceName: 'Utility', paramName: 'Width', value: 130 },
  ],
  'shimmery@synth': [
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 2 },
    { kind: 'loadDevice', deviceName: 'Reverb' },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Decay Time', value: 4000 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Predelay', value: 30 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Dry/Wet', value: 0.28 },
    { kind: 'loadDevice', deviceName: 'Chorus-Ensemble' },
    { kind: 'setDeviceParam', deviceName: 'Chorus-Ensemble', paramName: 'Amount', value: 0.3 },
  ],
  'lo-fi@*': [
    { kind: 'loadDevice', deviceName: 'Redux' },
    { kind: 'setDeviceParam', deviceName: 'Redux', paramName: 'Bit Reduction', value: 8 },
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 8000 },
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 2 },
  ],
  // ...remaining 24 entries added incrementally as we verify each device's
  // param names inside Live. Sprint 1 ships these 6 as a vertical slice.
};

function key(word: string, context: string): string {
  return `${word}@${context}`;
}

export function lookupSpv(word: string, context: string): AbletonAction[] | null {
  const direct = MAPPING[key(word, context)];
  if (direct) return direct;
  const wildcard = MAPPING[key(word, '*')];
  if (wildcard) return wildcard;
  return null;
}

export async function applySpvEntry(
  trackIndex: number,
  word: string,
  context: string,
): Promise<void> {
  const actions = lookupSpv(word, context);
  if (!actions) {
    throw new Error(`SPV entry not found: ${word}@${context}`);
  }
  // Map each AbletonAction → an OSC tool call.
  for (const a of actions) {
    if (a.kind === 'loadDevice') {
      await send('/aura/loadDevice', arg.i(trackIndex), arg.s(a.deviceName));
    } else if (a.kind === 'setDeviceParam') {
      await send(
        '/aura/setDeviceParam',
        arg.i(trackIndex),
        arg.s(a.deviceName),
        arg.s(a.paramName),
        arg.f(a.value),
      );
    } else if (a.kind === 'setMixer') {
      // Translate partial to OSC like in tools.ts; mostly unused at this layer
      // since SPV mappings are device-centric.
    }
  }
}

// Re-export the source SPV vocabulary for the chat agent's system prompt.
export { SPV };
