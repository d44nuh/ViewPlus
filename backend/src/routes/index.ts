import { Router } from 'express';
import adminRoutes from './admin.routes.ts';
import authRoutes from './auth.routes.ts';
import healthRoutes from './health.routes.ts';
import movieRoutes from './movie.routes.ts';
import seatMapRoutes from './seatMap.routes.ts';
import userRoutes from './users.routes.ts';

const router = Router();

router.use('/', healthRoutes); // GET /api/health
router.use('/', userRoutes); // GET /api/usuarios (admin)
router.use('/auth', authRoutes); // US-01
router.use('/movies', movieRoutes); // US-02
router.use('/showtimes', seatMapRoutes); // US-03 (mapa)
router.use('/admin', adminRoutes); // US-07 + seating distribution (US-03)

export default router;
