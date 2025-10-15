import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { computeBetween } from "@/lib/sort";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const boardId = String(body.boardId ?? "");
  const title = String(body.title ?? "Untitled List");
  if (!boardId) return new Response("boardId required", { status: 400 });

  const last = await prisma.list.findFirst({
    where: { boardId },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });

  const sortOrder = computeBetween(last?.sortOrder, undefined);

  const list = await prisma.list.create({ data: { boardId, title, sortOrder } });
  return Response.json(list, { status: 201 });
}
