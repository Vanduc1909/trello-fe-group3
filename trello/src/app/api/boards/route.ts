import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const boards = await prisma.board.findMany({ orderBy: { createdAt: "asc" } });
  return Response.json(boards);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const title: string = body?.title?.toString() ?? "Untitled";
  const board = await prisma.board.create({ data: { title } });
  return Response.json(board, { status: 201 });
}
