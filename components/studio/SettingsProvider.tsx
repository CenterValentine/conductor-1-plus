'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { StudioSettings } from '@/lib/settings/types';
import { defaultSettings } from '@/lib/settings/defaults';
import { loadSettings, saveSettings } from '@/lib/settings/storage';

type SettingsContextValue = {
  settings: StudioSettings;
  updateSettings: (next: Partial<StudioSettings>) => void;
  updateMiddleware: (next: Partial<StudioSettings['middleware']>) => void;
  updateRag: (next: Partial<StudioSettings['rag']>) => void;
  updateSpeech: (next: Partial<StudioSettings['speech']>) => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<StudioSettings>(defaultSettings);

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  const persist = useCallback((next: StudioSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const updateSettings = useCallback(
    (next: Partial<StudioSettings>) => {
      persist({ ...settings, ...next });
    },
    [persist, settings],
  );

  const updateMiddleware = useCallback(
    (next: Partial<StudioSettings['middleware']>) => {
      persist({
        ...settings,
        middleware: { ...settings.middleware, ...next },
      });
    },
    [persist, settings],
  );

  const updateRag = useCallback(
    (next: Partial<StudioSettings['rag']>) => {
      persist({
        ...settings,
        rag: { ...settings.rag, ...next },
      });
    },
    [persist, settings],
  );

  const updateSpeech = useCallback(
    (next: Partial<StudioSettings['speech']>) => {
      persist({
        ...settings,
        speech: { ...settings.speech, ...next },
      });
    },
    [persist, settings],
  );

  const value = useMemo(
    () => ({ settings, updateSettings, updateMiddleware, updateRag, updateSpeech }),
    [settings, updateSettings, updateMiddleware, updateRag, updateSpeech],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useStudioSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useStudioSettings must be used within SettingsProvider');
  }
  return ctx;
}
