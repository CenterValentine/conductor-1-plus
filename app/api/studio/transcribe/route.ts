import { openai } from '@ai-sdk/openai';

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get('audio') as File | null;
  if (!file) {
    return new Response(JSON.stringify({ error: 'Missing audio' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const arrayBuffer = await file.arrayBuffer();
  const audio = new Uint8Array(arrayBuffer);
  const { experimental_transcribe } = await import('ai');

  const result = await (experimental_transcribe as any)({
    model: openai.transcription('whisper-1'),
    audio,
  });

  return new Response(JSON.stringify({ text: result.text }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
