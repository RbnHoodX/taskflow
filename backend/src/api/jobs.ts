import { Router, Request, Response } from 'express';
import { Job as JobModel } from '../models/Job';
import { JobStatus } from '../../../shared/types';
import { Scheduler } from '../scheduler/Scheduler';
import { logger } from '../utils/logger';

export const createJobsRouter = (scheduler: Scheduler) => {
  const router = Router();

  // Get all jobs with optional filters
  router.get('/', async (req: Request, res: Response) => {
    try {
      const { status, limit = '50', offset = '0' } = req.query;
      const query: any = {};
      
      if (status) {
        query.status = status;
      }

      const jobs = await JobModel.find(query)
        .sort({ createdAt: -1 })
        .limit(parseInt(limit as string))
        .skip(parseInt(offset as string));

      const total = await JobModel.countDocuments(query);

      res.json({
        jobs,
        total,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      });
    } catch (error) {
      logger.error('Error fetching jobs:', error);
      res.status(500).json({ error: 'Failed to fetch jobs' });
    }
  });

  // Get a single job by ID
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const job = await JobModel.findById(req.params.id);
      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }
      res.json(job);
    } catch (error) {
      logger.error('Error fetching job:', error);
      res.status(500).json({ error: 'Failed to fetch job' });
    }
  });

  // Create a new job
  router.post('/', async (req: Request, res: Response) => {
    try {
      const jobData = req.body;
      const job = await scheduler.addJob(jobData);
      res.status(201).json(job);
    } catch (error) {
      logger.error('Error creating job:', error);
      res.status(500).json({ error: 'Failed to create job' });
    }
  });

  // Update a job
  router.patch('/:id', async (req: Request, res: Response) => {
    try {
      const job = await JobModel.findById(req.params.id);
      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }

      const updates = req.body;
      Object.assign(job, updates);
      await job.save();

      res.json(job);
    } catch (error) {
      logger.error('Error updating job:', error);
      res.status(500).json({ error: 'Failed to update job' });
    }
  });

  // Cancel a job
  router.post('/:id/cancel', async (req: Request, res: Response) => {
    try {
      const job = await JobModel.findById(req.params.id);
      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }

      if (job.status === JobStatus.COMPLETED) {
        return res.status(400).json({ error: 'Cannot cancel completed job' });
      }

      job.status = JobStatus.CANCELLED;
      await job.save();

      res.json(job);
    } catch (error) {
      logger.error('Error cancelling job:', error);
      res.status(500).json({ error: 'Failed to cancel job' });
    }
  });

  // Delete a job
  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const job = await JobModel.findByIdAndDelete(req.params.id);
      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }
      res.json({ message: 'Job deleted' });
    } catch (error) {
      logger.error('Error deleting job:', error);
      res.status(500).json({ error: 'Failed to delete job' });
    }
  });

  return router;
};

