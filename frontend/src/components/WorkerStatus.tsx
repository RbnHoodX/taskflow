import { Worker } from '../types';
import { formatDate } from '../utils/format';

interface WorkerStatusProps {
  workers: Worker[];
}

export const WorkerStatus = ({ workers }: WorkerStatusProps) => {
  return (
    <div>
      <h2>Workers ({workers.length})</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px', marginTop: '10px' }}>
        {workers.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center' }}>No workers registered</div>
        ) : (
          workers.map((worker) => (
            <div
              key={worker._id}
              style={{
                padding: '15px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                backgroundColor: worker.status === 'idle' ? '#d4edda' : worker.status === 'busy' ? '#fff3cd' : '#f8d7da',
              }}
            >
              <h3 style={{ margin: '0 0 10px 0' }}>{worker.workerId}</h3>
              <div style={{ marginBottom: '5px' }}>
                <strong>Status:</strong> {worker.status}
              </div>
              <div style={{ marginBottom: '5px' }}>
                <strong>Current Job:</strong> {worker.currentJobId || 'None'}
              </div>
              <div style={{ marginBottom: '5px' }}>
                <strong>Capacity:</strong> CPU: {worker.capacity.cpu}, Memory: {worker.capacity.memory}MB
              </div>
              <div style={{ marginBottom: '5px' }}>
                <strong>Available:</strong> CPU: {worker.availableCapacity.cpu}, Memory: {worker.availableCapacity.memory}MB
              </div>
              <div style={{ fontSize: '12px', color: '#666' }}>
                Last heartbeat: {formatDate(worker.lastHeartbeat)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

