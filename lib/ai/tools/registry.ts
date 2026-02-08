import { tool } from 'ai';
import { z } from 'zod';

export const weatherTool = tool({
  description: 'Get the weather in a given city.',
  inputSchema: z.object({ city: z.string() }),
  onInputStart: () => {
    console.log('Weather tool input started');
  },
  onInputDelta: delta => {
    console.log('Weather tool input delta', delta);
  },
  onInputAvailable: input => {
    console.log('Weather tool input available', input);
  },
  execute: async ({ city }) => {
    const options = ['sunny', 'cloudy', 'rainy', 'snowy', 'windy'];
    return `${city}: ${options[Math.floor(Math.random() * options.length)]}`;
  },
});

export const mathTool = tool({
  description: 'Evaluate a math expression safely.',
  inputSchema: z.object({ expression: z.string() }),
  onInputStart: () => {
    console.log('Math tool input started');
  },
  execute: async ({ expression }) => {
    if (!/^[-+*/().0-9\s]+$/.test(expression)) {
      throw new Error('Invalid expression.');
    }
    // eslint-disable-next-line no-new-func
    const result = Function(`"use strict";return (${expression})`)();
    return Number.isFinite(result) ? result : 'NaN';
  },
});

export const httpFetchTool = tool({
  description: 'Fetch JSON from a public URL.',
  inputSchema: z.object({ url: z.string().url() }),
  execute: async ({ url }) => {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`Fetch failed: ${response.status}`);
    }
    return response.json();
  },
});

export const fileSummaryTool = tool({
  description: 'Summarize a text snippet or extracted document content.',
  inputSchema: z.object({ text: z.string().min(1) }),
  execute: async ({ text }) => {
    return text.slice(0, 400);
  },
});

export const baseToolset = {
  getWeather: weatherTool,
  evaluateMath: mathTool,
  fetchJson: httpFetchTool,
  summarizeText: fileSummaryTool,
};
