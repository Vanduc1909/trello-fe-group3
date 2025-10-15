"use client";

import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { useState, useTransition } from "react";
import { computeBetween } from "@/lib/sort";

type Card = { id: string; title: string; sortOrder: number; listId: string };
type List = { id: string; title: string; sortOrder: number; cards: Card[] };

export default function BoardClient({
  board,
}: {
  board: { id: string; title: string; lists: List[] };
}) {
  const [lists, setLists] = useState<List[]>(board.lists);
  const [, startTransition] = useTransition();

  async function handleDragEnd(result: DropResult) {
    const { destination, source, type } = result;
    if (!destination) return;

    if (type === "COLUMN") {
      const newLists = Array.from(lists);
      const [moved] = newLists.splice(source.index, 1);
      newLists.splice(destination.index, 0, moved);

      const prev = newLists[destination.index - 1]?.sortOrder;
      const next = newLists[destination.index + 1]?.sortOrder;
      const newOrder = computeBetween(prev, next);
      newLists[destination.index] = { ...moved, sortOrder: newOrder };
      setLists(newLists);

      startTransition(async () => {
        await fetch(`/api/boards/${board.id}/reorder-lists`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: newLists.map((l) => ({ id: l.id, sortOrder: l.sortOrder })),
          }),
        });
      });
      return;
    }

    // cards
    const sourceListIndex = lists.findIndex((l) => l.id === source.droppableId);
    const destListIndex = lists.findIndex((l) => l.id === destination.droppableId);
    if (sourceListIndex === -1 || destListIndex === -1) return;

    const newLists = Array.from(lists);
    const sourceCards = Array.from(newLists[sourceListIndex].cards);
    const [movedCard] = sourceCards.splice(source.index, 1);

    if (sourceListIndex === destListIndex) {
      sourceCards.splice(destination.index, 0, movedCard);
      const prev = sourceCards[destination.index - 1]?.sortOrder;
      const next = sourceCards[destination.index + 1]?.sortOrder;
      const newOrder = computeBetween(prev, next);
      sourceCards[destination.index] = { ...movedCard, sortOrder: newOrder };
      newLists[sourceListIndex] = { ...newLists[sourceListIndex], cards: sourceCards };
    } else {
      const destCards = Array.from(newLists[destListIndex].cards);
      destCards.splice(destination.index, 0, { ...movedCard, listId: newLists[destListIndex].id });
      const prev = destCards[destination.index - 1]?.sortOrder;
      const next = destCards[destination.index + 1]?.sortOrder;
      const newOrder = computeBetween(prev, next);
      destCards[destination.index] = { ...destCards[destination.index], sortOrder: newOrder };
      newLists[sourceListIndex] = { ...newLists[sourceListIndex], cards: sourceCards };
      newLists[destListIndex] = { ...newLists[destListIndex], cards: destCards };
    }

    setLists(newLists);

    startTransition(async () => {
      const items = newLists.flatMap((l) => l.cards.map((c) => ({ id: c.id, listId: l.id, sortOrder: c.sortOrder })));
      await fetch(`/api/boards/${board.id}/reorder-cards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
    });
  }

  async function createList(formData: FormData) {
    const title = String(formData.get("title") || "New List");
    const res = await fetch("/api/lists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ boardId: board.id, title }),
    });
    const list = (await res.json()) as List;
    setLists((prev) => [...prev, { ...list, cards: [] }]);
  }

  async function createCard(listId: string, formData: FormData) {
    const title = String(formData.get("title") || "New Card");
    const res = await fetch(`/api/cards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listId, title }),
    });
    const card = (await res.json()) as Card;
    setLists((prev) => prev.map((l) => (l.id === listId ? { ...l, cards: [...l.cards, card] } : l)));
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{board.title}</h1>
        <form action={createList} className="flex gap-2">
          <input name="title" placeholder="Add list" className="border rounded px-2 py-1" />
          <button className="bg-black text-white px-3 py-1 rounded" type="submit">
            Add List
          </button>
        </form>
      </div>
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="board" direction="horizontal" type="COLUMN">
          {(provided) => (
            <div ref={provided.innerRef} {...provided.droppableProps} className="flex gap-4 overflow-x-auto">
              {lists.map((list, listIndex) => (
                <Draggable key={list.id} draggableId={list.id} index={listIndex}>
                  {(listProvided) => (
                    <div
                      ref={listProvided.innerRef}
                      {...listProvided.draggableProps}
                      className="min-w-[280px] bg-gray-100 rounded p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between" {...listProvided.dragHandleProps}>
                        <div className="font-medium">{list.title}</div>
                      </div>
                      <Droppable droppableId={list.id} type="CARD">
                        {(cardsProvided) => (
                          <div ref={cardsProvided.innerRef} {...cardsProvided.droppableProps} className="space-y-2">
                            {list.cards.map((card, idx) => (
                              <Draggable key={card.id} draggableId={card.id} index={idx}>
                                {(cardProvided) => (
                                  <div
                                    ref={cardProvided.innerRef}
                                    {...cardProvided.draggableProps}
                                    {...cardProvided.dragHandleProps}
                                    className="bg-white rounded p-2 shadow text-sm"
                                  >
                                    {card.title}
                                  </div>
                                )}
                              </Draggable>
                            ))}
                            {cardsProvided.placeholder}
                          </div>
                        )}
                      </Droppable>
                      <form action={(fd) => createCard(list.id, fd)} className="flex gap-2 pt-2">
                        <input name="title" placeholder="Add card" className="border rounded px-2 py-1 w-full" />
                        <button className="bg-black text-white px-3 py-1 rounded" type="submit">
                          Add
                        </button>
                      </form>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}
