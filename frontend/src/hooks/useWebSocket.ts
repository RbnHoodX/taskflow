import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Job, Worker } from '../types';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

export const useWebSocket = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);

  useEffect(() => {
    const newSocket = io(SOCKET_URL);

    newSocket.on('connect', () => {
      setConnected(true);
      newSocket.emit('subscribe:jobs');
      newSocket.emit('subscribe:workers');
    });

    newSocket.on('disconnect', () => {
      setConnected(false);
    });

    newSocket.on('jobs:update', (data: Job[]) => {
      setJobs(data);
    });

    newSocket.on('job:update', (job: Job) => {
      setJobs((prev) => {
        const index = prev.findIndex((j) => j._id === job._id);
        if (index !== -1) {
          const updated = [...prev];
          updated[index] = job;
          return updated;
        }
        return [job, ...prev];
      });
    });

    newSocket.on('job:created', (job: Job) => {
      setJobs((prev) => [job, ...prev]);
    });

    newSocket.on('workers:update', (data: Worker[]) => {
      setWorkers(data);
    });

    newSocket.on('worker:update', (worker: Worker) => {
      setWorkers((prev) => {
        const index = prev.findIndex((w) => w._id === worker._id);
        if (index !== -1) {
          const updated = [...prev];
          updated[index] = worker;
          return updated;
        }
        return [...prev, worker];
      });
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  return { socket, connected, jobs, workers };
};

