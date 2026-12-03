import { describe, it, expect } from 'vitest';
import { generateLayout, rowLabel } from '../../src/services/seat.service.ts';

describe('Seat layout (US-03)', () => {
  it('convierte el índice de fila a letra', () => {
    expect(rowLabel(0)).toBe('A');
    expect(rowLabel(25)).toBe('Z');
  });

  it('generate the complete grid with A1-style labels', () => {
    const seats = generateLayout(1, { rows: 3, seatsPerRow: 4 });
    expect(seats).toHaveLength(12);
    expect(seats[0]?.label).toBe('A1');
    expect(seats[11]?.label).toBe('C4');
  });

  it('mark accessible and disability-designated seats', () => {
    const seats = generateLayout(1, {
      rows: 2,
      seatsPerRow: 3,
      accessibleSeats: ['B1'],
      disabledSeats: ['A2'],
    });
    expect(seats.find((s) => s.label === 'B1')?.type).toBe('accessible');
    expect(seats.find((s) => s.label === 'A2')?.isActive).toBe(false);
  });

  it('rejects seats that are outside the grid, or that are both accessible and designated for people with disabilities', () => {
    expect(() => generateLayout(1, { rows: 2, seatsPerRow: 3, disabledSeats: ['C1'] })).toThrow(
      'Seats outside the layout: C1',
    );
    expect(() =>
      generateLayout(1, { rows: 2, seatsPerRow: 3, accessibleSeats: ['A1'], disabledSeats: ['A1'] }),
    ).toThrow('accessible and disabled');
  });
});
