import { PrismaClient } from "../src/generated/prisma/index.js";

const prisma = new PrismaClient();

async function main() {
  const board = await prisma.board.create({ data: { title: "Demo Board" } });
  const todo = await prisma.list.create({ data: { title: "Todo", boardId: board.id, sortOrder: 1 } });
  const doing = await prisma.list.create({ data: { title: "Doing", boardId: board.id, sortOrder: 2 } });
  const done = await prisma.list.create({ data: { title: "Done", boardId: board.id, sortOrder: 3 } });

  await prisma.card.createMany({
    data: [
      { title: "Set up project", listId: todo.id, sortOrder: 1 },
      { title: "Design schema", listId: todo.id, sortOrder: 2 },
      { title: "Build UI", listId: doing.id, sortOrder: 1 },
      { title: "Write tests", listId: done.id, sortOrder: 1 },
    ],
  });

  console.log(`Seeded board ${board.id}`);
}

main().finally(async () => prisma.$disconnect());
