import { prisma } from "@/lib/db";
import BoardClient from "./BoardClient";

export default async function BoardPage({ params }: { params: { boardId: string } }) {
  const { boardId } = params;
  const board = await prisma.board.findUnique({
    where: { id: boardId },
    include: {
      lists: { orderBy: { sortOrder: "asc" }, include: { cards: { orderBy: { sortOrder: "asc" } } } },
    },
  });

  if (!board) return <div className="p-6">Board not found</div>;

  return <BoardClient board={board} />;
}
