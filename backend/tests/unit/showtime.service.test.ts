import { describe, it, expect } from 'vitest';
import { calculateEndTime, CLEANING_BUFFER_MINUTES } from '../../src/services/showtime.service.ts';

describe('Showtime (US-07)', () => {
  it('calculates endTime by adding the duration and cleaning buffer time', () => {
    const startTime = new Date('2026-12-01T18:00:00.000Z');
    const endTime = calculateEndTime(startTime, 120);
    const expected = new Date(startTime.getTime() + (120 + CLEANING_BUFFER_MINUTES) * 60000);
    expect(endTime).toEqual(expected);
  });
});
