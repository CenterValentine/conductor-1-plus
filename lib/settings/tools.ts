import type { LlmToolDefinition, WebhookToolDefinition } from '@/lib/ai/tools/dynamic';

const STORAGE_KEY = 'studio:tools:v1';

export type ToolSettings = {
  llmTools: LlmToolDefinition[];
  webhookTools: WebhookToolDefinition[];
};

export function loadToolSettings(): ToolSettings {
  if (typeof window === 'undefined') return { llmTools: [], webhookTools: [] };
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return { llmTools: [], webhookTools: [] };
  try {
    return JSON.parse(raw) as ToolSettings;
  } catch {
    return { llmTools: [], webhookTools: [] };
  }
}

export function saveToolSettings(settings: ToolSettings) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}
