import { Router } from 'express';
import adminRoutes from './admin.routes.ts';
import authRoutes from './auth.routes.ts';
import healthRoutes from './health.routes.ts';
import userRoutes from './users.routes.ts';

// All backend routes are under /api
const router = Router();

router.use('/', healthRoutes); // GET /api/health
router.use('/', userRoutes); // GET /api/usuarios (admin)
router.use('/auth', authRoutes); // US-01
router.use('/admin', adminRoutes); // US-07

export default router;
