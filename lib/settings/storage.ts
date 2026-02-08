import type { StudioSettings } from './types';
import { defaultSettings } from './defaults';

const STORAGE_KEY = 'studio:settings:v1';

export function loadSettings(): StudioSettings {
  if (typeof window === 'undefined') return defaultSettings;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultSettings;
  try {
    return { ...defaultSettings, ...(JSON.parse(raw) as StudioSettings) };
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: StudioSettings) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}
