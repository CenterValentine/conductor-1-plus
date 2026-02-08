import { z } from 'zod';
import { addDocuments, clearStore, listDocuments, retrieve } from '@/lib/ai/rag/store';
import { chunkText } from '@/lib/ai/rag/chunk';
import { resolveEmbeddingModel } from '@/lib/ai/providers/registry';

const addSchema = z.object({
  action: z.literal('add'),
  text: z.string(),
  provider: z.object({
    providerId: z.string(),
    modelId: z.string(),
    apiKey: z.string().optional(),
    baseURL: z.string().optional(),
  }),
  chunkSize: z.number().default(600),
});

const querySchema = z.object({
  action: z.literal('query'),
  query: z.string(),
  provider: z.object({
    providerId: z.string(),
    modelId: z.string(),
    apiKey: z.string().optional(),
    baseURL: z.string().optional(),
  }),
  topK: z.number().default(4),
});

const listSchema = z.object({ action: z.literal('list') });
const clearSchema = z.object({ action: z.literal('clear') });

export async function POST(req: Request) {
  const payload = await req.json();

  if (payload.action === 'add') {
    const body = addSchema.parse(payload);
    const chunks = chunkText(body.text, body.chunkSize).map((content, index) => ({
      id: `${Date.now()}-${index}`,
      content,
    }));
    await addDocuments({
      model: resolveEmbeddingModel(body.provider) as any,
      chunks,
    });
    return new Response(JSON.stringify({ added: chunks.length }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (payload.action === 'query') {
    const body = querySchema.parse(payload);
    const docs = await retrieve({
      model: resolveEmbeddingModel(body.provider) as any,
      query: body.query,
      topK: body.topK,
    });
    return new Response(JSON.stringify({ docs }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (payload.action === 'list') {
    listSchema.parse(payload);
    return new Response(JSON.stringify({ docs: listDocuments() }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (payload.action === 'clear') {
    clearSchema.parse(payload);
    clearStore();
    return new Response(JSON.stringify({ ok: true }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ error: 'Invalid action' }), {
    status: 400,
    headers: { 'Content-Type': 'application/json' },
  });
}
