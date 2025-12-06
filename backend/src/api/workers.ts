import { Router, Request, Response } from 'express';
import { WorkerPool } from '../workers/WorkerPool';
import { Worker as WorkerModel } from '../models/Worker';
import { logger } from '../utils/logger';

export const createWorkersRouter = (workerPool: WorkerPool) => {
  const router = Router();

  // Get all workers
  router.get('/', async (req: Request, res: Response) => {
    try {
      const workers = await WorkerModel.find().sort({ registeredAt: -1 });
      res.json(workers);
    } catch (error) {
      logger.error('Error fetching workers:', error);
      res.status(500).json({ error: 'Failed to fetch workers' });
    }
  });

  // Get a single worker by ID
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const worker = await WorkerModel.findOne({ workerId: req.params.id });
      if (!worker) {
        return res.status(404).json({ error: 'Worker not found' });
      }
      res.json(worker);
    } catch (error) {
      logger.error('Error fetching worker:', error);
      res.status(500).json({ error: 'Failed to fetch worker' });
    }
  });

  // Register a new worker
  router.post('/', async (req: Request, res: Response) => {
    try {
      const { workerId, capacity } = req.body;
      
      if (!workerId || !capacity) {
        return res.status(400).json({ error: 'workerId and capacity are required' });
      }

      const worker = await workerPool.registerWorker(workerId, capacity);
      res.status(201).json(worker);
    } catch (error) {
      logger.error('Error registering worker:', error);
      res.status(500).json({ error: 'Failed to register worker' });
    }
  });

  // Update worker heartbeat
  router.post('/:id/heartbeat', async (req: Request, res: Response) => {
    try {
      await workerPool.updateHeartbeat(req.params.id);
      res.json({ message: 'Heartbeat updated' });
    } catch (error) {
      logger.error('Error updating heartbeat:', error);
      res.status(500).json({ error: 'Failed to update heartbeat' });
    }
  });

  return router;
};

