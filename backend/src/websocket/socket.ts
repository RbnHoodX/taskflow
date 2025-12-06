import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { Job as JobModel } from '../models/Job';
import { Worker as WorkerModel } from '../models/Worker';
import { logger } from '../utils/logger';

export const setupWebSocket = (httpServer: HTTPServer): SocketIOServer => {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    logger.info(`Client connected: ${socket.id}`);

    // Send initial data
    socket.emit('connected', { message: 'Connected to TaskFlow' });

    // Handle job updates subscription
    socket.on('subscribe:jobs', async () => {
      try {
        const jobs = await JobModel.find()
          .sort({ createdAt: -1 })
          .limit(50);
        socket.emit('jobs:update', jobs);
      } catch (error) {
        logger.error('Error fetching jobs for socket:', error);
      }
    });

    // Handle worker updates subscription
    socket.on('subscribe:workers', async () => {
      try {
        const workers = await WorkerModel.find();
        socket.emit('workers:update', workers);
      } catch (error) {
        logger.error('Error fetching workers for socket:', error);
      }
    });

    socket.on('disconnect', () => {
      logger.info(`Client disconnected: ${socket.id}`);
    });
  });

  // Broadcast job updates
  const broadcastJobUpdate = (job: any) => {
    io.emit('job:update', job);
  };

  // Broadcast job creation
  const broadcastJobCreated = (job: any) => {
    io.emit('job:created', job);
  };

  // Broadcast worker updates
  const broadcastWorkerUpdate = (worker: any) => {
    io.emit('worker:update', worker);
  };

  // Make broadcast functions available globally
  (io as any).broadcastJobUpdate = broadcastJobUpdate;
  (io as any).broadcastJobCreated = broadcastJobCreated;
  (io as any).broadcastWorkerUpdate = broadcastWorkerUpdate;

  return io;
};

