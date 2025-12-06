import { describe, it, expect } from 'vitest';
import { formatDate, formatDuration, getStatusColor } from '../utils/format';

describe('format utilities', () => {
  describe('formatDate', () => {
    it('should format a date string', () => {
      const date = '2024-01-01T00:00:00Z';
      const formatted = formatDate(date);
      expect(formatted).toBeTruthy();
      expect(typeof formatted).toBe('string');
    });

    it('should format a Date object', () => {
      const date = new Date('2024-01-01T00:00:00Z');
      const formatted = formatDate(date);
      expect(formatted).toBeTruthy();
    });

    it('should return "-" for undefined', () => {
      expect(formatDate(undefined)).toBe('-');
    });
  });

  describe('formatDuration', () => {
    it('should format duration between dates', () => {
      const start = new Date('2024-01-01T00:00:00Z');
      const end = new Date('2024-01-01T00:00:05Z');
      const duration = formatDuration(start, end);
      expect(duration).toBe('5s');
    });

    it('should return "-" for missing dates', () => {
      expect(formatDuration(undefined, undefined)).toBe('-');
    });
  });

  describe('getStatusColor', () => {
    it('should return correct color for pending', () => {
      expect(getStatusColor('pending')).toBe('yellow');
    });

    it('should return correct color for running', () => {
      expect(getStatusColor('running')).toBe('blue');
    });

    it('should return correct color for completed', () => {
      expect(getStatusColor('completed')).toBe('green');
    });

    it('should return correct color for failed', () => {
      expect(getStatusColor('failed')).toBe('red');
    });

    it('should return gray for unknown status', () => {
      expect(getStatusColor('unknown')).toBe('gray');
    });
  });
});

