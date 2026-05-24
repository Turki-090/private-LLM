# Private LLM Chat — Backend

Backend API for a private LLM chat web application. Users can register, authenticate with JWT, manage private conversations, and exchange messages. Assistant replies are generated through a pluggable LLM service layer (currently a placeholder; Ollama integration will be added later).

## Stack

- **Runtime:** Node.js
- **Framework:** NestJS (TypeScript)
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Auth:** JWT (Passport + bcrypt)

## Prerequisites

- Node.js 20+
- PostgreSQL 14+ (local or Docker)
- npm

## Installation

```bash
cd backend
npm install
```

## Environment variables

Copy the example file and edit values for your environment:

```bash
cp .env.example .env
```

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign JWTs (use a long random string in production) |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `7d`) |
| `PORT` | HTTP port (default `8000`) |
| `NODE_ENV` | `development` or `production` |
| `OLLAMA_BASE_URL` | Reserved for future Ollama integration |
| `OLLAMA_MODEL` | Reserved for future Ollama model name |

Optional:

| Variable | Description |
|----------|-------------|
| `CORS_ORIGIN` | Comma-separated allowed origins (defaults to all origins in development) |

## Database setup

1. Create a PostgreSQL database, for example:

```sql
CREATE DATABASE private_llm_chat;
```

2. Apply migrations:

```bash
npx prisma migrate deploy
```

For local development with migration creation:

```bash
npm run prisma:migrate
```

3. Generate the Prisma client (also runs automatically after `npm install` if you add a `postinstall` script):

```bash
npm run prisma:generate
```

## Run the backend

Development (watch mode):

```bash
npm run start:dev
```

Production build:

```bash
npm run build
npm run start:prod
```

The API listens on `http://localhost:8000` by default.

## API endpoints

### Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | No | Register a new user |
| POST | `/auth/login` | No | Log in and receive a JWT |
| GET | `/auth/me` | Yes | Current user profile |

### Conversations

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/conversations` | Yes | Create a conversation |
| GET | `/conversations` | Yes | List your conversations |
| GET | `/conversations/:id` | Yes | Get one conversation |
| PATCH | `/conversations/:id` | Yes | Update title |
| DELETE | `/conversations/:id` | Yes | Delete conversation and messages |

### Messages

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/conversations/:id/messages` | Yes | List messages (oldest first) |
| POST | `/conversations/:id/messages` | Yes | Send a message and receive assistant reply |

Protected routes require header:

```http
Authorization: Bearer <accessToken>
```

## Example requests

### Register

```bash
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Turki\",\"email\":\"turki@example.com\",\"password\":\"StrongPassword123\"}"
```

### Login

```bash
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"turki@example.com\",\"password\":\"StrongPassword123\"}"
```

### Create conversation

```bash
curl -X POST http://localhost:8000/conversations \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"My first chat\"}"
```

### Send message

```bash
curl -X POST http://localhost:8000/conversations/CONVERSATION_ID/messages \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"content\":\"Explain what an LLM is.\"}"
```

Example response:

```json
{
  "userMessage": {
    "id": "msg_user",
    "role": "user",
    "content": "Explain what an LLM is.",
    "createdAt": "2026-05-24T00:00:00.000Z"
  },
  "assistantMessage": {
    "id": "msg_assistant",
    "role": "assistant",
    "content": "This is a placeholder response from the local LLM service.",
    "createdAt": "2026-05-24T00:00:00.001Z"
  }
}
```

## Error responses

Errors use a consistent shape:

```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

In production, internal stack traces are not exposed to clients.

## Project structure

```text
src/
  main.ts
  app.module.ts
  auth/
  users/
  conversations/
  messages/
  llm/
  prisma/
  common/
prisma/
  schema.prisma
  migrations/
```

## Future work

The following are intentionally out of scope for this phase:

- Ollama / local model integration (wired through `LlmService`)
- Tailscale networking
- Frontend UI
- Public deployment

When Ollama is ready, only `src/llm/llm.service.ts` should need changes to call `POST {OLLAMA_BASE_URL}/api/chat`.
