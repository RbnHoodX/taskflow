import { Job, JobStatus } from '../../../shared/types';
import { IJob, Job as JobModel } from '../models/Job';
import { Queue } from './Queue';
import { WorkerPool } from '../workers/WorkerPool';
import { logger } from '../utils/logger';

export class Scheduler {
  private queue: Queue;
  private workerPool: WorkerPool;
  private isRunning: boolean = false;
  private processingInterval: NodeJS.Timeout | null = null;

  constructor(workerPool: WorkerPool) {
    this.queue = new Queue();
    this.workerPool = workerPool;
  }

  /**
   * Start the scheduler
   */
  start(): void {
    if (this.isRunning) {
      return;
    }
    this.isRunning = true;
    logger.info('Scheduler started');
    
    // Process queue every second
    this.processingInterval = setInterval(() => {
      this.processQueue();
    }, 1000);
  }

  /**
   * Stop the scheduler
   */
  stop(): void {
    this.isRunning = false;
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = null;
    }
    logger.info('Scheduler stopped');
  }

  /**
   * Add a job to the queue
   */
  async addJob(jobData: Partial<Job>): Promise<IJob> {
    const job = new JobModel({
      ...jobData,
      status: JobStatus.PENDING,
      createdAt: new Date(),
    });

    await job.save();
    this.queue.enqueue(job);
    logger.info(`Job ${job._id} added to queue`);

    // Try to process immediately
    this.processQueue();

    return job;
  }

  /**
   * Process the queue and assign jobs to workers
   */
  private async processQueue(): Promise<void> {
    if (!this.isRunning || this.queue.isEmpty()) {
      return;
    }

    const availableWorker = this.workerPool.getAvailableWorker();
    if (!availableWorker) {
      return; // No available workers
    }

    const job = this.queue.dequeue();
    if (!job) {
      return;
    }

    try {
      // Check if job still exists and is pending
      const jobDoc = await JobModel.findById(job._id);
      if (!jobDoc || jobDoc.status !== JobStatus.PENDING) {
        return;
      }

      // Assign job to worker
      const assigned = await this.workerPool.assignJob(availableWorker.workerId, job._id!.toString());
      if (assigned) {
        jobDoc.status = JobStatus.RUNNING;
        jobDoc.startedAt = new Date();
        jobDoc.workerId = availableWorker.workerId;
        await jobDoc.save();
        logger.info(`Job ${job._id} assigned to worker ${availableWorker.workerId}`);
      } else {
        // Worker not available, put job back in queue
        this.queue.enqueue(job);
      }
    } catch (error) {
      logger.error(`Error processing job ${job._id}:`, error);
      // Put job back in queue on error
      this.queue.enqueue(job);
    }
  }

  /**
   * Get queue statistics
   */
  getQueueStats(): { size: number; pending: number } {
    return {
      size: this.queue.size(),
      pending: this.queue.size(),
    };
  }

  /**
   * Load pending jobs from database into queue
   */
  async loadPendingJobs(): Promise<void> {
    try {
      const pendingJobs = await JobModel.find({ status: JobStatus.PENDING })
        .sort({ createdAt: 1 })
        .limit(1000);

      for (const job of pendingJobs) {
        this.queue.enqueue(job);
      }

      logger.info(`Loaded ${pendingJobs.length} pending jobs into queue`);
    } catch (error) {
      logger.error('Error loading pending jobs:', error);
    }
  }
}

