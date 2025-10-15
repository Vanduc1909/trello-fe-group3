// Run with: NODE_ENV=test node tests/api.test.js
import request from 'supertest'

process.env.NODE_ENV = 'test'
const { default: app } = await import('../server/index.js')

const api = request(app)

function ensure(cond, message) {
  if (!cond) throw new Error(message)
}

try {
  // Reset DB
  await api.post('/api/reset').expect(204)

  // Health
  const health = await api.get('/api/health').expect(200)
  ensure(health.body.status === 'ok', 'health not ok')

  // Boards empty
  const emptyBoards = await api.get('/api/').expect(200)
  ensure(Array.isArray(emptyBoards.body.boards) && emptyBoards.body.boards.length === 0, 'boards should be empty after reset')

  // Create board
  const createdBoardRes = await api.post('/api/').send({ title: 'Test Board', description: 'Desc' }).expect(201)
  const board = createdBoardRes.body.board
  ensure(board && board.id, 'board not created')

  // Get board details
  const boardDetails = await api.get(`/api/${board.id}`).expect(200)
  ensure(boardDetails.body.board.id === board.id, 'board details mismatch')
  ensure(boardDetails.body.lists.length === 0, 'lists should be empty initially')

  // Create list
  const createdListRes = await api.post(`/api/boards/${board.id}/lists`).send({ title: 'To Do' }).expect(201)
  const list = createdListRes.body.list
  ensure(list && list.id && list.boardId === board.id, 'list not created under board')

  // Get lists
  const listsRes = await api.get(`/api/boards/${board.id}/lists`).expect(200)
  ensure(listsRes.body.lists.length === 1, 'should have one list')

  // Create card
  const createdCardRes = await api.post(`/api/lists/${list.id}/cards`).send({ title: 'Card 1', description: 'First card' }).expect(201)
  const card = createdCardRes.body.card
  ensure(card && card.id && card.listId === list.id, 'card not created under list')

  // Get cards
  const cardsRes = await api.get(`/api/lists/${list.id}/cards`).expect(200)
  ensure(cardsRes.body.cards.length === 1, 'should have one card')

  // Move card to same list position 0
  const moveRes = await api.post(`/api/cards/${card.id}/move`).send({ toListId: list.id, toIndex: 0 }).expect(200)
  ensure(moveRes.body.moved.id === card.id, 'card not moved')

  // Add second list and reorder
  const createdList2Res = await api.post(`/api/boards/${board.id}/lists`).send({ title: 'Done' }).expect(201)
  const listsBeforeReorder = await api.get(`/api/boards/${board.id}/lists`).expect(200)
  ensure(listsBeforeReorder.body.lists.length === 2, 'should have two lists')

  const reorderRes = await api.post(`/api/${board.id}/lists/reorder`).send({ sourceIndex: 1, destinationIndex: 0 }).expect(200)
  ensure(Array.isArray(reorderRes.body.lists), 'reorder did not return lists')

  // Delete card
  await api.delete(`/api/lists/${list.id}/cards/${card.id}`).expect(204)
  const cardsAfterDelete = await api.get(`/api/lists/${list.id}/cards`).expect(200)
  ensure(cardsAfterDelete.body.cards.length === 0, 'card not deleted')

  // Delete list
  await api.delete(`/api/boards/${board.id}/lists/${list.id}`).expect(204)
  const listsAfterDelete = await api.get(`/api/boards/${board.id}/lists`).expect(200)
  ensure(listsAfterDelete.body.lists.length === 1, 'list not deleted correctly')

  // Delete board
  await api.delete(`/api/${board.id}`).expect(204)
  const boardsAfterDelete = await api.get('/api/').expect(200)
  ensure(boardsAfterDelete.body.boards.length === 0, 'board not deleted')

  console.log('API smoke test: OK')
} catch (err) {
  console.error('API smoke test FAILED:', err.message)
  process.exit(1)
}
