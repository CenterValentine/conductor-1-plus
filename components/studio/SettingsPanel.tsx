'use client';

import { useEffect, useMemo, useState } from 'react';
import { providerCatalog } from '@/lib/ai/providers/catalog';
import { supportedProviderIds } from '@/lib/ai/providers/supported';
import { useStudioSettings } from './SettingsProvider';
import { useByok } from './ByokProvider';

const keyValidators: Record<string, RegExp> = {
  openai: /^sk-/, 
  anthropic: /^sk-ant-/, 
  groq: /^gsk_/, 
  xai: /^xai-/, 
};

export default function SettingsPanel() {
  const { settings, updateSettings, updateMiddleware, updateRag, updateSpeech } =
    useStudioSettings();
  const { passphrase, setPassphrase, entries, addEntry, deleteEntry } =
    useByok();
  const [keyLabel, setKeyLabel] = useState('');
  const [keyValue, setKeyValue] = useState('');
  const [providerId, setProviderId] = useState(settings.defaultProviderId);
  const [message, setMessage] = useState('');

  const providersByCategory = useMemo(() => {
    return providerCatalog.reduce(
      (acc, provider) => {
        acc[provider.category].push(provider);
        return acc;
      },
      { 'ai-sdk': [], 'openai-compatible': [], community: [] } as Record<
        string,
        typeof providerCatalog
      >,
    );
  }, []);

  useEffect(() => {
    setProviderId(settings.defaultProviderId);
  }, [settings.defaultProviderId]);

  const handleAddKey = async () => {
    const validator = keyValidators[providerId];
    if (validator && !validator.test(keyValue)) {
      setMessage('Key format does not match expected provider pattern.');
      return;
    }
    await addEntry({ providerId, label: keyLabel || providerId, secret: keyValue });
    setKeyLabel('');
    setKeyValue('');
    setMessage('');
  };

  return (
    <div className="panel flex flex-col gap-8">
      <div>
        <div className="panel-title">Provider Registry</div>
        <div className="text-sm text-[color:var(--ink-muted)]">
          Select your default provider and model. All providers listed in AI SDK docs are available.
        </div>
        <div className="mt-4 grid gap-3">
          <select
            className="input"
            value={settings.defaultProviderId}
            onChange={event =>
              updateSettings({ defaultProviderId: event.target.value })
            }
          >
            {providerCatalog.map(provider => (
              <option key={provider.id} value={provider.id}>
                {provider.label} ({provider.category})
              </option>
            ))}
          </select>
          <input
            className="input"
            value={settings.defaultModelId}
            onChange={event => updateSettings({ defaultModelId: event.target.value })}
            placeholder="Model id (e.g. openai/gpt-4o-mini or claude-3-5-sonnet)"
          />
          <input
            className="input"
            value={settings.providerBaseURL}
            onChange={event => updateSettings({ providerBaseURL: event.target.value })}
            placeholder="Base URL (required for openai-compatible providers)"
          />
        </div>
      </div>

      <div>
        <div className="panel-title">BYOK Vault</div>
        <div className="text-sm text-[color:var(--ink-muted)]">
          Encrypted at rest. Passphrase is stored only in memory.
        </div>
        <ul className="mt-3 text-xs text-[color:var(--ink-muted)]">
          <li>Encrypt at rest (AES-256-GCM), never plaintext.</li>
          <li>HTTPS only, never in URL params.</li>
          <li>User can only access their own key.</li>
          <li>Show only last 4 chars in UI.</li>
          <li>Provide revoke/delete and rotation.</li>
          <li>Never log API keys.</li>
          <li>Validate key format before storing.</li>
        </ul>
        <div className="mt-4 grid gap-3">
          <input
            className="input"
            type="password"
            placeholder="Passphrase"
            value={passphrase}
            onChange={event => setPassphrase(event.target.value)}
          />
          <select
            className="input"
            value={providerId}
            onChange={event => setProviderId(event.target.value)}
          >
            {providerCatalog.map(provider => (
              <option key={provider.id} value={provider.id}>
                {provider.label}
              </option>
            ))}
          </select>
          <input
            className="input"
            placeholder="Key label"
            value={keyLabel}
            onChange={event => setKeyLabel(event.target.value)}
          />
          <input
            className="input"
            type="password"
            placeholder="API key"
            value={keyValue}
            onChange={event => setKeyValue(event.target.value)}
          />
          <button className="button" type="button" onClick={handleAddKey}>
            Store key
          </button>
          {message && <div className="text-xs text-red-600">{message}</div>}
        </div>
        <div className="mt-4 grid gap-2">
          {entries.map(entry => (
            <div
              key={entry.id}
              className="flex items-center justify-between rounded-lg border border-[color:var(--panel-border)] p-2 text-sm"
            >
              <div>
                <div className="font-semibold">{entry.label}</div>
                <div className="text-xs text-[color:var(--ink-muted)]">
                  {entry.providerId} · ****{entry.last4}
                </div>
              </div>
              <button
                className="button button-secondary"
                type="button"
                onClick={() => deleteEntry(entry.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="panel-title">Chat Parameters</div>
        <div className="grid gap-3">
          <label className="text-sm">
            <span className="mr-2">Streaming</span>
            <input
              type="checkbox"
              checked={settings.enableStreaming}
              onChange={event => updateSettings({ enableStreaming: event.target.checked })}
            />
          </label>
          <label className="text-sm">
            <span className="mr-2">Structured Output</span>
            <input
              type="checkbox"
              checked={settings.enableStructuredOutput}
              onChange={event => updateSettings({ enableStructuredOutput: event.target.checked })}
            />
          </label>
          <label className="text-sm">
            <span className="mr-2">Tool Repair</span>
            <input
              type="checkbox"
              checked={settings.enableToolRepair}
              onChange={event => updateSettings({ enableToolRepair: event.target.checked })}
            />
          </label>
          <label className="text-sm">
            Tool choice
            <select
              className="input mt-1"
              value={settings.toolChoice}
              onChange={event => updateSettings({ toolChoice: event.target.value as any })}
            >
              <option value="auto">auto</option>
              <option value="required">required</option>
              <option value="none">none</option>
            </select>
          </label>
        </div>
      </div>

      <div>
        <div className="panel-title">Middleware</div>
        <div className="grid gap-2 text-sm">
          {Object.entries(settings.middleware).map(([key, value]) => (
            <label key={key} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={value}
                onChange={event =>
                  updateMiddleware({ [key]: event.target.checked } as any)
                }
              />
              {key}
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className="panel-title">RAG</div>
        <div className="grid gap-2 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.rag.enabled}
              onChange={event => updateRag({ enabled: event.target.checked })}
            />
            Enable RAG
          </label>
          <label>
            Top K
            <input
              className="input mt-1"
              type="number"
              value={settings.rag.topK}
              onChange={event => updateRag({ topK: Number(event.target.value) })}
            />
          </label>
          <label>
            Chunk size
            <input
              className="input mt-1"
              type="number"
              value={settings.rag.chunkSize}
              onChange={event => updateRag({ chunkSize: Number(event.target.value) })}
            />
          </label>
        </div>
      </div>

      <div>
        <div className="panel-title">Speech</div>
        <div className="grid gap-2 text-sm">
          <label>
            Voice
            <input
              className="input mt-1"
              value={settings.speech.voice}
              onChange={event => updateSpeech({ voice: event.target.value })}
            />
          </label>
          <label>
            Language
            <input
              className="input mt-1"
              value={settings.speech.language}
              onChange={event => updateSpeech({ language: event.target.value })}
            />
          </label>
          <label>
            Transcription provider
            <input
              className="input mt-1"
              value={settings.speech.transcriptionProvider}
              onChange={event =>
                updateSpeech({ transcriptionProvider: event.target.value })
              }
            />
          </label>
        </div>
      </div>

      <div>
        <div className="panel-title">Provider Coverage</div>
        {Object.entries(providersByCategory).map(([category, providers]) => (
          <div key={category} className="mt-4">
            <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--ink-muted)]">
              {category}
            </div>
            <div className="mt-2 grid gap-2">
              {providers.map(provider => (
                <div
                  key={provider.id}
                  className="rounded-lg border border-[color:var(--panel-border)] p-2 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{provider.label}</span>
                    {!supportedProviderIds.has(provider.id) && (
                      <span className="badge">Install required package</span>
                    )}
                  </div>
                  <div className="text-xs text-[color:var(--ink-muted)]">
                    {provider.description}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
