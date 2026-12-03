import { describe, it, expect, beforeEach, vi } from 'vitest';
import { seatLockService } from '../src/services/seatLock.service';
import { activeLocksStore } from '../src/models/seatLock.model';

describe('US-04: Seat Lock Service', () => {
  beforeEach(() => {
    activeLocksStore.clear();
    vi.useFakeTimers();
  });

  it('debe bloquear asientos por 10 minutos (600 segundos)', () => {
    const res = seatLockService.lockSeats('func-1', ['A1', 'A2'], 'user-1');
    expect(res.lockedSeats).toEqual(['A1', 'A2']);
    expect(res.remainingSeconds).toBe(600);
    expect(seatLockService.getActiveLocksByShowtime('func-1')).toHaveLength(2);
  });

  it('debe impedir que otro usuario bloquee un asiento ya reservado', () => {
    seatLockService.lockSeats('func-1', ['A1'], 'user-1');
    expect(() => {
      seatLockService.lockSeats('func-1', ['A1'], 'user-2');
    }).toThrow('ya está reservado temporalmente');
  });

  it('debe impedir bloquear más de 8 asientos por sesión', () => {
    const nineSeats = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9'];
    expect(() => {
      seatLockService.lockSeats('func-1', nineSeats, 'user-1');
    }).toThrow('Límite excedido');
  });

  it('debe liberar automáticamente los asientos tras 10 minutos', () => {
    seatLockService.lockSeats('func-1', ['B1'], 'user-1');
    expect(seatLockService.getActiveLocksByShowtime('func-1')).toHaveLength(1);

    // Avanzar el reloj 10 minutos y 1 segundo
    vi.advanceTimersByTime(600 * 1000 + 1000);

    expect(seatLockService.getActiveLocksByShowtime('func-1')).toHaveLength(0);
    expect(seatLockService.validateLockForPayment('func-1', ['B1'], 'user-1')).toBe(false);
  });

  it('debe liberar manualmente los asientos al cancelar', () => {
    seatLockService.lockSeats('func-1', ['C1', 'C2'], 'user-1');
    seatLockService.releaseSeats('func-1', ['C1'], 'user-1');

    const remaining = seatLockService.getActiveLocksByShowtime('func-1');
    expect(remaining).toHaveLength(1);
    expect(remaining[0].seatId).toBe('C2');
  });
});