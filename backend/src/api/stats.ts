import { Router, Request, Response } from 'express';
import { Job as JobModel } from '../models/Job';
import { JobStatus } from '../../../shared/types';
import { WorkerPool } from '../workers/WorkerPool';
import { Scheduler } from '../scheduler/Scheduler';
import { logger } from '../utils/logger';

export const createStatsRouter = (scheduler: Scheduler, workerPool: WorkerPool) => {
  const router = Router();

  // Get overall statistics
  router.get('/', async (req: Request, res: Response) => {
    try {
      const jobStats = await JobModel.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]);

      const stats: any = {
        jobs: {
          total: 0,
          pending: 0,
          running: 0,
          completed: 0,
          failed: 0,
          cancelled: 0,
        },
        workers: await workerPool.getStats(),
        queue: scheduler.getQueueStats(),
      };

      jobStats.forEach((stat) => {
        stats.jobs.total += stat.count;
        stats.jobs[stat._id] = stat.count;
      });

      res.json(stats);
    } catch (error) {
      logger.error('Error fetching stats:', error);
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  // Get job statistics
  router.get('/jobs', async (req: Request, res: Response) => {
    try {
      const stats = await JobModel.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]);

      const result: any = {
        total: 0,
        pending: 0,
        running: 0,
        completed: 0,
        failed: 0,
        cancelled: 0,
      };

      stats.forEach((stat) => {
        result.total += stat.count;
        result[stat._id] = stat.count;
      });

      res.json(result);
    } catch (error) {
      logger.error('Error fetching job stats:', error);
      res.status(500).json({ error: 'Failed to fetch job stats' });
    }
  });

  // Get worker statistics
  router.get('/workers', async (req: Request, res: Response) => {
    try {
      const stats = await workerPool.getStats();
      res.json(stats);
    } catch (error) {
      logger.error('Error fetching worker stats:', error);
      res.status(500).json({ error: 'Failed to fetch worker stats' });
    }
  });

  return router;
};

