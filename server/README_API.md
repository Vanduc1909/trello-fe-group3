# API Quickstart

Base URL: `http://localhost:3001/api`

## Health

- GET `/api/health`

## Boards

- GET `/api/` → `{ boards }`
- GET `/api/:boardId` → `{ board, lists, cards }`
- POST `/api/` `{ title, description? }` → `{ board }`
- PATCH `/api/:boardId` `{ title?, description? }` → `{ board }`
- DELETE `/api/:boardId` → `204`
- POST `/api/:boardId/lists/reorder` `{ sourceIndex, destinationIndex }` → `{ lists }`

## Lists

- GET `/api/boards/:boardId/lists` → `{ lists }`
- POST `/api/boards/:boardId/lists` `{ title }` → `{ list }`
- PATCH `/api/boards/:boardId/lists/:listId` `{ title? }` → `{ list }`
- DELETE `/api/boards/:boardId/lists/:listId` → `204`

## Cards

- GET `/api/lists/:listId/cards` → `{ cards }`
- POST `/api/lists/:listId/cards` `{ title, description? }` → `{ card }`
- PATCH `/api/lists/:listId/cards/:cardId` `{ title?, description?, order? }` → `{ card }`
- DELETE `/api/lists/:listId/cards/:cardId` → `204`
- POST `/api/cards/:cardId/move` `{ toListId, toIndex }` → `{ moved }`

## Dev

- Run both:

```bash
npm run dev
```

- API only:
```bash
npm run dev:api
```

- Frontend only:
```bash
npm run dev:fe
```
