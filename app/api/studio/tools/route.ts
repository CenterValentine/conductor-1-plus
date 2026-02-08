import { z } from 'zod';
import { generateText, Output } from 'ai';
import { applyStudioMiddleware } from '@/lib/ai/middleware';
import { resolveChatModel } from '@/lib/ai/providers/registry';

const requestSchema = z.object({
  prompt: z.string(),
  provider: z.object({
    providerId: z.string(),
    modelId: z.string(),
    apiKey: z.string().optional(),
    baseURL: z.string().optional(),
  }),
  settings: z.any(),
});

const toolSchema = z.object({
  name: z.string(),
  description: z.string(),
  schema: z.object({
    shape: z.record(
      z.object({ type: z.enum(['string', 'number', 'boolean']) }),
    ),
    required: z.array(z.string()).optional(),
  }),
});

export async function POST(req: Request) {
  const body = requestSchema.parse(await req.json());
  const model = applyStudioMiddleware(
    resolveChatModel(body.provider) as any,
    body.settings.middleware,
  );

  const result = await generateText({
    model,
    prompt: `Design a JSON tool definition. ${body.prompt}`,
    output: Output.object({ schema: toolSchema }),
  });

  return new Response(JSON.stringify(result.output), {
    headers: { 'Content-Type': 'application/json' },
  });
}
