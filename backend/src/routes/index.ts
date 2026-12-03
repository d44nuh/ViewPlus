import { Router } from 'express';
import adminRoutes from './admin.routes.ts';
import authRoutes from './auth.routes.ts';
import healthRoutes from './health.routes.ts';
import movieRoutes from './movie.routes.ts';
import paymentRoutes from './payment.routes.ts';
import seatLockRoutes from './seatLock.routes.ts';
import seatMapRoutes from './seatMap.routes.ts';
import { TicketRoutes } from './ticket.routes.ts';
import userRoutes from './users.routes.ts';

// All backend routes under /api
const router = Router();

router.use('/', healthRoutes); // GET /api/health
router.use('/', userRoutes); // GET /api/usuarios (admin)
router.use('/auth', authRoutes); // US-01
router.use('/movies', movieRoutes); // US-02
router.use('/showtimes', seatMapRoutes); // US-03 (map)
router.use('/seat-locks', seatLockRoutes); // US-04
router.use('/payments', paymentRoutes); // US-05
router.use('/tickets', TicketRoutes.router); // US-06
router.use('/admin', adminRoutes); // US-07 + seat layout (US-03)

export default router;

