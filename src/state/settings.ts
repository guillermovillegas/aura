import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Settings = {
  model:
    | 'claude-opus-4-8'
    | 'claude-opus-4-7'
    | 'claude-sonnet-4-6'
    | 'claude-haiku-4-5-20251001';
  theme: 'dark' | 'system';
  audioInputDeviceId: string | null;
  audioOutputDeviceId: string | null;
  freesoundKey: string;
  defaultProjectFolder: string | null;
  telemetryEnabled: boolean;
  telemetryDsn: string;
};

type SettingsActions = {
  setModel: (m: Settings['model']) => void;
  setTheme: (t: Settings['theme']) => void;
  setFreesoundKey: (k: string) => void;
  setTelemetryEnabled: (v: boolean) => void;
  setTelemetryDsn: (v: string) => void;
};

export const useSettings = create<Settings & SettingsActions>()(
  persist(
    (set) => ({
      model: 'claude-opus-4-8',
      theme: 'dark',
      audioInputDeviceId: null,
      audioOutputDeviceId: null,
      freesoundKey: '',
      defaultProjectFolder: null,
      telemetryEnabled: false,
      telemetryDsn: '',
      setModel: (model) => set({ model }),
      setTheme: (theme) => set({ theme }),
      setFreesoundKey: (freesoundKey) => set({ freesoundKey }),
      setTelemetryEnabled: (telemetryEnabled) => set({ telemetryEnabled }),
      setTelemetryDsn: (telemetryDsn) => set({ telemetryDsn }),
    }),
    { name: 'AURA_SETTINGS' },
  ),
);
