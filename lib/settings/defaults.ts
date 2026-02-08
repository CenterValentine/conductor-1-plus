import type { StudioSettings } from './types';

export const defaultSettings: StudioSettings = {
  defaultProviderId: 'gateway',
  defaultModelId: 'gpt-4o-mini',
  providerBaseURL: '',
  temperature: 0.3,
  maxOutputTokens: 512,
  maxRetries: 5,
  enableStreaming: true,
  enableStructuredOutput: false,
  toolChoice: 'auto',
  enableReasoning: true,
  enableSources: true,
  enableToolRepair: true,
  middleware: {
    enableExtractReasoning: true,
    enableExtractJson: true,
    enableSimulateStreaming: true,
    enableDefaultSettings: true,
    enableToolInputExamples: true,
    enableStudioDemo: true,
  },
  rag: {
    enabled: false,
    topK: 4,
    chunkSize: 600,
  },
  speech: {
    transcriptionProvider: 'openai',
    voice: 'alloy',
    language: 'en',
  },
};
