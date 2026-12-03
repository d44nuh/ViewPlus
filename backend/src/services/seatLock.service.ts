import { EventEmitter } from 'events';
import { Op, UniqueConstraintError } from 'sequelize';
import type { Transaction } from 'sequelize';
import { sequelize } from '../config/database.ts';
import { Seat, SeatLock, Showtime } from '../models/index.ts';
import type { SeatLockResponseDTO } from '../dtos/seatLock.dto.ts';
import { HttpError } from './http.error.ts';

export const LOCK_DURATION_MS = 10 * 60 * 1000; // 10 minutos (600 segundos)
export const MAX_SEATS_PER_USER = 8;
export const SWEEP_INTERVAL_MS = 30 * 1000;

export type SeatEventStatus = 'LOCKED' | 'AVAILABLE' | 'EXPIRED' | 'SOLD';

export interface ActiveSeatLock {
  seatId: string;
  userId: number;
  expiresAt: number;
}

// Event emitter to synchronize clients in real time (SSE).
export const seatEventsEmitter = new EventEmitter();
seatEventsEmitter.setMaxListeners(0); // un listener por cliente conectado al stream

export class SeatLockService {
  private sweeper: NodeJS.Timeout | null = null;

  /**
  * Locks seats for a showtime for the authenticated user.
  * The lock owner is the user from the JWT (previously, it was a sessionId sent
  * by the client, which allowed anyone to release or pay for someone else's seats).
  */
  public async lockSeats(
    showtimeId: number,
    seatIds: string[],
    userId: number,
  ): Promise<SeatLockResponseDTO> {
    const labels = [...new Set(seatIds)];
    await this.assertSeatsCanBeSold(showtimeId, labels);

    const now = new Date();
    let expiresAt: Date;

    try {
      expiresAt = await sequelize.transaction(async (transaction) => {
        await this.deleteExpired(showtimeId, labels, now, transaction);

        const userLocks = await SeatLock.findAll({
          where: { showtimeId, userId, expiresAt: { [Op.gt]: now } },
          transaction,
        });
        const alreadyMine = new Set(userLocks.map((lock) => lock.seatLabel));
        const newLabels = labels.filter((label) => !alreadyMine.has(label));

        if (userLocks.length + newLabels.length > MAX_SEATS_PER_USER) {
          throw new HttpError(
            409,
            `Límite excedido: Solo puedes tener hasta ${MAX_SEATS_PER_USER} asientos bloqueados.`,
          );
        }

        const takenByOthers = await SeatLock.findAll({
          where: {
            showtimeId,
            seatLabel: { [Op.in]: newLabels },
            userId: { [Op.ne]: userId },
            expiresAt: { [Op.gt]: now },
          },
          transaction,
        });
        if (takenByOthers.length > 0) {
          throw new HttpError(
            409,
            `El asiento ${takenByOthers[0]!.seatLabel} ya está reservado temporalmente por otro usuario.`,
          );
        }

        // The 10-minute timer starts when the user locks their first seat in
        // this function; adding more seats does not reset the timer (previously,
        // it was renewed, allowing users to hold seats indefinitely).
        const lockExpiry =
          userLocks.length > 0
            ? new Date(Math.min(...userLocks.map((lock) => lock.expiresAt.getTime())))
            : new Date(now.getTime() + LOCK_DURATION_MS);

        await SeatLock.bulkCreate(
          newLabels.map((seatLabel) => ({
            showtimeId,
            seatLabel,
            userId,
            expiresAt: lockExpiry,
          })),
          { transaction },
        );
        return lockExpiry;
      });
    } catch (error) {
      // Two users attempting to lock the same seat at the same time: the first one wins.
      if (error instanceof UniqueConstraintError) {
        throw new HttpError(409, 'Uno de los asientos acaba de ser reservado por otro usuario.');
      }
      throw error;
    }

    this.broadcast(showtimeId, labels, 'LOCKED', expiresAt.getTime());

    return {
      showtimeId,
      lockedSeats: labels,
      expiresAt: expiresAt.getTime(),
      remainingSeconds: Math.max(0, Math.round((expiresAt.getTime() - Date.now()) / 1000)),
    };
  }

  // Manual release when the user deselects a seat or abandons the flow.
  public async releaseSeats(showtimeId: number, seatIds: string[], userId: number): Promise<string[]> {
    const labels = [...new Set(seatIds)];
    const locks = await SeatLock.findAll({
      where: { showtimeId, userId, seatLabel: { [Op.in]: labels } },
    });
    if (locks.length === 0) {
      return [];
    }
    await SeatLock.destroy({ where: { id: { [Op.in]: locks.map((lock) => lock.id) } } });

    const released = locks.map((lock) => lock.seatLabel);
    this.broadcast(showtimeId, released, 'AVAILABLE');
    return released;
  }

  /**
  * Validates that ALL seats are still locked by the user (before payment).
  * Returns the nearest expiration time or null if any lock is no longer valid.
  */
  public async getValidLockExpiry(
    showtimeId: number,
    seatIds: string[],
    userId: number,
    transaction?: Transaction,
  ): Promise<Date | null> {
    const labels = [...new Set(seatIds)];
    const locks = await SeatLock.findAll({
      where: {
        showtimeId,
        userId,
        seatLabel: { [Op.in]: labels },
        expiresAt: { [Op.gt]: new Date() },
      },
      ...(transaction ? { transaction } : {}),
    });
    if (locks.length !== labels.length) {
      return null;
    }
    return new Date(Math.min(...locks.map((lock) => lock.expiresAt.getTime())));
  }

  // For US-05: locks are removed within the transaction once payment is confirmed.
  public async removeLocksForSale(
    showtimeId: number,
    seatIds: string[],
    transaction: Transaction,
  ): Promise<void> {
    await SeatLock.destroy({
      where: { showtimeId, seatLabel: { [Op.in]: seatIds } },
      transaction,
    });
  }

  // Active locks to synchronize the map on load (US-03).
  public async getActiveLocks(showtimeId: number): Promise<ActiveSeatLock[]> {
    const locks = await SeatLock.findAll({
      where: { showtimeId, expiresAt: { [Op.gt]: new Date() } },
    });
    return locks.map((lock) => ({
      seatId: lock.seatLabel,
      userId: lock.userId,
      expiresAt: lock.expiresAt.getTime(),
    }));
  }

  // Deletes expired locks and notifies connected clients.
  public async releaseExpiredLocks(): Promise<number> {
    const expired = await SeatLock.findAll({
      where: { expiresAt: { [Op.lte]: new Date() } },
    });
    if (expired.length === 0) {
      return 0;
    }
    await SeatLock.destroy({ where: { id: { [Op.in]: expired.map((lock) => lock.id) } } });

    const byShowtime = new Map<number, string[]>();
    for (const lock of expired) {
      const list = byShowtime.get(lock.showtimeId) ?? [];
      list.push(lock.seatLabel);
      byShowtime.set(lock.showtimeId, list);
    }
    for (const [showtimeId, labels] of byShowtime) {
      this.broadcast(showtimeId, labels, 'EXPIRED');
    }
    return expired.length;
  }

  public startSweeper(): void {
    if (this.sweeper) return;
    this.sweeper = setInterval(() => {
      this.releaseExpiredLocks().catch((error) =>
        console.error('[SeatLock] Error releasing expired locks:', error),
      );
    }, SWEEP_INTERVAL_MS);
    this.sweeper.unref();
  }

  public stopSweeper(): void {
    if (this.sweeper) {
      clearInterval(this.sweeper);
      this.sweeper = null;
    }
  }

  public broadcast(
    showtimeId: number,
    seatIds: string[],
    status: SeatEventStatus,
    expiresAt?: number,
  ): void {
    seatEventsEmitter.emit(`showtime:${showtimeId}`, {
      showtimeId,
      seatIds,
      status,
      expiresAt,
      timestamp: Date.now(),
    });
  }

  // The function must exist, have not started yet, and the seats must exist
  // and be active (arbitrary text is not accepted).
  private async assertSeatsCanBeSold(showtimeId: number, labels: string[]): Promise<void> {
    const showtime = await Showtime.findByPk(showtimeId);
    if (!showtime) {
      throw new HttpError(404, 'La función de cine seleccionada no existe.');
    }
    if (showtime.startTime <= new Date()) {
      throw new HttpError(409, 'La función ya comenzó.');
    }

    const seats = await Seat.findAll({
      where: { auditoriumId: showtime.auditoriumId, label: { [Op.in]: labels } },
    });
    const valid = new Set(seats.filter((seat) => seat.isActive).map((seat) => seat.label));
    const invalid = labels.filter((label) => !valid.has(label));
    if (invalid.length > 0) {
      throw new HttpError(400, `Asientos inexistentes o no disponibles: ${invalid.join(', ')}`);
    }

  }

  private async deleteExpired(
    showtimeId: number,
    labels: string[],
    now: Date,
    transaction: Transaction,
  ): Promise<void> {
    const expired = await SeatLock.findAll({
      where: { showtimeId, seatLabel: { [Op.in]: labels }, expiresAt: { [Op.lte]: now } },
      transaction,
    });
    if (expired.length > 0) {
      await SeatLock.destroy({
        where: { id: { [Op.in]: expired.map((lock) => lock.id) } },
        transaction,
      });
    }
  }
}

export const seatLockService = new SeatLockService();
