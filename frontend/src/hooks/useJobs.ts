import { useState, useEffect } from 'react';
import { jobService } from '../services/api';
import { Job } from '../types';

export const useJobs = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = async (params?: { status?: string; limit?: number; offset?: number }) => {
    try {
      setLoading(true);
      const data = await jobService.getAll(params);
      setJobs(data.jobs);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const createJob = async (jobData: Partial<Job>) => {
    try {
      const newJob = await jobService.create(jobData);
      setJobs((prev) => [newJob, ...prev]);
      return newJob;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create job');
      throw err;
    }
  };

  const cancelJob = async (id: string) => {
    try {
      const updatedJob = await jobService.cancel(id);
      setJobs((prev) =>
        prev.map((job) => (job._id === id ? updatedJob : job))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel job');
      throw err;
    }
  };

  return {
    jobs,
    loading,
    error,
    fetchJobs,
    createJob,
    cancelJob,
  };
};

