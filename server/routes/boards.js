import { Router } from 'express'
import { db, saveDb } from '../db.js'
import { nanoid } from 'nanoid'

export const boardsRouter = Router()

boardsRouter.get('/', async (_req, res) => {
  await db.read()
  const boards = [...db.data.boards].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  res.json({ boards })
})

boardsRouter.get('/:boardId', async (req, res) => {
  await db.read()
  const board = db.data.boards.find(b => b.id === req.params.boardId)
  if (!board) return res.status(404).json({ error: 'Board not found' })
  const lists = db.data.lists.filter(l => l.boardId === board.id).sort((a, b) => a.order - b.order)
  const cards = db.data.cards.filter(c => lists.some(l => l.id === c.listId)).sort((a, b) => a.order - b.order)
  res.json({ board, lists, cards })
})

boardsRouter.post('/', async (req, res) => {
  const { title, description = '' } = req.body ?? {}
  if (!title) return res.status(400).json({ error: 'title is required' })
  await db.read()
  const newBoard = {
    id: nanoid(10),
    title,
    description,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  db.data.boards.push(newBoard)
  await saveDb()
  res.status(201).json({ board: newBoard })
})

boardsRouter.patch('/:boardId', async (req, res) => {
  const { title, description } = req.body ?? {}
  await db.read()
  const board = db.data.boards.find(b => b.id === req.params.boardId)
  if (!board) return res.status(404).json({ error: 'Board not found' })
  if (title !== undefined) board.title = title
  if (description !== undefined) board.description = description
  board.updatedAt = new Date().toISOString()
  await saveDb()
  res.json({ board })
})

boardsRouter.delete('/:boardId', async (req, res) => {
  await db.read()
  const { boardId } = req.params
  const idx = db.data.boards.findIndex(b => b.id === boardId)
  if (idx === -1) return res.status(404).json({ error: 'Board not found' })
  db.data.boards.splice(idx, 1)
  db.data.lists = db.data.lists.filter(l => l.boardId !== boardId)
  const listIds = new Set(db.data.lists.filter(l => l.boardId === boardId).map(l => l.id))
  db.data.cards = db.data.cards.filter(c => !listIds.has(c.listId))
  await saveDb()
  res.status(204).end()
})

boardsRouter.post('/:boardId/lists/reorder', async (req, res) => {
  const { sourceIndex, destinationIndex } = req.body ?? {}
  await db.read()
  const { boardId } = req.params
  const lists = db.data.lists.filter(l => l.boardId === boardId).sort((a, b) => a.order - b.order)
  if (
    sourceIndex == null || destinationIndex == null ||
    sourceIndex < 0 || destinationIndex < 0 ||
    sourceIndex >= lists.length || destinationIndex >= lists.length
  ) {
    return res.status(400).json({ error: 'Invalid indices' })
  }
  const [moved] = lists.splice(sourceIndex, 1)
  lists.splice(destinationIndex, 0, moved)
  lists.forEach((l, i) => {
    const listRef = db.data.lists.find(x => x.id === l.id)
    listRef.order = i
    listRef.updatedAt = new Date().toISOString()
  })
  await saveDb()
  res.json({ lists: lists.map(l => ({ ...l, order: db.data.lists.find(x => x.id === l.id).order })) })
})
