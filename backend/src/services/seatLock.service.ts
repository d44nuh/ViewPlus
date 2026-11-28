import { EventEmitter } from 'events';
import { activeLocksStore, type SeatHold } from '../models/seatLock.model.js';
import type { SeatLockResponseDTO } from '../dtos/seatLock.dto.js';

const LOCK_DURATION_MS = 10 * 60 * 1000; // 10 minutos (600 segundos)
const MAX_SEATS_PER_SESSION = 8;

// Emisor de eventos para sincronizar clientes en tiempo real (SSE o Socket.io)
export const seatEventsEmitter = new EventEmitter();

export class SeatLockService {
  private getLockKey(showtimeId: string, seatId: string): string {
    return `${showtimeId}:${seatId}`;
  }

  /**
   * Bloquea uno o más asientos para una función específica.
   */
  public lockSeats(showtimeId: string, seatIds: string[], sessionId: string): SeatLockResponseDTO {
    const now = Date.now();

    // 1. Verificar cuántos asientos ya tiene bloqueados esta sesión en esta función
    let currentSessionSeats = 0;
    for (const hold of activeLocksStore.values()) {
      if (hold.showtimeId === showtimeId && hold.sessionId === sessionId && hold.expiresAt > now) {
        if (!seatIds.includes(hold.seatId)) {
          currentSessionSeats++;
        }
      }
    }

    if (currentSessionSeats + seatIds.length > MAX_SEATS_PER_SESSION) {
      throw new Error(`Límite excedido: Solo puedes tener hasta ${MAX_SEATS_PER_SESSION} asientos bloqueados.`);
    }

    // 2. Verificar disponibilidad (ninguno de los asientos solicitados puede estar bloqueado por otra sesión)
    for (const seatId of seatIds) {
      const key = this.getLockKey(showtimeId, seatId);
      const existingHold = activeLocksStore.get(key);

      if (existingHold && existingHold.expiresAt > now && existingHold.sessionId !== sessionId) {
        throw new Error(`El asiento ${seatId} ya está reservado temporalmente por otro usuario.`);
      }
    }

    // 3. Aplicar o renovar bloqueo por 10 minutos
    const expiresAt = now + LOCK_DURATION_MS;

    for (const seatId of seatIds) {
      const key = this.getLockKey(showtimeId, seatId);
      const existingHold = activeLocksStore.get(key);

      if (existingHold) {
        clearTimeout(existingHold.timeoutId);
      }

      const timeoutId = setTimeout(() => {
        this.releaseExpiredSeat(showtimeId, seatId);
      }, LOCK_DURATION_MS);

      const newHold: SeatHold = {
        showtimeId,
        seatId,
        sessionId,
        expiresAt,
        timeoutId,
      };

      activeLocksStore.set(key, newHold);
    }

    // Notificar a todos los clientes viendo el mapa de esta función
    this.broadcastSeatUpdate(showtimeId, seatIds, 'LOCKED', sessionId, expiresAt);

    return {
      showtimeId,
      lockedSeats: seatIds,
      expiresAt,
      remainingSeconds: 600,
    };
  }

  /**
   * Liberación manual cuando el usuario deselecciona un asiento o abandona el flujo.
   */
  public releaseSeats(showtimeId: string, seatIds: string[], sessionId: string): void {
    const released: string[] = [];

    for (const seatId of seatIds) {
      const key = this.getLockKey(showtimeId, seatId);
      const existingHold = activeLocksStore.get(key);

      if (existingHold && existingHold.sessionId === sessionId) {
        clearTimeout(existingHold.timeoutId);
        activeLocksStore.delete(key);
        released.push(seatId);
      }
    }

    if (released.length > 0) {
      this.broadcastSeatUpdate(showtimeId, released, 'AVAILABLE');
    }
  }

  /**
   * Valida que el bloqueo siga activo antes de iniciar la pasarela de pago (US-05).
   */
  public validateLockForPayment(showtimeId: string, seatIds: string[], sessionId: string): boolean {
    const now = Date.now();

    for (const seatId of seatIds) {
      const key = this.getLockKey(showtimeId, seatId);
      const hold = activeLocksStore.get(key);

      if (!hold || hold.sessionId !== sessionId || hold.expiresAt <= now) {
        return false; // El bloqueo expiró o pertenece a otro usuario
      }
    }

    return true;
  }

  /**
   * Convierte el bloqueo temporal en compra permanente (llamado desde US-05 tras pago exitoso).
   */
  public confirmPermanentBooking(showtimeId: string, seatIds: string[], sessionId: string): void {
    if (!this.validateLockForPayment(showtimeId, seatIds, sessionId)) {
      throw new Error('El tiempo de reserva expiró. Por favor selecciona tus asientos nuevamente.');
    }

    for (const seatId of seatIds) {
      const key = this.getLockKey(showtimeId, seatId);
      const hold = activeLocksStore.get(key);
      if (hold) {
        clearTimeout(hold.timeoutId);
        activeLocksStore.delete(key);
      }
    }

    // Aquí se llamaría al repositorio/modelo de BD de US-03/US-05 para marcarlos como SOLD
    this.broadcastSeatUpdate(showtimeId, seatIds, 'SOLD');
  }

  /**
   * Ejecutado automáticamente al cumplirse los 600 segundos.
   */
  private releaseExpiredSeat(showtimeId: string, seatId: string): void {
    const key = this.getLockKey(showtimeId, seatId);
    if (activeLocksStore.has(key)) {
      activeLocksStore.delete(key);
      this.broadcastSeatUpdate(showtimeId, [seatId], 'EXPIRED');
    }
  }

  /**
   * Obtiene los asientos bloqueados actualmente para sincronizar el mapa al cargar (US-03).
   */
  public getActiveLocksByShowtime(showtimeId: string) {
    const now = Date.now();
    const locks: Array<{ seatId: string; sessionId: string; expiresAt: number }> = [];

    for (const hold of activeLocksStore.values()) {
      if (hold.showtimeId === showtimeId && hold.expiresAt > now) {
        locks.push({
          seatId: hold.seatId,
          sessionId: hold.sessionId,
          expiresAt: hold.expiresAt,
        });
      }
    }
    return locks;
  }

  private broadcastSeatUpdate(
    showtimeId: string,
    seatIds: string[],
    status: 'LOCKED' | 'AVAILABLE' | 'EXPIRED' | 'SOLD',
    sessionId?: string,
    expiresAt?: number
  ) {
    seatEventsEmitter.emit(`showtime:${showtimeId}`, {
      showtimeId,
      seatIds,
      status,
      sessionId,
      expiresAt,
      timestamp: Date.now(),
    });
  }
}

export const seatLockService = new SeatLockService();