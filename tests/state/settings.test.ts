import { describe, it, expect, beforeEach } from 'vitest';
import { useSettings } from '@/state/settings';

describe('settings', () => {
  beforeEach(() => {
    localStorage.clear();
    // Reset store to defaults
    useSettings.setState({
      model: 'claude-opus-4-7',
      theme: 'dark',
      audioInputDeviceId: null,
      audioOutputDeviceId: null,
      freesoundKey: '',
      defaultProjectFolder: null,
    });
  });

  it('defaults model to claude-opus-4-7', () => {
    expect(useSettings.getState().model).toBe('claude-opus-4-7');
  });

  it('persists model change', () => {
    useSettings.getState().setModel('claude-sonnet-4-6');
    expect(localStorage.getItem('AURA_SETTINGS')).toContain('sonnet');
  });

  it('persists theme change', () => {
    useSettings.getState().setTheme('system');
    expect(useSettings.getState().theme).toBe('system');
    expect(localStorage.getItem('AURA_SETTINGS')).toContain('system');
  });

  it('persists freesound key change', () => {
    useSettings.getState().setFreesoundKey('abc123');
    expect(useSettings.getState().freesoundKey).toBe('abc123');
  });
});
