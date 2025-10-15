import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { computeBetween } from "@/lib/sort";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const listId = String(body.listId ?? "");
  const title = String(body.title ?? "Untitled Card");
  if (!listId) return new Response("listId required", { status: 400 });

  const last = await prisma.card.findFirst({
    where: { listId },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });

  const sortOrder = computeBetween(last?.sortOrder, undefined);

  const card = await prisma.card.create({ data: { listId, title, sortOrder } });
  return Response.json(card, { status: 201 });
}
