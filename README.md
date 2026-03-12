# AI DevOps Agent

AI-powered DevOps assistant with a Node.js backend and a React/Vite UI.

## Repo Layout

- `ai-devops-agent/`: Backend service and infra (Docker Compose, Prometheus config).
- `ai-devops-ui/`: Frontend web app (Vite + React).

## Quick Start (Docker)

From the repo root:

```bash
cd ai-devops-agent
docker compose up --build
```

The backend container expects a `.env` file at `ai-devops-agent/backend/.env`.
You can start with the following (defaults are already wired in `src/config.js`):

```bash
PORT=3000
OLLAMA_BASE_URL=https://llm-server-1.wordpress-studio.io
# Optional
OLLAMA_MODEL=
DATABASE_URL=
# Elasticsearch
ELASTICSEARCH_URL=http://localhost:9200
ELASTICSEARCH_INDEX=logs-*
ELASTICSEARCH_API_KEY=
# Prometheus
PROMETHEUS_BASE_URL=http://localhost:9090
# Postgres
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=postgres
PGDATABASE=postgres
```

## Local Development (No Docker)

### Backend

```bash
cd ai-devops-agent/backend
npm install
npm run prisma:generate
npm run dev
```

Backend defaults to `http://localhost:3000`.
You will need PostgreSQL, Elasticsearch, and Prometheus running locally, or update the env vars above.

### UI

```bash
cd ai-devops-ui
npm install
npm run dev
```

The UI will start on Vite’s default port (usually `http://localhost:5173`).

## Useful Scripts

Backend (`ai-devops-agent/backend`):
- `npm run dev`
- `npm run start`
- `npm run prisma:generate`
- `npm run prisma:migrate`

UI (`ai-devops-ui`):
- `npm run dev`
- `npm run build`
- `npm run preview`
