'use client';

import { useEffect, useState } from 'react';
import type { LlmToolDefinition, WebhookToolDefinition } from '@/lib/ai/tools/dynamic';
import { loadToolSettings, saveToolSettings } from '@/lib/settings/tools';
import { useStudioSettings } from './SettingsProvider';
import { useByok } from './ByokProvider';

export default function ToolsPanel() {
  const [llmPrompt, setLlmPrompt] = useState('');
  const [webhookName, setWebhookName] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [schemaJson, setSchemaJson] = useState(
    '{"shape": {"query": {"type": "string"}}, "required": ["query"]}',
  );
  const [settings, setSettings] = useState(loadToolSettings());
  const { settings: studioSettings } = useStudioSettings();
  const { entries, decryptEntry } = useByok();

  useEffect(() => {
    saveToolSettings(settings);
  }, [settings]);

  const addWebhook = () => {
    const schema = JSON.parse(schemaJson);
    const tool: WebhookToolDefinition = {
      id: crypto.randomUUID(),
      name: webhookName || 'webhookTool',
      description: `Webhook tool for ${webhookUrl}`,
      url: webhookUrl,
      method: 'POST',
      schema,
    };
    setSettings(prev => ({
      ...prev,
      webhookTools: [...prev.webhookTools, tool],
    }));
  };

  const generateTool = async () => {
    const entry = entries.find(
      item => item.providerId === studioSettings.defaultProviderId,
    );
    let apiKey: string | undefined;
    if (entry) {
      try {
        apiKey = await decryptEntry(entry);
      } catch {
        apiKey = undefined;
      }
    }

    const response = await fetch('/api/studio/tools', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: llmPrompt,
        provider: {
          providerId: studioSettings.defaultProviderId,
          modelId: studioSettings.defaultModelId,
          baseURL: studioSettings.providerBaseURL,
          apiKey,
        },
        settings: studioSettings,
      }),
    });

    if (!response.ok) return;
    const tool = (await response.json()) as LlmToolDefinition;
    setSettings(prev => ({
      ...prev,
      llmTools: [...prev.llmTools, { id: crypto.randomUUID(), ...tool }],
    }));
  };

  return (
    <div className="panel flex flex-col gap-6">
      <div>
        <div className="panel-title">Tool Registry</div>
        <div className="text-sm text-[color:var(--ink-muted)]">
          Demonstrates toolChoice, lifecycle hooks, errors, and tool repair.
        </div>
      </div>

      <div className="grid gap-4">
        <div>
          <div className="text-sm font-semibold">LLM-generated tool</div>
          <textarea
            className="input mt-2 min-h-[80px]"
            value={llmPrompt}
            onChange={event => setLlmPrompt(event.target.value)}
            placeholder="Describe the tool you want the model to design..."
          />
          <button className="button mt-2" type="button" onClick={generateTool}>
            Generate tool definition
          </button>
        </div>

        <div>
          <div className="text-sm font-semibold">Webhook tool</div>
          <input
            className="input mt-2"
            placeholder="Tool name"
            value={webhookName}
            onChange={event => setWebhookName(event.target.value)}
          />
          <input
            className="input mt-2"
            placeholder="Webhook URL"
            value={webhookUrl}
            onChange={event => setWebhookUrl(event.target.value)}
          />
          <textarea
            className="input mt-2 min-h-[80px]"
            value={schemaJson}
            onChange={event => setSchemaJson(event.target.value)}
          />
          <button className="button mt-2" type="button" onClick={addWebhook}>
            Add webhook tool
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        <div>
          <div className="text-sm font-semibold">LLM tools</div>
          {settings.llmTools.length === 0 ? (
            <div className="text-sm text-[color:var(--ink-muted)]">No tools yet.</div>
          ) : (
            <ul className="text-sm">
              {settings.llmTools.map(tool => (
                <li key={tool.id} className="mt-2 rounded-lg border border-[color:var(--panel-border)] p-2">
                  <div className="font-semibold">{tool.name}</div>
                  <div className="text-xs text-[color:var(--ink-muted)]">{tool.description}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <div className="text-sm font-semibold">Webhook tools</div>
          {settings.webhookTools.length === 0 ? (
            <div className="text-sm text-[color:var(--ink-muted)]">No tools yet.</div>
          ) : (
            <ul className="text-sm">
              {settings.webhookTools.map(tool => (
                <li key={tool.id} className="mt-2 rounded-lg border border-[color:var(--panel-border)] p-2">
                  <div className="font-semibold">{tool.name}</div>
                  <div className="text-xs text-[color:var(--ink-muted)]">{tool.url}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
