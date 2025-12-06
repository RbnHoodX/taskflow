import mongoose, { Schema, Document } from 'mongoose';
import { WorkerStatus } from '../../../shared/types';

export interface IWorker extends Document {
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

const WorkerSchema = new Schema<IWorker>({
  workerId: { type: String, required: true, unique: true },
  status: {
    type: String,
    enum: Object.values(WorkerStatus),
    default: WorkerStatus.IDLE,
    required: true,
  },
  currentJobId: { type: String },
  capacity: {
    cpu: { type: Number, required: true },
    memory: { type: Number, required: true },
  },
  availableCapacity: {
    cpu: { type: Number, required: true },
    memory: { type: Number, required: true },
  },
  lastHeartbeat: { type: Date, default: Date.now },
  registeredAt: { type: Date, default: Date.now },
});

WorkerSchema.index({ status: 1 });
WorkerSchema.index({ lastHeartbeat: 1 });

export const Worker = mongoose.model<IWorker>('Worker', WorkerSchema);

