'use client';

import { useState } from 'react';
import { useStudioSettings } from './SettingsProvider';
import { useByok } from './ByokProvider';

export default function RagPanel() {
  const { settings, updateRag } = useStudioSettings();
  const { entries, decryptEntry } = useByok();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [docs, setDocs] = useState<{ id: string; preview: string }[]>([]);
  const [results, setResults] = useState<{ id: string; content: string }[]>([]);

  const providerEntry = entries.find(
    entry => entry.providerId === settings.defaultProviderId,
  );

  const sendAdd = async () => {
    let apiKey: string | undefined;
    if (providerEntry) {
      try {
        apiKey = await decryptEntry(providerEntry);
      } catch {
        apiKey = undefined;
      }
    }
    await fetch('/api/studio/rag', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add',
        text,
        provider: {
          providerId: settings.defaultProviderId,
          modelId: settings.defaultModelId,
          baseURL: settings.providerBaseURL,
          apiKey,
        },
        chunkSize: settings.rag.chunkSize,
      }),
    });
    setText('');
    await refreshList();
  };

  const refreshList = async () => {
    const response = await fetch('/api/studio/rag', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'list' }),
    });
    const data = await response.json();
    setDocs(data.docs ?? []);
  };

  const runQuery = async () => {
    let apiKey: string | undefined;
    if (providerEntry) {
      try {
        apiKey = await decryptEntry(providerEntry);
      } catch {
        apiKey = undefined;
      }
    }
    const response = await fetch('/api/studio/rag', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'query',
        query,
        provider: {
          providerId: settings.defaultProviderId,
          modelId: settings.defaultModelId,
          baseURL: settings.providerBaseURL,
          apiKey,
        },
        topK: settings.rag.topK,
      }),
    });
    const data = await response.json();
    setResults(data.docs ?? []);
  };

  return (
    <div className="panel flex flex-col gap-6">
      <div>
        <div className="panel-title">RAG Workspace</div>
        <div className="text-sm text-[color:var(--ink-muted)]">
          In-memory retrieval for Epoch 1. Upload snippets or add text.
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm font-semibold">Enable RAG</label>
        <input
          type="checkbox"
          checked={settings.rag.enabled}
          onChange={event => updateRag({ enabled: event.target.checked })}
        />
      </div>

      <textarea
        className="input min-h-[120px]"
        placeholder="Paste documentation or notes to embed..."
        value={text}
        onChange={event => setText(event.target.value)}
      />
      <button className="button" type="button" onClick={sendAdd}>
        Add to index
      </button>

      <div>
        <div className="text-sm font-semibold">Index</div>
        <button
          className="button button-secondary mt-2"
          type="button"
          onClick={refreshList}
        >
          Refresh list
        </button>
        <ul className="text-xs mt-2">
          {docs.map(doc => (
            <li key={doc.id} className="mt-2 rounded-lg border border-[color:var(--panel-border)] p-2">
              {doc.preview}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <div className="text-sm font-semibold">Query</div>
        <input
          className="input mt-2"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Ask a question to retrieve context..."
        />
        <button className="button mt-2" type="button" onClick={runQuery}>
          Retrieve
        </button>
        <ul className="text-xs mt-2">
          {results.map(item => (
            <li key={item.id} className="mt-2 rounded-lg border border-[color:var(--panel-border)] p-2">
              {item.content}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
