import { dynamicTool, tool } from 'ai';
import { z } from 'zod';

export type WebhookToolDefinition = {
  id: string;
  name: string;
  description: string;
  url: string;
  method?: 'POST' | 'GET';
  headers?: Record<string, string>;
  schema: {
    shape: Record<string, { type: 'string' | 'number' | 'boolean' }>;
    required?: string[];
  };
};

export type LlmToolDefinition = {
  id: string;
  name: string;
  description: string;
  schema: {
    shape: Record<string, { type: 'string' | 'number' | 'boolean' }>;
    required?: string[];
  };
};

function buildSchema(def: {
  shape: Record<string, { type: 'string' | 'number' | 'boolean' }>;
  required?: string[];
}) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const [key, value] of Object.entries(def.shape)) {
    const isRequired = def.required?.includes(key);
    switch (value.type) {
      case 'number':
        shape[key] = isRequired ? z.number() : z.number().optional();
        break;
      case 'boolean':
        shape[key] = isRequired ? z.boolean() : z.boolean().optional();
        break;
      default:
        shape[key] = isRequired ? z.string() : z.string().optional();
    }
  }
  return z.object(shape);
}

export function buildWebhookTools(defs: WebhookToolDefinition[]) {
  return Object.fromEntries(
    defs.map(def => [
      def.name,
      tool({
        description: def.description,
        inputSchema: buildSchema(def.schema),
        execute: async input => {
          const response = await fetch(def.url, {
            method: def.method ?? 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(def.headers ?? {}),
            },
            body: def.method === 'GET' ? undefined : JSON.stringify(input),
          });
          if (!response.ok) {
            throw new Error(`Webhook failed: ${response.status}`);
          }
          const contentType = response.headers.get('content-type') ?? '';
          if (contentType.includes('application/json')) {
            return response.json();
          }
          return response.text();
        },
      }),
    ]),
  );
}

export function buildDynamicTools(defs: LlmToolDefinition[]) {
  return Object.fromEntries(
    defs.map(def => [
      def.name,
      dynamicTool({
        description: def.description,
        inputSchema: buildSchema(def.schema),
        execute: async input => ({ result: input }),
      }),
    ]),
  );
}
