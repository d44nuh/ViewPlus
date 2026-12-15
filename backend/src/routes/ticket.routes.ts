import { Router } from 'express';
import { ticketController } from '../controllers/ticket.controller.ts';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware.ts';
import { validate } from '../middlewares/validate.middleware.ts';
import { ROLES } from '../models/user.model.ts';
import {
  bookingIdParamValidator,
  reservationIdParamValidator,
  validateQrValidator,
} from '../validators/ticket.validator.ts';

// /api/tickets (US-06). All of them require a session.
const router = Router();
router.use(authenticateJWT);

router.get('/mine', ticketController.getMyTickets);
router.get(
  '/reservation/:reservationId',
  reservationIdParamValidator,
  validate,
  ticketController.getByReservation,
);
router.post(
  '/validate',
  authorizeRoles(ROLES.ADMINISTRATOR),
  validateQrValidator,
  validate,
  ticketController.validateTicket,
);
router.get('/:bookingId', bookingIdParamValidator, validate, ticketController.getTicketByBooking);
router.post(
  '/:bookingId/resend-email',
  bookingIdParamValidator,
  validate,
  ticketController.resendEmail,
);

export default router;
