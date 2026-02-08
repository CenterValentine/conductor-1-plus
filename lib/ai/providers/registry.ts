import 'server-only';
import { openai } from '@ai-sdk/openai';
import { anthropic } from '@ai-sdk/anthropic';
import { google } from '@ai-sdk/google';
import { azure } from '@ai-sdk/azure';
import { mistral } from '@ai-sdk/mistral';
import { groq } from '@ai-sdk/groq';
import { cohere } from '@ai-sdk/cohere';
import { fireworks } from '@ai-sdk/fireworks';
import { deepseek } from '@ai-sdk/deepseek';
import { perplexity } from '@ai-sdk/perplexity';
import { xai } from '@ai-sdk/xai';
import { bedrock } from '@ai-sdk/amazon-bedrock';
import { vertex } from '@ai-sdk/google-vertex';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import type { LanguageModelV1, EmbeddingModelV1 } from 'ai';
import { openAiCompatibleIds, supportedProviderIds } from './supported';

export type ProviderRequestConfig = {
  providerId: string;
  modelId: string;
  apiKey?: string;
  baseURL?: string;
};

export { supportedProviderIds };

export function resolveChatModel(
  config: ProviderRequestConfig,
): LanguageModelV1 | string {
  switch (config.providerId) {
    case 'gateway':
      return config.modelId;
    case 'vercel':
      return config.modelId;
    case 'openai':
      return openai(config.modelId, { apiKey: config.apiKey });
    case 'anthropic':
      return anthropic(config.modelId, { apiKey: config.apiKey });
    case 'google':
      return google(config.modelId, { apiKey: config.apiKey });
    case 'azure':
      return azure(config.modelId, {
        apiKey: config.apiKey,
      });
    case 'bedrock':
      return bedrock(config.modelId as any);
    case 'google-vertex':
      return vertex(config.modelId as any);
    case 'mistral':
      return mistral(config.modelId, { apiKey: config.apiKey });
    case 'groq':
      return groq(config.modelId, { apiKey: config.apiKey });
    case 'cohere':
      return cohere(config.modelId, { apiKey: config.apiKey });
    case 'fireworks':
      return fireworks(config.modelId, { apiKey: config.apiKey });
    case 'deepseek':
      return deepseek(config.modelId, { apiKey: config.apiKey });
    case 'perplexity':
      return perplexity(config.modelId, { apiKey: config.apiKey });
    case 'xai':
      return xai(config.modelId, { apiKey: config.apiKey });
    default: {
      if (openAiCompatibleIds.has(config.providerId)) {
        const provider = createOpenAICompatible({
          name: config.providerId,
          baseURL: config.baseURL ?? '',
          apiKey: config.apiKey,
        });
        return provider(config.modelId);
      }
      return config.modelId;
    }
  }
}

export function resolveEmbeddingModel(
  config: ProviderRequestConfig,
): EmbeddingModelV1 | string {
  switch (config.providerId) {
    case 'openai':
      return openai.embedding(config.modelId, { apiKey: config.apiKey });
    case 'cohere':
      return cohere.embedding(config.modelId, { apiKey: config.apiKey });
    default:
      return config.modelId;
  }
}
