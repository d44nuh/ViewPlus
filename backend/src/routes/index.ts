import { Router } from 'express';
import authRoutes from './auth.routes.ts';
import healthRoutes from './health.routes.ts';
import userRoutes from './users.routes.ts';

// Todas las rutas del backend bajo /api
const router = Router();

router.use('/', healthRoutes); // GET /api/health
router.use('/', userRoutes); // GET /api/usuarios (admin)
router.use('/auth', authRoutes); // US-01

export default router;
