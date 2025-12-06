import { WorkerStatus } from '../../../shared/types';
import { Worker as WorkerModel, IWorker } from '../models/Worker';
import { Job as JobModel } from '../models/Job';
import { Worker } from './Worker';
import { logger } from '../utils/logger';
import { redisClient } from '../config/redis';

export class WorkerPool {
  private workers: Map<string, Worker> = new Map();
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private readonly HEARTBEAT_TIMEOUT = 30000; // 30 seconds

  /**
   * Start the worker pool manager
   */
  start(): void {
    // Clean up stale workers every 10 seconds
    this.heartbeatInterval = setInterval(() => {
      this.cleanupStaleWorkers();
    }, 10000);
    logger.info('Worker pool started');
  }

  /**
   * Stop the worker pool manager
   */
  stop(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    logger.info('Worker pool stopped');
  }

  /**
   * Register a new worker
   */
  async registerWorker(
    workerId: string,
    capacity: { cpu: number; memory: number }
  ): Promise<IWorker> {
    let worker = await WorkerModel.findOne({ workerId });

    if (!worker) {
      worker = new WorkerModel({
        workerId,
        status: WorkerStatus.IDLE,
        capacity,
        availableCapacity: { ...capacity },
        lastHeartbeat: new Date(),
        registeredAt: new Date(),
      });
      await worker.save();
      logger.info(`Worker ${workerId} registered`);
    } else {
      worker.status = WorkerStatus.IDLE;
      worker.capacity = capacity;
      worker.availableCapacity = { ...capacity };
      worker.lastHeartbeat = new Date();
      await worker.save();
      logger.info(`Worker ${workerId} re-registered`);
    }

    this.workers.set(workerId, new Worker(worker));
    return worker;
  }

  /**
   * Update worker heartbeat
   */
  async updateHeartbeat(workerId: string): Promise<void> {
    const worker = await WorkerModel.findOne({ workerId });
    if (worker) {
      worker.lastHeartbeat = new Date();
      await worker.save();
      
      const workerInstance = this.workers.get(workerId);
      if (workerInstance) {
        this.workers.set(workerId, new Worker(worker));
      }
    }
  }

  /**
   * Get an available worker
   */
  getAvailableWorker(): Worker | null {
    for (const worker of this.workers.values()) {
      if (worker.isAvailable()) {
        return worker;
      }
    }
    return null;
  }

  /**
   * Assign a job to a worker
   */
  async assignJob(workerId: string, jobId: string): Promise<boolean> {
    try {
      const worker = await WorkerModel.findOne({ workerId });
      if (!worker || worker.status !== WorkerStatus.IDLE) {
        return false;
      }

      const job = await JobModel.findById(jobId);
      if (!job || job.status !== 'pending') {
        return false;
      }

      // Update worker status
      worker.status = WorkerStatus.BUSY;
      worker.currentJobId = jobId;
      
      // Update available capacity if job has resource requirements
      if (job.resourceRequirements) {
        worker.availableCapacity.cpu -= job.resourceRequirements.cpu || 0;
        worker.availableCapacity.memory -= job.resourceRequirements.memory || 0;
      }

      await worker.save();
      
      // Update in-memory cache
      this.workers.set(workerId, new Worker(worker));
      
      logger.info(`Job ${jobId} assigned to worker ${workerId}`);
      return true;
    } catch (error) {
      logger.error(`Error assigning job ${jobId} to worker ${workerId}:`, error);
      return false;
    }
  }

  /**
   * Release a job from a worker
   */
  async releaseJob(workerId: string, jobId: string): Promise<void> {
    try {
      const worker = await WorkerModel.findOne({ workerId });
      if (!worker) {
        return;
      }

      const job = await JobModel.findById(jobId);
      
      // Restore available capacity
      if (job && job.resourceRequirements) {
        worker.availableCapacity.cpu += job.resourceRequirements.cpu || 0;
        worker.availableCapacity.memory += job.resourceRequirements.memory || 0;
      }

      worker.status = WorkerStatus.IDLE;
      worker.currentJobId = undefined;
      await worker.save();
      
      // Update in-memory cache
      this.workers.set(workerId, new Worker(worker));
      
      logger.info(`Job ${jobId} released from worker ${workerId}`);
    } catch (error) {
      logger.error(`Error releasing job ${jobId} from worker ${workerId}:`, error);
    }
  }

  /**
   * Get all workers
   */
  getAllWorkers(): Worker[] {
    return Array.from(this.workers.values());
  }

  /**
   * Get worker statistics
   */
  async getStats(): Promise<{
    total: number;
    idle: number;
    busy: number;
    offline: number;
  }> {
    const allWorkers = await WorkerModel.find();
    return {
      total: allWorkers.length,
      idle: allWorkers.filter((w) => w.status === WorkerStatus.IDLE).length,
      busy: allWorkers.filter((w) => w.status === WorkerStatus.BUSY).length,
      offline: allWorkers.filter((w) => w.status === WorkerStatus.OFFLINE).length,
    };
  }

  /**
   * Clean up stale workers (haven't sent heartbeat)
   */
  private async cleanupStaleWorkers(): Promise<void> {
    try {
      const now = new Date();
      const staleWorkers = await WorkerModel.find({
        lastHeartbeat: { $lt: new Date(now.getTime() - this.HEARTBEAT_TIMEOUT) },
        status: { $ne: WorkerStatus.OFFLINE },
      });

      for (const worker of staleWorkers) {
        worker.status = WorkerStatus.OFFLINE;
        await worker.save();
        this.workers.delete(worker.workerId);
        logger.warn(`Worker ${worker.workerId} marked as offline (stale heartbeat)`);
      }
    } catch (error) {
      logger.error('Error cleaning up stale workers:', error);
    }
  }

  /**
   * Load workers from database
   */
  async loadWorkers(): Promise<void> {
    try {
      const workers = await WorkerModel.find({ status: { $ne: WorkerStatus.OFFLINE } });
      for (const worker of workers) {
        this.workers.set(worker.workerId, new Worker(worker));
      }
      logger.info(`Loaded ${workers.length} workers into pool`);
    } catch (error) {
      logger.error('Error loading workers:', error);
    }
  }
}

