import { Router } from 'express';
import { seatLockController } from '../controllers/seatLock.controller.js';
import { validateSeatLockRequest } from '../validators/seatLock.validator.js';

const router = Router();

// Obtener bloqueos activos de una función
router.get('/:showtimeId', seatLockController.getShowtimeLocks);

// Stream en tiempo real (SSE) para sincronización multi-cliente
router.get('/:showtimeId/stream', seatLockController.streamShowtimeSeats);

// Bloquear asientos (10 minutos)
router.post('/lock', validateSeatLockRequest, seatLockController.lockSeats);

// Liberar asientos manualmente (cancelación o deselección)
router.post('/release', validateSeatLockRequest, seatLockController.releaseSeats);

// Validar bloqueo antes de pasar a pasarela de pago
router.post('/validate-payment', validateSeatLockRequest, seatLockController.validatePaymentHold);

export default router;