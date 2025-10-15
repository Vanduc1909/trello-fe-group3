import { Low } from 'lowdb'
import { JSONFile } from 'lowdb/node'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync, mkdirSync } from 'node:fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dataDir = join(__dirname, 'data')
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true })
}

const file = join(dataDir, 'db.json')

const defaultData = {
  boards: [
    {
      id: 'board_demo',
      title: 'Demo Board',
      description: 'Sample board to get started',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  lists: [
    {
      id: 'list_todo',
      boardId: 'board_demo',
      title: 'To Do',
      order: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  cards: [
    {
      id: 'card_welcome',
      listId: 'list_todo',
      title: 'Welcome to your Trello clone',
      description: 'You can add boards, lists and cards',
      order: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
}

const adapter = new JSONFile(file)
export const db = new Low(adapter, defaultData)
await db.read()
if (!db.data) {
  db.data = structuredClone(defaultData)
  await db.write()
}

export async function saveDb() {
  await db.write()
}
