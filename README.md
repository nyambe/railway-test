# Queue/Worker Application

A modular, type-safe queue/worker application that processes mathematical computations with real-time progress updates.

## Overview

This application allows users to input two numbers (A and B), which are then processed through a queue/worker system to compute four operations (A+B, A-B, A*B, A/B). Results are displayed in real-time as each computation completes.

## Tech Stack

- **Framework**: Next.js 15 with React 19 (App Router)
- **Monorepo**: Turborepo with pnpm
- **API**: tRPC v11 with Zod schemas for type-safe APIs
- **Database**: MongoDB
- **Queue**: BullMQ with Redis
- **Real-time**: Server-Sent Events (SSE)
- **Styling**: Tailwind CSS with shadcn/ui components
- **Testing**: Vitest with React Testing Library

## Project Structure

```
emma-legal/
├── apps/
│   ├── web/          # Next.js frontend + API
│   └── worker/       # BullMQ worker process
├── packages/
│   ├── db/           # MongoDB client + models
│   ├── queue/        # BullMQ queue + Redis connection
│   ├── trpc/         # tRPC router + Zod schemas
│   ├── shared/       # Shared types + constants
│   ├── typescript-config/
│   └── eslint-config/
└── docker-compose.yml
```

## Prerequisites

- Node.js 20+
- pnpm 9+
- Docker and Docker Compose (for local development)

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd emma-legal
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Start local services (MongoDB + Redis)

```bash
docker-compose up -d
```

### 4. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` with your configuration if needed.

### 5. Build packages

```bash
pnpm build
```

### 6. Start development servers

Run in separate terminals:

```bash
# Terminal 1: Start the web app
cd apps/web && pnpm dev

# Terminal 2: Start the worker
cd apps/worker && pnpm dev
```

Or use Turborepo to run both:

```bash
pnpm dev
```

### 7. Open the application

Navigate to [http://localhost:3000](http://localhost:3000)

## How It Works

1. **User Input**: Enter two numbers (A and B) and click "Compute"
2. **Job Creation**: A tRPC mutation creates a computation record in MongoDB and adds 4 jobs to the BullMQ queue
3. **Worker Processing**: The worker picks up jobs and processes them in parallel (3-second delay per job to simulate processing)
4. **Real-time Updates**: SSE endpoint streams job completion events to the client
5. **Results Display**: Progress bar and results update in real-time as jobs complete

## Architecture

```
User submits form (A=10, B=5)
         │
         ▼
┌─────────────────────┐
│  tRPC mutation      │  1. Create MongoDB document
│  computation.create │  2. Add 4 jobs to BullMQ
└─────────┬───────────┘  3. Return computationId
         │
         ▼
┌─────────────────────┐
│  Client connects    │  SSE endpoint polls MongoDB
│  to SSE endpoint    │  every 500ms for changes
└─────────┬───────────┘
         │
         ▼
┌─────────────────────┐
│  BullMQ Worker      │  Processes jobs in parallel
│  (concurrency: 4)   │  3-second delay per job
│                     │  Updates MongoDB after each
└─────────────────────┘
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all applications in development mode |
| `pnpm build` | Build all packages and applications |
| `pnpm test` | Run all tests |
| `pnpm lint` | Lint all packages |
| `pnpm docker:up` | Start MongoDB and Redis containers |
| `pnpm docker:down` | Stop containers |

## Testing

Run all tests:

```bash
pnpm test
```

Run tests for a specific app:

```bash
cd apps/worker && pnpm test
cd apps/web && pnpm test
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017` |
| `MONGODB_DB_NAME` | Database name | `emma-legal` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |

## Deployment

### Railway

1. Create a new project on [Railway](https://railway.app)
2. Add MongoDB and Redis services
3. Set environment variables
4. Connect your GitHub repository
5. Deploy!

The `railway.toml` file is pre-configured for deployment.

### Manual Deployment

1. Build the project: `pnpm build`
2. Start the web app: `cd apps/web && pnpm start`
3. Start the worker: `cd apps/worker && pnpm start`

## Design Decisions

### Why BullMQ?

BullMQ provides robust job queue management with features like:
- Parallel job processing with configurable concurrency
- Job retries with exponential backoff
- Job completion/failure events

### Why SSE over WebSockets?

Server-Sent Events were chosen because:
- Simpler to implement for one-way data flow
- Works over standard HTTP
- Automatic reconnection handling
- Sufficient for progress updates

### Why Turborepo Monorepo?

- Shared code (types, schemas) across apps
- Single source of truth for configuration
- Efficient builds with caching
- Clear separation of concerns

## License

MIT
