const openAiCompatibleIds = new Set([
  'openai-compatible',
  'lm-studio',
  'nvidia-nim',
  'clarifai',
  'heroku',
]);

export const supportedProviderIds = new Set([
  'gateway',
  'vercel',
  'openai',
  'anthropic',
  'google',
  'azure',
  'bedrock',
  'google-vertex',
  'mistral',
  'groq',
  'cohere',
  'fireworks',
  'deepseek',
  'perplexity',
  'xai',
  ...openAiCompatibleIds,
]);

export { openAiCompatibleIds };
