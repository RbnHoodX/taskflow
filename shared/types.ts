export enum JobStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export enum WorkerStatus {
  IDLE = 'idle',
  BUSY = 'busy',
  OFFLINE = 'offline',
}

export interface Job {
  _id?: string;
  name: string;
  description?: string;
  status: JobStatus;
  priority?: number;
  deadline?: Date;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  failedAt?: Date;
  error?: string;
  result?: any;
  workerId?: string;
  dependencies?: string[];
  resourceRequirements?: {
    cpu?: number;
    memory?: number;
  };
  retryCount?: number;
  maxRetries?: number;
}

export interface Worker {
  _id?: string;
  workerId: string;
  status: WorkerStatus;
  currentJobId?: string;
  capacity: {
    cpu: number;
    memory: number;
  };
  availableCapacity: {
    cpu: number;
    memory: number;
  };
  lastHeartbeat: Date;
  registeredAt: Date;
}

export interface JobStats {
  total: number;
  pending: number;
  running: number;
  completed: number;
  failed: number;
}

export interface WorkerStats {
  total: number;
  idle: number;
  busy: number;
  offline: number;
}

