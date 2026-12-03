import { Router } from 'express';
import { seatLockController } from '../controllers/seatLock.controller.ts';
import { authenticateJWT } from '../middlewares/auth.middleware.ts';
import { validate } from '../middlewares/validate.middleware.ts';
import {
  seatLockBodyValidator,
  showtimeIdParamValidator,
} from '../validators/seatLock.validator.ts';

// /api/seat-locks (US-04)
const router = Router();

// Lock seats (10 minutes).
router.post('/lock', authenticateJWT, seatLockBodyValidator, validate, seatLockController.lockSeats);

// Manually release seats (cancellation or deselection).
router.post('/release', authenticateJWT, seatLockBodyValidator, validate, seatLockController.releaseSeats);

// Validate the lock before proceeding to the payment gateway.
router.post(
  '/validate-payment',
  authenticateJWT,
  seatLockBodyValidator,
  validate,
  seatLockController.validatePaymentHold,
);

// Active locks for a showtime (public).
router.get('/:showtimeId', showtimeIdParamValidator, validate, seatLockController.getShowtimeLocks);

// Real-time stream (SSE) for multi-client synchronization.
router.get(
  '/:showtimeId/stream',
  showtimeIdParamValidator,
  validate,
  seatLockController.streamShowtimeSeats,
);

export default router;
