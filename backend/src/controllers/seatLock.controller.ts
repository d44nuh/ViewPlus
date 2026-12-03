import type { Request, Response } from 'express';
import { sendError } from '../services/http.error.ts';
import { seatEventsEmitter, seatLockService } from '../services/seatLock.service.ts';

export class SeatLockController {
  // POST /api/seat-locks/lock
  public lockSeats = async (req: Request, res: Response): Promise<void> => {
    try {
      const { showtimeId, seatIds } = req.body;
      const result = await seatLockService.lockSeats(showtimeId, seatIds, req.user!.id);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      sendError(res, error);
    }
  };

  // POST /api/seat-locks/release
  public releaseSeats = async (req: Request, res: Response): Promise<void> => {
    try {
      const { showtimeId, seatIds } = req.body;
      const released = await seatLockService.releaseSeats(showtimeId, seatIds, req.user!.id);
      res.status(200).json({
        success: true,
        message: 'Asientos liberados correctamente.',
        data: { releasedSeats: released },
      });
    } catch (error) {
      sendError(res, error);
    }
  };

  // POST /api/seat-locks/validate-payment
  public validatePaymentHold = async (req: Request, res: Response): Promise<void> => {
    try {
      const { showtimeId, seatIds } = req.body;
      const expiresAt = await seatLockService.getValidLockExpiry(
        showtimeId,
        seatIds,
        req.user!.id,
      );
      if (!expiresAt) {
        res.status(410).json({
          success: false,
          message:
            'El tiempo de reserva de 10 minutos ha expirado. Selecciona tus asientos nuevamente.',
        });
        return;
      }
      res.status(200).json({
        success: true,
        message: 'Reserva activa y válida para procesar pago.',
        data: { expiresAt: expiresAt.getTime() },
      });
    } catch (error) {
      sendError(res, error);
    }
  };

  // GET /api/seat-locks/:showtimeId (Public: does not reveal which user created the lock.)
  public getShowtimeLocks = async (req: Request, res: Response): Promise<void> => {
    try {
      const locks = await seatLockService.getActiveLocks(Number(req.params.showtimeId));
      res.status(200).json({
        success: true,
        data: locks.map(({ seatId, expiresAt }) => ({ seatId, expiresAt })),
      });
    } catch (error) {
      sendError(res, error);
    }
  };

  // GET /api/seat-locks/:showtimeId/stream (Server-Sent Events in real time)
  public streamShowtimeSeats = async (req: Request, res: Response): Promise<void> => {
    const showtimeId = Number(req.params.showtimeId);

    let initialLocks;
    try {
      initialLocks = await seatLockService.getActiveLocks(showtimeId);
    } catch (error) {
      sendError(res, error);
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    // Estado inicial al conectarse
    const locks = initialLocks.map(({ seatId, expiresAt }) => ({ seatId, expiresAt }));
    res.write(`data: ${JSON.stringify({ type: 'INITIAL_STATE', locks })}\n\n`);

    const onSeatUpdate = (payload: unknown) => {
      res.write(`data: ${JSON.stringify({ type: 'SEAT_UPDATE', ...(payload as object) })}\n\n`);
    };

    const eventName = `showtime:${showtimeId}`;
    seatEventsEmitter.on(eventName, onSeatUpdate);

    // Clean up the listener when the client closes the tab or navigates away.
    req.on('close', () => {
      seatEventsEmitter.off(eventName, onSeatUpdate);
      res.end();
    });
  };
}

export const seatLockController = new SeatLockController();
