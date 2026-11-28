import type { Request, Response, NextFunction } from 'express';

export const validateSeatLockRequest = (req: Request, res: Response, next: NextFunction) => {
  const { showtimeId, seatIds, sessionId } = req.body;

  if (!showtimeId || typeof showtimeId !== 'string') {
    return res.status(400).json({ message: 'El showtimeId es obligatorio y debe ser texto.' });
  }

  if (!sessionId || typeof sessionId !== 'string') {
    return res.status(400).json({ message: 'El sessionId es obligatorio.' });
  }

  if (!Array.isArray(seatIds) || seatIds.length === 0) {
    return res.status(400).json({ message: 'Debes seleccionar al menos un asiento.' });
  }

  if (seatIds.length > 8) {
    return res.status(400).json({ 
      message: 'Regla de negocio: Solo se pueden bloquear un máximo de 8 asientos por sesión.' 
    });
  }

  next();
};