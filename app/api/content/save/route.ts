import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';

const schema = z.object({
  contentId: z.string(),
  tiptapJson: z.any(),
  markdown: z.string(),
});

export async function POST(req: Request) {
  const body = schema.parse(await req.json());

  await prisma.contentAutosave.upsert({
    where: { contentId: body.contentId },
    update: { tiptapJson: body.tiptapJson, markdown: body.markdown },
    create: {
      contentId: body.contentId,
      tiptapJson: body.tiptapJson,
      markdown: body.markdown,
    },
  });

  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
