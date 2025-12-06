import { WorkerStatus } from '../../../shared/types';
import { IWorker } from '../models/Worker';

export class Worker {
  private worker: IWorker;

  constructor(worker: IWorker) {
    this.worker = worker;
  }

  getId(): string {
    return this.worker.workerId;
  }

  getStatus(): WorkerStatus {
    return this.worker.status;
  }

  getCurrentJobId(): string | undefined {
    return this.worker.currentJobId;
  }

  getCapacity(): { cpu: number; memory: number } {
    return this.worker.capacity;
  }

  getAvailableCapacity(): { cpu: number; memory: number } {
    return this.worker.availableCapacity;
  }

  isAvailable(): boolean {
    return (
      this.worker.status === WorkerStatus.IDLE &&
      this.worker.currentJobId === undefined
    );
  }

  canHandleJob(cpuRequired: number, memoryRequired: number): boolean {
    return (
      this.isAvailable() &&
      this.worker.availableCapacity.cpu >= cpuRequired &&
      this.worker.availableCapacity.memory >= memoryRequired
    );
  }

  getWorker(): IWorker {
    return this.worker;
  }
}

