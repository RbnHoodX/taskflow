import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import dotenv from 'dotenv';
import { connectDatabase } from './config/database';
import { connectRedis } from './config/redis';
import { Scheduler } from './scheduler/Scheduler';
import { WorkerPool } from './workers/WorkerPool';
import { createJobsRouter } from './api/jobs';
import { createWorkersRouter } from './api/workers';
import { createStatsRouter } from './api/stats';
import { setupWebSocket } from './websocket/socket';
import { logger } from './utils/logger';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize services
const workerPool = new WorkerPool();
const scheduler = new Scheduler(workerPool);

// Setup WebSocket
const io = setupWebSocket(httpServer);

// API Routes
app.use('/api/jobs', createJobsRouter(scheduler));
app.use('/api/workers', createWorkersRouter(workerPool));
app.use('/api/stats', createStatsRouter(scheduler, workerPool));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
const startServer = async () => {
  try {
    // Connect to databases
    await connectDatabase();
    await connectRedis();

    // Load existing data
    await workerPool.loadWorkers();
    await scheduler.loadPendingJobs();

    // Start services
    workerPool.start();
    scheduler.start();

    // Start HTTP server
    httpServer.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  scheduler.stop();
  workerPool.stop();
  httpServer.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

startServer();

