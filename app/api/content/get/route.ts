import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';

const schema = z.object({
  contentId: z.string(),
});

export async function POST(req: Request) {
  const body = schema.parse(await req.json());
  const record = await prisma.contentAutosave.findUnique({
    where: { contentId: body.contentId },
  });

  return new Response(JSON.stringify(record ?? null), {
    headers: { 'Content-Type': 'application/json' },
  });
}
