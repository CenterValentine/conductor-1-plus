'use client';

import { useStudioSettings } from './SettingsProvider';
import { providerCatalog } from '@/lib/ai/providers/catalog';

export default function ChatStatusPanel() {
  const { settings } = useStudioSettings();
  const provider = providerCatalog.find(
    item => item.id === settings.defaultProviderId,
  );

  return (
    <div className="panel flex flex-col gap-4">
      <div>
        <div className="panel-title">Live Settings</div>
        <div className="text-sm text-[color:var(--ink-muted)]">
          These settings apply to the next run.
        </div>
      </div>
      <div className="grid gap-3 text-sm">
        <div className="flex items-center justify-between">
          <span>Provider</span>
          <span className="font-semibold">{provider?.label}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Model</span>
          <span className="font-mono">{settings.defaultModelId}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Temperature</span>
          <span>{settings.temperature}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Max tokens</span>
          <span>{settings.maxOutputTokens}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Max retries</span>
          <span>{settings.maxRetries}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Tool choice</span>
          <span>{settings.toolChoice}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Structured output</span>
          <span>{settings.enableStructuredOutput ? 'On' : 'Off'}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Streaming</span>
          <span>{settings.enableStreaming ? 'On' : 'Off'}</span>
        </div>
      </div>
      <div className="rounded-2xl border border-[color:var(--panel-border)] bg-[color:var(--bg-soft)] p-3 text-xs text-[color:var(--ink-muted)]">
        Tool repair is {settings.enableToolRepair ? 'enabled' : 'disabled'}.
      </div>
    </div>
  );
}
