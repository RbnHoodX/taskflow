import { Job } from '../types';
import { formatDate, getStatusColor } from '../utils/format';

interface JobListProps {
  jobs: Job[];
  onCancelJob?: (id: string) => void;
}

export const JobList = ({ jobs, onCancelJob }: JobListProps) => {
  return (
    <div>
      <h2>Jobs ({jobs.length})</h2>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f5f5f5' }}>
              <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>ID</th>
              <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Name</th>
              <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Status</th>
              <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Priority</th>
              <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Worker</th>
              <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Created</th>
              <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '20px', textAlign: 'center' }}>
                  No jobs found
                </td>
              </tr>
            ) : (
              jobs.map((job) => (
                <tr key={job._id} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    {job._id?.substring(0, 8)}...
                  </td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    {job.name}
                  </td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        backgroundColor: getStatusColor(job.status),
                        color: 'white',
                        fontSize: '12px',
                      }}
                    >
                      {job.status}
                    </span>
                  </td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    {job.priority || 0}
                  </td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    {job.workerId || '-'}
                  </td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    {formatDate(job.createdAt)}
                  </td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    {job.status === 'pending' || job.status === 'running' ? (
                      <button
                        onClick={() => onCancelJob?.(job._id!)}
                        style={{
                          padding: '4px 8px',
                          backgroundColor: '#dc3545',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        Cancel
                      </button>
                    ) : (
                      '-'
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

