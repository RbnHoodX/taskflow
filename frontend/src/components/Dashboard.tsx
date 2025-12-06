import { useState, useEffect } from 'react';
import { statsService } from '../services/api';
import { JobStats, WorkerStats } from '../types';
import { JobForm } from './JobForm';
import { JobList } from './JobList';
import { WorkerStatus } from './WorkerStatus';
import { useWebSocket } from '../hooks/useWebSocket';
import { useJobs } from '../hooks/useJobs';

export const Dashboard = () => {
  const [stats, setStats] = useState<{
    jobs: JobStats;
    workers: WorkerStats;
    queue: { size: number; pending: number };
  } | null>(null);
  const { socket, connected, jobs: wsJobs, workers: wsWorkers } = useWebSocket();
  const { jobs: apiJobs, createJob, cancelJob } = useJobs();

  // Use WebSocket data if available, otherwise fall back to API data
  const jobs = wsJobs.length > 0 ? wsJobs : apiJobs;
  const workers = wsWorkers;

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await statsService.getAll();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const handleCreateJob = async (jobData: any) => {
    await createJob(jobData);
  };

  const handleCancelJob = async (id: string) => {
    await cancelJob(id);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
      <h1>TaskFlow - Distributed Task Queue</h1>
      <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: connected ? '#d4edda' : '#f8d7da', borderRadius: '4px' }}>
        WebSocket: {connected ? 'Connected' : 'Disconnected'}
      </div>

      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '30px' }}>
          <div style={{ padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
            <h3 style={{ margin: '0 0 10px 0' }}>Jobs</h3>
            <div>Total: {stats.jobs.total}</div>
            <div>Pending: {stats.jobs.pending}</div>
            <div>Running: {stats.jobs.running}</div>
            <div>Completed: {stats.jobs.completed}</div>
            <div>Failed: {stats.jobs.failed}</div>
          </div>
          <div style={{ padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
            <h3 style={{ margin: '0 0 10px 0' }}>Workers</h3>
            <div>Total: {stats.workers.total}</div>
            <div>Idle: {stats.workers.idle}</div>
            <div>Busy: {stats.workers.busy}</div>
            <div>Offline: {stats.workers.offline}</div>
          </div>
          <div style={{ padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
            <h3 style={{ margin: '0 0 10px 0' }}>Queue</h3>
            <div>Size: {stats.queue.size}</div>
            <div>Pending: {stats.queue.pending}</div>
          </div>
        </div>
      )}

      <JobForm onSubmit={handleCreateJob} />
      <JobList jobs={jobs} onCancelJob={handleCancelJob} />
      <div style={{ marginTop: '30px' }}>
        <WorkerStatus workers={workers} />
      </div>
    </div>
  );
};

