export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get('file') as File | null;
  if (!file) {
    return new Response(JSON.stringify({ error: 'Missing file' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const text = await file.text();
  return new Response(JSON.stringify({ text }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
