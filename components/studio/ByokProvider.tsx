'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {
  addVaultEntry,
  decryptSecret,
  deleteVaultEntry,
  loadVault,
  type EncryptedVaultEntry,
} from '@/lib/byok/vault';

export type ByokContextValue = {
  passphrase: string;
  setPassphrase: (value: string) => void;
  entries: EncryptedVaultEntry[];
  refresh: () => void;
  addEntry: (params: {
    providerId: string;
    label: string;
    secret: string;
  }) => Promise<void>;
  deleteEntry: (id: string) => void;
  decryptEntry: (entry: EncryptedVaultEntry) => Promise<string>;
};

const ByokContext = createContext<ByokContextValue | null>(null);

export function ByokProvider({ children }: { children: React.ReactNode }) {
  const [passphrase, setPassphrase] = useState('');
  const [entries, setEntries] = useState<EncryptedVaultEntry[]>(() =>
    loadVault(),
  );

  const refresh = useCallback(() => {
    setEntries(loadVault());
  }, []);

  const addEntry = useCallback(
    async (params: { providerId: string; label: string; secret: string }) => {
      if (!passphrase) throw new Error('Passphrase required');
      await addVaultEntry({ passphrase, ...params });
      refresh();
    },
    [passphrase, refresh],
  );

  const deleteEntry = useCallback(
    (id: string) => {
      deleteVaultEntry(id);
      refresh();
    },
    [refresh],
  );

  const decryptEntry = useCallback(
    async (entry: EncryptedVaultEntry) => {
      if (!passphrase) throw new Error('Passphrase required');
      return decryptSecret(passphrase, entry);
    },
    [passphrase],
  );

  const value = useMemo(
    () => ({
      passphrase,
      setPassphrase,
      entries,
      refresh,
      addEntry,
      deleteEntry,
      decryptEntry,
    }),
    [passphrase, entries, refresh, addEntry, deleteEntry, decryptEntry],
  );

  return <ByokContext.Provider value={value}>{children}</ByokContext.Provider>;
}

export function useByok() {
  const ctx = useContext(ByokContext);
  if (!ctx) throw new Error('useByok must be used within ByokProvider');
  return ctx;
}
