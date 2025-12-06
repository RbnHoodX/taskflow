import { useState } from 'react';
import { Job } from '../types';

interface JobFormProps {
  onSubmit: (jobData: Partial<Job>) => Promise<void>;
  onCancel?: () => void;
}

export const JobForm = ({ onSubmit, onCancel }: JobFormProps) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState(0);
  const [cpu, setCpu] = useState<number | undefined>();
  const [memory, setMemory] = useState<number | undefined>();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    await onSubmit({
      name: name.trim(),
      description: description.trim() || undefined,
      priority: priority || 0,
      resourceRequirements: cpu || memory ? {
        cpu: cpu || undefined,
        memory: memory || undefined,
      } : undefined,
    });

    // Reset form
    setName('');
    setDescription('');
    setPriority(0);
    setCpu(undefined);
    setMemory(undefined);
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '20px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
      <h3>Create New Job</h3>
      <div style={{ marginBottom: '10px' }}>
        <label>
          Job Name: *
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
          />
        </label>
      </div>
      <div style={{ marginBottom: '10px' }}>
        <label>
          Description:
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ width: '100%', padding: '8px', marginTop: '4px', minHeight: '60px' }}
          />
        </label>
      </div>
      <div style={{ marginBottom: '10px' }}>
        <label>
          Priority:
          <input
            type="number"
            value={priority}
            onChange={(e) => setPriority(parseInt(e.target.value) || 0)}
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
          />
        </label>
      </div>
      <div style={{ marginBottom: '10px', display: 'flex', gap: '10px' }}>
        <label style={{ flex: 1 }}>
          CPU Required:
          <input
            type="number"
            value={cpu || ''}
            onChange={(e) => setCpu(e.target.value ? parseFloat(e.target.value) : undefined)}
            min="0"
            step="0.1"
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
          />
        </label>
        <label style={{ flex: 1 }}>
          Memory Required (MB):
          <input
            type="number"
            value={memory || ''}
            onChange={(e) => setMemory(e.target.value ? parseFloat(e.target.value) : undefined)}
            min="0"
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
          />
        </label>
      </div>
      <div style={{ display: 'flex', gap: '10px' }}>
        <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Create Job
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} style={{ padding: '10px 20px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

