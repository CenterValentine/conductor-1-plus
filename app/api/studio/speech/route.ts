import { openai } from '@ai-sdk/openai';

export async function POST(req: Request) {
  const { text } = await req.json();
  if (!text) {
    return new Response(JSON.stringify({ error: 'Missing text' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { experimental_generateSpeech } = await import('ai');
  const result = await (experimental_generateSpeech as any)({
    model: openai.speech('gpt-4o-mini-tts'),
    text,
    voice: 'alloy',
  });

  return new Response(result.audio, {
    headers: { 'Content-Type': result.contentType ?? 'audio/mpeg' },
  });
}
