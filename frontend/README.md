# Private LLM Chat — Frontend

ChatGPT-style web UI for the private LLM backend. Dark theme, sidebar conversations, and real-time chat against the NestJS API.

## Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui-style components
- lucide-react

## Prerequisites

- Node.js 20+
- Backend running at `http://localhost:8000`

## Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend base URL (default `http://localhost:8000`) |

## Routes

| Route | Description |
|-------|-------------|
| `/` | Redirects to `/chat` |
| `/login` | Sign in |
| `/register` | Create account |
| `/chat` | Main chat UI (requires JWT) |

## Development

Run backend and frontend together:

```bash
# Terminal 1
cd backend && npm run start:dev

# Terminal 2
cd frontend && npm run dev
```

Authentication token is stored in `localStorage` as `accessToken`.

## Project structure

```text
src/
  app/           # Routes (login, register, chat)
  components/
    auth/        # Login & register forms
    chat/        # Chat layout, sidebar, messages
    ui/          # Button, input, textarea
  lib/           # API client, auth helpers, types
```
