import {
  addToolInputExamplesMiddleware,
  defaultSettingsMiddleware,
  extractJsonMiddleware,
  extractReasoningMiddleware,
  simulateStreamingMiddleware,
  wrapLanguageModel,
} from 'ai';
import type { LanguageModelV1, Middleware } from 'ai';
import { studioDemoMiddleware } from './demo';

export type MiddlewareSettings = {
  enableExtractReasoning: boolean;
  enableExtractJson: boolean;
  enableSimulateStreaming: boolean;
  enableDefaultSettings: boolean;
  enableToolInputExamples: boolean;
  enableStudioDemo: boolean;
};

export function applyStudioMiddleware(
  model: LanguageModelV1,
  settings: MiddlewareSettings,
) {
  const middleware: Middleware[] = [];

  if (settings.enableDefaultSettings) {
    middleware.push(
      defaultSettingsMiddleware({
        maxRetries: 5,
        maxOutputTokens: 512,
        temperature: 0.3,
      }),
    );
  }

  if (settings.enableExtractReasoning) {
    middleware.push(extractReasoningMiddleware());
  }

  if (settings.enableExtractJson) {
    middleware.push(extractJsonMiddleware());
  }

  if (settings.enableSimulateStreaming) {
    middleware.push(simulateStreamingMiddleware());
  }

  if (settings.enableToolInputExamples) {
    middleware.push(addToolInputExamplesMiddleware());
  }

  if (settings.enableStudioDemo) {
    middleware.push(studioDemoMiddleware);
  }

  if (middleware.length === 0) {
    return model;
  }

  return wrapLanguageModel({ model, middleware });
}
