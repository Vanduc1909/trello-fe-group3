import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ boardId: string }> }
) {
  const { boardId } = await context.params;
  const body = await req.json();
  const moves: Array<{ id: string; listId: string; sortOrder: number }> = body?.items ?? [];
  if (!boardId || !Array.isArray(moves)) return new Response("invalid payload", { status: 400 });

  await prisma.$transaction(
    moves.map((m) =>
      prisma.card.update({ where: { id: m.id }, data: { listId: m.listId, sortOrder: m.sortOrder } })
    )
  );

  return new Response(null, { status: 204 });
}
