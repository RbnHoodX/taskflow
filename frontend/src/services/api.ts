import axios from 'axios';
import { Job, Worker, JobStats, WorkerStats } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const jobService = {
  getAll: async (params?: { status?: string; limit?: number; offset?: number }) => {
    const response = await api.get<{ jobs: Job[]; total: number }>('/jobs', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<Job>(`/jobs/${id}`);
    return response.data;
  },

  create: async (jobData: Partial<Job>) => {
    const response = await api.post<Job>('/jobs', jobData);
    return response.data;
  },

  update: async (id: string, updates: Partial<Job>) => {
    const response = await api.patch<Job>(`/jobs/${id}`, updates);
    return response.data;
  },

  cancel: async (id: string) => {
    const response = await api.post<Job>(`/jobs/${id}/cancel`);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/jobs/${id}`);
  },
};

export const workerService = {
  getAll: async () => {
    const response = await api.get<Worker[]>('/workers');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<Worker>(`/workers/${id}`);
    return response.data;
  },

  register: async (workerId: string, capacity: { cpu: number; memory: number }) => {
    const response = await api.post<Worker>('/workers', { workerId, capacity });
    return response.data;
  },

  updateHeartbeat: async (id: string) => {
    await api.post(`/workers/${id}/heartbeat`);
  },
};

export const statsService = {
  getAll: async () => {
    const response = await api.get<{
      jobs: JobStats;
      workers: WorkerStats;
      queue: { size: number; pending: number };
    }>('/stats');
    return response.data;
  },

  getJobs: async () => {
    const response = await api.get<JobStats>('/stats/jobs');
    return response.data;
  },

  getWorkers: async () => {
    const response = await api.get<WorkerStats>('/stats/workers');
    return response.data;
  },
};

