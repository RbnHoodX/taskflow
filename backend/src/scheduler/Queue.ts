import { Job, JobStatus } from '../../../shared/types';
import { IJob } from '../models/Job';

export class Queue {
  private jobs: IJob[] = [];

  /**
   * Add a job to the queue
   */
  enqueue(job: IJob): void {
    this.jobs.push(job);
  }

  /**
   * Remove and return the next job from the queue
   * Basic FIFO implementation - will be optimized in tasks
   */
  dequeue(): IJob | null {
    if (this.jobs.length === 0) {
      return null;
    }
    return this.jobs.shift() || null;
  }

  /**
   * Get the next job without removing it
   */
  peek(): IJob | null {
    if (this.jobs.length === 0) {
      return null;
    }
    return this.jobs[0];
  }

  /**
   * Check if queue is empty
   */
  isEmpty(): boolean {
    return this.jobs.length === 0;
  }

  /**
   * Get queue size
   */
  size(): number {
    return this.jobs.length;
  }

  /**
   * Get all pending jobs
   */
  getAll(): IJob[] {
    return [...this.jobs];
  }

  /**
   * Remove a specific job from the queue
   */
  remove(jobId: string): boolean {
    const index = this.jobs.findIndex((job) => job._id?.toString() === jobId);
    if (index !== -1) {
      this.jobs.splice(index, 1);
      return true;
    }
    return false;
  }

  /**
   * Clear all jobs from the queue
   */
  clear(): void {
    this.jobs = [];
  }
}

