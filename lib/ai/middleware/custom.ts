import type {
  LanguageModelV1,
  LanguageModelV1CallOptions,
  LanguageModelV1FinishReason,
  LanguageModelV1StreamPart,
} from 'ai';

export function withCustomMiddleware(model: LanguageModelV1): LanguageModelV1 {
  return {
    ...model,
    async doGenerate(options: LanguageModelV1CallOptions) {
      const startedAt = Date.now();
      const nextOptions = {
        ...options,
        temperature: Math.min(1, Math.max(0, options.temperature ?? 0.3)),
        maxOutputTokens: Math.min(4096, options.maxOutputTokens ?? 512),
      };
      const result = await model.doGenerate(nextOptions);
      return {
        ...result,
        metadata: {
          ...result.metadata,
          studioTimingMs: Date.now() - startedAt,
        },
      };
    },
    async doStream(options: LanguageModelV1CallOptions) {
      const startedAt = Date.now();
      const nextOptions = {
        ...options,
        temperature: Math.min(1, Math.max(0, options.temperature ?? 0.3)),
        maxOutputTokens: Math.min(4096, options.maxOutputTokens ?? 512),
      };
      const stream = await model.doStream(nextOptions);
      const transformed = stream.pipeThrough(
        new TransformStream<LanguageModelV1StreamPart, LanguageModelV1StreamPart>({
          transform(part, controller) {
            if (part.type === 'finish') {
              const enriched: LanguageModelV1StreamPart = {
                ...part,
                finishReason: part.finishReason as LanguageModelV1FinishReason,
              };
              controller.enqueue(enriched);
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
        ...stream,
        stream: transformed,
      };
    },
  };
}
