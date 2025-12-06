import mongoose, { Schema, Document } from 'mongoose';
import { JobStatus } from '../../../shared/types';

export interface IJob extends Document {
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

const JobSchema = new Schema<IJob>({
  name: { type: String, required: true },
  description: { type: String },
  status: {
    type: String,
    enum: Object.values(JobStatus),
    default: JobStatus.PENDING,
    required: true,
  },
  priority: { type: Number, default: 0 },
  deadline: { type: Date },
  createdAt: { type: Date, default: Date.now },
  startedAt: { type: Date },
  completedAt: { type: Date },
  failedAt: { type: Date },
  error: { type: String },
  result: { type: Schema.Types.Mixed },
  workerId: { type: String },
  dependencies: [{ type: String }],
  resourceRequirements: {
    cpu: { type: Number },
    memory: { type: Number },
  },
  retryCount: { type: Number, default: 0 },
  maxRetries: { type: Number, default: 0 },
});

JobSchema.index({ status: 1, priority: -1 });
JobSchema.index({ workerId: 1 });
JobSchema.index({ createdAt: -1 });

export const Job = mongoose.model<IJob>('Job', JobSchema);

