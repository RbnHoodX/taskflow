# TaskFlow - Distributed Task Queue System

A distributed task queue and job scheduler system built with MERN stack.

## Quick Start

### Prerequisites
- Node.js 20+
- Docker and Docker Compose
- MongoDB (or use Docker)
- Redis (or use Docker)

### Installation

1. Install dependencies:
```bash
npm run install:all
```

2. Start services with Docker Compose:
```bash
docker-compose up -d mongodb redis
```

3. Start backend:
```bash
cd backend
npm run dev
```

4. Start frontend (in another terminal):
```bash
cd frontend
npm run dev
```

### Running Tests

```bash
./run_tests.sh <task-id>
```

Example:
```bash
./run_tests.sh task-01
```

## Project Structure

```
taskflow/
├── backend/          # Express API server
├── frontend/         # React dashboard
├── shared/           # Shared TypeScript types
├── tasks/            # Task directories
├── Dockerfile        # Container build
├── docker-compose.yaml
└── run_tests.sh      # Test runner
```

## Environment Variables

Create `.env` file in backend directory:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/taskflow
REDIS_URL=redis://localhost:6379
FRONTEND_URL=http://localhost:5173
LOG_LEVEL=info
```

## API Endpoints

- `GET /api/jobs` - List all jobs
- `POST /api/jobs` - Create a job
- `GET /api/jobs/:id` - Get job details
- `PATCH /api/jobs/:id` - Update job
- `POST /api/jobs/:id/cancel` - Cancel job
- `GET /api/workers` - List all workers
- `POST /api/workers` - Register worker
- `GET /api/stats` - Get statistics

## Docker

Build and run:
```bash
docker-compose build
docker-compose up
```

Run tests in container:
```bash
docker-compose run app ./run_tests.sh task-01
```

