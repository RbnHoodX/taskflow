import { Queue } from '../scheduler/Queue';
import { Job as JobModel } from '../models/Job';
import { JobStatus } from '../../../shared/types';

describe('Queue', () => {
  let queue: Queue;

  beforeEach(() => {
    queue = new Queue();
  });

  test('should enqueue a job', () => {
    const job = new JobModel({
      name: 'Test Job',
      status: JobStatus.PENDING,
    });
    queue.enqueue(job);
    expect(queue.size()).toBe(1);
  });

  test('should dequeue a job', () => {
    const job = new JobModel({
      name: 'Test Job',
      status: JobStatus.PENDING,
    });
    queue.enqueue(job);
    const dequeued = queue.dequeue();
    expect(dequeued).toBe(job);
    expect(queue.size()).toBe(0);
  });

  test('should return null when dequeuing empty queue', () => {
    const dequeued = queue.dequeue();
    expect(dequeued).toBeNull();
  });

  test('should peek at next job without removing it', () => {
    const job = new JobModel({
      name: 'Test Job',
      status: JobStatus.PENDING,
    });
    queue.enqueue(job);
    const peeked = queue.peek();
    expect(peeked).toBe(job);
    expect(queue.size()).toBe(1);
  });

  test('should check if queue is empty', () => {
    expect(queue.isEmpty()).toBe(true);
    const job = new JobModel({
      name: 'Test Job',
      status: JobStatus.PENDING,
    });
    queue.enqueue(job);
    expect(queue.isEmpty()).toBe(false);
  });

  test('should get queue size', () => {
    expect(queue.size()).toBe(0);
    for (let i = 0; i < 5; i++) {
      queue.enqueue(new JobModel({
        name: `Job ${i}`,
        status: JobStatus.PENDING,
      }));
    }
    expect(queue.size()).toBe(5);
  });
});

