'use client';

import { SettingsProvider } from './SettingsProvider';
import { ByokProvider } from './ByokProvider';

export default function StudioProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ByokProvider>
      <SettingsProvider>{children}</SettingsProvider>
    </ByokProvider>
  );
}
