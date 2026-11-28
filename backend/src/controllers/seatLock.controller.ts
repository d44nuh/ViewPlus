import type { Request, Response } from 'express';
import { seatLockService, seatEventsEmitter } from '../services/seatLock.service.js';

export class SeatLockController {
  // POST /api/seat-locks/lock
  public lockSeats = (req: Request, res: Response) => {
    try {
      const { showtimeId, seatIds, sessionId } = req.body;
      const result = seatLockService.lockSeats(showtimeId, seatIds, sessionId);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      return res.status(409).json({
        success: false,
        message: error.message || 'No se pudieron bloquear los asientos.',
      });
    }
  };

  // POST /api/seat-locks/release
  public releaseSeats = (req: Request, res: Response) => {
    try {
      const { showtimeId, seatIds, sessionId } = req.body;
      seatLockService.releaseSeats(showtimeId, seatIds, sessionId);
      return res.status(200).json({
        success: true,
        message: 'Asientos liberados correctamente.',
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  // POST /api/seat-locks/validate-payment
  public validatePaymentHold = (req: Request, res: Response) => {
    const { showtimeId, seatIds, sessionId } = req.body;
    const isValid = seatLockService.validateLockForPayment(showtimeId, seatIds, sessionId);

    if (!isValid) {
      return res.status(410).json({
        success: false,
        message: 'El tiempo de reserva de 10 minutos ha expirado. Selecciona tus asientos nuevamente.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Reserva activa y válida para procesar pago.',
    });
  };

  // GET /api/seat-locks/:showtimeId
  public getShowtimeLocks = (req: Request, res: Response) => {
    const showtimeId = req.params.showtimeId as string;
    const locks = seatLockService.getActiveLocksByShowtime(showtimeId);
    return res.status(200).json({
      success: true,
      data: locks,
    });
  };

  // GET /api/seat-locks/:showtimeId/stream (Server-Sent Events para tiempo real)
  public streamShowtimeSeats = (req: Request, res: Response) => {
    const showtimeId = req.params.showtimeId as string;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    // Enviar estado inicial al conectarse
    const initialLocks = seatLockService.getActiveLocksByShowtime(showtimeId);
    res.write(`data: ${JSON.stringify({ type: 'INITIAL_STATE', locks: initialLocks })}\n\n`);

    const onSeatUpdate = (payload: any) => {
      res.write(`data: ${JSON.stringify({ type: 'SEAT_UPDATE', ...payload })}\n\n`);
    };

    const eventName = `showtime:${showtimeId}`;
    seatEventsEmitter.on(eventName, onSeatUpdate);

    // Limpiar listener cuando el cliente cierra la pestaña o navega fuera
    req.on('close', () => {
      seatEventsEmitter.off(eventName, onSeatUpdate);
      res.end();
    });
  };
}

export const seatLockController = new SeatLockController();