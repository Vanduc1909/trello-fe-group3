import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ boardId: string }> }
) {
  const { boardId } = await context.params;
  const body = await req.json();
  const items: Array<{ id: string; sortOrder: number }> = body?.items ?? [];
  if (!boardId || !Array.isArray(items)) return new Response("invalid payload", { status: 400 });

  await prisma.$transaction(
    items.map((item) =>
      prisma.list.update({ where: { id: item.id }, data: { sortOrder: item.sortOrder } })
    )
  );

  return new Response(null, { status: 204 });
}
