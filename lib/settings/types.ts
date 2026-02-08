export type ToolChoiceOption = 'auto' | 'required' | 'none';

export type StudioSettings = {
  defaultProviderId: string;
  defaultModelId: string;
  providerBaseURL: string;
  temperature: number;
  maxOutputTokens: number;
  maxRetries: number;
  enableStreaming: boolean;
  enableStructuredOutput: boolean;
  toolChoice: ToolChoiceOption;
  enableReasoning: boolean;
  enableSources: boolean;
  enableToolRepair: boolean;
  middleware: {
    enableExtractReasoning: boolean;
    enableExtractJson: boolean;
    enableSimulateStreaming: boolean;
    enableDefaultSettings: boolean;
    enableToolInputExamples: boolean;
    enableStudioDemo: boolean;
  };
  rag: {
    enabled: boolean;
    topK: number;
    chunkSize: number;
  };
  speech: {
    transcriptionProvider: string;
    voice: string;
    language: string;
  };
};
