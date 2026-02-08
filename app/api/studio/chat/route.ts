import { z } from 'zod';
import {
  convertToModelMessages,
  consumeStream,
  Output,
  streamText,
  generateText,
  type UIMessage,
  stepCountIs,
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateId,
} from 'ai';
import { applyStudioMiddleware } from '@/lib/ai/middleware';
import { baseToolset } from '@/lib/ai/tools/registry';
import { buildDynamicTools, buildWebhookTools } from '@/lib/ai/tools/dynamic';
import { resolveChatModel } from '@/lib/ai/providers/registry';
import { retrieve } from '@/lib/ai/rag/store';

export const maxDuration = 30;

const requestSchema = z.object({
  messages: z.array(z.any()),
  settings: z.any(),
  provider: z.object({
    providerId: z.string(),
    modelId: z.string(),
    apiKey: z.string().optional(),
    baseURL: z.string().optional(),
  }),
  providerMeta: z
    .object({
      supportsStreaming: z.boolean().nullable().optional(),
      supportsStructuredOutput: z.boolean().nullable().optional(),
    })
    .optional(),
  tools: z
    .object({
      webhookTools: z.array(z.any()).optional(),
      llmTools: z.array(z.any()).optional(),
    })
    .optional(),
  rag: z
    .object({
      enabled: z.boolean().optional(),
      topK: z.number().optional(),
      modelId: z.string().optional(),
    })
    .optional(),
});

const structuredSchema = z.object({
  answer: z.string(),
  nextSteps: z.array(z.string()),
});

export async function POST(req: Request) {
  const body = requestSchema.parse(await req.json());
  const { messages, settings, provider, tools, rag, providerMeta } = body;

  const resolved = resolveChatModel(provider);
  const model = applyStudioMiddleware(resolved as any, settings.middleware);

  const uiMessages = messages as UIMessage[];
  const modelMessages = await convertToModelMessages(uiMessages);

  let systemMessage =
    'You are AI SDK Studio, demonstrating tools, middleware, and structured outputs. Be concise.';

  const structuredAllowed =
    providerMeta?.supportsStructuredOutput !== false &&
    settings.enableStructuredOutput;

  if (structuredAllowed) {
    systemMessage +=
      ' Respond with JSON matching the schema { answer: string, nextSteps: string[] }.';
  }

  if (rag?.enabled) {
    const docs = await retrieve({
      model: rag.modelId ?? provider.modelId,
      query: uiMessages.at(-1)?.parts
        ?.map(part => (part.type === 'text' ? part.text : ''))
        .join('') ?? '',
      topK: rag.topK ?? 4,
    });

    if (docs.length) {
      systemMessage += `\n\nRelevant context:\n${docs
        .map(doc => `- ${doc.content}`)
        .join('\n')}`;
    }
  }

  const toolset = {
    ...baseToolset,
    ...(tools?.webhookTools ? buildWebhookTools(tools.webhookTools) : {}),
    ...(tools?.llmTools ? buildDynamicTools(tools.llmTools) : {}),
  };

  const streamOptions: any = {
    model,
    messages: [{ role: 'system', content: systemMessage }, ...modelMessages],
    abortSignal: req.signal,
    tools: toolset,
    toolChoice: settings.toolChoice,
    stopWhen: stepCountIs(3),
    maxRetries: settings.maxRetries,
    maxOutputTokens: settings.maxOutputTokens,
    temperature: settings.temperature,
    experimental_repairToolCall: settings.enableToolRepair
      ? async ({ toolCall }: any) => {
          if (!toolCall?.input || typeof toolCall.input !== 'object') {
            return null;
          }
          return toolCall;
        }
      : undefined,
    output: structuredAllowed
      ? Output.object({ schema: structuredSchema })
      : undefined,
  };

  const streamingAllowed =
    providerMeta?.supportsStreaming !== false && settings.enableStreaming;

  if (streamingAllowed) {
    const result = streamText(streamOptions);
    return result.toUIMessageStreamResponse({
      consumeSseStream: consumeStream,
    });
  }

  const result = await generateText(streamOptions);
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      const id = generateId();
      writer.write({ type: 'text-start', id });
      writer.write({ type: 'text-delta', id, delta: result.text });
      writer.write({ type: 'text-end', id });
    },
  });
  return createUIMessageStreamResponse({ stream, consumeSseStream: consumeStream });
}
