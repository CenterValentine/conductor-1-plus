'use client';

import { useMemo, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { providerCatalog } from '@/lib/ai/providers/catalog';
import { useStudioSettings } from './SettingsProvider';
import { useByok } from './ByokProvider';
import { loadToolSettings } from '@/lib/settings/tools';
import RadialControl from './RadialControl';

export default function ChatPanel() {
  const { settings, updateSettings } = useStudioSettings();
  const { entries, decryptEntry, passphrase } = useByok();
  const [message, setMessage] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);
  const [toolSettings] = useState(loadToolSettings());

  const provider = providerCatalog.find(
    item => item.id === settings.defaultProviderId,
  );

  const selectedKey = entries.find(
    entry => entry.providerId === settings.defaultProviderId,
  );

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/studio/chat',
        prepareSendMessagesRequest: async ({ messages, body }) => {
          let apiKey: string | undefined;
          if (selectedKey) {
            try {
              apiKey = await decryptEntry(selectedKey);
            } catch {
              apiKey = undefined;
            }
          }
          return {
            body: {
              ...body,
              messages,
              settings,
              provider: {
                providerId: settings.defaultProviderId,
                modelId: settings.defaultModelId,
                baseURL: settings.providerBaseURL,
                apiKey,
              },
              providerMeta: {
                supportsStreaming: provider?.supportsStreaming ?? null,
                supportsStructuredOutput:
                  provider?.supportsStructuredOutput ?? null,
              },
              tools: toolSettings,
              rag: {
                enabled: settings.rag.enabled,
                topK: settings.rag.topK,
              },
            },
          };
        },
      }),
    [decryptEntry, selectedKey, settings, toolSettings],
  );

  const { messages, sendMessage, status, error, stop } = useChat({
    transport,
  });

  return (
    <div className="panel flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xl font-semibold">Studio Chat</div>
          <div className="text-sm text-[color:var(--ink-muted)]">
            Provider: {provider?.label ?? settings.defaultProviderId} · Model:{' '}
            {settings.defaultModelId}
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="badge">Streaming {settings.enableStreaming ? 'on' : 'off'}</span>
          <span className="badge">Structured {settings.enableStructuredOutput ? 'on' : 'off'}</span>
          <span className="badge">Tools {settings.toolChoice}</span>
        </div>
      </div>

      {!passphrase && (
        <div className="rounded-2xl border border-[color:var(--panel-border)] bg-[color:var(--bg-soft)] p-3 text-sm text-[color:var(--ink-muted)]">
          Enter your BYOK passphrase in Settings to unlock keys for provider requests.
        </div>
      )}

      <div className="flex flex-col gap-3 min-h-[320px]">
        {messages.map(message => (
          <div key={message.id} className="rounded-2xl border border-[color:var(--panel-border)] p-3">
            <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--ink-muted)]">
              {message.role}
            </div>
            <div className="mt-2 space-y-2 text-sm">
              {message.parts.map((part, index) => {
                if (part.type === 'text') {
                  return <p key={index}>{part.text}</p>;
                }
                if (part.type === 'reasoning') {
                  return (
                    <pre key={index} className="whitespace-pre-wrap text-xs text-[color:var(--ink-muted)]">
                      {part.text}
                    </pre>
                  );
                }
                if (part.type === 'tool-call') {
                  return (
                    <pre key={index} className="text-xs text-[color:var(--ink-muted)]">
                      Tool call: {part.toolName}
                    </pre>
                  );
                }
                if (part.type === 'tool-result') {
                  return (
                    <pre key={index} className="text-xs text-[color:var(--ink-muted)]">
                      Tool result: {JSON.stringify(part.output)}
                    </pre>
                  );
                }
                if (part.type === 'image') {
                  return (
                    <img
                      key={index}
                      src={part.image.url}
                      alt="attachment"
                      className="max-w-full rounded-lg"
                    />
                  );
                }
                if (part.type === 'file') {
                  return (
                    <div key={index} className="text-xs text-[color:var(--ink-muted)]">
                      File attachment: {part.filename ?? 'file'}
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="text-sm text-red-600">
          {error.message || 'An error occurred.'}
        </div>
      )}

      <div className="flex flex-wrap gap-4">
        <RadialControl
          label="Temp"
          value={settings.temperature}
          min={0}
          max={1}
          step={0.05}
          onChange={value => updateSettings({ temperature: value })}
        />
        <RadialControl
          label="Tokens"
          value={settings.maxOutputTokens}
          min={128}
          max={2048}
          step={64}
          onChange={value => updateSettings({ maxOutputTokens: value })}
        />
        <RadialControl
          label="Retries"
          value={settings.maxRetries}
          min={0}
          max={8}
          step={1}
          onChange={value => updateSettings({ maxRetries: value })}
        />
      </div>

      <form
        className="flex flex-col gap-3"
        onSubmit={event => {
          event.preventDefault();
          if (!message.trim()) return;
          sendMessage({ text: message, files: files ?? undefined });
          setMessage('');
          setFiles(null);
        }}
      >
        <textarea
          className="input min-h-[120px]"
          placeholder="Send a message or ask the model to call tools..."
          value={message}
          onChange={event => setMessage(event.target.value)}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            className="text-sm"
            type="file"
            accept="image/*"
            multiple
            onChange={event => setFiles(event.target.files)}
          />
          <div className="flex gap-2">
            {(status === 'streaming' || status === 'submitted') && (
              <button type="button" className="button button-secondary" onClick={stop}>
                Stop
              </button>
            )}
            <button className="button" type="submit">
              Send
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
