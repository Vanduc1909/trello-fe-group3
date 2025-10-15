import { Router } from 'express'
import { db, saveDb } from '../db.js'
import { nanoid } from 'nanoid'

export const listsRouter = Router({ mergeParams: true })

listsRouter.get('/boards/:boardId/lists', async (req, res) => {
  await db.read()
  const { boardId } = req.params
  const board = db.data.boards.find(b => b.id === boardId)
  if (!board) return res.status(404).json({ error: 'Board not found' })
  const lists = db.data.lists.filter(l => l.boardId === boardId).sort((a, b) => a.order - b.order)
  res.json({ lists })
})

listsRouter.post('/boards/:boardId/lists', async (req, res) => {
  const { title } = req.body ?? {}
  if (!title) return res.status(400).json({ error: 'title is required' })
  await db.read()
  const { boardId } = req.params
  const board = db.data.boards.find(b => b.id === boardId)
  if (!board) return res.status(404).json({ error: 'Board not found' })
  const nextOrder = db.data.lists.filter(l => l.boardId === boardId).length
  const list = {
    id: nanoid(10),
    boardId,
    title,
    order: nextOrder,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  db.data.lists.push(list)
  await saveDb()
  res.status(201).json({ list })
})

listsRouter.patch('/boards/:boardId/lists/:listId', async (req, res) => {
  const { title } = req.body ?? {}
  await db.read()
  const { boardId, listId } = req.params
  const list = db.data.lists.find(l => l.id === listId && l.boardId === boardId)
  if (!list) return res.status(404).json({ error: 'List not found' })
  if (title !== undefined) list.title = title
  list.updatedAt = new Date().toISOString()
  await saveDb()
  res.json({ list })
})

listsRouter.delete('/boards/:boardId/lists/:listId', async (req, res) => {
  await db.read()
  const { boardId, listId } = req.params
  const index = db.data.lists.findIndex(l => l.id === listId && l.boardId === boardId)
  if (index === -1) return res.status(404).json({ error: 'List not found' })
  db.data.lists.splice(index, 1)
  db.data.cards = db.data.cards.filter(c => c.listId !== listId)
  // Reindex remaining lists order
  const lists = db.data.lists.filter(l => l.boardId === boardId).sort((a, b) => a.order - b.order)
  lists.forEach((l, i) => {
    const ref = db.data.lists.find(x => x.id === l.id)
    ref.order = i
    ref.updatedAt = new Date().toISOString()
  })
  await saveDb()
  res.status(204).end()
})
