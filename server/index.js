import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { db, saveDb } from './db.js'
import { boardsRouter } from './routes/boards.js'
import { listsRouter } from './routes/lists.js'
import { cardsRouter } from './routes/cards.js'

const app = express()

app.use(helmet())
app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '1mb' }))
app.use(morgan('dev'))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use('/api', boardsRouter)
app.use('/api', listsRouter)
app.use('/api', cardsRouter)

app.post('/api/reset', async (_req, res) => {
  await db.read()
  db.data = {
    boards: [],
    lists: [],
    cards: [],
  }
  await saveDb()
  res.status(204).end()
})

app.use((req, res) => {
  res.status(404).json({ error: 'Not found', path: req.path })
})

const PORT = process.env.PORT || 3001
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`)
  })
}

export default app
