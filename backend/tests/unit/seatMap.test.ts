import { describe, it, expect } from 'vitest';
import { buildSeatMap, type SeatInput } from '../../src/services/seatMap.service.ts';

const seat = (row: string, number: number, extra: Partial<SeatInput> = {}): SeatInput => ({
  id: row.charCodeAt(0) * 100 + number,
  row,
  number,
  label: `${row}${number}`,
  type: 'standard',
  isActive: true,
  ...extra,
});

describe('Seat map (US-03)', () => {
  it('group by row and calculate the status of each seat', () => {
    const { rows, summary } = buildSeatMap(
      [seat('B', 2), seat('A', 2, { isActive: false }), seat('A', 1), seat('B', 1), seat('A', 3)],
      ['B1'],
      [
        { seatId: 'A3', userId: 99, expiresAt: Date.now() + 1000 },
        { seatId: 'B2', userId: 7, expiresAt: Date.now() + 1000 },
      ],
      7,
    );

    expect(rows.map((r) => r.row)).toEqual(['A', 'B']);
    expect(rows[0]?.seats.map((s) => `${s.label}:${s.status}`)).toEqual([
      'A1:AVAILABLE',
      'A2:UNAVAILABLE',
      'A3:LOCKED',
    ]);
    expect(rows[1]?.seats.map((s) => `${s.label}:${s.status}`)).toEqual(['B1:SOLD', 'B2:SELECTED']);
    expect(summary).toEqual({ total: 5, available: 1, locked: 1, selected: 1, sold: 1, unavailable: 1 });
  });

  it('a sold seat takes precedence over a blocked seat.', () => {
    const { rows } = buildSeatMap([seat('A', 1)], ['A1'], [{ seatId: 'A1', userId: 1, expiresAt: 0 }]);
    expect(rows[0]?.seats[0]?.status).toBe('SOLD');
  });

  it('without an authenticated user, all locks appear as LOCKED.', () => {
    const { rows } = buildSeatMap([seat('A', 1)], [], [{ seatId: 'A1', userId: 1, expiresAt: 0 }]);
    expect(rows[0]?.seats[0]?.status).toBe('LOCKED');
  });
});
