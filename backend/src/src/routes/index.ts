import { Router } from 'express';
import healthRoutes from './health.routes.ts';

// Todas las rutas del backend bajo /api
const router = Router();

router.use('/', healthRoutes); // GET /api/health

export default router;
