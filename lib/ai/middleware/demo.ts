import type {
  LanguageModelV1CallOptions,
  LanguageModelV1FinishReason,
  LanguageModelV1StreamPart,
  Middleware,
} from 'ai';

export const studioDemoMiddleware: Middleware = {
  transformParams: async ({ params }) => {
    return {
      ...params,
      maxRetries: params.maxRetries ?? 5,
      temperature: params.temperature ?? 0.3,
      maxOutputTokens: params.maxOutputTokens ?? 512,
    };
  },
  wrapGenerate: async ({ doGenerate, params }) => {
    const startedAt = Date.now();
    const result = await doGenerate(params as LanguageModelV1CallOptions);
    return {
      ...result,
      metadata: {
        ...result.metadata,
        studioTimingMs: Date.now() - startedAt,
      },
    };
  },
  wrapStream: async ({ doStream, params }) => {
    const startedAt = Date.now();
    const streamResult = await doStream(params as LanguageModelV1CallOptions);
    const transformed = streamResult.stream.pipeThrough(
      new TransformStream<LanguageModelV1StreamPart, LanguageModelV1StreamPart>({
        transform(part, controller) {
          if (part.type === 'finish') {
            controller.enqueue({
              ...part,
              finishReason: part.finishReason as LanguageModelV1FinishReason,
            });
            return;
          }
          controller.enqueue(part);
        },
        flush(controller) {
          controller.enqueue({
            type: 'metadata',
            metadata: { studioTimingMs: Date.now() - startedAt },
          });
        },
      }),
    );
    return {
      ...streamResult,
      stream: transformed,
    };
  },
};
