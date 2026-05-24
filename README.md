# Private LLM Chat Platform

Monorepo for a private LLM chat application with a NestJS backend and ChatGPT-style Next.js frontend.

## Backend

See [backend/README.md](./backend/README.md) for installation, environment setup, database migrations, and API documentation.

## Frontend

See [frontend/README.md](./frontend/README.md) for the chat UI setup and routes.

## Quick start (full stack)

```bash
# Backend
cd backend
cp .env.example .env
npm install
npx prisma migrate deploy
npm run start:dev

# Frontend (separate terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

- Backend: http://localhost:8000
- Frontend: http://localhost:3000
