import { Router } from 'express'
import { db, saveDb } from '../db.js'
import { nanoid } from 'nanoid'

export const cardsRouter = Router({ mergeParams: true })

cardsRouter.get('/lists/:listId/cards', async (req, res) => {
  await db.read()
  const { listId } = req.params
  const list = db.data.lists.find(l => l.id === listId)
  if (!list) return res.status(404).json({ error: 'List not found' })
  const cards = db.data.cards.filter(c => c.listId === listId).sort((a, b) => a.order - b.order)
  res.json({ cards })
})

cardsRouter.post('/lists/:listId/cards', async (req, res) => {
  const { title, description = '' } = req.body ?? {}
  if (!title) return res.status(400).json({ error: 'title is required' })
  await db.read()
  const { listId } = req.params
  const list = db.data.lists.find(l => l.id === listId)
  if (!list) return res.status(404).json({ error: 'List not found' })
  const nextOrder = db.data.cards.filter(c => c.listId === listId).length
  const card = {
    id: nanoid(10),
    listId,
    title,
    description,
    order: nextOrder,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  db.data.cards.push(card)
  await saveDb()
  res.status(201).json({ card })
})

cardsRouter.patch('/lists/:listId/cards/:cardId', async (req, res) => {
  const { title, description, order } = req.body ?? {}
  await db.read()
  const { listId, cardId } = req.params
  const card = db.data.cards.find(c => c.id === cardId && c.listId === listId)
  if (!card) return res.status(404).json({ error: 'Card not found' })
  if (title !== undefined) card.title = title
  if (description !== undefined) card.description = description
  if (order !== undefined) card.order = order
  card.updatedAt = new Date().toISOString()
  await saveDb()
  res.json({ card })
})

cardsRouter.delete('/lists/:listId/cards/:cardId', async (req, res) => {
  await db.read()
  const { listId, cardId } = req.params
  const index = db.data.cards.findIndex(c => c.id === cardId && c.listId === listId)
  if (index === -1) return res.status(404).json({ error: 'Card not found' })
  db.data.cards.splice(index, 1)
  // Reindex remaining cards order
  const cards = db.data.cards.filter(c => c.listId === listId).sort((a, b) => a.order - b.order)
  cards.forEach((c, i) => {
    const ref = db.data.cards.find(x => x.id === c.id)
    ref.order = i
    ref.updatedAt = new Date().toISOString()
  })
  await saveDb()
  res.status(204).end()
})

cardsRouter.post('/cards/:cardId/move', async (req, res) => {
  const { toListId, toIndex } = req.body ?? {}
  await db.read()
  const { cardId } = req.params
  const movingCard = db.data.cards.find(c => c.id === cardId)
  if (!movingCard) return res.status(404).json({ error: 'Card not found' })
  const fromListId = movingCard.listId
  const fromCards = db.data.cards.filter(c => c.listId === fromListId).sort((a, b) => a.order - b.order)
  const toCards = db.data.cards.filter(c => c.listId === toListId).sort((a, b) => a.order - b.order)
  if (!db.data.lists.find(l => l.id === toListId)) return res.status(404).json({ error: 'Target list not found' })

  // Remove from source
  const sourceIndex = fromCards.findIndex(c => c.id === cardId)
  const [card] = fromCards.splice(sourceIndex, 1)

  // Insert into destination
  const insertIndex = Math.max(0, Math.min(toIndex ?? toCards.length, toCards.length))
  toCards.splice(insertIndex, 0, card)

  // Reindex both lists
  const now = new Date().toISOString()
  fromCards.forEach((c, i) => {
    const ref = db.data.cards.find(x => x.id === c.id)
    ref.order = i
    ref.updatedAt = now
    ref.listId = fromListId
  })
  toCards.forEach((c, i) => {
    const ref = db.data.cards.find(x => x.id === c.id)
    ref.order = i
    ref.updatedAt = now
    ref.listId = toListId
  })

  await saveDb()
  res.json({ moved: db.data.cards.find(c => c.id === cardId) })
})
