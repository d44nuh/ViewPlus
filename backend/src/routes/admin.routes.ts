import { Router } from 'express';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware.ts';
import { ROLES } from '../models/user.model.ts';
import auditoriumRoutes from './auditorium.routes.ts';
import movieAdminRoutes from './movie.admin.routes.ts';
import showtimeRoutes from './showtime.routes.ts';

// /api/admin: all routes require an ADMINISTRATOR token and role (US-07)
const router = Router();
router.use(authenticateJWT, authorizeRoles(ROLES.ADMINISTRATOR));

router.use('/movies', movieAdminRoutes);
router.use('/auditoriums', auditoriumRoutes);
router.use('/showtimes', showtimeRoutes);

export default router;